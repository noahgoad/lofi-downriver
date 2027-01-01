import { SuiGrpcClient } from '@mysten/sui/grpc'
import { Transaction } from '@mysten/sui/transactions'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
const cli=(...args)=>execFileSync('sui',args,{encoding:'utf8'}).trim()
assert.equal(cli('client','active-env'),'testnet')
const c=new SuiGrpcClient({network:'testnet',baseUrl:'https://fullnode.testnet.sui.io:443'})
const A=cli('client','active-address'),B=JSON.parse(cli('client','addresses','--json')).addresses.find(([n])=>n==='lofi-test-buyer')[1]
assert.notEqual(A,B)
const seller=A,buyer=B,config=JSON.parse(fs.readFileSync(new URL('../river-testnet.json',import.meta.url)))
assert(config.network==='testnet'&&config.packageId&&config.digest)
const include={effects:true,objectTypes:true,events:true}
const pub=(await c.getTransaction({digest:config.digest,include})).Transaction
assert(pub.status.success&&pub.effects.changedObjects.some(o=>o.outputState==='PackageWrite'&&o.objectId===config.packageId))
const log=new URL('../market-testnet/receipts.json',import.meta.url)
const journal=fs.existsSync(log)?JSON.parse(fs.readFileSync(log)):{A,B,digest:config.digest,steps:[]}
assert(journal.A===A&&journal.B===B&&journal.digest===config.digest)
let step=0
async function send(w,name,fn){
 const prev=journal.steps[step++]
 if(prev){
  assert.equal(prev.name,name)
  const t=(await c.getTransaction({digest:prev.digest,include})).Transaction
  assert(t?.status.success)
  return t
 }
 const tx=new Transaction();tx.setSender(w);tx.paymentCoin=(await c.listCoins({owner:w,coinType})).objects[0]?.objectId;fn(tx)
 tx.setGasPayment((await c.listCoins({owner:w})).objects.map(({objectId,digest,version})=>({objectId,digest,version})))
 tx.setGasBudget(15000000n);tx.setGasPrice((await c.getReferenceGasPrice()).referenceGasPrice);tx.setExpiration({None:true})
 const bytes=await tx.build({client:c})
 const sim=await c.simulateTransaction({transaction:bytes,include:{effects:true}})
 assert(sim.Transaction?.status.success,JSON.stringify(sim.FailedTransaction?.status))
 const budget=BigInt(tx.getData().gasData.budget)
 console.log(name,'budget',String(budget))
 assert(budget<=1500000000n)
 const sig=JSON.parse(cli('keytool','sign','--address',w,'--data',Buffer.from(bytes).toString('base64'),'--json'))
 assert(sig.suiSignature,Object.keys(sig).join(','))
 const digest=await tx.getDigest({client:c})
 journal.steps.push({name,digest})
 fs.writeFileSync(log,JSON.stringify(journal,null,2))
 const res=await c.executeTransaction({transaction:bytes,signatures:[sig.suiSignature],include})
 assert(res.Transaction,JSON.stringify(res.FailedTransaction?.status))
 await c.waitForTransaction({digest})
 console.log(name,digest)
 return res.Transaction
}
const pkg=pub.effects.changedObjects.find(o=>o.outputState==='PackageWrite').objectId
const coinType=pkg+'::tlofi::TLOFI',market=pkg+'::market::'
const find=(tx,type)=>{const id=Object.keys(tx.objectTypes).find(k=>tx.objectTypes[k]===market+type);assert(id,type);return id}
const issuer=find(pub,'Issuer')
const call=(t,fn,args)=>t.moveCall({target:market+fn,arguments:args,typeArguments:['buy','order','fill','refund'].includes(fn)?[coinType]:[]})
const cash=(t,balance)=>t.splitCoins(t.object(t.paymentCoin),[balance])[0]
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
if(journal.steps.length===3)await check(lot,A,0)
listing=await list()
const sale=await send(buyer,'buy',t=>call(t,'buy',[t.object(listing),cash(t,5000000000n)]))
const receipt=find(sale,'Delivered')
if(journal.steps.length===5)await check(receipt,B,0)
const balance=async owner=>(await c.getBalance({owner,coinType})).balance.balance
assert.equal(await balance(A),'995000000000');assert.equal(await balance(B),'5000000000')
const use=await send(buyer,'use',t=>call(t,'use_one',[t.object(receipt)]))
assert(use.events.some(e=>e.eventType===market+'Used'&&e.json.owner===B))
console.log('PASS testnet: seller 995, buyer 5 tLOFI, delivery and consumption verified')
