import * as T from '../baixado/lib/build/three.module.js'
import assert from 'node:assert/strict'
import '../yeti/assets.js'
import '../yeti/sites.js'
import '../hd2d/court.js'
import '../yeti/models.js'
import './routes.cjs'
import '../river-spring.js'
T.TextureLoader.prototype.load=function(){return new T.Texture()}
Mundo.CASAS=[];Mundo.BANCOS=[];Mundo.POSTES=[]
const parent=new T.Group()
YetiModels.install(T,parent)
globalThis.Sim={rng:s=>()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296};globalThis.innerWidth=1280;globalThis.innerHeight=720;globalThis.__jogo={via:'tec'}
LofiRiver.useKey=()=>'F'
await import('../river-glacier.js')
const o=LofiRiver.glacier,hero={root:new T.Group()}
o.install(T,parent)
const stage=parent.children.at(-1)
const zones=stage.children.filter(o=>o.name.startsWith('Memory '))
assert.equal(zones.length,3)
for(const zone of zones){
 assert(zone.getObjectByName('Village ground'))
 assert(!zone.getObjectByName('Yeti Village limestone'))
}
// Probe the whole playable width after each floe settles, including the plaza seam.
const floes=stage.children.filter(m=>m.name==='Glacier floe')
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
const widths=new Set(),surfaces=new Set()
let probed=0
function probe(){
 stage.updateMatrixWorld(true)
 const platforms=[...floes.filter(m=>m.visible),...zones.filter(z=>z.visible).flatMap(z=>z.children.filter(m=>m.isMesh))]
 for(const m of platforms)if(m.name==='Glacier floe'){
  m.geometry.computeBoundingBox()
  widths.add(m.geometry.boundingBox.getSize(new T.Vector3()).x.toFixed(1))
 }
 for(;probed<=o.distance;probed+=.12){
  if(probed<3.7)continue
  for(const side of [-.82,0,.82]){
   ray.ray.origin.copy(stage.position).add(new T.Vector3(3.4*Math.sin(probed*.179)+side,2,-probed))
   const hit=ray.intersectObjects(platforms,false).find(h=>Math.abs(h.distance-2)<.065)
   assert(hit,'gap at '+probed+' side '+side)
   if(probed>40)surfaces.add(hit.object.name)
  }
 }
}
console.log('Ice pieces',floes.length);assert(floes.length>180)
const landing=floes.filter(m=>m.userData.landing)
assert(landing.length>10)
const lamps=[]
stage.traverse(m=>{if(m.name==='Lamp'||m.name==='Lantern')lamps.push(m)})
assert.equal(lamps.length,8)
for(const m of lamps)assert(m.getObjectByName('Lamp flame'))
let title,msg
function frame(i={},phase='trail',t=3){
 o.input(i)
 o.tick(.05,phase,t,(name,n,keys,line)=>{title=name;msg=line})
 o.pose(hero,phase,t,false)
 for(const m of landing){
  assert.equal(m.visible,zones[2].visible)
  assert(Math.abs(m.position.y-zones[2].position.y)<.013)
 }
 for(const [i,goal] of [13,29,46].entries())if(o.distance<(i===2?38.9:goal-1.65))assert(!zones[i].visible)
}
frame({},'frozen',0)
const lake=stage.getObjectByName('Glacier lake'),fractures=stage.getObjectByName('Subsurface fissures')
assert(lake.material[0].isShaderMaterial && fractures.geometry.attributes.position.count>100)
assert.equal(lake.material[0].uniforms.thaw.value,0)
const shards=stage.getObjectByName('Ice fragments')
const shell=stage.getObjectByName('Glacier shell')
function shakePeak(start){
 let peak=0
 for(let i=0;i<20;i++){
  o.pose(hero,'thaw',(start+i/100)*o.breakAt,false)
  assert(shell.visible&&!shards.visible)
  peak=Math.max(peak,Math.abs(shell.rotation.z))
 }
 return peak
}
const peaks=[0,.4,.8].map(shakePeak)
assert(peaks[0]<peaks[1]&&peaks[1]<peaks[2]&&peaks[2]>.03)
o.pose(hero,'thaw',o.breakAt*.97,true)
assert.equal(Math.abs(shell.rotation.z)+Math.abs(shell.position.x),0)
assert.equal(shards.children.length,64)
assert(new Set(shards.children.map(x=>x.userData.thickness.toFixed(2))).size>15)
o.pose(hero,'thaw',o.breakAt-.01,false)
assert(!shards.visible)
o.pose(hero,'thaw',o.breakAt,false)
assert(shards.visible&&!shell.visible)
const release=shards.children.map(p=>p.quaternion.clone())
o.pose(hero,'thaw',o.breakAt+.21,false)
assert(shards.children.every((p,i)=>p.quaternion.angleTo(release[i])>.15))
o.pose(hero,'thaw',o.breakAt+2,false)
assert(!shards.visible&&!shell.visible)
for(const t of [.1,.4,.8,1.1,1.4]){
 o.pose(hero,'thaw',o.breakAt+t,false)
 for(const p of shards.children){
  if(!p.visible||Math.hypot(p.position.x,p.position.z)>3.47)continue
  p.updateMatrix()
  const vertices=p.geometry.attributes.position
  for(let i=0;i<vertices.count;i++){
   const point=new T.Vector3().fromBufferAttribute(vertices,i).applyMatrix4(p.matrix)
   assert(point.y>-.005,'shard penetrated floor')
  }
 }
}
o.pose(hero,'thaw',o.breakAt,true)
assert(!shards.visible)
o.pose(hero,'thaw',o.breakAt,false)
assert(lake.material[0].uniforms.thaw.value>.99)
o.pose(hero,'frozen',0,false)
assert.equal(lake.material[0].uniforms.thaw.value,0)
const count=()=>stage.children.filter(c=>c.visible&&c.isMesh).length
const first=count()
for(let k=0;k<40;k++)frame()
assert.equal(o.distance,0)
assert(count()>first)
const start=count()
for(let k=0;k<30;k++)frame({mz:-1})
assert(count()>start)
assert(hero.root.rotation.y>1||hero.root.rotation.y< -1)
for(const [i,stop] of [13,29,46].entries()){
 for(let k=0;k<220;k++){frame({mz:-1,corre:true});if(k%10===9&&o.distance<stop)probe()}
 probe()
 assert.equal(o.distance,stop)
 assert(zones[i].visible)
 assert.equal(zones[i].scale.x,1)
 assert(title)
 const active=YetiModels.rigs.filter(r=>r.directed&&r.root.parent===zones[i])
 assert.equal(new Set(active.map(r=>r.root.userData.task)).size,active.length)
 assert.deepEqual(active.length,[2,3,6][i])
 const snapshot=r=>['head','torso','armR','armL','foreR','legR'].flatMap(k=>r.J[k].quaternion.toArray())
 const poses=active.map(snapshot),motion=active.map(()=>0)
 for(let j=0;j<50;j++){
  frame()
  for(const [k,r] of active.entries()){
   const current=snapshot(r)
   assert(current.every(Number.isFinite))
   motion[k]=Math.max(motion[k],...current.map((x,n)=>Math.abs(x-poses[k][n])))
  }
 }
 for(const [k,m] of motion.entries())assert(m>.09,active[k].m.name+' static '+m)
 console.log('Cast',i,active.map((r,k)=>r.m.name+' '+motion[k].toFixed(2)).join(', '))
 for(let k=0;k<[4,3,4][i];k++){
  const camera=o.camera('trail',1,false)
  assert.equal(o.advance(),k===3&&i===2)
  assert.deepEqual(o.camera('trail',0,false),camera)
  if(k<3||i!==2)frame()
 }
}
assert(widths.size>12)
assert(surfaces.has('Village ground')&&surfaces.has('Glacier floe'))
o.hide()
assert(!stage.visible)
o.reset()
assert.equal(o.distance,0)
frame()
o.advance()
for(let k=0;k<130;k++)frame()
assert.equal(o.distance,13)
console.log('Glacier movement, reveal, dialogue, reset, touch follow OK')

