const assert=require('node:assert/strict')
global.Mundo={FOLHAS:{base:{pontos:{},passagens:[]}},ZONAS:{},novaFolha:f=>({...f,x:6400})}
global.Regras={REGIOES:{}}
global.yetiGround=()=>0
require('../hd2d/profile.js')
require('../lofi-river.js')
const {level,rawLevel,water,paths,f}=LofiRiver
const routes=require('../hd2d/watershed/routes.json')
let maxStep=0,wet=0,steps=0
for(const route of routes){
 let prev=route[0]
 for(const [x,z,h] of route){
  const [a,b,H]=prev,n=Math.ceil(Math.hypot(x-a,z-b)/.04)
  let last=level(a,b)
  for(let i=1;i<=n;i++){
   const u=a+(x-a)*i/n,v=b+(z-b)*i/n,y=level(u,v)
   const block=f.muros.find(([cx,cz,w,d])=>Math.abs(u-cx)<w+.38&&Math.abs(v-cz)<d+.38)
   assert(!block,'blocked '+[u,v,block])
   assert.equal(water(u,v),0)
   assert(Math.abs(y-H-(h-H)*i/n)<.31,'slope '+[u,v,y])
   maxStep=Math.max(maxStep,Math.abs(y-last));last=y;steps++
  }
  prev=[x,z,h]
 }
}
assert(maxStep<.31)
for(let x=-50;x<=50;x+=.25)for(let z=-50;z<=50;z+=.25){
 const y=level(x,z)
 assert(Number.isFinite(y))
 if(water(x,z)>0){wet++;assert.equal(y,rawLevel(x,z),'water moved at '+[x,z])}
}
console.log({profiles:paths.length,steps,maxStep,wet})

const fs=require("node:fs"),vm=require("node:vm")
const game=fs.readFileSync(require.resolve("../j1.js"),"utf8")
const ctx={}
vm.runInNewContext(fs.readFileSync(require.resolve("../hd2d/court.js"),"utf8")+game.slice(game.indexOf("const alpine=globalThis.yetiGround"),game.indexOf("function chao(",game.indexOf("const alpine=globalThis.yetiGround"))),ctx)
let last=0
for(let i=0;i<=400;i++){
 const h=ctx.yetiGround(0,36-i*.045)
 assert(h>=last-1e-6 && h-last<.301)
 last=h
}
assert(Math.abs(last-5.8)<1e-6)
const story=fs.readFileSync(require.resolve("../lofi-story.js"),"utf8")
const goals=Array.from(story.matchAll(/^ \[(\d),([-.\d]+),([-.\d]+),([.\d]+),'/gm))
assert.equal(goals.length,19)
for(const [,area,sx,sz,sr] of goals){
 const x=+sx,z=+sz,r=+sr
 if(area==="1"||area==="6"){assert.equal(ctx.yetiGround(x,z),0);continue}
 let clear=false
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,u=x+Math.sin(a)*r*.66,v=z+Math.cos(a)*r*.66
  if(f.muros.some(([j,k,w,d])=>Math.abs(u-j)<w+.38&&Math.abs(v-k)<d+.38))continue
  if(Math.abs(level(u,v)-level(x,z))<.45)clear=true
 }
 assert(clear,'Check interaction '+[x,z])
}
console.log('Village 0 to 5.8 m, 19 interaction approaches checked')
