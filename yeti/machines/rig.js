// Coordinates measured on each normalized Tripo mesh, facing +Z.
(()=>{
 const maps=new Map(),names=['Snowplough','Snow Brush','Ice Drill','Timber Cutter','Snare Setter','Survey Drone','Lake Dredger','Marker Buoy','Net Skimmer','Baling Press','Sorting Cart','Bottle Grabber','Salvage Tug','Harbour Drone','Cable Tender']
 const lengths=[2.84,2.18,2.1,3.44,2.2,2.17,2.84,1.86,2.38,2.75,1.91,2.23,3.72,2.52,2.15]
 const decode=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)
 const sat=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=sat(x),x*x*(3-2*x))
 function texture(T,k){
  if(!maps.has(k)){
   const map=new T.TextureLoader().load('yeti/machines/'+k+'.webp')
   map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   maps.set(k,map)
  }
  return maps.get(k)
 }
 function make(T,parent,id){
  const [sheet,p,u,n,t,hard]=RiverMeshes[id],g=new T.BufferGeometry(),pos=decode(p,Float32Array)
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('normal',new T.BufferAttribute(decode(n,Int8Array),3,true))
  g.setAttribute('uv',new T.BufferAttribute(decode(u,Float32Array),2))
  g.setIndex(new T.BufferAttribute(decode(t,Uint16Array),1));g.computeBoundingBox()
  const mat=new T.MeshLambertMaterial({map:texture(T,sheet)}),m=new T.SkinnedMesh(g,mat)
  m.name=names[id];m.castShadow=m.receiveShadow=true;m.frustumCulled=false
  const rigid=hard&&decode(hard,Uint8Array)
  const bones=[],drivers=[],indices=new Uint16Array(pos.length/3*4),weights=new Float32Array(indices.length)
  function joint(name,x,y,z,mask,move){
   const b=new T.Bone(),j=bones.length;b.name=name;b.position.set(x,y,z)
   ;(bones[0]||m).add(b);bones.push(b)
   if(!j)return
   drivers.push(s=>{b.position.set(x,y,z);b.rotation.set(0,0,0);move(b,s)})
   for(let i=0,k=0;i<pos.length;i+=3,k+=4){
    const w=rigid?+(rigid[i/3]===j):smooth(mask(pos[i],pos[i+1],pos[i+2]))
    if(w>weights[k+1]){weights[k+1]=w;indices[k+1]=j}
   }
  }
  joint('Chassis',0,0,0)
  const {sin,cos,abs,hypot}=Math
  function pair(fn){for(const d of [-1,1])fn(d)}
  switch(id){
   case 0:
    joint('Plough hinge',0,-.13,.13,(x,y,z)=>Math.min((z-.145)*10,(-y+.045)*12),(b,s)=>{b.rotation.x=-.32*s.load+.08*s.strike-.025*s.wave;b.position.z+=.028*s.strike})
    break
   case 1:
    joint('Brush axle',0,-.165,.333,null,(b,s)=>b.rotation.x=s.spin)
    break
   case 2:
    joint('Auger',0,-.11,-.017,null,(b,s)=>{b.rotation.y=s.spin;b.position.y+=.024*(s.load+1-s.strike)})
    break
   case 3:
    for(const [name,x,y,z,ax,ay,az] of [['Left disc',-.433,.042,.13,-.974,.038,.223],['Right disc',.35,.022,-.041,.68,0,-.733]]){
     const axis=new T.Vector3(ax,ay,az).normalize()
     joint(name,x,y,z,null,(b,s)=>b.setRotationFromAxisAngle(axis,s.spin*Math.sign(x)))
    }
    break
   case 4:
    pair(d=>joint('Snare jaw '+d,.015,-.092,.30,(x,y,z)=>Math.min((z-.27)*16,(x-.015)*d*42),(b,s)=>b.rotation.y=d*(.32*s.load-.21*s.strike+.05*s.wave)))
    break
   case 5:
    pair(d=>joint('Fan pod '+d,.17*d,.055,0,(x)=> (x*d-.135)*13,(b,s)=>b.rotation.x=.07*s.wave+.185*s.load-.23*s.strike))
    break
   case 6:
    joint('Intake',.031,-.13,.32,null,(b,s)=>b.rotation.z=-s.spin)
    break
   case 7:
    joint('Signal tower',0,.04,0,(x,y)=>(y-.015)*6,(b,s)=>{b.rotation.z=.08*s.wave+.14*s.load;b.position.y+=.054*s.strike})
    break
   case 8:
    joint('Net scoop',0,-.066,.21,(x,y,z)=>(z-.22)*9,(b,s)=>b.rotation.x=-.32*s.load+.18*s.strike+.04*s.wave)
    break
   case 9:
    joint('Upper press',0,.074,.235,(x,y,z)=>Math.min((z-.08)*7,(y+.072)*12,(.32-abs(x))*15),(b,s)=>b.position.y+=.035*s.load-.073*s.strike+.008*s.wave)
    break
   case 10:
    joint('Hopper',0,.022,-.22,(x,y)=>(y+.015)*10,(b,s)=>b.rotation.x=-.123*s.load+.14*s.strike+.024*s.wave)
    break
   case 11:
    pair(d=>joint('Grabber '+d,0,-.084,0,(x,y)=>Math.min((-y-.054)*22,d*x*41),(b,s)=>b.rotation.z=d*(.18*s.load-.185*s.strike+.055*s.wave)))
    break
   case 12:
    joint('Tow boom',0,.037,-.16,(x,y,z)=>Math.min((-z-.135)*14,(y+.03)*16),(b,s)=>b.rotation.x=.31*s.load-.24*s.strike+.035*s.wave)
    break
   case 13:
    pair(d=>joint('Wing '+d,.13*d,.015,0,x=>(x*d-.115)*12,(b,s)=>b.rotation.z=d*(.108*sin(s.time*9)+.34*s.load-.46*s.strike)))
    break
   case 14:
    pair(d=>joint('Outrigger '+d,d*.24,-.092,0,(x,y)=>Math.min((-y-.062)*11,(x*d-.21)*10),(b,s)=>{
     b.rotation.x=d*.29*sin(s.walk)*s.speed;b.position.y+=.042*Math.max(0,d*cos(s.walk))*s.speed+.024*s.load
     b.rotation.z=d*(.11*s.load-.16*s.strike)
    }))
  }
  for(let k=0;k<weights.length;k+=4)weights[k]=1-weights[k+1]
  g.setAttribute('skinIndex',new T.BufferAttribute(indices,4));g.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
  m.bind(new T.Skeleton(bones))
  const length=lengths[id],ground=-g.boundingBox.min.y*length
  m.scale.setScalar(length);m.position.y=ground;parent.add(m)
  const air=[2,5,11,13].includes(id),boat=[7,8,12].includes(id)
  let spin=0,walk=0,lastX,lastZ,speed=0
  function pose(f,time,dt){
   const moving=lastX!=null&&dt>0?Math.min(.32,hypot(f.x-lastX,f.z-lastZ)):0
   lastX=f.x;lastZ=f.z;walk+=moving*5;speed+=(sat(moving/(dt*1.7+.00001))-speed)*sat(dt*12)
   const warn=f.action==='warn',hit=f.action==='release',phase=hit?sat(1-f.wait/.38):0
   const load=warn?smooth(1-f.wait/f.dur):hit?1-smooth(phase*4):0
   const strike=smooth(phase*4)*(1-smooth((phase-.27)/.73))
   const wave=sin(time*3+id),flash=f.flash>0?1:0
   spin+=dt*(id===1?2+speed*6:3.2)*(1+load*2.6+strike*3)
   const state={load,strike,spin,walk,speed,wave,time}
   for(const drive of drivers)drive(state)
   parent.position.y=air?.93+.125*wave+.24*load-.54*strike:boat?.062+.045*wave:.018+.025*speed*abs(sin(walk))
   parent.rotation.x=(air?.11*speed:boat?.033*wave:.016*speed*sin(walk))-.064*load+.093*strike
   parent.rotation.z=(air?.061:boat?.039:.011)*wave+.072*flash*sin(time*62)+.012*load*sin(time*41)
   mat.emissive.setRGB(.52*flash+.28*load,.37*flash+.039*load,.26*flash)
   return parent.position.y
  }
  return {m,pose,top:ground+g.boundingBox.max.y*length}
 }
 globalThis.RiverRig={make,preload(T){for(let i=0;i<5;i++)texture(T,i)}}
})()
