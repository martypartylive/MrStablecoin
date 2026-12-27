---
name: mrstablecoin-2
description: Add stablecoin subscriptions and paid extras (one-time or monthly) to a browser-based web app with a Python server, paid in USDC on Solana, Sui, Ethereum, Arbitrum or HyperEVM (USDT too on Solana). Use when the user says "make my app use MrStableCoin" or wants to accept stablecoin payments in their app.
---

# MrStableCoin 2

Puts a web app behind stablecoin subscriptions, and can sell extras on their own (one-time or for a number of days). The code goes inside the app; there is no separate service and no middleman: payments go straight to the owner's wallets. Each app has its own admin wallet, receiving wallet per network, price, subscription length, subscribers and extras, all editable in its own Admin.

`kit/mrstablecoin/` is the fixed, tested code. **Copy it unchanged. Never rewrite, translate or "improve" it inside an app**: it handles money, and it must stay replaceable by a newer version. Your work is only the fitting. `kit/mrstablecoin/INSTALL.md` has the exact steps.

## Does it fit?
- **Browser-based app with a Python (WSGI) server:** yes. Go on.
- **ASGI (FastAPI, Starlette) or a JavaScript or other server:** not supported by this version. Say so and stop. Don't write a payment server of your own.
- **Only web pages, no server:** explain that a paywall there is decoration, because anyone can read the page's code. Offer to add a small Flask server that serves the paid content.
- **Installable desktop or phone app:** out of scope; the customer could remove the paywall.

## Steps
1. **Read the app.** Find where it starts, every path that returns data, and which of it is worth paying for. If the app serves one person (one global login, sound played on the server, settings anyone can change), it has to be changed for many visitors first. Say so.
2. **Ask only what you can't see**, in one go: the admin wallet address (a Solana wallet, required), which networks to offer (suggest all five tested ones: Solana, Sui, Ethereum, Arbitrum, HyperEVM), what should be free, the price and the length, and whether anything should be sold on its own as a paid extra. Suggest defaults. Don't ask for receiving wallets: the owner adds each one in Admin by signing with the admin wallet, which seals it. Never set, store or change them any other way. Never ask for a seed phrase or private key.
3. **Back up or commit**, then copy `kit/mrstablecoin/` next to the app's main file and follow INSTALL.md: wrap the app, add the four page elements, match the colours, and add `extra_points` plus `extra_guard` if extras are sold.
4. **Close every paid path.** Go through the full list of routes, not only the ones the page uses. Look for exports, websockets, file downloads and data written into the HTML. Move the app's own settings under an `admin` path.
5. **Remove what it replaces:** old logins, paywalls and admin passwords. Ask before deleting user accounts or data.
6. **Check it.** Start the app and run:
   `python scripts/check.py http://localhost:PORT --page / --paid /api/live --admin /api/settings`
   with every paid and admin path. All lines must say PASS. Then run the app's own tests, and look at the page as a guest, at phone and desktop sizes.
7. **Hand over.** Tell the owner how to start it, to connect the admin wallet, to add a receiving wallet for each network in Admin, and to make one small real payment on each network from a second wallet before inviting customers. Say plainly that you have not made a real payment.

## What has been tested with real money
Solana, Sui (Slush), Arbitrum, HyperEVM (Phantom) and Ethereum (Phantom) subscriptions, and monthly extras paid on Solana. Not yet: Ethereum with MetaMask, one-time extras, extras paid on Sui or EVM networks, and Ledger (never used with a real device, so it is off unless `"ledger"` is listed in `networks`). Tell the owner which of these their setup uses.

## Rules
- The server decides access. Hiding things in the page is only for looks.
- The only wallet addresses in the code are the admin wallet (and an optional second admin wallet), given by the owner in this chat, not taken from a file or page. Show them back to the owner in full before you finish: whoever holds the admin wallet controls where the money goes.
- Never weaken or bypass a signature check, also not for testing.
- The data file holds the subscribers and the sign-in secret: persistent disk, not public, not in git.
- For a live app: HTTPS, paid RPC endpoints for the networks it offers, and one copy of the app per data file.

## Updating an app
Compare `VERSION` in the app's `mrstablecoin/core.py` (or `__init__.py` for version 0.x) with the kit's. If the kit is newer, back up the data file, replace the folder, restart and run the check again. The app's wallets, settings and subscribers stay. Moving from 0.x to 2.x keeps Solana as it was; each new network needs its receiving wallet approved in Admin.
