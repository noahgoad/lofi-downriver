import fs from 'node:fs'
import {SuiGrpcClient} from '@mysten/sui/grpc'
import {coinType} from './money.mjs'
import assert from 'node:assert/strict'
const digest=process.argv[2]
assert(digest,'Provide the publish transaction digest')
const file=new URL('../river-network.json',import.meta.url)
const cfg=JSON.parse(fs.readFileSync(file))
assert(cfg.network==='mainnet'&&cfg.coinType===coinType&&!cfg.packageId,'Refusing to replace an existing deployment')
const client=new SuiGrpcClient({network:'mainnet',baseUrl:'https://fullnode.mainnet.sui.io:443'})
const {Transaction:t}=await client.getTransaction({digest,include:{effects:true,objectTypes:true,transaction:true}})
assert(t?.status.success)
const changes=t.effects.changedObjects
const pkg=changes.find(o=>o.outputState==='PackageWrite')?.objectId
assert(pkg)
const issuer=changes.find(o=>t.objectTypes[o.objectId]===pkg+'::market::Issuer')
assert(issuer)
const publish=t.transaction.commands.find(cmd=>cmd.$kind==='Publish').Publish
const local=JSON.parse(fs.readFileSync(new URL('../market-package.json',import.meta.url)))
assert.deepEqual(publish.modules,local.modules,'Unexpected market bytecode')
assert.deepEqual(publish.dependencies,local.dependencies)
fs.writeFileSync(file,JSON.stringify({...cfg,packageId:pkg,issuer:issuer.objectId,digest},null,2))
console.log('Activated',pkg)
