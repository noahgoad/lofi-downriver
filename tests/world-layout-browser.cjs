const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.env.USERPROFILE+'/.codex/skills/playwright-skill']}))
const url=process.env.RIVER_URL||"http://127.0.0.1:8196/index.html"
;(async()=>{let b=await chromium.launch({headless:true,channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});try{const p=await b.newPage({deviceScaleFactor:1,viewport:{width:960,height:600}});let errs=0;p.on('pageerror',e=>{if(errs++<12)console.log(e.stack.slice(0,400))});p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404')&&!m.text().includes('ERR_FAILED')&&errs++<8)console.log(m.text().slice(0,900))});await p.route('**/*',r=>!r.request().url().startsWith('http')||r.request().url().startsWith(new URL(url).origin+'/')?r.continue():r.abort())
p.on('crash',()=>console.log('crash'));await p.goto(url,{waitUntil:'domcontentloaded'});let wait=t=>p.waitForTimeout(t)
await wait(4700);console.log('loaded')

await p.waitForFunction(()=>!document.querySelector('#carrega')||document.querySelector('#carrega.erro'),null,{timeout:150000});if(await p.locator('#carrega.erro').count())throw Error(await p.locator('#carrega').innerText());await wait(2300);await p.getByText('New game',{exact:true}).first().click({force:true,timeout:150000});await p.locator('#profileName').fill('Lofi');await p.locator('#profileName').press('Enter')
console.log('clicked');p.setDefaultTimeout(45000);await p.waitForFunction(()=>__jogo.modo==='jogo',null,{timeout:240000,polling:1000});console.log('playing');await wait(1200)
await p.waitForFunction(()=>LofiRiver.opening.locked||__jogo.ficha.threeKnocks?.sawBend,null,{timeout:120000})
if(await p.evaluate(()=>LofiRiver.opening.locked))await p.locator('#bendGuide button').evaluate(e=>e.click())
p.setDefaultTimeout(60000)

await p.evaluate(()=>{const j=__jogo;j.setNivel(1);j.bot=()=>Sim.none()})
await p.waitForFunction(()=>__jogo.S.zona==='bend'&&!__jogo.trocando,null,{timeout:220000})
console.log('ready')

async function walk(town){
const result=await p.evaluate(town=>{
 const S=__jogo.S,h=S.hero,ret=[],runs=town?[{c:0,start:18,stop:36,horiz:false,name:'Village'}]:[...LofiRiver.paths,{name:'Lake trail',c:-18.9,start:8,stop:20,horiz:true},{name:'Mill trail',c:21.4,start:-32.2,stop:-23.2,horiz:true},{name:'Intake crossing',c:-3,start:-31,stop:-19,horiz:true},{name:'Net landing',c:7.5,start:-19,stop:-13,horiz:true},{name:'Warehouse',c:30,start:20,stop:30,horiz:true}]
 for(const {c,start,stop,horiz,name} of runs)for(const dir of [1,-1]){
  let t=dir>0?start+.52:stop-.52,goal=dir>0?stop-.52:start+.52;
  const x=(town?0:LofiRiver.X)+(horiz?t:c),z=horiz?c:t,y=yetiGround(x,z);
  Object.assign(h,{x,z,px:x,pz:z,y,py:y,g:y,air:false,vy:0,st:'free',vx:0,vz:0,hp:h.max})
  let gap=0,i=0,wet=0
  for(;i<520&&(goal-t)*dir>.16;i++){
   const cmd=Sim.none();cmd.mx=horiz?dir:0;cmd.mz=horiz?0:dir;S.step(cmd);S.events.length=0
   t=horiz?h.x-LofiRiver.X:h.z;if(h.agua)wet++;gap=Math.max(gap,Math.abs(h.y-yetiGround(h.x,h.z)))
  }
  ret.push([name,dir,i,t.toFixed(2),goal.toFixed(2),gap.toFixed(2),h.st,wet])
 }
 return ret
},town)
for(const r of result){console.log(r.join(' '));if(+r[5]>.1||r[7]>0||r[2]===520||Math.abs(r[3]-r[4])>.25)throw Error('Blocked on '+r[0])}
}

await walk(false)
const fs=require('node:fs')
fs.mkdirSync('screenshots/terrain',{recursive:true})
for(const [x,z] of [[-32,-26],[-6,-7],[-25,-3],[-29,19.45],[3,4],[18.55,22],[-13,11],[30,31],[6,-13]]){
 await p.evaluate(([x,z])=>__jogo.vai(LofiRiver.X+x,z),[x,z])
 await wait(3000)
 await p.screenshot({path:'screenshots/terrain/river-'+x+'-'+z+'.png'})
}
await p.evaluate(()=>Mundo.folha('base','fountain'))
await p.waitForFunction(()=>__jogo.S.zona==='town'&&!__jogo.trocando,null,{timeout:110000})
await walk(true)
const spans=await p.evaluate(()=>Mundo.PONTES.map(p=>[p.x,p.z]))
console.log('spans',spans)
for(const [x,z] of [[12,31],[-12,31],[0,38],[0,53],[0,14],[18,35],[49,21],[-50,22],[0,8],[-38,24.5],...spans]){
await p.evaluate(([x,z])=>__jogo.vai(x,z),[x,z]);await wait(2000);console.log(x,z);await p.screenshot({path:'screenshots/terrain/village-'+x+'-'+z+'.png'})}
if(errs)throw Error(errs+' browser errors')
}finally{await b.close()}})()

