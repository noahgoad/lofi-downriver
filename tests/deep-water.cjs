const assert=require('node:assert/strict')
require('./terrain.cjs')
const R=LofiRiver,M=Mundo,X=R.X
M.fundo=(x,z)=>-R.f.agua(x-X,z)
M.naPonte=(x,z)=>R.f.pontes.some(([u,v,w,d])=>Math.abs(x-X-u)<w&&Math.abs(z-v)<d)
function move(x,z,endX,endZ,st='free',air=false){
 const h={px:X+x,pz:z,x:X+endX,z:endZ,air,st}
 R.guardWater(h)
 return h
}
for(const [x,z] of [[9,25],[30,-32],[1,38],[21,40]])assert(R.deep(X+x,z))
for(const [x,z] of [[-26,1],[-6,-7],[35,36],[-12.03,14.35],[27.98,37.96]])assert(!R.deep(X+x,z))
for(const st of ['free','dash','blink','hurt'])for(const air of [true,false]){
 const h=move(5,25,14,25,st,air)
 assert(h.x<X+6.1&&!R.deep(h.x,h.z))
 assert.equal(h.vx,0)
 assert.equal(h.kz,0)
 assert.equal(move(14,25,5,25,st,air).x>X+11,true)
}
assert.equal(move(-30,1,-21,1).x,X-21)
assert.equal(move(-13,7.5,-13,18).z,18)
require('../lofi-raft.js')
const rider={x:X-12.03,z:14.35,st:'free'}
assert(R.raft.start(rider))
Object.assign(rider,{px:X+5,pz:25,x:X+9,z:25})
R.guardWater(rider)
assert.equal(rider.x,X+9)
assert(R.deep(rider.x,rider.z))
R.raft.reset()
console.log('Deep water, airborne/dash sweep, ford, deck and raft checks passed')
