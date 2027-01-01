# LOFI: Downriver · Sui Testnet

[Play the browser game](https://lofi-yeti-river.vercel.app/) · [Move package](https://suiscan.xyz/testnet/object/0xa982185a5ac5d76fae8363e28b8093f1c625a33f1f1c639aff58787180ccee04)

These three previously executed test transactions were checked against the [Sui Testnet GraphQL endpoint](https://graphql.testnet.sui.io/graphql). Each returned SUCCESS. The video shows the in-game Exchange preview followed by the corresponding explorer records. The trades were executed separately via CLI.

| Action | Checkpoint | UTC | Suiscan |
| --- | --- | --- | --- |
| List | 424565058 | 2027-01-01T12:30:11.889Z | [8S34zuB3QHztU3UonCZvYK9dW9Hv1hdo8wGW5WoWww3E](https://suiscan.xyz/testnet/tx/8S34zuB3QHztU3UonCZvYK9dW9Hv1hdo8wGW5WoWww3E) |
| Buy | 424565066 | 2027-01-01T12:30:13.714Z | [6FYzzx4isvEyzshVWxj1WHo3pVyJg7e6ZfjXyWjfqDEu](https://suiscan.xyz/testnet/tx/6FYzzx4isvEyzshVWxj1WHo3pVyJg7e6ZfjXyWjfqDEu) |
| Use | 424565074 | 2027-01-01T12:30:15.541Z | [AiDDebEwSTKXN2hjz9LjM5gPNUEU2aXAJCox3y1sGNRn](https://suiscan.xyz/testnet/tx/AiDDebEwSTKXN2hjz9LjM5gPNUEU2aXAJCox3y1sGNRn) |

The Trade event identifies one unit of kind 0 (Braided Rope in the game catalog). The buyer paid 5 tLOFI and the seller received 5 tLOFI, with SUI gas accounted separately. The same buyer emitted a Used event for kind 0 eight checkpoints later. These test items have no cash value and confer no gameplay bonuses.

## Public chain records

- Seller  `0xb4d07e31ced0022ea62afacb327e9fcba33bf3b537a587ff2b302864bc778648`
- Buyer  `0x0439e2b360d99ca4c892f3c8692a99241032b87c4c9256122aeb3c3590975a3f`
- Listing  `0x01e3d122a39f5879b6b2b4561cf81d0f2b6ed7b80ef06ee5d2fca06df794706b`
- Delivery receipt  `0x755d4f3d4282a657e5bb22b48811ce95790eac45df0ba6cc46955c37d7d110ee`
- Token type  `0xa982185a5ac5d76fae8363e28b8093f1c625a33f1f1c639aff58787180ccee04::tlofi::TLOFI`