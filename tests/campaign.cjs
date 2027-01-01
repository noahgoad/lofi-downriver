const assert=require('node:assert/strict')
require('./three-knocks.cjs')
require('../lofi-raft.js')
require('../lofi-campaign.js')
const R=LofiRiver,C=R.campaign,j=__jogo,h=j.S.hero
let checkpoint
function begin(step,extra={}){
 j.ficha={ouro:0}
 R.story.bind(j.ficha,{step,...extra},()=>{checkpoint=structuredClone(j.ficha);return true})
}
begin(4)
Object.assign(h,{x:0,z:39.2})
assert(R.story.target(h).near)
assert(R.story.use())
assert.equal(j.ficha.ouro,10)
const {threeKnocks}=checkpoint
R.story.bind(j.ficha,threeKnocks,()=>true)
assert.equal(C.complete(4),'')
assert.equal(j.ficha.ouro,10)
for(const [x,z] of [[-2,-7],[3,-10.7],[10.9,-16.1]]){
 const p={x:R.X+x,z}
 C.extra(p).doIt()
 assert.equal(C.extra(p),undefined)
}
const weaver={x:3,z:46}
C.extra(weaver).doIt()
assert(!C.extra(weaver))
assert.equal(j.ficha.ouro,50)
for(const [step,n] of [[2,3],[5,2],[13,3],[17,4]]){
 begin(step)
 R.actors={round:0}
 for(let k=0;k<n;k++){
  R.actors.round=k
  if(k<n-1){assert(C.strike(step));assert.match(C.strike(step),/Wait/)}
  else assert.equal(C.strike(step),'')
 }
}
delete R.actors
begin(18)
assert(R.story.use())
assert.equal(R.story.step,19)
assert.equal(j.ficha.ouro,100)
assert.equal(C.clean,31)
console.log('North fountain, willow hand-in, no repeat payout, four fights, restoration and ending passed')
