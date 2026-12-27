"""Offline tests for MrStableCoin 2: real signatures from throwaway keys, networks faked. No money, no network calls.
   python3 -m unittest discover -s tests   (from the folder that holds kit/)"""
import base64, hashlib, io, json, os, secrets, sys, tempfile, time, unittest
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "kit"))
from nacl.signing import SigningKey
import mrstablecoin as M
from mrstablecoin import solana, sui as S, evm as E, paid as P

HOST = "app.test"


def sol_key():
    k = SigningKey.generate()
    return k, solana.b58encode(bytes(k.verify_key))


def sol_sign(k, text):
    return k.sign(text.encode()).signature.hex()


def sui_key():
    k = SigningKey.generate()
    pk = bytes(k.verify_key)
    return k, "0x" + hashlib.blake2b(b"\x00" + pk, digest_size=32).hexdigest()


def sui_sign(k, text):
    m = text.encode()
    d = hashlib.blake2b(bytes([3, 0, 0]) + S._uleb(len(m)) + m, digest_size=32).digest()
    return base64.b64encode(b"\x00" + k.sign(d).signature + bytes(k.verify_key)).decode()


def evm_key():
    d = secrets.randbelow(E._N - 1) + 1
    Q = E._emul(d, E._G)
    return d, "0x" + E.keccak256(Q[0].to_bytes(32, "big") + Q[1].to_bytes(32, "big"))[-20:].hex()


def evm_sign(d, text):
    m = text.encode()
    z = int.from_bytes(E.keccak256(b"\x19Ethereum Signed Message:\n" + str(len(m)).encode() + m), "big")
    while True:
        k = secrets.randbelow(E._N - 1) + 1
        R = E._emul(k, E._G)
        r = R[0] % E._N
        s = pow(k, E._N - 2, E._N) * (z + r * d) % E._N
        if r and s:
            v = R[1] % 2
            if s > E._N // 2:
                s, v = E._N - s, v ^ 1
            return "0x" + (r.to_bytes(32, "big") + s.to_bytes(32, "big") + bytes([27 + v])).hex()


class Client:
    def __init__(self, app):
        self.app, self.cookie = app, ""

    def go(self, method, path, body=None, origin=True):
        data = json.dumps(body or {}).encode() if method == "POST" else b""
        env = {"REQUEST_METHOD": method, "PATH_INFO": path, "HTTP_HOST": HOST, "wsgi.input": io.BytesIO(data), "CONTENT_LENGTH": str(len(data)),
               "CONTENT_TYPE": "application/json", "wsgi.url_scheme": "https", "HTTP_COOKIE": self.cookie}
        if origin:
            env["HTTP_ORIGIN"] = "https://" + HOST
        out = {}

        def start(status, headers, exc=None):
            out["code"] = int(status.split()[0])
            for k, v in headers:
                if k == "Set-Cookie":
                    self.cookie = v.split(";")[0]
        raw = b"".join(self.app(env, start))
        try:
            return out["code"], json.loads(raw.decode())
        except ValueError:
            return out["code"], raw

    def post(self, path, body=None):
        return self.go("POST", "/mrs/" + path, body)


def inner(environ, start):
    start("200 OK", [("Content-Type", "application/json")])
    return [b'{"ok": true}']


class FakeSolana:
    def __call__(self, method, params):
        if method == "getLatestBlockhash":
            return {"value": {"blockhash": solana.b58encode(b"\x01" * 32)}}
        if method == "getSignaturesForAddress":
            return []
        raise AssertionError(method)


class Kit(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()
        self.admk, self.adm = sol_key()
        self.adm2k, self.adm2 = sol_key()
        self.mrs = M.MrStableCoin("Test App", data=os.path.join(self.dir, "m.db"), admin=self.adm, admin2=self.adm2, price=5, days=30,
                                  rpc=FakeSolana(), watch=False)
        self.mrs.extra_points = {"pro": {"name": "Pro chart", "paths": ["/api/pro"], "sel": ["#pro"]}}
        self.app = P.extra_guard(self.mrs, self.mrs.wrap(inner, paid=["/api/live"], admin=["/api/settings"]))

    def client(self):
        return Client(self.app)

    def sol_login(self, k, w):
        c = self.client()
        code, ch = c.post("challenge", {"wallet": w})
        self.assertEqual(code, 200)
        code, me = c.post("login", {"nonce": ch["nonce"], "signature": sol_sign(k, ch["message"])})
        self.assertEqual(code, 200, me)
        return c

    def admin(self):
        return self.sol_login(self.admk, self.adm)

    # ---------- core
    def test_paywall_and_admin(self):
        c = self.client()
        self.assertEqual(c.go("GET", "/api/live")[0], 402)
        self.assertEqual(c.go("GET", "/api/settings")[0], 403)
        a = self.admin()
        self.assertEqual(a.go("GET", "/api/live")[0], 200)
        self.assertEqual(a.go("GET", "/api/settings")[0], 200)
        a2 = self.sol_login(self.adm2k, self.adm2)
        self.assertEqual(a2.go("GET", "/api/settings")[0], 200, "second admin opens Admin")
        code, d = a2.post("admin/data")
        self.assertEqual(d["admin2"], self.adm2)

    def test_bad_signature_and_other_site(self):
        k, w = sol_key()
        k2, _ = sol_key()
        c = self.client()
        _, ch = c.post("challenge", {"wallet": w})
        self.assertEqual(c.post("login", {"nonce": ch["nonce"], "signature": sol_sign(k2, ch["message"])})[0], 401)
        self.assertEqual(c.go("POST", "/mrs/logout", {}, origin=False)[0], 403)

    def test_page_script_bundle(self):
        code, js = self.client().go("GET", "/mrs/mrs.js")
        self.assertEqual(code, 200)
        for marker in (b"MrStableCoin 2, other networks", b"Admin extras", b"Paid extras"):
            self.assertIn(marker, js)
        self.assertEqual(self.client().go("GET", "/mrs/sui-lib.js")[0], 200)
        self.assertEqual(self.client().go("GET", "/mrs/ledger-lib.js")[0], 404, "Ledger is off by default")

    def test_gift_and_revoke(self):
        a = self.admin()
        k, w = sol_key()
        self.assertEqual(a.post("admin/gift", {"wallet": w, "days": 10})[0], 200)
        u = self.sol_login(k, w)
        self.assertEqual(u.go("GET", "/api/live")[0], 200)
        self.assertEqual(a.post("admin/sub-revoke", {"wallet": w})[0], 200)
        self.assertEqual(u.go("GET", "/api/live")[0], 402)
        self.assertEqual(a.post("admin/sub-unrevoke", {"wallet": w})[0], 200)
        self.assertEqual(u.go("GET", "/api/live")[0], 200)
        self.assertEqual(a.post("admin/sub-revoke", {"wallet": self.adm2})[0], 400, "admin wallets can't be revoked")

    # ---------- Sui
    def approve_sui(self, a):
        rk, rw = sui_key()
        _, p = a.post("admin/sui-propose", {"address": rw})
        code, r = a.post("admin/sui-approve", dict(address=rw, n=p["n"], at=p["at"], admin_sig=sol_sign(self.admk, p["text"]), sui_sig=sui_sign(rk, p["proof"])))
        self.assertEqual(code, 200, r)
        return rw

    def test_sui_seal_signin_and_payment(self):
        a = self.admin()
        rk, rw = sui_key()
        _, p = a.post("admin/sui-propose", {"address": rw})
        code, _ = a.post("admin/sui-approve", dict(address=rw, n=p["n"], at=p["at"], admin_sig=sol_sign(self.adm2k, p["text"]), sui_sig=sui_sign(rk, p["proof"])))
        self.assertEqual(code, 401, "only the main admin wallet seals a receiving wallet")
        rw = self.approve_sui(a)
        self.assertTrue(self.client().go("GET", "/mrs/me")[1]["sui"]["open"])
        k, w = sui_key()
        c = self.client()
        _, ch = c.post("sui/challenge", {"wallet": w})
        self.assertEqual(c.post("sui/login", {"nonce": ch["nonce"], "signature": sui_sign(k, ch["message"])})[0], 200)
        self.assertEqual(c.go("GET", "/api/live")[0], 402)
        _, o = c.post("sui/pay")
        self.assertEqual((o["to"], o["micro"]), (rw, 5000000))
        ts = time.strftime("%Y-%m-%dT%H:%M:%S", time.gmtime(time.time() + 5))
        tx = {"transaction": {"digest": "D" * 44, "sender": {"address": w}, "effects": {"status": "SUCCESS", "checkpoint": {"sequenceNumber": 9}, "timestamp": ts,
              "balanceChanges": {"nodes": [{"owner": {"address": rw}, "coinType": {"repr": S.SUI_USDC}, "amount": "5000000"}]}}}}
        old = S.sui_gql
        S.sui_gql = lambda q, v=None, timeout=15: tx
        try:
            code, me = c.post("sui/paid", {"digest": "D" * 44})
        finally:
            S.sui_gql = old
        self.assertEqual(code, 200, me)
        self.assertTrue(me["active"])
        self.assertEqual(c.go("GET", "/api/live")[0], 200)

    def test_network_switched_off(self):
        mrs = M.MrStableCoin("Off", data=os.path.join(self.dir, "o.db"), admin=self.adm, networks=["sol", "arb"], rpc=FakeSolana(), watch=False)
        c = Client(mrs.wrap(inner))
        k, w = sui_key()
        self.assertEqual(c.post("sui/challenge", {"wallet": w})[0], 404)
        self.assertEqual(mrs.evm_open, ("arb",))
        _, ew = evm_key()
        self.assertEqual(c.post("evm/challenge", {"wallet": ew})[0], 200)
        self.assertEqual(c.go("GET", "/mrs/sui-lib.js")[0], 404)
        with self.assertRaises(ValueError):
            M.MrStableCoin("Bad", data=os.path.join(self.dir, "b.db"), admin=self.adm, networks=["sol", "dogecoin"], watch=False)

    # ---------- EVM
    def approve_evm(self, a, net):
        rd, rw = evm_key()
        _, p = a.post("admin/evm-propose", {"address": rw, "net": net})
        code, r = a.post("admin/evm-approve", dict(address=rw, net=net, n=p["n"], at=p["at"], admin_sig=sol_sign(self.admk, p["text"]), evm_sig=evm_sign(rd, p["proof"])))
        self.assertEqual(code, 200, r)
        return rw

    def evm_login(self):
        d, w = evm_key()
        c = self.client()
        _, ch = c.post("evm/challenge", {"wallet": w})
        code, me = c.post("evm/login", {"nonce": ch["nonce"], "signature": evm_sign(d, ch["message"])})
        self.assertEqual(code, 200, me)
        return c, w

    def fake_receipt(self, net, frm, to, amount, at=None):
        usdc = E.EVM_NETS[net]["usdc"]
        rc = {"blockNumber": "0x10", "status": "0x1", "from": frm, "logs": [{"address": usdc, "topics": [E._TRANSFER, "0x" + "0" * 24 + frm[2:], "0x" + "0" * 24 + to[2:]], "data": hex(amount)}]}
        blk = {"timestamp": hex(int(at or time.time() + 5))}
        return lambda n, method, params, timeout=15: rc if method == "eth_getTransactionReceipt" else blk

    def test_evm_networks_exact_tag(self):
        a = self.admin()
        for net in ("eth", "arb", "hyper"):
            rw = self.approve_evm(a, net)
            c, w = self.evm_login()
            _, o = c.post("evm/pay", {"net": net})
            lo, hi = self.mrs.tag_range
            self.assertTrue(5000000 + lo <= o["micro"] <= 5000000 + hi, o)
            old = E.evm_rpc
            try:
                E.evm_rpc = self.fake_receipt(net, w, rw, o["micro"] + 1)
                _, me = c.post("evm/paid", {"net": net, "tx": "0x" + "a" * 64})
                self.assertFalse(me["active"], "a different amount is not credited")
                E.evm_rpc = self.fake_receipt(net, w, rw, o["micro"])
                _, me = c.post("evm/paid", {"net": net, "tx": "0x" + "b" * 64})
                self.assertTrue(me["active"], net)
                _, me = c.post("evm/paid", {"net": net, "tx": "0x" + "b" * 64})
            finally:
                E.evm_rpc = old
            code, d = a.post("admin/evm")
            self.assertIn(E.EVM_NETS[net]["name"], d["paid"][w])

    def test_evm_wallet_seal_is_per_network(self):
        a = self.admin()
        rw = self.approve_evm(a, "arb")
        self.assertEqual(self.mrs.evm_wallet("arb"), rw)
        self.assertEqual(self.mrs.evm_wallet("eth"), "")
        raw = json.loads(self.mrs._evm_kv("evm_wallet"))
        raw["address"] = "0x" + "1" * 40
        self.mrs._evm_kv("evm_wallet", json.dumps(raw))
        self.mrs._evm_ok.clear()
        self.assertEqual(self.mrs.evm_wallet("arb"), "", "an edited data file stops payments")

    # ---------- paid extras
    def make_extra(self, a, days, alone):
        code, r = a.post("admin/addons-save", {"name": "Pro chart", "price": "2", "days": days, "alone": alone, "tie": "pro"})
        self.assertEqual(code, 200, r)
        return r["features"][0]["id"]

    def test_one_time_extra_without_subscription(self):
        a = self.admin()
        rw = self.approve_evm(a, "arb")
        xid = self.make_extra(a, 0, True)
        c, w = self.evm_login()
        self.assertEqual(c.go("GET", "/api/pro")[0], 402)
        _, o = c.post("addon/pay", {"addon": xid, "net": "arb"})
        self.assertEqual(o["days"], 0)
        old = E.evm_rpc
        P.evm_rpc = self.fake_receipt("arb", w, rw, o["micro"])
        try:
            _, me = c.post("addon/paid", {"addon": xid, "net": "arb", "tx": "0x" + "c" * 64})
        finally:
            P.evm_rpc = old
        x = [x for x in me["addons"] if x["id"] == xid][0]
        self.assertTrue(x["unlocked"])
        self.assertGreater(x["until"], 2e14, "one-time = for good")
        self.assertEqual(c.go("GET", "/api/pro")[0], 200)
        self.assertEqual(c.go("GET", "/api/live")[0], 402, "the subscription is separate")
        self.assertEqual(c.post("addon/pay", {"addon": xid, "net": "arb"})[0], 409, "can't buy a one-time extra twice")

    def test_monthly_extra_needs_subscription(self):
        a = self.admin()
        self.approve_evm(a, "arb")
        xid = self.make_extra(a, 30, False)
        c, w = self.evm_login()
        self.assertEqual(c.post("addon/pay", {"addon": xid, "net": "arb"})[0], 402)
        a.post("admin/gift", {"wallet": w, "days": 5})
        self.assertEqual(c.post("addon/pay", {"addon": xid, "net": "arb"})[0], 200)
        self.assertEqual(a.go("GET", "/api/pro")[0], 200, "admins pass")

    def test_tag_range(self):
        with self.assertRaises(ValueError):
            M.MrStableCoin("T", data=os.path.join(self.dir, "t.db"), admin=self.adm, tag_range=(1, 10), watch=False)


if __name__ == "__main__":
    unittest.main()
