// A continuous rock face with a shared lip, fracture lines and wind-loaded snow.
// profile returns [centreline, foot, crest]. Axis is the direction of the run.
globalThis.shelfBuilder=function(T,parent,seed,river=false){
 const random=Sim.rng(seed),pos=[],rgb=[],colour=new T.Color();
 function tri(a,b,c,tint,light){
  pos.push(...a,...b,...c);
  colour.setHex(tint).multiplyScalar(light);
  for(let n=0;n<3;n++)rgb.push(colour.r,colour.g,colour.b);
 }
 function run(start,end,profile,extent=1,axis='x',sign=1){
  const point=(x,y,z)=>axis==='x'?[x,y,z]:[z,y,x];
  const ledge=[0x65778a,0x707f8e,0x647383,0x777e8c,0x5f6f84];
  let prev,t=start,phase=random()*6,base=ledge[0];
  while(true){
   const [z,y,H]=profile(t),h=H-y;
   const wind=Math.sin(t*1.47+phase),fault=Math.cos(t*.71+phase);
   const width=extent*(.84+random()*.24),shift=.18*wind;
   const at=(along,height,out)=>point(t+along,y+height,z+out*width*sign);
   const cap=.07+Math.max(0,wind*.16)+random()*.078;
   const lip=.31+.18*wind+.17*random(),snowDepth=.06+.22*Math.max(0,fault)+.24*random();
   const s=t===start||t===end?0:1;
   const fold=h*(.38+.15*fault+.05*random());
   const line=[
    at(0,-.27,1.22),at(s*shift,h*.14,1.07),at(-s*shift,fold,.76),
    at(-s*shift,fold+.04,.52),at(-s*shift,fold+.12,.68),
    at(s*shift,h*(.76+.09*wind),.5+.22*random()),at(0,h-.045,lip-.09),
    at(0,h-snowDepth,lip+.06),at(0,h+cap*.6,lip),
    at(0,h+cap,-.06+.15*wind),at(0,h+.015,-.94),at(0,h-.36,-1.21)
   ];
   if(prev){
    if(random()<.43)base=ledge[Math.floor(random()*ledge.length)];
    for(let i=0;i<line.length-1;i++){
     const mill=river&&z>20, fir=river&&t>-24&&t<13&&!mill,ice=river&&t<=-24&&!mill;
     const c=mill?(i>=6?(i===7?0x785239:0x9f835a):[0x544649,0x714d3c,0x62554b][Math.floor((t+85)*.63)%3]):fir?(i>=6?(i===7?0x355743:0x659353):i===4?0x386451:0x435659):ice?(i>=6?0xd7f3ff:i===4?0x699fb9:0x38618a):i>=6?(i===7?0xbcd6e9:0xe5f2ff):base;
     const k=[.53,.77,.48,.68,.90,1.08,.79,.94,1.06,1,.85][i];
     tri(prev[i],prev[i+1],line[i],c,k);
     tri(line[i],prev[i+1],line[i+1],c,k*(.91+.12*random()));
    }
   }else for(let i=2;i<line.length;i++)tri(line[0],line[i-1],line[i],base,.83);
   if(t===end){
    for(let i=2;i<line.length;i++)tri(line[0],line[i],line[i-1],base,.77);
    break;
   }
   prev=line;t=Math.min(end,t+.44+random()*.87);
  }
 }
 function finish(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  m.name='Glacial schist';m.castShadow=m.receiveShadow=true;parent.add(m);
 }
 return {run,finish};
};
