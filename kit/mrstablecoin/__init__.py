"""MrStableCoin 2: stablecoin subscriptions and paid extras inside your own web app, on several networks.

    from mrstablecoin import MrStableCoin
    mrs = MrStableCoin("My App", data="data/mrstablecoin.db", admin="<your Solana wallet>")
    app.wsgi_app = mrs.wrap(app.wsgi_app, paid=["/api/live"], admin=["/api/settings"])

Networks (each switched on in code, each with its own receiving wallet, approved in Admin):
    sol    Solana, USDC and USDT (always on: the admin wallet is a Solana wallet)
    sui    Sui, USDC, with Slush
    eth    Ethereum, USDC, with MetaMask or Phantom
    arb    Arbitrum, USDC, with MetaMask, Rabby or Backpack
    hyper  HyperEVM, USDC, with Phantom, MetaMask, Rabby or Backpack
    ledger Solana from a Ledger device (UNTESTED, off by default)

Paths in `paid` answer 402 until the visitor's wallet has an active subscription, paths in `admin` answer 403 to
everyone but the admin wallet(s). The pages it serves live under /mrs/. See INSTALL.md.

These files are the same in every app and can be replaced by a newer version. Everything that belongs to the app
(receiving wallets, prices, subscribers, payments) is in the data file, which an update never touches."""
import os, re, secrets
from .core import VERSION, DAY, Access, Refused, signed, approval_text, now_ms, Core
from . import solana
from .sui import SuiMixin, sui_addr
from .evm import EvmMixin, EVM_NETS, evm_addr
from .ledger import LedgerMixin
from .extras import GiftMixin, ExtraAdminMixin, SubRevokeMixin, EmojiMixin
from .paid import ExtrasMixin, extra_guard

NETWORKS = ("sol", "sui", "eth", "arb", "hyper")          # the default: every tested network
KNOWN = NETWORKS + ("ledger",)
HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = ("mrs.js", "networks.js", "admin.js", "extras.js")  # served together as /mrs/mrs.js

__all__ = ["MrStableCoin", "Access", "Refused", "extra_guard", "VERSION", "NETWORKS", "EVM_NETS", "sui_addr", "evm_addr"]


class MrStableCoin(ExtrasMixin, ExtraAdminMixin, LedgerMixin, EvmMixin, SubRevokeMixin, EmojiMixin, SuiMixin, GiftMixin, Core):
    def __init__(self, name, data, admin="", price=1.0, days=30, networks=NETWORKS, admin2="", tag_range=(1, 999), rpc=None, watch=True):
        """name, price, days: first-run values; the owner edits them in Admin afterwards.
        admin: the owner's Solana wallet, the root of trust (or MRS_ADMIN_WALLET on the server). admin2: an optional second
        admin wallet (MRS_ADMIN_WALLET_2). networks: which networks this app offers (MRS_NETWORKS="sol,sui,arb" overrides).
        tag_range: the millionths of a USDC added to Sui and EVM payments so each one can be matched; apps that share a
        receiving wallet must use ranges that don't overlap, such as (1, 499) and (500, 999)."""
        env = os.environ.get("MRS_NETWORKS", "").strip()
        nets = [n.strip().lower() for n in (env.split(",") if env else networks)]
        bad = [n for n in nets if n not in KNOWN]
        if bad:
            raise ValueError("Unknown network(s): %s. Known: %s" % (", ".join(bad), ", ".join(KNOWN)))
        self.networks = tuple(n for n in KNOWN if n in nets or n == "sol")
        lo, hi = int(tag_range[0]), int(tag_range[1])
        if not 1 <= lo < hi <= 999 or hi - lo < 50:
            raise ValueError("tag_range must be two numbers from 1 to 999, at least 50 apart, such as (1, 999).")
        self.tag_range = (lo, hi)
        self.admin2 = (os.environ.get("MRS_ADMIN_WALLET_2", "").strip() or admin2 or "").strip()
        super().__init__(name, data, admin=admin, price=price, days=days, rpc=rpc, watch=watch)
        if self.admin2:
            self._wallet(self.admin2, "The second admin wallet")
            if self.admin2 == self.root:
                raise ValueError("admin2 is the same wallet as admin.")

    def has_net(self, n):
        return n in self.networks

    def _tag(self, micro, used, default=None):
        """A tag in this app's range that no open checkout to the same wallet uses for the same price."""
        lo, hi = self.tag_range
        for _ in range(200):
            t = lo + secrets.randbelow(hi - lo + 1)
            if micro + t not in used:
                return t
        raise Refused(409, "Too many payments are open just now. Try again in a few minutes.")

    def me(self, a):
        r = super().me(a)
        r["networks"] = list(self.networks)
        return r

    def _serve(self, path, environ, start, reply):
        if environ.get("REQUEST_METHOD") == "GET" and path == "mrs.js":
            parts = []
            for f in PAGE:
                with open(os.path.join(HERE, "static", f), "rb") as fh:
                    parts.append(fh.read())
            return reply(start, 200, b"\n;\n".join(parts), "text/javascript")
        return super()._serve(path, environ, start, reply)
