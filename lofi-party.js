// Opt-in co-op. Share only anonymous progress and poses.
(()=>{
 const R=LofiRiver,j=()=>globalThis.__jogo,store='river.party.v1';
 let ringSeen=0;
 let endpoint='/river',profiles={},units=[],received=0,unitStage=-1;
 async function post(payload){
  const options={method:'POST',body:JSON.stringify(payload),signal:AbortSignal.timeout(2700)};
  let response=await fetch(endpoint,options);
  if([404,501].includes(response.status)&&['localhost','127.0.0.1'].includes(location.hostname)){
   endpoint='http://127.0.0.1:8194/river';response=await fetch(endpoint,options);
  }
  return response.json();
 }
 const kinds=['ram','saw','suction','press','cable'];
 function snapshot(){
  return R.combat?.current?.list.filter(f=>!f.gone).map(f=>[f.n,f.x-R.X,f.z,f.ang,['track','warn','release'].indexOf(f.action),f.wait,kinds.indexOf(f.shape||f.kind),(f.aim?.x??f.x)-R.X,f.aim?.z??f.z,f.range||1,f.width||1,f.count,f.dur||1].map(v=>Math.round(v*1000)/1000));
 }
 let room=null,others=[],events=[],queue=[],pending=false,last=0,epoch=0,latest='';
 let wounds={},sent={},hits={},fallen=[],saved=false;
 const shared=[2,3,5,6,7,8,10,11,12,13,14,15,16,17];
 const panel=document.createElement('section');
 panel.id='riverParty';panel.hidden=true;
 panel.innerHTML=`<style>
 #riverParty{position:fixed;left:50%;transform:translateX(-50%);text-align:center;top:2%;z-index:31;color:#fae3bb;font:600 14px Georgia,serif;max-width:240px}
 #riverParty button,#riverParty input,#riverParty article{border-radius:7px;border:1px solid #c29d65;background:#251e1adf;color:inherit;font:inherit;padding:6px 10px}
 #riverParty button{cursor:pointer}#riverParty button:hover{background:#634b34}
 #riverParty input{width:95px;text-transform:uppercase;background:#fff0d4;color:#372522}
 #riverParty article{margin-top:4px}#riverParty strong,#riverParty output{display:block;margin:5px 0 9px}
 </style><button id="partyToggle">Party</button><article hidden><strong>River party</strong><div><button id="villageJoin">Village</button> <button id="partyCreate">Create room</button><p><input aria-label="Room code" maxlength="6" placeholder="Code"> <button id="partyJoin">Join</button></p></div><output></output><button id="partyLeave" hidden>Leave room</button></article>`;
 const get=s=>panel.querySelector(s),article=get('article'),msg=get('output');
 function status(text){
  msg.textContent=text;get('div').hidden=!!room;get('#partyLeave').hidden=!room;
  get('#partyToggle').textContent=room?room.room+' · '+(others.length+1)+'/4':'Party';
 }
 function reset(){
  units=[];profiles={};wounds={};sent={};hits={};fallen=[];saved=false;epoch++;room=null;events=[];others=[];queue=[];sessionStorage.removeItem(store);status('');
 }
 const pose=(action=-1)=>{
  const h=j()?.S?.hero;if(!h)return null;
  const local=Math.abs(h.x-R.X)<90,x=h.x-(local?R.X:0);
  if(Math.abs(x)>99||Math.abs(h.z)>99)return null;
  return [x,h.y,h.z,h.ang,action<0?R.story.step:action,+local,action];
 };
 async function send(op='sync',code=''){
  if(pending||(!room&&op==='sync'))return;
  const current=epoch,event=queue[0];
  pending=true;
  try{
   const f=j()?.ficha;
   const profile={level:f?.nv,gear:['cabeca','corpo','botas','olhos','rosto','costas'].reduce((n,k,i)=>n|(f?.eq?.[k]?1<<i:0),0),boat:R.raft?.active,bottles:f?.threeKnocks?.catchMask};
   const d=await post({op,room:code||room?.room,key:room?.key,damage:sent,clean:R.campaign?.clean,pose:event||pose(),profile,units:event?[]:snapshot()});if(epoch!==current)return;
   if(d.error){
    if(d.error==='Rejoin room'&&room){const retry=room.room;reset();setTimeout(()=>send('join',retry),100);return}
    if(op==='sync')reset();status(d.error);return;
   }
   if(op==='leave'){reset();return}
   if(event)queue.shift();
   for(const [time,stage,x,z] of (d.pulses||[]).sort((a,b)=>a[0]-b[0])){
    if(time<=ringSeen)continue;
    ringSeen=time;
    if(stage===R.combat?.current?.i)R.combat.frostRing({x:x+R.X,z},true);
   }
   profiles=d.profiles||{};units=d.units||[];unitStage=d.unitStage;received=performance.now();
   room={room:d.room,key:d.key,slot:d.slot};wounds=d.damage||{};events=d.events;others=d.others;hits=d.hits||{};fallen=d.down||[];
   R.campaign?.restore(d.clean);
   if(d.rescued)saved=true;
   if(op!=='sync'||latest!==room.key){sessionStorage.setItem(store,JSON.stringify(room));latest=room.key}
   status('Room '+room.room+' · '+(others.length+1)+' of 4'+others.map(([s])=>{const p=profiles[s];return !p?'':' · Scout '+(s+1)+' Lv '+p.level+' / '+(p.gear.toString(2).split('1').length-1)+' gear / '+(p.boat?'Raft · ':'')+(p.bottles.toString(2).split('1').length-1)+'/5 bottles'}).join(''));
  }catch{status('Reconnecting · Solo play available.')}
  finally{pending=false}
 }
 function init(){
  document.body.append(panel);
  try{room=JSON.parse(sessionStorage.getItem(store))}catch{}
  get('#partyToggle').onclick=()=>{article.hidden=!article.hidden};
  get('#villageJoin').onclick=()=>send('village');
  get('#partyCreate').onclick=()=>send('create');
  get('#partyJoin').onclick=()=>send('join',get('input').value.trim().toUpperCase());
  get('#partyLeave').onclick=()=>{article.hidden=true;if(room)post({...room,op:'leave'}).catch(()=>{});reset()};
  for(const k of ['pointerdown','touchstart','mousedown','click'])panel.addEventListener(k,e=>{e.stopPropagation();if(k==='click'&&e.target.tagName==='BUTTON')e.target.blur()});
  for(const k of ['keydown','keyup'])get('input').addEventListener(k,e=>{
   e.stopPropagation();
   if(k==='keydown'&&e.key==='Enter')get('#partyJoin').click();
   if(e.key==='Escape'){article.hidden=true;get('input').blur()}
  });
  setInterval(()=>{
   panel.hidden=j()?.modo!=='jogo'||!!j()?.ui?.aberta()||!!j()?.trocando;
   if(room&&j()?.modo==='jogo'&&!j()?.trocando)send();
  },180);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
 function draw(t,h,pool,person,root){
  const dt=Math.min(.12,Math.max(0,t-last));last=t;
  for(const peer of pool.values())peer.root.visible=false;
  if(!room)return;
  for(const [slot,x,y,z,ang,stage,area] of others){
   const wx=x+(area?R.X:0);
   if(Math.hypot(wx-h.x,z-h.z)>26)continue;
   if(!pool.has(slot)){
    const rig=person(root,[0x268ac1,0xdb5276,0x48a572,0xa367df][slot],.98,false);
    if(!rig)continue;pool.set(slot,rig);
   }
   const rig=pool.get(slot),o=rig.root,p=o.position,k=1-Math.exp(-12*dt);
   const dist=Math.hypot(p.x-wx+R.X,p.z-z);
   if(dist>3)p.set(wx-R.X,y,z);
   p.x+=(wx-R.X-p.x)*k;p.y+=(y-p.y)*k;p.z+=(z-p.z)*k;
   o.rotation.y+=Math.atan2(Math.sin(ang-o.rotation.y),Math.cos(ang-o.rotation.y))*k;
   const swing=Math.sin(t*10)*Math.min(.47,dist*.96);
   rig.J.legL.rotation.x=swing;rig.J.legR.rotation.x=-swing;
   rig.J.armL.rotation.x=-swing;rig.J.armR.rotation.x=swing;
   o.rotation.z=fallen.includes(slot)?1.12:0;o.visible=true;
  }
 }
 function share(i){if(room&&shared.includes(i)){const p=pose(i);if(p)queue.push(p)}}
 function assist(i,a,h){
  if(!room||performance.now()-received>2000||!events.includes(i)||!a.r||R.raft.active||!shared.includes(i))return false;
  return Math.hypot(a.x-h.x,a.z-h.z)<(i===15||i===16?9:6);
 }
 R.party={frame(f){
   if(!room||unitStage!==R.story.step||performance.now()-received>600||!units.length)return;
   const row=units.find(r=>r[0]===f.n);if(!row)return;
   const [,x,z,ang,a,wait,k,ax,az,range,width,count,dur]=row;
   const action=['track','warn','release'][a],shape=kinds[k];
   if(action==='warn'&&f.action!=='warn')R.foley?.(shape);if(action==='release'&&f.action!=='release')R.foley?.('strike');
   if(f.remoteCount!==count){f.remoteCount=count;f.dealt=false}
   Object.assign(f,{x:x+R.X,z,ang,action,wait:Math.max(.001,wait-(performance.now()-received)/1000),shape,aim:{x:ax+R.X,z:az},range,width,count,dur});
   return true;
  },damage(slot,n){if(room)sent[slot]=(sent[slot]||0)+Math.max(0,Math.round(n))},
  wounds(slot){return room?wounds[slot]||0:0},
  signal(n){if(room){const p=pose();if(p){p[6]=n;queue.push(p)}}},
  hits:i=>hits[i]||0,helped(){const yes=saved;saved=false;return yes},
  fallen(h){return others.find(([slot,x,y,z,a,s,area])=>fallen.includes(slot)&&Math.hypot(x+(area?R.X:0)-h.x,z-h.z)<2.5)?.[0]},
  draw,share,assist,get joined(){return !!room},get count(){return others.length+1}};
})();
