const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.env.USERPROFILE+'/.codex/skills/playwright-skill']}))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage()
 p.on('pageerror',e=>console.log(e.message))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,150))})
 await p.goto('http://127.0.0.1:8204/publish-market.html')
 console.log(await p.evaluate(async()=>{
 const account={address:'0xb4d07e31ced0022ea62afacb327e9fcba33bf3b537a587ff2b302864bc778648',chains:['sui:mainnet']}
 const w={version:'1.0.0',name:'Read only',accounts:[account],chains:account.chains,features:{'standard:connect':{connect:async()=>({accounts:[account]})}}}
 window.addEventListener('wallet-standard:app-ready',e=>e.detail.register(w));window.dispatchEvent(new CustomEvent('wallet-standard:register-wallet',{detail:({register})=>register(w)}))
 const api=await import('./river-sui.js?v=main2')
 await api.connect()
 const s=await api.run('state')
 if(s.ready||s.goods.length)throw Error('Unexpected live market')
 console.log(s.balance)
 const {summary,submit}=await api.preparePublish()
 if(submit)throw Error('Unexpected signing path')
 return [s.identity,s.gas,s.balance,summary]
 }))
 }finally{await browser.close()}
})()

