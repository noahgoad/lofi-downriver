const assert=require('node:assert/strict')
require('./deep-water.cjs')
require('../hd2d/court.js')
const R=LofiRiver,X=R.X
function traverse(origin,x,z,u,v,st='free'){
 const h={px:origin+x,pz:z,x:origin+u,z:v,st,air:st!=='free'}
 R.guardWater(h)
 return h
}
for(const [origin,x,mid] of [[X,-6,-12.5],[X,-8,-12.5],[X,0,-13],[X,-38,-26],[X,-16,25],[X,5,26],[X,14,25],[0,5,32.75],[0,-6,22.25],[0,15,22.25]]){
 for(const dir of [-1,1]){
  const start=mid-4*dir,end=mid+4*dir
  for(const st of ['free','dash','blink','hurt']){
   const h=traverse(origin,x,start,x,end,st)
   assert((mid-h.z)*dir>0,[x,mid,dir,st])
   assert.equal(h.vz,0)
   assert(!R.canClimb(origin+x,h.z,origin+x,h.z+dir*.95))
  }
  let z=start
  for(let i=0;i<200;i++)z=traverse(origin,x,z,x,z+.044*dir).z
  assert((mid-z)*dir>0)
  assert.equal(traverse(origin,x,z,x,start).z,start)
 }
}
for(const route of require('../hd2d/watershed/routes.json')){
 const [x,z]=route[0],[u,v]=route.at(-1)
 const h=traverse(X,x,z,u,v)
 assert.equal(h.x,X+u)
 assert.equal(h.z,v)
}
for(const x of [0,-2,2,-10,10]){
 const z=Math.abs(x)>3?27:36
 assert.equal(traverse(0,x,z,x,18).z,18)
 assert.equal(traverse(0,x,18,x,z).z,z)
}
console.log('Terrain walls, waterfalls, climbing, escape and open paths passed')

const {inner,outer,turn}=yetiCourt.bank
for(const side of [-1,1]){
 for(const [a,z] of [[inner,31],[outer,25],[outer,14]]){
  for(const dir of [-1,1]){
   const x=a*side
   const h=traverse(0,x-dir*2,z,x+dir*2,z,'dash')
   assert((x-h.x)*dir>0)
  }
 }
 assert(traverse(0,16*side,27,16*side,32).z<turn)
 assert(traverse(0,16*side,32,16*side,27).z>turn)
}
for(const [,,...line] of R.trails)for(let i=1;i<line.length;i++){
 const [x,z]=line[i-1],[u,v]=line[i]
 assert(R.canClimb(X+x,z,X+u,v),[x,z,u,v])
 assert(R.canClimb(X+u,v,X+x,z),[u,v,x,z])
}
console.log('Square banks and all nine trails passed in both directions')
