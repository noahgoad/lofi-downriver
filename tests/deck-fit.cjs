const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
require('../yeti/assets.js')
const s=fs.readFileSync(require.resolve('../yeti/models.js'),'utf8')
;(async()=>{
 const T=await import('../fitting/three.module.min.js')
 function model(name,parent){
  const [,,,p,,t]=YetiPack[name],g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p.map(v=>v/1e5),3))
  g.setIndex(t)
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
  parent.add(mesh)
  return mesh
 }
 const fit=vm.runInNewContext(s.slice(s.indexOf('function fittedDeck('),s.indexOf('function crossing('))+';fittedDeck',
  {T,model,world:new T.Group(),statics:[],objects:[],clamp:x=>Math.max(0,Math.min(1,x))})
 for (const [name,length,width] of [['Bridge',5.9,2.9],['Rope-Bridge',7.86,2.72],['Pier',3.5,2.8]]){
  const group=new T.Group()
  fit(group,name,length,width)
  let max=0
  for(let i=-8;i<=8;i++)for(const offset of [-.055,0,.055]){
   const ray=new T.Raycaster(new T.Vector3(i*length/20,1,width*offset),new T.Vector3(0,-1,0))
   const hits=ray.intersectObject(group,true)
   const gap=Math.min(...hits.map(h=>Math.abs(h.point.y-.036)))
   if(gap>.1)console.log(name,i,offset,gap)
   max=Math.max(max,gap)
  }
  console.log(name,'max gap',max)
  assert(max<.1,name)
 }
})().catch(e=>{console.error(e.message.slice(0,120));process.exitCode=1})
