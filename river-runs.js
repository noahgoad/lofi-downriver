/* Persistent river work. Times are Unix seconds; daily and weekly boundaries use UTC. */
(()=>{
 const R=LofiRiver, game=()=>globalThis.__jogo, now=()=>Math.floor(Date.now()/1000)
 const zones=['Himalayan Pass','Pine Woods','Mirror Lake','The Bottle Line','Low Tide']
 const stages=[2,5,7,13,17], unlock=[4,7,9,15,18]
 const nodes=[
  [-36,-33.7,0,'ore'],[-28.68,-21.9,0,'trash'],
  [2,-10,1,'wood'],[10.9,-14.5,1,'trash'],
  [23.7,-20.6,2,'fish'],[25,-22,2,'trash'],
  [-19.8,7.1,3,'ore'],[-14.97,10.6,3,'trash'],
  [30.62,33.2,4,'fish'],[34.53,36.64,4,'trash'],[12,-17.32,1,'rescue']]
 const inputs={4:'gear',12:'steel',13:'fibre',14:'core'}
 const goods={
  tea:['Warm Tea',49,20,'Halve cold damage for 10 min'],
  ration:['Trail Ration',56,20,'Run 15% faster for 10 min'],
  patch:['Repair Kit',62,25,'Repair three raft trips'],
  bait:['Fishing Bait',56,5,'Fish at the lake or port'],
  net:['Collection Net',21,30,'Wider catch on one trip'],
  gloves:['Reinforced Gloves',8,35,'Double three ore or wood harvests'],
  oil:['Lantern Oil',3,15,'Search dark caches for 10 min'],
  scrap:['Scrap',55,0,'Sell for 4 Gold',4],wood:['Willow',54,0,'Sell for 5 Gold',5],
  ore:['Ore',55,0,'Sell for 6 Gold',6],fish:['River Fish',56,0,'Sell for 9 Gold',9],
  steel:['Refined Steel',66],fibre:['Willow Fibre',58],core:['Drive Core',69],gear:['Upgrade Gear',47]
 }
 const recipes={
  steel:['Refined Steel',66,10,{ore:2,scrap:2}],fibre:['Willow Fibre',58,8,{wood:2}],
  gear:['Upgrade Gear',47,20,{steel:1,core:1}],patch:['Repair Kit',62,0,{wood:1,scrap:2}],
  net:['Collection Net',21,0,{fibre:1,scrap:1}],
  blade:['Chisel',6,55,{gear:1,steel:1},'Machine damage +10%'],
  coat:['Coat lining',15,45,{fibre:1,core:1},'Damage taken −6%'],
  hull:['Raft hull',14,40,{wood:2,gear:1},'Extra trip per repair']
 }
 const locations={trash:'Near cleared machines',gather:'Pass or Pine Woods',fish:'Mirror Lake or Low Tide · 1 bait',kill:'River patrols',ride:'The Bottle Line',boss:'Any region',craft:'Workshop',rescue:'Pine Woods'}
 const jobs=[['trash','Collect litter',2],['gather','Harvest wood or ore',2],['fish','Catch fish',1],['kill','Disable machines',2],['ride','Finish a raft trip',1],['boss','Disable a drive unit',1],['craft','Craft a supply',1],['rescue','Free a trapped yak',1]]
 let f,d,s,save,markers=[],lake=[],trip=null,world=null,next=0,busy=false,version=0
 const week=t=>Math.floor((t+259200)/604800)
 const count=k=>s.bag[k]||0,add=(k,n=1)=>s.bag[k]=count(k)+n
 const active=k=>s?.until[k]>now(),rank=k=>s?.ranks[k]||0
 function reset(){
  const day=Math.floor(now()/86400),w=week(now())
  if(s.day!==day){s.day=day;s.progress={};s.claims={}}
  if(s.week!==w){s.week=w;s.help=0;s.weekly=false}
 }
 function bind(profile,data,old,commit){
  f=profile;d=data;save=commit;trip=null;world=null;next=0;busy=false;version++
  s=d.runs=old?.runs||{bag:{},until:{},ranks:{},ready:{},water:zones.map(()=>[18,now()]),trips:3}
  reset()
 }
 function pollution(i){
  if(!s||d.step<unlock[i])return 0
  const [v,t]=s.water[i]
  return Math.min(100,v+Math.max(0,Math.floor((now()-t)/180)))
 }
 function earn(k,i,g,xp,clean=0){
  reset();s.progress[k]=(s.progress[k]||0)+1
  if(clean){s.water[i]=[Math.max(0,pollution(i)-clean),now()];s.help++;next=0}
  f.ouro+=g;game().S.ganha(xp);save(true)
  return '+'+g+' Gold · +'+xp+' XP'
 }
 const left=k=>Math.max(0,(s.ready[k]||0)-now())
 function take(n){
  const [,,i,k]=nodes[n],id='node'+n
  if(left(id)||d.step<unlock[i])return 'Not ready'
  if(k==='fish'&&!count('bait'))return 'Buy Fishing Bait at the Market.'
  if(k==='rescue'){
   s.ready[id]=now()+600
   R.foley?.('rope')
   return 'Yak freed · '+earn('rescue',i,14,18,10)
  }
  const raw=k==='wood'||k==='ore'
  if(k==='fish')add('bait',-1)
  let amount=raw?2:1
  if(raw&&s.grips){s.grips--;amount*=2}
  if(active('oil')&&raw){amount++;add('scrap')}
  const item=k==='trash'?'scrap':k
  add(item,amount);s.ready[id]=now()+(raw?300:k==='fish'?90:60)
  R.foley?.(k==='fish'?'splash':'wood')
  return goods[item][0]+' ×'+amount+' · '+earn(raw?'gather':k,i,k==='trash'?7:4,8,k==='trash'?12:0)
 }
 function near(h){
  if(!s)return
  const n=nodes.findIndex(([x,z,i],n)=>d.step>=unlock[i]&&!left('node'+n)&&Math.hypot(h.x-R.X-x,h.z-z)<2)
  if(n<0)return
  const [,,i,k]=nodes[n]
  return {near:true,label:({rescue:'Free the yak',fish:'Fish · 1 bait',wood:'Gather willow',ore:'Mine ore',trash:'Collect litter'})[k]+' · '+pollution(i)+'% pollution',doIt:()=>take(n)}
 }
 function install(group,box,ball,root){
  markers=nodes.map(([x,z,,k])=>{
   const g=group(root,x,R.level(x,z),z);g.visible=false
   if(k==='rescue')return null
   if(k==='trash'){
    box(g,0x216886,0,.24,0,.31,.62,.3).rotation.z=.45
    box(g,0xfbdfb6,0,.24,0,.33,.22,.32).rotation.z=.45
    box(g,0xe76235,-.17,.57,0,.17,.15,.16)
   }else if(k==='fish'){
    ball(g,0xf29539,0,.38,0,.36,.19,.14);box(g,0xfbd24e,-.36,.39,0,.19,.31,.09).rotation.z=.78
   }else for(let n=-1;n<=1;n++){
    if(k==='wood')box(g,0xa67340,n*.17,.34,0,.13,.86,.14).rotation.z=.46+n*.18
    else box(g,0x6ecbe6,n*.24,.19,0,.28,n?.45:.72,.3).rotation.z=-n*.4
   }
   ball(g,0xffdc72,0,1,0,.11,.13,.11);return g
  })
  lake=zones.map((_,i)=>{
   const [x,z]=[[-26,-18],[-6,-8],[29,-27],[-10,13],[31,39]][i]
   const g=group(root,x,R.level(x,z)+.05,z)
   for(let j=0;j<5;j++)ball(g,j%2?0x546246:0x58623c,Math.cos(j*3)*.9,.01,Math.sin(j*2)*.8,.65,.03,.48)
   g.visible=false;return g
  })
 }
 function draw(h,t){
  if(!s)return
  markers.forEach((g,n)=>{
   if(!g)return
   const [x,z,i]=nodes[n]
   g.visible=d.step>=unlock[i]&&!left('node'+n)&&Math.hypot(h.x-R.X-x,h.z-z)<22
   if(g.visible)g.children.at(-1).position.y=1+.11*Math.sin(t*4)
  })
  lake.forEach((g,i)=>{const p=pollution(i);g.visible=p>40&&Math.abs(h.x-R.X)<75;if(g.visible)g.scale.setScalar(p/70)})
  if(d.step>=4&&performance.now()>next&&!busy&&typeof window!=='undefined')sync()
 }
 function localZone(h){
  if(!s||!h||Math.abs(h.x-R.X)>80)return -1
  return stages.findIndex(id=>{const [,,,x,z]=R.combat.sites[id];return Math.hypot(h.x-R.X-x,h.z-z)<12})
 }
 const eventId=()=>Math.floor(now()/3600)
 const eventOpen=()=>world?.hour===eventId()&&world.hp>0&&now()%3600<900&&s.event!==eventId()
 function encounter(h){
  if(!s||d.step!==19||Math.abs(h.x-R.X)>90)return
  for(const [i,id] of stages.entries()){
   const [,,,x,z]=R.combat.sites[id]
   if(Math.hypot(h.x-R.X-x,h.z-z)>8.65)continue
   const event=i===4&&eventOpen()
   const boss=event||!left('boss'+i)||pollution(i)>80
   if(boss||(!left('patrol'+i)&&(!left('slot'+(i*3+1))||!left('slot'+(i*3+2)))))return {i,id,boss,event,p:pollution(i)}
  }
 }
 function drop(run,n){
  const i=run.i,boss=!n
  if(n)s.ready['slot'+(i*3+n)]=now()+180
  if(boss&&run.event&&!(s.damage>0)){s.event=eventId();save(true);return}
  if(boss){s.ready['boss'+i]=now()+1800;add('core',run.event?3:1)}
  else {add('scrap');if(n===2)add('ore')}
  const gold=boss?run.event?110:35:6
  if(run.event&&boss)s.event=eventId()
  const msg=earn(boss?'boss':'kill',i,gold,boss?60:12,boss?32:4)
  R.story.note((boss?'Drive Core ×'+(run.event?3:1):'Scrap')+' · '+msg,1600)
 }
 function finish(run){s.ready['patrol'+run.i]=now()+180;save(true)}
 function launch(){
  if(!s||d.step!==19)return
  const net=count('net')>0
  if(net)add('net',-1)
  const worn=s.trips<=0
  if(!worn)s.trips--
  trip={mask:0,net,worn};save(true)
 }
 function landed(){
  if(!trip)return
  const n=trip.mask.toString(2).split('1').length-1
  add('scrap',n);trip=null
  R.story.note('Landing · '+n+' scrap · '+earn('ride',3,8+5*n,15+3*n,n*3))
 }
 function daily(){
  reset()
  const list=d.step<9?[0,1,6]:d.step<19?[0,1,2]:[s.day%2,2+s.day%2,[4,5,7][s.day%3]]
  return list.map(i=>jobs[i])
 }
 function price(k){return goods[k][2]-(k===Object.keys(goods)[s.day%7]?Math.floor(goods[k][2]/4):0)}
 function act(op,k){
  reset()
  if(op==='job'){
   const job=daily().find(j=>j[0]===k)
   if(!job||s.claims[k]||!(s.progress[k]>=job[2]))return 'Finish the task first'
   s.claims[k]=true;f.ouro+=30;game().S.ganha(25)
  }else if(op==='week'){
   if(s.weekly||s.help<3||!(Math.max(world?.clean||0,s.help)>=30))return 'Cleanup still in progress'
   s.weekly=true;f.ouro+=100;add('core')
  }else if(op==='craft'){
   if(!Object.hasOwn(recipes,k))return
   const [,,cost,need,perk]=recipes[k],r=rank(k)
   if(perk&&r>=5)return 'Fully upgraded'
   const total=cost*(r+1)
   if(f.ouro<total||Object.entries(need).some(([a,b])=>count(a)<b))return 'Missing materials or Gold'
   f.ouro-=total;for(const [a,b] of Object.entries(need))add(a,-b)
   if(perk)s.ranks[k]=r+1;else add(k)
   s.progress.craft=(s.progress.craft||0)+1
  }else{
   if(!Object.hasOwn(goods,k))return
   const [,,cost,,sale]=goods[k]
   if(op==='supply'&&cost){
    const p=price(k)
    if(f.ouro<p||count(k)>=99)return 'Check your Gold or supply limit'
    f.ouro-=p;add(k)
   }else if(op==='sellMat'&&sale&&count(k)){add(k,-1);f.ouro+=sale}
   else if(op==='useKit'&&count(k)&&['tea','ration','oil','gloves','patch'].includes(k)){
    if(k==='patch'&&s.trips>=3+rank('hull'))return 'Raft already repaired'
    add(k,-1)
    if(k==='patch')s.trips=3+rank('hull')
    else if(k==='gloves')s.grips=(s.grips||0)+3
    else s.until[k]=Math.max(s.until[k]||0,now())+600
   }else return 'Unavailable'
  }
  save(true);return op==='job'?'+30 Gold · +25 XP':op==='week'?'+100 Gold · Drive Core':(goods[k]?.[0]||recipes[k]?.[0])+' · '+({craft:'Crafted',sellMat:'Sold',useKit:'Used',supply:'Bought'})[op]
 }
 function panel(tab,row,btn,gold){
  if(!s)return ''
  reset()
  const item=(i,label,detail,action)=>row(i,label,detail,action)
  if(tab==='Supplies')return Object.entries(goods).filter(([,g])=>g[2]).map(([k,[label,i,c,txt]])=>{
   const p=price(k),use=!['bait','net'].includes(k)
   const stat=k==='patch'?s.trips+' trips':k==='gloves'?(s.grips||0)+' uses':active(k)?Math.ceil((s.until[k]-now())/60)+' min left':''
   return item(i,label+' ×'+count(k),[txt,stat,p<c?'Today −'+(c-p)+' G':''].filter(Boolean).join(' · '),
    (use&&count(k)?btn('Use','useKit',k):'')+gold(p)+btn('Buy','supply',k,p>f.ouro||count(k)>=99,true))
  }).join('')
  if(tab==='Sell')return Object.entries(goods).filter(([k,g])=>g[4]&&count(k)).map(([k,[label,i,,,sale]])=>item(i,label+' ×'+count(k),'Crafting material',gold(sale)+btn('Sell','sellMat',k,false,true))).join('')
  if(tab==='Workshop')return Object.entries(recipes).map(([k,[name,i,c,need,perk]])=>{
   const r=rank(k),cost=c*(1+r),req=Object.entries(need)
   const detail=req.map(([a,n])=>goods[a][0]+' '+count(a)+'/'+n).join(' · ')
   return item(i,name+(perk?' '+r+'/5':' ×'+count(k)),(perk?perk+' · ':'')+detail,(cost&&r<5?gold(cost):'')+btn(r>=5?'Max':perk?'Upgrade':'Craft','craft',k,r>=5||cost>f.ouro||req.some(([a,n])=>count(a)<n),true))
  }).join('')
  if(tab!=='Jobs')return ''
  return '<h4>Daily work · 30 Gold + 25 XP each</h4>'+daily().map(([k,label,n])=>{
   const v=s.progress[k]||0
   return item(3,label,Math.min(n,v)+' / '+n+' · '+locations[k],btn(s.claims[k]?'Paid':'Claim','job',k,!!s.claims[k]||v<n,true))
  }).join('')+item(58,'Weekly cleanup','You '+s.help+' · River '+Math.max(s.help,world?.clean||0)+'/30 · Contribute 3',btn(s.weekly?'Paid':'Claim','week','',s.weekly||s.help<3||Math.max(s.help,world?.clean||0)<30,true))+
  '<h4>River conditions</h4>'+zones.map((z,i)=>item(32,z,d.step<unlock[i]?'Follow the story':pollution(i)+'% pollution · '+(d.step<19?'Gather supplies':i===4&&eventOpen()?'Harbour raid · '+world.hp+' HP':left('boss'+i)&&pollution(i)<=80?'Boss in '+Math.ceil(left('boss'+i)/60)+' min':'Boss active'),btn('Track','track',String(i),d.step!==19))).join('')+
  '<small>After the story · Low Tide raid every hour at :00–:15. Patrols return in 3 min. Daily reset at 00:00 UTC.</small>'
 }
 function target(h){
  if(!s||d.step!==19||R.raft?.active)return
  const i=s.track??4
  const [,,,x,z]=R.combat.sites[stages[i]]
  const a={name:zones[i],label:'River patrol · '+pollution(i)+'% pollution',x:R.X+x,z}
  const here=localZone(h)
  if(here>=0&&here!==i&&R.combat.engaged)a.name=zones[here]
  if(Math.abs(h.x)<90){
   const [u,v]=[[1,-16],[69,42],[69,42],[-67,43],[-67,43]][i]
   a.x=u;a.z=v
  }else if(i===4&&h.x-R.X<0&&h.z>0)return R.raft.prompt(h)
  else if(Math.hypot(h.x-a.x,h.z-a.z)<6&&!R.combat.engaged){
   const n=nodes.findIndex((o,n)=>o[2]===i&&!left('node'+n))
   if(n>=0){a.x=R.X+nodes[n][0];a.z=nodes[n][1];a.label='Gather · '+pollution(i)+'% pollution'}
   else{a.x=null;a.label='Patrol returns in '+Math.ceil(left('patrol'+i)/60)+' min'}
  }
  return a
 }
 
 async function sync(){
  const id=version,hour=eventId(),w=week(now())
  reset();busy=true;next=performance.now()+(R.combat.current?.run?.event?900:12000)
  if(!s.uid)s.uid=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
  if(s.hour!==hour){s.hour=hour;s.damage=0}
  try{
   const res=await fetch('/river-work',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:s.uid,hour,week:w,damage:s.damage||0,help:s.help}),signal:AbortSignal.timeout(4000)})
   if(!res.ok)throw Error()
   const result=await res.json()
   if(id!==version||hour!==eventId()||w!==week(now()))return
   world=result
  }catch{if(version===id)world=null}finally{if(version===id)busy=false}
 }
 R.runs={bind,near,install,draw,launch,landed,encounter,drop,finish,rank,active,pollution,panel,target,
  act(op,k){if(op==='track'&&s&&zones[k]&&d.step===19){s.track=Number(k);save(true);return 'Tracking '+zones[k]}return act(op,k)},
  get trapped(){return !!s&&d.step>=7&&!left('node10')},
  waiting:slot=>slot%3!==0&&left('slot'+slot)>0,live:()=>world?.hour===eventId()&&now()%3600<900,get trip(){return trip},get hp(){return world?.hp},get state(){return s},
  strike(n){s.damage=(s.damage||0)+Math.round(n);next=0},
  get net(){return trip?.net},get speed(){return active('ration')?1.15:1},
  available(kind){return inputs[kind]&&s?count(inputs[kind]):0},
  withdraw(kind){if(inputs[kind]&&count(inputs[kind])){add(inputs[kind],-1);save(true)}},
  consume(kind){
   const key=inputs[kind]
   if(!s||!key)return false
   add(key);save(true);return true
  }}
})()
