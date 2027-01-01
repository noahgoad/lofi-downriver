const assert=require('node:assert/strict')
require('./three-knocks.cjs')
require('../river-loadout.js')
require('../river-trail.js')
require('../lofi-raft.js')
require('../lofi-campaign.js')
const j=__jogo,R=LofiRiver,h=j.S.hero
let xp=0,stored
j.S.ganha=n=>xp+=n
j.ficha={ouro:295}
j.salva=()=>{stored=structuredClone(j.ficha.threeKnocks);return true}
R.story.bind(j.ficha,{step:19,experience:19,earned:295},j.salva)
assert.equal(xp,285)
R.story.bind(j.ficha,stored,j.salva)
assert.equal(xp,285)
global.Teclas={nome:k=>({F:'J',W:'I',S:'K',A:'J',D:'L'})[k],nomeB:()=> 'Y'}
assert.equal(R.useKey(),'J')
assert.match(R.oars(),/I \/ K/)
j.via='pad';assert.equal(R.useKey(),'Y')
j.via='toq';assert.equal(R.useKey(),'Tap')
Object.assign(h,R.raft.checkpoint,{st:'free',air:false})
assert(R.story.target(h).board)
assert(R.raft.start(h))
for(const [k,lane] of [0,.54,-.54,.54,0].entries()){
 R.campaign.scoop(R.raft.length*(k+1)/6,lane)
 R.campaign.scoop(R.raft.length*(k+1)/6,lane)
}
assert.equal(j.ficha.ouro,320)
assert.equal(stored.catchMask,31)
R.story.bind(j.ficha,stored,j.salva)
assert(R.raft.start(h))
R.campaign.scoop(R.raft.length/6,0)
assert.equal(j.ficha.ouro,320)
assert.match(R.ledger(stored),/Story 295 G · Bottles 25 G/)
console.log('Legacy catch-up once, keys, touch, pad, post-game boarding and 5 bottle claims passed')
