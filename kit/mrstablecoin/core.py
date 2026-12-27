"""MrStableCoin core: Solana sign-in, USDC and USDT subscriptions, the paywall and Admin. The other networks build on it.

    from mrstablecoin import MrStableCoin
    mrs = MrStableCoin("My App", data="data/mrstablecoin.db", admin="<your Solana wallet>")
    app.wsgi_app = mrs.wrap(app.wsgi_app, paid=["/api/live"], admin=["/api/settings"])

Paths in `paid` answer 402 until the visitor's wallet has an active subscription, paths in `admin` answer 403 to
everyone but the admin wallet. The pages it serves live under /mrs/. See INSTALL.md.

These files are the same in every app and can be replaced by a newer version. Everything that belongs to the app
(receiving wallet, prices, subscribers, payments) is in the data file, which an update never touches.

The receiving wallet is sealed. It is only used while it carries a valid signature from the admin wallet, checked at
every checkout, so neither a stolen Admin session nor an edited data file can send payments to another wallet."""
import base64, functools, hashlib, hmac, json, os, re, secrets, sqlite3, threading, time
from urllib.parse import quote, urlencode
from nacl.exceptions import CryptoError
from nacl.signing import VerifyKey
from . import solana

VERSION = "2.0.0"
HERE = os.path.dirname(os.path.abspath(__file__))
DAY = 86400000
SESSION_DAYS = 30
NONCE_MS = 5 * 60 * 1000
WATCH_MS = DAY               # keep looking for a payment this long after the checkout was opened
COOKIE = "mrs_session"
FILES = {"mrs.js": "text/javascript", "qrcode.js": "text/javascript"}
# A new version can add settings here: apps that already exist inherit the default and keep their own values.
DEFAULTS = {"name": "My App", "price": 1.0, "days": 30, "usdc": True, "usdt": True}

now_ms = lambda: int(time.time() * 1000)


def approval_text(e):
    """What the admin wallet signs to set an address. Rebuilt from the saved fields every time it is checked."""
    what = {"wallet": "Send ALL subscription payments to this wallet:", "admin": "Make this wallet the ONLY admin of the app:"}[e["kind"]]
    return ("%s\n%s\n\nApp: %s\nSite: %s\nApproval: %d\nTime: %s UTC\n\nSign only if you started this change yourself and the address is right."
            % (what, e["address"], e["app"], e["site"], e["n"], time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime(e["at"] / 1000))))


def signed(wallet, text, signature):
    try:
        VerifyKey(solana.key(wallet)).verify(text.encode(), bytes.fromhex(signature))
        return True
    except (CryptoError, ValueError, TypeError):
        return False


@functools.lru_cache(maxsize=64)
def replay(root, raw):
    """Follow the approvals from the admin wallet in the app's code. Each one must be signed by the admin of that moment.
    Returns the addresses in force, when the receiving wallet was approved, how many entries are genuine, and if all are."""
    admin, wallet, at, good = root, "", None, 0
    log = json.loads(raw)
    for e in log:
        try:
            if e["n"] != good + 1 or not solana.on_curve(solana.key(e["address"])) or not signed(admin, approval_text(e), e["signature"]):
                break
        except (KeyError, TypeError, ValueError):
            break
        good += 1
        if e["kind"] == "admin":
            admin = e["address"]
        else:
            wallet, at = e["address"], e["at"]
    if good < len(log):
        wallet, at = "", None  # something was changed without the admin: take no payments until it is approved again
    return admin, wallet, at, good, good == len(log)


class _Conn(sqlite3.Connection):
    """A connection that closes when its "with" block ends (sqlite3's own only commits)."""
    def __exit__(self, *a):
        try:
            return super().__exit__(*a)
        finally:
            self.close()


class Refused(Exception):
    def __init__(self, code, text):
        Exception.__init__(self, text)
        self.code, self.text = code, text


class Access(object):
    """What one visitor may do. `active` is the only question most apps need to ask."""
    def __init__(self, wallet=None, owner=False, paid_until=0):
        self.wallet, self.owner, self.paid_until = wallet, owner, int(paid_until or 0)

    @property
    def active(self):
        return self.owner or self.paid_until > now_ms()


class Core(object):
    def __init__(self, name, data, admin="", price=1.0, days=30, rpc=None, watch=True):
        self.db_path = os.path.abspath(data)
        os.makedirs(os.path.dirname(self.db_path), exist_ok=True)
        self.lock = threading.RLock()
        self.nonces, self.last_check, self.proposed = {}, {}, {}
        self.rpc = rpc or solana.Rpc(os.environ.get("SOLANA_RPC", "https://api.mainnet-beta.solana.com"))
        self.status = {"last": None, "error": ""}
        with self.lock, self.db() as c:
            c.executescript("""
            create table if not exists kv(k text primary key, v text);
            create table if not exists subs(wallet text primary key, total integer, paid_until integer, last integer, created integer);
            create table if not exists payments(id text primary key, tx text, wallet text, token text, micro integer, at integer, periods integer, paid_until integer, manual integer);
            create table if not exists checkouts(ref text primary key, wallet text, token text, micro integer, days integer, recipient text, created integer, next integer, paid integer default 0);
            """)
            c.execute("insert or ignore into kv values('config',?)", (json.dumps({"name": name, "price": price, "days": days}),))
            c.execute("insert or ignore into kv values('approvals','[]')")
            c.execute("insert or ignore into kv values('secret',?)", (json.dumps(secrets.token_hex(32)),))
        try:
            os.chmod(self.db_path, 0o600)  # only the account that runs the app may read or change it
        except OSError:
            pass
        # The root of trust is in the app's code or its server settings, never in the data file.
        self.root = os.environ.get("MRS_ADMIN_WALLET", "").strip() or admin
        if self.root:
            self._wallet(self.root, "The admin wallet")
        if watch:
            threading.Thread(target=self._watch, daemon=True).start()

    # ---------------- storage
    def db(self):
        c = sqlite3.connect(self.db_path, timeout=15, factory=_Conn)
        c.row_factory = sqlite3.Row
        return c

    def _get(self, k):
        with self.lock, self.db() as c:
            r = c.execute("select v from kv where k=?", (k,)).fetchone()
        return json.loads(r["v"]) if r else None

    def _set(self, k, v):
        with self.lock, self.db() as c:
            c.execute("insert or replace into kv values(?,?)", (k, json.dumps(v)))

    @property
    def config(self):
        admin, wallet, at, _, sealed = self._seal()
        return dict(DEFAULTS, **dict(self._get("config"), admin=admin, wallet=wallet, approved=at, sealed=sealed))

    def _seal(self):
        return replay(self.root, json.dumps(self._get("approvals") or []))

    def _rows(self, q, args=()):
        with self.lock, self.db() as c:
            return [dict(r) for r in c.execute(q, args)]

    # ---------------- who is this visitor
    def _sign(self, text):
        return hmac.new(self._get("secret").encode(), text.encode(), hashlib.sha256).hexdigest()

    def _wallet_of(self, environ):
        for part in environ.get("HTTP_COOKIE", "").split(";"):
            k, _, v = part.strip().partition("=")
            if k == COOKIE:
                f = v.split(".")
                if len(f) == 3 and f[1].isdigit() and int(f[1]) > now_ms() and hmac.compare_digest(f[2], self._sign("session." + f[0] + "." + f[1])):
                    return f[0]
        return None

    def access(self, environ):
        """In your own code: mrs.access(request.environ).active"""
        w = self._wallet_of(environ)
        if not w:
            return Access()
        r = self._rows("select paid_until from subs where wallet=?", (w,))
        return Access(w, w == self.config["admin"], r[0]["paid_until"] if r else 0)

    def _cookie(self, environ, wallet):
        secure = environ.get("HTTP_X_FORWARDED_PROTO", environ.get("wsgi.url_scheme")) == "https"
        exp = now_ms() + SESSION_DAYS * DAY
        v = "%s.%d.%s" % (wallet, exp, self._sign("session.%s.%d" % (wallet, exp))) if wallet else ""
        return "%s=%s; Path=/; HttpOnly; SameSite=Lax; Max-Age=%d%s" % (COOKIE, v, SESSION_DAYS * 86400 if wallet else 0, "; Secure" if secure else "")

    # ---------------- payments
    def _wallet(self, a, what):
        a = str(a or "").strip()
        b = solana.key(a)
        if not b or a in solana.MINTS.values():
            raise Refused(400, "%s is not a valid Solana wallet address." % what)
        if not solana.on_curve(b):
            raise Refused(400, "%s looks like a token account or program address. Use the wallet's main address, the one your wallet app shows." % what)
        return a

    def _record(self, pid, tx, wallet, token, micro, at, price_micro, days, manual=False):
        """Save one payment and extend the wallet's time. Safe to call twice for the same payment."""
        with self.lock, self.db() as c:
            c.execute("begin immediate")
            if c.execute("select 1 from payments where id=?", (pid,)).fetchone():
                return False
            cur = c.execute("select * from subs where wallet=?", (wallet,)).fetchone()
            periods, until = micro // price_micro, int(cur["paid_until"] or 0) if cur else 0
            if periods:
                until = max(until, at) + periods * days * DAY
            c.execute("insert or replace into subs values(?,?,?,?,?)", (wallet, (cur["total"] if cur else 0) + micro, until, at, cur["created"] if cur else now_ms()))
            c.execute("insert into payments values(?,?,?,?,?,?,?,?,?)", (pid, tx, wallet, token, micro, at, periods, until, 1 if manual else 0))
        return True

    def _checkout(self, wallet, token):
        """This wallet's open checkout, or a new one. Its reference is a random address that tags the payment."""
        cfg = self.config
        if token not in solana.MINTS or not cfg[token.lower()]:
            raise Refused(400, "That coin is not accepted here.")
        if not cfg["wallet"]:
            raise Refused(409, "Subscriptions are not open yet. The owner still has to add a receiving wallet.")
        if wallet == cfg["wallet"]:
            raise Refused(400, "This is the wallet that receives the payments, so it can't pay itself. Connect another wallet.")
        want = (wallet, token, int(round(cfg["price"] * 1e6)), cfg["days"], cfg["wallet"])
        with self.lock, self.db() as c:
            r = c.execute("select * from checkouts where wallet=? and token=? and micro=? and days=? and recipient=? and paid=0 and created>? order by created desc",
                          want + (now_ms() - WATCH_MS // 2,)).fetchone()
            if r:
                return dict(r)
            ref = solana.b58encode(secrets.token_bytes(32))
            c.execute("insert into checkouts values(?,?,?,?,?,?,?,?,0)", (ref,) + want + (now_ms(), now_ms() + 20000))
            return dict(c.execute("select * from checkouts where ref=?", (ref,)).fetchone())

    def _look(self, k):
        """Ask Solana whether this checkout was paid. Returns how many new payments were recorded."""
        new = 0
        for s in self.rpc("getSignaturesForAddress", [k["ref"], {"limit": 10, "commitment": "confirmed"}]):
            pid = s["signature"] + ":" + k["ref"]
            if s.get("err") is not None or self._rows("select 1 from payments where id=?", (pid,)):
                continue
            tx = self.rpc("getTransaction", [s["signature"], {"encoding": "json", "commitment": "confirmed", "maxSupportedTransactionVersion": 0}])
            micro = solana.paid_amount(tx, k["ref"], k["recipient"], k["token"])
            if micro <= 0:
                continue
            with self.lock:  # history deleted meanwhile: the checkout is gone, so this no longer counts
                if not self._rows("select 1 from checkouts where ref=?", (k["ref"],)):
                    continue
                at = (tx.get("blockTime") or s.get("blockTime") or 0) * 1000 or now_ms()
                if self._record(pid, s["signature"], k["wallet"], k["token"], micro, at, k["micro"], k["days"]):
                    new += 1
                    if micro >= k["micro"]:
                        with self.db() as c:
                            c.execute("update checkouts set paid=1 where ref=?", (k["ref"],))
        return new

    def check(self, where="next<?", args=None, limit=20):
        """Look at open checkouts. Each is looked at less often as it gets older."""
        new, err = 0, ""
        for k in self._rows("select * from checkouts where " + where + " order by next limit ?", (args or (now_ms(),)) + (limit,)):
            try:
                new += self._look(k)
            except Exception as e:
                err = str(e)[:200]
            age = now_ms() - k["created"]
            nxt = now_ms() + min(max(age // 4, 20000), 15 * 60000) if age < WATCH_MS else 2 ** 60
            with self.lock, self.db() as c:
                c.execute("update checkouts set next=? where ref=?", (nxt, k["ref"]))
        self.status = {"last": now_ms(), "error": err}
        return new

    def _watch(self):
        while True:
            time.sleep(15)
            try:
                self.check()
            except Exception as e:
                self.status = {"last": now_ms(), "error": str(e)[:200]}

    # ---------------- web
    def me(self, a):
        c = self.config
        return {"name": c["name"], "version": VERSION, "connected": bool(a.wallet), "wallet": a.wallet, "owner": a.owner, "active": a.active,
                "paid_until": a.paid_until or None, "price": c["price"], "days": c["days"], "open": bool(c["wallet"]), "ready": bool(c["admin"]),
                "coins": [t for t in solana.MINTS if c[t.lower()]]}

    def _post(self, path, b, a, environ):
        """One action. Returns (answer, cookie or None)."""
        site = environ.get("HTTP_HOST", "")
        if path == "challenge":
            w = self._wallet(b.get("wallet"), "That")
            n, t = secrets.token_hex(16), now_ms()
            m = "Sign in to %s\n\nSite: %s\nWallet: %s\nCode: %s\n\nThis is free. It is not a transaction and cannot move funds." % (self.config["name"], site, w, n)
            with self.lock:
                for k in [k for k, v in self.nonces.items() if t - v[3] > NONCE_MS]:
                    del self.nonces[k]
                while len(self.nonces) >= 5000:
                    del self.nonces[next(iter(self.nonces))]
                self.nonces[n] = (m, w, site, t)
            return {"nonce": n, "message": m}, None
        if path == "login":
            with self.lock:
                q = self.nonces.pop(str(b.get("nonce") or ""), None)
            if not q or q[2] != site or now_ms() - q[3] > NONCE_MS:
                raise Refused(401, "That sign-in request expired. Try again.")
            if not signed(q[1], q[0], str(b.get("signature") or "")):
                raise Refused(401, "That signature is not from this wallet.")
            ck = self._cookie(environ, q[1])
            return self.me(self.access({"HTTP_COOKIE": ck.split(";")[0]})), ck
        if path == "logout":
            return self.me(Access()), self._cookie(environ, None)
        if not a.wallet:
            raise Refused(401, "Connect your wallet first.")
        if path in ("pay", "qr"):
            k = self._checkout(a.wallet, str(b.get("token") or "USDC"))
            out = {"amount": k["micro"] / 1e6, "token": k["token"], "to": k["recipient"], "days": k["days"]}
            if path == "qr":  # a Solana Pay code for a phone wallet; same tag, so it is credited to this wallet whoever pays
                out["url"] = "solana:%s?%s" % (k["recipient"], urlencode({"amount": ("%.6f" % (k["micro"] / 1e6)).rstrip("0").rstrip("."), "spl-token": solana.MINTS[k["token"]],
                                                                        "reference": k["ref"], "label": self.config["name"], "message": "%d days" % k["days"]}, quote_via=quote))
                return out, None
            try:
                have, lamports, opened = solana.balances(self.rpc, a.wallet, k["recipient"], k["token"])
                if have < k["micro"]:
                    raise Refused(402, "This wallet has %.2f %s. The subscription costs %.2f." % (have // 10000 / 100, k["token"], k["micro"] / 1e6))
                if lamports < 10000 + (0 if opened else solana.RENT):
                    raise Refused(402, "This wallet needs a little SOL for the network fee (about %s SOL)." % ("0.0001" if opened else "0.0025"))
                bh = self.rpc("getLatestBlockhash", [{"commitment": "confirmed"}])["value"]["blockhash"]
            except solana.RpcError:
                raise Refused(502, "Solana could not be reached just now. Nothing was sent. Try again in a moment.")
            out["tx"] = base64.b64encode(solana.build_payment(a.wallet, k["recipient"], k["token"], k["micro"], k["ref"], bh, not opened)).decode()
            return out, None
        if path == "check":
            with self.lock:
                fresh = now_ms() - self.last_check.get(a.wallet, 0) >= 2000
                if len(self.last_check) > 5000:
                    self.last_check.clear()
                if fresh:
                    self.last_check[a.wallet] = now_ms()
            if fresh:
                self.check("wallet=? and created>?", (a.wallet, now_ms() - WATCH_MS), 4)
            return self.me(self.access(environ)), None
        if not path.startswith("admin/"):
            raise Refused(404, "Not found.")
        if not a.owner:
            raise Refused(403, "Only the admin wallet can do that.")
        return self._admin(path[6:], b, site), None

    def _admin(self, path, b, site):
        if path == "data":
            cfg = self.config
            return {"config": cfg, "version": VERSION, "status": self.status, "subs": self._rows("select * from subs order by paid_until desc limit 1000"),
                    "payments": self._rows("select * from payments order by at desc limit 500"),
                    "totals": self._rows("select token, sum(micro) micro, count(*) n from payments group by token"),
                    "waiting": self._rows("select count(*) n from checkouts where paid=0 and created>?", (now_ms() - WATCH_MS,))[0]["n"]}
        if path == "settings":
            try:
                price, days = round(float(b.get("price")), 2), int(b.get("days"))
            except (TypeError, ValueError):
                raise Refused(400, "Price and days must be numbers.")
            if not 0.01 <= price <= 1000000:
                raise Refused(400, "The price must be at least 0.01.")
            if not 1 <= days <= 3660:
                raise Refused(400, "Days must be between 1 and 3660.")
            if not (b.get("usdc") or b.get("usdt")):
                raise Refused(400, "Accept at least one coin.")
            cfg = dict(self._get("config"), name=re.sub(r"\s+", " ", str(b.get("name") or "")).strip()[:60] or "My App", price=price, days=days,
                       usdc=bool(b.get("usdc")), usdt=bool(b.get("usdt")))
            self._set("config", cfg)
            return {"ok": True}
        if path == "propose":  # 1. the exact text to sign for a new receiving or admin wallet
            kind = "admin" if b.get("kind") == "admin" else "wallet"
            cfg, good = self.config, self._seal()[3]
            e = {"kind": kind, "address": self._wallet(b.get("address"), "That"), "app": cfg["name"], "site": site, "n": good + 1, "at": now_ms()}
            if cfg["sealed"] and e["address"] == cfg[kind]:
                raise Refused(400, "That is already the %s wallet." % ("admin" if kind == "admin" else "receiving"))
            n = secrets.token_hex(16)
            with self.lock:
                self.proposed = {k: v for k, v in self.proposed.items() if now_ms() - v["at"] < NONCE_MS}
                self.proposed[n] = e
            return {"nonce": n, "message": approval_text(e)}
        if path == "approve":  # 2. saved only with the admin wallet's signature over that text
            with self.lock:
                e = self.proposed.pop(str(b.get("nonce") or ""), None)
                admin, _, _, good, _ = self._seal()
                if not e or e["n"] != good + 1 or now_ms() - e["at"] > NONCE_MS:
                    raise Refused(401, "That request expired. Nothing was changed. Try again.")
                e["signature"] = str(b.get("signature") or "")
                if not signed(admin, approval_text(e), e["signature"]):
                    raise Refused(401, "That signature is not from the admin wallet. Nothing was changed.")
                self._set("approvals", (self._get("approvals") or [])[:good] + [e])
            print("[MrStableCoin] %s wallet set to %s, signed by %s" % (e["kind"], e["address"], admin), flush=True)
            return {"ok": True}
        if path == "record":
            w = self._wallet(b.get("wallet"), "That")
            try:
                micro = int(round(float(b.get("amount")) * 1e6))
            except (TypeError, ValueError, OverflowError):
                micro = 0
            if micro <= 0:
                raise Refused(400, "Enter the amount paid.")
            cfg = self.config
            tx = re.sub(r"[^A-Za-z0-9]", "", str(b.get("tx") or ""))[:100]
            if tx and self._rows("select 1 from payments where tx=?", (tx,)):
                raise Refused(400, "That transaction is already recorded.")
            at = min(int(b.get("at") or now_ms()), now_ms())
            self._record(tx or "manual-" + secrets.token_hex(8), tx, w, "USDT" if b.get("token") == "USDT" else "USDC", micro, at, int(round(cfg["price"] * 1e6)), cfg["days"], True)
            return {"ok": True}
        if path == "clear":
            if b.get("confirm") != "DELETE":
                raise Refused(400, "Type DELETE to confirm.")
            with self.lock:
                name = "%s-backup-%s-%s.db" % (os.path.splitext(os.path.basename(self.db_path))[0], time.strftime("%Y%m%d-%H%M%S"), secrets.token_hex(2))
                src, dst = sqlite3.connect(self.db_path), sqlite3.connect(os.path.join(os.path.dirname(self.db_path), name))
                try:
                    src.backup(dst)
                finally:
                    dst.close()
                    src.close()
                with self.db() as c:
                    n = [c.execute("delete from " + t).rowcount for t in ("payments", "subs", "checkouts")]
            return {"ok": True, "payments": n[0], "subs": n[1], "backup": name}
        if path == "check":
            return {"ok": True, "new": self.check("created>?", (now_ms() - WATCH_MS,), 40), "error": self.status["error"]}
        raise Refused(404, "Not found.")

    def wrap(self, app, paid=(), admin=()):
        """WSGI middleware: works with Flask, Django and anything else that speaks WSGI."""
        inside = lambda path, rules: any(path == r.rstrip("/") or path.startswith(r.rstrip("/") + "/") for r in rules)

        def reply(start, code, body, ctype="application/json", extra=()):
            data = body if isinstance(body, bytes) else json.dumps(body).encode()
            start("%d %s" % (code, {200: "OK"}.get(code, "Error")), [("Content-Type", ctype + "; charset=utf-8"), ("Content-Length", str(len(data))),
                  ("Cache-Control", "no-cache" if ctype != "application/json" else "no-store"), ("X-Content-Type-Options", "nosniff")] + list(extra))
            return [data]

        def run(environ, start):
            path = re.sub("/+", "/", environ.get("PATH_INFO") or "/")
            if path.startswith("/mrs/"):
                return self._serve(path[5:], environ, start, reply)
            if inside(path, admin) or inside(path, paid):
                a = self.access(environ)
                if inside(path, admin) and not a.owner:
                    return reply(start, 403, {"error": "Only the admin wallet can do that."})
                if not a.active:
                    return reply(start, 402, {"error": "An active subscription is needed."})

            def framed(status, headers, exc=None):  # no other site may hide this page in a frame and steal clicks
                return start(status, [h for h in headers if h[0].lower() != "x-frame-options"] + [("X-Frame-Options", "DENY")], *([exc] if exc else []))
            return app(environ, framed)
        return run

    def _serve(self, path, environ, start, reply):
        method = environ.get("REQUEST_METHOD")
        try:
            if method == "GET" and path in FILES:
                with open(os.path.join(HERE, "static", path), "rb") as f:
                    return reply(start, 200, f.read(), FILES[path])
            a = self.access(environ)
            if method == "GET" and path == "me":
                return reply(start, 200, self.me(a))
            if method != "POST":
                raise Refused(404, "Not found.")
            origin = environ.get("HTTP_ORIGIN", "")
            if origin.partition("://")[2] != environ.get("HTTP_HOST", "") or not environ.get("CONTENT_TYPE", "").startswith("application/json"):
                raise Refused(403, "That request did not come from this site.")
            size = int(environ.get("CONTENT_LENGTH") or 0)
            if size > 20000:
                raise Refused(413, "Too large.")
            try:
                b = json.loads(environ["wsgi.input"].read(size).decode() or "{}")
            except ValueError:
                b = None
            if not isinstance(b, dict):
                raise Refused(400, "Bad request.")
            out, cookie = self._post(path, b, a, environ)
            return reply(start, 200, out, extra=[("Set-Cookie", cookie)] if cookie else ())
        except Refused as e:
            return reply(start, e.code, {"error": e.text})
