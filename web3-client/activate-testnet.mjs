import {SuiGrpcClient} from '@mysten/sui/grpc'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const file=new URL('../river-testnet.json',import.meta.url)
const cfg=JSON.parse(fs.readFileSync(file))
assert(cfg.network==='testnet'&&!cfg.packageId)
const digest=process.argv[2]
assert(digest,'Expected Sui testnet publish digest')
const c=new SuiGrpcClient({network:'testnet',baseUrl:'https://fullnode.testnet.sui.io:443'})
const {Transaction:t}=await c.getTransaction({digest,include:{effects:true,objectTypes:true,transaction:true}})
assert(t?.status.success)
const local=JSON.parse(execFileSync('sui',['move','build','-e','testnet','--dump-bytecode-as-base64'],{cwd:new URL('../market-testnet/',import.meta.url)}))
const calls=t.transaction.commands.filter(cmd=>cmd.$kind==='Publish')
assert.equal(calls.length,1)
for(const key of ['modules','dependencies']) assert.deepEqual(calls[0].Publish[key],local[key])
const packageId=t.effects.changedObjects.find(o=>o.outputState==='PackageWrite').objectId
const issuer=Object.keys(t.objectTypes).find(id=>t.objectTypes[id]===packageId+'::market::Issuer')
assert(issuer)
const coinType=packageId+'::tlofi::TLOFI'
const {coinMetadata}=await c.getCoinMetadata({coinType})
assert.equal(coinMetadata.symbol,'tLOFI')
assert.equal(coinMetadata.decimals,9)
fs.writeFileSync(file,JSON.stringify({...cfg,packageId,issuer,coinType,digest},null,2)+'\n')
console.log('Verified Sui Testnet',packageId)
