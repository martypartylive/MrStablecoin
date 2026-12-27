"""USDC on Sui, beside the Solana core. Wallet: Slush (Wallet Standard).
  - Subscribers sign in with a Sui wallet. The server checks the signed message itself (ordinary Ed25519 keys) or asks
    Sui's own signature check (zkLogin accounts that sign in with Google or Apple, passkeys), then hands out the normal session.
  - They pay USDC on Sui from that same wallet to the Sui receiving wallet. A payment is credited only after the server has
    looked the transaction up on Sui itself: succeeded, in a checkpoint, native USDC, sent by the signed-in wallet after the
    checkout opened, receiving wallet up by the amount. The transaction id goes into the payments table, which refuses the
    same id twice. A watcher reads the receiving wallet every 30 s, so a payment counts even if the page was closed.
  - The Sui receiving wallet is sealed: used only while it carries a valid signature from the admin wallet (Solana) AND a
    signature from the Sui wallet itself, which proves the address is right.
  - Admin is never Sui: admin wallets are Solana addresses, so a Sui session can never be the owner.
  - Use a Sui receiving wallet of its own for each app: Sui checkouts are matched by sender, not by a tag."""
import os
import base64 as _sb64, hashlib as _shash, json as _sjson, secrets as _ssec, threading as _sthr, time as _stime, \
    urllib.request as _surl, re as _sre
from .core import Refused as _SRefused, signed as _ssolsigned

SUI_USDC = "0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC"   # Circle's native USDC (not bridged)
SUI_GQL = os.environ.get("SUI_GRAPHQL", "https://graphql.mainnet.sui.io/graphql")
SUI_LIB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "sui-lib.js")   # @mysten/sui, served at /mrs/sui-lib.js
_SUI_ADDR = _sre.compile(r"0x[0-9a-f]{64}")
_SNOW = lambda: int(_stime.time() * 1000)


def sui_addr(a):
    a = str(a or "").strip().lower()
    return a if _SUI_ADDR.fullmatch(a) else None


def sui_gql(query, variables=None, timeout=15):
    req = _surl.Request(SUI_GQL, data=_sjson.dumps({"query": query, "variables": variables or {}}).encode(),
                        headers={"Content-Type": "application/json", "User-Agent": "mrs-sui/1"})
    with _surl.urlopen(req, timeout=timeout) as r:
        out = _sjson.loads(r.read(2000000).decode())
    if out.get("errors"):
        raise RuntimeError(str(out["errors"])[:300])
    return out.get("data") or {}


def _uleb(n):
    out = bytearray()
    while True:
        b = n & 0x7F
        n >>= 7
        out.append(b | (0x80 if n else 0))
        if not n:
            return bytes(out)


def _sui_plain(signature):
    """Is this an ordinary Ed25519 Sui signature (flag 0, 97 bytes)? zkLogin and other kinds can expire."""
    try:
        raw = _sb64.b64decode(str(signature or ""), validate=True)
    except Exception:
        return True
    return not raw or (raw[0] == 0 and len(raw) == 97) or raw[0] not in (1, 2, 3, 5, 6)


def sui_signed(address, message, signature):
    """Did this Sui address sign this personal message? message: str. signature: the wallet's base64 serialized signature."""
    address = sui_addr(address)
    try:
        raw = _sb64.b64decode(str(signature or ""), validate=True)
    except Exception:
        return False
    if not address or not raw:
        return False
    msg = message.encode()
    if raw[0] == 0 and len(raw) == 97:   # ordinary Ed25519 key: flag || signature || public key, checked here
        from nacl.signing import VerifyKey
        pk = raw[65:]
        if "0x" + _shash.blake2b(b"\x00" + pk, digest_size=32).hexdigest() != address:
            return False
        digest = _shash.blake2b(bytes([3, 0, 0]) + _uleb(len(msg)) + msg, digest_size=32).digest()
        try:
            VerifyKey(pk).verify(digest, raw[1:65])
            return True
        except Exception:
            return False
    try:   # other key kinds (zkLogin for Google sign-in, passkeys, secp256k1/r1, multisig): ask Sui's own check
        d = sui_gql("query($m:Base64!,$s:Base64!,$a:SuiAddress!){verifySignature(message:$m,signature:$s,intentScope:PERSONAL_MESSAGE,author:$a){success}}",
                    {"m": _sb64.b64encode(msg).decode(), "s": _sb64.b64encode(raw).decode(), "a": address})
        return bool((d.get("verifySignature") or {}).get("success"))
    except Exception:
        return False


def sui_approval_text(e):
    return ("Send ALL Sui subscription payments (USDC on Sui) to this wallet:\n%s\n\nApp: %s\nSite: %s\nApproval: %d\nTime: %s UTC\n\n"
            "Sign only if you started this change yourself and the address is right."
            % (e["address"], e["app"], e["site"], e["n"], _stime.strftime("%Y-%m-%d %H:%M:%S", _stime.gmtime(e["at"] / 1000))))


def sui_proof_text(e):
    return "This Sui wallet receives subscription payments for %s on %s.\nApproval: %d" % (e["app"], e["site"], e["n"])


_SUI_TX = """query($d:String!){transaction(digest:$d){digest sender{address} effects{status checkpoint{sequenceNumber} timestamp
  balanceChanges(first:50){nodes{owner{address} coinType{repr} amount}}}}}"""


class SuiMixin:
    _sui_ok = {}          # (address, approval json) -> checked; signatures are checked once per process

    def __init__(self, *a, **k):
        watch = k.get("watch", True)
        super().__init__(*a, **k)
        self.sui_nonces, self.sui_hits, self.sui_status = {}, {}, {"last": 0, "error": ""}
        with self.lock, self.db() as c:
            c.execute("create table if not exists sui_checkouts(ref text primary key, wallet text, micro integer, days integer,"
                      " recipient text, created integer, paid integer default 0)")
        if watch and self.has_net("sui"):
            _sthr.Thread(target=self._sui_watch, daemon=True).start()

    # ---------- settings: the sealed Sui receiving wallet
    def _sui_kv(self, k, v=None):
        with self.lock, self.db() as c:
            if v is None:
                r = c.execute("select v from kv where k=?", (k,)).fetchone()
                return r["v"] if r else ""
            c.execute("insert or replace into kv values(?,?)", (k, v))

    def sui_wallet(self):
        """The Sui receiving wallet in force, or "". Only with both signatures, checked against the admin wallet now."""
        if not self.has_net("sui"):
            return ""
        raw = self._sui_kv("sui_wallet")
        if not raw:
            return ""
        try:
            e = _sjson.loads(raw)
            key = (self.config["admin"], raw)
            if key not in self._sui_ok:
                # Slush wallets that sign in with Google or Apple (zkLogin) make signatures that Sui stops accepting after
                # about two days (maxEpoch), so re-checking them at each restart would switch Sui off. The admin wallet's
                # signature, the seal on the address, is checked here every time. The receiving wallet's own signature is
                # checked in full at approval (admin/sui-approve); after that only when it is an ordinary Ed25519 key,
                # whose signatures never expire.
                if not (sui_addr(e["address"]) and _ssolsigned(self.config["admin"], sui_approval_text(e), e["admin_sig"])
                        and (not _sui_plain(e["sui_sig"]) or sui_signed(e["address"], sui_proof_text(e), e["sui_sig"]))):
                    return ""
                self._sui_ok[key] = True
            return e["address"]
        except (KeyError, TypeError, ValueError):
            return ""

    def me(self, a):
        r = super().me(a)
        sw = self.sui_wallet()
        r["sui"] = {"open": bool(sw), "coin": "USDC", "signin": bool(sw) or (self.has_net("sui") and self._sui_paidup())}
        if a.wallet and sui_addr(a.wallet):
            r["network"] = "sui"
            r["open"] = False          # the kit's own Pay buttons are Solana only; the Sui page script pays instead
            r["sui"]["pay"] = bool(sw)
        return r

    def _sui_paidup(self):
        """Has any Sui wallet paid-up time? Then the page keeps the SUI sign-in button even while Sui payments are closed,
        so a receiving-wallet problem never locks out someone who has paid. Cached for a minute."""
        c = getattr(self, "_sui_pu", None)
        if c and _SNOW() - c[0] < 60000:
            return c[1]
        v = any(sui_addr(r["wallet"]) for r in self._rows("select wallet from subs where paid_until>?", (_SNOW(),)))
        self._sui_pu = (_SNOW(), v)
        return v

    def _wallet(self, a, what):
        if getattr(self, "_sui_gift", False) and sui_addr(a):
            return sui_addr(a)
        return super()._wallet(a, what)

    # ---------- the page asks
    def _serve(self, path, environ, start, reply):
        if environ.get("REQUEST_METHOD") == "GET" and path == "sui-lib.js" and self.has_net("sui"):
            with open(SUI_LIB, "rb") as f:
                return reply(start, 200, f.read(), "text/javascript")
        return super()._serve(path, environ, start, reply)

    def _sui_limit(self, key, most, per_ms=60000):
        now = _SNOW()
        with self.lock:
            if len(self.sui_hits) > 5000:
                self.sui_hits = {k: v for k, v in self.sui_hits.items() if v and now - v[-1] < per_ms}
            q = [t for t in self.sui_hits.get(key, []) if now - t < per_ms] + [now]
            self.sui_hits[key] = q[-most - 1:]
            if len(q) > most:
                raise _SRefused(429, "Too many tries. Wait a minute and try again.")

    def _post(self, path, b, a, environ):
        if not path.startswith("sui/"):
            return super()._post(path, b, a, environ)
        if not self.has_net("sui"):
            raise _SRefused(404, "Sui is not switched on in this app.")
        site, what = environ.get("HTTP_HOST", ""), path[4:]
        if what == "challenge":
            w = sui_addr(b.get("wallet"))
            if not w:
                raise _SRefused(400, "That is not a Sui wallet address.")
            n, t = _ssec.token_hex(16), _SNOW()
            m = "Sign in to %s\n\nSite: %s\nWallet: %s\nCode: %s\n\nThis is free. It is not a transaction and cannot move funds." % (self.config["name"], site, w, n)
            with self.lock:
                for k in [k for k, v in self.sui_nonces.items() if t - v[3] > 300000]:
                    del self.sui_nonces[k]
                while len(self.sui_nonces) >= 5000:
                    del self.sui_nonces[next(iter(self.sui_nonces))]
                self.sui_nonces[n] = (m, w, site, t)
            return {"nonce": n, "message": m}, None
        if what == "login":
            with self.lock:
                q = self.sui_nonces.pop(str(b.get("nonce") or ""), None)
            if not q or q[2] != site or _SNOW() - q[3] > 300000:
                raise _SRefused(401, "That sign-in request expired. Try again.")
            if not sui_signed(q[1], q[0], b.get("signature")):
                raise _SRefused(401, "That signature is not from this wallet.")
            ck = self._cookie(environ, q[1])
            return self.me(self.access({"HTTP_COOKIE": ck.split(";")[0]})), ck
        if not a.wallet or not sui_addr(a.wallet):
            raise _SRefused(401, "Connect your Sui wallet first.")
        if what == "pay":
            return self._sui_checkout(a.wallet), None
        if what == "gql":     # the page's Sui library builds the transfer through here (the page only talks to its own site)
            self._sui_limit("gql:" + a.wallet, 40)
            q = str(b.get("query") or "")
            if not q or len(q) > 15000 or _sre.search(r"\b(mutation|subscription)\b", q):
                raise _SRefused(400, "Bad request.")
            try:
                req = _surl.Request(SUI_GQL, data=_sjson.dumps({"query": q, "variables": b.get("variables") or {}}).encode(),
                                    headers={"Content-Type": "application/json", "User-Agent": "mrs-sui/1"})
                with _surl.urlopen(req, timeout=20) as r:
                    return _sjson.loads(r.read(1500000).decode()), None
            except Exception:
                raise _SRefused(502, "Sui could not be reached just now. Nothing was sent. Try again in a moment.")
        if what == "paid":    # the signed transfer: sent to Sui from here, then looked up and credited
            self._sui_limit("paid:" + a.wallet, 10)
            k = self._sui_open(a.wallet)
            if not k:
                raise _SRefused(409, "Open the payment again: that checkout has expired.")
            digest = str(b.get("digest") or "")
            if b.get("bytes") and b.get("signature"):
                try:
                    d = sui_gql("mutation($t:Base64!,$s:[Base64!]!){executeTransaction(transactionDataBcs:$t,signatures:$s){effects{digest status}}}",
                                {"t": str(b["bytes"]), "s": [str(b["signature"])]}, timeout=30)
                    digest = (((d.get("executeTransaction") or {}).get("effects") or {}).get("digest")) or digest
                except RuntimeError as e:      # Sui answered with an error: nothing was paid
                    raise _SRefused(400, "Sui refused the payment, so nothing was sent: %s" % str(e)[:160])
                except Exception:
                    raise _SRefused(502, "Sui could not be reached just now. If your wallet shows the payment, it will still be counted.")
            if not _sre.fullmatch(r"[1-9A-HJ-NP-Za-km-z]{32,50}", digest):
                raise _SRefused(400, "Bad request.")
            for _ in range(10):        # final within a second or two; the watcher picks it up later otherwise
                if self._sui_credit(digest, k) is not None:
                    break
                _stime.sleep(1.5)
            return self.me(self.access(environ)), None
        raise _SRefused(404, "Not found.")

    # ---------- checkouts and payments
    def _sui_open(self, wallet):
        with self.lock, self.db() as c:
            r = c.execute("select * from sui_checkouts where wallet=? and paid=0 and created>? order by created desc", (wallet, _SNOW() - 86400000)).fetchone()
        return dict(r) if r else None

    def _sui_checkout(self, wallet):
        cfg, to = self.config, self.sui_wallet()
        if not to:
            raise _SRefused(409, "Sui payments are not open yet.")
        if wallet == to:
            raise _SRefused(400, "This is the wallet that receives the payments, so it can't pay itself. Connect another wallet.")
        micro = int(round(cfg["price"] * 1e6))
        k = self._sui_open(wallet)
        if not k or k["micro"] != micro or k["days"] != cfg["days"] or k["recipient"] != to or _SNOW() - k["created"] > 43200000:
            ref = "sui-" + _ssec.token_hex(12)
            with self.lock, self.db() as c:
                c.execute("insert into sui_checkouts values(?,?,?,?,?,?,0)", (ref, wallet, micro, cfg["days"], to, _SNOW()))
            k = self._sui_open(wallet)
        return {"amount": k["micro"] / 1e6, "micro": k["micro"], "token": "USDC", "coin": SUI_USDC, "to": k["recipient"], "days": k["days"]}

    def _sui_credit(self, digest, k):
        """Look this transaction up on Sui and credit it to checkout k. True = recorded now, False = not a payment for k,
        None = not on Sui yet / could not ask."""
        pid = "sui:" + digest
        if self._rows("select 1 from payments where id=?", (pid,)):
            return False
        try:
            t = (sui_gql(_SUI_TX, {"d": digest}) or {}).get("transaction")
        except Exception as e:
            self.sui_status = {"last": _SNOW(), "error": str(e)[:200]}
            return None
        if not t or not t.get("effects") or not (t["effects"].get("checkpoint") or {}).get("sequenceNumber"):
            return None
        ef = t["effects"]
        if ef.get("status") != "SUCCESS" or sui_addr((t.get("sender") or {}).get("address")) != k["wallet"]:
            return False
        try:
            import calendar as _scal
            at = _scal.timegm(_stime.strptime(ef["timestamp"][:19], "%Y-%m-%dT%H:%M:%S")) * 1000
        except Exception:
            return False
        if at < k["created"] - 120000:
            return False
        got = 0
        for x in (ef.get("balanceChanges") or {}).get("nodes") or []:
            own = sui_addr((x.get("owner") or {}).get("address"))
            ct = str((x.get("coinType") or {}).get("repr") or "").partition("::")
            if own == k["recipient"] and ct[0].lower() + ct[1] + ct[2] == SUI_USDC:
                got += int(x.get("amount") or 0)
        if got <= 0:
            return False
        with self.lock:
            if self._record(pid, digest, k["wallet"], "USDC", got, at, k["micro"], k["days"]):
                if got >= k["micro"]:
                    with self.db() as c:
                        c.execute("update sui_checkouts set paid=1 where ref=?", (k["ref"],))
                print("[MrStableCoin] Sui payment %.2f USDC from %s (%s)" % (got / 1e6, k["wallet"], digest), flush=True)
                return True
        return False

    def _sui_watch(self):
        """Every 30 s: new transactions touching the receiving wallet, credited to the sender's open checkout."""
        while True:
            _stime.sleep(30)
            try:
                to = self.sui_wallet()
                if not to:
                    continue
                last = int(self._sui_kv("sui_cp:" + to) or 0)
                if not last:
                    cp = (sui_gql("{checkpoint{sequenceNumber}}").get("checkpoint") or {}).get("sequenceNumber")
                    self._sui_kv("sui_cp:" + to, str(max(0, int(cp) - 2000)))   # about the last 6 minutes
                    continue
                d = sui_gql("query($a:SuiAddress!,$c:UInt53!){transactions(first:50,filter:{affectedAddress:$a,afterCheckpoint:$c}){nodes{digest sender{address} effects{checkpoint{sequenceNumber}}}}}",
                            {"a": to, "c": last})
                top = last
                for n in (d.get("transactions") or {}).get("nodes") or []:
                    cp = int(((n.get("effects") or {}).get("checkpoint") or {}).get("sequenceNumber") or 0)
                    s = sui_addr((n.get("sender") or {}).get("address"))
                    k = self._sui_open(s) if s else None
                    if k and k["recipient"] == to and self._sui_credit(n["digest"], k) is None:
                        break           # Sui did not answer for this one: try again from here next time
                    top = max(top, cp)
                if top > last:
                    self._sui_kv("sui_cp:" + to, str(top))
                self.sui_status = {"last": _SNOW(), "error": ""}
            except Exception as e:
                self.sui_status = {"last": _SNOW(), "error": str(e)[:200]}

    # ---------- Admin
    def _admin(self, path, b, site):
        if path == "gift" and sui_addr(b.get("wallet")):
            self._sui_gift = True
            try:
                return super()._admin(path, dict(b, wallet=sui_addr(b.get("wallet"))), site)
            finally:
                self._sui_gift = False
        if path.startswith("sui") and not self.has_net("sui"):
            raise _SRefused(404, "Sui is not switched on in this app.")
        if path == "sui":
            raw = self._sui_kv("sui_wallet")
            return {"wallet": self.sui_wallet(), "saved": bool(raw), "status": self.sui_status, "admin": self.config["admin"]}
        if path == "sui-propose":
            w = sui_addr(b.get("address"))
            if not w:
                raise _SRefused(400, "That is not a Sui wallet address (0x and 64 letters or numbers).")
            old = self._sui_kv("sui_wallet")
            e = {"address": w, "app": self.config["name"], "site": site, "n": (_sjson.loads(old).get("n", 0) if old else 0) + 1, "at": _SNOW()}
            return dict(e, text=sui_approval_text(e), proof=sui_proof_text(e))
        if path == "sui-approve":
            try:
                e = {"address": sui_addr(b.get("address")), "app": self.config["name"], "site": site, "n": int(b.get("n")), "at": int(b.get("at")),
                     "admin_sig": str(b.get("admin_sig") or ""), "sui_sig": str(b.get("sui_sig") or "")}
            except (TypeError, ValueError):
                raise _SRefused(400, "Bad request.")
            if not e["address"] or abs(_SNOW() - e["at"]) > 900000:
                raise _SRefused(400, "That approval is too old. Start again.")
            if not _ssolsigned(self.config["admin"], sui_approval_text(e), e["admin_sig"]):
                raise _SRefused(401, "The approval must be signed by the main admin wallet (%s...)." % self.config["admin"][:4])
            if not sui_signed(e["address"], sui_proof_text(e), e["sui_sig"]):
                raise _SRefused(401, "The second signature must come from the Sui wallet itself.")
            self._sui_kv("sui_wallet", _sjson.dumps(e))
            print("[MrStableCoin] Sui receiving wallet set: %s" % e["address"], flush=True)
            return {"ok": True, "wallet": self.sui_wallet()}
        if path == "sui-clear":
            self._sui_kv("sui_wallet", "")
            print("[MrStableCoin] Sui receiving wallet removed", flush=True)
            return {"ok": True, "wallet": ""}
        return super()._admin(path, b, site)
