"""USDC on EVM networks, beside the Solana core: Ethereum, Arbitrum and HyperEVM. Wallets: MetaMask, Rabby, Backpack and
Phantom (EIP-6963). Each network is its own subscription and has its own receiving wallet.
  - Subscribers sign in with an Ethereum-style wallet: it signs a free message (EIP-191 personal_sign) and the server
    recovers the signer itself (pure Python keccak256 and secp256k1, no extra packages), then hands out the normal session.
  - They pay native USDC from that same wallet to that network's receiving wallet. A payment is credited only after the
    server has read the transaction receipt from the network itself: succeeded, a USDC Transfer from the signed-in wallet
    to the receiving wallet, after the checkout opened, for the exact amount asked. The transaction id goes into the
    payments table, which refuses the same id twice. A watcher reads new USDC transfers to each receiving wallet every
    30 s, so a payment counts even if the page was closed.
  - A plain EVM transfer carries no reference, so each checkout asks for the price plus a tag of a few millionths of a
    USDC (tag_range), never the same amount as another open checkout to that wallet, and only that exact amount counts.
    Apps that share a receiving wallet must use tag ranges that don't overlap.
  - Each receiving wallet is sealed: used only while it carries a valid signature from the admin wallet (Solana) AND a
    signature from the EVM wallet itself.
  - Admin is never EVM: admin wallets are Solana addresses.
  - Payments from a contract wallet or through a router (the transaction's sender is not the signed-in wallet) are not
    credited."""
import os, threading as _ethr
import json as _ejson, secrets as _esec, time as _etime, urllib.request as _eurl, re as _ere
from .core import Refused as _ERefused, signed as _esolsigned

EVM_NETS = {
    "arb": {"name": "Arbitrum", "chain": 42161, "usdc": "0xaf88d065e77c8cc2239327c5edb3a432268e5831",
            "rpc": os.environ.get("ARB_RPC", "https://arb1.arbitrum.io/rpc"), "scan": "https://arbiscan.io/tx/",
            "add": {"chainName": "Arbitrum One", "rpcUrls": ["https://arb1.arbitrum.io/rpc"], "blockExplorerUrls": ["https://arbiscan.io"],
                    "nativeCurrency": {"name": "Ether", "symbol": "ETH", "decimals": 18}}, "gas": "ETH", "bps": 4, "span": 5000},
    "hyper": {"name": "HyperEVM", "chain": 999, "usdc": "0xb88339cb7199b77e23db6e890353e22632ba630f",
              "rpc": os.environ.get("HYPEREVM_RPC", "https://rpc.hyperliquid.xyz/evm"), "scan": "https://hyperevmscan.io/tx/",
              "add": {"chainName": "HyperEVM", "rpcUrls": ["https://rpc.hyperliquid.xyz/evm"], "blockExplorerUrls": ["https://hyperevmscan.io"],
                      "nativeCurrency": {"name": "HYPE", "symbol": "HYPE", "decimals": 18}}, "gas": "HYPE", "bps": 1, "span": 900},   # its public node allows 1,000 blocks per log query (about 16 minutes)
    # Ethereum mainnet. Native USDC (Circle). Blocks every 12 s, so a payment confirms in about 15 to 30 s; the fee is paid in ETH and
    # rises when the network is busy (the page says so and points to Arbitrum).
    "eth": {"name": "Ethereum", "chain": 1, "usdc": "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
            "rpc": os.environ.get("ETH_RPC", "https://ethereum-rpc.publicnode.com"), "scan": "https://etherscan.io/tx/",
            "add": {}, "gas": "ETH", "bps": 0, "span": 500},
}
_EVM_ADDR = _ere.compile(r"0x[0-9a-f]{40}")
_ENOW = lambda: int(_etime.time() * 1000)
_TRANSFER = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef"


def evm_addr(a):
    a = str(a or "").strip().lower()
    return a if _EVM_ADDR.fullmatch(a) else None


# ---- Keccak-256 (Ethereum's hash; not the same padding as hashlib's sha3_256)
_KRC = [0x0000000000000001, 0x0000000000008082, 0x800000000000808A, 0x8000000080008000, 0x000000000000808B, 0x0000000080000001,
        0x8000000080008081, 0x8000000000008009, 0x000000000000008A, 0x0000000000000088, 0x0000000080008009, 0x000000008000000A,
        0x000000008000808B, 0x800000000000008B, 0x8000000000008089, 0x8000000000008003, 0x8000000000008002, 0x8000000000000080,
        0x000000000000800A, 0x800000008000000A, 0x8000000080008081, 0x8000000000008080, 0x0000000080000001, 0x8000000080008008]
_KROT = [[0, 36, 3, 41, 18], [1, 44, 10, 45, 2], [62, 6, 43, 15, 61], [28, 55, 25, 21, 56], [27, 20, 39, 8, 14]]
_M64 = (1 << 64) - 1


def _kf(A):
    for rc in _KRC:
        C = [A[x][0] ^ A[x][1] ^ A[x][2] ^ A[x][3] ^ A[x][4] for x in range(5)]
        D = [C[(x - 1) % 5] ^ (((C[(x + 1) % 5] << 1) | (C[(x + 1) % 5] >> 63)) & _M64) for x in range(5)]
        A = [[A[x][y] ^ D[x] for y in range(5)] for x in range(5)]
        B = [[0] * 5 for _ in range(5)]
        for x in range(5):
            for y in range(5):
                r = _KROT[x][y]
                B[y][(2 * x + 3 * y) % 5] = ((A[x][y] << r) | (A[x][y] >> (64 - r))) & _M64 if r else A[x][y]
        A = [[B[x][y] ^ ((~B[(x + 1) % 5][y]) & B[(x + 2) % 5][y]) for y in range(5)] for x in range(5)]
        A[0][0] ^= rc
    return A


def keccak256(data):
    rate = 136
    p = bytearray(data) + b"\x01"
    p += b"\x00" * ((-len(p)) % rate)
    p[-1] |= 0x80
    A = [[0] * 5 for _ in range(5)]
    for off in range(0, len(p), rate):
        blk = p[off:off + rate]
        for i in range(rate // 8):
            x, y = i % 5, i // 5
            A[x][y] ^= int.from_bytes(blk[8 * i:8 * i + 8], "little")
        A = _kf(A)
    return b"".join(A[i % 5][i // 5].to_bytes(8, "little") for i in range(4))


# ---- secp256k1 public key recovery (ecrecover)
_P = 2 ** 256 - 2 ** 32 - 977
_N = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141
_G = (0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798, 0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8)


def _eadd(a, b):
    if a is None:
        return b
    if b is None:
        return a
    if a[0] == b[0] and (a[1] + b[1]) % _P == 0:
        return None
    if a == b:
        l = 3 * a[0] * a[0] * pow(2 * a[1], _P - 2, _P) % _P
    else:
        l = (b[1] - a[1]) * pow(b[0] - a[0], _P - 2, _P) % _P
    x = (l * l - a[0] - b[0]) % _P
    return (x, (l * (a[0] - x) - a[1]) % _P)


def _emul(k, pt):
    out = None
    while k:
        if k & 1:
            out = _eadd(out, pt)
        pt = _eadd(pt, pt)
        k >>= 1
    return out


def evm_recover(msg_hash, sig):
    """Address (0x lowercase) that made this 65-byte signature r||s||v over msg_hash, or None."""
    if len(sig) != 65:
        return None
    r, s, v = int.from_bytes(sig[:32], "big"), int.from_bytes(sig[32:64], "big"), sig[64]
    v = v - 27 if v >= 27 else v
    if v not in (0, 1) or not (0 < r < _N and 0 < s <= _N // 2):   # low s only, like Ethereum itself
        return None
    y2 = (pow(r, 3, _P) + 7) % _P
    y = pow(y2, (_P + 1) // 4, _P)
    if y * y % _P != y2:
        return None
    if y % 2 != v:
        y = _P - y
    z = int.from_bytes(msg_hash, "big")
    ri = pow(r, _N - 2, _N)
    Q = _emul(ri, _eadd(_emul(s, (r, y)), _emul((-z) % _N, _G)))
    if Q is None:
        return None
    return "0x" + keccak256(Q[0].to_bytes(32, "big") + Q[1].to_bytes(32, "big"))[-20:].hex()


def evm_signed(address, message, signature):
    """Did this address sign this text with personal_sign (EIP-191)? signature: 0x hex, 65 bytes."""
    address = evm_addr(address)
    s = str(signature or "").strip().lower()
    if not address or not _ere.fullmatch(r"0x[0-9a-f]{130}", s):
        return False
    m = message.encode()
    return evm_recover(keccak256(b"\x19Ethereum Signed Message:\n" + str(len(m)).encode() + m), bytes.fromhex(s[2:])) == address


def evm_rpc(net, method, params, timeout=15):
    req = _eurl.Request(EVM_NETS[net]["rpc"], data=_ejson.dumps({"jsonrpc": "2.0", "id": 1, "method": method, "params": params}).encode(),
                        headers={"Content-Type": "application/json", "User-Agent": "mrs-evm/1"})
    with _eurl.urlopen(req, timeout=timeout) as r:
        out = _ejson.loads(r.read(4000000).decode())
    if out.get("error"):
        raise RuntimeError(str(out["error"])[:300])
    return out.get("result")


def evm_approval_text(e):
    if e.get("net") in EVM_NETS and e.get("net") != "arb":
        return ("Send ALL " + EVM_NETS[e["net"]]["name"] + " subscription payments (USDC) to this wallet:\n%s\n\nApp: %s\nSite: %s\nApproval: %d\nTime: %s UTC\n\n"
                "Sign only if you started this change yourself and the address is right."
                % (e["address"], e["app"], e["site"], e["n"], _etime.strftime("%Y-%m-%d %H:%M:%S", _etime.gmtime(e["at"] / 1000))))
    return ("Send ALL Arbitrum and other EVM subscription payments (USDC) to this wallet:\n%s\n\nApp: %s\nSite: %s\nApproval: %d\nTime: %s UTC\n\n"
            "Sign only if you started this change yourself and the address is right."
            % (e["address"], e["app"], e["site"], e["n"], _etime.strftime("%Y-%m-%d %H:%M:%S", _etime.gmtime(e["at"] / 1000))))


def evm_proof_text(e):
    if e.get("net") in EVM_NETS and e.get("net") != "arb":
        return "This wallet receives " + EVM_NETS[e["net"]]["name"] + " USDC subscription payments for %s on %s.\nApproval: %d" % (e["app"], e["site"], e["n"])
    return "This wallet receives USDC subscription payments for %s on %s.\nApproval: %d" % (e["app"], e["site"], e["n"])


class EvmMixin:
    _evm_ok = {}

    def __init__(self, *a, **k):
        watch = k.get("watch", True)
        super().__init__(*a, **k)
        self.evm_open = tuple(n for n in EVM_NETS if self.has_net(n))
        self.evm_nonces, self.evm_hits, self.evm_status = {}, {}, {"last": 0, "error": ""}
        with self.lock, self.db() as c:
            c.execute("create table if not exists evm_checkouts(ref text primary key, wallet text, net text, micro integer, days integer,"
                      " recipient text, created integer, paid integer default 0)")
        if watch and self.evm_open:
            _ethr.Thread(target=self._evm_watch, daemon=True).start()

    def _evm_kv(self, k, v=None):
        with self.lock, self.db() as c:
            if v is None:
                r = c.execute("select v from kv where k=?", (k,)).fetchone()
                return r["v"] if r else ""
            c.execute("insert or replace into kv values(?,?)", (k, v))

    @staticmethod
    def _evm_key(net):
        # each network has its own receiving wallet (Arbitrum keeps the first key name, for apps that started with it only)
        return "evm_wallet" if net == "arb" else "evm_wallet_" + net

    def evm_wallet(self, net="arb"):
        raw = self._evm_kv(self._evm_key(net))
        if not raw:
            return ""
        try:
            e = _ejson.loads(raw)
            if (e.get("net") or "arb") != net:
                return ""
            key = (self.config["admin"], raw)
            if key not in self._evm_ok:
                if not (evm_addr(e["address"]) and _esolsigned(self.config["admin"], evm_approval_text(e), e["admin_sig"])
                        and evm_signed(e["address"], evm_proof_text(e), e["evm_sig"])):
                    return ""
                self._evm_ok[key] = True
            return e["address"]
        except (KeyError, TypeError, ValueError):
            return ""

    def me(self, a):
        r = super().me(a)
        live = [n for n in self.evm_open if self.evm_wallet(n)]      # a network shows only once its own receiving wallet is approved
        r["evm"] = {"open": bool(live), "coin": "USDC", "signin": self._evm_paidup(live),
                    "nets": [dict(id=n, name=EVM_NETS[n]["name"], chain=EVM_NETS[n]["chain"], usdc=EVM_NETS[n]["usdc"], scan=EVM_NETS[n]["scan"],
                                  add=EVM_NETS[n]["add"], gas=EVM_NETS[n]["gas"]) for n in live]}
        if a.wallet and evm_addr(a.wallet):
            r["network"] = "evm"
            r["open"] = False          # the kit's own Pay buttons are Solana only; the EVM page script pays instead
            r["evm"]["pay"] = bool(live)
            last = self._evm_paid_nets(a.wallet)
            r["evm"]["last"] = last.get(a.wallet, [None])[0]     # the network this wallet paid on most recently (renew offers it)
        return r

    def _evm_paidup(self, live):
        """Networks whose sign-in button the page keeps: open ones, plus any network a paid-up wallet last paid on, so a
        closed or failing receiving wallet never locks out someone who has paid. Cached for a minute."""
        c = getattr(self, "_evm_pu", None)
        if not (c and _ENOW() - c[0] < 60000):
            up = set(r["wallet"] for r in self._rows("select wallet from subs where paid_until>?", (_ENOW(),)) if evm_addr(r["wallet"]))
            ns = set()
            if up:
                for w, nl in self._evm_paid_nets().items():
                    if w in up and nl:
                        ns.add(nl[0])
            c = self._evm_pu = (_ENOW(), ns)
        return [n for n in self.evm_open if n in live or n in c[1]]

    def _evm_paid_nets(self, wallet=None):
        """{wallet: [net ids, newest first]} from the payment ids ("arb:<tx>", "hyper:<tx>"): the network comes from the
        payment itself, never from the 0x address, which is the same on every EVM network."""
        q = "select id, wallet from payments where (" + " or ".join("id like '%s:%%'" % n for n in EVM_NETS) + ")" + (" and wallet=?" if wallet else "") + " order by at desc"
        out = {}
        with self.lock, self.db() as c:
            for pid, w in c.execute(q, (wallet,) if wallet else ()).fetchall():
                n = str(pid).split(":", 1)[0]
                if n not in out.setdefault(w, []):
                    out[w].append(n)
        return out

    def _wallet(self, a, what):
        if getattr(self, "_evm_gift", False) and evm_addr(a):
            return evm_addr(a)
        return super()._wallet(a, what)

    def _evm_limit(self, key, most, per_ms=60000):
        now = _ENOW()
        with self.lock:
            if len(self.evm_hits) > 5000:
                self.evm_hits = {k: v for k, v in self.evm_hits.items() if v and now - v[-1] < per_ms}
            q = [t for t in self.evm_hits.get(key, []) if now - t < per_ms] + [now]
            self.evm_hits[key] = q[-most - 1:]
            if len(q) > most:
                raise _ERefused(429, "Too many tries. Wait a minute and try again.")

    def _post(self, path, b, a, environ):
        if not path.startswith("evm/"):
            return super()._post(path, b, a, environ)
        site, what = environ.get("HTTP_HOST", ""), path[4:]
        if what == "challenge":
            w = evm_addr(b.get("wallet"))
            if not w:
                raise _ERefused(400, "That is not an EVM wallet address (0x and 40 letters or numbers).")
            self._evm_limit("c:" + w, 10)
            n, t = _esec.token_hex(16), _ENOW()
            m = "Sign in to %s\n\nSite: %s\nWallet: %s\nCode: %s\n\nThis is free. It is not a transaction and cannot move funds." % (self.config["name"], site, w, n)
            with self.lock:
                for k in [k for k, v in self.evm_nonces.items() if t - v[3] > 300000]:
                    del self.evm_nonces[k]
                while len(self.evm_nonces) >= 5000:
                    del self.evm_nonces[next(iter(self.evm_nonces))]
                self.evm_nonces[n] = (m, w, site, t)
            return {"nonce": n, "message": m}, None
        if what == "login":
            with self.lock:
                q = self.evm_nonces.pop(str(b.get("nonce") or ""), None)
            if not q or q[2] != site or _ENOW() - q[3] > 300000:
                raise _ERefused(401, "That sign-in request expired. Try again.")
            if not evm_signed(q[1], q[0], b.get("signature")):
                raise _ERefused(401, "That signature is not from this wallet.")
            ck = self._cookie(environ, q[1])
            return self.me(self.access({"HTTP_COOKIE": ck.split(";")[0]})), ck
        if not a.wallet or not evm_addr(a.wallet):
            raise _ERefused(401, "Connect your EVM wallet first.")
        net = str(b.get("net") or "arb")
        if net not in self.evm_open:
            raise _ERefused(400, "That network is not open for payments.")
        if what == "pay":
            return self._evm_checkout(a.wallet, net), None
        if what == "paid":     # the page reports the transaction id; it is looked up on the network and credited
            self._evm_limit("p:" + a.wallet, 10)
            k = self._evm_open(a.wallet, net)
            if not k:
                raise _ERefused(409, "Open the payment again: that checkout has expired.")
            tx = str(b.get("tx") or "").lower()
            if not _ere.fullmatch(r"0x[0-9a-f]{64}", tx):
                raise _ERefused(400, "Bad request.")
            for _ in range(24 if net == "eth" else 12):   # Arbitrum confirms in a second or two, Ethereum in 15 to 30 s; the watcher picks up the rest
                if self._evm_credit(tx, k) is not None:
                    break
                _etime.sleep(1.5)
            return self.me(self.access(environ)), None
        raise _ERefused(404, "Not found.")

    # ---------- checkouts and payments
    def _evm_open(self, wallet, net):
        with self.lock, self.db() as c:
            r = c.execute("select * from evm_checkouts where wallet=? and net=? and paid=0 and created>? order by created desc",
                          (wallet, net, _ENOW() - 86400000)).fetchone()
        return dict(r) if r else None

    def _evm_checkout(self, wallet, net):
        cfg, to = self.config, self.evm_wallet(net)
        if not to:
            raise _ERefused(409, "%s payments are not open yet." % EVM_NETS[net]["name"])
        if wallet == to:
            raise _ERefused(400, "This is the wallet that receives the payments, so it can't pay itself. Connect another wallet.")
        micro = int(round(cfg["price"] * 1e6))
        k = self._evm_open(wallet, net)
        # Each checkout asks for the price plus a tag of a few millionths of a USDC (tag_range), and only that exact amount is
        # credited. A plain EVM transfer carries no reference, so without the tag one transfer could match two open checkouts
        # (or two apps sharing the receiving wallet). The page sends the exact amount.
        if not k or k["micro"] - k["micro"] % 1000 != micro or not k["micro"] % 1000 or k["days"] != cfg["days"] or k["recipient"] != to \
                or _ENOW() - k["created"] > 43200000:
            ref = "evm-" + _esec.token_hex(12)
            with self.lock, self.db() as c:
                used = {r["micro"] for r in c.execute("select micro from evm_checkouts where recipient=? and net=? and paid=0 and created>?",
                                                      (to, net, _ENOW() - 86400000)).fetchall()}
                tag = self._tag(micro, used)
                c.execute("insert into evm_checkouts values(?,?,?,?,?,?,?,0)", (ref, wallet, net, micro + tag, cfg["days"], to, _ENOW()))
            k = self._evm_open(wallet, net)
        N = EVM_NETS[net]
        return {"amount": k["micro"] / 1e6, "micro": k["micro"], "token": "USDC", "usdc": N["usdc"], "to": k["recipient"], "days": k["days"],
                "net": net, "chain": N["chain"], "name": N["name"]}

    def _evm_credit(self, tx, k):
        """Read this transaction's receipt and credit it to checkout k. True = recorded now, False = not a payment for k,
        None = not on the network yet / could not ask."""
        net = k["net"]
        pid = net + ":" + tx
        if self._rows("select 1 from payments where id=?", (pid,)):
            return False
        try:
            rc = evm_rpc(net, "eth_getTransactionReceipt", [tx])
            if not rc or not rc.get("blockNumber"):
                return None
            blk = evm_rpc(net, "eth_getBlockByNumber", [rc["blockNumber"], False])
        except Exception as e:
            self.evm_status = {"last": _ENOW(), "error": str(e)[:200]}
            return None
        if int(rc.get("status") or "0x0", 16) != 1 or evm_addr(rc.get("from")) != k["wallet"]:
            return False
        at = int((blk or {}).get("timestamp") or "0x0", 16) * 1000
        if not at or at < k["created"] - 120000:
            return False
        usdc, frm, to = EVM_NETS[net]["usdc"], "0x" + "0" * 24 + k["wallet"][2:], "0x" + "0" * 24 + k["recipient"][2:]
        got = 0
        for lg in rc.get("logs") or []:
            t = [str(x).lower() for x in lg.get("topics") or []]
            if str(lg.get("address") or "").lower() == usdc and len(t) == 3 and t[0] == _TRANSFER and t[1] == frm and t[2] == to:
                got += int(lg.get("data") or "0x0", 16)
        if got != k["micro"]:      # only the exact tagged amount: anything else belongs to another checkout (or another app)
            if got > 0:
                print("[MrStableCoin] %s transfer of %.6f USDC from %s does not match its checkout (%.6f): not credited (%s)"
                      % (EVM_NETS[net]["name"], got / 1e6, k["wallet"], k["micro"] / 1e6, tx), flush=True)
            return False
        with self.lock:
            if self._record(pid, tx, k["wallet"], "USDC", got, at, k["micro"], k["days"]):
                if got >= k["micro"]:
                    with self.db() as c:
                        c.execute("update evm_checkouts set paid=1 where ref=?", (k["ref"],))
                print("[MrStableCoin] %s payment %.2f USDC from %s (%s)" % (EVM_NETS[net]["name"], got / 1e6, k["wallet"], tx), flush=True)
                return True
        return False

    def _evm_watch(self):
        """Every 30 s, per open network: new USDC transfers to the receiving wallet, credited to the sender's open checkout."""
        while True:
            _etime.sleep(30)
            for net in self.evm_open:
                to = self.evm_wallet(net)
                if not to:
                    continue
                try:
                    key = "evm_blk:%s:%s" % (net, to)
                    head = int(evm_rpc(net, "eth_blockNumber", []), 16) - 10   # public nodes lag a few blocks behind each other
                    last = int(self._evm_kv(key) or 0)
                    if not last:
                        self._evm_kv(key, str(max(0, head - min(1500, EVM_NETS[net]["span"]))))
                        continue
                    if head <= last:
                        continue
                    top = min(head, last + EVM_NETS[net]["span"])
                    logs = evm_rpc(net, "eth_getLogs", [{"fromBlock": hex(last + 1), "toBlock": hex(top), "address": EVM_NETS[net]["usdc"],
                                                         "topics": [_TRANSFER, None, "0x" + "0" * 24 + to[2:]]}])
                    done = top
                    for lg in logs or []:
                        frm = evm_addr("0x" + str((lg.get("topics") or [None, ""])[1])[-40:])
                        k = self._evm_open(frm, net) if frm else None
                        if k and k["recipient"] == to and self._evm_credit(str(lg.get("transactionHash") or "").lower(), k) is None:
                            done = int(lg.get("blockNumber"), 16) - 1    # not readable yet: try again from here
                            break
                    self._evm_kv(key, str(done))
                    self.evm_status = {"last": _ENOW(), "error": ""}
                except Exception as e:
                    self.evm_status = {"last": _ENOW(), "error": (EVM_NETS[net]["name"] + ": " + str(e))[:200]}

    # ---------- Admin
    def _admin(self, path, b, site):
        if path == "gift" and evm_addr(b.get("wallet")):
            self._evm_gift = True
            try:
                return super()._admin(path, dict(b, wallet=evm_addr(b.get("wallet"))), site)
            finally:
                self._evm_gift = False
        net = str(b.get("net") or "arb")
        if path.startswith("evm-") and net not in self.evm_open:
            raise _ERefused(400, "That network is not open here.")
        if path == "evm":
            ws = {n: {"name": EVM_NETS[n]["name"], "wallet": self.evm_wallet(n), "saved": bool(self._evm_kv(self._evm_key(n)))} for n in self.evm_open}
            return {"wallet": self.evm_wallet(), "saved": bool(self._evm_kv("evm_wallet")), "status": self.evm_status, "admin": self.config["admin"],
                    "nets": [EVM_NETS[n]["name"] for n in self.evm_open if ws[n]["wallet"]], "wallets": ws,
                    "paid": {w: [EVM_NETS[n]["name"] for n in ns if n in EVM_NETS] for w, ns in self._evm_paid_nets().items()}}
        if path == "evm-propose":
            w = evm_addr(b.get("address"))
            if not w:
                raise _ERefused(400, "That is not an EVM wallet address (0x and 40 letters or numbers).")
            old = self._evm_kv(self._evm_key(net))
            e = {"address": w, "app": self.config["name"], "site": site, "n": (_ejson.loads(old).get("n", 0) if old else 0) + 1, "at": _ENOW()}
            if net != "arb":
                e["net"] = net
            return dict(e, text=evm_approval_text(e), proof=evm_proof_text(e))
        if path == "evm-approve":
            try:
                e = {"address": evm_addr(b.get("address")), "app": self.config["name"], "site": site, "n": int(b.get("n")), "at": int(b.get("at")),
                     "admin_sig": str(b.get("admin_sig") or ""), "evm_sig": str(b.get("evm_sig") or "")}
                if net != "arb":
                    e["net"] = net
            except (TypeError, ValueError):
                raise _ERefused(400, "Bad request.")
            if not e["address"] or abs(_ENOW() - e["at"]) > 900000:
                raise _ERefused(400, "That approval is too old. Start again.")
            if not _esolsigned(self.config["admin"], evm_approval_text(e), e["admin_sig"]):
                raise _ERefused(401, "The approval must be signed by the main admin wallet (%s...)." % self.config["admin"][:4])
            if not evm_signed(e["address"], evm_proof_text(e), e["evm_sig"]):
                raise _ERefused(401, "The second signature must come from the receiving wallet itself.")
            self._evm_kv(self._evm_key(net), _ejson.dumps(e))
            print("[MrStableCoin] %s receiving wallet set: %s" % (EVM_NETS[net]["name"], e["address"]), flush=True)
            return {"ok": True, "wallet": self.evm_wallet(net)}
        if path == "evm-clear":
            self._evm_kv(self._evm_key(net), "")
            print("[MrStableCoin] %s receiving wallet removed" % EVM_NETS[net]["name"], flush=True)
            return {"ok": True, "wallet": ""}
        return super()._admin(path, b, site)
