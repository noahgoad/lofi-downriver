// Lofi. Mission rewards live in the same snapshot as the story cursor.
(()=>{
 const R=LofiRiver,J=()=>globalThis.__jogo,now=()=>performance.now()/1000;
 const names={2:'Plough blade',5:'Snare reel',13:'Baling press',17:'Harbour winch'};
 const gold={3:25,4:10,6:30,8:25,14:45,17:60,18:100};
 const key='lofi.watershed.v1',bits=n=>n.toString(2).split('1').length-1;
 let data,profile,commit,mode,stage,hit,cycle,down,guard,flash,started,ending,scene,crew,zone,drum;
 let punched=-10,sparks=[],echo=[];
 let clean=0,live=[],fish=[],garden=[],trash=[],loot=[],locals=[],bottles=[],hud;
 try{clean=Number(localStorage.getItem(key))&31}catch{}
 globalThis.addEventListener?.('storage',e=>{if(e.key===key)restore(Number(e.newValue))});
 function restore(n){
  const next=clean|(n&31);if(next===clean)return;
  clean=next;try{localStorage.setItem(key,String(clean))}catch{}
 }
 function reset(i){
  stage=i;hit=0;cycle=-1;down=guard=flash=0;mode=null;
 }
 function bind(f,d,old,save){
  profile=f;data=d;commit=save;ending=0;punched=-10;started=now();reset(d.step);
  d.catchMask=old?.catchMask&31;d.twigs=old?.twigs&7;d.returned=!!old?.returned;
  d.boost=old?.boost|0;d.picked=old?.picked|0;d.paid=old?.paid|0;d.earned=Number(old?.earned)||0;
  for(const [i,b] of [[4,1],[7,2],[9,4],[15,8],[18,16]])if(d.step>=i)restore(b);
 }
 function pay(id,value){
  if(data.paid&(1<<id))return '';
  data.paid|=1<<id;profile.ouro=(profile.ouro||0)+value;data.earned+=value;
  return '  ·  +'+value+' gold';
 }
 function complete(i){
  restore(({3:1,6:2,8:4,14:8,17:16})[i]||0);
  if(i===18)ending=now()+8;
  reset(data.step);
  return gold[i]?pay(i,gold[i]):'';
 }
 const branches=[[-2,-7],[3,-10.7],[10.9,-16.1]];
 function extra(h){
  if(!data)return;
  const ally=R.party?.fallen?.(h);
  if(ally!=null)return {near:true,rescue:true,label:'Help your friend up',doIt(){R.party.signal(40+ally);return 'Hold on. I’ve got you.'}};
  if(data.step<5||data.returned)return;
  for(const [i,[x,z]] of branches.entries()){
   if(!(data.twigs&(1<<i))&&Math.hypot(h.x-R.X-x,h.z-z)<1.95)
    return {near:true,label:'Gather willow · '+bits(data.twigs)+'/3',doIt(){
     data.twigs|=1<<i;commit(true);return data.twigs===7?'Take the willow to the weaver by the fountain.':'Willow for the fish shelter · '+bits(data.twigs)+'/3';
    }};
  }
  if(Math.hypot(h.x-3,h.z-46)<2.25)return {near:true,label:data.twigs===7?'Build the fish shelter':'Talk to the weaver',doIt(){
   if(data.twigs!==7)return 'Weaver · “Bring three willow bundles from the trail beyond the bridge.”';
   data.returned=true;const msg='Weaver · “The fry have somewhere to hide now.”'+pay(20,40);commit(true);return msg;
  }};
 }
 function strike(i){
  if(R.combat||!names[i])return '';
  if(down)return 'Catch your breath';
  const a=R.actors;
  if(cycle===a.round)return 'Wait for the next opening';
  cycle=a.round;punched=now();flash=punched+.35;hit++;
  const h=J().S.hero,target=R.story.target(h);
  if(target?.r)h.ang=Math.atan2(target.x-h.x,target.z-h.z);
  for(const o of sparks)o.position.set(h.x-R.X+Math.sin(h.ang),R.level(h.x-R.X,h.z)+1,h.z+Math.cos(h.ang));
  R.party?.signal?.(20+i);
  return hit>=limit(i)?'':'Hit!  ·  '+(limit(i)-hit)+' left';
 }
 const limit=i=>i===5?2:i===17?4:3;
 function install(T,root,group,ball,box,person){
  scene=root;crew=person;locals=[];fish=[];garden=[];trash=[];loot=[];bottles=[];live=[];
  const spot=(x,z,off=0)=>{let o=group(root,x,R.level(x,z)+off,z);live.push(o);return o};
  const ring=(a,b,c)=>{const o=new T.Mesh(new T.RingGeometry(a,b,44),new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,opacity:.58,depthWrite:false}));
   o.rotation.x=-Math.PI/2;return o};
  sparks=[];echo=[];
  for(let n=0;n<12;n++){
   const o=box(root,n%2?0xffbe28:0xfff3bf,0,0,0,.1,.1,.1);o.visible=false;sparks.push(o);
  }
  for(let k=0;k<1;k++){
   const o=ring(.96,1,0x98fafa);o.position.set(-R.X,1.15,43);root.add(o);o.visible=false;echo.push(o);
  }
  zone=group(root);zone.add(ring(.01,1,0xe54722),ring(.93,1,0xffdf78));
  R.runs?.install(group,box,ball,root);
  drum=spot(2.3,-10);
  for(const x of [-.45,.45])ball(drum,0x324557,x,.43,0,.13,.46,.46);
  for(let i=0;i<6;i++)box(drum,i%2?0xffac41:0xb44b24,0,.43,0,.86,.53,.08).rotation.x=i*.52;
  for(const [x,z] of branches){
   const g=spot(x,z);loot.push(g);
   for(let i=-2;i<=2;i++)box(g,0xac6436,i*.1,.28,0,.08,.76,.1).rotation.z=i*.15;
   box(g,0xffd163,0,.26,0,.54,.1,.23);ball(g,0xffce51,0,1,0,.11,.13,.11);
  }
  function bottle(o,c){
   ball(o,c,0,0,0,.17,.33,.17);box(o,0xf6eee1,0,.01,0,.33,.17,.33);box(o,0xc72d19,0,.34,0,.16,.13,.16);
  }
  for(const [i,[x,z]] of [[-26,-18],[-6,-8],[29,-27],[-10,13],[31,39]].entries()){
   for(let n=0;n<6;n++){
    const u=x+Math.cos(n*2.4)*1.18,v=z+Math.sin(n*2.4)*.94,g=spot(u,v,-.13);
    const b=group(g);bottle(b,n%2?0x5995ad:0x7eb77b);b.rotation.z=1.25+n;
    const f=group(g);ball(f,0xf98233,0,0,0,.13,.12,.33);ball(f,0xffbe63,0,.02,-.32,.05,.17,.13);
    fish.push({f,g,u,v,i,n});trash.push([b,i]);
   }
   for(let n=0;n<8;n++){
    const a=x+Math.sin(n*3.8)*3.6,b=z+Math.cos(n*3.8)*3.2;
    if(R.water(a,b)>.22)continue;
    const g=spot(a,b);garden.push([g,i]);
    for(let k=-2;k<=2;k++)ball(g,k%2?0x429968:0x83c55e,.12*k,.18,0,.09,.32,.1).rotation.z=-k*.38;
    ball(g,0xffc140,0,.5,0,.11,.1,.11);
   }
  }
  for(let i=0;i<5;i++){
   const d=R.raft.length*(i+1)/6,[x,z,a]=R.raft.point(d),side=[0,.54,-.54,.54,0][i];
   const u=x+side*Math.cos(a),v=z-side*Math.sin(a),g=spot(u,v,-.04);
   bottle(g,0x37cde3);g.add(ring(.43,.49,0xffe18c));bottles.push({g,d,side});
  }
  const shelter=group(root,1.8-R.X,globalThis.yetiGround(1.8,46),46);
  for(let i=0;i<8;i++)box(shelter,0xa25e32,.32*Math.sin(i*.785),.24,.32*Math.cos(i*.785),.11,.45,.11);
  for(let i=0;i<3;i++)ball(shelter,0x9a6039,0,.07+i*.12,0,.39,.05,.39);
  R.campaign.shelter=shelter;
 }
 function scoop(d,side){
  if(!data||!R.raft?.active)return;
  for(const [i,lane] of [0,.54,-.54,.54,0].entries()){
   if(((R.runs?.trip?.mask??data.catchMask)&(1<<i))||Math.abs(d-R.raft.length*(i+1)/6)>.52||Math.abs(side-lane)>(R.runs?.net||[1,11,14,17].includes(data.boost)?.82:.46))continue;
   R.foley?.('bottle');if(R.runs?.trip)R.runs.trip.mask|=1<<i;data.catchMask|=1<<i;if(bottles[i])bottles[i].g.visible=false;
   R.story.note('Bottle '+bits(R.runs?.trip?.mask??data.catchMask)+'/5'+pay(21+i,5),1000);commit(true);
  }
 }
 function village(h,t){
  if(!locals.length&&J()?.CP?.tem('lofi')){
   for(const [x,z,c] of [[3,46,0x138e8d],[-3,45,0xbc452c],[-4,43,0x9a56ab],[4,42,0xf2ab24],[4,44,0x427bc4]]){
    const a=crew(scene,c,.88,locals.length===0,['Elder','Junior','Yeti-Villager','Yeti-Resident','Scout'][locals.length]);a.root.position.set(x-R.X,globalThis.yetiGround(x,z),z);locals.push(a);
   }
  }
  R.campaign.shelter.visible=data.returned&&Math.abs(h.x)<34;
  for(const [i,a] of locals.entries()){
   const p=a.root.position;
   a.root.visible=Math.abs(h.x)<34&&Math.abs(h.z-46)<23&&(i===0||data.step>=[0,4,7,15,18][i]);
   if(!a.root.visible)continue;
   a.root.rotation.y=Math.atan2(h.x-R.X-p.x,h.z-p.z);
   const wave=ending>t?Math.max(0,Math.sin((t-ending)*8-i*.51)):0;
   a.J.armR.rotation.z=-.28-wave*1.84;a.J.foreR.rotation.x=-.65-.48*Math.sin(t*2+i);
   a.J.head.rotation.x=.09*Math.sin(t*2+i);
  }
 }
 function pose(H){
  const j=H?.J;if(!j?.armR||R.raft.active||!data)return;
  const t=now(),u=(t-punched)/.43;
  if(u>=0&&u<1){
   const w=Math.sin(Math.PI*u);
   j.armR.rotation.x=-1.88*w;j.foreR.rotation.x=-.65*(1-w);
   j.torso.rotation.y=.48*w;j.torso.rotation.x=.15*w;
  }else if(down>t){
   j.torso.rotation.x=.72;j.head.rotation.x=.34;
  }else if(ending>t&&ending-t>6.9){
   j.armR.rotation.z=-1.9+.42*Math.sin((t-ending+8)*6);
  }
 }
 function draw(h,active){
  if(!data||!scene||!h){if(hud)hud.hidden=true;return}
  const t=now(),i=data.step,a=R.actors;
  if(stage!==i)reset(i);
  if(!hud){hud=document.createElement('div');hud.className='knockHud';hud.style.cssText='top:10%;pointer-events:none;white-space:pre-line';document.body.append(hud)}
  hud.hidden=true;zone.visible=false;
  if(!active)return;
  village(h,t);R.runs?.draw(h,t);
  for(const [k,o] of echo.entries()){
   const u=(t-ending+6.84-.246*k)/1.35;
   o.visible=u>=0&&u<1;
   if(o.visible){o.scale.setScalar(.5+4*u);o.material.opacity=.86*(1-u)}
  }
  for(const [k,o] of sparks.entries()){
   const u=(t-punched)/.46;
   o.visible=u>0&&u<1;
   if(o.visible){
    const angle=k*2.4;o.scale.setScalar(.13*(1-u));
    o.position.set(h.x-R.X+Math.sin(h.ang)+Math.sin(angle)*u, R.level(h.x-R.X,h.z)+1+1.8*u-2*u*u+(k%3)*.18*u,h.z+Math.cos(h.ang)+Math.cos(angle)*u);
    o.rotation.z=k+u*6;
   }
  }
  for(const o of live)o.visible=Math.hypot(o.position.x+R.X-h.x,o.position.z-h.z)<24;
  drum.visible=drum.visible&&i<=5;drum.rotation.y=t*2;
  loot.forEach((o,k)=>{o.visible=o.visible&&i>=5&&!(data.twigs&(1<<k));o.children.at(-1).position.y=1+.11*Math.sin(4*t)});
  for(const [o,k] of garden)o.visible=o.visible&&!!(clean&(1<<k))&&!(R.runs?.pollution(k)>60);
  for(const [o,k] of trash)o.visible=!(clean&(1<<k))||R.runs?.pollution(k)>20;
  for(const {f,g,u,v,i:k,n} of fish){
   f.visible=!!(clean&(1<<k))&&!(R.runs?.pollution(k)>40);
   if(!g.visible||!f.visible)continue;
   const angle=t*.89+n;f.position.set(.54*Math.sin(angle),.036*Math.sin(angle*5),.45*Math.cos(angle));f.rotation.y=angle+Math.PI/2;
  }
  bottles.forEach(({g},k)=>{g.visible=g.visible&&(i===15||R.raft.active)&&!((R.runs?.trip?.mask??data.catchMask)&(1<<k));g.rotation.y=t*2});
  let title='';
  if(ending>t)title=ending-t>5?'Captain  ·  “Here’s your timber.”':ending-t>2.4?'Lofi  ·  “Leave the tools here. Anyone can borrow them.”':'We are all Lofi.\n'+data.earned+' task gold  ·  '+bits(data.catchMask)+'/5 bottles';
  else if(R.raft.active)title='River cleanup  ·  '+bits(R.runs?.trip?.mask??data.catchMask)+'/5';
  else if(!R.opening&&i===0&&t-started<10)title='Find the lantern in the snow.';
  else if(!R.opening?.active&&i===2&&!R.combat?.engaged&&!R.combat?.done?.(2))title='Hit the snowplough. Dodge when its light turns red.';
  else if(i===15&&h.x-R.X<0&&Math.abs(h.x-R.X)<40)title='Board at the timber pier. Steer into bottles to collect them.';
  else if(i>=5&&i<=7&&!data.returned&&Math.abs(h.x-R.X)<35&&h.z<0)title='Willow for the weaver  ·  '+bits(data.twigs)+'/3';
  const goal=R.story.target(h),inRange=goal?.r&&Math.hypot(goal.x-h.x,goal.z-h.z)<6;
  if(!R.combat&&names[i]&&inRange){
   h.calma=0;
   hit=Math.max(hit,Math.min(limit(i)-1,R.party?.hits?.(i)||0));
   const p=a.progress,rad=i===17?1.96:1.53;
   if(mode!==a.round){
    mode=a.round;zone.position.set(h.x-R.X,R.level(h.x-R.X,h.z)+.075,h.z);
   }
   zone.visible=p<.31&&!down;zone.scale.setScalar(rad);
   zone.children[0].material.opacity=.18+p;
   if(p>.21&&p<.31&&guard!==a.round+1&&!down){
    guard=a.round+1;
    if(!(h.inv>0)&&!h.air&&Math.hypot(h.x-zone.position.x-R.X,h.z-zone.position.z)<rad){
     h.hp=Math.max(1,h.hp-Math.ceil(h.max*.23));flash=t+.38;
     if(h.hp===1){down=t+6;R.party?.signal(39)}
    }
   }
   title=names[i]+'  ·  '+(limit(i)-hit)+(limit(i)-hit===1?' hit':' hits')+' left\n'+(flash>t?'Impact':p<.31?'Dodge the red circle':a.can(i)?'Strike now!':'Wait for an opening');
  }
  if(down){
   title='Catch your breath  ·  '+Math.max(0,Math.ceil(down-t));
   if(t>=down||R.party?.helped?.()){R.foley?.('help');down=0;h.hp=Math.max(h.hp,h.max*.5);h.inv=2;R.party?.signal(38)}
  }
  if(R.combat?.engaged&&!down)title="";if(title){hud.textContent=title;hud.hidden=false}
 }
 R.campaign={fall(){R.foley?.('fall');down=now()+6;R.party?.signal(39)},pose,install,bind,strike,extra,complete,draw,scoop,restore,get clean(){return clean},get ending(){return ending>now()},get down(){return !!down}};
})();
