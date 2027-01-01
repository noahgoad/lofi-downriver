const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.env.USERPROFILE+'/.codex/skills/playwright-skill']}))
const url=process.env.RIVER_URL||"http://127.0.0.1:8204/index.html"
;(async()=>{let b=await chromium.launch({headless:true,channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});try{const p=await b.newPage({deviceScaleFactor:1,viewport:{width:1200,height:720}});let errs=0;p.on('pageerror',e=>{if(errs++<12)console.log(e.stack.slice(0,400))});p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404')&&!m.text().includes('ERR_FAILED')&&errs++<8)console.log(m.text().slice(0,900))});await p.route('**/*',r=>!r.request().url().startsWith('http')||r.request().url().startsWith(new URL(url).origin+'/')?r.continue():r.abort())
p.on('crash',()=>console.log('crash'));await p.goto(url,{timeout:120000,waitUntil:'domcontentloaded'});let wait=t=>p.waitForTimeout(t)
await wait(4700);console.log('loaded')

await p.waitForFunction(()=>!document.querySelector('#carrega')||document.querySelector('#carrega.erro'),null,{timeout:150000});if(await p.locator('#carrega.erro').count())throw Error(await p.locator('#carrega').innerText());await wait(2300);await p.getByText('New game',{exact:true}).first().click({force:true,timeout:150000});await p.locator('#profileName').fill('Lofi');await p.locator('#profileName').press('Enter')
console.log('clicked');p.setDefaultTimeout(45000);await p.waitForFunction(()=>__jogo.modo==='jogo',null,{timeout:240000,polling:1000});console.log('playing');await wait(1200)
await p.waitForFunction(()=>LofiRiver.opening.locked||__jogo.ficha.threeKnocks?.sawBend,null,{timeout:120000})
if(await p.evaluate(()=>LofiRiver.opening.locked))await p.locator('#bendGuide button').evaluate(e=>e.click())
p.setDefaultTimeout(60000)


for(const x of [-6,6]){
 await p.evaluate(x=>LofiRiver.market.near({x,z:44}).doIt(),x)
 await p.waitForSelector('#villageMarket canvas[data-frame]')
 await p.waitForFunction(()=>+document.querySelector('#villageMarket canvas').dataset.frame>1,null,{polling:50})
 console.log('keeper animated',x)
 console.log(await p.locator('#villageMarket').innerText())
 await p.screenshot({path:'hd2d/review/'+(x<0?'market':'exchange')+'.png'})
 if(x>0){
 await p.click('#villageMarket [data-act=demo]')
 await p.click('#villageMarket [data-id="My stall"]')
 await p.screenshot({path:'hd2d/review/stall.png'})
 }
 await p.click('#villageMarket [data-act=close]')
 await p.waitForTimeout(250)
}
if(errs)throw Error(errs+' errors')
}finally{await b.close()}})()
