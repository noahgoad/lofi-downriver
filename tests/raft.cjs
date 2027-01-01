const assert=require('node:assert/strict')
require('./three-knocks.cjs')
require('../lofi-raft.js')
const R=LofiRiver,j=__jogo
j.salva=()=>true
for(let lane of [-1,0,1]){
 const h=j.S.hero;Object.assign(h,{x:R.X-12.2,z:14.4,st:'free'})
 assert(R.raft.start(h))
 let n=0,min=1,collide=0
 while(R.raft.active&&n++<4000){
  R.raft.step(j.S,{mx:lane,mz:-1},1/60)
  if(!R.raft.active)break
  const x=h.x-R.X,z=h.z
  min=Math.min(min,R.water(x,z))
  for(const [a,b,w,d] of R.f.muros)if(Math.abs(a-x)<w+.7&&Math.abs(b-z)<d+.7)collide++
 }
 console.log({lane,n,min,collide})
 assert(n<4000&&h.z===37.96);assert(min>.5);assert.equal(collide,0);assert(!R.raft.carries(h))
}

