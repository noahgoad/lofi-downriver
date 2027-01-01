// Alpine kit. Use the avatar bind pose even when the wardrobe opens mid-stride.
(()=>{
 let fabric;
 const slots=['corpo','cabeca','olhos','rosto','costas','botas','anel'];
 globalThis.riverOutfitKey=f=>slots.map(slot=>{
  const p=f.eq?.[slot];
  return f.oculta?.[slot]?'hidden':p?(p.m||'')+':'+p.g:'';
 }).join('|');
 globalThis.riverOutfit=function(R,f,{THREE,M,to,c}){
  const skin=R.pele;
  if(!skin)return;
  for(const mesh of R.riverClothes||[]){
   mesh.removeFromParent();mesh.geometry.dispose();
   if(mesh.isSkinnedMesh)mesh.material.dispose();
   const i=R.meshes.indexOf(mesh);if(i>=0)R.meshes.splice(i,1);
  }
  R.riverClothes=[];
  const eq={...f?.eq};
  if(f?.corpo&&!eq.corpo)eq.corpo={g:f.corpo};
  for(const k in f?.oculta)if(f.oculta[k])delete eq[k];
  function attach(m,parent,name){
   m.castShadow=m.receiveShadow=true;m.name='alpine-'+name;
   parent.add(m);R.meshes.push(m);R.riverClothes.push(m);
  }
  // Cull only covered triangles. Keep the source vertex coordinates and skeleton unchanged.
  const baseBody=R.baseBody??=skin.geometry;
  if(skin.geometry!==baseBody){skin.geometry.dispose();skin.geometry=baseBody}
  if(eq.corpo||eq.botas){
   const idx=baseBody.index.array,draw=[],pos=baseBody.attributes.position;
   for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],d=idx[i+2];
    const y=(pos.getY(a)+pos.getY(b)+pos.getY(d))/3;
    const x=Math.abs(pos.getX(a)+pos.getX(b)+pos.getX(d))/3;
    if(eq.botas&&y<.26)continue;
    if(eq.corpo&&y>(x>.228?.684:.607)&&y<1.128)continue;
    draw.push(a,b,d);
   }
   skin.geometry=baseBody.clone().setIndex(draw)
  }
  if(!fabric){
   fabric=new THREE.TextureLoader().load('arte/kit/tripo-ranger.jpg');
   fabric.anisotropy=4;fabric.flipY=false;fabric.colorSpace=THREE.SRGBColorSpace;
  }
  const geo=new THREE.BufferGeometry(),P=[],U=[],I=[],W=[],T=[],C=[];
  for(const [slot,[p,u,i,w,t]] of Object.entries(AlpineMesh)){
   if(!eq[slot])continue;
   const base=P.length/3;
   const tint=[[1,1,1],[.83,1,1.11],[.84,.89,1.34],[1.27,.82,1.32],[.91,1.23,1.32]][Math.min(4,(eq[slot].g||1)-1)];
   for(let k=0;k<p.length;k+=3)C.push(...tint);
   for(const n of t)T.push(n+base);
   P.push(...p);U.push(...u);I.push(...i);W.push(...w);
  }
  if(T.length){
   for(const [name,arr,k] of [['color',C,3],['position',P,3],['uv',U,2],['skinWeight',W,4]])geo.setAttribute(name,new THREE.Float32BufferAttribute(arr,k));
   geo.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(I,4));geo.setIndex(T);geo.computeVertexNormals();
   const src=skin.material,mat=src.clone();
   mat.onBeforeCompile=src.onBeforeCompile;mat.customProgramCacheKey=src.customProgramCacheKey;
   mat.vertexColors=true;mat.map=mat.emissiveMap=fabric;mat.side=THREE.DoubleSide;
   const m=new THREE.SkinnedMesh(geo,mat);m.bind(skin.skeleton,skin.bindMatrix);m.boundingSphere=skin.boundingSphere;
   attach(m,R.body,'gear');
  }
  if(eq.anel){
   const p=new M.Parts();p.add('handL',to(.079,.014,Math.PI*2,12),c('#ffb83f'),[0,.032,0],[Math.PI/2,0,0],[1,1,1]);
   attach(new THREE.Mesh(p.bake().handL,R.mat),R.J.handL,'ring');
  }
 }
})();
