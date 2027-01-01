// World lighting and temporal resolve for the orthographic pixel renderer.
(()=>{
 const mode=new URLSearchParams(location.search).get('render')
 if(mode==='classic')return
 const detail=new Map(), reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const status={water:mode!=='light',environment:'loading',frames:0,cuts:0,temporal:false,blur:false}
 // Procedural microdetail in tangent space. Pigment and silhouettes stay on the source atlas.
 function surface(T,name){
  const type=/Ice|Fountain|Valve|Crane|Winch|Wrench|Pipe|Gear|Metal|Lamp|Lantern|Buoy|Cutter|Mug/.test(name)?'polished':
   /Pine|Larch|Berries|Hay|Sacks|Bush|Flower|Tent/.test(name)?'matte':
   /Rocks|Cave|Stump/.test(name)?'stone':'grain'
  if(detail.has(type))return detail.get(type)
  const n=128,xyz=new Uint8Array(n*n*4),rough=new Uint8Array(n*n*4)
  const tau=Math.PI*2/n,grain=type==='grain',hard=type==='polished'
  const height=(x,y)=>{
   const u=x*tau,v=y*tau
   return .42*Math.sin(13*u+Math.sin(5*v)*1.6+(grain?0:9*v))+.22*Math.sin(29*u+3*Math.cos(3*v)+v*7)+.24*Math.cos(u*9+v*(grain?2:18))+.12*Math.cos(43*u+v*37)
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=(y*n+x)*4,h=height(x,y)
   const normal=new T.Vector3(height(x-1,y)-height(x+1,y),height(x,y-1)-height(x,y+1),1).normalize()
   xyz.set([128+normal.x*126,128+normal.y*126,128+normal.z*126,255],i)
   const r=Math.round((hard?.46:grain?.77:.89)*255+23*h)
   rough.set([r,r,r,255],i)
  }
  const make=data=>{
   const tex=new T.DataTexture(data,n,n)
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(7,7)
   tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
   return tex
  }
  const params={normalMap:make(xyz),roughnessMap:make(rough),normalScale:new T.Vector2().setScalar(hard?.17:.28),roughness:1}
  detail.set(type,params)
  return params
 }
 function material(T,name,map){
  const params=surface(T,name),mat=new T.MeshStandardMaterial({...params,metalness:/Valve|Wrench|Pipe|Cutter|Winch/.test(name)?.69:.025,map,side:T.DoubleSide})
  mat.emissiveMap=map;mat.emissive.setRGB(.052,.055,.072)
  mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    float brass=smoothstep(.16,.48,diffuseColor.r)*smoothstep(.09,.29,diffuseColor.g)*(1.-smoothstep(.06,.21,diffuseColor.b));
    metalnessFactor=max(metalnessFactor,brass*.42);
    roughnessFactor=mix(roughnessFactor,.38,brass*.64);
   `)
  }
  return mat
 }
 async function environment(T,renderer,scene){
  try{
   const {HDRLoader}=await import('./HDRLoader.js')
   const source=await new HDRLoader().loadAsync('hd2d/winter_river.hdr')
   const gen=new T.PMREMGenerator(renderer)
   try{
    const target=gen.fromEquirectangular(source)
    scene.environment=target.texture
    scene.environmentIntensity=.34
    status.environment='Winter River'
    scene.addEventListener('dispose',()=>target.dispose())
   }finally{gen.dispose();source.dispose()}
  }catch(e){status.environment='fallback';console.warn('Winter River unavailable',e)}
 }
 // Track projected root motion of nearby skinned actors. Reproject static surfaces by depth.
 const resolve=`
 uniform sampler2D raw,depthMap,history;
 uniform mat4 prevFromCurrent;
 uniform vec2 size,shift;
 uniform float valid,shutter,rangeZ,unit,phase;
 uniform int nActor;
 uniform vec4 motion[12];
 uniform vec3 up;
 vec3 reflectedWater(vec3 base,vec2 uv,float z){
  vec2 ripples=vec2(sin(uv.y*135.+phase*1.8),sin(uv.x*86.+phase));
  vec3 N=normalize(up+vec3(ripples*.046,0.));
  vec3 R=reflect(vec3(0.,0.,-1.),N);
  float F=.02037+.97963*pow(1.-max(0.,N.z),5.);
  vec3 radiance=vec3(.33,.54,.79);
  float previous=0.;
  for(int i=1;i<=24;i++){
   float t=float(i);
   float travel=unit*(t+.14*t*t);
   vec2 q=uv+R.xy*travel/(unit*size);
   if(any(greaterThan(q,vec2(1.)))||any(lessThan(q,vec2(0.))))break;
   float delta=(z-texture(depthMap,q).r)*rangeZ-R.z*travel;
   if(delta>0.&&previous<=0.&&delta<.46+travel*.09){
    vec4 sampleColor=texture(raw,q);
    if(sampleColor.a>.97||abs(sampleColor.a-.75)<.035){
     radiance=mix(radiance,sampleColor.rgb,1.-smoothstep(2.,6.,travel));
     break;
    }
   }
   previous=delta;
  }
  return mix(base,radiance,F);
 }
 in vec2 uv0;out vec4 result;
 vec3 tap(vec2 at){return texture(raw,at).rgb;}
 void main(){
  vec2 uv=uv0;
  vec4 c=texture(raw,uv);
  float z=texture(depthMap,uv).r;
  vec3 ndc=vec3(uv,z)*2.-1.;
  vec4 past=prevFromCurrent*vec4(ndc,1.);
  vec3 old=past.xyz/past.w*.5+.5;
  vec2 vel=(uv-old.xy)*size-shift;
  vec2 texel=1./size;
  bool actor=c.a>.7&&c.a<.8;
  if(actor){
   float radius=1.1/unit;
   for(int i=0;i<12;i++){
    if(i>=nActor)break;
    vec4 m=motion[i];
    float dist=length((m.xy-uv)*size);
    if(dist<radius){
     radius=dist;
     vel=m.zw;
     old.xy=uv-(vel+shift)/size;
    }
   }
  }
  vec3 value=c.rgb;
  if(valid>.5&&z<.9999&&all(greaterThan(old.xy,vec2(0.)))&&all(lessThan(old.xy,vec2(1.)))){
   vec4 prior=texture(history,old.xy);
   float confidence=1.-smoothstep(.034,.18,abs(prior.a-old.z)*rangeZ);
   vec3 a=tap(uv+vec2(texel.x,0.)),b=tap(uv-vec2(texel.x,0.));
   vec3 d=tap(uv+vec2(0.,texel.y)),e=tap(uv-vec2(0.,texel.y));
   vec3 lo=min(c.rgb,min(min(a,b),min(d,e))),hi=max(c.rgb,max(max(a,b),max(d,e)));
   vec3 ref=clamp(prior.rgb,lo,hi);
   float change=length(ref-c.rgb)/(.16+length(c.rgb));
   float weight=(actor?.15:.68)*confidence*(1.-smoothstep(.12,.66,change));
   value=mix(value,ref,weight);
   float speed=length(vel);
   if(shutter>0.&&speed>1.6&&speed<28.){
    vec2 path=vel*texel*min(.35,2.6/speed);
    vec3 acc=value;float total=1.;
    for(int i=1;i<=4;i++){
     vec2 q=uv+path*(float(i)*.25-.625);
     float w=1.-smoothstep(.06,.32,abs(texture(depthMap,q).r-z)*rangeZ);
     vec4 sampleColor=texture(raw,q);
     if(actor!=(abs(sampleColor.a-.75)<.05))w=0.;
     acc+=sampleColor.rgb*w;total+=w;
    }
    value=mix(value,acc/total,(actor?.43:1.)*shutter*smoothstep(1.6,6.,speed));
   }
  }
  if(abs(c.a-.9)<.012)value=reflectedWater(value,uv,z);
  result=vec4(value,z);
 }`
 function create(T,renderer,cam,rt){
  const temporal=mode!=='light'&&renderer.capabilities.isWebGL2
  const make=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  let read=make(),write=make(),ready=false,last=0,seq=0,night=0
  const prev=new T.Matrix4(),vp=new T.Matrix4(),saved=new T.Matrix4(),jitter=new T.Vector2(),oldJitter=new T.Vector2()
  const points=Array.from({length:12},()=>new T.Vector4()),positions=new WeakMap()
  const tmp3=new T.Vector3()
  const uni={nActor:{value:0},motion:{value:points},phase:{value:0},up:{value:new T.Vector3()},unit:{value:1},raw:{value:rt.texture},depthMap:{value:rt.depthTexture},history:{value:null},size:{value:new T.Vector2()},prevFromCurrent:{value:new T.Matrix4()},valid:{value:0},shutter:{value:0},shift:{value:new T.Vector2()},rangeZ:{value:1}}
  const material=new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:uni,
   vertexShader:'out vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:resolve})
  const flat=new T.Mesh(new T.PlaneGeometry(2,2),material),oc=new T.OrthographicCamera(-1,1,1,-1,0,1)
  flat.frustumCulled=false
  const lastEye=new T.Vector3(),lastView=new T.Quaternion()
  let lastSpan=0
  const samples=[[-.25,-.0625],[.125,.1875],[-.125,.0625],[.25,-.1875]]
  renderer.domElement.addEventListener('webglcontextrestored',()=>{ready=false})
  return function render(scene,ar){
   const W=ar?.world
   night=W?.noite?.(W.hora)||0
   if(scene.environment)scene.environmentIntensity=.37-.29*night
   const w=rt.width,h=rt.height,now=performance.now()
   const active=temporal&&w>4&&h>4
   const dt=now-last;last=now
   if(w!==read.width||h!==read.height||dt>210||!active)ready=false
   if(active){read.setSize(w,h);write.setSize(w,h)}
   saved.copy(cam.projectionMatrix)
   // Test the snapped camera BEFORE adding a sample offset. The previous VP
   // contains jitter, so comparing against it would keep a stationary view moving.
   const span=cam.top-cam.bottom
   const moving=lastEye.distanceToSquared(cam.position)>(.45*span/h)**2||
    Math.abs(span-lastSpan)>.45*span/h||lastView.angleTo(cam.quaternion)>.45/h
   lastEye.copy(cam.position);lastView.copy(cam.quaternion);lastSpan=span
   seq++
   jitter.set(0,0)
   if(active&&ready&&moving&&!reduced.matches&&dt<=90)jitter.fromArray(samples[seq%4])
   if(!moving&&oldJitter.lengthSq()>0)ready=false
   cam.projectionMatrix.elements[12]+=2*jitter.x/w
   cam.projectionMatrix.elements[13]+=2*jitter.y/h
   cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
   try{
    renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam)
    vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
   }finally{
    cam.projectionMatrix.copy(saved);cam.projectionMatrixInverse.copy(saved).invert()
   }
   status.frames++
   if(!active)return rt.texture
   const reproject=uni.prevFromCurrent.value.copy(vp).invert().premultiply(prev)
   const e=reproject.elements
   if(Math.abs(e[12])>.18||Math.abs(e[13])>.18||Math.abs(1-e[0])>.065||Math.abs(e[14])>.09)ready=false
   if(!ready)status.cuts++
   uni.valid.value=ready?1:0;uni.size.value.set(w,h);uni.rangeZ.value=cam.far-cam.near
   uni.shift.value.subVectors(jitter,oldJitter);oldJitter.copy(jitter)
   uni.shutter.value=reduced.matches||dt>90?0:.52
   uni.unit.value=(cam.top-cam.bottom)/h
   uni.up.value.set(0,1,0).transformDirection(cam.matrixWorldInverse)
   uni.phase.value=(now%314159)/1000
   let used=0
   for(const actor of globalThis.YetiModels?.rigs||[]){
    if(!actor.root.visible||!actor.root.parent?.visible)continue
    tmp3.set(0,.5,0).applyMatrix4(actor.root.matrixWorld).applyMatrix4(vp)
    if(Math.abs(tmp3.x)>1.1||Math.abs(tmp3.y)>1.1||Math.abs(tmp3.z)>1)continue
    const x=.5+.5*tmp3.x,y=.5+.5*tmp3.y
    let prevPos=positions.get(actor)
    if(!prevPos){prevPos=new T.Vector3(x,y,-1);positions.set(actor,prevPos)}
    if(prevPos.z===seq-1&&used<12){
     const dx=(x-prevPos.x)*w-uni.shift.value.x,dy=(y-prevPos.y)*h-uni.shift.value.y
     if(Math.abs(dx)+Math.abs(dy)<32)points[used++].set(x,y,dx,dy)
    }
    prevPos.set(x,y,seq)
   }
   uni.nActor.value=used
   uni.history.value=read.texture
   renderer.setRenderTarget(write);renderer.render(flat,oc)
   prev.copy(vp);status.temporal=ready;status.blur=ready&&uni.shutter.value>0
   ready=true
   const tmp=read;read=write;write=tmp
   return read.texture
  }
 }
 globalThis.LofiLighting={create,environment,material,status}
})()
