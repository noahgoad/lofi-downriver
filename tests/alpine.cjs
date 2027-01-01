const assert=require('node:assert/strict'),fs=require('node:fs')
require('../tripo-mesh.js')
const body=fs.readFileSync(require.resolve('../modelos3d/lofi-rune.glb'))
const {J}=JSON.parse(body.subarray(20,20+body.readUInt32LE(12)).toString()).extras
assert.deepEqual(Object.keys(AlpineMesh).sort(),['botas','cabeca','corpo','costas','olhos','rosto'])
for(const [k,[p,u,i,w,t]] of Object.entries(AlpineMesh)){
 const n=p.length/3
 assert.equal(u.length,n*2);assert.equal(i.length,4*n);assert.equal(w.length,i.length)
 assert(u.every(v=>v>=0&&v<=1))
 assert(p.every(Number.isFinite))
 assert(t.length%3===0&&t.every(v=>Number.isInteger(v)&&v>=0&&v<n))
 assert(i.every(v=>J[v]))
 assert(w.every(v=>v>=0&&v<=1))
 for(let j=0;j<w.length;j+=4)assert(Math.abs(w.slice(j,j+4).reduce((a,b)=>a+b)-1)<.0001)
 const bones=new Set(i.filter((_,a)=>w[a]>.001).map(v=>J[v]))
 if(k==='corpo')for(const b of ['torso','armL','armR','foreL','foreR'])assert(bones.has(b))
 if(k==='botas')for(const b of ['footL','footR','shinL','shinR'])assert(bones.has(b))
 console.log(k,n,'vertices',t.length/3,'triangles',...bones)
}
require('../mechanic-mesh.js')
const [pos,uv,indices,weights,faces]=RiverMechanic
const n=pos.length/3
assert.equal(n,8773)
assert.equal(uv.length,2*n)
assert.equal(indices.length,4*n)
assert.equal(weights.length,4*n)
assert(faces.every(i=>i>=0&&i<n))
assert(pos.every(Number.isFinite))
assert.equal(new Set(indices.filter((_,i)=>weights[i]>.001)).size,15)
for(let i=0;i<n;i++)assert(Math.abs(weights.slice(i*4,i*4+4).reduce((a,b)=>a+b,0)-1)<.0001)
console.log('Mechanic',n,'vertices',faces.length/3,'triangles')
