# LOFI: Downriver

[Play in a desktop browser](https://lofi-yeti-river.vercel.app/) · [Sui Testnet receipts](docs/Sui-testnet.md)

![LOFI Downriver main menu](docs/menu.png)

Break out of the glacier, follow the scout through Himalayan Pass and help the ferry crew clear the river. Play solo or join a party. A wallet is optional.

## Local play

Use Python 3.11 or later. The game client and its assets are ready to serve.

```sh
python server.py --open
```

Open http://127.0.0.1:8196/index.html if the browser does not open automatically. Check the terminal for the actual port if 8196 was busy. The Python server provides local co-op and community progress. Use a desktop browser with WebGL 2 and hardware acceleration enabled.

## Project layout

- The root contains the static client, runtime bundles and game assets. The deployed entry point selects Sui Testnet.
- The gold Market and player Exchange are separate. Test tokens have no cash value. Test items confer no gameplay bonuses.
- `web3-client` contains the wallet integration. To rebuild the browser bundle, run `npm ci` and `npm run build` there. No deployment or wallet command is needed to play.
- `market-testnet` contains the published Move package and public transaction references. `market-move` contains separate mainnet source. Mainnet is inactive.
- `worker` contains the Cloudflare Durable Object backend. The production origin is restricted. Configure the origin and Vercel rewrites before hosting a fork.
- `tests` contains development checks. Browser checks may require Playwright and local fixtures.

## Local checks

```sh
python tests/party.py
python tests/market.py
python tests/river-http.py
python tests/river-work.py
```

This private project snapshot includes third-party components and artwork. Keep their notices and verify redistribution rights before making the repository public.
