// River encounters use the existing simulation's target list, attack windows,
// reach, damage scaling, combo, parry, dodge, collision and pickup functions.
(()=>{
 const R=LofiRiver,X=R.X,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const sites={
  2:['Snowplough','Snow brush','Ice drill',-31,-22,0x45c6ea,'ram',108],
  5:['Timber cutter','Snare setter','Survey drone',3,-10,0xff8a46,'saw',128],
  7:['Lake dredger','Marker buoy','Net skimmer',22,-19.6,0x60efba,'suction',144],
  13:['Baling press','Sorting cart','Bottle grabber',-12,17,0xffbd4f,'press',164],
  17:['Salvage tug','Harbour drone','Cable tender',31,35,0xbe9cff,'cable',195]
 };
 let record,save,enc,ctx,bar,visuals=[];
 function bind(d,old,commit){
  record=d;d.scrapped=old?.scrapped&32767;save=commit;enc=null;
  for(const v of visuals)v.root.visible=v.mark.visible=v.ticks.visible=false;

 }
 const index=i=>Object.keys(sites).indexOf(String(i))*3;
 const done=i=>!sites[i]||!!(record?.scrapped&(1<<index(i)));
 function remove(S){
  if(!enc)return;
  for(const f of enc.list){f.gone=true;f.st='dead';f.hp=0;if(S.foco===f)S.foco=null}
  if(S===enc.S){S.foes=S.foes.filter(f=>!f.riverUnit);S.calmo=!!Regras.REGIOES[S.zona]?.seguro}
  enc=null;
 }
 function open(S,K,i,s,run){
  const list=[],[name,,,x,z,,pattern,hp]=s;
  enc={S,K,i,s,run,list,home:{x:X+x,z},t:0};
  for(let n=0;n<3;n++){
   const slot=index(i)+n;
   if(run?(!n&&!run.boss)||R.runs.waiting(slot):record.scrapped&(1<<slot))continue;
   const id='riverMachine'+slot,boss=n===0;
   K.FOES[id]={raca:"machine",hp:boss?hp:28+index(i),speed:boss?1.72:2.15,melee:1,gap:2.4,cd:[1.6,2.8],orbs:0,din:0,xp:0,nome:s[n],tall:boss?2.8:1.45,r:boss?1.04:.5,passivo:0,mass:boss?8:1.5,poise:boss?15:3};
   const f=K.spawn(id,X+x+(n===1?-2.25:n===2?2.25:0),z+(n?1.5:0),1,null);
   const life=boss&&run?.event?R.runs.hp:Math.ceil((boss?hp:28+index(i))*(run?1+run.p/140:1));
   Object.assign(f,{riverUnit:true,slot,n,guiado:true,bravo:1,st:'chase',forca:1,vel:1,porte:1,cd:1.4+n*.69,hp:life,max:life,action:'track',count:0,wait:0,
    kind:boss?pattern:n===1?['ram','press','suction','ram','saw'][slot/3|0]:['saw','cable','cable','press','ram'][slot/3|0]});
   f.y=f.py=R.level(f.x-X,f.z);list.push(f);
  }
 }
 function kill(f){
  if(!enc||f.gone)return;
  f.gone=true;f.st='dead';f.hp=0;
  const {K,S}=enc;
  if(S.foco===f)S.foco=null;
  burst(f.x,f.z,enc.s[5],2.1);
  if(enc.run){
   R.foley?.('stop');R.runs.drop(enc.run,f.n);
   if(!f.n)for(const m of enc.list)m.gone=true;
   if(enc.list.every(m=>m.gone))R.runs.finish(enc.run);
   return;
  }
  if(record.scrapped&(1<<f.slot))return;
  R.foley?.('stop');record.scrapped|=1<<f.slot;
  K.cai('moeda',f.x,f.z,{v:f.n?3:10,vx:0,vz:0});
  if(!f.n){
   if([3,4,5,6,7,13,15,18].includes(record.boost))record.boost=0;
   R.story.note(enc.s[0]+' offline  ·  '+R.story.target(S.hero).label,2400);
   for(const m of enc.list)if(m.n){m.st='dead';m.gone=true;m.hp=0}
  }
  save(true);
 }
 function hit(f,dmg,o){
  if(!enc||f.gone)return;
  burst(f.x,f.z,o.heavy||o.sk?0xffdd64:0x9ffff2,o.heavy?1.53:.98);
  const bonus=Math.round(dmg*(.1*(R.runs?.rank('blade')||0)+([3,4,5,15,18].includes(record.boost)?.25:0)+(record.step>=4?.1:0)+(record.step>=9&&!f.n?.15:0)+(record.step>=15&&f.hp<f.max*.5?.2:0)));
  if(enc.run?.event&&!f.n){R.runs.strike(dmg+bonus);f.hp=Math.max(1,R.runs.hp||1);return}
  f.hp-=bonus;if(!enc.run)R.party?.damage?.(f.slot,dmg+bonus);
  if(f.hp<=0)kill(f);
 }
 function lock(f,h){
  const hard=f.hp<=f.max*.5&&!f.n,scale=f.n?.64:1;
  f.count++;f.action='warn';f.wait=hard?.83:1.13;f.dur=f.wait;
  f.shape=hard&&f.count%2===0?({ram:'press',saw:'ram',suction:'cable',press:'saw',cable:'suction'})[f.kind]:f.kind;
  R.foley?.(f.shape);f.ang=Math.atan2(h.x-f.x,h.z-f.z);
  f.range=scale*({ram:5.8,saw:3.25,suction:4.2,press:2.25,cable:5.5})[f.shape];
  f.width=scale*(f.shape==='ram'?1.25:.78);
  f.origin={x:f.x,z:f.z};f.aim=f.shape==='press'?{x:h.x,z:h.z}:f.origin;
 }
 function swing(f,h,dt){
  const {S,K,s}=enc,{shape,range,ang,aim}=f;
  const dx=h.x-aim.x,dz=h.z-aim.z;
  const along=dx*Math.sin(ang)+dz*Math.cos(ang),side=dx*Math.cos(ang)-dz*Math.sin(ang);
  if(f.action==='warn'){
   if(shape==='suction'&&dist(f,h)<range&&h.dashI<=0&&!h.air){h.kx-=Math.sin(ang)*dt*13;h.kz-=Math.cos(ang)*dt*13}
   if(f.wait>0)return;
   R.foley?.('strike');f.action='release';f.wait=.38;f.dealt=false;if(shape==='ram'||shape==='cable'){
    if(ctx)R.iceFX.emit(shape,aim.x,R.level(aim.x-X,aim.z)+.16,aim.z,range,ang,s[5]);
   }else burst(aim.x,aim.z,s[5],range,shape);
  }
  let contact=dist(h,aim)<range+.15;
  if(shape==='ram'||shape==='cable'){
   contact=along>-.3&&along<range+.3&&Math.abs(side)<f.width+.15;
   if(shape==='ram'){
    const d=range*Math.min(1,(.38-f.wait)*3.7);
    f.x=aim.x+Math.sin(ang)*d;f.z=aim.z+Math.cos(ang)*d;K.bound(f);
    contact=contact&&Math.abs(along-d)<1.1;
   }
  }
  if(contact&&!f.dealt&&!R.campaign.down&&!(h.air&&h.y-h.g>.44)){
   f.dealt=true;
   K.hitHero({f,dmg:Math.ceil((f.n?5:f.hp<=f.max*.5?15:11)*(1-.06*(R.runs?.rank('coat')||0))*(enc.i===2&&R.runs?.active('tea')?.5:1)*([6,7,13].includes(record.boost)?.7:1)),x:aim.x,z:aim.z,col:'y',shot:shape==='cable'});
  }
  if(f.wait<=0){f.action='track';f.cd=f.n?3.1:f.hp<=f.max*.5?1.12:1.77;if(!f.n&&enc.list.every(m=>!m.n||m.gone))f.cd+=.42}
 }
 function step(S,dt,K){
  if(!record||S!==globalThis.__jogo?.S)return;
  const h=S.hero,run=record.step===19?(enc?.run||R.runs?.encounter(h)):null,i=run?.id??record.step,s=sites[i];
  if(enc&&(enc.S!==S||enc.i!==i||(!run&&done(i))||enc.list.every(f=>f.gone)||dist(enc.home,h)>16)){remove(S);return}
  if(!s||(!run&&done(i))||R.raft.active||h.st==='dead'||__jogo.trocando)return;
  if(!enc&&Math.hypot(h.x-X-s[3],h.z-s[4])<8.7)open(S,K,i,s,run);
  if(!enc)return;
  if(enc.run?.event){
   const boss=enc.list[0];
   if(!R.runs.live()){remove(S);return}
   boss.hp=R.runs.hp;if(!boss.hp){kill(boss);remove(S);return}
  }
  enc.t+=dt;S.calmo=false;
  for(const f of enc.list){
   if(f.gone)continue;
   const net=!run&&R.party?.wounds?.(f.slot)||0;
   if(net){f.hp=Math.min(f.hp,f.max-net);if(f.hp<=0){kill(f);continue}}
   if(!run&&R.party?.frame?.(f)){
    if(f.action!=='track')swing(f,h,dt);
    f.y=R.level(f.x-X,f.z);continue;
   }
   f.chill=Math.max(0,(f.chill||0)-dt);
   f.wait-=dt;f.cd-=dt;
   if(f.st==='stun'&&f.t<.64)continue;
   f.st='chase';
   if(f.action==='track'){
    const d=dist(h,f),v=(f.n?2.15:1.72)*(f.chill>0?(f.n?.35:.65):1),a=Math.atan2(h.x-f.x,h.z-f.z);
    f.ang=K.turn(f.ang,a,dt*6);
    const reach={press:5,cable:4.75,ram:4.1,suction:3.88,saw:2.86}[f.kind];
    if(f.n&&d<1.55&&f.cd>.2){
     const turn=a+Math.PI+(f.n===1?1:-1)*.54
     f.x+=Math.sin(turn)*v*dt;f.z+=Math.cos(turn)*v*dt
    }else if(d<reach*(f.n?(f.kind==='cable'?1.14:.74):1)&&f.cd<=0&&!R.campaign.down)lock(f,h);
    else if(d>(f.n?1.35:1.87)){
     const flank=f.n===1?1:-1,low=f.hp<=f.max*.5
     const pursuit={ram:0,press:0,suction:.16,saw:.68,cable:-.41}
     const yaw=a+(f.n?flank*(f.kind==='cable'?.97:.48):pursuit[f.kind]+(low?Math.sin(enc.t*2)*.22:0));
     f.x+=Math.sin(yaw)*dt*v;f.z+=Math.cos(yaw)*dt*v;
    }
   }else swing(f,h,dt);
   for(const b of enc.list)if(f!==b&&!b.gone&&f.action==='track'){
    // Give working tools clearance without changing attack ranges or hit radii.
    const gap=f.n&&b.n?1.37:enc.i===17?2.52:2.24;
    const d=dist(f,b)||.01,k=Math.max(0,gap-d)*(f.n?.31:.055)/d;
    f.x+=(f.x-b.x)*k;f.z+=(f.z-b.z)*k;
   }
   f.x+=f.kx*dt;f.z+=f.kz*dt;f.kx*=.87;f.kz*=.87;
   K.bound(f);
   if(dist(f,enc.home)>12||Math.abs(R.level(f.x-X,f.z)-h.g)>3.8&&dist(f,h)>5){
    f.x=f.cx;f.z=f.cz;f.action='track';f.cd=1;
   }
   f.y=R.level(f.x-X,f.z);f.vy=0;
  }
 }

 function install(T,root,group,ball,box){
  ctx={T,root,group,ball,box};visuals=[]
  globalThis.RiverRig?.preload(T)
  R.iceFX.init(T,root)
 }
 const navy=0x202344,metal=0x557099,gold=0xffad36,white=0xe8f8ff;
 function build(f,color){
  const {T,root,group,ball,box}=ctx;
  const g=group(root),body=group(g),rig=RiverRig.make(T,body,f.slot),top=rig.top
  const block=(p,c,x,y,z,w,h,d)=>box(p,c,x,y,z,w,h,d)
  const warning=group(g)
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,m=block(warning,color,Math.sin(a)*1.32,.09,Math.cos(a)*1.32,.24,.05,.066)
   m.rotation.y=a
  }
  warning.visible=false
  const mark=group(root)
  // Broken outer ticks stay on the true hit boundary while the timer fills.
  const ticks=group(root)
  for(let j=0;j<20;j++){
   const m=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({color:0xffe5a6,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide}))
   m.renderOrder=7;ticks.add(m)
  }
  for(const geo of [new T.CircleGeometry(1,40),new T.RingGeometry(.93,1,44),new T.PlaneGeometry(2,1),new T.PlaneGeometry(2,1)]){
   const m=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,depthTest:false}));m.rotation.x=-Math.PI/2;m.renderOrder=6;mark.add(m)
  }
  const hp=group(g,0,top+.58,0);hp.rotation.x=-.64;
  block(hp,navy,0,0,0,1.8,.21,.05);const life=block(hp,gold,0,0,.041,1.7,.12,.05);
  g.scale.setScalar(f.n?.56:1.17);
  const v={root:g,mark,ticks,warning,body,rig,slot:f.slot,life,hp,kind:f.kind,n:f.n,color};
  visuals.push(v);return v
 }
 function burst(x,z,color,size,shape){
  if(!ctx)return
  R.iceFX.emit(shape||'impact',x,R.level(x-X,z)+.16,z,size,enc?.list.find(f=>f.shape===shape)?.ang||0,color)
 }
 function draw(h,t){
  if(!ctx||!h)return;
  const dt=Math.min(.12,Math.max(0,t-(draw.last||t)));draw.last=t;
  for(const v of visuals)v.root.visible=v.mark.visible=v.ticks.visible=false;
  if(!bar){
   R.iceFX.style();bar=document.createElement('section');bar.id='riverBoss';bar.hidden=true;
   bar.setAttribute('role','progressbar')
   bar.innerHTML='<div class="drive"><i></i><span></span></div>';document.body.append(bar)
  }
  const show=enc&&__jogo.modo==='jogo'&&!__jogo.ui.aberta()&&!__jogo.trocando;
  bar.hidden=!show||!enc?.list.some(m=>!m.n&&!m.gone)||!!(enc?.run&&!enc.run.boss);
  document.body.classList.toggle('riverFight',!!show);
  for(const f of show?enc.list:[]){
   if(f.gone)continue;
   const v=f.model??=visuals.find(v=>v.slot===f.slot)||build(f,enc.s[5]);
   const g=v.root;g.visible=true;g.position.set(f.x-X,f.y,f.z);
   g.rotation.y=f.ang;
   v.hp.position.y=v.rig.top+.39+v.rig.pose(f,t,dt)
   v.warning.visible=f.action==='warn'
   v.warning.rotation.y=t*(f.n?2:3)
   v.warning.scale.setScalar(1.22-.43*(1-f.wait/(f.dur||1)))
   const ratio=Math.max(0,f.hp/f.max);
   const occludes=f.z>h.z&&f.z-h.z<3&&Math.abs(f.x-h.x)<(f.n?.76:1.28);
   if(v.faded!==occludes){
    v.faded=occludes;v.body.traverse(o=>{if(o.material){o.material.transparent=occludes;o.material.opacity=occludes?.31:1;o.material.depthWrite=!occludes;o.material.needsUpdate=true}})
   }
   v.hp.visible=!!f.n;v.hp.rotation.order='YXZ';v.hp.rotation.y=-f.ang;v.life.scale.x=1.7*ratio;v.life.position.x=-.85*(1-ratio);
   if(!f.n){
    bar.setAttribute('aria-label',enc.s[0])
    bar.setAttribute('aria-valuemax',f.max)
    bar.setAttribute('aria-valuenow',Math.ceil(f.hp))
    bar.style.setProperty('--life',ratio)
    bar.classList.toggle('overdrive',ratio<=.5)
   }
   if(f.action!=='track'){
    const m=v.mark,line=['ram','cable'].includes(f.shape),p=f.action==='warn'?1-f.wait/f.dur:1;
    m.visible=true;m.position.set(f.aim.x-X,R.level(f.aim.x-X,f.aim.z)+.11,f.aim.z);m.rotation.y=f.ang;
    v.ticks.visible=true;v.ticks.position.copy(m.position);v.ticks.rotation.y=f.ang
    v.ticks.children.forEach((q,j)=>{
     const a=j*Math.PI/10,d=(j%10+.5)*.1
     q.material.color.set(f.action==='release'?enc.s[5]:(line?d:j/20)<p?0xffffff:0xff6047)
     q.material.opacity=.87
     q.position.set(line?(j<10?-1:1)*f.width:f.range*Math.sin(a),.016,line?d*f.range:f.range*Math.cos(a))
     q.rotation.order='YXZ';q.rotation.set(-Math.PI/2,line?0:a,0)
     q.scale.set(line?.069:f.range*.18,line?f.range*.062:.076,1)
    })
    m.children.forEach((o,k)=>{
     o.visible=line?k>=2:k<2;
     o.material.color.set(f.action==='release'?enc.s[5]:k%2?0xffd571:0xff344d);
     o.material.opacity=k%2?.85:.23+.15*p;
     if(line){
      const l=f.range*(k%2?p:1);
      o.scale.set(k%2?(f.shape==='cable'?.11:.18):f.width,l,1);o.position.z=l*.5;
      if(f.action==='release'&&f.shape==='ram'){o.scale.y=.38;o.scale.x=f.width;o.position.z=f.range*Math.min(1,(.38-f.wait)*3.7)}
     }
     else{const size=f.shape==='suction'?1-p:p;o.scale.setScalar(f.range*(k%2?size:1))}
    });
   }
  }
  R.iceFX.tick(t)
 }
 function arc(h,A,n){
  if(!ctx)return
  if(h.mv==='nh')return R.iceFX.emit('thrust',h.x,h.y+.71,h.z,A.r||3,h.ang,0x57edff)
  const heavy=!!A.heavy||/forte|heavy|up|cut/.test(h.mv)
  R.iceFX.emit(heavy?'heavy':'slash',h.x,h.y+.94,h.z,Math.min(4,A.r||2.5),h.ang,heavy?0xffae42:0x1abde8,n%2||h.mv==='s2'?-1:1)
 }
 function frostRing(h,remote=false){
  if(!enc||(!remote&&R.campaign.down))return false;
  const near=enc.list.filter(f=>!f.gone&&f.hp>0&&dist(f,h)<=4);
  if(!near.length&&!remote)return false;
  burst(h.x,h.z,0x65edff,4,'frost');
  R.foley?.('suction');
  for(const f of near){
   f.chill=2;
   if(!f.n)continue;
   const a=dist(f,h)>.001?Math.atan2(f.x-h.x,f.z-h.z):f.ang+Math.PI;
   f.kx=15*Math.sin(a);f.kz=15*Math.cos(a);
   f.action='track';f.wait=0;f.cd=Math.max(f.cd,1.1);
  }
  if(!remote)R.party?.signal?.(45);
  return true;
 }
 function icebreak(h,deal){
  if(!enc){R.skillHint?.("Move within 3.5 m of a machine.");return false;}
  const targets=enc.list.filter(f=>!f.gone&&f.hp>0&&Math.hypot(f.x-h.x,f.z-h.z)<=3.5);
  if(!targets.length){R.skillHint?.("Move within 3.5 m of a machine.");return false;}
  R.skillHint?.("");
  burst(h.x,h.z,0x65eaff,3.5,'break');
  R.foley?.('press');
  for(const f of targets)deal(f,26,{sk:1,heavy:1,ang:Math.atan2(f.x-h.x,f.z-h.z),first:f===targets[0]});
  return true;
 }
 R.combat={frostRing,icebreak,slash:arc,bind,step,kill,hit,install,draw,done,sites,get current(){return enc},get engaged(){return !!enc}};
})();
