const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.env.USERPROFILE+'/.codex/skills/playwright-skill']}))
const url=process.env.RIVER_URL||"http://127.0.0.1:8196/index.html"
;(async()=>{let b=await chromium.launch({headless:true,channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});try{const p=await b.newPage({deviceScaleFactor:0.5,viewport:{width:960,height:600}});let errs=0;p.on('pageerror',e=>{if(errs++<12)console.log(e.stack.slice(0,400))});p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404')&&!m.text().includes('ERR_FAILED')&&errs++<8)console.log(m.text().slice(0,900))});await p.route('**/*',r=>!r.request().url().startsWith('http')||r.request().url().startsWith(new URL(url).origin+'/')?r.continue():r.abort())
p.on('crash',()=>console.log('crash'));await p.goto(url,{waitUntil:'domcontentloaded'});let wait=t=>p.waitForTimeout(t)
await wait(4700)

await p.waitForSelector('#carrega',{state:'detached',timeout:150000});await wait(2300);await p.screenshot({path:'river-title.png'});await p.getByText('New game',{exact:true}).first().click({force:true,timeout:150000});await p.locator('#profileName').fill('Lofi');await p.locator('#profileName').press('Enter')
await p.waitForFunction(()=>__jogo.modo==='jogo',null,{timeout:260000});await wait(2000)
await p.waitForFunction(()=>LofiRiver.opening.locked||__jogo.ficha.threeKnocks?.sawBend,null,{timeout:120000})
if(await p.evaluate(()=>LofiRiver.opening.locked))await p.locator('#bendGuide button').evaluate(e=>e.click())
await p.evaluate(()=>{
 const R=LofiRiver
 if(!Teclas.poe('fala',0,'KeyJ')||R.useKey()!=='J')throw Error('Interaction binding '+R.useKey())
 Teclas.poe('fala',0,'KeyF')
 R.foley('board')
})
console.log('Remap and board cue ran')

console.log(await p.evaluate(()=>{const j=__jogo,f=j.ficha;for(let i=0;i<19;i++){f.threeKnocks.step=i+1;LofiRiver.campaign.complete(i);RiverLoadout.reward(j)}return [f.nv,f.ouro,f.bolsa,j.H.k3, j.H.sword.children.length]}))
const click=async s=>{await p.locator(s).first().evaluate(el=>el.click(),null,{timeout:12000});await wait(250)}
const expectedGold=await p.evaluate(()=>{
 const f=__jogo.ficha
 if(RiverLoadout.offer(f,'riverpack'))throw Error('Exclusive pack offered for Gold')
 // Simulate an existing save with a legacy backpack.
 f.bolsa.push(Oficios.visual('riverpack'))
 LofiRiver.market.near({x:-6,z:44}).doIt()
 return f.ouro-['drink','snowlens','windmask','wolf'].reduce((n,k)=>n+RiverLoadout.offer(f,k).cost,0)
})
for(const k of ['drink','snowlens','windmask','wolf'])await click('#villageMarket [data-act=buyGold][data-id^="'+k+'/"]')
await click('#villageMarket [data-act=close]')
await p.locator('#menu [data-t=bag]').click({timeout:60000});await wait(700)
await p.screenshot({path:'kit-bag.png'})
await click('[data-v="peca:4"]');await click('[data-a=vestePeca]')
await click('[data-v="peca:0"]')
await click('[data-a=vestePeca]')
for(const id of ['riverpack','snowlens','windmask']){
 const index=await p.evaluate(k=>__jogo.ficha.bolsa.findIndex(q=>q.m===k),id)
 await click('[data-v="peca:'+index+'"]');await click('[data-a=vestePeca]')
}
await click('[data-a=equipaM]');await wait(900)
await click('[data-v="amu:wolf"]')
await click('[data-a="amu"][data-v="wolf"]');await wait(800)
await p.screenshot({path:'kit-equipped.png'})
await p.keyboard.press('Escape');await wait(600)
await wait(4800);await p.screenshot({path:'kit-field.png'});console.log('save',await p.evaluate(()=>[__jogo.salva(true),__jogo.ficha.eq,__jogo.H.sword.children.length]))
await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('#carrega',{state:'detached',timeout:140000});await wait(1900)
await p.getByText(/^Continue/i).first().click({timeout:260000});await p.waitForFunction(()=>__jogo.modo==='jogo'&&__jogo.ficha?.threeKnocks&&!__jogo.trocando,null,{timeout:260000});await wait(1000)
await p.waitForFunction(()=>__jogo.H.riverClothes?.some(m=>m.isSkinnedMesh&&m.material.map.image?.width===2048),null,{timeout:45000})
const rendered=await p.evaluate(()=>{
 const h=__jogo.H,gear=h.riverClothes.find(m=>m.isSkinnedMesh)
 return [gear.geometry.attributes.position.count,Object.values(AlpineMesh).reduce((a,v)=>a+v[0].length/3,0),gear.skeleton===h.pele.skeleton,h.pele.geometry.attributes.position.array.every((x,i)=>x===h.baseBody.attributes.position.array[i])]
})
require('node:assert/strict').deepEqual(rendered,[rendered[1],rendered[1],true,true])
console.log('Verified after Continue',rendered)
await p.keyboard.down('s');await wait(400);await p.keyboard.up('s');await wait(500)
await p.screenshot({path:'ranger-continue.png'})
const result=await p.evaluate(()=>{const j=__jogo,f=j.ficha;j.S.hero.hp=30;j.S.pocao();return [f.amuleto,f.temAmuleto,f.ouro,f.eq,f.bolsa,f.threeKnocks,j.S.hero.hp,f.pocoes,Regras.tira(f,'arma'),f.arma]})
const assert=require('node:assert/strict')
const [charm,owned,gold,eq,bag,d,hp,count,,weapon]=result
assert.equal(charm,'wolf')
assert.deepEqual(owned,['none','wolf'])
assert.equal(gold,expectedGold)
assert.equal(Object.values(eq).filter(Boolean).length,7)
assert.equal(bag.filter(p=>p.s==='arma').length,2)
assert.equal(weapon,0)
assert.equal(d.claimed,127)
assert.equal(count,3)
assert(hp>30)
assert.equal(errs,0)
console.log('Loadout, charm, gold, mission rewards, healing and unequip passed')
}finally{await b.close()}})()



