import assert from 'node:assert/strict'
import {amount,format,coinType} from './money.mjs'
import {Transaction} from '@mysten/sui/transactions'
import fs from 'node:fs'
const cfg=JSON.parse(fs.readFileSync(new URL('../river-network.json',import.meta.url)))
const pack=JSON.parse(fs.readFileSync(new URL('../market-package.json',import.meta.url)))
assert.equal(cfg.network,'mainnet')
assert.equal(cfg.coinType,coinType)
assert.equal(pack.modules.length,1)
const bytes=Buffer.from(pack.modules[0],'base64')
assert(bytes.includes(coinType.slice(2)))
assert(!bytes.includes('TESTCOIN'))
for(const s of ['0.000000001','18446744073.709551615','0.1','1','1234.098765432'])assert.equal(format(amount(s)),s)
for(const s of ['0','1e9','-1','18446744073.709551616','0.1234567891','','NaN','1.'])assert.throws(()=>amount(s))
const tx=new Transaction()
const [cap]=tx.publish(pack)
tx.transferObjects([cap],'0x1')
const cmd=tx.getData().commands[0].Publish
assert.deepEqual(cmd.modules,pack.modules)
assert.deepEqual(cmd.dependencies,pack.dependencies)
console.log('LOFI type, amounts, package and unsigned Publish payload OK')
