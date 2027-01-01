// Mouth centres on the 5.8-unit Yeti-SUI-Fountain-Dry mesh, in model space.
// The rear pair face forward and out, not radially away from the plinth.
globalThis.riverSpring=function(T,clock,{x,z}){
 const radius=2.38,sides=32,level=.86;
 const group=new T.Group();group.position.set(x,level,z);group.name='Spring water';
 const hits=[],vertices=[],uv=[],indices=[];
 const mouths=[
  {mx:.90,mz:.728,my:1.898,angle:45,width:.416,reach:.94},
  {mx:1.41,mz:-.884,my:1.977,angle:58,width:.354,reach:.80}
 ];
 for(const {mx,mz,my,angle,width,reach} of mouths)for(const sign of [-1,1]){
  const a=angle*Math.PI/180,s=Math.sin(a)*sign,c=Math.cos(a),height=my-level;
  hits.push(new T.Vector2(sign*mx+s*reach,mz+c*reach));
  const start=vertices.length/3;
  // Extend inside the brass and below the pool. Round the rectangular jet as it falls.
  for(let i=0;i<=26;i++){
   const t=(i-2)/22,q=Math.max(0,t),slope=2*height*q/reach,n=1/Math.hypot(1,slope);
   const y=height*(1-q*q),power=.3+.7*Math.min(1,q*2);
   const edge=v=>Math.sign(v)*Math.pow(Math.abs(v),power);
   for(let k=0;k<=16;k++){
    const b=k*Math.PI/8,l=edge(Math.sin(b))*width*.5*(1-.36*q);
    const f=edge(Math.cos(b))*(.078+.034*Math.min(1,q*3))*n,d=reach*t+f*slope;
    vertices.push(sign*mx+s*d+c*l,y+f,mz+c*d-s*l);
    uv.push(k/16,t);
    const v=start+17*i+k;
    if(i&&k)indices.push(v-18,v-17,v-1,v-1,v-17,v);
   }
  }
 }
 const flow=new T.BufferGeometry();flow.setAttribute('position',new T.Float32BufferAttribute(vertices,3));flow.setAttribute('uv',new T.Float32BufferAttribute(uv,2));flow.setIndex(indices);
 function layer(geometry,shader){
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{tm:clock,hit:{value:hits},rad:{value:radius}},
   vertexShader:'varying vec3 p;varying vec2 v; void main(){p=position;v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 p;varying vec2 v;uniform float tm,rad; uniform vec2 hit[4];void main(){'+shader+' gl_FragColor=vec4(pow(color,vec3(2.2)),'+(globalThis.LofiLighting&&geometry.type==='CircleGeometry'?'.9':'1.')+');}'});
  group.add(new T.Mesh(geometry,mat));
 }
 layer(new T.CircleGeometry(radius,sides,Math.PI/sides).rotateX(-Math.PI/2),`
  vec2 q=floor(p.xz*30.)/30.;
  float wave=sin(q.x*11.+tm*1.5+sin(q.y*9.))+cos(q.y*16.-tm*1.4+sin(q.x*7.));
  float d=10.;
  for(int i=0;i<4;i++)d=min(d,length(q-hit[i]));
  float phase=23.*d-8.*tm+wave*.32;
  float foam=1.-smoothstep(.13,.31,d+.05*wave);
  float ring=smoothstep(.73,.99,cos(phase))*(1.-smoothstep(.22,.93,d));
  vec3 color=mix(vec3(.09,.50,.58),vec3(.30,.81,.81),.5+.19*wave);
  color+=.12*smoothstep(1.33,1.7,wave)+.09*smoothstep(rad-.32,rad,length(q));
  color=mix(color,vec3(.87,1.,1.),clamp(foam+.72*ring,0.,1.));`);
 layer(flow,`
  float run=floor(v.y*42.)/42.-tm*1.14;
  float line=sin(v.x*31.416+sin(run*8.));
  float shine=sin(run*24.+line*3.);
  vec3 color=mix(vec3(.12,.64,.78),vec3(.67,.97,1.),.57+.31*line+.18*shine);
  color+=.17*smoothstep(.82,.98,v.y)+.14*smoothstep(.79,.98,shine);`);
 const spray=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xe4ffff}),48);
 spray.frustumCulled=false;group.add(spray);
 const matrix=new T.Matrix4();
 spray.onBeforeRender=()=>{for(let i=0;i<48;i++){
  const h=hits[i%4],t=(clock.value*(2.1+i%3*.21)+i*.618)%1,a=i*2.4,k=.045*(1-t*t);
  matrix.makeScale(k,k*1.45,k).setPosition(h.x+.31*t*Math.cos(a),.02+t*(1-t)*(.77+i%5*.12),h.y+.31*t*Math.sin(a));
  spray.setMatrixAt(i,matrix);
 }spray.instanceMatrix.needsUpdate=true};
 spray.onBeforeRender();return group;
};
