// Lofi watershed. Positions are local to the watershed parent, even in town.
(()=>{
 const R=LofiRiver,TAU=2*Math.PI
 let T,parent,clock=0,levelTimer
 const live=[],cache=new Map()
 function mat(color,glow=false){return new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide,blending:glow?T.AdditiveBlending:T.NormalBlending})}
 function mesh(g,geo,c,add=false){
  const m=new T.Mesh(geo,mat(c,add));g.add(m);m.renderOrder=4;return m
 }
 // A crescent with a tapered tail and a sharp white leading edge.
 function ribbon(radius,width,span){
  const xyz=[],ix=[]
  for(let i=0;i<=40;i++){
   const u=i/40,a=(u-.5)*span,w=width*Math.sin(Math.PI*u)**.64
   for(const r of [radius-w,radius])xyz.push(r*Math.sin(a),0,r*Math.cos(a))
   if(i){const n=i*2;ix.push(n-2,n-1,n,n,n-1,n+1)}
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(ix);return geo
 }
 function init(three,g){
  T=three;parent=g;live.length=0;cache.clear();clock=0
 }
 function style(){
  if(document.getElementById('iceRank'))return
  const e=document.createElement('aside')
  e.id='iceRank';e.hidden=true;e.setAttribute('role','status')
  e.innerHTML='<i>✦</i><div>LEVEL UP<strong></strong></div><i>✦</i>'
  const sheet=document.createElement('style')
  sheet.textContent=`
  #iceRank{position:fixed;top:1%;left:50%;transform:translateX(-50%);z-index:180;pointer-events:none;text-align:center;color:#ffde88;letter-spacing:3px;font-weight:bold;font-size:13px}
  #iceRank:not([hidden]){display:flex;align-items:center;justify-content:space-around;width:276px;padding:10px 16px;animation:riseGlacier 2.6s both;clip-path:polygon(0 50%,8% 0,92% 0,100% 50%,92% 100%,8% 100%);background:linear-gradient(#fff2ab 0 3%,#318ca7 3% 8%,#113a55 8%,#0a1834 85%,#276880 93%,#ffcf66 93%)}
  #iceRank strong{display:block;font-size:17px;letter-spacing:1px;color:#edffff;text-shadow:0 3px #005783}
  #iceRank i{font:28px Georgia;color:#8afaff;text-shadow:0 0 10px #38cee9}
  @keyframes riseGlacier{0%{opacity:0;transform:translate(-50%,20px) scale(.82)}14%,78%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-24px)}}


  `
  document.head.append(sheet);document.body.append(e)
 }
 function heavyCue(type){
  if(type==='level'||type==='heal')return type
  if(type==='heavy'||type==='frost'||type==='break')return 'break-'+type
  if(['dash','slash','thrust','cable'].includes(type))return 'swing-'+type
  return 'impact-'+type
 }
 function emit(type,x,y,z,r,ang=0,color=0x35deff,dir=1){
  if(!parent)return
  const slash=type==='slash'||type==='heavy',up=type==='heal'||type==='level',dash=type==='dash'||type==='thrust',line=type==='ram'||type==='cable',ice=type==='frost'||type==='break'
  const key=type
  const hero=globalThis.__jogo?.S?.hero
  const dx=x-(hero?.x??x),distance=Math.hypot(dx,z-(hero?.z??z))
  if(distance<17)globalThis.Sfx?.play?.(heavyCue(type),dx/10,(1-distance/18)*.85)
  let pool=cache.get(key)
  if(!pool)cache.set(key,pool=[])
  let g=pool.find(a=>!a.visible)
  if(!g){
   if(pool.length>=5)return
   g=new T.Group();pool.push(g);parent.add(g)
   for(let i=0;i<6;i++){
    const arc=mesh(g,ribbon(1-i%3*.076,[.042,.23,.33][i%3],slash?2.52:line||dash?.5:2.94),0xffffff,i%3===2)
    arc.renderOrder=i%3?4:5
   }
   const geo=up?new T.BoxGeometry():new T.OctahedronGeometry()
   for(let i=0;i<(ice||up?24:14);i++)mesh(g,geo,color)
  }
  g.visible=true;g.position.set(x-R.X,y,z);g.rotation.set(0,ang,0)
  g.children.forEach((m,k)=>{m.material.color.set(k<6?(k%3?color:0xf2ffff):k%3?color:type==='level'?0xffc347:0xf4ffff)})
  live.push({g,type,r,age:0,dur:up?type==='level'?1.62:1.04:slash?.31:dash?.32:ice?.68:.47,slash,up,dash,line,ice,dir})
 }
 function tick(t){
  const dt=Math.min(.09,Math.max(0,t-clock));clock=t
  for(let i=live.length-1;i>=0;i--){
   const {g,type,r,dur,slash,up,dash,line,ice,dir}=live[i],u=(live[i].age+=dt)/dur
   if(u>=1){g.visible=false;live.splice(i,1);continue}
   const s=Math.sin(Math.PI*u),e=1-(1-u)**3,spin=type==='saw'||type==='suction',inward=type==='suction'
   const size=r*(inward?1-u:up?.86+.14*s:slash?1:e)
   g.children.forEach((m,k)=>{
    const j=k-6,a=j*2.4+(spin?u*5:up?u*2:0),side=k<3?1:-1
    m.material.opacity=Math.min(1,s*2)*(k<6?[1,.78,.28][k%3]:1-u*u)
    if(k<6){
     m.rotation.order='YXZ'
     m.rotation.set(0,side*1.55+u*(spin?5:2),0)
     m.position.set(0,up?(k<3?0:u*1.8):.04,0)
     m.scale.setScalar(size)
     if(slash){
      m.rotation.set(0,(e-.5)*dir*2.32-(side<0?.43*dir:0),dir*(type==='heavy'?.87:.24))
      m.scale.setScalar(size*(side<0?.78:1))
     }else if(line||dash){
      m.rotation.y=side*1.57;m.scale.set(r*(dash?.28:.85),1,r*2.8)
      m.position.z=(type==='dash'?-1:1)*r*e
     }
     return
    }
    const b=j%5*.12+.48,d=size*b
    m.position.set(Math.sin(a)*d,s*(.36+b),Math.cos(a)*d)
    m.rotation.set(-.64+u,a,u)
    m.scale.set(.065,.12,.32*s+.02)
    if(type==='saw'){
     m.position.set(size*Math.sin(a),.27+s*.21,size*Math.cos(a))
     m.rotation.set(0,a+.78,0);m.scale.set(.086,.088,s*r*.24)
    }else if(type==='suction'){
     const phi=a-11*u
     m.position.set(size*Math.sin(phi),.11+u*u*1.6,size*Math.cos(phi))
     m.rotation.set(u*.78,phi+1.57,0);m.scale.set(.075,.085,.6*s)
    }else if(type==='press'){
     m.position.set(Math.sin(a)*r*b,(1-e)*2.3+.08,Math.cos(a)*r*b)
     m.rotation.set(0,a,0);m.scale.set(.16,s*.74,.16)
    }else if(type==='thrust'){
     m.position.set(.31*Math.sin(a),.15*Math.cos(a),r*e*b)
     m.rotation.set(0,0,0);m.scale.set(.058,.071,.8*s)
    }else if(up){
     const v=(u+j*.17)%1,phi=Math.floor(j/2)*2.4+u*2
     m.position.set(.78*r*Math.sin(phi),v*(type==='level'?3.75:2.1),.78*r*Math.cos(phi))
     m.rotation.set(0,0,type==='level'?.785:0)
     const q=.064*s
     m.scale.set(q*(j%2?1:3),q*(j%2?3:1),q)
    }else if(ice){
     const spike=Math.sin(Math.PI*Math.max(0,(u-.018*(j%9))/.99))
     m.position.y=spike*b*.69;m.rotation.set(type==='break'?.68:.28,a,0)
     m.scale.set(.19*spike,spike*b*(type==='break'?1.54:.94),.21*spike)
    }else if(line||dash){
     m.position.set(Math.sin(a)*r*(dash?.3:.68),.12+s*(j%3)*.2,(dash?-1:1)*r*b*e)
     m.rotation.set(0,0,0);m.scale.set(.055,.065,.49*s)
    }
   })
  }
 }
 function event(e,h){
  if(!parent||!h)return false
  if(e.k==='nivel'){
   style();const el=document.getElementById('iceRank')
   el.hidden=true;void el.offsetWidth;el.querySelector('strong').textContent='Lv. '+e.nv+'  ·  '+(e.nv===2?'Icebreak':'HP restored');el.hidden=false
   clearTimeout(levelTimer);levelTimer=setTimeout(()=>el.hidden=true,2650)
   emit('level',h.x,h.y+.12,h.z,1.32,0,0xffce52);return true
  }
  if(e.k==='cura'){if(e.n>0)emit('heal',h.x,h.y+.09,h.z,.98,0,0x47ffad);return true}
  if(e.k==='dash'){emit('dash',h.x,h.y+.22,h.z,2.5,e.ang,0x75dfff);return true}
  if(e.k==='parry'||e.k==='perfect'){emit('frost',h.x,h.y+.05,h.z,1.6,h.ang,0xffde79);return true}
  if(e.k==='hurt')emit('hurt',h.x,h.y+.48,h.z,.86,0,0xff7660)
  return e.k==='swing'||e.k==='nivelc'||e.k==='hit'&&e.f?.riverUnit
 }
 R.iceFX={init,event,emit,tick,style}
})()
