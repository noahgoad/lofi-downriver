const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.env.USERPROFILE+'/.codex/skills/playwright-skill']}))
const url=process.env.RIVER_URL||"http://127.0.0.1:8196/index.html"
;(async()=>{let b=await chromium.launch({headless:false,channel:'chrome',args:['--enable-unsafe-swiftshader']});try{async function open(){const p=await b.newPage({deviceScaleFactor:0.85,viewport:{width:900,height:575}});let errs=0;p.on('pageerror',e=>{if(errs++<12)console.log(e.stack.slice(0,400))});p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404')&&!m.text().includes('ERR_FAILED')&&errs++<8)console.log(m.text().slice(0,900))});await p.route('**/*',r=>!r.request().url().startsWith('http')||r.request().url().startsWith('http://127.0.0.1:819')?r.continue():r.abort())
await p.goto(url,{waitUntil:'domcontentloaded'});let wait=t=>p.waitForTimeout(t)
await wait(4700)

await p.waitForSelector('#carrega',{state:'detached',timeout:150000});await wait(1200);await p.screenshot({path:'river-title.png'});await p.getByText('New game',{exact:true}).first().click({force:true,timeout:150000});await p.locator('#profileName').fill('Lofi');await p.locator('#profileName').press('Enter')
await p.waitForFunction(()=>__jogo.modo==='jogo',null,{timeout:45000});await wait(5400)
await p.waitForFunction(()=>LofiRiver.opening.locked||__jogo.ficha.threeKnocks?.sawBend,null,{timeout:120000})
if(await p.evaluate(()=>LofiRiver.opening.locked))await p.locator('#bendGuide button').evaluate(e=>e.click())
const state=()=>p.evaluate(()=>{let j=__jogo,h=j.S?.hero;return [j.modo,j.S?.zona,h?.x,h?.z,h?.y,document.body.innerText.slice(0,125)]})




return p}
const p=await open();await p.evaluate(()=>__jogo.bot=()=>Sim.none());
await p.click('#partyToggle');await p.click('#partyCreate')
await p.waitForFunction(()=>LofiRiver.party.joined)
const code=(await p.textContent('#partyToggle')).slice(0,6)
console.log('created')
await p.click('#partyToggle')
const q=await open();await q.evaluate(()=>__jogo.bot=()=>Sim.none())
await q.click('#partyToggle');await q.fill('#riverParty input',code);await q.click('#partyJoin')
await q.waitForFunction(()=>LofiRiver.party.count===2)
await q.click('#partyToggle')
console.log('joined')
const move=(p,n,x,z)=>p.evaluate(([n,x,z])=>{const j=__jogo;x+=LofiRiver.X;Object.assign(j.S.hero,{x,z,y:Mundo.chao(x,z,1)});j.ficha.threeKnocks.step=n},[n,x,z])
await Promise.all([move(p,2,-31,-21),move(q,2,-30.1,-21)])
await p.evaluate(()=>{__jogo.S.hero.hp=1;__jogo.S.hero.inv=0})
await q.waitForFunction(()=>LofiRiver.party.fallen(__jogo.S.hero)!=null,null,{timeout:25000})
await q.keyboard.press('f')
await p.waitForFunction(()=>!LofiRiver.campaign.down&&__jogo.S.hero.hp>1,null,{timeout:4500})
console.log('teammate revived')
for(const page of [p,q])await page.evaluate(()=>{
 __jogo.bot=S=>{
  const f=LofiRiver.combat.current?.list[0],c=Sim.none()
  if(!f||f.gone)return c
  const dx=f.x-S.hero.x,dz=f.z-S.hero.z,d=Math.hypot(dx,dz)||1
  return {...c,aim:Math.atan2(dx,dz),atk:true,hold:true,mx:d>1.6?dx/d:0,mz:d>1.6?dz/d:0}
 }
})
await p.waitForTimeout(1800);await p.screenshot({path:'duo-combat.png'})
for(const a of [p,q])await a.waitForFunction(()=>LofiRiver.combat.done(2),null,{timeout:45000})
console.log('shared damage',await q.evaluate(()=>LofiRiver.party.wounds(0)))
await Promise.all([move(p,2,-31,-21),move(q,2,-30.1,-21)])
await p.waitForTimeout(900);await p.keyboard.press('f')
for(const a of [p,q])await a.waitForFunction(()=>LofiRiver.story.step===3,null,{timeout:13000})
console.log('team battle')
await Promise.all([move(p,3,-30,-20.8),move(q,3,-29,-20.4)])
await p.waitForTimeout(3500)
await p.mouse.move(0,290);await p.screenshot({path:'friends-inlet.png'})
await p.keyboard.press('f')
await p.waitForTimeout(2100)
for(const page of [p,q])console.log('before',await page.evaluate(()=>[LofiRiver.story.step,LofiRiver.party.count,__jogo.ui.aberta(),LofiRiver.story.target(__jogo.S.hero)]))
await q.waitForFunction(()=>LofiRiver.story.step===4,null,{timeout:12000})
console.log('shared inlet',await q.evaluate(()=>LofiRiver.goal().txt))
await Promise.all([move(p,6,10.7,-17.4),move(q,6,13.55,-16.9)])
await p.waitForTimeout(3000);await p.screenshot({path:'friends-snare.png'})
await p.waitForFunction(()=>LofiRiver.actors.phase>.8)
await p.keyboard.press('f')
await q.waitForFunction(()=>LofiRiver.story.step===7,null,{timeout:12000})
console.log('shared rescue')
await p.screenshot({path:'friends-free.png'})
await Promise.all([move(p,15,30.6,33.2),move(q,15,34.45,36.6)])
await p.waitForTimeout(3000)
await Promise.all([...[p,q].map(a=>a.keyboard.press('f'))])
for(const page of [p,q])await page.waitForFunction(()=>LofiRiver.story.step===17,null,{timeout:10000})
console.log('both lines secured')
await p.click('#partyToggle');await p.click('#partyLeave')
await q.waitForFunction(()=>LofiRiver.party.count===1)
console.log('leave ok')
}finally{await b.close()}})()
