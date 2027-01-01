require('./terrain.cjs')
const {trails,level,water,f}=LofiRiver
let samples=0
for(const [w,,...line] of trails){
 for(let i=1;i<line.length;i++){
 const [ax,az]=line[i-1],[bx,bz]=line[i]
 const len=Math.hypot(bx-ax,bz-az)
 if(!len)throw Error('zero length path')
 for(const offset of [0,-.45,.45]){
 const dx=(az-bz)*offset/len,dz=(bx-ax)*offset/len
 let a=ax+dx,b=az+dz,c=bx+dx,d=bz+dz,n=Math.ceil(Math.hypot(c-a,d-b)/.1),prev=level(a,b),errors=new Set()
 for(let j=1;j<=n;j++){
 let x=a+(c-a)*j/n,z=b+(d-b)*j/n,h=level(x,z)
 if(Math.abs(h-prev)>.31)errors.add('grade')
 if(water(x,z)>.1&&!f.pontes.some(([X,Z,W,D])=>Math.abs(x-X)<W&&Math.abs(z-Z)<D))errors.add('wet')
 if(f.muros.some(([X,Z,W,D])=>Math.abs(x-X)<W+.38&&Math.abs(z-Z)<D+.38))errors.add('blocked')
 samples++;prev=h
 }
 if(errors.size)throw Error([ax,az,bx,bz,offset,...errors])
 }
 }
}

console.log({trails:trails.length,samples})


// Evaluate the original ground, before the staircase itself changes elevation.
const assert=require('node:assert/strict')
const {rawLevel,paths}=LofiRiver
for(const p of paths){
 const at=t=>p.horiz?rawLevel(t,p.c):rawLevel(p.c,t)
 const rise=at(p.stop)-at(p.start)
 assert(Math.abs(rise)>.5,p.name+' on flat land')
 for(const span of p.spans)assert((span.end-span.y)*rise>=0,p.name+' reverses grade')
}
for(const [x,z,w,d] of f.pontes){
 let wet=0
 for(let i=0;i<20;i++)for(let j=0;j<20;j++){
  if(water(x+w*((i+.5)/10-1),z+d*((j+.5)/10-1))>.1)wet++
 }
 assert(wet>=204,'Most of this deck is on land at '+[x,z])
 console.log('Deck',x,z,wet/4+'% over water')
}
for(const [x,z] of [[14,-18.9],[-28,21.4]]){
 assert(!LofiRiver.onSteps(x,z))
 assert.equal(level(x,z,true),rawLevel(x,z))
}
