// Story objects are separate from the terrain batches so their rigs can be replaced.
(()=>{
 const R=LofiRiver,items=[],crew=[],peers=new Map();
 let escapeTime=-10,T,root,yak,trap,hoist,press,arm,clock=0,phase=0,last=-1,rescue=-10,working=null;
 const tasks={
  2:['Lock the raised blade','Blade moving',2.65],
  5:['Break the reel','Reel spinning',2.7],
  6:['Slip the loop off','Wait for slack',2.95],
  13:['Pull the bale clear','Press closing',2.4],
  17:['Pull the winch pin','Cable sweeping',2.2]
 };
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
 }
 function part(g,geo,c,x,y,z,w,h,d){
  const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:c}));
  m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;g.add(m);return m;
 }
 const ball=(g,c,...p)=>part(g,new T.SphereGeometry(1,9,6),c,...p);
 const box=(g,c,...p)=>part(g,new T.BoxGeometry(),c,...p);
 function at(x,z){const a=group(root,x,R.level(x,z),z);items.push(a);return a}
 const iron=0x34475a,paint=0xc8442b,brass=0xffad32,ice=0xe5f2fa;
 function install(three,world){
  T=three;root=group(world,R.X);items.length=crew.length=0;peers.clear();last=-1;escapeTime=-10;
  const intake=at(-28.55,-22.8);
  for(const s of [-1,1]){box(intake,iron,s*1.13,1,0,.18,2.2,.27);ball(intake,brass,s*1.13,2.13,0,.19,.19,.19)}
  hoist=group(intake,0,0,1.14);
  box(hoist,paint,0,0,0,2.4,.56,.24);box(hoist,iron,0,-.27,0,2.55,.11,.32);
  for(let k=-3;k<=3;k++)box(hoist,brass,k*.33,0,.131,.138,.47,.036).rotation.z=-.39;
  const mill=at(-13.59,16.23);
  press=group(mill);
  box(press,iron,0,0,0,1.49,.43,1.05);box(press,brass,0,-.21,0,1.48,.09,1.07);
  for(let k=-2;k<=2;k++)box(press,paint,k*.28,.02,.54,.15,.32,.04).rotation.z=.33;
  box(press,iron,0,.77,0,.23,1.3,.25);
  const ship=at(33,40.16);arm=group(ship,0,1.26,0);
  box(arm,iron,0,0,-1.24,.062,.063,2.48);ball(arm,brass,0,0,-2.48,.15,.15,.15);
  const site=at(12,-17.32);
  yak=group(site);trap=group(site);
  YetiModels.rig('HighlandYak',yak,1.45,true);
  for(let i=0;i<3;i++)part(trap,new T.TorusGeometry(.62,.037,5,18),0xed7526,0,.6,i*.23-.2,1,1,1).rotation.y=i*.21;
  if(R.combat){for(const k of [2,5,13,17])delete tasks[k];R.combat.install(T,root,group,ball,box)}
  R.actors.yak=yak;R.campaign?.install(T,root,group,ball,box,person);
 }
 let mechanicMesh,mechanicMap;
 function dressMechanic(rig){
  if(!mechanicMesh){
   const [pos,uv,idx,w,t]=RiverMechanic;
   mechanicMesh=new T.BufferGeometry();
   for(const [id,data,size] of [['position',pos,3],['uv',uv,2],['skinWeight',w,4]])mechanicMesh.setAttribute(id,new T.Float32BufferAttribute(data,size));
   mechanicMesh.setAttribute('skinIndex',new T.Uint8BufferAttribute(idx,4));
   mechanicMesh.setIndex(t);mechanicMesh.computeVertexNormals();
   mechanicMap=new T.TextureLoader().load('arte/kit/mechanic-tripo.jpg');
   mechanicMap.anisotropy=4;mechanicMap.flipY=false;mechanicMap.colorSpace=T.SRGBColorSpace;
  }
  const skin=rig.pele;
  skin.geometry=mechanicMesh;skin.material.map=skin.material.emissiveMap=mechanicMap;
  skin.name='Mechanic';
 }
 function person(parent,color,scale,hat,role){
  if(role==='Raft guide')role='Raft-Guide';
  if(role&&globalThis.YetiPack?.[role]?.[1]==='npc')return YetiModels.rig(role,parent,scale*(role==='Junior'?1.4:1.86),true);
  const CP=globalThis.__jogo?.CP;if(!CP?.tem('lofi'))return;
  const rig=CP.pessoa('lofi');parent.add(rig.root);rig.root.scale.multiplyScalar(scale);
  const J=rig.J;
  if(role==="Mechanic"){dressMechanic(rig);return rig}
  ball(J.torso,color,0,.235,0,.345,.082,.305);
  box(J.torso,color,-.14,.105,.28,.117,.3,.055).rotation.z=-.27;
  if(hat){
   ball(J.head,color,0,.41,0,.395,.19,.375);
   ball(J.head,color,0,.357,.19,.431,.045,.32);ball(J.head,iron,0,.441,.354,.092,.092,.067);
   ball(J.head,ice,0,.441,.4,.066,.066,.051);
  }
  J.armR.rotation.z=-.18;J.armL.rotation.z=.18;
  return rig;
 }
 function staff(){
  if(crew.length||!globalThis.__jogo?.CP?.tem('lofi'))return;
  for(const [x,z,col,k,role] of [[-31.1,-21.24,brass,3,'Mechanic'],[-20.99,8.2,0x138992,9,'Raft guide']]){
   const anchor=at(x,z),rig=person(anchor,col,.91,true,role);
   if(rig)crew.push({anchor,rig,k,role});
  }
 }
 function animate(t,h){
  if(!root||!h)return;
  staff();
  const step=R.story.step;
  if(last===6&&step===7)rescue=t; if(last===3&&step===4)escapeTime=t;
  last=step;
  const elapsed=t-rescue;
  for(const o of items)o.visible=Math.hypot(h.x-R.X-o.position.x,h.z-o.position.z)<30;
  for(const {anchor,rig,k} of crew){
   const reply=k===3&&R.opening?.answering;
   anchor.visible=anchor.visible&&(step>=k||reply||(k===3&&step===2));
   if(k===3){
    const elapsed=step<4?0:Math.min(1,Math.max(0,(t-escapeTime)/1.9))
    const out=Math.min(1,elapsed*3),west=Math.max(0,(elapsed-1/3)*1.5)
    anchor.position.set(-28.68-2.42*west,R.level(-28.68,-22.4)+.036*Math.abs(Math.sin(elapsed*8*Math.PI)),-22.4+1.54*out-.38*west)
    if(elapsed>0&&elapsed<1){rig.root.rotation.y=west>0?-1.72:0;continue}
   }
   if(reply&&R.opening.mechanic(rig))continue;
   if(!anchor.visible)continue;
   const dx=h.x-R.X-anchor.position.x,dz=h.z-anchor.position.z;
   rig.root.rotation.y=Math.atan2(dx,dz);rig.J.head.rotation.x=.065*Math.sin(t*2);
   rig.J.foreR.rotation.x=Math.hypot(dx,dz)<5?-1.42+.36*Math.sin(t*5):-.27;
   rig.J.armR.rotation.z=-.46;
  }
  const timed=tasks[step],goal=timed&&R.story.target(h),near=goal?.r&&Math.hypot(h.x-goal.x,h.z-goal.z)<6;
  if(working!==step){working=step;clock=0}
  if(near&&globalThis.__jogo?.S?.state==='play'&&!__jogo.ui.aberta())clock+=Math.min(.12,Math.max(0,t-(R.actors.time??t)));
  R.actors.time=t;
  phase=timed ? .5-.5*Math.cos(clock*6.283185/timed[2]):0;
  const wave=.5-.5*Math.cos(t*2.3);
  hoist.position.y=step>2?2.44:.51+1.55*(step===2?phase:wave);
  press.position.y=step>13?2.6:.99+1.66*(step===13?phase:wave);
  arm.rotation.y=step>17?1.25:-1.1+2.36*(step===17?phase:wave);
  const trapped=R.runs?.trapped;trap.visible=step<=6||trapped;trap.scale.setScalar(1+(step===6?phase:0)*.19);
  yak.visible=step<=6||trapped||elapsed<3.1;
  const u=step>6&&!trapped?Math.min(1,elapsed/3):0;
  yak.position.set(4.8*u,.025*Math.sin(4*t)+.105*Math.abs(Math.sin(15*t))*Math.min(1,u*9),-2.03*u);
  yak.rotation.y=u>0?1.97:-.28+.11*Math.sin(t*2);yak.scale.setScalar(.94*(1-Math.max(0,(u-.84)/.16)));
  for(const leg of yak.children)if(leg.name==='hoof')leg.rotation.x=u===0?0:Math.sin(15*t)*Math.sign(leg.position.x*leg.position.z)*.55;
  R.combat?.draw(h,t);R.party?.draw(t,h,peers,person,root);
 }
 function gauge(button,i){
  const task=tasks[i];if(!task)return;
  if(!button.querySelector('.timing')){
   const v=document.createElement('div');v.className='timing';
   v.style.cssText='position:relative;height:7px;border-radius:5px;margin:9px 0 1px;background:linear-gradient(90deg,#a86842 0 72%,#76e3b3 72% 100%)';
   v.innerHTML='<i style="position:absolute;top:-3px;width:4px;height:13px;background:white;box-shadow:0 0 3px #261605"></i>';button.append(v);
  }
  const line=button.querySelector('.timing i');line.style.left=(phase*98)+'%';
  button.querySelector('kbd').style.background=phase>=.72?'#76e3b3':'#f7d99f';
 }
 function chat(h){
  for(const {anchor,role,k} of crew){
   const step=R.story.step;
   if(step<k||Math.hypot(h.x-R.X-anchor.position.x,h.z-anchor.position.z)>2.1)continue;
   const line=k===3?(step===3?'Lift the cage. I’ll hold the blade.':'My sister kept a lantern burning up there for me.'):
    step<12?'Check both sides of the timber pier.':step<15?'Reverse the belt before you lock the gate.':'Stay between the striped buoys. The falls are on your left.';
   return {near:true,chat:true,label:'Talk to the '+role.toLowerCase(),line:role+'  •  “'+line+'”'};
  }
 }
 R.actors={install,animate,chat,gauge,tasks,get round(){return Math.floor(clock/(tasks[working]?.[2]||1))},get progress(){return clock/(tasks[working]?.[2]||1)%1},get phase(){return phase},can:i=>!tasks[i]||working===i&&phase>=.72};
})();
