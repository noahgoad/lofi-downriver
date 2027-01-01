const assert=require('node:assert/strict')
require('../river-loadout.js')
global.Oficios={bolsaDe:()=>2,pecaOk:p=>p,NVG:[1,2,5,8],nvPeca:p=>Oficios.NVG[p.g]}
global.Regras={nomePeca:(_,p)=>p.s,POCAO:{max:8,preco:15},vendaPeca:()=>5}
const kit=RiverLoadout,f={eq:{},nv:2,classe:'novice',threeKnocks:{step:0},bolsa:[],ouro:50,pocoes:7}
let xp=0
const j={ficha:f,S:{ganha:n=>xp+=n}}
kit.bind(f.threeKnocks,null)
for(let i=1;i<=19;i++){
 f.threeKnocks.step=i;kit.reward(j);kit.reward(j)
 f.threeKnocks=JSON.parse(JSON.stringify(f.threeKnocks))
 kit.bind(f.threeKnocks,f.threeKnocks)
}
assert.equal(xp,19*80)
assert.equal(f.bolsa.length,2)
assert.equal(kit.claim(f),null)
assert.equal(kit.buy(f,'corpo/1'),'Bag full')
assert.equal(f.ouro,50)
f.bolsa=[]
for(let i=0;i<5;i++){assert(kit.claim(f));f.bolsa=[]}
assert.equal(f.threeKnocks.claimed,127)
assert.equal(kit.claim(f),null)
assert.equal(kit.buy(f,'corpo/1'),'corpo added')
assert.equal(f.ouro,0)
assert.equal(kit.buy(f,'corpo/1'),'Offer unavailable')
assert.equal(kit.buy(f,'corpo/2'),'Level too low')
assert.equal(kit.buy(f,'drink/0'),'Not enough gold')
f.ouro=60
kit.buy(f,'drink/0');kit.buy(f,'drink/0')
assert.equal(f.pocoes,8);assert.equal(f.ouro,45)
console.log('19 steps, 7 claims, duplicate prevention, bag overflow, gold, level and tonic limits passed')
f.nv=3;f.ouro=90;f.temAmuleto=['none'];f.bolsa=[{},{}]
Regras.AMULETO={wolf:{nome:'Ice Fang',nv:3,preco:90}}
assert.equal(kit.buy(f,'wolf/0'),'Ice Fang added')
assert.equal(f.ouro,0)
assert.equal(kit.buy(f,'wolf/0'),'Offer unavailable')
assert.deepEqual(f.temAmuleto,['none','wolf'])
assert.equal(kit.buy(f,'constructor/0'),'Offer unavailable')
console.log('Charm ownership, duplicate purchase and unknown stock checks passed')
const shopper={...f,pocoes:3,ouro:44,bolsa:[]}
assert.equal(kit.buy(shopper,'drink/0',3),'Not enough gold')
assert.equal(shopper.pocoes,3)
assert.equal(shopper.ouro,44)
shopper.ouro=200
for(const n of [-1,0,1.5,NaN,'2',6]){
 assert.notEqual(kit.buy(shopper,'drink/0',n),'Berry Tonic added')
 assert.deepEqual([shopper.ouro,shopper.pocoes],[200,3])
}
assert.equal(kit.buy(shopper,'corpo/1',2),'Invalid quantity')
assert.equal(kit.buy(shopper,'drink/0',5),'Berry Tonic x5 added')
assert.deepEqual([shopper.ouro,shopper.pocoes],[125,8])
assert.equal(kit.buy(shopper,'drink/0'),'Offer unavailable')
assert.deepEqual([shopper.ouro,shopper.pocoes],[125,8])
console.log('Market quantity, total, inventory cap and rejected purchases passed')
