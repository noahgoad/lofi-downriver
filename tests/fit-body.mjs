import * as T from '../fitting/three.module.min.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
await import('../tripo-mesh.js')
await import('../river-outfit.js')
const b=fs.readFileSync(new URL('../modelos3d/lofi-rune.glb',import.meta.url)),n=b.readUInt32LE(12)
const g=JSON.parse(b.subarray(20,20+n)).extras
function array(i,C){const [start,size]=g.v[i];return new C(b.buffer,b.byteOffset+28+n+start,size/C.BYTES_PER_ELEMENT)}
const positions=Float32Array.from(array(0,Int16Array),x=>x*g.mx/32767)
const original=new T.BufferGeometry()
original.setAttribute('position',new T.Float32BufferAttribute(positions,3))
original.setIndex(new T.Uint16BufferAttribute(array(5,Uint16Array),1))
const pele=new T.SkinnedMesh(original,new T.MeshStandardMaterial())
pele.bind(new T.Skeleton([]),new T.Matrix4())
const R={body:new T.Group(),pele,meshes:[pele]}
const THREE={...T,TextureLoader:class{load(){return new T.Texture()}}}
const slots=Object.keys(AlpineMesh)
for(let i=(1<<slots.length)-1;i>=0;i--){
 const eq=Object.fromEntries(slots.filter((s,j)=>i&(1<<j)).map(s=>[s,{g:1}]))
 riverOutfit(R,{eq},{THREE})
 assert.deepEqual(pele.geometry.attributes.position.array,positions)
 assert.equal(R.meshes.length,i?2:1)
}
assert.equal(pele.geometry,original)
console.log('All',positions.length/3,'body vertices identical across',1<<slots.length,'outfits')
for(const s of [...slots,'anel']){
 const f={eq:{[s]:{g:1}}}
 const equipped=riverOutfitKey(f)
 assert.notEqual(equipped,riverOutfitKey({eq:{}}))
 f.oculta={[s]:1}
 assert.notEqual(equipped,riverOutfitKey(f))
 riverOutfit(R,f,{THREE})
 assert.equal(R.meshes.length,1)
}
console.log('Independent equip and visibility keys passed')
