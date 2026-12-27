"""Admin extras: gift subscriptions, a second admin wallet, Revoke on each subscriber, the paid-subscriber count, and a
wallet emoji. Each one adds to the core without changing it."""
import json, re, secrets, time
from .core import Refused, DAY

_xnow = lambda: int(time.time() * 1000)


class GiftMixin:
    """Admin > Payments > Gift a subscription: free days for a wallet (any network), logged apart from revenue, revocable."""
    def _gift_table(self, c):
        c.execute("create table if not exists gifts(id text primary key, wallet text, days integer, note text, at integer,"
                  " until integer, revoked integer default 0)")

    def _admin(self, path, b, site):
        if path == "gift":
            w = self._wallet(b.get("wallet"), "That")
            try:
                days = int(b.get("days") or 30)
            except (TypeError, ValueError):
                days = 0
            if not 1 <= days <= 366:
                raise Refused(400, "Days must be between 1 and 366.")
            note = re.sub(r"\s+", " ", str(b.get("note") or "")).strip()[:80] or "promo"
            t, gid = _xnow(), "gift-" + secrets.token_hex(8)
            with self.lock, self.db() as c:
                c.execute("begin immediate")
                self._gift_table(c)
                cur = c.execute("select * from subs where wallet=?", (w,)).fetchone()
                until = max(int(cur["paid_until"] or 0) if cur else 0, t) + days * DAY
                c.execute("insert or replace into subs values(?,?,?,?,?)", (w, cur["total"] if cur else 0, until, t, cur["created"] if cur else t))
                c.execute("insert into gifts values(?,?,?,?,?,?,0)", (gid, w, days, note, t, until))
            print("[MrStableCoin] gift: %d days to %s (%s)" % (days, w, note), flush=True)
            return {"ok": True, "id": gid, "wallet": w, "days": days, "paid_until": until}
        if path == "gifts":
            with self.lock, self.db() as c:
                self._gift_table(c)
            return {"gifts": self._rows("select g.*, s.paid_until now_until from gifts g left join subs s on s.wallet=g.wallet order by g.at desc limit 500")}
        if path == "revoke-gift":
            gid = str(b.get("id") or "")
            with self.lock, self.db() as c:
                c.execute("begin immediate")
                self._gift_table(c)
                g = c.execute("select * from gifts where id=?", (gid,)).fetchone()
                if not g:
                    raise Refused(404, "That gift was not found.")
                if g["revoked"]:
                    raise Refused(400, "That gift is already revoked.")
                cur = c.execute("select paid_until from subs where wallet=?", (g["wallet"],)).fetchone()
                if cur:
                    c.execute("update subs set paid_until=? where wallet=?", (max(0, int(cur["paid_until"] or 0) - g["days"] * DAY), g["wallet"]))
                c.execute("update gifts set revoked=? where id=?", (_xnow(), gid))
            print("[MrStableCoin] gift revoked: %s (%s)" % (gid, g["wallet"]), flush=True)
            return {"ok": True}
        return super()._admin(path, b, site)


class ExtraAdminMixin:
    """A second admin wallet (admin2=...): it opens the same Admin as the first one. Only the first admin wallet can sign a
    receiving wallet or a new admin wallet: that seal stays the root of trust. Like the first one, it stays in the code."""

    def access(self, environ):
        a = super().access(environ)
        if a.wallet and not a.owner and self.admin2 and a.wallet == self.admin2:
            a.owner = True
        return a

    def admins(self):
        return tuple(w for w in (self.config["admin"], self.admin2) if w)

    def _admin(self, path, b, site):
        if path == "paid-count":   # wallets whose access now is covered by a real payment; gifts and admin wallets left out
            now, adm = _xnow(), self.admins()
            with self.lock, self.db() as c:
                rows = c.execute("select distinct s.wallet from subs s join payments p on p.wallet=s.wallet"
                                 " where s.paid_until>? and p.paid_until>?", (now, now)).fetchall()
            return {"paid": sum(1 for x in rows if x["wallet"] not in adm), "at": now}
        r = super()._admin(path, b, site)
        if path == "data" and isinstance(r, dict):
            r["admin2"] = self.admin2 or ""
        return r


class EmojiMixin:
    """A signed-in wallet may keep one emoji (kv "emoji:<wallet>"); me() returns it and the page shows it left of the
    address. The page prefers an emoji the wallet app itself shares, when it shares one. Emoji only: no letters, digits or
    markup. An app with its own profile icons can set  mrs.emoji_store  to an object with .icons (list), .get(wallet) and
    .set(wallet, emoji), and the wallet emoji then is that icon."""

    emoji_store = None

    def me(self, a):
        r = super().me(a)
        if a.wallet:
            st = self.emoji_store
            if st:
                r["emoji"], r["emojis"] = st.get(a.wallet), st.icons
            else:
                with self.lock, self.db() as c:
                    x = c.execute("select v from kv where k=?", ("emoji:" + a.wallet,)).fetchone()
                r["emoji"] = x["v"] if x else ""
        return r

    def _post(self, path, b, a, environ):
        if path != "emoji/set":
            return super()._post(path, b, a, environ)
        if not a.wallet:
            raise Refused(401, "Connect your wallet first.")
        e = str(b.get("emoji") or "").strip()
        st = self.emoji_store
        if st:
            if e and e not in st.icons:
                raise Refused(400, "Pick one of the emojis.")
            st.set(a.wallet, e)
            return {"ok": True, "emoji": e}, None
        if len(e) > 16 or any(ch.isascii() and not (ch in "\u200d\ufe0f" or ch.isspace()) and (ch.isalnum() or ch in "<>&\"'`=/\\") for ch in e) \
                or any(ord(ch) < 32 or 0x202a <= ord(ch) <= 0x202e or 0x2066 <= ord(ch) <= 0x2069 for ch in e) or (e and all(ord(ch) < 0x2000 for ch in e)):
            raise Refused(400, "Pick one emoji.")
        with self.lock, self.db() as c:
            if e:
                c.execute("insert or replace into kv values(?,?)", ("emoji:" + a.wallet, e))
            else:
                c.execute("delete from kv where k=?", ("emoji:" + a.wallet,))
        return {"ok": True, "emoji": e}, None


class SubRevokeMixin:
    """Admin > Subscribers > Revoke: ends a wallet's access now (its paid time is cut to this moment, so every open session
    loses access on its next request). The payment records stay and nothing is refunded; old payments are never credited
    twice (payment ids are unique), and a new payment later counts normally. Undo gives back the time that was left.
    Admin wallets are refused."""

    def _rev_kv(self, wallet, v=None):
        with self.lock, self.db() as c:
            if v is None:
                r = c.execute("select v from kv where k=?", ("subrev:" + wallet,)).fetchone()
                return json.loads(r["v"]) if r else None
            if v == "":
                c.execute("delete from kv where k=?", ("subrev:" + wallet,))
            else:
                c.execute("insert or replace into kv values(?,?)", ("subrev:" + wallet, json.dumps(v)))

    def _admin(self, path, b, site):
        if path in ("sub-revoke", "sub-unrevoke"):
            w = str(b.get("wallet") or "").strip()
            adm = self.admins() if hasattr(self, "admins") else (self.config["admin"],)
            if not w or w in adm:
                raise Refused(400, "Admin wallets can't be revoked.")
            now = _xnow()
            with self.lock, self.db() as c:
                cur = c.execute("select paid_until from subs where wallet=?", (w,)).fetchone()
            if not cur:
                raise Refused(404, "That wallet is not a subscriber.")
            until = int(cur["paid_until"] or 0)
            if path == "sub-revoke":
                if until <= now:
                    raise Refused(409, "That subscription has already ended.")
                self._rev_kv(w, {"left": until - now, "until": until, "at": now})
                with self.lock, self.db() as c:
                    c.execute("update subs set paid_until=? where wallet=?", (now, w))
                print("[MrStableCoin] subscription revoked by admin: %s (%d days left)" % (w, (until - now) // 86400000), flush=True)
                return {"ok": True}
            r = self._rev_kv(w)
            if not r:
                raise Refused(409, "That subscription was not revoked here.")
            if until > int(r.get("at") or 0) + 1000:
                self._rev_kv(w, "")
                raise Refused(409, "This wallet has paid again since it was revoked, so it is a normal subscriber now.")
            back = max(until, now) + int(r.get("left") or 0)
            with self.lock, self.db() as c:
                c.execute("update subs set paid_until=? where wallet=?", (back, w))
            self._rev_kv(w, "")
            print("[MrStableCoin] subscription restored by admin: %s" % w, flush=True)
            return {"ok": True, "paid_until": back}
        r = super()._admin(path, b, site)
        if path == "data" and isinstance(r, dict):
            # a wallet that paid (or was gifted time) after it was revoked is a normal subscriber again: its revoke and Undo go
            with self.lock, self.db() as c:
                out = {}
                for x in c.execute("select k, v from kv where k like 'subrev:%'").fetchall():
                    w, v = x["k"][7:], json.loads(x["v"])
                    cur = c.execute("select paid_until from subs where wallet=?", (w,)).fetchone()
                    if not cur or int(cur["paid_until"] or 0) > int(v.get("at") or 0) + 1000:
                        c.execute("delete from kv where k=?", (x["k"],))
                    else:
                        out[w] = v
                r["revoked"] = out
        return r
