"""Solana with a Ledger. UNTESTED: never used with a real device. Off unless the app lists "ledger" in networks.
Two routes, both on Connect Wallet under Solana: the Ledger plugged straight into the computer (the page talks to it over USB
with Ledger's own library, static/ledger-lib.js; Chrome, Brave or Edge on a computer), or a Ledger inside Phantom.
The normal sign-in asks for a plain signed message, which a Ledger can't give, so both sign a sign-in TRANSACTION instead
that only carries the sign-in text as a memo.
  - The server builds it, keeps the one-time code (5 minutes, used once, tied to this site and wallet) and checks the signed
    copy itself. It is never sent to Solana, by the page or by the server.
  - Accepted only in exactly this shape: one signer (the wallet), and nothing but the memo with this exact text, plus optional
    compute-budget instructions a wallet may add. No other program, so it can never move funds.
  - Then the normal session is handed out. Admin wallets are refused here: admin sign-in and the signing of receiving
    wallets stay on normal message signing.
Paying: the core's own Solana transfer (mrs/pay builds it). Through Phantom nothing changes. Straight from the Ledger, the page
has it signed on the device and hands it to mrs/ledger/send, which only passes on a transfer signed by the signed-in wallet
that carries that wallet's open checkout tag; the core then credits it exactly as any other payment.
Unknown until tested on a device: whether the transfer clear-signs on the Ledger or needs blind signing turned on."""
import os
import base64 as _lb64, secrets as _lsec, time as _ltime
from nacl.signing import VerifyKey as _LVerifyKey
from nacl.exceptions import BadSignatureError as _LBadSig
from .core import Refused as _LRefused
from . import solana as _lsol

LEDGER_MEMO = "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"
LEDGER_BUDGET = "ComputeBudget111111111111111111111111111111"
_LNOW = lambda: int(_ltime.time() * 1000)
LEDGER_LIB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "ledger-lib.js")   # served at /mrs/ledger-lib.js


def _lshort_read(b, i):
    n = s = 0
    while True:
        if i >= len(b) or s > 14:
            raise ValueError("short")
        c = b[i]; i += 1
        n |= (c & 127) << s; s += 7
        if not c & 128:
            return n, i


def ledger_build(wallet, text, blockhash):
    """Unsigned sign-in transaction: one memo instruction carrying `text`, signed by `wallet`, which pays no one."""
    data = text.encode()
    msg = bytes([1, 0, 1]) + _lsol._short(2) + _lsol.key(wallet) + _lsol.key(LEDGER_MEMO) + _lsol.key(blockhash) + _lsol._short(1)
    msg += bytes([1]) + _lsol._short(1) + bytes([0]) + _lsol._short(len(data)) + data
    return _lsol._short(1) + b"\0" * 64 + msg


def ledger_parse(raw):
    """(signatures, message bytes, account keys, [(program, account indexes, data)], number of signers) of a transaction."""
    n, i = _lshort_read(raw, 0)
    sigs = [raw[i + 64 * k:i + 64 * k + 64] for k in range(n)]
    msg, j = raw[i + 64 * n:], 0
    if any(len(x) != 64 for x in sigs):
        raise ValueError("short")
    v0 = msg[0] & 128
    if v0:
        if msg[0] != 128:
            raise ValueError("version")
        j = 1
    req = msg[j]
    j += 3
    nk, j = _lshort_read(msg, j)
    keys = [_lsol.b58encode(msg[j + 32 * k:j + 32 * k + 32]) for k in range(nk)]
    j += 32 * nk + 32                                      # account keys, then the blockhash
    if j > len(msg) or req != n or not keys:
        raise ValueError("short")
    ni, j = _lshort_read(msg, j)
    ixs = []
    for _ in range(ni):
        p = msg[j]; j += 1
        na, j = _lshort_read(msg, j)
        accs = msg[j:j + na]; j += na
        nd, j = _lshort_read(msg, j)
        data = msg[j:j + nd]; j += nd
        if len(accs) != na or len(data) != nd or p >= nk or any(a >= nk for a in accs):
            raise ValueError("bad")
        ixs.append((keys[p], accs, data))
    if v0:
        nl, j = _lshort_read(msg, j)
        if nl:
            raise ValueError("lookup")                     # no lookup tables: every account must be visible
    if j != len(msg):
        raise ValueError("trailing")
    return sigs, msg, keys, ixs, req


def _lsigned(wallet, msg, sig):
    try:
        _LVerifyKey(_lsol.key(wallet)).verify(msg, sig)
        return True
    except (_LBadSig, ValueError, TypeError):
        return False


def ledger_check(raw, wallet, text):
    """True only for a transaction signed by `wallet` alone whose only effect is the memo `text` (compute-budget allowed)."""
    try:
        sigs, msg, keys, ixs, req = ledger_parse(raw)
    except (ValueError, IndexError, TypeError):
        return False
    if req != 1 or keys[0] != wallet:
        return False
    memos = 0
    for prog, accs, data in ixs:
        if prog == LEDGER_MEMO:
            if data != text.encode() or any(a != 0 for a in accs):
                return False
            memos += 1
        elif prog == LEDGER_BUDGET:
            if accs or not data or data[0] not in (2, 3):   # SetComputeUnitLimit / SetComputeUnitPrice only
                return False
        else:
            return False
    return memos == 1 and _lsigned(wallet, msg, sigs[0])


class LedgerMixin:
    def __init__(self, *a, **k):
        super().__init__(*a, **k)
        self.ledger_nonces, self.ledger_hits = {}, {}

    def me(self, a):
        r = super().me(a)
        r["ledger"] = self.has_net("ledger")
        return r

    def _ledger_limit(self, key, most=10, per_ms=60000):
        now = _LNOW()
        with self.lock:
            if len(self.ledger_hits) > 5000:
                self.ledger_hits = {k: v for k, v in self.ledger_hits.items() if v and now - v[-1] < per_ms}
            q = [t for t in self.ledger_hits.get(key, []) if now - t < per_ms] + [now]
            self.ledger_hits[key] = q[-most - 1:]
            if len(q) > most:
                raise _LRefused(429, "Too many tries. Wait a minute and try again.")

    def _serve(self, path, environ, start, reply):
        if environ.get("REQUEST_METHOD") == "GET" and path == "ledger-lib.js" and self.has_net("ledger"):
            with open(LEDGER_LIB, "rb") as f:
                return reply(start, 200, f.read(), "text/javascript")
        return super()._serve(path, environ, start, reply)

    def _post(self, path, b, a, environ):
        if not path.startswith("ledger/"):
            return super()._post(path, b, a, environ)
        if not self.has_net("ledger"):
            raise _LRefused(404, "Ledger is not switched on in this app.")
        site, what = environ.get("HTTP_HOST", ""), path[7:]
        admins = self.admins() if hasattr(self, "admins") else (self.config["admin"],)
        if what == "challenge":
            w = self._wallet(b.get("wallet"), "That")
            if w in admins:
                raise _LRefused(403, "The admin wallet signs in with the normal Solana button.")
            self._ledger_limit("c:" + w)
            n, t = _lsec.token_hex(16), _LNOW()
            m = "Sign in to %s\nSite: %s\nCode: %s\nThis sign-in is never sent and moves nothing." % (self.config["name"], site, n)
            try:
                bh = self.rpc("getLatestBlockhash", [{"commitment": "confirmed"}])["value"]["blockhash"]
            except Exception:
                raise _LRefused(502, "Solana could not be reached just now. Try again in a moment.")
            with self.lock:
                for k in [k for k, v in self.ledger_nonces.items() if t - v[3] > 300000]:
                    del self.ledger_nonces[k]
                while len(self.ledger_nonces) >= 5000:
                    del self.ledger_nonces[next(iter(self.ledger_nonces))]
                self.ledger_nonces[n] = (m, w, site, t)
            return {"nonce": n, "message": m, "tx": _lb64.b64encode(ledger_build(w, m, bh)).decode()}, None
        if what == "login":
            with self.lock:
                q = self.ledger_nonces.pop(str(b.get("nonce") or ""), None)
            if not q or q[2] != site or _LNOW() - q[3] > 300000:
                raise _LRefused(401, "That sign-in request expired. Try again.")
            if q[1] in admins:
                raise _LRefused(403, "The admin wallet signs in with the normal Solana button.")
            try:
                raw = _lb64.b64decode(str(b.get("tx") or ""), validate=True)
            except Exception:
                raw = b""
            if len(raw) > 1232 or not ledger_check(raw, q[1], q[0]):
                raise _LRefused(401, "That signature is not from this wallet.")
            ck = self._cookie(environ, q[1])
            return self.me(self.access({"HTTP_COOKIE": ck.split(";")[0]})), ck
        if what == "send":    # a payment signed on the Ledger itself: passed on to Solana only if it is this wallet's checkout
            if not a.wallet or a.wallet.startswith("0x"):
                raise _LRefused(401, "Connect your wallet first.")
            self._ledger_limit("s:" + a.wallet)
            try:
                raw = _lb64.b64decode(str(b.get("tx") or ""), validate=True)
                sigs, msg, keys, ixs, req = ledger_parse(raw)
            except Exception:
                raise _LRefused(400, "Bad request.")
            refs = {r["ref"] for r in self._rows("select ref from checkouts where wallet=? and paid=0 and created>?", (a.wallet, _LNOW() - 3600000))}
            if len(raw) > 1232 or req != 1 or keys[0] != a.wallet or not refs & set(keys) or not _lsigned(a.wallet, msg, sigs[0]):
                raise _LRefused(400, "That is not this wallet's payment. Open the payment again.")
            try:
                sig = self.rpc("sendTransaction", [_lb64.b64encode(raw).decode(), {"encoding": "base64", "preflightCommitment": "confirmed"}])
            except Exception as e:
                raise _LRefused(400, "Solana refused the payment, so nothing was sent: %s" % str(e)[:160])
            return {"signature": sig}, None
        raise _LRefused(404, "Not found.")
