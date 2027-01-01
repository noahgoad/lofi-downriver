// Guided passage through the spillway. Distances and steering use world units.
(()=>{
 const R=globalThis.LofiRiver,X=R.X;
 const line=[[-10.38,14.17],...R.channel.slice(2,9),[25.96,38.32]];
 const lengths=[0];
 for(let i=1;i<line.length;i++)lengths.push(lengths[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));
 const end=lengths.at(-1),clamp=(x,l,r)=>Math.max(l,Math.min(r,x));
 function sample(d){
  d=clamp(d,0,end);
  let i=1;while(lengths[i]<d&&i<line.length-1)i++;
  const t=(d-lengths[i-1])/(lengths[i]-lengths[i-1]);
  return line[i-1].map((v,k)=>v+(line[i][k]-v)*t);
 }
 function point(d){
  const a=sample(d-.88),b=sample(d),c=sample(d+.88);
  return [(a[0]+2*b[0]+c[0])*.25,(a[1]+2*b[1]+c[1])*.25,Math.atan2(c[0]-a[0],c[1]-a[1])];
 }
 let boat,ride=null,paddle,rings,deck,clock=0;
 function install(T,G){
  boat=new T.Group();boat.name='Bottle Line ferry';G.add(boat);boat.visible=false;
  deck=new T.Group();boat.add(deck);
  const timber=new T.CylinderGeometry(1,1,1,9),block=new T.BoxGeometry(),materials=new Map();
  function piece(parent,shape,color,x,y,z,w,h,d,ax=0,az=0){
   if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color}));
   const mesh=new T.Mesh(shape,materials.get(color));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.set(ax,0,az);
   mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }
  const raft=YetiModels.model('Raft',deck);raft.rotation.y=Math.PI/2;raft.scale.setScalar(.71);raft.position.y=-.54;
  paddle=new T.Group();deck.add(paddle);paddle.position.set(.53,.72,.19);
  piece(paddle,timber,0xd6944a,0,-.25,0,.047,1.66,.047);
  piece(paddle,block,0x15657b,0,-1.02,0,.26,.57,.085);
  piece(paddle,block,0xffbf52,0,-1.14,0,.27,.09,.09);
  paddle.rotation.z=.48;
  rings=[];
  for(let i=0;i<6;i++){
   const m=new T.Mesh(new T.RingGeometry(.87,1,18,1,Math.PI*.2,Math.PI*.6),new T.MeshBasicMaterial({color:0xc4f8ff,transparent:true,depthWrite:false,side:T.DoubleSide}));
   deck.add(m);m.rotation.x=Math.PI/2;rings.push(m);
  }
 }
 function place(x,z,a,y,active){
  if(!boat)return;
  boat.visible=true;boat.position.set(X+x,y,z);boat.rotation.y=a;
  const dx=.67*Math.sin(a),dz=.67*Math.cos(a);
  deck.rotation.x=clamp(Math.atan2(R.level(x-dx,z-dz)-R.level(x+dx,z+dz),1.34),-.63,.63);
  if(!active){paddle.position.set(.53,.72,.19);paddle.rotation.set(.65,0,.48);paddle.scale.y=1;}
  rings.forEach((m,i)=>{
   const t=(clock*1.25+Math.floor(i/2)/3)%1;
   m.visible=active;m.position.set((i%2?1:-1)*(.6+t*.34),-.128,-.53-t*1.28);
   m.scale.set(.33+t*.5,.29+t*.56,1);m.material.opacity=.75*(1-t);
  });
 }
 const pier=[-12.03,14.35],arrival=[27.98,37.96];
 function prompt(h){
  if(ride){const [x,z]=arrival;return {x:X+x,z,name:'Low Tide',label:R.oars?.()||'Follow the buoys'};}
  return {name:'The Bottle Line',x:X+pier[0],z:pier[1],near:Math.hypot(h.x-X-pier[0],h.z-pier[1])<1.95,label:R.story?.step===19&&R.runs?.state?.trips===0?'Board worn raft · slower':'Board the raft',board:true};
 }
 function start(h){
  if(ride||h.air||h.st!=='free'||!prompt(h).near)return false;
  R.runs?.launch();R.foley?.('board');ride={h,d:0,side:0,v:2};return true;
 }
 function reset(){ride=null;if(boat)boat.visible=false;}
 function step(S,i,dt){
  const h=S.hero;
  if(!ride||ride.h!==h||h.st==='dead'||Math.abs(h.x-X)>60){reset();return;}
  S.perto=null;const r=ride;
  r.v+=(clamp((R.runs?.trip?.worn?2.1:3.1)-2.6*(i.mz||0),.5,5.7)-r.v)*Math.min(1,4*dt);
  r.d+=dt*r.v;if(r.d>=(r.nextSplash||0)){R.foley?.('splash');r.nextSplash=r.d+2.7}
  r.side=clamp(r.side+dt*((i.mx||0)*1.64-r.side*([2,12,16].includes(globalThis.__jogo?.ficha?.threeKnocks?.boost)?.4:.85)),-.68,.68);
  const [cx,cz,a]=point(r.d),x=cx+r.side*Math.cos(a),z=cz-r.side*Math.sin(a);
  clock+=dt*r.v*.32;
  const y=R.level(x,z)-.076+.024*Math.sin(clock*3.7);
  Object.assign(h,{x:X+x,z,ang:a,y,g:y,vy:0,vx:0,vz:0,air:false,agua:0,st:'free',buf:null});
  place(x,z,a,y,true);R.campaign?.scoop(r.d,r.side);
  if(r.d>=end){
   const [tx,tz]=arrival;
   Object.assign(h,{x:X+tx,px:X+tx,z:tz,pz:tz,y:0,g:0,py:0,ang:Math.PI});
   R.runs?.landed();const d=globalThis.__jogo.ficha?.threeKnocks;if(d&&[1,2,11,12,14,16,17].includes(d.boost))d.boost=0;reset();globalThis.__jogo.salva(true);
  }
 }
 function show(t,h){
  if(!boat||ride)return;
  boat.visible=(R.story.step===15||R.story.step===19)&&Math.abs(h.x-X)<60&&h.x-X<12;
  if(!boat.visible)return;
  const [x,z,a]=point(0);place(x,z,a,R.level(x,z)-.076+.03*Math.sin(t*2),false);
 }
// Drive the shaft from the actual grip line so it follows shoulder scale and root yaw.
function stroke(H){
 if(!ride||!boat||!H.J?.handR)return;
 const J=H.J,phase=clock*5.6,s=Math.sin(phase),c=Math.cos(phase);
 J.torso.rotation.set(-.08-.075*c,.21*s,-.07);
 J.head.rotation.y=-.14*s;
 // Solve both arms in shoulder-parent space. Keep the original bone lengths.
 H.root.updateWorldMatrix(true,true);
 for(const side of ['R','L']){
  const upper=J['arm'+side],fore=J['fore'+side],hand=J['hand'+side],left=side==='L';
  const vec=(x,y,z)=>upper.position.clone().set(x,y,z);
  const grip=left?vec(.485,.75+.078*c,.19+.21*s):vec(.023,1.21+.066*c,.292+.052*s);
  const aim=upper.parent.worldToLocal(H.root.localToWorld(grip)).sub(upper.position);
  const a=fore.position.length(),b=hand.position.length(),d=clamp(aim.length(),Math.abs(a-b)+.001,a+b-.001);
  const axis=aim.normalize(),pole=vec(left?1:-1,-.68,-.21);
  pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  const along=(d*d+a*a-b*b)/(2*d);
  const elbow=pole.multiplyScalar(Math.sqrt(Math.max(0,a*a-along*along))).addScaledVector(axis,along);
  upper.quaternion.setFromUnitVectors(fore.position.clone().normalize(),elbow.clone().normalize());
  const lower=axis.multiplyScalar(d).sub(elbow).applyQuaternion(upper.quaternion.clone().invert());
  fore.quaternion.setFromUnitVectors(hand.position.clone().normalize(),lower.normalize());
  hand.rotation.set(0,0,0);
 }
 H.root.updateMatrixWorld(true);deck.updateWorldMatrix(true,false);
 const A=deck.worldToLocal(J.handR.getWorldPosition(deck.position.clone()));
 const B=deck.worldToLocal(J.handL.getWorldPosition(deck.position.clone()));
 const D=B.clone().sub(A),len=D.length();
 if(len<.08)return;
 D.divideScalar(len);
 paddle.position.copy(B);
 paddle.quaternion.setFromUnitVectors(D.clone().set(0,-1,0),D);
 paddle.scale.y=Math.max(1,len/.73);
}
 R.raft={point,length:end,get distance(){return ride?.d||0},stroke,carries:h=>ride?.h===h,install,prompt,start,show,step,reset,get active(){return !!ride},get checkpoint(){return {x:X+pier[0],z:pier[1],ang:1.57}}};
})();
