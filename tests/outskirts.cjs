const assert=require('node:assert/strict')
require('../hd2d/relief.js')
require('../yeti/assets.js')
require('../yeti/districts.js')
require('./terrain-walls.cjs')
const rim=YetiRim,R=LofiRiver,buildings=YetiDistricts.outposts
assert(!Object.values(YetiDistricts.types).includes('Lookout'))
assert(buildings.length>120)
const exits=Mundo.FOLHAS.base.passagens
assert.equal(exits.length,3)
for(const {x,z,para} of exits){
 assert(rim.belt(x,z)&&!rim.blocked(x,z))
 assert(rim.distance(x,z)<.01)
 assert.equal(para[0],'river')
}
for(const id of ['inlet','trail','quay']){
 const [x,z]=Mundo.FOLHAS.base.pontos[id]
 assert(!rim.blocked(x,z)&&rim.distance(x,z)<1)
 assert(!exits.some(p=>Math.abs(p.x-x)<p.w&&Math.abs(p.z-z)<p.d))
}
function move(px,pz,x,z,st='dash'){
 const h={px,pz,x,z,st}
 R.guardWater(h)
 return h
}
let samples=0
for(const L of rim.lanes)for(const line of [L,[...L].reverse()]){
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],n=Math.ceil(Math.hypot(x-u,z-v)*10)
  let prev=LofiRelief.village(x,z)
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=LofiRelief.village(a,b)
   assert(!rim.blocked(a,b),'Impassable terrain '+[a,b])
   assert(Math.abs(y-prev)<.17,'Ground step '+[a,b,y,prev])
   for(const c of [...buildings,...YetiDistricts.grove]){
    const tree=c.name==='Pine'||c.name==='Larch'
    assert(Math.abs(a-c.x)>(tree?.35:c.w*.44)+.47||Math.abs(b-c.z)>(tree?.35:c.d*.43)+.47,'Prop '+[c.name,c.x,c.z])
   }
   samples++;prev=y
  }
  const h=move(x,z,u,v)
  assert(Math.hypot(h.x-u,h.z-v)<.01,'Dash on trail '+[x,z,u,v])
  assert(R.canClimb(x,z,u,v))
 }
}
for(const [x,z,a,b] of [[0,-10,0,-30],[67,43,85,43],[-63,43,-80,43],[0,95,0,120]]){
 for(const action of ['free','dash','blink','hurt']){
  const h=move(x,z,a,b,action)
  assert(Math.hypot(h.x-a,h.z-b)>1)
  assert(!rim.blocked(h.x,h.z))
  assert(!R.canClimb(x,z,a,b))
 }
}
console.log(rim.lanes.length+' trail sections, '+samples+' samples, three exits and return spawns, four physical edges')
