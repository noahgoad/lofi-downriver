// Lofi soundscape. One soundtrack, filtered weather beds and short event layers.
(()=>{
 const vol={geral:.8,musica:.6,voz:.8},last=new Map(),stats={played:0,refused:0}
 let c,master,bed,wind,stream,music,noise,heat=0,hidden=false,cut
 function gain(dest,value){const g=c.createGain();g.gain.value=value;g.connect(dest);return g}
 const clamp=x=>Math.max(0,Math.min(1,Number(x)||0))
 function apply(){
  if(!c)return
  const t=c.currentTime
  master.gain.setTargetAtTime(clamp(vol.geral),t,.04)
  bed.gain.setTargetAtTime(clamp(vol.voz),t,.1)
  music.volume=clamp(vol.musica)*.42*clamp(vol.geral)
 }
 function wash(freq){
  const n=c.createBufferSource(),f=c.createBiquadFilter(),g=gain(bed,0)
  f.type='bandpass';f.frequency.value=freq;f.Q.value=.62
  n.buffer=noise;n.loop=true;n.connect(f).connect(g);n.start(0,Math.random()*2)
  return g.gain
 }
 function init(){
  if(!c){
   if(!window.AudioContext)return
   c=new AudioContext();master=gain(c.destination,0);bed=gain(master,0)
   cut=c.createBiquadFilter();cut.frequency.value=17000;cut.connect(master)
   noise=c.createBuffer(1,c.sampleRate*5,c.sampleRate)
   const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
   wind=wash(300);stream=wash(1800)
   music=new Audio('river-valley.ogg');music.loop=true;apply()
  }
  if(hidden||document.hidden)return
  if(c.state==='suspended')c.resume().catch(()=>{})
  if(music.paused&&music.volume)music.play().catch(()=>{})
 }
 function tick(){
  if(!c)return
  const j=globalThis.__jogo,h=j?.S?.hero,t=c.currentTime
  if(t<(tick.next||0))return
  tick.next=t+.3
  wind.setTargetAtTime(.083+.017*Math.sin(t*.72),t,.8)
  stream.setTargetAtTime(h?.agua ? 0.094:j?.S?.vila ? 0.013:.031,t,.44)
  const volume=clamp(vol.musica)*.42*clamp(vol.geral)*(heat>1 ? 0.65:1)
  music.volume+=(volume-music.volume)*.28
 }
 function play(key,pan=0,volume=1,pitch=1){
  if(!c||hidden||!key||c.state!=='running')return
  const t=c.currentTime,k=String(key),foot=/step|passo/.test(k),water=/swim|splash|agua|remo/.test(k)||foot&&globalThis.__jogo?.S?.hero?.agua
  if(t-(last.get(k)??-1)<(foot ? 0.19:.078)){stats.refused++;return}
  last.set(k,t);stats.played++
  const out=c.createStereoPanner();out.pan.value=Math.max(-1,Math.min(1,+pan||0));out.connect(cut)
  const v=clamp(volume)*(.9+Math.random()*.1)
  function layer(freq,end,duration,level,air=false,delay=0){
   const at=t+delay,s=air?c.createBufferSource():c.createOscillator(),g=gain(out,0)
   let f
   if(air){s.buffer=noise;const filter=c.createBiquadFilter();filter.type='bandpass';f=filter.frequency;s.connect(filter).connect(g)}
   else{f=s.frequency;s.connect(g)}
   const p=Math.max(.5,Math.min(2,+pitch||1))*(foot ? 0.89+.22*Math.random():1)
   f.setValueAtTime(freq*p,at);f.exponentialRampToValueAtTime(end*p,at+duration)
   g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level*v,at+.006);g.gain.exponentialRampToValueAtTime(.0001,at+duration)
   s.start(at,air?Math.random()*3:0);s.stop(at+duration+.01)
  }
  if(water){layer(850,3600,.32,.2,true);layer(340,720,.12,.036,false,.045)}
  else if(foot){layer(1200,320,.15,.17,true);layer(135,68,.09,.048)}
  else if(/dash|jump|slide|swing|golpe/.test(k))layer(3200,240,.32,.25,true)
  else if(/hurt|hit|land|boom|break|gelo|impact|dano/.test(k)){layer(168,41,.22,.22);layer(3700,440,.19,.27,true);layer(1740,810,.16,.036,false,.026)}
  else if(/xp|gold|coin|ouro|heal|level|cura|item/.test(k)){layer(780,990,.2,.04);layer(1490,1560,.22,.022,false,.042)}
  else if(/ui|menu|click|abrir|ok|select/.test(k)){layer(630,395,.085,.065);layer(3900,1300,.04,.06,true)}
  else{layer(540,230,.14,.081,true);layer(235,119,.1,.029)}
 }
 function hide(v){hidden=v;if(!c)return;if(v){music.pause();c.suspend().catch(()=>{})}else init()}
 document.addEventListener('visibilitychange',()=>hide(document.hidden))
 const off=()=>false
 globalThis.Sfx={init,vol,apply,tick,play,toca:play,hide,stats,names:[],heat:x=>heat=x,
  muffle:on=>{if(c)cut.frequency.setTargetAtTime(on?920:17000,c.currentTime,.08)},
  agora:()=>c?.currentTime||0,estado:()=>({ctx:c?.state,musica:music?.currentTime}),bases:{T:{},MUS:{},ARQ:{},POR_ZONA:{},AMB:{},VOZ:{}},
  tem:off,temM:off,prepara:off,diz:off,compasso:()=>null,tempo:off,emParte:off,lugar:off,duck:off,bicho:off,sinal:off,graca:off,envolve:off,aquece:off,anima:off,mem:()=>[0,0],traz:async()=>null,prontos:()=>0,larga:off, posM:()=>-1,zeraM:off}
})()
