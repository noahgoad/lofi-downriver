// Lofi. Coordinates in the asset library are relative to standing height.
(()=>{
let T,world
const pack=globalThis.YetiPack,geos=new Map(),mats=new Map(),objects=[],rigs=[],statics=[]
const clamp=x=>Math.max(0,Math.min(1,x))
// Match the world toon ramp. Keep mipmaps for distant silhouettes and
// filter inside the texel footprint before quantizing the color. Mark actors for Pixel's depth-aware outline.
let ramp
function toon(map,actor=false){
 if(!ramp){
  ramp=new T.DataTexture(new Uint8Array([0,0,95,200,255]),5,1,T.RedFormat)
  ramp.magFilter=ramp.minFilter=T.NearestFilter;ramp.needsUpdate=true
 }
 const mat=new T.MeshToonMaterial({gradientMap:ramp,side:T.DoubleSide,map})
 if(map){
  map.magFilter=T.NearestFilter;map.minFilter=T.LinearMipmapLinearFilter;map.anisotropy=4
  mat.color.setRGB(...(actor?[.94,1.03,1.23]:[.76,.84,.96]))
  mat.emissiveMap=map
  mat.emissive.setRGB(...(actor?[.18,.21,.31]:[.04,.047,.066]))
 }else mat.vertexColors=true
 mat.customProgramCacheKey=()=>actor?'watershed-cast-2':map?'watershed-site-2':'watershed-wood-2'
 mat.onBeforeCompile=shader=>{
  if(map)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 pigment=texture2D(map,vMapUv,-.48).rgb;
   float lightness=dot(pigment,vec3(.299,.587,.114));
   pigment=max(vec3(0.),mix(vec3(lightness),pigment,1.15));
   // Quantize in perceptual space, so dark wood and fur keep shadow detail.
   vec3 ink=floor(sqrt(pigment)*20.+.5)/20.;
   diffuseColor.rgb*=ink*ink;
  `)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight/=1.+.21*max(vec3(0.),outgoingLight-.42);
   vec3 band=floor(sqrt(max(outgoingLight,vec3(0.)))*24.+.5)/24.;
   outgoingLight=band*band;
   #include <opaque_fragment>
   ${actor?'gl_FragColor.a=.75;':''}
  `)
 }
 return mat
}

function geometry(name){
 if(geos.has(name))return geos.get(name)
 const [sheet,kind,b,p,u,t]=pack[name],g=new T.BufferGeometry()
 for(const [k,a,n] of [['position',p,3],['uv',u,2]])g.setAttribute(k,new T.Float32BufferAttribute(a.map(v=>v*.00001),n))
 g.setIndex(t);g.computeVertexNormals();g.computeBoundingBox()
 if(!mats.has(sheet)){
  // Original GLB albedo. Keep a smaller atlas for constrained touch devices.
  const compact=globalThis.matchMedia?.('(pointer:coarse)').matches&&navigator.deviceMemory<=4
  const map=new T.TextureLoader().load('yeti/'+sheet+(compact?'.webp':'.jpg'))
  map.flipY=false;map.colorSpace=T.SRGBColorSpace
  mats.set(sheet,toon(map,kind!=='prop'))
 }
 geos.set(name,g);return g
}
function model(name,parent,skin=false){
 const g=geometry(name),base=mats.get(pack[name][0])
 let mat=base
 if(globalThis.LofiLighting&&pack[name][1]==='prop'){
  if(!mats.has(name))mats.set(name,LofiLighting.material(T,name,base.map))
  mat=mats.get(name)
 }
 const m=new (skin?T.SkinnedMesh:T.Mesh)(g,mat)
 m.name=name;m.receiveShadow=m.castShadow=true;parent.add(m)
 return m
}
function site(name,x,z,width,depth,angle=0,height=Infinity,dy=0){
 const m=model(name,world),size=m.geometry.boundingBox.getSize(new T.Vector3())
 const scale=Math.min(width/size.x,depth/size.z,height)
 m.scale.setScalar(scale);m.rotation.y=angle;m.position.set(x,yetiGround(x,z)+dy,z)
 if(scale>1.95&&width>2)m.userData.cover={w:size.x*scale/2,h:size.y*scale,d:size.z*scale/2,solid:m.material}
 statics.push(m);objects.push(m);return m
}
function rig(name,parent,h,manual=false){
 const root=new T.Group(),m=model(name,root,true),J={},centers={},list=[],ids={}
 const size=m.geometry.boundingBox.getSize(new T.Vector3()),w=size.x,d=size.z
 function joint(k,p,x,y,z){
  const b=J[k]=new T.Bone();ids[k]=list.length;list.push(b);b.name=k
  const c=centers[k]=new T.Vector3(x*w,y,z*d);b.position.copy(c)
  if(p)b.position.sub(centers[p])
  ;(J[p]||m).add(b)
 }
 const npc=pack[name][1]==='npc',bird=['Duck','Swan','Owl','Seagull'].includes(name),fish=name==='Fish',crab=name==='Crab',seal=name==='Seal'
 const human=npc&&[5,15].includes(pack[name][0])
 const young=name==="Junior",head=human?.77:young?.545:.71,hip=human?.46:young?.313:.415,leg={Deer:.45,Wolf:.42,HighlandYak:.29,Yak:.33,Goat:.4,Hare:.24,Fox:.31,Otter:.27,Beaver:.21,Squirrel:.18}[name]||.3
 joint('hips',null,0,npc?hip:.44,0)
 joint('torso','hips',0,npc?hip+.09:.49,npc?0:.06)
 joint('head','torso',0,npc?head:bird?.65:crab?.6:.58,npc?0:bird?.12:.23)
 if(!npc)joint('tail','hips',0,.44,-.27)
 for(const s of [-1,1]){
  const a=s>0?'L':'R'
  if(npc){
   joint('arm'+a,'torso',s*.212,head-.044,0);joint('fore'+a,'arm'+a,s*.316,human?.54:young?.38:.487,0);joint('hand'+a,'fore'+a,s*.395,human?.425:young?.268:.335,0)
   joint('leg'+a,'hips',s*.145,hip,0);joint('shin'+a,'leg'+a,s*.16,hip*.53,0);joint('foot'+a,'shin'+a,s*.18,.09,0)
  }else if(!fish){
   joint('arm'+a,'torso',s*(bird?.19:crab?.26:.2),bird?.56:crab?.42:leg,bird?0:.22)
   joint('leg'+a,'hips',s*.18,bird?.25:leg,bird?0:-.23)
  }
 }
 const g=m.geometry
 if(!g.attributes.skinIndex){
  const idx=[],weights=[],p=g.attributes.position
  // Separate fingers from the neighbouring fur by connectivity below the armpit.
  // Weld coincident UV seam vertices for classification only.
  const armMask=new Int8Array(p.count),cut=human?.55:young?.377:.51
  if(npc){
   const ids=new Map(),links=Array.from({length:p.count},()=>[]),tri=g.index.array
   function join(a,b){links[a].push(b);links[b].push(a)}
   for(let i=0;i<p.count;i++){
    const key=[p.getX(i),p.getY(i),p.getZ(i)].join(',')
    if(ids.has(key))join(i,ids.get(key));else ids.set(key,i)
   }
   for(let i=0;i<tri.length;i++)join(tri[i],tri[i%3===2?i-2:i+1])
   const seen=new Set()
   for(let i=0;i<p.count;i++){
    if(seen.has(i)||p.getY(i)>cut)continue
    const part=[i];seen.add(i)
    let x=0
    for(const v of part){
     x+=Math.abs(p.getX(v))/w
     for(const j of links[v])if(!seen.has(j)&&p.getY(j)<=cut){part.push(j);seen.add(j)}
    }
    for(const v of part)armMask[v]=x/part.length>.285?1:-1
   }
  }
  const mix=(a,b,q)=>{q=clamp(q);q=q*q*(3-2*q);idx.push(ids[a],ids[b],0,0);weights.push(1-q,q,0,0)}
  for(let i=0;i<p.count;i++){
   const X=p.getX(i)/w,x=Math.abs(X),y=p.getY(i),z=p.getZ(i)/d,a=X>0?'L':'R'
   if(npc){
    // Hands hang below the belt on Yeti meshes. Blend through the underarm
    // instead of cutting off the sleeve with a hard height or width threshold.
    const smooth=q=>{q=clamp(q);return q*q*(3-2*q)}
    const seam=human?.276:young?.26:.245+.042*clamp((.54-y)/.2)
    const shoulder=smooth((x-seam+.077)/.154)*smooth((head-y)/.105)
    const coverage=armMask[i]?shoulder+(Number(armMask[i]>0)-shoulder)*smooth((cut-y)/.086):shoulder
    if(coverage>0){
     const elbow=human?.54:young?.38:.487,wrist=human?.425:young?.268:.335
     const fore=smooth((elbow+.077-y)/.154),hand=smooth((wrist+.07-y)/.14)
     const torso=smooth((y-hip+.025)/.095)
     const upper=fore<1
     const jointWeight=upper?fore:hand
     idx.push(ids[(upper?'arm':'fore')+a],ids[(upper?'fore':'hand')+a],ids.torso,ids.hips)
     weights.push((1-jointWeight)*coverage,jointWeight*coverage,(1-coverage)*torso,(1-coverage)*(1-torso))
    }else if(y>hip+.07)mix('torso','head',(y-head+.033)*15)
    else if(y>hip-.018)mix('hips','torso',(y-hip+.015)*11)
    else if(y>hip*.69)mix('hips','leg'+a,(hip-.018-y)*10)
    else if(y>.14)mix('leg'+a,'shin'+a,(hip*.69-y)*7)
    else mix('shin'+a,'foot'+a,(.14-y)*12)
   }else if(fish)mix('torso','tail',(-z-.02)*3)
   else if(crab)mix('torso',(y>.4?'arm':'leg')+a,(x-.13)*5)
   else if(bird&&x>.26&&y<.74&&y>.23)mix('torso','arm'+a,(x-.26)*5)
   else if(bird&&y<.26)mix('hips','leg'+a,(.26-y)*8)
   else if(!bird&&y<leg&&(!seal||x>.17))mix('hips',(z>0?'arm':'leg')+a,(leg-y)*6)
   else if(z<-.21&&!bird)mix('hips','tail',(-z-.21)*5)
   else mix('torso','head',bird?(y-.58)*6:Math.min((z-.105)*6,(y-leg)*6))
  }
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(idx,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 }
 m.bind(new T.Skeleton(list));root.scale.setScalar(h);root.name=name+' rig';parent.add(root)
 const r={root,J,m,manual,npc,bird,fish,crab,seal,phase:rigs.length*2.37};rigs.push(r);return r
}
const gaits={
 // cadence, fore/hind swing, tail sweep, grazing pitch
 Goat:[6,.22,.09,.21],Deer:[5.3,.21,.12,.26],Yak:[3.8,.19,.065,.17],
 HighlandYak:[10,.39,.11,.13],Wolf:[6.8,.29,.17,.075],Fox:[8,.34,.22,.1],
 Otter:[8.6,.23,.21,.11],Beaver:[5.7,.28,.15,.07],
 Hare:[9,.28,.04,.08],Squirrel:[11,.25,.18,.12]
}
function animate(r,t,speed){
 const {J,npc,bird,crab,fish,seal,phase}=r,k=r.m.name
 // Quantize the pose only. World movement and camera stay continuous.
 const time=Math.floor(t*15)/15,q=time*1.85+phase,f=Math.sin(q)
 const gait=r.walkCycle??(time*6+phase),wave=Math.sin(gait),stride=wave*speed
 J.torso.rotation.x=.016*f
 if(!r.manual)J.head.rotation.y=.16*Math.sin(.65*q)
 if(npc){
  const quiet=1-speed,breath=Math.sin(time*2.35+phase)
  J.torso.rotation.x=.045*breath*quiet+.12*speed
  J.torso.rotation.z=.04*stride+.028*f*quiet
  J.head.rotation.x=.05*Math.sin(time*2.6+phase)*quiet-.064*speed
  J.hips.rotation.y=.11*stride
  J.torso.rotation.y=-.19*stride+.07*f*quiet
  J.hips.position.y=(r.restY??=J.hips.position.y)-.023*stride*stride+.005*breath*quiet
  for(const s of [-1,1]){
   const a=s>0?'L':'R',lift=Math.max(0,s*Math.cos(gait))*speed
   J['leg'+a].rotation.x=s*stride*.52-.25*lift
   J['shin'+a].rotation.x=.65*lift
   J['foot'+a].rotation.x=-s*stride*.38-.27*lift
   if(r.manual&&s<0)continue
   J['arm'+a].rotation.x=-s*stride*.54+.085*f
   J['arm'+a].rotation.z=s*(.024*f-.085)
   J['fore'+a].rotation.x=-.21+.115*f-.21*speed
  }
  return
 }
 if(fish){
  const beat=time*8+phase
  J.torso.rotation.y=.12*Math.sin(beat)
  J.tail.rotation.y=.43*Math.sin(beat-1.55)
  J.head.rotation.y=-.085*Math.sin(beat)
  return
 }
 if(bird){
  const owl=k==='Owl',swan=k==='Swan',pulse=Math.max(0,Math.sin(q*.55))**8
  J.head.rotation.y=owl?.67*Math.tanh(2*Math.sin(q*.65)):.22*Math.sin(q*.58)
  J.head.rotation.x=(swan?.13:.25)*pulse+.045*f
  J.torso.rotation.z=(swan?.027:.059)*stride
  for(const s of [-1,1]){
   const a=s>0?'L':'R'
   J['arm'+a].rotation.z=s*(.05+.024*f+pulse*(owl?.14:swan?.12:.32))
   J['leg'+a].rotation.x=s*stride*(swan?.18:.31)
  }
  return
 }
 if(crab||seal){
  J.head.rotation.x=seal?.13*f:.035*f
  J.tail.rotation.y=.09*f
  for(const s of [-1,1]){
   const a=s>0?'L':'R'
   J['arm'+a].rotation.z=s*(crab?.15+.16*Math.sin(q*1.8+s):.085*f)
   J['leg'+a].rotation.z=s*stride*.12
   J['arm'+a].rotation.x=seal?.16*f:.07*wave
  }
  return
 }
 const [rate,swing,sweep,bow]=gaits[k]
 const p=time*rate+phase,hop=k==='Hare'||k==='Squirrel'
 const lift=hop?Math.max(0,Math.sin(p))*speed:0
 J.hips.position.y=(r.restY??=J.hips.position.y)+lift*.095
 J.head.rotation.x=.035*f+bow*(1-speed)*Math.max(0,Math.sin(q*.66))**3-.08*lift
 J.tail.rotation.y=sweep*Math.sin(q*1.44)
 J.tail.rotation.x=k==='Squirrel'?.125*f:.04*wave
 J.torso.rotation.z=.022*Math.sin(p)*speed
 for(const s of [-1,1]){
  const a=s>0?'L':'R',leg=J['leg'+a],arm=J['arm'+a]
  leg.rotation.x=(hop?1:s)*Math.sin(p)*swing*speed
  arm.rotation.x=-(hop?1:s)*Math.sin(p+.22)*swing*speed
  if(r.home?.swim)arm.rotation.y=s*.27*Math.sin(p)
 }
}

function spawn(name,x,z,h,range=0,swim=false,yaw=0){
 const r=rig(name,world,h);r.home={x,z,range,swim,yaw};r.root.position.set(x,yetiGround(x,z),z);r.root.rotation.y=yaw
 return r
}
// A shared camera-facing glow illuminates the glass even when its pole is
// outside the two dynamic light slots. Depth test keeps roofs in front.
let lanternGlow
function hangGlow(m){
 if(!lanternGlow){
  const pixels=new Uint8Array(64*64*4)
  for(let j=0;j<4096;j++){
   const r2=((j%64-31.5)**2+(Math.floor(j/64)-31.5)**2)/1024
   const core=Math.exp(-r2*58)
   pixels.set([255,131+98*core,36+104*core,255*Math.min(1,core+.48*Math.exp(-r2*6))],4*j)
  }
  const tex=new T.DataTexture(pixels,64,64)
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
  lanternGlow=new T.SpriteMaterial({map:tex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})
 }
 const glow=new T.Sprite(lanternGlow)
 glow.position.set(.213-.115*Math.sin(m.rotation.y),.68,.045+.115*Math.cos(m.rotation.y))
 glow.scale.setScalar(.76);glow.renderOrder=3;m.add(glow)
}
// A front-door cutaway stays in the actual lot. No separate map, save or warp.
const rooms=[],neighbors=[]
let openRoom=null
const interiors={
 'Courtyard-House':['Weaving room','Yeti-Resident','Basket','Bench','Sacks','Coil','We dry the rope before we braid it. Wet strands freeze together.'],
 'Round-Longhouse':['Gathering room','Elder','Basket','Bench','Flowerbox','Mug','Families from the pass stay here when the trail closes.'],
 'Stilt-House':['Net loft','Yeti-Villager','Coil','Torn-Net','Basket','Dip-Net','I check the mesh for holes after every trip.'],
 'Terrace-House':['Tea room','Yeti-Resident','Woodpile','Bench','Berries','Mug','Warm your hands on the cup. The berries came from the south slope.'],
 'Cliff-House':['Mountain refuge','Scout','Sacks','Bench','Woodpile','Lantern','One lamp in the window means there is room to sleep.'],
 'Bathhouse':['Hot spring','Yeti-Villager','Barrel','Trough','Flowerbox','Mug','Even in winter the water comes up warm.'],
 'Sawmill':['Timber shed','Mechanic','Woodpile','Handcart','Coil','Wrench','We set aside the straightest logs for rafts.'],
 'Granary':['Grain store','Yeti-Villager','Sacks','Barrel','Basket','Mug','The sacks stay up here where the river cannot reach them.'],
 'Post':['Parcel office','Merchant','Crate','Noticeboard','Sacks','Coil','The blue twine marks parcels going downstream.'],
 'Sorting-Hall':['Sorting shed','Mechanic','Plastic-Bale','Conveyor','Crate','Cutter','We cut the line off every bottle. Otters get caught in it.'],
 'Greenhouse':['Willow nursery','Yeti-Resident','Flowerbox','Berries','Basket','Mug','Leave the roots in water. The new shoots hold the bank together.'],
 'Clinic':['Village clinic','Elder','Berries','Bench','Basket','Mug','The kettle is still warm. Take a break before the pass.'],
 'Rescue':['Rescue station','Scout','Coil','Rescue-Sled','Sacks','Lantern','Keep the sled packed. Fog rolls in fast on the glacier.'],
 'Lofi-Home':['Home','Junior','Basket','Bench','Woodpile','Mug','I saved your cup. It was under the snow by the door.'],
 'Ranger-Hut':['Trail shelter','Scout','Woodpile','Bench','Sacks','Lantern','When the pass turns white, count the lamps back to the village.'],
 'Repair-Works':['Repair bench','Mechanic','Barrel','Winch','Coil','Wrench','See the grooves in the drum? A fishing line jammed the winch.'],
 'Boat-House':['Boat shed','Raft-Guide','Coil','Raft','Barrel','Paddle','We keep a spare paddle here for the crossing.'],
 'Bakery':['Village bakery','Yeti-Villager','Sacks','Basket','Barrel','Mug','The ferry used to bring flour every week. This is the last sack.'],
 'Lab':['Water lab','Researcher','Filter','Barrel','Crate','Bottle','The sample from the mill still has bits of plastic in it.'],
 'Warehouse':['Cargo store','Human-Dockhand','Sacks','Handcart','Crate','Coil','The tide brought these boxes back without the boat.'],
 'Ice-Hut':['Fishing hut','Fisher','Basket','Torn-Net','Barrel','Rod','A torn net keeps catching fish long after we lose it.'],
 'Inn':['Guest house','Elder','Sacks','Bench','Woodpile','Mug','We keep a bed free for the last boat in.'],
 'Yak-Lodge':['Yak lodge','Yeti-Villager','Basket','Trough','Sacks','Coil','The yaks carry supplies up the pass before the snow sets in.'],
 'Community-Hall':['Village hall','Elder','Flowerbox','Noticeboard','Bench','Mug','We meet at the fountain when the ferry comes in.']
}
function furnish(room){
 const {m,w,d,info:[,role,left,rear,right,tool]}=room
 const node=room.node=new T.Group()
 node.position.copy(m.position);node.position.y+=.21;world.add(node)
 const H=Math.min(1.95,w*.54,d*.66)
 const mats=[0x794834,0xb17a4b,0xcb925b,0x55362d,0x27636b].map(color=>new T.MeshStandardMaterial({color,roughness:.9}))
 function plank(x,y,z,a,b,c,i){
  const part=new T.Mesh(new T.BoxGeometry(a,b,c),mats[i])
  part.position.set(x,y,z);part.receiveShadow=true;node.add(part)
 }
 for(let i=0;i<10;i++)plank(0,-.029,d*((i+.5)/10-.5),w,.37,d*.1,i%2+1)
 for(let i=0;i<6;i++)plank(0,.16+H*(i+.5)/6,-d*.48,w,H/6,.13,i===4?4:i%2)
 for(const s of [-1,1]){
  plank(s*w*.48,.16+H/2,-d*.46,.16,H+.08,.16,3)
  plank(s*w*.48,.16+H*.21,0,.11,H*.42,d,0)
  plank(s*w*.48,.16+H*.42,0,.17,.09,d,3)
 }
 plank(0,.16+H,-d*.47,w,.12,.2,3)
 function prop(n,x,z,a,b,h,y=.16){
  const p=model(n,node),v=p.geometry.boundingBox.getSize(new T.Vector3())
  p.scale.setScalar(Math.min(w*a/v.x,d*b/v.z,H*h/v.y));p.position.set(x*w,y,z*d);return p
 }
 // Raised window with a timber sill and two panes behind the counter.
 const windowZ=-d*.48+.1
 plank(0,.16+H*.67,windowZ,w*.39,H*.46,.08,3)
 for(const s of [-1,1])plank(s*w*.091,.16+H*.67,windowZ+.055,w*.163,H*.38,.045,4)
 plank(0,.16+H*.45,windowZ+.06,w*.42,.075,.18,2)
 prop('Clock',-.326,-.38,.14,.09,.25,.16+H*.53)
 plank(w*.34,.12+H*.53,-d*.39,w*.19,.08,d*.18,3)
 prop('Lantern',.34,-.38,.12,.09,.27,.16+H*.53)
 prop(left,-.33,-.2,.22,.35,.52);prop(right,.33,-.22,.22,.35,.53)
 prop(rear,0,-.3,.38,.27,.72)
 const counter=.16+H*.36
 plank(.19,counter-.055,.21*d,w*.44,.11,d*.21,2)
 plank(.19,(counter+.05)/2,.21*d,w*.39,counter-.16,d*.16,4)
 prop(tool,.12,.21,.21,.16,.26,counter)
 const lamp=prop('Lantern',.34,.21,.14,.15,.32,counter)
 const light=new T.PointLight(0xffac55,1.45,3.6);light.position.copy(lamp.position);light.position.y+=.38;node.add(light)
 const r=room.actor=rig(role,node,Math.min(1.52,H*.89),true);rigs.pop()
 r.root.position.set(-.195*w,.16,.116*d);r.root.rotation.y=.48
}
function closeRoom(){
 if(openRoom){openRoom.node.visible=false;openRoom.m.userData.hidden=false;openRoom=null}
}
function registerVillage(){
 rooms.length=neighbors.length=0;openRoom=null
 for(const m of statics){
  const info=interiors[m.name];if(!info||!m.geometry||m.rotation.y!==0)continue
  const {x,z}=m.position,[a,,b]=YetiDistricts.measure(m.name),w=a*m.scale.x,d=b*m.scale.x
  if(Math.abs(x)>59&&Math.abs(x-LofiRiver.X)>90)continue
  if(w>=2.25&&d>=1.95){
   const local=info.slice()
   if(Math.abs(x)<59&&['Human-Dockhand','Fisher','Researcher'].includes(local[1]))local[1]='Yeti-Villager'
   rooms.push({m,x,z:z+d/2,w,d,info:local})
  }
 }
 for(const [role,x,z,line,job,yaw=0] of [
  ['Merchant',-27.4,14.1,'A rescue sled goes up with supplies and comes back with anyone hurt on the pass.','strap',-2.4],
  ['Raft-Guide',-46.12,31.4,'Check each knot before you leave. Once the channel deepens, stay on the raft.','rope',1.95],
  ['Mechanic',30.98,38.12,'I am testing the brake. One loose turn and the whole raft slips downstream.','brake',3.05],
  ['Yeti-Villager',-40.65,72.1,'We take the silt out here, before the meltwater reaches the village.','valve',-3],
  ['Yeti-Resident',14.52,84.4,'I leave water here for the yaks. Look for their tracks on the pine trail.','feed',2.05],
  ['Scout',-51.97,81.9,'Follow the lamps if you lose the trail in the snow.'],
  ['Yeti-Resident',-17.44,81.35,'These willow shoots are for the riverbank.'],
  ['Mechanic',50.6,55.7,'We bale bottles here and send them downriver.'],
  ['Junior',-6.2,37.5,'I can see the fountain again from my window.'],
  ['Elder',5.4,46.3,'Before the ice came, we met here every morning.'],
  ['Raft-Guide',-31.3,59.7,'Take a raft for the deep channel.'],
  ['Scout',-3.5,19.25,'The glacier trail starts just past the lamps.']
 ]){
  spawn(role,x,z,role==='Junior'?1.09:1.56,0,false,yaw).home.job=job
  neighbors.push({role,x,z,line})
 }
 spawn('Hare',60,49,.51,.92);spawn('HighlandYak',19,97.6,1.67,1.26)
 spawn('Goat',21.5,97.4,.89,.64);spawn('Deer',68,31,1.29,.66)
 spawn('Duck',-38,36,.56,1.12,true);spawn('Duck',-37.9,37,.4,.85,true)
 spawn('HighlandYak',50.55,72.03,1.65,.36,false,-1.6)
 spawn('HighlandYak',39,81.25,1.68,.54);spawn('Goat',41.55,82.13,1.01,.33)
 LofiRiver.village={rooms,neighbors,near(h){
  for(const room of rooms){
   if(Math.abs(h.x-room.x)>Math.min(1.55,room.w*.48)||h.z<room.z-.45||h.z>room.z+2.05)continue
   const [name,,,,,,line]=room.info
   return {near:true,label:(openRoom===room?'Close · ':'Look inside · ')+name,doIt(){
    if(openRoom===room){closeRoom();return}
    closeRoom();if(!room.node)furnish(room)
    room.m.userData.hidden=true;room.node.visible=true;openRoom=room;return line
   }}
  }
  const n=neighbors.find(p=>Math.hypot(h.x-p.x,h.z-p.z)<2)
  if(n)return {near:true,chat:true,label:'Talk · '+n.role.replaceAll('-',' '),line:n.line}
 }}
}
function tick(t,h){
 if(openRoom&&h){
  const {actor:r,x,z}=openRoom
  if(Math.hypot(h.x-x,h.z-z)>3.3||h.z<z-.5)closeRoom()
  else {animate(r,t,0);r.J.head.rotation.y=Math.sin(t*1.6)*.14;r.J.foreR.rotation.x=-.58+.18*Math.sin(t*3)}
 }
 if(lanternGlow)lanternGlow.opacity=.14+.8*clamp(YetiDistricts.dusk||0)
 if(!h)return
 for(const m of statics){
  const x=Math.abs(h.x-m.position.x),z=m.position.z-h.z,b=m.userData.cover
  m.visible=!m.userData.hidden&&x<33&&Math.abs(z)<36
  if(!m.visible||!b)continue
  const behind=z>0&&x<b.w+.13&&z<b.d+Math.max(0,b.h+m.position.y-h.y)*1.06
  if(behind&&!b.fade){
   b.fade=b.solid.clone();b.fade.transparent=true;b.fade.opacity=.26;b.fade.depthWrite=false
   b.fade.side=T.FrontSide
  }
  m.material=behind?b.fade:b.solid
 }
 for(const r of rigs){
  if(r.directed)continue
  if(!r.home){if(r.root.visible)animate(r,t,r.m.name==='HighlandYak'&&r.root.parent.position.x>0?1:0);continue}
  const {x,z,range,swim,yaw}=r.home,o=r.root
  o.visible=Math.hypot(h.x-x,h.z-z)<25;if(!o.visible)continue
  const a=t*.55+r.phase,speed=range?Math.cos(a):0
  o.position.x=x+range*Math.sin(a)
  o.position.y=yetiGround(o.position.x,z)+(swim?-.31-o.scale.y*(r.fish?.62:r.bird?.18:.32)+Math.sin(a*4)*.035:0)
  if(range)o.rotation.y=yaw+1.48*Math.tanh(speed*6)
  else if(r.npc)o.rotation.y=Math.hypot(h.x-x,h.z-z)<4?Math.atan2(h.x-x,h.z-z):yaw
  animate(r,t,Math.abs(speed))
  if(r.home.job&&Math.hypot(h.x-x,h.z-z)>=2.25){
   o.rotation.y=yaw
   const J=r.J,job=r.home.job,q=Math.floor(t*15)/15+r.phase
   const pull=.5-.5*Math.cos(q*2.4),turn=Math.sin(q*3.6)
   J.head.rotation.x=.21
   if(job==='valve'){
    J.armL.rotation.x=-.93+.32*turn;J.armR.rotation.x=-.93-.32*turn
    J.torso.rotation.z=.17*turn
   }else if(job==='brake'){
    J.torso.rotation.x=.24+.24*pull;J.armR.rotation.x=-.88+.56*pull
    J.foreR.rotation.x=-.55-.34*pull;J.armL.rotation.x=-.68
   }else if(job==='feed'){
    J.torso.rotation.x=.16+.27*pull;J.armR.rotation.x=-.88*pull
    J.armR.rotation.z=.32*turn;J.foreL.rotation.x=-1.07
   }else{
    J.torso.rotation.x=job==='rope'?.27+.22*pull:.44+.09*turn
    J.armL.rotation.x=-.61-.26*turn;J.armR.rotation.x=-.61+.26*turn
    J.foreR.rotation.x=-.39-.41*pull
   }
  }
 }
}

function install(three,G){
 pool.clear();T=three;world=G;objects.length=rigs.length=statics.length=0
 const X=LofiRiver.X
 const district=globalThis.Bairros
 if(district&&globalThis.YetiDistricts){
  for(const lot of district.OBRAS)for(const b of YetiDistricts.plan(lot)){
   if(b.name==='Lamp')continue
   const m=site(b.name,b.x,b.z,b.w,b.d,0,b.scale,b.dy)
   m.userData.lot=lot.id
  }
  for(const [lot,name] of [[Mundo.MOINHO,'Granary'],[Mundo.CABANA,'Cliff-House'],[Mundo.TENDA,'Tent'],[Mundo.TORRE,'Post'],[Mundo.OFICINA,'Repair-Works']]){
   if(lot)site(name,lot.x,lot.z,lot.w||2*lot.r,lot.d||2*lot.r,0,lot.h?lot.h+1:5)
  }
  for(const [x,z] of Mundo.TENDAS)site('Tent',x,z,3.4,3.4)
  for(const b of YetiDistricts.trailProps)site(b.name,b.x,b.z,b.w,b.d,0,b.scale)
  for(const b of YetiDistricts.outposts||[]){
   const m=site(b.name,b.x,b.z,b.w,b.d,0,b.scale)
   if(b.name==='Raft')m.position.y=-.23
   if(['Pine','Larch','Rocks','Ice','Stump'].includes(b.name)){
    m.rotation.y=b.x*1.4+b.z*.67
    m.position.y-=.12
   }
  }
  for(const b of YetiDistricts.grove)site(b.name,b.x,b.z,b.w,b.d,0,b.scale)
  const {entry,props}=YetiDistricts
  const arch=site('Log-Gate',entry.x,entry.z,8,3.1,0,entry.h)
  const geo=arch.geometry=arch.geometry.clone(),p=geo.attributes.position
  const shift=entry.post/arch.scale.x-.34
  for(let i=0;i<p.count;i++){
   const dx=p.getX(i)-.028
   p.setX(i,dx+shift*Math.max(-1,Math.min(1,dx/.18)))
  }
  geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere()
  arch.userData.cover.w=geo.boundingBox.getSize(new T.Vector3()).x*arch.scale.x/2
  for(const [k,x,z,g] of district.OBJ){
   const a=props[k];if(!a||k==='poste')continue
   // The exported rail spans 2.259 m along the diagonal. Align to the physical fence.
   if(k==='cerca'){
    const length=g?2.64:3.04
    site('Fence',x,z,4,4,(g||0)-.749376,length/2.25926)
   }else if(k==='banca'&&z>16)site(x<0?'Basket':'Sacks',x,z,1.08,.84,g||0)
   else site(a[0],x,z,a[1],a[2],g||0,a[3])
  }
 }
 // Jointed piers share the same walkable rectangles as the map.
 for(const p of Mundo.PONTES){
  crossing('Highland span',p.x,p.z,2*p.d,2*p.w,Math.PI/2)
 }
 const names=['Bridge','Pier','Rope-Bridge','Pier','Pier','Pier','Pier','Pier']
 LofiRiver.f.pontes.forEach(([x,z,w,d],i)=>{
  const across=w>=d
  crossing(names[i],X+x,z,2*Math.max(w,d),2*Math.min(w,d),across?0:Math.PI/2,i)
 })
 for(const l of YetiDistricts.lamps(Mundo,district)){
  const m=site('Lamp',l.x,l.z,3,3,l.yaw,l.scale,l.dy)
  m.userData.lantern=l.light;hangGlow(m)
  delete m.userData.cover
 }
 for(const b of YetiDistricts.yards)site(b.name,b.x,b.z,b.w,b.d,0,b.scale)
 site('Spring',X+14.65,2.45,1.25,1.25,0,1.4)

 site('Torn-Net',X+23.73,-20.6,1.45,1.12,0,.64,.02).userData.step=7
 site('Yeti-SUI-Fountain-Dry',0,43,5.8,5.8)
 const houses=['Community-Hall','Repair-Works','Clinic','Courtyard-House','Bakery','Lofi-Home','Terrace-House','Round-Longhouse','Inn']
 Mundo.CASAS.forEach(({x,z,w,d},i)=>site(houses[i]||'Terrace-House',x,z,w,d,0,7.8))
 for(const [x,z] of Mundo.BANCOS)site('Bench',x,z,1.7,.63,z>45?Math.PI:0)
 for(const [x,z] of yetiCourt.stalls)site(x<0?'Gold-NPC-Market':'LOFI-Player-Market',x,z,4,2.65)
 for(const [name,x,z,w,d,a] of YetiSites)site(name,x+X,z,w,d,a*Math.PI)
 for(const [name,x,z,w,d,h] of [
  ['Watermill',-20,19,6,3.6,5],['Warehouse',29.6,26.85,3.3,2.74,5],['Lighthouse',38.25,27,2.95,2.95,7.5],
  ['Pine',-37.8,1.18,2,2,3],['Echo-Rock',-38,-36.6,1.65,1.4,1.6],['Ice',-35.3,-36.7,1.7,1.4,.45],
  ['Rocks',-34.6,-22.6,1,1,1],['Woodpile',-26.4,16.9,1,1,1],['Stump',-31.3,19.2,1,1,.7],['Larch',-14.7,2.2,2,2,2.7],
  ['Trough',2.3,1,1.1,.76,.65],['Haycart',9.95,1.65,1.36,1.33,1.22],['Fence',8,2.1,1.9,.52,.85],['Berries',12.2,1.65,1,1,.77],
  ['Handcart',-27.1,13.64,1.34,1.26,1.11],['Plastic-Bale',-25.36,19.79,.9,.8,.9],['Conveyor',-25,15.8,1.6,1.45,1.4],
  ['Sacks',32.8,26,1.1,.84,1],['Crate',33.8,26,.95,.95,1],['Basket',34,27,.72,.72,.72],
  ['Dip-Net',37.6,32.1,.8,.76,1],['Rod',38.7,32.1,.6,.76,.8],['Paddle',-9.7,7.5,1,.6,1],
  ['Cutter',-23.13,19.45,.6,.5,.5],['Wrench',-27,19,.6,.6,.5],
  ['Ice-Buoy',27,-23,1,1,1.4],['Boom',30,-24,1.5,1,.65],['Tire',27.4,27.98,.8,.8,.6],['Can',26.49,27.43,.46,.5,.5],
  ['Winch',-16.35,20.73,1,.65,1.1],
  ['Bottle',-23.4,20.3,.39,.38,.5],['Tangle',-24,19.86,.6,.56,.4]
 ])site(name,X+x,z,w,d,0,h)
 for(const [n,x,z,w,d] of [['Noticeboard',-8.6,36.8,2,1],['Clock',8.6,36.8,1,1],['Flowerbox',-9.4,49,2,.8],['Lantern',-8.1,41,.45,.46]])site(n,x,z,w,d)
 for(const [n,x,z,h,l=0,s=false,a=0] of [
 ['Scout',-35,-18,1.63],['Researcher',14,-20.9,1.68],['Fisher',26.1,32.76,1.6],['Human-Dockhand',32.8,27.4,1.72],['Harbor-Captain',34,31.45,1.73],
 ['Engineer',-25.9,19.9,1.65],['Wolf',-35,-9,1.1,.8],['Squirrel',-15,2,.52,.48],['Owl',-14.8,3.6,.66],
 ['Fox',1,-5,.78,.95],['Yak',-.5,3.1,1.61,1],['Goat',7,3,1,.46],['Beaver',-17,10,.66,.48,true],['Duck',29,-27,.62,1,true],
 ['Swan',33,-30,1.03,1.7,true],['Fish',26,-26,.38,1.4,true],['Otter',-9.8,9,.56,.42],['Crab',25,33.05,.38,.43],['Seagull',31.7,28.04,.6],['Seal',22.6,32.78,.87]
 ])spawn(n,X+x,z,h,l,s,a)
 LofiRiver.habitats?.(T,world);registerVillage();spawn('Deer',-14,26,1.57,.49);spawn('Hare',14,26,.55,.55)
 spawn('Merchant',-7.32,42.47,1.51);spawn('Yeti-Resident',7.32,42.47,1.51)
}
function sync(step,east){
 for(const m of statics){
  const k=m.userData.step

  if(k!=null)m.userData.hidden=step===16&&east&&(k===15||k===16)?k===16:step>k
 }
}
// Keep the game's pathfinding, gaze, quests and facing on the original root.
const locals=['Yeti-Villager','Yeti-Resident','Junior','Scout','Merchant','Elder']
function resident(r,q,t){
 if(!world||Math.abs(q.x)>58||q.z< -10||q.z>93){r.root.visible=false;return true}
 if(!r.yeti){
  const id=String(q.g?.id??'')
  let hash=0;for(const c of id)hash=(hash*31+c.charCodeAt(0))>>>0
  const key=({bram:'Mechanic',elowen:'Elder',guard:'Scout',tilda:'Merchant',maeve:'Yeti-Resident'})[id]||locals[hash%locals.length]
  const body=rig(key,r.root,key==='Junior'?1.12:1.57,true)
  rigs.pop();r.yeti=body
 }
 const body=r.yeti
 for(const o of r.root.children)o.visible=o===body.root
 animate(body,t,clamp((q.sp||0)/2.4))
 body.J.armR.rotation.x=.26*Math.sin(t*6+body.phase)*clamp((q.sp||0)/2.4)
 body.J.foreR.rotation.x=q.fala?-.63+.12*Math.sin(t*5):-.16
 body.J.head.rotation.x=q.fala?.07*Math.sin(t*5):0
 return true
}
const pool=new Map()
function crowd(p,on){
 if(!world)return true
 let a=pool.get(p.v)
 const local=Math.abs(p.x)<43&&p.z>9&&p.z<78
 if(a)a.root.visible=local&&on
 if(!local||!on)return true
 const n=p.b?({cabra:'Goat',cervo:'Deer',pato:'Duck',coelho:'Hare',vaca:'Yak',passaro:'Owl'})[p.b]||'Hare':locals[p.v%locals.length]
 if(!a||a.m.name!==n){
  if(a){a.root.removeFromParent();a.m.skeleton.dispose()}
  a=rig(n,world,p.b?(n==='Hare'?.43:n==='Owl'?.5:n==='Duck'?.55:1.1):n==='Junior'?1.07:1.54)
  rigs.pop();pool.set(p.v,a)
 }
 const o=a.root
 o.position.set(p.x,yetiGround(p.x,p.z),p.z);o.rotation.y=p.ang
 const aX=Math.abs(p.x),inWall=aX>2.4&&((aX<13&&p.z>30.95&&p.z<34.6)||(aX<19.7&&p.z>20.4&&p.z<24.1&&(aX<8||aX>13))||(Math.abs(aX-19.25)<.79&&p.z<30)||(aX>12&&aX<20&&Math.abs(p.z-29.75)<.82))
 o.visible=!inWall&&!Mundo.CASAS.some(c=>Math.abs(c.x-p.x)<c.w*.5+.16&&Math.abs(c.z-p.z)<c.d*.5+.16)&&!(Math.abs(p.x)<8.4&&p.z>39.2&&p.z<46.4)&&p.v%3!==2
 animate(a,performance.now()*.001,p.a?.v?1:0)
 return true
}
// The navigable surface is drawn by tabuaM, in the same 12-cell wood
// pattern as the wharf. Only render framing around the walkable rectangle.
// Level the scanned plank surfaces to the simulation. Samples are heights on
// the centreline, at equal intervals over the inner 80% of each span.
function fittedDeck(group,name,length,width){
 const rope=name==='Rope-Bridge',pier=name==='Pier'
 const profile=rope?[.352,.316,.27,.227,.196,.182,.173,.184,.202,.232,.231]:
  pier?[.707,.687,.678,.666,.656,.646,.636,.625,.618,.606,.602]:
  [.363,.355,.354,.35,.349,.342,.338,.335,.329,.319,.319]
 const m=model(name,group),g=m.geometry=m.geometry.clone()
 if(rope)g.rotateY(.206)
 g.computeBoundingBox()
 const size=g.boundingBox.getSize(new T.Vector3()),p=g.attributes.position
 const sx=length/size.x,sz=width/size.z,sy=Math.min(sx,sz,rope?2.55:2.22)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),t=clamp(.5+x/(size.x*.8))*10,j=Math.min(9,Math.floor(t))
  const slope=rope?.085-.12*x:pier?.09:.05
  const y=profile[j]+(profile[j+1]-profile[j])*(t-j)+slope*z
  p.setXYZ(i,x*sx,(p.getY(i)-y)*sy+.036,z*sz)
 }
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
 world.add(group);statics.push(group);objects.push(group)
}
function crossing(name,x,z,length,width,yaw=0,index=0){
 const rope=name==='Rope-Bridge',pier=name==='Pier',long=name==='Highland span',group=new T.Group()
 group.name=name;group.position.set(x,yetiGround(x,z),z);group.rotation.y=yaw
 if(!long&&(index===0||index===2||index===7))return fittedDeck(group,name,length,width)
 const parts=[],cube=new T.BoxGeometry(),matrix=new T.Matrix4(),quat=new T.Quaternion()
 const box=(cx,cy,cz,w,h,d,tint,roll=0)=>{
  quat.setFromAxisAngle(new T.Vector3(0,0,1),roll)
  matrix.compose(new T.Vector3(cx,cy,cz),quat,new T.Vector3(w,h,d))
  parts.push([matrix.clone(),new T.Color(tint)])
 }
 const wood=0x91512f,oak=0xb56b3e,dark=0x58333a,iron=0x36485b,twine=0xe7ad5a,snow=0xdceefc
 const roll=Sim.rng(625+index),n=Math.round(length/(pier?.42:.345)),step=length/n;
 const timber=pier?[0x966749,0x946046,0xa26e4d,0x875941]:[0xad7549,0xb58054,0xae774e,0xa86b42];
 const floor=.037+index*.007;
 for(let j=0;j<n;j++){
  const a=-length/2+step*(j+.5),span=width-.055*roll();
  box(a,floor-.105,0,step-.017,.21,span,timber[Math.floor(roll()*4)]);
  if(long)box(a,floor+.006,(j%3-1)*.76,step-.017,.015,.028,dark)
  box(a-step*.44,floor+.003,0,.026,.012,span-.04,0xc69464);
  for(const side of [-1,1]){
   box(a,floor+.012,side*(width*.5-.32),.055,.022,.055,iron);
   if(roll()<.38)box(a+(roll()-.5)*step*.6,floor+.005,side*width*.26,.021,.012,width*(.07+roll()*.27),0x805337);
  }
 }
 for(const side of [-1,1])box(0,-.23,side*(width/2-.31),length,.32,.22,dark);
 const count=Math.max(2,Math.round(length/(long?2.55:1.9))),dx=(length-.34)/count
 for(const side of [-1,1]){
  const off=side*(width/2-.105)
  box(0,-.17,off,length,.29,.22,dark)
  if(!pier)box(0,.068,off,length,.12,.2,oak)
  for(let i=0;i<=count;i++){
   const a=(i-count/2)*dx,high=side===1?.58:.88,top=pier?.37:high
   if(long){
    if(i===0||i===count){
     box(a,-.32,off,.78,.93,.72,0x677484)
     box(a,.92,off,.24,1.34,.24,wood)
     box(a,1.42,off,.29,.38,.29,0xffc064)
     box(a,1.65,off,.43,.11,.43,iron)
     box(a,1.75,off,.33,.1,.33,snow)
    }else if(i%2===0){
     box(a,-1.06,off,.37,1.66,.37,dark)
     box(a,-.36,0,.34,.29,width+.34,wood)
    }
   }
   if(pier){
    const out=side*(width/2+.46),u=x+a*Math.cos(yaw)+out*Math.sin(yaw),v=z-a*Math.sin(yaw)+out*Math.cos(yaw);
    if(Mundo.naPonte(u,v)||Mundo.fundo(u,v)>-.23)continue;
   }
   box(a,(top-.64)*.5,off,.265,top+.64,.265,i%2?wood:oak)
   box(a,top-.07,off,.31,.12,.31,iron)
   box(a,top+.036,off,.335,.1,.335,pier?oak:snow)
   if(!pier){
    for(const dy of [.16,.23])box(a,dy,off,.28,.046,.28,twine);
    if(i<count){
     box(a+.36,-.49,off,.95,.145,.18,wood,.69);
     box(a+dx-.36,-.49,off,.95,.145,.18,wood,-.69);
    }
   }
   if(i===count||pier)continue
   const y=top-.136
   if(!rope){
    box(a+dx/2,y,off,dx,.14,.14,wood)
    box(a+dx/2,y+.071,off,dx,.04,.105,oak)
    box(a+dx/2,y*.53,off,dx,.075,.09,dark)
   }else{
    for(let k=0;k<4;k++){
     const y0=y-.18*Math.sin(k*Math.PI/4),y1=y-.18*Math.sin((k+1)*Math.PI/4)
     box(a+(k+.5)*dx/4,(y0+y1)*.5,off,Math.hypot(dx/4,y1-y0)+.018,.07,.075,twine,Math.atan2(y1-y0,dx/4))
    }
   }
  }
 }
 const batched=new T.InstancedMesh(cube,globalThis.LofiLighting?new T.MeshStandardMaterial({vertexColors:true,roughness:.78}):toon(null),parts.length)
 // Instanced colors supply the wood palette.
 batched.material.vertexColors=false
 parts.forEach(([m,c],i)=>{batched.setMatrixAt(i,m);batched.setColorAt(i,c)})
 batched.castShadow=batched.receiveShadow=true
 group.add(batched);world.add(group);statics.push(group);objects.push(group)
 return group
}

globalThis.YetiModels={animate,resident,crowd,model,sync,install,tick,rig,site,objects,rigs,pack}
})()
