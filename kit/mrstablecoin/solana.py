"""The few pieces of Solana that MrStableCoin needs: addresses, one payment transaction, and reading it back.
It never holds a key and never signs. The customer's own wallet does that."""
import base64, hashlib, json, struct, time, urllib.request

B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"
MINTS = {"USDC": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", "USDT": "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB"}
TOKEN = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
ATA_PROGRAM = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"
SYSTEM = "11111111111111111111111111111111"
RENT = 2039280  # lamports locked when a token account is opened


def b58encode(b):
    n, s = int.from_bytes(b, "big"), ""
    while n:
        n, r = divmod(n, 58)
        s = B58[r] + s
    return "1" * (len(b) - len(b.lstrip(b"\0"))) + s


def b58decode(s):
    n = 0
    for ch in s:
        n = n * 58 + B58.index(ch)
    return b"\0" * (len(s) - len(s.lstrip("1"))) + n.to_bytes((n.bit_length() + 7) // 8, "big")


def key(a):
    """The 32 bytes of a Solana address, or None."""
    if not isinstance(a, str) or not 32 <= len(a) <= 44:
        return None
    try:
        b = b58decode(a)
    except ValueError:
        return None
    return b if len(b) == 32 else None


_P = 2 ** 255 - 19
_D = -121665 * pow(121666, _P - 2, _P) % _P


def on_curve(b):
    """True for an ordinary wallet. Token accounts and other program-made addresses are off the curve."""
    y = int.from_bytes(b, "little") & (2 ** 255 - 1)
    u, v = (y * y - 1) % _P, (_D * y * y + 1) % _P
    x2 = u * pow(v, _P - 2, _P) % _P
    return x2 == 0 or pow(x2, (_P - 1) // 2, _P) == 1


def token_account(owner, mint):
    """Where a wallet keeps one coin (its associated token account)."""
    for bump in range(255, -1, -1):
        h = hashlib.sha256(key(owner) + key(TOKEN) + key(mint) + bytes([bump]) + key(ATA_PROGRAM) + b"ProgramDerivedAddress").digest()
        if not on_curve(h):
            return b58encode(h)
    raise ValueError("no address")


def _short(n):
    out = b""
    while n > 127:
        out += bytes([n & 127 | 128])
        n >>= 7
    return out + bytes([n])


def build_payment(payer, recipient, coin, micro, reference, blockhash, open_account):
    """Unsigned transaction: move `micro` millionths of a coin from payer to recipient, tagged with `reference`."""
    mint = MINTS[coin]
    src, dst = token_account(payer, mint), token_account(recipient, mint)
    ixs = []  # (program, [(address, signer, writable)], data)
    if open_account:
        ixs.append((ATA_PROGRAM, [(payer, 1, 1), (dst, 0, 1), (recipient, 0, 0), (mint, 0, 0), (SYSTEM, 0, 0), (TOKEN, 0, 0)], b"\x01"))
    ixs.append((TOKEN, [(src, 0, 1), (mint, 0, 0), (dst, 0, 1), (payer, 1, 0), (reference, 0, 0)], struct.pack("<BQB", 12, micro, 6)))
    flags = {payer: [1, 1]}
    for prog, metas, _ in ixs:
        for a, s, w in metas + [(prog, 0, 0)]:
            f = flags.setdefault(a, [0, 0])
            f[0] |= s
            f[1] |= w
    order = sorted(flags, key=lambda a: (a != payer, -flags[a][0], -flags[a][1]))
    signers = [a for a in order if flags[a][0]]
    msg = bytes([len(signers), sum(1 for a in signers if not flags[a][1]), sum(1 for a in order if flags[a] == [0, 0])])
    msg += _short(len(order)) + b"".join(key(a) for a in order) + key(blockhash) + _short(len(ixs))
    for prog, metas, data in ixs:
        msg += bytes([order.index(prog)]) + _short(len(metas)) + bytes(order.index(a) for a, _, _ in metas) + _short(len(data)) + data
    return _short(len(signers)) + b"\0" * 64 * len(signers) + msg


def paid_amount(tx, reference, recipient, coin):
    """Millionths of `coin` that this finished transaction moved to recipient under exactly this reference.
    Each transfer carries one reference, so one payment can never count for two checkouts or two apps."""
    if not tx or (tx.get("meta") or {}).get("err") is not None or not tx.get("meta"):
        return 0
    m = tx["transaction"]["message"]
    extra = tx["meta"].get("loadedAddresses") or {}
    keys = list(m["accountKeys"]) + list(extra.get("writable") or []) + list(extra.get("readonly") or [])
    mint, total = MINTS[coin], 0
    dst = token_account(recipient, mint)
    for ix in m["instructions"]:
        if keys[ix["programIdIndex"]] != TOKEN:
            continue
        acc, data = [keys[i] for i in ix["accounts"]], b58decode(ix["data"])
        if data[:1] == b"\x0c" and len(data) == 10 and len(acc) == 5 and acc[1] == mint and acc[2] == dst and acc[4] == reference and acc[0] != dst:
            total += struct.unpack("<Q", data[1:9])[0]
        elif data[:1] == b"\x03" and len(data) == 9 and len(acc) == 4 and acc[1] == dst and acc[3] == reference and acc[0] != dst:
            total += struct.unpack("<Q", data[1:9])[0]
    return total


class RpcError(Exception):
    pass


class Rpc(object):
    def __init__(self, url):
        self.url = url

    def __call__(self, method, params, tries=3):
        body = json.dumps({"jsonrpc": "2.0", "id": 1, "method": method, "params": params}).encode()
        for n in range(tries):
            try:
                req = urllib.request.Request(self.url, data=body, headers={"Content-Type": "application/json"})
                with urllib.request.urlopen(req, timeout=12) as r:
                    a = json.loads(r.read().decode())
                if a.get("error"):
                    raise RpcError(str(a["error"].get("message") or a["error"])[:200])
                return a["result"]
            except Exception as e:
                if n == tries - 1:
                    raise RpcError(str(e)[:200])
                time.sleep(0.7 * (n + 1))


def balances(rpc, payer, recipient, coin):
    """(customer's coin in millionths, customer's lamports, recipient can already receive this coin)"""
    mint = MINTS[coin]
    v = rpc("getMultipleAccounts", [[token_account(payer, mint), token_account(recipient, mint), payer], {"encoding": "base64", "commitment": "confirmed"}])["value"]
    have = struct.unpack("<Q", base64.b64decode(v[0]["data"][0])[64:72])[0] if v[0] else 0
    return have, (v[2] or {}).get("lamports", 0), v[1] is not None
