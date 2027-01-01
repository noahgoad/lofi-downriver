import * as T from '../baixado/lib/build/three.module.js'
import assert from 'node:assert/strict'
import '../yeti/assets.js'
import '../yeti/sites.js'
import '../hd2d/court.js'
import '../yeti/models.js'
import './routes.cjs'
T.TextureLoader.prototype.load=()=>new T.Texture()
Mundo.CASAS=[];Mundo.BANCOS=[];Mundo.POSTES=[]
const scene=new T.Group()
YetiModels.install(T,scene)
for(const [name,pack] of Object.entries(YetiPack)){
 if(pack[1]!=='npc')continue
 const r=YetiModels.rig(name,scene,1,true),m=r.m,g=m.geometry,idx=g.index.array
 const rest=Array.from({length:g.attributes.position.count},(_,i)=>new T.Vector3().fromBufferAttribute(g.attributes.position,i))
 let peak=0,total=0,count=0
 for(const sign of ['L','R']){
  const arm=r.J['arm'+sign],elbow=r.J['fore'+sign]
  arm.rotation.set(-.23,0,sign==='L'?1.32:-1.32);elbow.rotation.set(-.46,0,sign==='L'?1.34:-1.34)
  scene.updateMatrixWorld(true);m.skeleton.update()
  const v=rest.map((a,i)=>m.applyBoneTransform(i,a.clone()))
  for(let i=0;i<idx.length;i++){
   const a=idx[i],b=idx[i%3===2?i-2:i+1]
   const extra=v[a].distanceTo(v[b])-rest[a].distanceTo(rest[b])
   peak=Math.max(peak,extra);total+=Math.max(0,extra);count++
  }
  arm.rotation.set(0,0,0);elbow.rotation.set(0,0,0)
 }
 assert.ok(peak<.24 && total/count<.00165, name+" sleeve stretch "+peak+" mean "+total/count)
 console.log(name,peak.toFixed(3),(total/count*1000).toFixed(2))
}
