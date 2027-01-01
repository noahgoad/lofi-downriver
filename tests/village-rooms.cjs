const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.env.USERPROFILE+'/.codex/skills/playwright-skill']}))
const url=process.env.RIVER_URL||"http://127.0.0.1:8196/index.html"
;(async()=>{let b=await chromium.launch({headless:true,channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});try{const p=await b.newPage({deviceScaleFactor:1,viewport:{width:960,height:600}});let errs=0;p.on('pageerror',e=>{if(errs++<12)console.log(e.stack.slice(0,400))});p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404')&&!m.text().includes('ERR_FAILED')&&errs++<8)console.log(m.text().slice(0,900))});await p.route('**/*',r=>!r.request().url().startsWith('http')||r.request().url().startsWith(new URL(url).origin+'/')?r.continue():r.abort())
p.on('crash',()=>console.log('crash'));await p.goto(url,{waitUntil:'domcontentloaded'});let wait=t=>p.waitForTimeout(t)
await wait(4700);console.log('loaded')

await p.waitForFunction(()=>!document.querySelector('#carrega')||document.querySelector('#carrega.erro'),null,{timeout:150000});if(await p.locator('#carrega.erro').count())throw Error(await p.locator('#carrega').innerText());await wait(2300);await p.getByText('New game',{exact:true}).first().click({force:true,timeout:150000});await p.locator('#profileName').fill('Lofi');await p.locator('#profileName').press('Enter')
console.log('clicked');p.setDefaultTimeout(45000);await p.waitForFunction(()=>__jogo.modo==='jogo',null,{timeout:240000,polling:1000});console.log('playing');await wait(1200)
await p.waitForFunction(()=>LofiRiver.opening.locked||__jogo.ficha.threeKnocks?.sawBend,null,{timeout:330000})
if(await p.evaluate(()=>LofiRiver.opening.locked))await p.locator('#bendGuide button').evaluate(e=>e.click())
p.setDefaultTimeout(60000)

await p.evaluate(()=>{const j=__jogo;j.setNivel(1);j.bot=()=>Sim.none()})
await p.waitForFunction(()=>__jogo.S.zona==='bend'&&!__jogo.trocando,null,{timeout:220000})
console.log('ready');console.log(await p.evaluate(()=>[Mundo.TENDAS?.length,Bairros.ARCOS,Bairros.MUROS.length,Bairros.TORRES.length,YetiModels.objects.length]))

await p.evaluate(()=>Mundo.folha('base','fountain'))
await p.waitForFunction(()=>__jogo.S.zona==='town'&&!__jogo.trocando,null,{timeout:110000})

const assert=require('node:assert/strict')
assert.deepEqual(await p.evaluate(()=>[__jogo.S.gente.length,Mundo.FOLHAS.base.passagens.map(g=>g.para[0])]),[0,['river','river','river']])
for(const [x,z] of [[48.4,56],[-19.65,81.65],[0,20]]){
await p.evaluate(([x,z])=>__jogo.vai(x,z),[x,z]);await wait(4200);console.log(x,z)
if(x===48.4||x===-19.65){console.log(await p.evaluate(()=>[LofiRiver.village.near(__jogo.S.hero)?.label,LofiRiver.story.use()]));await wait(2300)}
if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/rooms'+x+'-'+z+'.png'})}
const result=await p.evaluate(()=>{
 const v=LofiRiver.village
 for(const r of v.rooms){
 const h={x:r.x,z:r.z+1},a=v.near(h)
 if(!a?.doIt)throw Error(r.m.name)
 if(r.node?.visible)a.doIt()
 v.near(h).doIt()
 if(!r.node.visible||!r.actor||!r.m.userData.hidden)throw Error('Open '+r.m.name)
 v.near(h).doIt()
 if(r.node.visible||r.m.userData.hidden)throw Error('Close '+r.m.name)
 }
 return [v.rooms.length,v.neighbors.length,Mundo.folha('lar')]
});console.log('tested rooms',result);assert.ok(result[0]>=57&&result[1]>=7&&!result[2]);if(errs)throw Error(errs+' browser errors')
}finally{await b.close()}})()
