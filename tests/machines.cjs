const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.env.USERPROFILE+'/.codex/skills/playwright-skill']}))
const url=process.env.RIVER_URL||"http://127.0.0.1:8196/index.html"
;(async()=>{let b=await chromium.launch({headless:false,channel:'chrome',args:['--enable-unsafe-swiftshader']});try{const p=await b.newPage({deviceScaleFactor:0.85,viewport:{width:1040,height:650}});let errs=0;p.on('pageerror',e=>{if(errs++<12)console.log(e.stack.slice(0,400))});p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404')&&!m.text().includes('ERR_FAILED')&&errs++<8)console.log(m.text().slice(0,900))});await p.route('**/*',r=>!r.request().url().startsWith('http')||r.request().url().startsWith('http://127.0.0.1:8196/')?r.continue():r.abort())
await p.goto(url,{waitUntil:'domcontentloaded'});let wait=t=>p.waitForTimeout(t)
await wait(4700)

await p.waitForSelector('#carrega',{state:'detached',timeout:150000});await wait(2300);await p.screenshot({path:'lofi-home.png'});await p.getByText('New game',{exact:true}).first().click({force:true,timeout:150000});await p.locator('#profileName').fill('Lofi');await p.locator('#profileName').press('Enter')
await p.waitForFunction(()=>__jogo.modo==='jogo',null,{timeout:45000});await wait(5400)
await p.waitForFunction(()=>LofiRiver.opening.locked||__jogo.ficha.threeKnocks?.sawBend,null,{timeout:120000})
if(await p.evaluate(()=>LofiRiver.opening.locked))await p.locator('#bendGuide button').evaluate(e=>e.click())
const state=()=>p.evaluate(()=>{let j=__jogo,h=j.S?.hero;return [j.modo,j.S?.zona,h?.x,h?.z,h?.y,document.body.innerText.slice(0,125)]})
await p.evaluate(()=>{
 const j=__jogo,R=LofiRiver;
 j.setNivel(1);
 let last='',since=0,stuck=0,px=0,pz=0,k=-1,round=-1;
 window.trace=[];
 j.bot=S=>{
  const h=S.hero,i=R.story.step,a=R.story.target(h),cmd=Sim.none(),x=h.x,z=h.z;
  if(!a||j.trocando||i===19)return cmd;
  if(k!==i){k=i;round=-1}
  const key=i+' '+a.label;
  if(key!==last){trace.push(key);last=key}
  if(R.raft.active){
   cmd.mz=-1;
   const n=R.raft.distance/R.raft.length;
   cmd.mx=n<.2?0:n<.39?1:n<.55?-1:n<.73?1:0;
   return cmd
  }
  const enc=R.combat.current;
  if(enc){
   let f=enc.list.find(f=>!f.n&&!f.gone)
   if(f){
    let dx=f.x-x,dz=f.z-z,d=Math.hypot(dx,dz)||1
    cmd.aim=Math.atan2(dx,dz);cmd.mx=d>1.6?dx/d:0;cmd.mz=d>1.6?dz/d:0;
    cmd.atk=true;cmd.hold=true;return cmd
   }
  }
  if(a.near){
   if(R.actors.can(i)&&(!R.actors.tasks[i]||round!==R.actors.round)){
    if(performance.now()>since){j.interage();since=performance.now()+510;if(R.actors.tasks[i]&&!R.campaign.down)round=R.actors.round}
   }
   return cmd
  }
  let dx=a.x-x,dz=a.z-z;
  if(i===5&&x<100&&x<4&&z<48){dx=5-x;dz=48-z}
  if(i===6&&x>R.X-3&&z> -16.4){const next=R.goal()?.alvo;if(next){dx=next.x-x;dz=next.z-z}}
  if(i===9&&x>R.X){dx=R.X+25-x;dz=-16-z}
  if(i===12&&z<16&&x>R.X-12){dx=R.X-13-x;dz=16.4-z}
  if(i===15&&!a.board&&x>R.X+26&&x<R.X+29&&z>35){dx=R.X+29.5-x;dz=34-z}
  if(i===18&&x>R.X&&z>34&&x<R.X+34){dx=R.X+35-x;dz=35-z}

  if(Math.hypot(px-x,pz-z)<.003)stuck++;else if(stuck<12||stuck>40)stuck=0;
  px=x;pz=z;
  if(stuck>12){let n=Math.floor(S.t/2)%2?1:-1;[dx,dz]=[dz*n,-dx*n];if(stuck>42)stuck=0}
 
  const m=Math.hypot(dx,dz)||1;cmd.mx=dx/m;cmd.mz=dz/m;cmd.ang=Math.atan2(dx,dz);
  return cmd
 }
})
let previous=''
for(let t=0;t<310;t++){
 await wait(720)
 
 if(t%18===0)await p.screenshot({path:'verify-'+await p.evaluate(()=>LofiRiver.story.step)+'-'+t%9+'.png'})
 let r=await p.evaluate(()=>{const j=__jogo,R=LofiRiver,h=j.S.hero;return [R.story.step,Math.round(h.x*10)/10,Math.round(h.z*10)/10,Math.round(h.hp),j.ficha.ouro,trace.at(-1),h.st,LofiRiver.combat.current?.list.map(f=>f.hp).join("/"),j.ui.aberta(),document.querySelector('button.knockHud')?.innerText]})
 console.log(r.join(' | '))
 if(previous!==r[0]){previous=r[0];await p.screenshot({path:'machine-'+r[0]+'.png'})}
 if(r[0]===19){await wait(3600);await p.screenshot({path:'machine-final.png'});
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('#carrega',{state:'detached',timeout:140000});
 await p.getByText(/^Continue/i).first().click({force:true,timeout:45000});await p.waitForFunction(()=>__jogo.modo==='jogo'&&__jogo.ficha?.threeKnocks&&!__jogo.trocando,null,{timeout:90000});await wait(1000);
 console.log('reload',await p.evaluate(()=>[LofiRiver.story.step,__jogo.ficha?.ouro,__jogo.ficha?.threeKnocks,LofiRiver.campaign.clean]));
 const result=await p.evaluate(()=>[LofiRiver.story.step,__jogo.ficha.ouro,__jogo.ficha.threeKnocks.catchMask])
 require('node:assert/strict').deepEqual(result,[19,r[4],31])
 require('node:assert/strict').ok(await p.evaluate(()=>[2,5,7,13,17].every(i=>LofiRiver.combat.done(i))))
 if(errs)throw Error('Unexpected browser errors: '+errs)
 break}
 if(t===309)throw Error('Journey incomplete')
}
}finally{await b.close()}})()