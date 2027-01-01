import {SuiGrpcClient} from '@mysten/sui/grpc'
import {Transaction} from '@mysten/sui/transactions'
import fs from 'node:fs'
const client=new SuiGrpcClient({network:'mainnet',baseUrl:'https://fullnode.mainnet.sui.io:443'})
const sender=process.argv[2]||'0xb4d07e31ced0022ea62afacb327e9fcba33bf3b537a587ff2b302864bc778648'
const {modules,dependencies}=JSON.parse(fs.readFileSync(new URL('../market-package.json',import.meta.url)))
const tx=new Transaction()
tx.setSender(sender)
const [cap]=tx.publish({modules,dependencies})
tx.transferObjects([cap],sender)
tx.setGasBudget(5000000000n)
tx.setGasPayment([])
const gp=await client.getReferenceGasPrice(); console.log(gp);tx.setGasPrice(gp.referenceGasPrice)
const r=await client.simulateTransaction({transaction:tx,doGasSelection:false,checksEnabled:false,include:{effects:true}})
const v=r.Transaction||r.FailedTransaction
console.log(v.status,v.effects.gasUsed)


