import { SuiGrpcClient } from '@mysten/sui/grpc'
import { Ed25519Keypair } from '@mysten/sui/keypairs/ed25519'
import { Transaction } from '@mysten/sui/transactions'
import { requestSuiFromFaucetV2 } from '@mysten/sui/faucet'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
const c=new SuiGrpcClient({network:'localnet',baseUrl:'http://127.0.0.1:19256'})
const seller=Ed25519Keypair.generate(),buyer=Ed25519Keypair.generate()
const A=seller.toSuiAddress(),B=buyer.toSuiAddress()
for(const recipient of [A,B])await requestSuiFromFaucetV2({host:'http://127.0.0.1:19257',recipient})
const {modules,dependencies}=JSON.parse(execFileSync('sui',['move','build','-e','testnet','--dump-bytecode-as-base64'],{cwd:new URL('../market-testnet/',import.meta.url),stdio:['ignore','pipe','ignore']}))
async function send(w,name,fn){
 const tx=new Transaction();tx.setSender(w.toSuiAddress());fn(tx)
 const res=await c.signAndExecuteTransaction({transaction:tx,signer:w,include:{effects:true,objectTypes:true,events:true}})
 assert(res.Transaction,JSON.stringify(res.FailedTransaction?.status))
 const t=res.Transaction
 await c.waitForTransaction({digest:t.digest})
 console.log(name,t.digest)
 return t
}
const pub=await send(seller,'local publish',t=>{const [cap]=t.publish({modules,dependencies});t.transferObjects([cap],A)})
const pkg=pub.effects.changedObjects.find(o=>o.outputState==='PackageWrite').objectId
const coinType=pkg+'::tlofi::TLOFI',market=pkg+'::market::'
const find=(tx,type)=>{const id=Object.keys(tx.objectTypes).find(k=>tx.objectTypes[k]===market+type);assert(id,type);return id}
const issuer=find(pub,'Issuer')
const call=(t,fn,args)=>t.moveCall({target:market+fn,arguments:args,typeArguments:['buy','order','fill','refund'].includes(fn)?[coinType]:[]})
const cash=(t,balance)=>t.coin({type:coinType,balance})
const issue=await send(seller,'issue + fund',t=>{
 t.transferObjects([cash(t,10000000000n)],B)
 call(t,'issue',[t.object(issuer),t.pure.u64(1),t.pure.address(A),t.pure.u8(0),t.pure.u64(1)])
})
const lot=find(issue,'Lot')
const list=async()=>find(await send(seller,'list',t=>call(t,'list',[t.object(lot),t.pure.u64(5000000000n)])),'Listing')
let listing=await list()
await send(seller,'cancel',t=>call(t,'cancel',[t.object(listing)]))
async function check(id,owner,kind){
 const {object:o}=await c.getObject({objectId:id,include:{json:true}})
 assert.equal(o.owner.AddressOwner,owner);assert.equal(Number(o.json.kind),kind);assert.equal(Number(o.json.qty),1)
}
await check(lot,A,0)
listing=await list()
const sale=await send(buyer,'buy',t=>call(t,'buy',[t.object(listing),cash(t,5000000000n)]))
const receipt=find(sale,'Delivered')
await check(receipt,B,0)
const balance=async owner=>(await c.getBalance({owner,coinType})).balance.balance
assert.equal(await balance(A),'995000000000');assert.equal(await balance(B),'5000000000')
const use=await send(buyer,'use',t=>call(t,'use_one',[t.object(receipt)]))
assert(use.events.some(e=>e.eventType===market+'Used'&&e.json.owner===B))
console.log('PASS local only: seller 995, buyer 5 tLOFI, delivery and consumption verified')
