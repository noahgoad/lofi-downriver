import assert from 'node:assert/strict'
import {Transaction} from '@mysten/sui/transactions'
import {SuiGrpcClient} from '@mysten/sui/grpc'
import fs from 'node:fs'
import {coinType} from './money.mjs'
const [run,owner,kind,qty]=process.argv.slice(2)
const cfg=JSON.parse(fs.readFileSync(new URL('../river-network.json',import.meta.url)))
assert(cfg.network==='mainnet'&&cfg.coinType===coinType&&cfg.packageId&&cfg.issuer,'Activate the verified package first.')
assert(/^0x[0-9a-f]{64}$/.test(owner)&&BigInt(owner)>0n,'Use the full recipient address.')
assert(/^[1-9]\d*$/.test(run)&&BigInt(run)<2n**64n,'Use a unique approved run ID.')
assert(/^(?:[0-9]|1[0-7])$/.test(kind)&&/^[1-3]$/.test(qty),'Kind 0–17, quantity 1–3.')
const c=new SuiGrpcClient({network:'mainnet',baseUrl:'https://fullnode.mainnet.sui.io:443'})
const {object}=await c.getObject({objectId:cfg.issuer})
assert.equal(object.type,cfg.packageId+'::market::Issuer')
const tx=new Transaction()
tx.moveCall({target:cfg.packageId+'::market::issue',arguments:[tx.object(cfg.issuer),tx.pure.u64(BigInt(run)),tx.pure.address(owner),tx.pure.u8(+kind),tx.pure.u64(+qty)]})
console.log(await tx.toJSON({client:c}))
