// Lofi • personal story progress. Simulation never infers completion from a zone.
(()=>{
 const R=globalThis.LofiRiver,X=R.X;
 const regions=['Himalayan Pass','Yeti Village','Pine Woods','Mirror Lake','The Bottle Line','Low Tide','Yeti Village'];
 // Chapter, local X/Z, reach, action, response.
 const steps=[
 [0,-36.02,-33.7,2.1,'Lift the lantern','Still warm. Someone was here.'],
 [0,-35,-34,2.15,'Read the notice','Missing since the thaw · Pass mechanic'],
 [0,-30.2,-21.6,2.6,'Lock the raised blade','The blade is locked. The mechanic can get out.'],
 [0,-28.68,-21.9,2.55,'Open the safety cage','Mechanic  •  “My sister is waiting at the village square.”'],
 [1,0,43,4.55,'Meet the family at the Sui fountain','“We trade on Sui. The docks have timber. The hills have tools. Neither side will go first.”'],
 [2,2,-10,2.35,'Cut the orange tie','A snare. The yak is still pulling.'],
 [2,12,-17.72,2.45,'Untangle the snare','The hoofprints lead towards the lake.'],
 [3,23.7,-20.6,2.5,'Lift the torn net','A ferry rope is caught in the net.'],
 [3,25,-22,2.8,'Pull in the floats','The ferry crew left their mark on each float.'],
 [4,-19.8,7.1,2.8,'Unroll the litter net','Ferry hand  •  “Help me clear the landing. Then we can sail.”'],
 [4,-14.97,10.6,2.35,'Clear the west mooring · 1/2','One more bundle by the pier.'],
 [4,-11.02,13.1,2.35,'Clear the east mooring · 2/2','Take the catch to the sorting belt.'],
 [4,-15,18,2.8,'Start the winch','The belt is feeding the river.'],
 [4,-13.6,16.7,2.4,'Reverse the belt','The load is moving back into the shed.'],
 [4,-17.8,21.25,2.6,'Lock the discharge gate','Ferry hand  •  “Climb aboard. The harbour crew is waiting.”'],
 [5,30.62,33.2,2.45,'Tie the west line','One end secure.'],
 [5,34.53,36.64,2.55,'Tie the east line','Both ends secure.'],
 [5,33,40.16,3.65,'Release the boat winch','Captain  •  “Tell the hills I’ll take the first load up myself.”'],
 [6,0,43,4.55,'Gather the crews at Yeti Square','“You brought the timber. We brought the tools.”']
 ];
 let data,save,button,feedback,until=0,last='',nextPress=0;
 const G=()=>globalThis.__jogo;
 function bind(profile,restore,commit){
  R.raft?.reset();const src=restore||profile.threeKnocks;
  const step=Number.isInteger(src?.step)&&src.step>=0&&src.step<=steps.length?src.step:0;
  data=profile.threeKnocks={step,version:1,east:step===16&&!!src?.east,eastFirst:!!(src?.eastFirst||src?.east)};save=commit;globalThis.RiverLoadout?.bind(data,src);R.combat?.bind(data,src,commit);R.runs?.bind(profile,data,src,commit);R.campaign?.bind(profile,data,src,commit);R.opening?.bind(data,src,commit);until=0;nextPress=0;last='';
  if(src&&!src.trailXP&&data.experience&&G()?.ficha===profile&&G()?.S?.ganha){
   G().S.ganha(15*data.experience);save(true);
  }
  if(button)button.hidden=true;
  if(feedback)feedback.hidden=true;
 }
 function target(h){
  if(!data||!h)return;
  const river=Math.abs(h.x-X)<90,village=Math.abs(h.x)<91&&h.z>=-35&&h.z<=125;
  if(!river&&!village)return;
  const i=data.step,step=steps[i];
  if(!step&&R.raft?.active)return R.raft.prompt(h);
  if(!step&&river&&R.raft?.prompt?.(h)?.near)return R.raft.prompt(h);
  if(!step&&R.runs&&(data.catchMask===31||R.runs.state?.track!=null||R.combat?.engaged))return R.runs.target(h);
  if(!step&&R.raft?.prompt&&data.catchMask!==31){
   if(village)return {name:'River cleanup',label:'Optional · Return to the raft landing.',x:-67,z:43};
   if(h.x-X<0&&h.z>0)return R.raft.prompt(h);
  }
  if(!step)return {name:'Lofi',label:'The crews are together in Yeti Village.'};
  let action=i;
  if(i===15&&river&&Math.hypot(h.x-X-34.53,h.z-36.64)<2.55)action=16;
  if(i===16&&data.east)action=15;
  let [zone,x,z,r,label]=steps[action];
  const name=regions[zone],lx=h.x-X;
  const gate=(x,z,label)=>({x,z,name,label});
  if(!river){
   if(zone===0)return gate(1,-16,'Go north to the glacier.');
   if(zone===2||zone===3)return gate(69,42,'Take the east path to Pine Woods.');
   if(zone===4||zone===5)return gate(-67,43,'Leave from the raft landing.');
  }else{
   if(i===14&&Math.hypot(lx+17.8,h.z-21.25)>2.6&&h.z<21.35)
    return gate(X-13.4,22,'Go around the east wall of the mill.');
   if(i===15&&lx< -15.5&&h.z>19)return gate(X-13,22,'Follow the quay back to the raft.');
   if(zone===1)return gate(X-33,0,'Take the steps down to Yeti Village.');
   if(zone===6)return gate(X+35,30,'Return through the harbour gate.');
   if(zone===4&&h.z<2&&lx>0)return gate(X+25,-16,'Take the shortcut to the village dock.');
   if(zone===2&&lx< -24&&h.z<1)return gate(X-33,0,'Go through Yeti Village.');
   if(zone===2&&lx< -3)return gate(X-1.6,-7,'Cross the timber bridge.');
   if(R.raft?.active)return R.raft.prompt(h);
   if(zone===5&&i===15&&!(lx>25&&h.z>26)){
    if(R.raft&&lx< -6&&h.z<26)return R.raft.prompt(h);
    const n=R.downstream(lx,h.z),[a,b]=R.channel[n];
    return gate(X+a,b,n<2?'Leave from the timber pier.':n<10?'Follow the striped buoys.':'Land at the west pier.');
   }
   x+=X;
  }
  return {name,x,z,r,label,action,near:Math.hypot(x-h.x,z-h.z)<=r};
 }
 function ready(){
  const j=G();return j&&j.modo==='jogo'&&j.S?.state==='play'&&!j.trocando&&!j.ui?.aberta?.()&&j.S.hero.st!=='dead';
 }
 function mount(){
  if(button)return;
  const style=document.createElement('style');
  style.textContent=`
  .knockHud{position:fixed;z-index:35;left:50%;transform:translateX(-50%);max-width:79vw;text-align:center;font:bold clamp(13px,1.55vw,17px)/1.3 Georgia,serif;color:#ffedc5;border:1px solid #cea76b;border-radius:9px;padding:9px 16px;background:linear-gradient(#483324f5,#231e1bf5);box-shadow:0 3px 0 #22191490,0 4px 18px #13243a55}
  .riverAction #dica,.riverAction #pede{display:none!important}.knockHud[hidden]{display:none!important}button.knockHud{bottom:24%;cursor:pointer;touch-action:manipulation}
  .knockHud kbd{background:#f7d99f;color:#362618;padding:3px 7px;border-radius:4px;margin-right:9px}
  aside.knockHud{top:21%;pointer-events:none;color:#fff5dd;font-weight:normal}
  `;
  document.head.append(style);
  button=document.createElement('button');feedback=document.createElement('aside');
  feedback.setAttribute('role','status');
  R.hud?.watchDialogue(feedback);button.className=feedback.className='knockHud';
  button.hidden=feedback.hidden=true;
  for(const key of ['pointerdown','mousedown','touchstart'])button.addEventListener(key,e=>e.stopPropagation());
  button.onclick=e=>{e.stopPropagation();use();button.blur()};
  document.body.append(button,feedback);
 }
 function interaction(h){
  const a=target(h);
  if(R.raft?.active)return a;
  const other=R.campaign?.extra(h)||R.market?.near(h)||R.runs?.near(h);
  return other?.rescue?other:a?.near?a:other||R.actors?.chat(h)||R.village?.near(h)||a;
 }
 function use(shared=false){
  const j=G();if(!ready())return false;
  if(!shared&&R.opening?.interact())return true;
  const a=shared?target(j.S.hero):interaction(j.S.hero);if(a?.board&&shared)return false;if(!a?.near&&!shared)return false;
  if(performance.now()<nextPress)return true;
  if(R.campaign?.down)return true;
  if(R.combat?.engaged&&!a.rescue){note('Disable the drive unit first.',850);return true}
  if(a.doIt){if(a.market&&button)button.hidden=true;const msg=a.doIt();if(msg)note(msg);nextPress=performance.now()+400;return true}
  if(a.chat){
   mount();feedback.textContent=a.line;feedback.hidden=false;until=performance.now()+3600;nextPress=performance.now()+420;return true;
  }
  if(a.board){
   if(R.raft.start(j.S.hero)){button.hidden=true;feedback.textContent='Follow the striped buoys.  '+R.oars();until=performance.now()+3500;feedback.hidden=false;}
   return true;
  }
  if(R.combat&&!R.combat.done(data.step)){if(!shared)note('Disable the drive unit first.',850);return true}
  if(!shared&&R.actors&&!R.actors.can(data.step)){
   mount();feedback.textContent=R.actors.tasks[data.step][1]+' • '+R.useKey()+' in the green zone';until=performance.now()+1100;return true;
  }
  const result=!shared&&R.campaign?.strike(data.step);
  if(result){note(result,780);return true}
  const i=data.step++;
  R.foley?.([2,13,14,17].includes(i)?'valve':[5,6,7,8,15,16].includes(i)?'rope':'wood');
  const reward=(R.campaign?.complete(i)||'')+(globalThis.RiverLoadout?.reward(j)||'');
  if(i===15)data.eastFirst=data.east=shared===16||a.action===16;
  else data.east=false;
  nextPress=performance.now()+(i===1?2050:450);
  if(!shared)R.party?.share(a.action);
  if(i===18){j.S.hero.hp=j.S.hero.max;j.S.perto=null;}
  if(i===1)R.opening?.notice?.();
  
  mount();button.hidden=true;feedback.textContent=(shared?"Party · ":"")+steps[i][5]+reward;feedback.hidden=false;until=performance.now()+3400;
  R.syncProps?.(data.step,data.east);
  if(!save(true)&&!j.ficha.teste)feedback.textContent+='  •  Progress not saved';
  return true;
 }
 function note(msg,duration=2800){mount();feedback.textContent=msg;feedback.hidden=false;until=performance.now()+duration}
 function update(){
  R.hud.update(G());
  R.trailTick?.(G());
  if(!data)return;
  R.syncProps?.(data.step,data.east);
  R.opening?.update(G(),ready());
  R.campaign?.draw(G()?.S?.hero,ready());
  const a=ready()&&interaction(G().S.hero);
  if(data.step===15&&a?.action===15&&R.party?.assist?.(16,{x:X+34.53,z:36.64,r:2.55},G().S.hero)&&!R.party?.assist?.(15,a,G().S.hero)&&performance.now()>=nextPress){use(16);return}
  if((!R.combat||R.combat.done(data.step))&&a&&!a.doIt&&!R.campaign?.down&&R.party?.assist(a.action,a,G().S.hero)&&performance.now()>=nextPress){use(true);return}
  if(!a&&!button)return;
  mount();
  feedback.hidden=!a||performance.now()>until||!!R.campaign?.ending;
  button.hidden=!!(R.combat?.engaged&&!a?.rescue)||!a?.near||performance.now()<nextPress;
  const busy=!!(a&&(a.near||R.raft?.active||R.campaign?.ending));
  document.body.classList.toggle('riverAction',busy);
  if(busy)G().S.perto=null;
  if(a?.near&&(a.label!==last||button.querySelector('kbd')?.textContent!==R.useKey())){
   last=a.label;const key=document.createElement('kbd');key.textContent=R.useKey();button.replaceChildren(key,document.createTextNode(a.chat||a.doIt?last:R.actors?.tasks[data.step]?.[0]||last));
  }
  if(a?.near&&!a.chat&&!a.doIt)R.actors?.gauge(button,data.step);
 }
 const oldGoal=R.goal;
 R.goal=()=>{
  if(!data)return oldGoal();
  const j=G(),fight=R.combat?.current,boss=fight?.list[0],a=j?.modo==='jogo'&&target(j.S?.hero);
  if(a&&fight?.run&&!fight.run.boss)return {id:'m',river:true,nome:a.name,txt:'Clear the patrol.',alvo:null,linhas:[],i:'alvo'};
  if(a&&boss&&!boss.gone)return {id:'m',river:true,nome:a.name,txt:'Disable the '+fight.s[0].toLowerCase()+'.',alvo:null,linhas:[],i:'alvo'};
  if(!a)return null;
  // The snare is above a cliff. Lead players to the wooden stair first.
  if(data.step===6&&j.S.hero.x>X-3&&j.S.hero.z> -16.4){
   const h=j.S.hero,approach=Math.abs(h.x-X-6)>.94&&h.z> -11.5
   return {id:'m',river:true,nome:a.name,txt:'Take the timber stairs to the snare.',alvo:{x:X+6,z:approach?-9:-17.5},linhas:[],i:'alvo'}
  }
  return {id:'m',river:true,nome:a.name,txt:a.label,alvo:a.near||a.x==null?null:{x:a.x,z:a.z},linhas:[],i:'alvo'};
 };
 R.story={journal:()=>steps.map(([zone,,,,label],i)=>({region:regions[zone],label:data?.eastFirst&&(i===15||i===16)?steps[31-i][4]:label})),note,bind,use:()=>use(),update,get step(){return data?.step??0},target};
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&button)button.hidden=feedback.hidden=true});
})();

