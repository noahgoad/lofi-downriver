import * as T from '../baixado/lib/build/three.module.js'
import assert from 'node:assert/strict'
import '../yeti/assets.js'
import '../yeti/sites.js'
import '../hd2d/court.js'
import '../yeti/models.js'
import './routes.cjs'
T.TextureLoader.prototype.load=function(){return new T.Texture()}
Mundo.CASAS=[];Mundo.BANCOS=[];Mundo.POSTES=[]
const scene=new T.Group()
YetiModels.install(T,scene)
const summary=[]
for(const [n,[,kind,sourceCount,,,idx]] of Object.entries(YetiPack)){
 assert.equal(idx.length/3,sourceCount,n)
 assert(idx.every(i=>i>=0 && i<YetiPack[n][3].length/3),n)
 if(n==="Yak")assert.equal(sourceCount,6750)
 if(kind==='prop')continue
 const r=YetiModels.rig(n,scene,1)
 const m=r.m,g=m.geometry,w=g.attributes.skinWeight
 if(kind==='npc')assert.equal(m.skeleton.bones.length,15)
 for(let i=0;i<w.count;i++)assert(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-5)
 const check=()=>{scene.updateMatrixWorld(true);m.skeleton.update()
 let p=new T.Vector3(),d=0
 for(let i=0;i<w.count;i++){
 p.fromBufferAttribute(g.attributes.position,i)
 const q=m.applyBoneTransform(i,p.clone())
 d=Math.max(d,q.distanceTo(p))
 }
 return d}
 assert(check()<.00001,n+' bind')
 YetiModels.tick(.6,{x:0,z:43})
 const shift=check()
 assert(shift>.00001&&shift<.85,n+' shift '+shift)
 summary.push(n)
}
YetiModels.sync(16,true)
for(const m of YetiModels.objects.filter(m=>m.name==='Coil'))assert.equal(m.userData.hidden,m.userData.step===16)
YetiModels.sync(16,false)
for(const m of YetiModels.objects.filter(m=>m.name==='Coil'))assert.equal(m.userData.hidden,m.userData.step===15)
console.log('Rig tests passed',summary.length,'models',Object.keys(YetiPack).length,'sites',YetiSites.length)
import '../lofi-raft.js'
LofiRiver.raft.install(T,scene)
const raft=scene.getObjectByName('Raft')
assert(raft.isMesh&&raft.parent.parent.name==='Bottle Line ferry')
assert.equal(raft.geometry.index.count/3,9846)
console.log('Raft deck verified')
globalThis.__jogo={ficha:{},salva(){}}
const h={...LofiRiver.raft.checkpoint,st:'free'}
assert(LofiRiver.raft.start(h))
let frames=0
while(LofiRiver.raft.active&&frames++<4000){
 LofiRiver.raft.step({hero:h},{mx:Math.sin(frames/60)},1/60)
 scene.updateMatrixWorld(true)
 assert(raft.matrixWorld.elements.every(Number.isFinite))
}
assert(!LofiRiver.raft.active)
assert.equal(h.z,37.96)
console.log('Raft landing',frames,'frames')
for(const r of YetiModels.rigs.filter(a=>a.home)){
 const {x,z,range,swim}=r.home
 if(x<100)continue
 for(let j=-10;j<=10;j++){
  const u=x-LofiRiver.X+range*j/10
  const blocked=YetiSites.find(([,a,b,w,d])=>Math.abs(u-a)<w/2+.15&&Math.abs(z-b)<d/2+.15)
  if(blocked||(!swim&&LofiRiver.water(u,z)>.55)||(swim&&LofiRiver.water(u,z)<.55)){throw Error('Invalid patrol '+r.m.name+' '+u+' '+z)}
 }
}
for(const m of YetiModels.objects){
 const x=m.position.x-LofiRiver.X,z=m.position.z
 if(Math.abs(x)>60)continue
 const wet=LofiRiver.water(x,z)>.35
 const trail=LofiRiver.trails.some(([w,k,...l])=>LofiRiver.reach(x,z,l)<w+.1)
 if(['Bridge','Rope-Bridge','Pier'].includes(m.name)){
  assert(wet,m.name+' center must be over water')
  assert(LofiRiver.f.pontes.some(([a,b])=>Math.hypot(x-a,z-b)<.001),m.name+' detached from deck')
 }else if(wet||trail)assert(['Torn-Net','Ice-Buoy','Boom'].includes(m.name),m.name+' crosses a trail or is in water')
}

console.log('Patrol and prop checks passed')
// Keep the character pass separate from terrain and verify that the structural
// trim leaves the walkable span free, including the two shore joins.
for(const o of YetiModels.objects){
 if(!o.isGroup){assert(o.material.isMeshToonMaterial,o.name);continue}
 const rail=o.children[0],matrix=new T.Matrix4()
 assert(rail.isInstancedMesh&&rail.material.isMeshToonMaterial)
 const width={Bridge:2.90,'Rope-Bridge':2.72,Pier:2.8}[o.name]
 assert(width)
 for(let i=0;i<rail.count;i++){
  rail.getMatrixAt(i,matrix)
  const box=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5)).applyMatrix4(matrix)
  assert(box.min.z>=width/2-.29||box.max.z<=-width/2+.29,o.name+' blocks travel')
 }
}
for(const r of YetiModels.rigs){
 assert(r.m.material.isMeshToonMaterial)
 const s={fragmentShader:'#include <map_fragment>\n#include <opaque_fragment>'}
 r.m.material.onBeforeCompile(s)
 assert(s.fragmentShader.includes('gl_FragColor.a=.75'),r.m.name)
 assert.equal(r.m.material.map.magFilter,T.NearestFilter)
}
const wildlife=YetiModels.rigs.filter(a=>a.home&&!a.npc)
for(let frame=0;frame<120;frame++){
 const t=frame/15
 for(const r of wildlife){
  YetiModels.tick(t,r.home)
  r.root.updateMatrixWorld(true)
  r.m.skeleton.update()
  assert(r.m.skeleton.boneMatrices.every(Number.isFinite),r.m.name)
 }
}
console.log('Toon materials, actor mask, bridge clearance and wildlife cycles passed')
