import assert from 'node:assert/strict'
import * as T from '../baixado/lib/build/three.module.js'
import '../river-spring.js'

const clock={value:0}
const fountain=globalThis.riverSpring(T,clock,{x:0,z:43})
const [pool,jets,spray]=fountain.children
const {hit,rad}=pool.material.uniforms
const {position,uv}=jets.geometry.attributes
assert.equal(hit.value.length,4)
assert.ok(position.array.every(Number.isFinite))
// Compare the mouth and impact rings against local coordinates on the dry village mesh.
const mouths=[[-.90,1.90,.73],[.90,1.90,.73],[-1.41,1.98,-.88],[1.41,1.98,-.88]]
for(const t of [0,1]){
 const rings=[]
 for(let i=0;i<uv.count;i++)if(uv.getY(i)===t){
  if(uv.getX(i)===0)rings.push(new T.Box3())
  rings.at(-1).expandByPoint(new T.Vector3().fromBufferAttribute(position,i))
 }
 assert.equal(rings.length,4)
 rings.forEach((box,i)=>{
  const p=box.getCenter(new T.Vector3()), size=box.getSize(new T.Vector3())
  if(t===0){
   p.y+=fountain.position.y
   assert.ok(p.distanceTo(new T.Vector3(...mouths[i]))<.015)
   assert.ok(size.y>.145&&size.y<.17)
   assert.ok(Math.hypot(size.x,size.z)>.34)
  }else{
   const h=hit.value[i]
   assert.ok(p.distanceTo(new T.Vector3(h.x,0,h.y))<.001)
   assert.ok(h.length()>1.85&&h.length()<rad.value-.2)
  }
 })
}
for(let i=0;i<100;i++){
 clock.value=i/30
 spray.onBeforeRender()
 assert.ok(spray.instanceMatrix.array.every(Number.isFinite))
}
console.log('Four fountain mouths, landing rings and spray OK')
