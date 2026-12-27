"""Paid extras: things sold on their own, on any open network, apart from (or on top of) the subscription.
  - The parts of the app that can be sold are listed in code: mrs.extra_points = {"point id": {"name": "...", "paths":
    ["/api/x"], "sel": ["#button"]}}. "paths" are API paths the server refuses (402) to anyone without the extra; "sel" are
    page elements the page script locks with a Buy button. A point with "test": True locks the admin wallets out too, so
    the owner can try buying it.
  - The owner makes the extras in Admin > Paid extras (name, price, monthly or one-time, with or without a subscription)
    and ties each to a point. An extra locks nothing until it is tied and has a price, so making one never takes anything
    away.
  - The server enforces it: wrap the app with extra_guard(mrs, app). Admin wallets always pass, except on test points.
  - Payments go to the app's own receiving wallets and are checked on chain by the server, like the subscription:
      Solana: USDC/USDT through the core's own transaction builder and payment check, tagged with a fresh reference;
      Sui and EVM: USDC, the price plus a tag of a few millionths (tag_range), never the same amount as another open
      checkout to that wallet; only that exact amount from the signed-in wallet counts.
  - Monthly: each payment adds that many days. One-time: paid once, kept for good.
  - Status: monthly extras paid on Solana have been tested with a real payment. One-time extras, and extras paid on Sui or
    an EVM network, have not yet had a real payment."""
import os, re as _ere
import json as _ajson, secrets as _asec, base64 as _ab64, threading as _athr, time as _atime
from .core import Refused as _ARefused
from . import solana as _asol
from .sui import sui_addr, sui_gql, SUI_USDC, _SUI_TX
from .evm import EVM_NETS, evm_addr, evm_rpc, _TRANSFER

ADDON_DAYS = 30          # the default length of a monthly extra
FOREVER = 253402300799000   # one-time extras: until the year 9999
_ANOW = lambda: int(_atime.time() * 1000)


class ExtrasMixin:
    extra_points = {}    # set by each app: {"point id": {"name": "...", "paths": ["/api/x"], "sel": ["#btn"], "test": False}}

    def _akv(self, k, v=None):
        with self.lock, self.db() as c:
            if v is None:
                r = c.execute("select v from kv where k=?", (k,)).fetchone()
                return r["v"] if r else ""
            c.execute("insert or replace into kv values(?,?)", (k, v))

    def __init__(self, *a, **k):
        watch = k.get("watch", True)
        super().__init__(*a, **k)
        self.addon_status = {"last": 0, "error": ""}
        with self.lock, self.db() as c:
            c.executescript("""
            create table if not exists addon_until(wallet text, addon text, until integer, primary key(wallet, addon));
            create table if not exists addon_pay(id text primary key, wallet text, addon text, net text, token text, micro integer, at integer, until integer);
            create table if not exists addon_checkouts(ref text primary key, wallet text, addon text, net text, token text, micro integer,
                                                       recipient text, created integer, paid integer default 0, tx text default '');
            """)
        if watch:
            _athr.Thread(target=self._addon_watch, daemon=True).start()

    # ---------- the list the owner edits in Admin > Paid extras
    def _addon_saved(self):
        try:
            v = _ajson.loads(self._akv("addons") or "[]")
        except ValueError:
            v = []
        return [x for x in v if isinstance(x, dict) and x.get("id")] if isinstance(v, list) else []

    def _addon_pts(self):
        return dict(self.extra_points or {})

    def addon_conf(self):
        out, pts = {}, self._addon_pts()
        for s in self._addon_saved():
            i = str(s["id"])
            t = pts.get(str(s.get("tie") or "")) or {}
            price = s.get("price") if isinstance(s.get("price"), (int, float)) else 0
            out[i] = {"id": i, "name": str(s.get("name") or i)[:60], "price": float(price), "created": s.get("created") or 0, "tie": str(s.get("tie") or "") if t else "",
                      "tied": bool(t.get("paths") or t.get("sel")), "paths": list(t.get("paths") or []), "sel": list(t.get("sel") or [])}
            days = s.get("days", ADDON_DAYS)
            out[i]["days"] = int(days) if isinstance(days, int) and 0 <= days <= 3660 else ADDON_DAYS   # 0 = one-time, kept for good
            out[i]["alone"] = bool(s.get("alone"))    # sold to anyone signed in, without a subscription
            out[i]["on"] = out[i]["tied"] and price > 0
            out[i]["test"] = bool(t.get("test"))      # a test point: admins are locked out too, so the owner can try paying
        return out

    def addon_until(self, wallet, addon):
        if not wallet:
            return 0
        r = self._rows("select until from addon_until where wallet=? and addon=?", (wallet, addon))
        return r[0]["until"] if r else 0

    def addon_ok(self, a, addon):
        """True when this visitor may use the extra now: it is off, or they are an admin, or they have a current unlock."""
        c = self.addon_conf().get(addon)
        if not c or not c["on"] or (a.owner and not c["test"]):
            return True
        return bool(a.wallet) and (a.active or c["alone"]) and self.addon_until(a.wallet, addon) > _ANOW()

    def addon_for_path(self, path):
        for i, f in self.addon_conf().items():
            if not f["on"]:
                continue
            for p in f["paths"]:
                if path == p or path.startswith(p.rstrip("/") + "/"):
                    return i
        return None

    def me(self, a):
        r = super().me(a)
        now = _ANOW()
        r["addons"] = [{"id": c["id"], "name": c["name"], "price": c["price"], "sel": c["sel"], "days": c["days"], "alone": c["alone"],
                        "until": self.addon_until(a.wallet, c["id"]) or None,
                        "unlocked": (bool(a.owner) and not c["test"]) or self.addon_until(a.wallet, c["id"]) > now}
                       for c in self.addon_conf().values() if c["on"]]
        return r

    # ---------- checkouts
    def _addon_open(self, wallet, addon, net, token=None):
        q = "select * from addon_checkouts where wallet=? and addon=? and net=? and paid=0 and created>?" + (" and token=?" if token else "") + " order by created desc"
        args = (wallet, addon, net, _ANOW() - 86400000) + ((token,) if token else ())
        r = self._rows(q, args)
        return r[0] if r else None

    def _addon_checkout(self, a, addon, net, token):
        c = self.addon_conf().get(addon)
        if not c or not c["on"]:
            raise _ARefused(404, "That is not for sale.")
        if not a.active and not a.owner and not c["alone"]:
            raise _ARefused(402, "This comes on top of the subscription. Subscribe first.")
        if c["days"] == 0 and self.addon_until(a.wallet, addon) > _ANOW():
            raise _ARefused(409, "You already have this.")
        micro = int(round(c["price"] * 1e6))
        if net == "sol":
            cfg = self.config
            if token not in _asol.MINTS or not cfg.get(token.lower()):
                raise _ARefused(400, "That coin is not accepted here.")
            to = cfg["wallet"]
            if not to:
                raise _ARefused(409, "Solana payments are not open yet.")
            if a.wallet == to:
                raise _ARefused(400, "This is the wallet that receives the payments, so it can't pay itself.")
            k = self._addon_open(a.wallet, addon, net, token)
            if not k or k["micro"] != micro or k["recipient"] != to or _ANOW() - k["created"] > 43200000:
                ref = _asol.b58encode(_asec.token_bytes(32))
                with self.lock, self.db() as cx:
                    cx.execute("insert into addon_checkouts(ref,wallet,addon,net,token,micro,recipient,created) values(?,?,?,?,?,?,?,?)",
                               (ref, a.wallet, addon, net, token, micro, to, _ANOW()))
                k = self._addon_open(a.wallet, addon, net, token)
            return k
        if net == "sui":     # USDC on Sui with Slush: price plus a small tag, matched by sender and exact amount
            to = self.sui_wallet()
            if not to:
                raise _ARefused(409, "Sui payments are not open yet.")
            if not sui_addr(a.wallet):
                raise _ARefused(400, "Connect the Sui wallet you pay from.")
            if a.wallet == to:
                raise _ARefused(400, "This is the wallet that receives the payments, so it can't pay itself.")
            with self.lock, self.db() as cx:   # an open Sui subscription checkout would also match this transfer by sender: close it
                cx.execute("update sui_checkouts set paid=2 where wallet=? and paid=0", (a.wallet,))
            k = self._addon_open(a.wallet, addon, net)
            if not k or k["micro"] - k["micro"] % 1000 != micro or not k["micro"] % 1000 or k["recipient"] != to or _ANOW() - k["created"] > 43200000:
                ref = "add-" + _asec.token_hex(12)
                with self.lock, self.db() as cx:
                    used = {r[0] for r in cx.execute("select micro from addon_checkouts where recipient=? and net='sui' and paid=0 and created>?", (to, _ANOW() - 86400000))}
                    tag = self._tag(micro, used, None)
                    if tag is None:
                        raise _ARefused(409, "Too many payments are open just now. Try again in a few minutes.")
                    cx.execute("insert into addon_checkouts(ref,wallet,addon,net,token,micro,recipient,created) values(?,?,?,?,?,?,?,?)",
                               (ref, a.wallet, addon, net, "USDC", micro + tag, to, _ANOW()))
                k = self._addon_open(a.wallet, addon, net)
            return k
        if net not in self.evm_open:
            raise _ARefused(400, "That network is not open for payments.")
        if not evm_addr(a.wallet):
            raise _ARefused(400, "Connect the EVM wallet you pay from.")
        to = self.evm_wallet(net)
        if not to:
            raise _ARefused(409, "%s payments are not open yet." % EVM_NETS[net]["name"])
        if a.wallet == to:
            raise _ARefused(400, "This is the wallet that receives the payments, so it can't pay itself.")
        k = self._addon_open(a.wallet, addon, net)
        if not k or k["micro"] - k["micro"] % 1000 != micro or not k["micro"] % 1000 or k["recipient"] != to or _ANOW() - k["created"] > 43200000:
            ref = "add-" + _asec.token_hex(12)
            with self.lock, self.db() as cx:
                since = _ANOW() - 86400000
                used = {r[0] for r in cx.execute("select micro from evm_checkouts where recipient=? and net=? and paid=0 and created>?", (to, net, since))}
                used |= {r[0] for r in cx.execute("select micro from addon_checkouts where recipient=? and net=? and paid=0 and created>?", (to, net, since))}
                tag = self._tag(micro, used, None)
                if tag is None:
                    raise _ARefused(409, "Too many payments are open just now. Try again in a few minutes.")
                cx.execute("insert into addon_checkouts(ref,wallet,addon,net,token,micro,recipient,created) values(?,?,?,?,?,?,?,?)",
                           (ref, a.wallet, addon, net, "USDC", micro + tag, to, _ANOW()))
            k = self._addon_open(a.wallet, addon, net)
        return k

    def _addon_credit(self, pid, tx, k, micro, at):
        """Record one payment for an extra: monthly adds its days, one-time keeps it for good. Safe to call twice."""
        days = (self.addon_conf().get(k["addon"]) or {}).get("days", ADDON_DAYS)
        with self.lock, self.db() as c:
            c.execute("begin immediate")
            if c.execute("select 1 from addon_pay where id=?", (pid,)).fetchone() or c.execute("select 1 from payments where id=?", (pid,)).fetchone():
                return False
            cur = c.execute("select until from addon_until where wallet=? and addon=?", (k["wallet"], k["addon"])).fetchone()
            until = FOREVER if days == 0 else max(int(cur[0]) if cur else 0, at) + days * 86400000
            c.execute("insert or replace into addon_until values(?,?,?)", (k["wallet"], k["addon"], until))
            c.execute("insert into addon_pay values(?,?,?,?,?,?,?,?)", (pid, k["wallet"], k["addon"], k["net"], k["token"], micro, at, until))
            c.execute("update addon_checkouts set paid=1 where ref=?", (k["ref"],))
        print("[MrStableCoin] extra %s paid by %s: %.6f %s on %s (%s)" % (k["addon"], k["wallet"], micro / 1e6, k["token"], k["net"], tx), flush=True)
        return True

    def _addon_look_sol(self, k):
        for s in self.rpc("getSignaturesForAddress", [k["ref"], {"limit": 10, "commitment": "confirmed"}]):
            pid = "addon:" + s["signature"] + ":" + k["ref"]
            if s.get("err") is not None or self._rows("select 1 from addon_pay where id=?", (pid,)):
                continue
            tx = self.rpc("getTransaction", [s["signature"], {"encoding": "json", "commitment": "confirmed", "maxSupportedTransactionVersion": 0}])
            micro = _asol.paid_amount(tx, k["ref"], k["recipient"], k["token"])
            if micro >= k["micro"]:
                at = (tx.get("blockTime") or s.get("blockTime") or 0) * 1000 or _ANOW()
                self._addon_credit(pid, s["signature"], k, micro, at)
                return True
            if micro > 0:
                print("[MrStableCoin] extra payment of %.6f %s is below the price (%s): not credited" % (micro / 1e6, k["token"], s["signature"]), flush=True)
        return False

    def _addon_look_evm(self, tx, k):
        """True = credited now, False = not a payment for k, None = not readable yet."""
        net = k["net"]
        pid = "addon:" + net + ":" + tx
        if self._rows("select 1 from addon_pay where id=?", (pid,)) or self._rows("select 1 from payments where id=?", (net + ":" + tx,)):
            return False
        try:
            rc = evm_rpc(net, "eth_getTransactionReceipt", [tx])
            if not rc or not rc.get("blockNumber"):
                return None
            blk = evm_rpc(net, "eth_getBlockByNumber", [rc["blockNumber"], False])
        except Exception as e:
            self.addon_status = {"last": _ANOW(), "error": str(e)[:200]}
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
        if got != k["micro"]:
            return False
        return self._addon_credit(pid, tx, k, got, at)

    def _addon_look_sui(self, digest, k):
        """True = credited now, False = not a payment for k, None = not on Sui yet / could not ask."""
        pid = "addon:sui:" + digest
        if self._rows("select 1 from addon_pay where id=?", (pid,)) or self._rows("select 1 from payments where id=?", ("sui:" + digest,)):
            return False
        try:
            t = (sui_gql(_SUI_TX, {"d": digest}) or {}).get("transaction")
        except Exception as e:
            self.addon_status = {"last": _ANOW(), "error": str(e)[:200]}
            return None
        if not t or not t.get("effects") or not (t["effects"].get("checkpoint") or {}).get("sequenceNumber"):
            return None
        ef = t["effects"]
        if ef.get("status") != "SUCCESS" or sui_addr((t.get("sender") or {}).get("address")) != k["wallet"]:
            return False
        try:
            import calendar as _acal
            at = _acal.timegm(_atime.strptime(ef["timestamp"][:19], "%Y-%m-%dT%H:%M:%S")) * 1000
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
        if got != k["micro"]:
            return False
        return self._addon_credit(pid, digest, k, got, at)

    def _addon_watch(self):
        """Every 30 s: open Solana extra checkouts are looked up by their reference; on EVM networks, new USDC transfers
        to the receiving wallet are matched to open extra checkouts by sender and exact amount."""
        while True:
            _atime.sleep(30)
            try:
                since = _ANOW() - 86400000
                for k in self._rows("select * from addon_checkouts where paid=0 and net='sol' and created>? order by created desc limit 30", (since,)):
                    self._addon_look_sol(k)
                for net in self.evm_open:
                    ks = self._rows("select * from addon_checkouts where paid=0 and net=? and created>?", (net, since))
                    to = self.evm_wallet(net)
                    key = "addon_blk:%s:%s" % (net, to)
                    if not ks or not to:
                        self._akv(key, "")
                        continue
                    head = int(evm_rpc(net, "eth_blockNumber", []), 16) - 10
                    last = int(self._akv(key) or 0) or max(0, head - EVM_NETS[net]["span"])
                    if head <= last:
                        continue
                    top = min(head, last + EVM_NETS[net]["span"])
                    logs = evm_rpc(net, "eth_getLogs", [{"fromBlock": hex(last + 1), "toBlock": hex(top), "address": EVM_NETS[net]["usdc"],
                                                         "topics": [_TRANSFER, None, "0x" + "0" * 24 + to[2:]]}])
                    done = top
                    for lg in logs or []:
                        frm = evm_addr("0x" + str((lg.get("topics") or [None, ""])[1])[-40:])
                        amt = int(lg.get("data") or "0x0", 16)
                        k = next((x for x in ks if x["wallet"] == frm and x["micro"] == amt and x["recipient"] == to), None)
                        if k and self._addon_look_evm(str(lg.get("transactionHash") or "").lower(), k) is None:
                            done = int(lg.get("blockNumber"), 16) - 1
                            break
                    self._akv(key, str(done))
                ks = self._rows("select * from addon_checkouts where paid=0 and net='sui' and created>?", (since,))
                to = self.sui_wallet() if ks else None
                if to:      # new transactions touching the Sui receiving wallet, matched to open checkouts by sender
                    key = "addon_sui_cp:" + to
                    last = int(self._akv(key) or 0)
                    if not last:
                        cp = (sui_gql("{checkpoint{sequenceNumber}}").get("checkpoint") or {}).get("sequenceNumber")
                        self._akv(key, str(max(0, int(cp) - 2000)))
                    else:
                        d = sui_gql("query($a:SuiAddress!,$c:UInt53!){transactions(first:50,filter:{affectedAddress:$a,afterCheckpoint:$c}){nodes{digest sender{address} effects{checkpoint{sequenceNumber}}}}}",
                                    {"a": to, "c": last})
                        top = last
                        for n in (d.get("transactions") or {}).get("nodes") or []:
                            cp = int(((n.get("effects") or {}).get("checkpoint") or {}).get("sequenceNumber") or 0)
                            snd = sui_addr((n.get("sender") or {}).get("address"))
                            k = next((x for x in ks if x["wallet"] == snd and x["recipient"] == to), None)
                            if k and self._addon_look_sui(n["digest"], k) is None:
                                break
                            top = max(top, cp)
                        if top > last:
                            self._akv(key, str(top))
                self.addon_status = {"last": _ANOW(), "error": ""}
            except Exception as e:
                self.addon_status = {"last": _ANOW(), "error": str(e)[:200]}

    # ---------- the page's requests: /mrs/addon/pay, /mrs/addon/paid, /mrs/addon/check
    def _post(self, path, b, a, environ):
        if not path.startswith("addon/"):
            return super()._post(path, b, a, environ)
        if not a.wallet:
            raise _ARefused(401, "Connect your wallet first.")
        what, addon = path[6:], str(b.get("addon") or "")
        if not (self.addon_conf().get(addon) or {}).get("on"):
            raise _ARefused(404, "That is not for sale.")
        net = str(b.get("net") or ("arb" if evm_addr(a.wallet) else "sui" if sui_addr(a.wallet) else "sol"))
        if net not in ("sol", "sui") and net not in EVM_NETS:
            raise _ARefused(400, "Bad request.")
        self._evm_limit("addon:" + a.wallet, 20)
        if what == "pay":
            token = str(b.get("token") or "USDC")
            k = self._addon_checkout(a, addon, net, token)
            out = {"addon": addon, "amount": k["micro"] / 1e6, "micro": k["micro"], "token": k["token"], "to": k["recipient"],
                   "days": self.addon_conf()[addon]["days"], "net": net}
            if net == "sui":
                return dict(out, coin=SUI_USDC), None
            if net != "sol":
                N = EVM_NETS[net]
                return dict(out, usdc=N["usdc"], chain=N["chain"], name=N["name"], add=N["add"], scan=N["scan"]), None
            try:
                have, lamports, opened = _asol.balances(self.rpc, a.wallet, k["recipient"], k["token"])
                if have < k["micro"]:
                    raise _ARefused(402, "This wallet has %.2f %s. It costs %.2f." % (have // 10000 / 100, k["token"], k["micro"] / 1e6))
                if lamports < 10000 + (0 if opened else _asol.RENT):
                    raise _ARefused(402, "This wallet needs a little SOL for the network fee (about %s SOL)." % ("0.0001" if opened else "0.0025"))
                bh = self.rpc("getLatestBlockhash", [{"commitment": "confirmed"}])["value"]["blockhash"]
            except _asol.RpcError:
                raise _ARefused(502, "Solana could not be reached just now. Nothing was sent. Try again in a moment.")
            out["tx"] = _ab64.b64encode(_asol.build_payment(a.wallet, k["recipient"], k["token"], k["micro"], k["ref"], bh, not opened)).decode()
            return out, None
        if what == "paid" and net == "sui":    # the signed transfer: sent to Sui from here (or its digest), then read and credited
            k = self._addon_open(a.wallet, addon, net)
            if not k:
                raise _ARefused(409, "Open the payment again: that checkout has expired.")
            digest = str(b.get("digest") or "")
            if b.get("bytes") and b.get("signature"):
                try:
                    d = sui_gql("mutation($t:Base64!,$s:[Base64!]!){executeTransaction(transactionDataBcs:$t,signatures:$s){effects{digest status}}}",
                                {"t": str(b["bytes"]), "s": [str(b["signature"])]}, timeout=30)
                    digest = (((d.get("executeTransaction") or {}).get("effects") or {}).get("digest")) or digest
                except RuntimeError as e:
                    raise _ARefused(400, "Sui refused the payment, so nothing was sent: %s" % str(e)[:160])
                except Exception:
                    raise _ARefused(502, "Sui could not be reached just now. If your wallet shows the payment, it will still be counted.")
            if not _ere.fullmatch(r"[1-9A-HJ-NP-Za-km-z]{32,50}", digest):
                raise _ARefused(400, "Bad request.")
            for _ in range(10):
                if self._addon_look_sui(digest, k) is not None:
                    break
                _atime.sleep(1.5)
            return self.me(self.access(environ)), None
        if what == "paid" and net != "sol":     # the page reports the transaction id; it is read on the network and credited
            k = self._addon_open(a.wallet, addon, net)
            tx = str(b.get("tx") or "").lower()
            if not k:
                raise _ARefused(409, "Open the payment again: that checkout has expired.")
            if not _ere.fullmatch(r"0x[0-9a-f]{64}", tx):
                raise _ARefused(400, "Bad request.")
            for _ in range(12):
                if self._addon_look_evm(tx, k) is not None:
                    break
                _atime.sleep(1.5)
            return self.me(self.access(environ)), None
        if what == "check":
            for k in self._rows("select * from addon_checkouts where wallet=? and addon=? and net='sol' and paid=0 and created>?", (a.wallet, addon, _ANOW() - 86400000)):
                try:
                    self._addon_look_sol(k)
                except Exception as e:
                    self.addon_status = {"last": _ANOW(), "error": str(e)[:200]}
            return self.me(self.access(environ)), None
        raise _ARefused(404, "Not found.")

    # ---------- Admin > Paid extras
    def _addon_wallet(self, w):
        w = str(w or "").strip()
        if evm_addr(w):
            return evm_addr(w)
        if sui_addr(w):
            return sui_addr(w)
        return self._wallet(w, "That wallet")

    def _admin(self, path, b, site):
        if path == "addons":
            now = _ANOW()
            return {"features": list(self.addon_conf().values()), "days": ADDON_DAYS, "status": self.addon_status,
                    "points": [{"id": i, "name": p.get("name") or i, "test": bool(p.get("test"))} for i, p in self._addon_pts().items()],
                    "enabled": self._rows("select wallet, addon, until from addon_until where until>? order by until desc limit 2000", (now,)),
                    "sales": self._rows("select * from addon_pay order by at desc limit 300")}
        if path in ("addons-save", "addons-delete"):
            feats = self._addon_saved()
            i = str(b.get("id") or "")
            if path == "addons-delete":
                if self._rows("select 1 from addon_until where addon=? and until>?", (i, _ANOW())):
                    raise _ARefused(409, "Some wallets still have this extra. Revoke them first.")
                feats = [f for f in feats if f["id"] != i]
            else:
                name = " ".join(str(b.get("name") or "").split())[:60]
                if not name:
                    raise _ARefused(400, "Give the extra a name.")
                try:
                    price = round(float(b.get("price")), 2)
                    days = int(b.get("days", ADDON_DAYS))
                except (TypeError, ValueError):
                    raise _ARefused(400, "The price and the days must be numbers.")
                if not 0 <= price <= 100000:
                    raise _ARefused(400, "The price must be between 0 and 100,000.")
                if not 0 <= days <= 3660:
                    raise _ARefused(400, "Days must be between 1 and 3,660, or 0 for a one-time purchase kept for good.")
                alone = bool(b.get("alone"))
                if any(f["name"].lower() == name.lower() and f["id"] != i for f in feats):
                    raise _ARefused(409, "There is already an extra with that name.")
                tie = str(b.get("tie") or "")
                if tie and tie not in self._addon_pts():
                    raise _ARefused(400, "That part of the app can't be sold here.")
                if tie and any(f.get("tie") == tie and f["id"] != i for f in feats):
                    raise _ARefused(409, "Another extra is already tied to that.")
                f = next((f for f in feats if f["id"] == i), None)
                if f:
                    if f.get("days", ADDON_DAYS) != days and self._rows("select 1 from addon_until where addon=? and until>?", (i, _ANOW())):
                        raise _ARefused(409, "Wallets already have this extra, so its length can't change now. Make a new one.")
                    f.update(name=name, price=price, tie=tie, days=days, alone=alone)
                else:
                    if len(feats) >= 100:
                        raise _ARefused(400, "That is a lot of extras. Delete one first.")
                    slug = "".join(ch if ch.isalnum() else "-" for ch in name.lower()).strip("-")[:30] or "feature"
                    feats.append({"id": slug + "-" + _asec.token_hex(2), "name": name, "price": price, "tie": tie, "days": days, "alone": alone,
                                  "created": _ANOW()})
            self._akv("addons", _ajson.dumps(feats))
            print("[MrStableCoin] paid extras: %s %s" % (path[7:], i or b.get("name")), flush=True)
            return {"ok": True, "features": list(self.addon_conf().values())}
        if path in ("addons-give", "addons-revoke"):
            i = str(b.get("id") or "")
            if i not in self.addon_conf():
                raise _ARefused(404, "No such extra.")
            w = self._addon_wallet(b.get("wallet"))
            now = _ANOW()
            with self.lock, self.db() as c:
                cur = c.execute("select until from addon_until where wallet=? and addon=?", (w, i)).fetchone()
                if path == "addons-revoke":       # ends it now; payments stay recorded, nothing is refunded
                    if not cur or int(cur[0]) <= now:
                        return {"ok": True}
                    c.execute("update addon_until set until=? where wallet=? and addon=?", (now, w, i))
                    c.execute("insert into addon_pay values(?,?,?,?,?,?,?,?)", ("revoke:%s:%s:%d" % (i, w, now), w, i, "revoke", "", 0, now, now))
                    print("[MrStableCoin] paid extra %s revoked for %s" % (i, w), flush=True)
                    return {"ok": True}
                try:
                    days = int(b.get("days") or ADDON_DAYS)
                except (TypeError, ValueError):
                    days = 0
                if not 1 <= days <= 3650:
                    raise _ARefused(400, "Give between 1 and 3,650 days.")
                until = FOREVER if self.addon_conf()[i]["days"] == 0 else max(int(cur[0]) if cur else 0, now) + days * 86400000
                c.execute("insert or replace into addon_until values(?,?,?)", (w, i, until))
                c.execute("insert into addon_pay values(?,?,?,?,?,?,?,?)", ("gift:%s:%s:%d" % (i, w, now), w, i, "gift", "", 0, now, until))
            return {"ok": True, "until": until}
        return super()._admin(path, b, site)


def extra_guard(mrs, app, prefix=""):
    """WSGI wrapper: a request for a paid extra's API path is refused (402) unless that visitor may use the extra now."""
    def guarded(environ, start):
        p = environ.get("PATH_INFO", "")
        if prefix and p.startswith(prefix):
            p = p[len(prefix) - 1:]
        addon = mrs.addon_for_path(p)
        if addon:
            a = mrs.access(environ)
            if not mrs.addon_ok(a, addon):
                c = mrs.addon_conf().get(addon) or {}
                what = "once" if c.get("days") == 0 else "for %d days" % c.get("days", ADDON_DAYS)
                body = _ajson.dumps({"error": "%s is a paid extra: %.2f %s." % (c.get("name", addon), c.get("price", 0), what), "addon": addon}).encode()
                start("402 Payment Required", [("Content-Type", "application/json"), ("Content-Length", str(len(body))), ("Cache-Control", "no-store")])
                return [body]
        return app(environ, start)
    return guarded
