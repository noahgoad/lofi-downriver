<div align="center">

# LOFI: Downriver

**A desktop browser RPG for one to four players**

[**Play now**](https://lofi-yeti-river.vercel.app/) · [**Watch the demo · 1:48**](https://youtu.be/bNXEosv94dg) · [**Verify the trade**](#sui-testnet-receipts) · [**Run locally**](#run-locally)

[![Lofi paddles a wooden raft past a snowy village at night. Open the gameplay demo on YouTube.](docs/menu.png)](https://youtu.be/bNXEosv94dg)

</div>

Lofi wakes inside a glacier. A scout leads him across the ice to a familiar village, but the mechanic is missing. Downstream, a conveyor is dumping waste into the river. To reopen the ferry route, you’ll have to get past the machines, reverse the belt and steer a raft through the spillway.

Open the [game](https://lofi-yeti-river.vercel.app/) in a desktop browser with WebGL 2, select **New game** and enter a name. Press **F** to break the ice. You can play solo or open **Party** to share a room with up to three other players. You only need a wallet for the Exchange.

## Follow the river

| Break out of the glacier | Follow the scout |
| :--- | :--- |
| [![Lofi inside a blue ice crystal at the start of the game](docs/gameplay/ice.jpg)](docs/gameplay/ice.jpg) | [![An ice path forming toward the village square](docs/gameplay/walk.jpg)](docs/gameplay/walk.jpg) |
| **Disable the baling press** | **Steer between the buoys** |
| [![Fighting the baling press on the sorting dock](docs/gameplay/belt.jpg)](docs/gameplay/belt.jpg) | [![Paddling a raft through the spillway between two cliffs](docs/gameplay/ride.jpg)](docs/gameplay/ride.jpg) |

**Jump to a scene** · [Himalayan Pass](https://youtu.be/bNXEosv94dg?t=18) · [The Bottle Line](https://youtu.be/bNXEosv94dg?t=34) · [Yeti Village](https://youtu.be/bNXEosv94dg?t=45) · [Exchange](https://youtu.be/bNXEosv94dg?t=60)

## Two stalls in Yeti Village

![The fountain and trading stalls in Yeti Village](docs/gameplay/square.jpg)

| Market · Gold | Exchange · Sui Testnet |
| :--- | :--- |
| [![Village trader selling Berry Tonic and field supplies](docs/gameplay/market.jpg)](docs/gameplay/market.jpg) | [![Exchange clerk showing the Testnet gear catalog and Connect Sui button](docs/gameplay/exchange.jpg)](docs/gameplay/exchange.jpg) |
| Spend in-game Gold at the village trader. A Berry Tonic costs **15 Gold** and restores health. | Browse gear, then select **Connect Sui** to connect a Testnet wallet. Player trades use **tLOFI**. Gas is paid separately in test SUI. |

The hosted build uses **Sui Testnet**. Test tokens have no cash value, and test items grant no gameplay bonuses. Mainnet trading is inactive.

## Sui Testnet receipts

Two wallets traded **one Braided Rope for 5 tLOFI**. The buyer spent 5 tLOFI and the seller received 5 tLOFI. Eight checkpoints later, the buyer used the item.

The [demo at 1:11](https://youtu.be/bNXEosv94dg?t=71) shows the explorer records. The transactions below were executed through the Sui CLI, separately from the in-game Exchange preview.

| Action | Checkpoint | Result | Suiscan |
| :--- | ---: | :--- | :--- |
| Seller lists the rope | 424,565,058 | Success | [Listing receipt ↗](https://suiscan.xyz/testnet/tx/8S34zuB3QHztU3UonCZvYK9dW9Hv1hdo8wGW5WoWww3E) |
| Buyer pays 5 tLOFI | 424,565,066 | Success | [Purchase receipt ↗](https://suiscan.xyz/testnet/tx/6FYzzx4isvEyzshVWxj1WHo3pVyJg7e6ZfjXyWjfqDEu) |
| Buyer uses the rope | 424,565,074 | Success | [Item use receipt ↗](https://suiscan.xyz/testnet/tx/AiDDebEwSTKXN2hjz9LjM5gPNUEU2aXAJCox3y1sGNRn) |

To verify the transfer, open the purchase receipt and compare the two tLOFI balance changes. In **Events**, match the buyer in `market::Trade` to the owner in `market::Used` on the item use receipt. Both events identify item kind `0`, the [Braided Rope](river-market.js).

[Published Move package](https://suiscan.xyz/testnet/object/0xa982185a5ac5d76fae8363e28b8093f1c625a33f1f1c639aff58787180ccee04) · [Wallets, object IDs and timestamps](docs/Sui-testnet.md) · [Transaction digests](market-testnet/receipts.json) · [Move source](market-testnet/sources/market.move)

## Run locally

Use Python 3.11 or later and a desktop browser with hardware acceleration enabled. The repository includes the browser bundles and game assets.

```sh
git clone https://github.com/noahgoad/lofi-downriver.git
cd lofi-downriver
python server.py --open
```

If the browser stays closed, open [localhost:8196](http://127.0.0.1:8196/index.html). The server prints the selected port if 8196 is busy. The local server handles co-op rooms and community progress independently of the hosted game.

<details>
<summary><strong>Development and local checks</strong></summary>

| Component | Location |
| :--- | :--- |
| Browser entry point and local server | [index.html](index.html) · [server.py](server.py) |
| Story, encounters and raft movement | [lofi-story.js](lofi-story.js) · [lofi-combat.js](lofi-combat.js) · [lofi-raft.js](lofi-raft.js) |
| Terrain, lighting and models | [hd2d](hd2d) · [yeti](yeti) · [modelos3d](modelos3d) |
| Wallet integration and Testnet configuration | [web3-client](web3-client) · [river-testnet.json](river-testnet.json) |
| Hosted co-op and community progress | [Cloudflare Worker](worker) · [Vercel routing](vercel.json) |

Run the local Python checks from the repository root.

```sh
python tests/party.py
python tests/market.py
python tests/river-http.py
python tests/river-work.py
```

To rebuild the wallet client, run `npm ci` and `npm run build` inside `web3-client`. This updates `river-sui.js`. The build requires no wallet credentials. For a separate deployment, set your own Worker origin allowlist and update the Vercel rewrites.

</details>

## Credits

Inspired by [Lofi the Yeti](https://lofitheyeti.com/). The project builds on RuneHunters and draws on [BittyBeasts](https://github.com/mudl-world/bittybeasts) for interface design. Third-party code, artwork and trademarks remain subject to their respective rights and licenses.

[Three.js](hd2d/THREE-LICENSE.txt) · [Kontra](kontra-sheet.LICENSE) · [Pixelify Sans](arte/kit/pixelify-LICENSE) · [Silkscreen](arte/kit/silkscreen-LICENSE)
