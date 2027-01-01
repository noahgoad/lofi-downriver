import {getWallets} from '@wallet-standard/app';
import {SuiGrpcClient} from '@mysten/sui/grpc';
import {Transaction} from '@mysten/sui/transactions';
import {kiosk} from '@mysten/kiosk';
import {coinType as mainCoin,amount,format} from './money.mjs';
const type='0xb07b09b016d28f989b6adda8069096da0c0a0ff6490f6e0866858c023b061bee::mystic_yeti::MysticYeti';
const testing=new URLSearchParams(globalThis.location?.search).get('network')==='testnet';
const network=testing?'testnet':'mainnet',chain='sui:'+network,label=testing?'Testnet':'Mainnet';
const endpoint='https://graphql.'+network+'.sui.io/graphql';
let coinType=mainCoin;
const rpc=network=>new SuiGrpcClient({network,baseUrl:'https://fullnode.'+network+'.sui.io:443'});
let pkg,wallet,account,identity,client;

function choose(list){
 if(list.length===1)return list[0];
 const index=Number(prompt('Choose a Sui wallet\n'+list.map((w,i)=>(i+1)+' · '+w.name).join('\n')))-1;
 if(!list[index])throw Error('No wallet selected.');
 return list[index]
}
async function owned(c,address,t){
 let cursor,items=[];
 do{
  const page=await c.listOwnedObjects({owner:address,type:t,include:{json:true},cursor});
  items.push(...page.objects);cursor=page.hasNextPage?page.cursor:null;
 }while(cursor);
 return items;
}
async function mystics(address){
 const c=rpc('mainnet').$extend(kiosk());
 const found=new Set((await owned(c,address,type)).map(o=>o.objectId));
 let next=null;
 do{
 const page=await c.kiosk.getOwnedKiosks({address,pagination:{cursor:next}});
 next=page.hasNextPage?page.nextCursor:null;
 const {kioskOwnerCaps}=page;
 for(const cap of kioskOwnerCaps){
  const data=await c.kiosk.getKiosk({id:cap.kioskId});
  for(const item of data.items)if(item.type===type)found.add(item.objectId)
 }
 }while(next);
 return [...found];
}

export async function walletSession(){
 const list=getWallets().get().filter(w=>w.chains.includes(chain)&&w.features['standard:connect'])
 if(!list.length)throw Error('No Sui wallet found. Install a Sui wallet and select '+label+'.')
 const w=choose(list)
 const {accounts}=await w.features['standard:connect'].connect()
 const a=accounts.find(x=>x.chains.includes(chain))
 if(!a)throw Error('Select Sui '+label+' in your wallet.')
 return {wallet:w,account:a}
}
export async function connect(){
 previous=null
 ;({wallet,account}=await walletSession())
 client=rpc(network)
 const cfg=await fetch(testing?'./river-testnet.json':'./river-network.json',{cache:'no-store'}).then(r=>r.json())
 if(testing&&!cfg.packageId)throw Error('Testnet deployment pending. No transactions enabled.')
 if(cfg.network!==network||cfg.coinType!==(testing?cfg.packageId+'::tlofi::TLOFI':mainCoin))throw Error('Invalid '+label+' market configuration.')
 coinType=cfg.coinType
 pkg=cfg.packageId
 if(pkg!==null&&!/^0x[a-f0-9]{64}$/.test(pkg))throw Error('Invalid market package.')
 identity=testing?'Testnet only':await Promise.race([mystics(account.address).then(ids=>ids.length+' Mystic Yeti').catch(()=>''),new Promise(r=>setTimeout(()=>r(''),3500))])
 return {ready:true}
}
export function leave(){previous=null;wallet=account=null}
async function query(query,t,a){
 const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,variables:{t,a}}),signal:AbortSignal.timeout(12000)})
 const data=await res.json()
 if(!res.ok||data.errors?.length)throw Error('Market index unavailable. Refresh to retry.')
 return data.data
}
async function listings(type='Listing'){
 const results=[];let after=null
 do{
  const filter=pkg+'::market::'+type+(type==='Order'?'<'+coinType+'>':'')
  const {objects:{nodes,pageInfo}}=await query('query($t:String!, $a:String){objects(first:50,after:$a,filter:{type:$t}){pageInfo{hasNextPage endCursor} nodes{address asMoveObject{contents{json}}}}}',filter,after)
  for(const obj of nodes){
   const v=obj.asMoveObject.contents.json
   const lot=type==='Order'?v:v.lot
   results.push({id:obj.address,owner:v.buyer||v.seller,kind:Number(lot.kind),price:format(v.price),qty:Number(lot.qty??1)})
  }
  after=pageInfo.hasNextPage?pageInfo.endCursor:null
 }while(after)
 return results
}
async function receipts(user){
 const {events}=await query('query($t:String!){events(last:50,filter:{type:$t}){nodes{transaction{digest} contents{json}}}}',pkg+'::market::Trade')
 return events.nodes.reverse().map(e=>({...e.contents.json,total:format(e.contents.json.price),digest:e.transaction.digest})).filter(t=>t.buyer===user||t.seller===user)
}
let previous
export async function run(op,{id,price,kind}={}){
 if(!account||!wallet.accounts.some(a=>a.address===account.address&&a.chains.includes(chain)))throw Error('Wallet changed. Reconnect.')
 const user=account.address,target=pkg+'::market::',key='lofi.pending.'+pkg+'.'+user
 let pending=JSON.parse(localStorage.getItem(key)||'null'),usedKind
 if(op!=='state'){
  if(!pkg||!previous||previous.user!==user||pending)throw Error('Refresh the market first.')
  const fn={order:'order',fill:'fill',refund:'refund',list:'list',cancel:'cancel',buy:'buy',use:'use_one'}[op]
  const item=op==='order'?{price}: (['fill','refund'].includes(op)?previous.orders:previous.goods).find(g=>g.id===id)
  if(!fn||!item||item.kind!==undefined&&item.kind!==kind)throw Error('Refresh the market.')
  const feature=wallet.features['sui:signAndExecuteTransaction']
  if(!feature)throw Error('This wallet cannot execute Sui transactions.')
  const tx=new Transaction();tx.setSender(user)
  const args=[op==='order'?tx.pure.u8(kind):tx.object(id)]
  if(op==='fill'){
   const lot=previous.goods.find(g=>g.owner===user&&!g.used&&!g.price&&g.qty===1&&g.kind===item.kind)
   if(!lot)throw Error('Single item required.')
   args.push(tx.object(lot.id))
  }
  if(op==='list')args.push(tx.pure.u64(amount(price)))
  if(op==='buy'||op==='order')args.push(tx.coin({type:coinType,balance:amount(item.price)}))
  tx.moveCall({target:target+fn,typeArguments:['buy','order','fill','refund'].includes(op)?[coinType]:[],arguments:args})
  const bytes=await tx.build({client})
  const sim=await client.simulateTransaction({transaction:bytes,include:{effects:true}})
  if(!sim.Transaction?.status.success)throw Error('Simulation failed. Check balances and refresh.')
  const result=await feature.signAndExecuteTransaction({transaction:Transaction.from(bytes),account,chain:chain})
  pending={digest:result.digest,op,kind}
  localStorage.setItem(key,JSON.stringify(pending))
 }
 if(pending){
  const confirmed=await client.waitForTransaction({digest:pending.digest,include:{effects:true,events:true}}).catch(()=>{throw Error('Pending '+pending.digest+' · Refresh before retrying.')})
  if(!confirmed.Transaction?.status.success){localStorage.removeItem(key);throw Error('Transaction failed. Refresh.')}
  const event=confirmed.Transaction.events.find(e=>e.eventType===target+'Used'&&e.json?.owner===user)
  if(event)usedKind=Number(event.json.kind)
 }
 const [b,gas]=await Promise.all([client.getBalance({owner:user,coinType}),client.getBalance({owner:user})])
 const state={user,identity,balance:format(b.balance.balance),gas:format(gas.balance.balance),ready:!!pkg,goods:[],orders:[],trades:[],usedKind}
 if(pkg){
  const [offers,orders,stock,bag,trades]=await Promise.all([listings(),listings('Order'),owned(client,user,target+'Lot'),owned(client,user,target+'Delivered'),receipts(user).catch(()=>null)])
  const convert=(v,used)=>({owner:user,id:v.objectId,kind:Number(v.json.kind),qty:Number(v.json.qty),used,price:0})
  state.goods=[...offers,...stock.map(v=>convert(v,false)),...bag.map(v=>convert(v,true))]
  state.orders=orders;state.trades=trades||[];state.historyUnavailable=!trades
 }
 if(pending){state.digest=pending.digest;localStorage.removeItem(key)}
 return previous=state
}

export async function preparePublish(){
 if(!['localhost','127.0.0.1','[::1]'].includes(location.hostname))throw Error('Open the local deployment page.')
 const config=await fetch('./river-network.json',{cache:'no-store'}).then(r=>r.json())
 if(testing||config.packageId||config.network!=='mainnet'||config.coinType!==coinType)throw Error('Check network configuration before publishing.')
 const c=rpc('mainnet'),key='lofi.mainnet.publish'
 async function finish(digest){
  const result=await c.waitForTransaction({digest,include:{effects:true,objectTypes:true}})
  if(!result.Transaction?.status.success){localStorage.removeItem(key);throw Error('Publish failed. Check '+digest)}
  const pkg=result.Transaction.effects.changedObjects.find(o=>o.outputState==='PackageWrite').objectId
  return 'Published · '+pkg+'\nTransaction · '+digest+'\nActivate from web3-client\nnode activate.mjs '+digest
 }
 const saved=localStorage.getItem(key)
 if(saved)return {summary:await finish(saved)}
 const {wallet:w,account:a}=await walletSession()
 const {modules,dependencies}=await fetch('./market-package.json',{cache:'no-store'}).then(r=>r.json())
 const tx=new Transaction();tx.setSender(a.address)
 const [cap]=tx.publish({modules,dependencies});tx.transferObjects([cap],a.address)
 const {balance}=await c.getBalance({owner:a.address})
 tx.setGasBudget(5000000000n);tx.setGasPrice((await c.getReferenceGasPrice()).referenceGasPrice)
 const sim=await c.simulateTransaction({transaction:tx,doGasSelection:false,checksEnabled:false,include:{effects:true}})
 if(!sim.Transaction?.status.success)throw Error('Publish simulation failed.')
 const g=sim.Transaction.effects.gasUsed,cost=BigInt(g.storageCost)+BigInt(g.computationCost)-BigInt(g.storageRebate)
 const budget=cost+cost/20n
 const summary=a.address+'\nBalance '+format(balance.balance)+' SUI\nEstimated fee '+format(cost)+' SUI\nBudget incl. 5% margin '+format(budget)+' SUI'
 if(BigInt(balance.balance)<budget)return {summary:summary+'\nInsufficient SUI for this budget.'}
 tx.setGasBudget(budget)
 return {summary,async submit(onPending){
  if(localStorage.getItem(key)||!w.accounts.some(x=>x.address===a.address))throw Error('Check wallet and deployment status.')
  const feature=w.features['sui:signAndExecuteTransaction']
  if(!feature)throw Error('Wallet does not support publishing.')
  const bytes=await tx.build({client:c})
  const checked=await c.simulateTransaction({transaction:bytes,include:{effects:true}})
  if(!checked.Transaction?.status.success)throw Error('Mainnet checks failed.')
  const {digest}=await feature.signAndExecuteTransaction({transaction:Transaction.from(bytes),account:a,chain:chain})
  localStorage.setItem(key,digest);onPending(digest)
  return finish(digest)
 }}
}
