# MrStableCoin

Accept stablecoin subscriptions and payments inside your own web app. Your customers connect a wallet and pay in USDC (or USDT on Solana). The money goes straight to your own wallets: no payment company, no middleman, no account to open, and MrStableCoin never holds keys or funds.

It is a small Python package that sits inside your app. It adds a **Connect Wallet** button, a paywall, a pay panel for each network, and an **Admin** screen where you set prices and see subscribers and payments.

## Networks

| Network | Coins | Wallets | Tested with a real payment |
|---|---|---|---|
| Solana | USDC, USDT | Phantom, Solflare, Backpack and other Solana wallets, plus a QR code for phone wallets | Yes |
| Sui | USDC | Slush | Yes |
| Ethereum | USDC | Phantom, MetaMask | Yes with Phantom, not yet with MetaMask |
| Arbitrum | USDC | MetaMask, Rabby, Backpack | Yes |
| HyperEVM | USDC | Phantom, MetaMask, Rabby, Backpack | Yes with Phantom |
| Solana from a Ledger | USDC, USDT | Ledger over USB, or a Ledger inside Phantom | **No: never used with a real device. Off unless you switch it on.** |

You choose which networks your app offers. Each network has its own receiving wallet, and a network only shows up for customers once you have approved its receiving wallet in Admin. Each network is its own subscription: a customer pays and renews with the same wallet.

## What it does

- **Subscriptions.** You set a price and a length (say 5 USDC for 30 days). Paths you mark as paid answer `402 Payment Required` until the visitor's wallet has an active subscription. Paying again adds days on top of the time left.
- **Paid extras.** Sell things on their own, apart from the subscription or on top of it: one-time purchases kept for good, or a number of days. You name them and set the price in Admin, and tie each one to a part of your app. Monthly extras paid on Solana have been tested with a real payment. One-time extras, and extras paid on Sui or the EVM networks, have not yet.
- **Sign-in with a wallet.** No passwords or emails. The wallet signs a free message (it is not a transaction and moves nothing), and the server checks the signature itself.
- **Admin.** Price, length and coins; a sealed receiving wallet per network; subscribers with search and a Revoke button; payments; gifting free days; recording a Solana payment made by hand; a second admin wallet if you want one.
- **Checks on chain.** A payment is only counted after the server has looked the transaction up on the network itself. A transaction is never counted twice, and a watcher picks up payments even if the customer closed the page.
- **One script on the page.** `/mrs/mrs.js` draws everything and follows your colours through a few CSS variables.

## Quick start

Requirements: a Python web app that speaks WSGI (Flask, Django, Bottle, Pyramid), Python 3.9 or newer, and `pynacl`.

1. Copy `kit/mrstablecoin/` next to your app's main file, unchanged. Add `pynacl>=1.5` to your requirements.
2. Wrap your app:
   ```python
   from mrstablecoin import MrStableCoin
   mrs = MrStableCoin("My App", data="data/mrstablecoin.db", admin="<your Solana wallet>", price=5.0, days=30,
                      networks=("sol", "sui", "eth", "arb", "hyper"))
   app.wsgi_app = mrs.wrap(app.wsgi_app, paid=["/api/live"], admin=["/api/settings"])
   ```
3. Add these to your page:
   ```html
   <div data-mrs="connect"></div>
   <div data-mrs="gate" data-title="My App" data-text="What subscribers get, in one sentence."></div>
   <div data-mrs-show="paid"> ...your app... </div>
   <div data-mrs="admin"></div>
   <script src="/mrs/mrs.js"></script>
   ```
4. Start the app, connect your admin wallet, and in Admin approve a receiving wallet for each network you offer.
5. Make one small real payment from another wallet on each network before you invite customers.

The full steps, every setting and how the protections work are in [kit/mrstablecoin/INSTALL.md](kit/mrstablecoin/INSTALL.md). A working sample app is in [example/app.py](example/app.py).

Load paid content from a paid path after the page opens. Anything written into the page's own HTML or JavaScript can be read by anyone, so a paywall there is only decoration.

## Check your setup

With the app running:
```
python scripts/check.py http://localhost:5080 --page / --paid /api/live --admin /api/settings
```
It visits the app as a stranger and confirms the paid and admin paths are really closed. Every line should say PASS.

The offline tests sign with throwaway keys and fake the networks, so they need no wallet and no money:
```
python -m unittest discover -s tests
```

## Use it with Claude

This repository is also a Claude skill. Download it as a zip, upload it in Claude's Skills settings, then ask Claude to "make my app use MrStableCoin". [SKILL.md](SKILL.md) tells Claude how to fit the kit into an app without changing it.

## How your money is protected

- **The admin wallet is the root of trust.** It is a Solana wallet written in your app's code (or a server setting), never read from the database or a request.
- **Receiving wallets are sealed.** Setting or changing one takes a fresh signature from the admin wallet over a message that names the new address. On Sui and EVM networks the new wallet signs too, proving the address is right. The signatures are checked again before the address is used, so a stolen Admin session can't redirect payments, and an edited data file stops payments on that network until you approve an address again.
- **Payments are matched exactly.** Solana payments carry a unique reference. Sui and EVM payments must come from the signed-in wallet, and on EVM networks they carry a tiny amount tag (a few millionths of a USDC) so each one matches a single checkout.
- **What it can't protect against:** someone who can change your app's code on the server, or who has your admin wallet's key. Limit who can deploy, and keep the admin wallet apart from everyday use.

## Good to know

- For a live app use HTTPS and paid RPC endpoints. The free public ones are rate-limited.
- Payments from smart-contract wallets or through routers on EVM networks are not counted automatically. You can give that customer the days with Gift in Admin.
- Only Python WSGI servers are supported. ASGI (FastAPI, Starlette) and non-Python servers are not, in this version.
- Run one copy of the app per data file, and keep the data file on a persistent disk, out of any public folder and out of git.

## License

Apache License 2.0. See [LICENSE](LICENSE).
