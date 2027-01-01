const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.env.USERPROFILE+'/.codex/skills/playwright-skill']}))
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await b.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errors.push(m.text().slice(0,500))})
await p.goto((process.env.RIVER_URL||'http://127.0.0.1:8205')+'/river-opening.css')

p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'||m.type()==='log')console.log(m.text().slice(0,1600))})
await p.addScriptTag({type:'importmap',content:JSON.stringify({imports:{three:'/baixado/lib/build/three.module.js'}})})
await p.addScriptTag({url:'/hd2d/lighting.js'})
const bundle=require('fs').readFileSync('j2.js','utf8')
await p.addScriptTag({content:bundle.slice(bundle.indexOf('/*@grafico2.js*/'),bundle.indexOf('}catch(e){caiu("pixel.js",e)}'))+'}catch(e){throw e}'})
await p.addScriptTag({url:'/yeti/assets.js'})
await p.addScriptTag({content:require('fs').readFileSync('yeti/models.js','utf8').replace('globalThis.YetiModels={','globalThis.YetiModels={setup:t=>T=t,')})

await p.addScriptTag({url:'/river-spring.js'})
await p.evaluate(()=>{window.LofiRiver={X:0,useKey:()=>'F'};window.Sim={rng:s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)};window.__jogo={via:'tec'}})
await p.addScriptTag({content:require('fs').readFileSync('lofi-river.js','utf8').match(/function snowShelf[\s\S]*?(?=\nfunction )/)[0]+';LofiRiver.snowShelf=snowShelf;'})
await p.addScriptTag({url:'/river-glacier.js'})
const png=await p.evaluate(async()=>{
const T=await import('/baixado/lib/build/three.module.js')
YetiModels.setup(T)
const s=new T.Scene(),r=new T.WebGLRenderer(),c=new T.OrthographicCamera(-11.75,11.75,7.05,-7.05,.01,160)
r.setSize(800,480)
window.Liga={grafico2:true};Grafico2.liga(T,r);let q=LofiRiver.glacier;q.install(T,s)
const h={root:new T.Group()}
for(let i=0;i<3;i++){
 q.input({mz:-1,corre:true})
 for(let k=0;k<110;k++){q.tick(.05,'trail',3,()=>{});q.pose(h,'trail',3,false)}
 if(i<2)for(let j=0;j<[4,3][i];j++)q.advance()
}
let [x,y,z]=q.camera('trail',3,false)
c.position.set(x,y+35,z+45);c.lookAt(x,y,z)
s.add(new T.HemisphereLight(0xffffff,0xffffff,1.7))
await new Promise(f=>setTimeout(f,900))
await LofiLighting.environment(T,r,s)
window.Terra={ar:{cor:new T.Color(.4,.6,.9),n:.2}};const px=Pixel(T,r,r.domElement,c)
Grafico2.nivel({qual:'ultra'},3);px.tamanho(800,480,480);if(px.graf)px.graf('n')
const sun=new T.DirectionalLight(0xffeddb,2.2);sun.position.set(2,4,2);s.add(sun)
const offsets=[]
s.onBeforeRender=(_r,_s,camera)=>{
 if(camera===c)offsets.push([c.projectionMatrix.elements[12]*px.rt.width/2,c.projectionMatrix.elements[13]*px.rt.height/2])
}
let stamp=0
// Exercise jitter at 60 Hz even under software rendering.
Object.defineProperty(performance,'now',{value:()=>stamp,configurable:true})
for(let i=0;i<17;i++){
 stamp+=1000/60
 c.position.set(x+Math.min(i,8)*.054,y+35,z+45);c.lookAt(x+Math.min(i,8)*.054,y,z)
 px.mira(14,0,0);px.desenha(s)
}
delete performance.now
const resting=offsets.slice(9)
console.log('Stationary offsets',JSON.stringify(resting))
if(resting.length!==8||resting.some(([x,y])=>Math.abs(x)+Math.abs(y)>1e-6))throw Error('Unstable idle projection')
if(!offsets.slice(1,9).some(([x,y])=>Math.abs(x)+Math.abs(y)>.01))throw Error('Motion sampling disabled')
const ctx=r.getContext(),data=new Uint8Array(4*r.domElement.width*r.domElement.height)
ctx.readPixels(0,0,r.domElement.width,r.domElement.height,ctx.RGBA,ctx.UNSIGNED_BYTE,data)
const light=data.reduce((n,k,i)=>n+Number(i%4===1&&k>65),0)*4/data.length
const stone=s.getObjectByName('Yeti-SUI-Fountain-Dry')
if(!stone.material.isMeshStandardMaterial||!stone.material.normalMap||!stone.material.roughnessMap)throw Error('PBR material')
if(light<.1||light>.96||!s.environment||LofiLighting.status.frames!==17)throw Error('Invalid HDR frame '+light)
console.log('HDR pixels',light,'quality',px.tl,'stats',JSON.stringify(LofiLighting.status))
return r.domElement.toDataURL().split(',')[1]
})
if(errors.length)throw Error(errors.join('\n'));if(process.env.HD_CAPTURE)require('fs').writeFileSync(process.env.HD_CAPTURE,Buffer.from(png,'base64'))
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
