// Glacier dream. Progress along the path drives the reveal, independently of the campaign.
(()=>{
 const breakAt=1.12
 const R=LofiRiver, base=55, stops=[13,29,46], bend=d=>3.4*Math.sin(d*.179)
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
 const lines=[
  [['Lofi','I used to walk across this valley on ice.'],['Scout','The last of it broke up this spring. We found you inside.'],['Lofi','Why is everyone waiting on the bank?'],['Scout','The ferry wants a town card. They won’t issue one up here.']],
  [['Scout','My sister sells rope here. She gets paid directly on Sui.'],['Lofi','Could she pay the ferry crew that way?'],['Scout','She did. See that first crate? It’s for us.']],
  [['Lofi','I remember this square. Everyone used to meet here.'],['Scout','Most of the family moved down the valley. Our mechanic went looking for them.'],['Lofi','Where did you last see the mechanic?'],['Scout','At the pass. Look for the lantern in the snow.']]
 ]
 let stage,clock,d,side,axis,speed,auto,index,line,heading,lead,waiting,front,art,look,pan,tilt,guideOffset
 function reset(){
  clock=d=side=speed=index=0;heading=Math.PI;axis={};auto=waiting=false;line=-1
  front=0;lead=3.3;look=pan=tilt=guideOffset=0;stage&&(stage.visible=false)
  art?.restart()
 }
 function advance(){
  if(line<0){auto=!auto;return false}
  if(++line<lines[index].length)return false
  line=-1;return ++index===stops.length
 }
 function tick(dt,phase,age,show){
  clock+=dt
  if(phase!=='trail')return
  const a=d,b=side,goal=stops[index]
  if(line<0){
   const rate=axis.corre?5.75:3.65
   d=Math.max(index?stops[index-1]-1:0,Math.min(goal,lead+1.1,d+(auto?1:-(axis.mz||0))*dt*rate))
   side=Math.max(-.82,Math.min(.82,side+dt*rate*(auto?0:axis.mx||0)))
   if(auto)side*=Math.exp(-dt*6)
   speed=Math.hypot(side-b,d-a)/Math.max(.001,dt)
   if(speed>.01)heading=Math.atan2(bend(d)-bend(a)+side-b,a-d)
   if(d===goal){auto=false;line=0;speed=0;heading=[1.98,-1.98,Math.PI][index];R.foley?.('help')}
  }
  if(lead-d>5.2)waiting=true
  if(lead-d<2.9)waiting=false
  const prev=lead
  if(!waiting)lead=Math.min(goal+(index===2?0:1.15),lead+dt*Math.min(6.5,Math.max(2,4.8+d-lead)))
  if(index===2)lead=Math.min(lead,Math.max(41.35,d+.52))
  front=Math.max(front,Math.min(d+7,lead+4.4))
  // Ease out of the previous composition before the guide crosses to the other side.
  const weight=ease((d-goal+1.65)/1.65),k=1-Math.exp(-dt*3.2)
  look+=(weight-look)*k
  pan+=(weight*[3.45,-3.45,0][index]-pan)*k
  tilt+=(weight*(index===2?.6:-2.69)-tilt)*k
  guideOffset+=(([1,-1,-1][index])*1.12*ease((lead-goal+2)/2)-guideOffset)*k
  art.stride=(lead-prev)/Math.max(.001,dt)
  if(line>=0)show(lines[index][line][0],0,[R.useKey()],lines[index][line][1],'scene')
  else show('',0,[globalThis.__jogo.via==='toq'?'Tap':globalThis.__jogo.via==='pad'?'↑':globalThis.Teclas?.nome('W')||'W'],auto?'Stop walking':'Follow the scout','scene')
 }
 function install(T,parent){
  const rand=Sim.rng(829),tau=Math.PI*2,group=p=>{const g=new T.Group();p.add(g);return g}
  stage=group(parent);stage.position.set(-41,base,-35);stage.visible=false
  const mesh=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o}
  const basic=(color,opt={})=>new T.MeshBasicMaterial({color,fog:false,...opt})
  const tex=k=>{const t=new T.TextureLoader().load('arte/kit/thaw-'+k+'.png');t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;return t}
  const ice=tex('ice'),night=tex('night')
  const sky=mesh(stage,new T.PlaneGeometry(1,1),basic(0xffffff,{map:night}))
  sky.rotation.x=-Math.PI/2
  const circle=new T.CircleGeometry(1,24)
  function pool(p,x,z,r,color=0x071336,opacity=.41,y=.037){
   const o=mesh(p,circle,basic(color,{transparent:true,opacity,depthWrite:false}),x,y,z)
   o.scale.set(r,r*.8,1);o.rotation.x=-Math.PI/2;return o
  }
  // Same footprint rule and bounds as YetiModels.site in the live village.
  const sizes={'Yeti-SUI-Fountain-Dry':[5.8,5.8],'LOFI-Player-Market':[4,2.65],'Gold-NPC-Market':[4,2.65],
   Lamp:[1.5,1.3,2.9],Lantern:[.45,.46],Crate:[.95,.95,1],Sacks:[1.1,.84,1],Barrel:[.82,.82],Flowerbox:[1,.8],
   'Harbor-Crane':[2,1.6],Noticeboard:[2,1],Bench:[1.7,.63],Raft:[3.9,3.1],Warehouse:[4,3.6],Pine:[3.1,3.1,5.6]}
  function prop(p,name,x,z,a=0,f=1,y=.025){
   const m=YetiModels.model(name,p),v=m.geometry.boundingBox.getSize(new T.Vector3())
   const [w,l,h=Infinity]=sizes[name]||[1,1]
   const s=f*Math.min(w/v.x,l/v.z,h)
   m.scale.setScalar(s);m.rotation.y=a;m.position.set(x,y,z);m.castShadow=false
   if(y>=0&&name!=='Rocks'&&name!=='Lantern'&&name!=='Berries'&&p!==stage&&!(name==='Crate'&&y>.1))pool(p,x,z,.5*s*Math.max(v.x,v.z))
   if(name==='Lamp'||name==='Lantern'){
    const held=name==='Lantern'
    const bulb=light(m,held?0:.223,held?.355:.627,0,held?2.15:3.85)
    bulb.name='Lamp flame'
    const spill=mesh(p,new T.PlaneGeometry(1,1),new T.ShaderMaterial({
     transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:'varying vec2 st;void main(){float d=length(st-.5)*2.;gl_FragColor=vec4(1.,.49,.12,.38*pow(max(0.,1.-d*d),3.));}'
    }))
    spill.rotation.x=-Math.PI/2;spill.name='Lamplight on ground'
    lamps.push({m,bulb,spill,held})
   }
   if(name.includes('Market'))light(p,x,y+.79,z+1.26,3.56)
   return m
  }
  const lights=[],lamps=[]
  function light(p,x,y,z,size){
   const m=mesh(p,new T.PlaneGeometry(size,size),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*(modelViewMatrix*vec4(0.,0.,0.,1.)+vec4(position.xy,.18,0.));}',
    fragmentShader:'varying vec2 st;void main(){float r=length(st-.5)*2.;float h=pow(max(0.,1.-r),3.);float core=exp(-r*r*114.);gl_FragColor=vec4(1.,.47+.31*core,.09+.34*core,.87*h+.46*core);}'
   }),x,y,z)
   lights.push(m);return m
  }
  const cast=[]
  function person(p,name,x,z,a=0){
   const h={Scout:1.63,'Human-Dockhand':1.72,Junior:1.16,Elder:1.6}[name]||1.51
   const rig=YetiModels.rig(name,p,h,true);rig.root.position.set(x,.04,z);rig.root.rotation.y=a
   rig.shade=pool(p,x,z,.52);rig.directed=true
   rig.origin={x,z,a};cast.push(rig);return rig
  }
  function geo(P,C,uv){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3))
   if(C)g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.computeVertexNormals();return g
  }
  // Irregular bevel with separate crown, reflective lip and tapered undercut.
  function slab(r,n=8,depth=.46){
   const P=[],C=[],uv=[],rim=[]
   function tri(a,b,c,col){
    const t=new T.Color(col)
    for(const p of [a,b,c]){P.push(...p);C.push(t.r,t.g,t.b);uv.push(.5+p[0]/r*.45,.5+(p[2]+p[1])*.45/r)}
   }
   for(let i=0;i<n;i++){const a=tau*i/n,k=r*(.87+.2*rand());rim.push([Math.sin(a)*k,0,Math.cos(a)*k])}
   for(let i=0;i<n;i++){
    const a=rim[i],b=rim[(i+1)%n],mul=(v,k,y)=>[v[0]*k,y,v[2]*k]
    let u=mul(a,.942,0),v=mul(b,.942,0)
    tri([0,0,0],u,v,0xffffff)
    for(const [s,y,c] of [[1,-.074,0xf0ffff],[.93,-depth*.82,i%2?0x389ada:0x2d72be],[.71,-depth,0x112963]]){
     const j=mul(a,s,y),k=mul(b,s,y)
     tri(u,v,k,c);tri(u,k,j,s===1?0x91e9ff:0x174979);u=j;v=k
    }
   }
   const g=geo(P,C,uv);const ids=[];for(const [lo,hi] of [[0,3],[3,21]])for(let i=0;i<n;i++)for(let k=lo;k<hi;k++)ids.push(i*21+k)
   g.setIndex(ids);g.addGroup(0,3*n,0);g.addGroup(3*n,18*n,1)
   return g
  }
  const lip=basic(0xffffff,{vertexColors:true,side:T.DoubleSide}),top=basic(0xffffff,{map:ice,side:T.DoubleSide})
  const start=group(stage)

  // Frozen lake: continuous walking plane, submerged veins and wind-blown banks.
  const thaw={value:0},shelfTime={value:0}
  const basin=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{iceMap:{value:ice},thaw,t:shelfTime},
   vertexShader:`varying vec2 local;
   void main(){local=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 local;uniform sampler2D iceMap;uniform float thaw,t;
   void main(){
    vec2 p=local+vec2(.12,.0);
    float r=length(p*vec2(.95,1.05));
    vec2 uv=p*.126+.5;
    vec3 deep=texture2D(iceMap,uv).rgb;
    float grain=texture2D(iceMap,uv.yx*2.61+.14).g;
    float w=deep.g*.69+grain*.31;
    float rim=r+.26*sin(3.3*p.x+p.y)+.17*sin(5.6*p.y-1.2*p.x)+.54*(w-.3);
    float path=1.-smoothstep(.82,1.69,abs(local.x-3.4*sin(-local.y*.179)));
    rim-=path*smoothstep(1.3,3.,-p.y)*.73;
    vec3 base=mix(vec3(.011,.084,.206),vec3(.042,.4,.57),smoothstep(.5,3.4,rim));
    base+=vec3(.06,.23,.29)*deep.g+vec3(.38,.63,.72)*smoothstep(.35,.82,deep.g);
    float reflected=exp(-pow(abs(p.x-.09+.13*sin(6.*p.y)+.22*grain)*1.86,2.));
    float gleam=reflected*smoothstep(.38,1.4,p.y)*(1.-smoothstep(1.6,3.2,p.y));
    base+=vec3(.06,.24,.31)*gleam*(.48+w+.085*sin(1.6*t));
    float contact=1.-smoothstep(.57,1.34,r+.12*(grain-.2));
    base*=1.-contact*.58;
    float halo=exp(-abs(r-.97+.06*w)*5.5);
    base+=vec3(.14,.68,.79)*halo*(.46+.54*w+.87*thaw);
    float snow=smoothstep(2.42,3.27,rim+.29*grain);
    vec3 drift=mix(vec3(.27,.55,.78),vec3(.88,.97,1.),smoothstep(2.42,3.53,rim+w*.62));
    base=mix(base,drift,snow);
    gl_FragColor=vec4(base,1.);
    #include <colorspace_fragment>
   }`})
  mesh(start,slab(3.85,24,1.45),[basin,lip]).name='Glacier lake'
  const noise=Sim.rng(813),P=[],C=[]
  function fissure(x,z,angle,len,width,count,branch){
   for(let j=0;j<count;j++){
    const a=angle+(noise()-.5)*.87,k=len*(.68+noise()*.64)/count
    const dx=Math.cos(a),dz=Math.sin(a),u=x+k*dx,v=z+k*dz
    const w=width*(1-j/count)
    if(Math.hypot(u,v)>3.05)break
    for(const [offset,y,color] of [[-1,.003,[.016,.117,.224]],[0,.005,[.29,.72,.89]]]){
     const add=(px,pz,i)=>{P.push(px-(offset+i)*dz*w,y,pz+(offset+i)*dx*w);C.push(...color)}
     add(x,z,0);add(x,z,1);add(u,v,.8)
     add(u,v,.8);add(u,v,0);add(x,z,0)
    }
    if(branch&&j===2)fissure(u,v,a+(noise()<.5?-.91:.91),len*.34,width*.57,4,false)
    x=u;z=v
   }
  }
  for(let i=0;i<11;i++){
   const a=(i+noise()*.71)*tau/11
   fissure(.74*Math.cos(a)-.12,.74*Math.sin(a),a,.72+noise()*1.58,.013+noise()*.017,7,true)
  }
  const cracks=basic(0xffffff,{vertexColors:true,transparent:true,opacity:.63,side:T.DoubleSide,depthWrite:false})
  mesh(start,geo(P,C),cracks).name='Subsurface fissures'
  const bank=new T.MeshLambertMaterial({color:0xc9e3fa,flatShading:true})
  for(let i=0;i<33;i++){
   const a=(i+noise()*.63)*tau/33,x=3.23*Math.sin(a),z=3.23*Math.cos(a)
   if(z<0&&Math.abs(x-bend(-z))<1.47||Math.abs(x)<1.31&&z>0||noise()<.21)continue
   const m=mesh(start,R.snowShelf(T,98+i),bank,x,-.095,z)
   m.scale.set(.51+.58*noise(),.21+.26*noise(),.37+.39*noise());m.rotation.y=a
  }
  function border(p,r,n){
   for(let i=0;i<n;i++){
    const a=i*tau/n,x=Math.sin(a)*r,z=Math.cos(a)*r
    if(Math.abs(x)<1.7||p===start&&z<0&&x>0||p!==start&&Math.abs(x+p.position.x-bend(-z-p.position.z))<2.65)continue
    prop(p,'Rocks',x,z,a,1+rand()*.8,-.18)
    if(i%3===0)prop(p,'Berries',x*.84,z*.84,a,.6)
   }
  }
  border(start,3.28,18)
  prop(start,'Pine',-2.48,-1.9,0,.83);prop(start,'Pine',2.9,-.95,.6,.51)
  // A closed, asymmetric ice lens. The large front pane stays clear over the face.
  const shell=group(start),faces=[],rings=[]
  shell.name='Glacier shell'
  for(const [radius,y,offset] of [[.86,.04,-.16],[1.14,.66,-.1],[1.03,2.04,.13],[.66,2.56,.29],[.06,2.84,.23]]){
   const row=[]
   for(let i=0;i<8;i++){
    const a=(i+.5)*tau/8+y*.07
    row.push([Math.sin(a)*radius+offset,y+(y>.1?(rand()-.5)*.25:0),Math.cos(a)*radius*.94])
   }
   rings.push(row)
  }
  const charge={value:0},frostTime={value:0},opacity={value:1}
  const crystal=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
   uniforms:{map:{value:ice},tm:frostTime,fade:opacity,charge},
   vertexShader:`
   attribute vec3 corner;
   varying vec3 vN,vB,vP;
   varying vec2 st;
   void main(){
    vP=position; vN=normalMatrix*normal;vB=corner;st=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`
   varying vec3 vN,vB,vP;varying vec2 st;
   uniform sampler2D map;uniform float tm,fade,charge;
   void main(){
    vec3 n=normalize(vN);
    vec3 frost=texture2D(map,st).rgb;
    float g=frost.g;
    float rim=pow(1.-abs(n.z),1.8);
    float top=smoothstep(1.97,2.82,vP.y);
    float foot=1.-smoothstep(.1,.67,vP.y);
    float shine=pow(abs(dot(n,normalize(vec3(-.5,.68,.55)))),9.);
    float dist=min(vB.x,min(vB.y,vB.z));
    float seam=1.-smoothstep(.001,.035+g*.06,dist);
    float chip=seam*smoothstep(.12,.52,g+rim*.5+shine*.27);
    float lit=clamp(rim*1.3+top*.44+shine*.51+chip*.83+foot*.42,0.,1.);
    vec3 col=mix(vec3(.008,.084,.27),vec3(.01,.75,.89),lit+g*.32);
    col+=vec3(.38,.55,.65)*top*g+frost*.32;
    float flash=pow(max(0.,cos(vP.y*2.3-vP.x*1.6+tm*1.38)),34.);
    col+=vec3(.84,1.,1.)*(chip+flash*(.09+.42*lit)+shine*.66);
    float rise=smoothstep(vP.y-.5,vP.y+.5,charge*3.7);
    col+=vec3(.48,1.65,2.2)*charge*(.09+.82*rise*seam+.32*rim);
    gl_FragColor=vec4(col,fade*min(.97,.14+lit*.86+g*.23));
    #include <colorspace_fragment>
   }`})
  const fragments=group(start),shardRand=Sim.rng(317)
  fragments.name='Ice fragments'
  const cutIce=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,
   specular:0xc4faff,shininess:36,transparent:true,opacity:.76,emissive:0x082637})
  const vector=(...v)=>new T.Vector3(...v)
  function fragment(points){
   const outer=points.map(p=>vector(...p))
   const mid=outer.reduce((a,b)=>a.add(b),vector()).multiplyScalar(1/3)
   const normal=outer[1].clone().sub(outer[0]).cross(outer[2].clone().sub(outer[0])).normalize()
   if(normal.dot(mid.clone().sub(vector(0,1.36,0)))<0)normal.negate()
   const thickness=.043+.265*shardRand()**1.6
   const center=mid.clone().addScaledVector(normal,-thickness*.5)
   const verts=[],size=.39+.6*shardRand()
   // Chip each corner independently. Give the inner face a different taper.
   for(let i=0;i<3;i++){
    const corner=outer[i]
    for(const j of [2,1]){
     verts.push(corner.clone().lerp(outer[(i+j)%3],.038+.28*shardRand()).lerp(mid,1-size).sub(center))
    }
   }
   for(let i=0;i<6;i++)verts.push(verts[i].clone().multiplyScalar(.68+.27*shardRand()).addScaledVector(normal,-thickness))
   const P=[],C=[]
   function face(a,b,c,hex){
    const tint=new T.Color(hex)
    for(const i of [a,b,c]){P.push(...verts[i].toArray());C.push(tint.r,tint.g,tint.b)}
   }
   for(let i=1;i<5;i++){
    face(0,i,i+1,thickness>.17?0x1872bc:0x62c5ef)
    face(6,7+i,6+i,0x3286c7)
   }
   for(let a=0;a<6;a++){
    const b=(a+1)%6
    face(a,b,b+6,a%2?0x8ceaff:0xd8faff);face(a,b+6,a+6,0x3780bf)
   }
   const piece=mesh(fragments,geo(P,C),cutIce)
   piece.userData.thickness=thickness
   let angle=Math.atan2(mid.z,mid.x-.09)+(shardRand()-.5)*.62
   if(Math.sin(angle)>0&&Math.abs(Math.cos(angle))<.29)angle+=Math.cos(angle)>0?-.38:.38
   const velocity=(2.16+shardRand()*3.53)*(1.17-thickness)
   const axis=vector(shardRand()-.5,shardRand()-.5,shardRand()-.5).normalize()
   let spin=(3+shardRand()*8)*(1.2-thickness),rot=0,vy=1.18+shardRand()*3.6,slide=velocity
   const pos=center.clone(),q=new T.Quaternion(),tmp=vector(),frames=[]
   // Fixed-step ballistic flight. Preserve spin across impacts and damp sliding on ice.
   for(let frame=0;frame<=180;frame++){
    if(frame){
     vy-=14/90;rot+=spin/90
     pos.x+=Math.cos(angle)*slide/90;pos.z+=Math.sin(angle)*slide/90;pos.y+=vy/90
     q.setFromAxisAngle(axis,rot)
    }
    const r=Math.hypot(pos.x,pos.z)
    if(r<3.48){
     let low=Infinity
     for(const v of verts)low=Math.min(low,tmp.copy(v).applyQuaternion(q).y)
     if(pos.y+low<.009){
      pos.y=.009-low
      if(vy<0){vy=vy<-.65?-vy*(.42-thickness*.35):0;slide*=.72;spin*=.6}
     }
    }
    frames.push([pos.x,pos.y,pos.z,rot])
   }
   faces.push({piece,frames,axis,delay:shardRand()*.055,end:1.26+shardRand()*.62})
  }
  const flare=mesh(start,new T.PlaneGeometry(7,7),new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,depthTest:false,
   uniforms:{power:{value:0}},
   vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*(modelViewMatrix*vec4(0.,0.,0.,1.)+vec4(position.xy,0.,0.));}',
   fragmentShader:'varying vec2 v;uniform float power;void main(){float r=length(v);float glow=exp(-r*r*26.)+1.8*exp(-r*15.);float line=exp(-abs(v.y)*76.-abs(v.x)*8.);gl_FragColor=vec4(vec3(.49,.86,1.)*glow+vec3(.8,.94,1.)*line,power);}'
  }),0,1.16,0)
  flare.renderOrder=50
  const pulse=mesh(start,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:{strength:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
   vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v;uniform float strength;void main(){float r=length(v);float a=smoothstep(.34,.85,r)*(1.-smoothstep(.85,1.,r));gl_FragColor=vec4(.36,.92,1.,a*a*strength);}'
  }),0,.018,0)
  pulse.rotation.x=-Math.PI/2
  const spray=new T.InstancedMesh(new T.OctahedronGeometry(1),basic(0xd9ffff),96)
  const splinters=Array.from({length:96},()=>[shardRand()*tau,2+shardRand()*6,1+shardRand()*5,.012+shardRand()*.046])
  const transform=new T.Object3D()
  spray.frustumCulled=false;start.add(spray)
  function shatter(dt,still){
   const force=still?0:ease((dt+breakAt)/breakAt)
   const ramp=force*force,phase=(dt+breakAt)*(24+19*force)
   shell.visible=dt<0
   shell.rotation.set(.024*ramp*Math.sin(phase*.83),.044*ramp*Math.sin(phase*1.14),.041*ramp*Math.sin(phase))
   shell.position.x=.034*ramp*Math.sin(phase*.91)
   charge.value=force*(.86+.14*Math.sin(phase*.49))
   const flash=still?0:Math.exp(-Math.abs(dt)*(dt<0?15:8))
   flare.visible=flash>.002;flare.material.uniforms.power.value=flash*1.36
   pulse.visible=!still&&dt>=0&&dt<.44
   pulse.scale.setScalar(.83+5.75*dt);pulse.material.uniforms.strength.value=.56*(1-ease(dt/.44))
   fragments.visible=!still&&dt>=0&&dt<1.9
   spray.visible=fragments.visible&&dt<.86
   if(!fragments.visible)return
   cutIce.emissive.setRGB(.004+flash*.14,.045+flash*.41,.089+flash*.62)
   for(const {piece,frames,axis,delay,end} of faces){
    const u=Math.max(0,dt-delay),k=Math.floor(u*90),a=frames[k],b=frames[k+1]
    piece.visible=u<end&&a[1]>-3
    if(!piece.visible)continue
    const at=i=>a[i]+(b[i]-a[i])*(u*90-k)
    piece.position.set(at(0),at(1),at(2))
    piece.quaternion.setFromAxisAngle(axis,at(3))
    piece.scale.setScalar(1-ease((u-end+.34)/.34))
   }
   if(spray.visible){
    splinters.forEach(([a,v,h,r],i)=>{
     const d=.54+v*dt,y=.83+h*dt-8*dt*dt
     transform.position.set(d*Math.sin(a),y,d*Math.cos(a))
     transform.rotation.set(dt*v,dt*h,a)
     const size=y>0?r*(1-ease(dt/.86)):0
     transform.scale.set(size,size*1.65,size)
     transform.updateMatrix();spray.setMatrixAt(i,transform.matrix)
    })
    spray.instanceMatrix.needsUpdate=true
   }
  }
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
   const b=(i+1)%8,A=rings[j],B=rings[j+1],P=[A[i],A[b],B[i],B[i],A[b],B[b]]
   const g=geo(P.flat(),null,P.flatMap(([x,y,z])=>[.5+x*.28+z*.13,y*.33]))
   g.setAttribute('corner',new T.Float32BufferAttribute([1,0,0,0,1,0,0,0,1,1,0,0,0,1,0,0,0,1],3))
   const pane=mesh(shell,g,crystal)
   fragment(P.slice(0,3));fragment(P.slice(3))
  }

  // Project the summit and the base into the same pixel grid as the crystal.
  // Premultiplied scattering plus transmission, fading behind the upper facets.
  const dawn={value:0}
  const rays=mesh(start,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   transparent:true,depthTest:false,depthWrite:false,premultipliedAlpha:true,
   uniforms:{age:dawn},vertexShader:`
   varying vec2 st,tip,foot;
   void main(){
    st=position.xy;
    vec4 a=projectionMatrix*modelViewMatrix*vec4(.22,2.78,0.,1.);
    vec4 b=projectionMatrix*modelViewMatrix*vec4(0.,0.,0.,1.);
    tip=a.xy/a.w;foot=b.xy/b.w;gl_Position=vec4(st,0.,1.);
   }
   `,fragmentShader:`
    varying vec2 st,tip,foot;uniform float age;
    float hash(vec2 q){return fract(sin(dot(q,vec2(41.31,33.17)))*13527.4);}
    float band(float x,float w){return exp(-x*x/(w*w));}
    void main(){
     float t=max(0.,age-.48),day=smoothstep(.92,3.52,t);
     float y=1.-st.y, end=1.-tip.y;
     float arrival=smoothstep(.45,1.7,t);
     float front=smoothstep(y-.36,y+.32,1.45*t-.32);
     float power=smoothstep(0.,.63,t)*(1.-smoothstep(2.47,4.17,t));
     float width=.31+.42*y;
     float x=(st.x-tip.x+.32*(end-y))/width;
     float a=x+.017*sin(t*1.6+x*3.);
     float streak=.23*band(a,.92)+.26*band(a+.17,.24)+.12*band(a+.54,.072)+.32*band(a-.18,.115)+.11*band(a-.46,.18);
     float beam=streak*front*(1.-smoothstep(end-.13,end+.46,y))*(1.-.34*y);
     vec2 p=(st-tip)*vec2(1.66,1.);
     float glint=band(length(p),.31)*arrival;
     float dust=0.;
     for(int i=0;i<2;i++){
       vec2 q=st*vec2(26.,15.)+vec2(.46*sin(t+st.y*3.),t*.7)+float(i)*37.9;
       vec2 id=floor(q);
       float h=hash(id);
       dust+=step(.74,h)*band(length(fract(q)-.2-.6*vec2(h,hash(id.yx))),.046)*(.55+.45*sin(t*3.+h*58.));
     }
     vec2 mid=(foot+tip)*.5;
     float pool=band(length((st-foot)*vec2(1.,2.6)),.52)*arrival;
     float reveal=arrival*band(length((st-mid)*vec2(1.6,.95)),.79);
     vec3 light=vec3(.45,.8,1.)*(beam+.19*pool)+vec3(.96,.98,1.)*(.34*glint+beam*dust*2.);
     gl_FragColor=vec4(light*power,(1.-day)*(1.-reveal*.93));
    }
   `
  }))
  rays.frustumCulled=false;rays.renderOrder=9999;rays.name='First light'
  const chips=[],stones=[],pieces=Array.from({length:6},()=>slab(.84,6+Math.floor(rand()*4)))

  // Scatter cells in world space so fractures have no cross-path rows.
  // The crystal texture stays registered across fractures as they settle.
  const glaze=new T.ShaderMaterial({
   side:T.DoubleSide,vertexColors:true,uniforms:{frost:{value:ice},time:frostTime},
   vertexShader:`
    varying vec2 st;varying vec3 tint;
    void main(){st=uv;tint=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,
   fragmentShader:`
    uniform sampler2D frost;uniform float time;
    varying vec2 st;varying vec3 tint;
    void main(){
     vec2 q=st*.108;
     vec3 a=texture2D(frost,q).rgb;
     float fine=texture2D(frost,q.yx*2.73+.27).g;
     float crystal=clamp(a.g*1.58+.27*fine,0.,1.);
     float drift=sin(st.y*1.06+st.x*.77+.38*time);
     float rim=smoothstep(.82,1.,tint.r+.11*fine);
     float fleck=smoothstep(.51,.74,fine)*.38;
     float cloudy=smoothstep(.26,.94,tint.b*.42+crystal*.42+.07*drift);
     vec3 water=mix(vec3(.012,.086,.28),vec3(.068,.48,.65),tint.g*.65+crystal*.35);
     vec3 col=mix(water,vec3(.79,.966,1.),clamp(cloudy+fleck+rim*(.04+.23*tint.b),0.,1.));
     col+=vec3(.24,.25,.21)*pow(max(0.,drift),18.)*crystal;
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
    }
   `
  })
  ice.wrapS=ice.wrapT=T.RepeatWrapping
  let seed=4795
  const seeds=[],rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  for(let i=0;i<1750;i++){
   const s=.5+rng()*49,x=bend(s)+7.4*(rng()-.5)
   const gap=.44+.31*rng()+.168*Math.sin(s*1.27+x*.35)
   if(!seeds.some(([u,v])=>(u-x)**2+(v-s)**2<gap*gap))seeds.push([x,s])
  }
  function cell(x,s){
   let poly=[[x-2,s-2],[x+2,s-2],[x+2,s+2],[x-2,s+2]]
   for(const [u,v] of seeds){
    const dx=u-x,dz=v-s
    if(Math.abs(dz)>4||Math.abs(dx)>4||(!dx&&!dz))continue
    const half=(dx*dx+dz*dz)*.5
    const dist=([a,b])=>(a-x)*dx+(b-s)*dz-half
    const next=[]
    for(let i=0;i<poly.length;i++){
     const a=poly[i],b=poly[(i+1)%poly.length],da=dist(a),db=dist(b)
     if(da<=0)next.push(a)
     if((da<=0)!==(db<=0)){
      const t=da/(da-db)
      next.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
     }
    }
    poly=next
   }
   return poly
  }
  function floe(x,s,edge){
   const corners=cell(x,s),poly=[],P=[],C=[],U=[]
   // Both neighbours regenerate the same kinks, irrespective of winding.
   for(let i=0;i<corners.length;i++){
    const a=corners[i],b=corners[(i+1)%corners.length]
    poly.push(a)
    const [u,v]=a[0]<b[0]?[a,b]:[b,a]
    const dx=v[0]-u[0],dz=v[1]-u[1],len=Math.hypot(dx,dz)
    if(len<.33)continue
    const h=Math.sin(Math.round(u[0]*100)*7+Math.round(v[1]*100)*13)
    const j=.49+.18*h,k=.049*h
    poly.push([u[0]+j*dx-k*dz,u[1]+j*dz+k*dx])
   }
   const grain=rng(),value=.16+.73*rng()
   const depth=.36+.38*rng(),height=-.012+.009*rng()
   function put(p,tint){
    P.push(...p);C.push(...tint);U.push(x+p[0],p[2]-s)
   }
   const local=([a,b],q,h)=>[(a-x)*q,h,(s-b)*q]
   const color=c=>new T.Color(c).toArray()
   const center=[0,value,grain*.64+edge*.37]
   const inset=.951+.043*rng()
   for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length]
    const rim=[.71+.29*grain,value*.77+.18,.085+grain*.57+edge*.49]
    put([0,0,0],center);put(local(a,inset,0),rim);put(local(b,inset,0),rim)
   }
   const topCount=P.length/3
   for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length]
    let u=local(a,inset,0),v=local(b,inset,0)
    const facing=(b[0]-a[0])*.65+(a[1]-b[1])*.35
    for(const [width,y,light,dark] of [[1.005,-.036,0x78c6de,0x387da5],[.91,-depth*.69,0x539bc9,0x225184],[.66,-depth,0x234880,0x122b56]]){
     const l=local(a,width,y),r=local(b,width,y)
     const c=color(facing>0?light:dark)
     for(const p of [u,v,l,v,r,l])put(p,c)
     u=l;v=r
    }
   }
   const g=geo(P,C,U);g.addGroup(0,topCount,0);g.addGroup(topCount,P.length/3-topCount,1)
   const m=mesh(stage,g,[glaze,lip]);m.name='Glacier floe';m.userData.landing=s>=42
   stones.push({s,m,x,z:-s,delay:rng()*.18,dx:rng()*1.4-.7,y:height})
  }
  for(const [x,s] of seeds){
   if(s<1.75||s>47)continue
   const offset=Math.abs(x-bend(s))
   const width=1.89+.17*Math.sin(s*1.3)+.13*Math.cos(s*.73+x)
   if(offset<width||offset<2.1&&offset<width+.32*rng()){
    floe(x,s,ease((offset-.91)/1.13))
   }else if(offset<width+.9&&rng()<.48){
    const m=mesh(stage,pieces[chips.length%pieces.length],[top,lip],x,-.43,-s)
    const size=.073+.24*rng()
    m.scale.set(size,size*.68,size*(.38+rng()*.69));m.rotation.set(.42*rng(),s,.57*rng())
    chips.push({m,s})
   }
  }
  const guide=person(stage,'Scout',0,-3),shade=pool(stage,0,0,.49),lamp=prop(stage,'Lantern',0,0,0,.66)
  const spots=[]
  function island(x,z,r){
   const p=group(stage);p.position.set(x,0,z);p.name='Memory '+spots.length

   // Village ground courses from j2.js, centred on the local fountain.
   const stone=slab(r,36,1.6)
   const earth=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`
    varying vec2 ground;
    void main(){ground=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,fragmentShader:`
    varying vec2 ground;uniform float radius;
    float hash(vec2 q){return fract(sin(dot(q,vec2(13.31,78.1)))*4382.6);}
    void main(){
      vec2 q=floor(ground*22.)/22.;
      float f=hash(floor(q*2.))*.08+hash(q)*.07;
      float edge=length(q)/radius+.06*sin(q.x*3.+q.y)+.045*cos(q.y*5.)+f;

      vec2 d=ground+vec2(0.,.35);
      float ring=length(d),course=floor(ring/.735);
      float count=max(8.,floor((course+.5)*4.45+.5));
      float arc=(atan(d.y,d.x+.00001)/6.2831853+.5)*count;
      vec2 uv=vec2(arc+.5*mod(course,2.),ring/.735);
      float g=hash(q);
      vec2 joint=abs(fract(uv)-.5);
      float seam=max(joint.x,joint.y)+.13*max(0.,joint.x+joint.y-.74)+(g-.5)*.032;
      vec3 sand=mix(vec3(.5271,.2664,.1746),vec3(.855,.5906,.3663),hash(floor(uv)+41.)*.78+f*1.45);
      if(course==6.||course==12.)sand=mix(sand,vec3(.4125,.1559,.1046),.55);
      sand*=1.+(g-.5)*.064+(f-.075)*.64;
      if(seam>.425)sand*=fract(uv.y)<.5?1.10:.89;
      sand=mix(sand,vec3(.283,.1274,.0908),smoothstep(.464,.508,seam)*.84);
      gl_FragColor=vec4(mix(sand,vec3(.74,.84,.96),smoothstep(.79,1.,edge)),1.);
      #include <colorspace_fragment>
    }
   `,uniforms:{radius:{value:r}}})
   mesh(p,stone,[earth,lip],0,0,0).name="Village ground"
   spots.push(p);border(p,r*.96,21)
   return p
  }
  function snowRim(p,r){
   for(let i=0;i<16;i++){
    const a=i*tau/16,x=Math.sin(a)*r,z=Math.cos(a)*r
    if(Math.abs(x+p.position.x-bend(-p.position.z-z))<2.65)continue
    mesh(p,R.snowShelf(T,i),new T.MeshLambertMaterial({color:0xc8dcfa}),x,-.1,z).scale.set(.9,.35,.82)
   }
  }
  const port=island(bend(13)+6,-14,5.55)
  snowRim(port,4.7)
  prop(port,'Warehouse',-.85,-2.28);prop(port,'Harbor-Crane',2.21,-.65,-.4)
  prop(port,'Lamp',-3.36,-1.17);prop(port,'Sacks',-2.7,1.5);prop(port,'Crate',-1.75,1.75)
  prop(port,'Barrel',-2.4,2.35);prop(port,'Pine',-3.2,-3.1)
  const raft=prop(port,'Raft',1,5.6,.25,1,-.87)
  const docker=person(port,'Human-Dockhand',-1.04,.76,-.78)
  const worker=person(port,'Yeti-Resident',1,1.5),parcel=prop(port,'Crate',0,0,0,.66,.5)
  const bazaar=island(bend(29)-6,-30,5.85)
  snowRim(bazaar,5.14)
  for(const s of [-1,1]){
   prop(bazaar,s<0?'Gold-NPC-Market':'LOFI-Player-Market',s*2.23,-1.73,-s*.13)
   prop(bazaar,'Lamp',s*3.36,1.7,s>0?Math.PI:0);prop(bazaar,'Flowerbox',s*3.25,.45)
   person(bazaar,s<0?'Merchant':'Yeti-Resident',s<0?-1.98:1.9,.14,-s*.97)
   prop(bazaar,'Pine',s*3.4,-3.5)
  }
  const child=person(bazaar,'Junior',-.91,.92,-2.18)
  const cable=new T.CatmullRomCurve3(Array.from({length:21},(_,i)=>new T.Vector3((i-10)*.43,3.49+.013*(i-10)**2,-2.9)))
  mesh(bazaar,new T.TubeGeometry(cable,24,.029,4,false),basic(0xb88346))
  const flags=[0xda6448,0x409cbc,0xfbc453,0x3bada3,0xaa637c].map(c=>basic(c,{side:T.DoubleSide}))
  for(let i=0;i<19;i++)mesh(bazaar,new T.PlaneGeometry(.36,.55),flags[i%5],(i-9)*.43,3.22+.013*(i-9)**2,-2.9)
  const square=island(bend(46),-50.5,8)
  snowRim(square,7.2);prop(square,'Yeti-SUI-Fountain-Dry',0,-.35)
  const springTime={value:0}
  square.add(riverSpring(T,springTime,{x:0,z:-.35}))
  for(const s of [-1,1]){
   prop(square,'Lamp',s*4.96,3.28,s>0?Math.PI:0);prop(square,'Pine',s*5.8,-3.48)
   prop(square,s<0?'Gold-NPC-Market':'LOFI-Player-Market',s*4.6,-1.67,-s*.34)
   prop(square,'Flowerbox',s*4.33,3.87)

  }
  // Each actor has a work station. Hand-held props use the posed skeleton.
  const [seller,packer]=cast.filter(r=>r.root.parent===bazaar)
  const helper=person(square,'Junior',-3.16,4.07,-1.78)
  const repair=person(square,'Yeti-Villager',-3.13,2.18,-1.34)
  const tea=person(square,'Elder',-4.85,.85,.76)
  const thrower=person(square,'Junior',1.95,4.05,1.93)
  const catcher=person(square,'Yeti-Villager',4.28,2.15,-.96)
  const reader=person(square,'Elder',3.15,.6,1.23)
  function hold(r,name,f,hand='handR'){
   const obj=prop(r.root.parent,name,0,0,0,f,-1)
   r.held={obj,hand};return obj
  }
  hold(docker,'Lantern',.82)
  hold(packer,'Bottle',.34)
  hold(helper,'Mug',.32,'handL')
  hold(repair,'Wrench',.63)
  hold(tea,'Mug',.35)
  hold(reader,'Lantern',.82,'handL')
  prop(square,'Valve',-3.94,2.4,1.35,.89)
  prop(square,'Noticeboard',4.28,.52,-1.36,.71)
  prop(bazaar,'Basket',1.1,.78,0,.86)
  const rope=prop(bazaar,'Coil',0,0,0,.65,-1)
  const ball=mesh(square,new T.IcosahedronGeometry(.165,1),new T.MeshLambertMaterial({color:0xebfbff}))
  function handAt(r,key,out){
   r.J[key].getWorldPosition(out)
   return r.root.parent.worldToLocal(out)
  }
  const target=new T.Vector3()
  const jobs=['guide','check cargo','stack crate','sell rope','pack bottle','receive coil','water flowers','tighten valve','drink','throw snow','catch snow','read notice']
  cast.forEach((r,i)=>r.root.userData.task=jobs[i])
  const dots=[],moteg=new T.BufferGeometry()
  for(let i=0;i<750;i++){
   const s=i/750*50
   dots.push(bend(s)+rand()*7-3.5,rand()*2.75,-s)
  }
  moteg.setAttribute('position',new T.Float32BufferAttribute(dots,3))
  const dust=new T.Points(moteg,new T.PointsMaterial({size:.038,color:0x8dfdff,transparent:true,opacity:.88,depthWrite:false}))
  stage.add(dust)
  art={stride:0,restart(){for(const r of cast){r.last=r.prevX=r.prevZ=undefined;r.walkCycle=0;r.root.rotation.y=r.origin.a}for(const p of spots)p.userData.enter=null;for(const p of stones)p.time=null;this.stride=0},
   render(phase,age,still){
    const t=still?0:clock,wake=phase==='frozen',burst=wake?-breakAt:phase==='thaw'?age-breakAt:3
    const show=phase==='trail'||phase==='cross',progress=show?front:wake?0:7*ease((burst-.7)/1.55)
    rays.visible=wake&&!still&&age<4.7;dawn.value=age
    start.visible=d<16
    shatter(burst,still)
    shelfTime.value=t;thaw.value=still?0:burst<0?charge.value*.73:1-ease(burst/.72)
    cracks.opacity=.56+.41*thaw.value
    frostTime.value=t;opacity.value=1
    spots.forEach((p,i)=>{
     const s=stops[i]
     if(d>=(i===2?38.9:s-1.65)&&p.userData.enter==null)p.userData.enter=clock
     const u=p.userData.enter==null?0:(still?1:ease((clock-p.userData.enter)/(i===2?.43:.84)))*(1-ease((d-s-4)/4))
     p.visible=u>0;p.position.y=still?0:-6*(1-u)
     p.scale.setScalar(1)
    })
    for(const p of stones){
     if(p.m.userData.landing){
      p.m.visible=square.visible
      p.m.position.set(p.x,square.position.y+p.y,p.z)
      continue
     }
     if(p.s<=progress&&p.time==null)p.time=clock+(still?0:p.delay)
     p.m.visible=p.time!==null&&clock>=p.time&&p.s>d-13
     if(!p.m.visible)continue
     const u=still?1:Math.max(clamp((clock-p.time)/.62),ease((d+4.5-p.s)/2.45)),b=1-u
     p.m.position.set(p.x+p.dx*b*b,p.y-4.6*b*b,p.z+1.4*b*b)
     p.m.rotation.set(.52*b,b*.94,b*.32);p.m.scale.setScalar(.35+.65*ease(u))
    }
    for(const {m,s} of chips){m.visible=s<progress&&s>d-11;m.position.y=-.47+.14*Math.sin(t+s)}
    const g=lead,face=guide.root
    face.visible=lamp.visible=guide.shade.visible=show||burst>1.65
    face.position.set(bend(g)+guideOffset,.04,-g)
    guide.shade.position.set(face.position.x,.066,-g)

    const cycle=(t,period)=>.5-.5*Math.cos(t*tau/period)
    const lift=ease((cycle(t,4.8)-.12)*1.6)
    const trade=ease((cycle(t,6)-.26)*2.1)
    const flight=cycle(t,3.18),pass=ease((flight-.13)/.74)
    const load=cycle(t,3.66)
    for(const r of cast){
     if(!r.root.visible||!r.root.parent.visible)continue
     const {root,J,origin,phase:offset}=r,pos=root.position
     const dx=pos.x-(r.prevX??pos.x),dz=pos.z-(r.prevZ??pos.z)
     const dt=Math.max(.001,clock-(r.last??clock)),dist=Math.hypot(dx,dz)
     const moving=dist>.0001&&dt<.6&&dist<2.5
     const pace=moving?clamp(dist/dt/1.4):0
     r.prevX=pos.x;r.prevZ=pos.z;r.last=clock
     r.walkCycle=(r.walkCycle||0)+(moving?dist*4.55:0)
     const idle=1-pace,beat=Math.sin(t*3.6+offset),nod=Math.sin(t*5.2+offset)
     let angle=moving?Math.atan2(dx,dz):origin.a+.15*beat
     if(r===guide&&!moving)angle=Math.atan2(bend(d)+side-pos.x,g-d)

     if(r!==guide)angle=origin.a
     const delta=angle-root.rotation.y
     root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(still?1:1-Math.exp(-dt*12))
     r.shade.position.set(pos.x,.058,pos.z)
     YetiModels.animate(r,t,pace)
     J.head.rotation.y=idle*.26*Math.sin(t*1.8+offset)
     J.armR.rotation.x=.56*Math.sin(r.walkCycle)*pace+.08*beat
     J.armR.rotation.z=-.09;J.foreR.rotation.x=-.22-.22*pace
     if(r===guide){
      const talk=line>=0&&lines[index]?.[line]?.[0]==='Scout'
      J.armR.rotation.z=-.58;J.foreR.rotation.x=-.64
      J.armR.rotation.x*=.38
      if(talk){
       J.armL.rotation.z=.8+.27*beat;J.armL.rotation.x=-.51
       J.foreL.rotation.x=-.82+.32*nod;J.head.rotation.x=.16*nod
      }

     }else{
      const lean=(pitch,turn=0)=>{
       J.torso.rotation.x+=pitch;J.torso.rotation.y+=turn
       J.head.rotation.x+=pitch*.47;J.head.rotation.y=turn*.53+.075*beat
      }
      const reach=(side,lift,bend,inward=0)=>{
       J['arm'+side].rotation.set(-lift,0,(side==='R'?1:-1)*inward)
       J['fore'+side].rotation.set(-bend,0,0)
      }
      if(r===worker){
       lean(.56*(1-lift),-.42+.84*lift)
       J.hips.position.y-=.135*(1-lift)
       for(const k of ['R','L']){
        reach(k,.51+.53*lift,.16+.44*lift,.17)
        J['leg'+k].rotation.x=-.56*(1-lift);J['shin'+k].rotation.x=.83*(1-lift)
       }
      }else if(r===docker){
       const inspect=cycle(t,4.2)
       lean(.46*inspect,.56-.85*inspect)
       reach('R',.37+.54*inspect,.39)
       reach('L',.12+.83*(1-inspect),.33,.16)
      }else if(r===seller||r===child){
       const give=r===seller?trade:1-trade
       lean(.12+.22*give)
       for(const k of ['L','R'])reach(k,.6+.48*give,.57,.24)
       J.head.rotation.x+=.18*nod
      }else if(r===packer){
       lean(.62*load,.63-.95*load)
       reach('R',1.04-.55*load,.48,.16);reach('L',.33+.52*load,.36,.19)
      }else if(r===helper){
       const pour=cycle(t,3.26)
       lean(.41*pour,-.18);reach('L',.53+.47*pour,.51,.2)
       J.armR.rotation.z=-.49*pour
       r.held.obj.rotation.z=-1.44*pour
      }else if(r===repair){
       const crank=cycle(t,1.48)
       lean(.29+.16*crank,.37*crank)
       reach('R',.72,.25+.81*crank,.2);reach('L',.86,.16,.24)
       r.held.obj.rotation.z=1.3*crank-.58
      }else if(r===tea){
       const sip=ease((cycle(t,5.1)-.23)*1.69)
       lean(.11-.26*sip);reach('R',.28+.42*sip,.77+1.34*sip,.51)
       J.head.rotation.x-=.23*sip;r.held.obj.rotation.x=-.69*sip
      }else if(r===reader){
       const scan=cycle(t,4.65)
       lean(.13+.2*scan,.29-.56*scan)
       reach('L',.55+.63*scan,.41)
       reach('R',1.22-.44*scan,.19,.14)
       J.head.rotation.x=.3*scan-.21
      }else if(r===thrower||r===catcher){
       const wind=r===thrower?flight:1-flight
       const release=Math.sin(pass*Math.PI)
       lean(.26-.51*release,.43*wind-.19)
       for(const k of ['R','L'])reach(k,.66+.83*release,.46+.34*wind,.23)
      }
      if(r.held){
       const item=r.held.obj
       handAt(r,r.held.hand,item.position)
       item.position.y-=item.scale.x*(r===docker||r===reader?.88:.34)
       item.rotation.y=root.rotation.y
      }
     }
    }
    function midway(obj,a,b,q){
     handAt(a,'handR',obj.position)
     obj.position.lerp(handAt(b,'handL',target),q)
    }
    midway(parcel,worker,worker,.5)
    parcel.position.y=Math.max(.029,parcel.position.y-.26)
    parcel.rotation.y=worker.J.torso.rotation.y
    midway(rope,seller,child,trade)
    rope.position.y+=.21*Math.sin(trade*Math.PI)-.11
    rope.rotation.y=trade*2
    midway(ball,thrower,catcher,pass)
    ball.position.y+=1.52*Math.sin(Math.PI*pass)
    const a=Math.sin(guide.walkCycle||0)*clamp(this.stride)
    guide.J.handR.getWorldPosition(lamp.position);stage.worldToLocal(lamp.position)
    lamp.position.y-=.31;lamp.rotation.z=a*.29
    shade.position.set(bend(d)+side,.064,-d)
    raft.position.y=-.93+.07*Math.sin(t*2)
    dust.position.y=.32*Math.sin(t*1.6);dust.position.x=.28*Math.cos(t)
    dust.geometry.setDrawRange(0,Math.min(750,Math.ceil((progress+1)*15)))
    springTime.value=t
    for(const {m,bulb,spill,held} of lamps){
     spill.visible=m.visible
     if(!m.visible||!m.parent.visible)continue
     spill.position.copy(bulb.position).applyQuaternion(m.quaternion).multiplyScalar(m.scale.x).add(m.position)
     spill.scale.setScalar(held?2.1+.72*spill.position.y:4.85)
     spill.position.y=.026
    }
    lights.forEach((v,i)=>v.scale.setScalar(1+.041*Math.cos(t*5+i)+.019*Math.sin(t*9+i*2)))
   },sky}
  art.restart()
 }
 function pose(H,phase,age,still){
  if(!stage)return
  stage.visible=['frozen','thaw','trail','cross'].includes(phase)
  if(!stage.visible)return
  H.root.position.set(R.X-41+bend(d)+side,base+.04,-35-d)
  art.render(phase,age,still)
  if(phase==='trail'||phase==='cross'){
   if(line>=0&&H.J){
    const speaking=lines[index]?.[line]?.[0]==='Lofi',t=still?0:clock
    H.J.head.rotation.x=(speaking?.16:.06)*Math.sin(t*4.3)
    H.J.torso.rotation.y=.11*Math.sin(t*2.6)
    if(speaking){H.J.armL.rotation.x=-.66+.2*Math.sin(t*3.8);H.J.foreL.rotation.x=-.89+.27*Math.sin(t*5.1)}
   }
   H.va=heading;H.root.rotation.y=heading;H.root.updateMatrixWorld(true)
   return true
  }
 }
 function camera(phase,age,still){
  const aspect=innerWidth/innerHeight,k=Math.max(1,1.24/aspect)
  const u=phase==='frozen'?0:phase==='thaw'?ease((age-breakAt+.05)/2.2):1
  const span=(5.35+u*7.05+(phase==='frozen'&&!still?3*(1-ease(age/2.4)):0)+look*1.7)*k
  const x=bend(d)+side*.46+pan,z=-d-u*(2.45+tilt)
  const w=span*Math.max(2.15,aspect*1.2)
  art.sky.scale.set(w,w*1.1,1);art.sky.position.set(x*.79,-7,z-9+Math.sin(d*.18)*1.15)
  return [R.X-41+x,base+1,-35+z,span]
 }
 reset()
 R.glacier={breakAt,install,pose,tick,advance,camera,reset,input:i=>axis=i,get speed(){return speed},get distance(){return d},get ready(){return !!art},hide(){if(stage)stage.visible=false}}
})()
