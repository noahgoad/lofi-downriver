const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.env.USERPROFILE+'/.codex/skills/playwright-skill']}))
const url=process.env.RIVER_URL||"http://127.0.0.1:8196/index.html"
;(async()=>{let b=await chromium.launch({headless:false,channel:'chrome',args:['--enable-unsafe-swiftshader']});try{const p=await b.newPage({deviceScaleFactor:0.85,viewport:{width:880,height:550}});let errs=0;p.on('pageerror',e=>{if(errs++<12)console.log(e.stack.slice(0,400))});p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404')&&!m.text().includes('ERR_FAILED')&&errs++<8)console.log(m.text().slice(0,900))});await p.route('**/*',r=>!r.request().url().startsWith('http')||r.request().url().startsWith('http://127.0.0.1:8196/')?r.continue():r.abort())
await p.goto(url,{waitUntil:'domcontentloaded'});let wait=t=>p.waitForTimeout(t)
await wait(4700)

await p.waitForSelector('#carrega',{state:'detached',timeout:150000});await wait(1200);await p.getByText('New game',{exact:true}).first().click({force:true,timeout:150000});await p.locator('#profileName').fill('Lofi');await p.locator('#profileName').press('Enter')
await p.waitForFunction(()=>__jogo.modo==='jogo',null,{timeout:45000});await wait(5400)
await p.waitForFunction(()=>LofiRiver.opening.locked||__jogo.ficha.threeKnocks?.sawBend,null,{timeout:120000})
if(await p.evaluate(()=>LofiRiver.opening.locked))await p.locator('#bendGuide button').evaluate(e=>e.click())
const state=()=>p.evaluate(()=>{let j=__jogo,h=j.S?.hero;return [j.modo,j.S?.zona,h?.x,h?.z,h?.y,document.body.innerText.slice(0,125)]})




await p.evaluate(()=>{const j=__jogo;j.vai(-1.25,39.4);Object.assign(j.ficha.threeKnocks,{step:18,twigs:7,catchMask:31,earned:220});j.ficha.ouro=220})
await wait(1300);await p.keyboard.press('f');await wait(3700)
console.log('before',await p.evaluate(()=>[__jogo.ficha.threeKnocks,__jogo.ficha.ouro,__jogo.salva(true)]))
await p.screenshot({path:'final-verify.png'})
await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('#carrega',{state:'detached',timeout:140000});await wait(2500)
console.log('title',await p.evaluate(()=>document.body.innerText.slice(0,320)))
await p.screenshot({path:'save-menu.png'})
await p.getByText(/^Continue/i).first().click({force:true,timeout:10000});await p.waitForFunction(()=>__jogo.modo==='jogo'&&__jogo.ficha?.threeKnocks&&!__jogo.trocando,null,{timeout:90000});await wait(1000)
console.log('after',await p.evaluate(()=>[__jogo.modo,__jogo.ficha?.threeKnocks,__jogo.ficha?.ouro,LofiRiver.campaign.clean]))
await p.evaluate(()=>__jogo.vai(3.6,46.4));await wait(1500);await p.keyboard.press('f');await wait(900);await p.keyboard.press('f');await wait(800)
require('node:assert/strict').deepEqual(await p.evaluate(()=>[LofiRiver.story.step,__jogo.ficha.ouro,__jogo.ficha.threeKnocks.returned]),[19,360,true])
console.log('willow',await p.evaluate(()=>[__jogo.ficha?.threeKnocks,__jogo.ficha?.ouro]))
}finally{await b.close()}})()
