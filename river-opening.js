// Himalayan Pass is the tutorial. Quest progress is owned by story, never by the guide.
(()=>{
 const R=LofiRiver
 let data,commit,card,frame='',last=0,active=false
 const now=()=>performance.now()
 const still=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 function hide(){
  if(card)card.hidden=true
  document.body.classList.remove('riverPrologue','riverLesson')
  R.glacier?.hide();active=false;frame=''
 }
 function bind(d,src,save){
  hide();R.glacier?.reset();data=d;commit=save;last=0
  d.skipGuide=!!src?.skipGuide
  d.sawBend=!!(src?.sawBend||d.step||d.skipGuide)
  cut(d.sawBend?'':'frozen')
 }
 function dismiss(){
  if(!data||!active)return
  if(!phase)data.skipGuide=true
  finish()
 }
 function mount(){
  if(card)return
  card=document.createElement('section')
  card.id='bendGuide';card.className='thawPanel'
  card.innerHTML='<header><strong></strong><span></span><button type="button"></button></header><div role="status"></div>'
  for(const k of ['pointerdown','mousedown','touchstart','click'])card.addEventListener(k,e=>e.stopPropagation())
  card.querySelector('button').onclick=dismiss
  card.lastChild.onclick=()=>{if(phase)interact();else if(R.story.target(globalThis.__jogo.S.hero)?.near)R.story.use()}
  card.lastChild.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();card.lastChild.click()}}
  document.body.append(card)
 }
 function show(title,n,keys,line,mode='guide'){
  mount();active=true;card.hidden=false
  const id=[title,n,keys,line,mode].join('|')
  if(frame===id)return
  frame=id;card.style?.setProperty('--done',n/6*100+'%');card.dataset.mode=mode;card.dataset.speaker=title;card.dataset.scene=phase;card.dataset.lesson=String(n)
  document.body.classList.toggle('riverPrologue',mode==='scene')
  document.body.classList.toggle('riverLesson',mode!=='scene')

  const [head,body]=card.children
  head.children[0].textContent=title
  head.children[1].textContent=n?n+' of 6':''
  head.lastChild.textContent=mode==='scene'?'Skip intro':'Skip guide'
  body.replaceChildren()
  const actionable=phase==='trail'||(phase==='frozen'&&keys.length>0)||phase==='return'||(!phase&&[2,3,6].includes(n)&&keys[0]===R.useKey())
  body.classList.toggle('actionable',actionable)
  body.tabIndex=actionable?0:-1
  body.setAttribute('role',actionable?'button':'status')
  if(mode==='scene'&&['Lofi','Scout','Mechanic'].includes(title)){
   const pic=document.createElement('i')
   pic.className='speakerFace'
   pic.setAttribute('aria-hidden','true')
   body.append(pic)
  }
  for(const key of keys){
   const k=document.createElement('kbd');k.textContent=key;body.append(k)
  }
  const text=document.createElement('span');text.textContent=line;if(mode==='scene')text.dataset.name=title;body.append(text)
 }
 function update(j,ready){
  const h=j?.S?.hero,t=now(),i=data?.step
  if(!ready||!h||document.hidden||!data||data.skipGuide||i>=4||R.campaign?.down||R.market?.active||Math.abs(h.x-R.X)>90){
   last=0;if(active)hide();return
  }
  const dt=last?Math.min(phase==='answer'||phase==='notice'?1:.35,(t-last)/1000):0;last=t
  if(phase&&i>=(phase==='frozen'||phase==='thaw'?1:3))finish()
  if(phase){scene(dt);return}
  const a=R.story.target(h)
  if(!a||a.action==null){hide();return}
  const touch=j.via==='toq',pad=j.via==='pad',key=k=>globalThis.Teclas?.nome(k)||k
  const walk=touch?['Drag']:pad?['Left stick']:['W','A','S','D'].map(key)
  const use=[R.useKey()]
  if(i===0&&!a.near)return show('Walk',1,walk,'Walk to the lantern in the snow.')
  if(i===0)return show('Pick up',2,use,'Lift the lantern.')
  if(i===1)return show('Missing',3,a.near?use:walk,a.near?'Read the rescue notice.':'Approach the noticeboard.')
  if(i===2&&!R.combat.done(2)){
   const enc=R.combat.current
   if(!enc)return show('The pass',4,walk,'Go down the steps to the mechanic.')
   if(enc.list.some(f=>!f.gone&&f.action==='warn'))
    return show('Glacier Slide',5,touch?['Slide']:pad?['Dash']:[key('Shift')],'Dodge out of the red area.')
   return show('Chisel Strike',5,touch||pad?['Attack']:[key('LMB')],'Get close and hit the snowplough.')
  }
  return show('Rescue',6,a.near?use:walk,i===2?(a.near?'Lock the blade in the green zone.':'Approach the plough.'):(a.near?'Open the safety cage.':'Reach the cage.'))
 }
 let phase='',age=0,halo
 const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 function install(T,parent){
  R.glacier?.install(T,parent)
  halo=new T.Mesh(new T.RingGeometry(.86,.93,32),new T.MeshBasicMaterial({color:0xffdc80,transparent:true,depthWrite:false,side:T.DoubleSide}))
  halo.rotation.x=-Math.PI/2;parent.add(halo);halo.visible=false
 }
 function cut(next){
  phase=next;age=0;frame=''

 }
 function finish(){cut('');data.sawBend=true;hide();commit(true)}
 function interact(){
  if(!active||!phase)return false
  if(phase==='frozen'&&age>=4.8){cut('thaw')}
  else if(phase==='trail'&&age>.23){if(R.glacier.advance())cut('cross');else age=0}
  else if(phase==='return')finish()
  return true
 }
 function notice(){
  if(data.skipGuide||!active)return
  cut('notice');last=now()
 }
 function pose(H){
  const h=globalThis.__jogo.S.hero
  if(halo){
   const a=active&&!phase&&data.step<2&&R.story.target(h)
   halo.visible=!!a&&!a.near&&a.x!=null
   if(halo.visible){
    halo.position.set(a.x-R.X,R.level(a.x-R.X,a.z)+.07,a.z)
    halo.scale.setScalar(.92+.075*Math.sin(now()*.004));halo.material.opacity=.82
   }
  }
  if(active&&R.glacier?.pose(H,phase,age,still()))return
  const wake=active&&(phase==='frozen'||phase==='thaw'),t=phase==='thaw'?Math.max(0,age-(R.glacier?.breakAt||0)):0
  if(!active||!phase||!H?.J)return
  const j=H.J,k=wake?1-smooth(t/1.25):0,burst=wake?Math.sin(Math.PI*smooth(Math.sqrt(t/.89))):0
  H.root.rotation.y=H.va=(wake?.22+2.92*smooth((t-1)/1.2):Math.atan2(R.X-34.9-h.x,-34.5-h.z))+(H.yaw||0)
  const wind=phase==='thaw'&&!still()?smooth(age/1.1)*(1-smooth(t/.16)):0
  j.torso.rotation.x=.24*k-.18*burst+.27*wind
  j.head.rotation.x=-.13*k-.24*burst+.22*wind
  j.head.rotation.z=phase==='return'?-.15:0
  for(const s of ['L','R']){
   j['arm'+s].rotation.x=-.62*k-.34*burst
   j['arm'+s].rotation.z=(s==='L'?1:-1)*(.14+1.2*burst)
   j['fore'+s].rotation.x=-1.28*k
  }
 }
 function mechanic(rig){
  if(!active||phase!=='answer')return false
  rig.root.rotation.y=-.5
  rig.J.armR.rotation.z=-2.35+.28*Math.sin(age*6)
  rig.J.foreR.rotation.x=-.58
  return true
 }
 function camera(x,y,z,v,hx,hz){
  const normal=[x,y,z,v]
  if(!active||!phase||Math.abs(hx-R.X)>90)return normal
  if(R.glacier?.ready&&['frozen','thaw','trail','cross'].includes(phase))return R.glacier.camera(phase,age,still())
  const shot=(a,b,height,span)=>[R.X+a,R.level(a,b)+height,b,span]
  const hero=shot(hx-R.X,hz,.85,5.15),board=shot(-35.4,-34,.87,5.6)
  const mix=(a,b,u)=>a.map((n,i)=>n+(b[i]-n)*smooth(u))
  if(phase==='frozen')return still()?hero:mix(shot(-41,-36.8,1.15,9),hero,age/2.45)
  if(phase==='thaw')return still()?hero:mix(hero,normal,(age-1.05)/2.45)
  if(phase==='notice')return board
  if(phase==='answer')return shot(-30.5,-21.55,1,5.6)
  return still()?normal:mix(board,normal,age/1.75)
 }
 function scene(dt){
  // Preserve the impact frame even if shader compilation stalls the first draw.
  const impact=R.glacier?.breakAt
  if(phase==='thaw'&&impact){
   dt=Math.min(dt,.07)
   if(age<impact)dt=Math.min(dt,impact-age)
  }
  const previous=age
  age+=dt
  R.glacier?.tick(dt,phase,age,show)
  if(phase==='trail')return
  if(phase==='cross'){
   show('',0,[],'','scene')
   if(age>.65)finish()
   return
  }
  if(phase==='frozen'){
   if(age<4.8)show('Himalayas',0,[],'For millennia, Lofi slept beneath this glacier.','scene')
   else show('Himalayas',0,[R.useKey()],'Break free','scene')
   const rise=still()?smooth((age-.45)/1.6):smooth((age-.48)/3.4)
   card.style?.setProperty('--day',String(rise))
   card.style?.setProperty('--black',String(still()?1-rise:1-smooth((age-.47)/.16)))
   card.style?.setProperty('--label',String(smooth((age-2.92)/.6)))
  }else if(phase==='thaw'){
   const hit=R.glacier?.breakAt||0
   if(previous<hit&&age>=hit)R.foley?.('strike')
   if(age<hit+.32)show('',0,[],'','scene')
   else show('Lofi',0,[],'I can feel the sun.','scene')
   if(age>2.65+hit){if(R.glacier?.ready)cut('trail');else finish()}
  }else if(phase==='notice'){
   show('Missing',0,[],'Missing since the thaw. Last seen by the snowplough.','scene')
   if(age>2.65)cut('answer')
  }else if(phase==='answer'){
   show('Mechanic',0,[],'Up here! Watch the blade!','scene')
   if(age>2.45)cut('return')
  }else if(phase==='return'){
   show('Lofi',0,[R.useKey()],'I see you. Hang on.','scene')
   if(age>3)finish()
  }
 }
 R.opening={input(i){if(phase==="trail")R.glacier.input(i)},get speed(){return active&&phase==="trail"?R.glacier.speed:0},install,bind,update,camera,pose,mechanic,interact,notice,get active(){return active},get locked(){return active&&!!phase},get answering(){return active&&phase==='answer'}}
})()
