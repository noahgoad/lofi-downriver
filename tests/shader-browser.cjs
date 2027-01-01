const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.env.USERPROFILE+'/.codex/skills/playwright-skill']}))
const url=process.env.RIVER_URL||"http://127.0.0.1:8196/index.html"
;(async()=>{let b=await chromium.launch({headless:true,channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});try{const p=await b.newPage({deviceScaleFactor:0.75,viewport:{width:960,height:600}});let errs=0;p.on('pageerror',e=>{if(errs++<12)console.log(e.stack.slice(0,400))});p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404')&&!m.text().includes('ERR_FAILED')&&errs++<8)console.log(m.text().slice(0,900))});await p.route('**/*',r=>!r.request().url().startsWith('http')||r.request().url().startsWith('http://127.0.0.1:8196/')?r.continue():r.abort())
const injected=process.env.LOFI_TEST_LINK==='1'
p.on('console',m=>{if(m.text().includes('silent WebGL'))console.log(m.text())})
await p.addInitScript(simulate=>{
 const status=window.glProbe={skipped:0,recovered:0,failures:0,lost:0,links:0}
 window.addEventListener('webglcontextlost',()=>status.lost++,true)
 const P=WebGL2RenderingContext.prototype,link=P.linkProgram,get=P.getProgramParameter
 const pending=new WeakSet(),retried=new WeakSet()
 P.linkProgram=function(program){
  if(pending.has(program)){pending.delete(program);retried.add(program)}
  else if(simulate&&status.skipped<3&&this.getAttachedShaders(program).some(s=>this.getShaderSource(s).includes('SHADER_TYPE MeshToonMaterial'))){
   pending.add(program);status.skipped++;return
  }
  status.links++;return link.call(this,program)
 }
 P.getProgramParameter=function(program,id){
  const ok=get.call(this,program,id)
  if(id===this.LINK_STATUS){
   if(!ok&&!pending.has(program))status.failures++
   if(ok&&retried.delete(program))status.recovered++
  }
  return ok
 }
},injected)
p.on('crash',()=>console.log('crash'));await p.goto(url,{waitUntil:'domcontentloaded'});let wait=t=>p.waitForTimeout(t)
await wait(4700)

await p.waitForSelector('#carrega',{state:'detached',timeout:150000});await wait(2300);await p.screenshot({path:'shader-title.png'});await p.getByText('New game',{exact:true}).first().click({force:true,timeout:150000});await p.locator('#profileName').fill('Lofi');await p.locator('#profileName').press('Enter')
await p.waitForFunction(()=>__jogo.modo==='jogo',null,{timeout:160000});await wait(5400)
await p.waitForFunction(()=>LofiRiver.opening.locked||__jogo.ficha.threeKnocks?.sawBend,null,{timeout:120000})
if(await p.evaluate(()=>LofiRiver.opening.locked))await p.locator('#bendGuide button').evaluate(e=>e.click())
await wait(2500)
await p.screenshot({path:injected?'link-retry.png':'link-normal.png',timeout:70000})
await p.click('#mini',{timeout:60000})
const result=await p.evaluate(()=>({...glProbe,map:document.querySelector('#tela').dataset.nome}))
console.log('Shader test',JSON.stringify(result),'errors',errs)
const assert=require('node:assert/strict')
assert.equal(result.map,'map')
assert(result.links>0)
assert.equal(result.skipped,injected?3:0)
assert.equal(result.recovered,result.skipped)
assert.equal(result.failures+result.lost+errs,0)
}finally{await b.close()}})()
