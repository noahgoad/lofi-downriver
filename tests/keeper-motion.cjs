const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.env.USERPROFILE+'/.codex/skills/playwright-skill']}))
const assert=require('node:assert/strict'),fs=require('fs')
const url=process.env.RIVER_URL||'http://127.0.0.1:8205'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const x of [-6,6]){
 const p=await b.newPage({viewport:{width:1200,height:720}})
 p.on('pageerror',e=>console.error(e))
 await p.goto(url+'/river-network.json')
 await p.setContent('<!doctype html><link rel="stylesheet" href="/river-ui.css"><link rel="stylesheet" href="/river-market.css"><body>')
 await p.evaluate(()=>{window.LofiRiver={};window.__jogo={ficha:{bolsa:[],ouro:0,pocoes:3}};window.Regras={POCAO:{max:8}};window.Oficios={bolsaDe:()=>24};window.RiverLoadout={offer:()=>null}})
 for(const src of ['river-art.js','kontra-sheet.js','river-keeper.js','river-market.js'])await p.addScriptTag({url:url+'/'+src})
 await p.clock.install()
 await p.clock.pauseAt(new Date(Date.now()+1000))
 await p.evaluate(x=>LofiRiver.market.near({x,z:44}).doIt(),x)
 await p.waitForSelector('canvas[data-frame]',{timeout:5000})
 const frames=new Set()
 for(let i=0;i<80;i++){
 const id=await p.locator('canvas').getAttribute('data-frame')
 if(process.env.PREVIEW&&!frames.has(id))await p.locator('.keeper').screenshot({path:'../keeper-tools/'+x+'-'+id+'.png'})
 if(process.env.PREVIEW)fs.copyFileSync('../keeper-tools/'+x+'-'+id+'.png','../keeper-tools/'+x+'f'+i+'.png')
 frames.add(id)
 await p.clock.runFor(50)
 }
 assert.equal(frames.size,8)
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.clock.runFor(1200)
 assert.equal(await p.locator('canvas').getAttribute('data-frame'),'0')
 console.log(x,'8 frames, reduced motion OK')
 await p.close()
 }
 }finally{await b.close()}
})()
