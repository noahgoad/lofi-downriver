(()=>{
 const R=LofiRiver,key=k=>globalThis.Teclas?.nome(k)||k;
 const input=()=>globalThis.__jogo?.via;
 R.useKey=()=>input()==='toq'?'Tap':input()==='pad'?(globalThis.Teclas?.nomeB?.('X')||'X'):key('F');
 R.oars=()=>input()==='toq'?'Drag up to speed up · Left or right to steer':input()==='pad'?'Left stick · Up for speed, left or right to steer':key('W')+' / '+key('S')+' · Speed   '+key('A')+' / '+key('D')+' · Steer';
 const roles=['Market steward','Bridge keeper','Basket maker','Net mender','Ferry hand','Water carrier','Dock scout','Trail keeper'];
 const tips=['The mechanic’s family meets at the Sui fountain.','Cross the east bridge for Pine Woods.','Three willow bundles make a shelter for the fry.','The floats lead back to the fishing net.','The timber pier is past the sorting belt.','The lantern marks the way home from the glacier.','The striped buoys mark the deep channel.','When a machine flashes red, dash out of its path.'];
 const seen=new WeakSet();
 R.trailTick=j=>{
  if(!j?.ficha?.threeKnocks)return;
  const crowd=j.S?.gente;
  if(crowd&&!seen.has(crowd)){
   crowd.forEach(({g},i)=>{if(g&&Object.isExtensible(g)){g.riverRole=i%roles.length;if(!['elowen','anwen','pip','farmer','tilda','maeve','bram','rowan'].includes(g.id))g.nome=roles[g.riverRole]}});
   seen.add(crowd);
  }
 };
 R.villageTip=g=>(g.nome||roles[g.riverRole]||'Villager')+' · '+(R.story.step>=19?'The ferry is back. My brother came home on it.':tips[g.riverRole]||'Follow the river marker.');
 R.trailSkills=f=>{
  const n=f.threeKnocks?.step||0;
  const card=([icon,name,line,req=0,region])=>'<div class="riverEntry">'+RiverArt.sprite(icon)+'<div><strong>'+name+'</strong><small>'+(req?(n>=req?'Active':region)+' · ':'')+line+'</small></div></div>';
  const group=(title,rows)=>'<h3>'+title+'</h3><div class="riverEntries">'+rows.map(card).join('')+'</div>';
  return '<div class="rola riverField" data-r="trail"><div class="riverSummary">'+RiverArt.sprite(72)+'<div><b>River scout</b><small>'+[4,9,15].filter(i=>n>=i).length+'/3 techniques learned</small></div></div>'+
   group('Field skills',[[88,key('LMB')+' · Chisel Strike','Chain close-range hits'],[89,key('RMB')+' · Ice Thrust','Lunge forward with your chisel'],[113,key('Q')+' · Frost Ring','4 m · Push back small machines and slow movement for 2s · 12s'],[10,key('1')+' · Berry Tonic','Restore 25% health · 10s'],[2,key('E')+' · Icebreak',(f.nv>=2?'':'Level 2 · ')+'Hit all machines within 3.5 m · 9s'],[103,key('Shift')+' · Glacier Slide','Evade a machine strike']])+
   group('Learned on the river',[[75,'Split Seam','+10% machine damage',4,'Free the mechanic'],[79,'Drive Finder','+15% against drive units',9,'Clear Mirror Lake'],[78,'Power Cut','+20% against machines below half health',15,'Stop the sorting belt']])+'</div>';
 };
 R.ledger=d=>{
  const bits=x=>(x||0).toString(2).split('1').length-1;
  const bottle=5*bits((d.paid>>>21)&31),willow=(d.paid&(1<<20))?40:0;
  const entries=[['Story',Math.max(0,(d.earned||0)-bottle-willow)],['Bottles',bottle],['Willow shelter',willow],['Coins picked up',d.picked||0],['Wallet',globalThis.__jogo?.ficha?.ouro||0]];
  return '<h3>'+(d.step===19?'Together in Yeti Square':'Trail record')+'</h3><div class="riverSummary"><div><b>Community · '+bits(R.campaign?.clean)+'/5 stretches</b><small>'+entries.map(([k,v])=>k+' '+v+' G').join(' · ')+'</small>'+(d.step===19?'<small>Market → Jobs for patrols. Return to the pier for another trip.</small>':'')+'</div></div>';
 };
})();

// Short synthesized Foley. The machine warning pitches follow their attack shape.
(()=>{
 const R=LofiRiver,last=new Map();
 let ctx,bus,noise;
 function unlock(){
  if(!window.AudioContext)return;
  if(!ctx){
   ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=Number(globalThis.__jogo?.op?.vol??1);bus.connect(ctx.destination);
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
   const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }
 for(const event of ['pointerdown','keydown'])document.addEventListener(event,unlock,{passive:true,capture:true});
 const cues={
  ram:[124,54,.36],saw:[520,270,.39],suction:[110,440,.55],press:[170,62,.27],cable:[740,260,.32],
  stop:[330,45,.6],strike:[96,38,.16],valve:[350,90,.42],rope:[165,320,.21],wood:[157,85,.2],
  splash:[1300,390,.38],bottle:[820,1240,.16],help:[285,580,.48],fall:[270,68,.46],board:[128,56,.28]
 };
 R.foley=name=>{
  if(!ctx||!cues[name]||document.hidden||ctx.state!=='running')return;
  const t=ctx.currentTime;if(t-(last.get(name)??-1)<.12)return;
  last.set(name,t);
  const [a,b,d]=cues[name];
  for(const hiss of [true,false]){
   if(name==='splash'&&!hiss)continue;
   const src=hiss?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain(),filter=ctx.createBiquadFilter();
   if(hiss){src.buffer=noise;filter.type='bandpass';filter.Q.value=.8}
   else src.type=name==='saw'?'sawtooth':'sine';
   const hz=hiss?filter.frequency:src.frequency;
   hz.setValueAtTime(a*(hiss?3:1),t);hz.exponentialRampToValueAtTime(b*(hiss?3:1),t+d);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(name==='splash'?.052:hiss?.087:.074,t+.012);
   g.gain.exponentialRampToValueAtTime(.0001,t+d);
   if(hiss)src.connect(filter).connect(g);else src.connect(g);
   g.connect(bus);src.start(t);src.stop(t+d+.01);
  }
 };
 const tick=R.trailTick;
 R.trailTick=j=>{
  tick(j);
  if(!ctx)return;
  bus.gain.value=document.hidden?0:Math.min(1,Math.max(0,Number(j?.op?.vol??1)));
 };
 document.addEventListener('visibilitychange',()=>{if(bus&&document.hidden)bus.gain.value=0});
})();
