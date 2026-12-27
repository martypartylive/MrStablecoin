# Adding MrStableCoin 2 to a web app

Works with any Python WSGI app (Flask, Django, Bottle, Pyramid). Needs Python 3.9+ and `pynacl`. Nothing else: Ethereum signatures, Sui signatures and the network lookups are done in plain Python.

## 1. Copy this folder
Put the whole `mrstablecoin` folder next to the app's main file. Do not edit files inside it: a newer version replaces the folder. Add `pynacl>=1.5` to the app's requirements.

## 2. Wrap the app
```python
from mrstablecoin import MrStableCoin, extra_guard
mrs = MrStableCoin("My App", data="data/mrstablecoin.db", admin="<the owner's Solana wallet>", price=5.0, days=30,
                   networks=("sol", "sui", "eth", "arb", "hyper"))
app.wsgi_app = mrs.wrap(app.wsgi_app, paid=["/api/live"], admin=["/api/settings"])                 # Flask
# application = mrs.wrap(get_wsgi_application(), paid=[...], admin=[...])                         # Django, wsgi.py
```
- `paid`: paths (and everything under them) that answer 402 without an active subscription. List **every** path that returns paid data.
- `admin`: paths only the admin wallet(s) may use.
- `name`, `price` and `days` are first-run values. After that the owner edits them in Admin.
- `admin` is the root of trust and stays in the code (or in `MRS_ADMIN_WALLET`). It is a **Solana** wallet. Never read it from a database or a request.
- `admin2` (optional): a second Solana wallet that also opens Admin. Only the first one can approve receiving wallets.
- `networks`: which networks subscribers can pay on. Solana is always on.

| id | Network | Coins | Wallets on the page |
|---|---|---|---|
| `sol` | Solana | USDC, USDT | Phantom, Solflare, Backpack and other Wallet Standard wallets, plus a QR code for phone wallets |
| `sui` | Sui | USDC | Slush |
| `eth` | Ethereum | USDC | MetaMask, Phantom |
| `arb` | Arbitrum | USDC | MetaMask, Rabby, Backpack |
| `hyper` | HyperEVM | USDC | Phantom, MetaMask, Rabby, Backpack |
| `ledger` | Solana from a Ledger | USDC, USDT | Ledger over USB (Chrome, Brave, Edge) or a Ledger inside Phantom. **Untested, off by default.** |

- `tag_range=(1, 999)`: Sui and EVM payments carry a tag of a few millionths of a USDC so each one can be matched to its checkout. If two apps share a receiving wallet on an EVM network, give them ranges that don't overlap, such as `(1, 499)` and `(500, 999)`. Simpler: give each app its own receiving wallets.
- In code: `a = mrs.access(request.environ)`, then `a.active`, `a.owner`, `a.wallet`, `a.paid_until`.
- Keep the data file on a disk that persists, outside any public folder, and out of git. Run one copy of the app per data file.

Paid content must be **loaded from a paid path after the page opens**. If it is written into the page's HTML or JavaScript, anyone can read it and the paywall is only decoration.

## 3. Add four things to the page
```html
<div data-mrs="connect"></div>                    <!-- top right: Connect Wallet -->
<div data-mrs="gate" data-title="My App" data-text="What subscribers get, in one sentence."></div>
<div data-mrs-show="paid"> ...the app... </div>   <!-- also: guest, locked, owner -->
<div data-mrs="admin"></div>                      <!-- Admin, only for the admin wallets -->
<script src="/mrs/mrs.js"></script>               <!-- last, before </body> -->
```
`/mrs/mrs.js` carries everything: Connect Wallet with its network choice, the pay panels for each network, Admin with a card per network, gifts, wallet search and paid extras.

Start loading paid data when the visitor has access, and clear it when they lose it:
```js
document.addEventListener('mrs:change', e => { e.detail.active ? start() : stop() });
```
If the visitor switches to another account in their wallet app, or disconnects there, MrStableCoin signs them out and fires `mrs:change`.
If a paid request answers 402, call `MrStableCoin.refresh()`. Register the listener before `mrs.js` loads.

Colours: set `--mrs-accent`, `--mrs-accent-ink`, `--mrs-bg`, `--mrs-card`, `--mrs-ink`, `--mrs-mute`, `--mrs-line` on `:root` to match the app.

## 4. Paid extras (optional): one-off or monthly purchases
List the parts of the app that can be sold, then wrap the app once more:
```python
mrs.extra_points = {"report": {"name": "Download the report", "paths": ["/api/report"], "sel": ["#report"]}}
app.wsgi_app = extra_guard(mrs, app.wsgi_app)        # after mrs.wrap(...)
```
- `paths`: API paths that answer 402 until the visitor has bought the extra. This is the real lock.
- `sel`: page elements that show a lock and open a Buy box when clicked.
- `"test": True` locks the admin wallets out too, so the owner can try buying it.

In Admin > Paid extras the owner names each extra, sets its price and length (a number of days, or **0 for one-time, kept for good**), ticks "No subscription needed" to sell it to anyone who connects a wallet, and ties it to one of the points. Nothing is locked until an extra is tied and has a price. The owner can give an extra to a wallet and revoke it.

## 5. First run
1. Open the app and connect the admin wallet (Solana).
2. In Admin, add a **receiving wallet** for each network you switched on, by signing for it. Solana takes one signature from the admin wallet. Sui and EVM networks take two: the admin wallet, then the receiving wallet itself (this proves the address is right). Use a desktop browser with both wallet apps installed. A network only appears on Connect Wallet once its receiving wallet is approved.
3. Make one small real payment from another wallet on each network before inviting customers.

## Settings on the server
| Variable | What it does |
|---|---|
| `MRS_ADMIN_WALLET` | Used instead of `admin` in the code for as long as it is set. The way back in if the admin wallet is lost; every receiving wallet must then be approved again. |
| `MRS_ADMIN_WALLET_2` | Used instead of `admin2`. |
| `MRS_NETWORKS` | Overrides `networks`, for example `sol,sui,arb`. |
| `SOLANA_RPC` | Solana endpoint. The default is the free public one, which is rate-limited. Use a paid endpoint for a live app. |
| `SUI_GRAPHQL` | Sui GraphQL endpoint. Default: the public mainnet one. |
| `ETH_RPC`, `ARB_RPC`, `HYPEREVM_RPC` | EVM endpoints. The defaults are free public ones. Use paid ones for a live app. |

## How the receiving wallets are protected
Setting or changing a receiving wallet takes a fresh signature from the admin wallet over a message that names the new address (and, on Sui and EVM networks, a second signature from the new wallet itself). The signatures are saved with the address and checked again before it is used. A stolen Admin session can't change it, and if the data file is edited, payments on that network stop until the admin wallet approves an address again. Admin shows a red warning when a saved receiving wallet fails its check, and subscribers who already paid on that network can still sign in.

Sui wallets that sign in with Google or Apple (zkLogin) make signatures that expire after about two days, so their own signature is checked in full at approval and the admin wallet's seal is checked every time after that.

What this can't stop: someone who can change the app's **code** on the server, or who holds the admin wallet's key. Limit who can deploy, and keep the admin wallet separate from everyday use.

## How a payment is counted
- **Solana:** each checkout gets its own random tag (a Solana Pay reference) that travels inside the transfer. A payment counts only if it reached this app's receiving wallet with this app's tag. Money sent by hand has no tag: add it in Admin under "Record a payment by hand".
- **Sui:** the server looks the transaction up on Sui: succeeded, native USDC, sent by the signed-in wallet after its checkout opened, to the receiving wallet.
- **Ethereum, Arbitrum, HyperEVM:** the server reads the receipt from the network: succeeded, a native USDC transfer from the signed-in wallet to the receiving wallet, for exactly the tagged amount. Payments sent from a contract wallet or through a router are not counted.
- Each network has a watcher (every 15 to 30 seconds), so a payment counts even if the page was closed before it reported back. A transaction is never counted twice. MrStableCoin never holds keys or funds.
- Each network is its own subscription: a wallet pays and renews on the network it signed in with.

## Updating
Replace the folder and restart. The data file keeps the app's wallets, settings, subscribers and payments; new settings start with their defaults.
