const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.env.USERPROFILE+'/.codex/skills/playwright-skill']}))
const assert=require('node:assert/strict')
const base=process.env.RIVER_URL||'http://127.0.0.1:8196'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const net of ['testnet','mainnet']){
 const p=await browser.newPage({viewport:{width:1366,height:768}})
 await p.goto(base+'/river-network.json'+(net==='testnet'?'?network=testnet':''))
 await p.setContent('<!doctype html><body><link rel="stylesheet" href="/river-ui.css"><link rel="stylesheet" href="/river-market.css"></body>')
 await p.evaluate(()=>{window.LofiRiver={};window.__jogo={ficha:{threeKnocks:{}},salva:()=>true}})
 for(const src of ['river-art.js','kontra-sheet.js','river-keeper.js','river-market.js'])await p.addScriptTag({url:base+'/'+src})
 await p.evaluate(()=>LofiRiver.market.near({x:6,z:44}).doIt())
 const body=await p.locator('body').innerText()
 assert(body.includes(net==='testnet'?'Sui Testnet':'Sui Mainnet'),body.slice(0,150))
 assert(body.includes(net==='testnet'?'tLOFI':'$LOFI'))
 assert.equal(await p.locator('main .offer').count(),18)
 await p.click('[data-act=connect]')
 await p.waitForFunction(()=>document.body.innerText.includes('No Sui wallet'),null,{timeout:6000})
 assert((await p.locator('footer').innerText()).includes(net==='testnet'?'Testnet':'Mainnet'))
 console.log(net,'18 assets, labels, wallet guard passed')
 }
 }finally{await browser.close()}
})()
