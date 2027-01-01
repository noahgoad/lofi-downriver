// Habitat layout in river-local metres. Keep the trails, passages and encounter arenas clear.
(()=>{
const R=LofiRiver
const clusters=[
 ['ice',-40,-31,4],['ice',-31,-39,3],['ice',-26,-29,4],['ice',-40,-14,3],
 ['pines',-17,-17,5],['pines',-11,-22,4],['pines',-2,-19,6],['pines',7,-24,4],['pines',-18,-3,4],['pines',-14,-12,5],['pines',-10,-3,4],['pines',.5,-4,4],['pines',11,-5,5],['pines',18,-11,4],['pines',3,-23,4],
 ['lake',20,-25,5],['lake',36,-18,6],['lake',13,-28,4],['lake',41,-30,4],
 ['estuary',-30,7,4],['estuary',-10,4,3],['estuary',-6,18,3],['estuary',3,28,4],['estuary',-31,24,4],
 ['coast',23,24,4],['coast',38,21,5],['coast',18,33,4],['coast',41,34,4]
]
const species={ice:['Ice','Rocks','Ice','Echo-Rock'],pines:['Pine','Larch','Pine','Stump','Berries'],lake:['Ice','Rocks','Larch'],estuary:['Stump','Stump','Rocks'],coast:['Rocks','Stump','Rocks']}
const landmarks=[
 ['Weather',-36.4,-29,1.25,2.3],['Coil',-36,-28,.81,.58],['Lantern',-30.2,-31,.45,.79],
 ['Rescue-Sled',-35.8,-24.8,2.2,1.3],['Filter',-28.7,-19.6,1.25,1.72],
 ['Woodpile',-10.2,-10.7,2.1,1.22],['Stump',-10.6,-9.4,.89,.68],['Basket',-12,-9.7,.8,.87],
 ['Torn-Net',8.9,-15.7,1.58,.7],['Coil',9.8,-16.1,.74,.48],['Lantern',4,-16.9,.5,.74],
 ['Filter',17.45,-22.6,1.3,1.5],['Bottle',18.51,-22.45,.36,.57],['Ice-Buoy',28,-27,.74,1.27],
 ['Dip-Net',32.6,-17.5,.91,1.73],['Basket',33.6,-17.5,.96,.83],
 ['Plastic-Bale',-28.25,16.25,1.43,1.26],['Plastic-Bale',-27.8,17.81,1.48,1.36],
 ['Tire',-27.77,19.42,.93,.74],['Coil',-22.15,16.34,1,.61],
 ['Filter',-17.3,5.63,1.24,1.56],['Barrel',-16.1,5.61,.8,.94],
 ['Winch',24.7,32.5,1.1,1.1],['Tire',23.54,32.72,.77,.7],
 ['Plastic-Bale',35.2,25.59,1.25,1.12],['Handcart',36.08,27.2,1.64,1.18],
 ['Coil',30.4,32.14,1.05,.72],['Lantern',33,32.38,.48,.74]
]
R.habitats=(T,G)=>{
 const X=R.X,props=[],paths=R.trails.map(a=>[a[0],a.slice(2)])
 const reserved=[...Object.values(R.combat.sites).map(s=>[s[3],s[4],3.2]),...R.f.passagens.map(p=>[p.x,p.z,2.4]),...YetiSites.map(([,x,z,w,d])=>[x,z,Math.max(w,d)*.61])]
 const seeded=i=>{const v=Math.sin(i*74.31+17)*8163.45;return v-Math.floor(v)}
 const far=(x,z,r)=>!reserved.some(([a,b,c])=>Math.hypot(x-a,z-b)<c+r)&&!paths.some(([w,l])=>R.reach(x,z,l)<w+r)
 function plant(n,x,z,w,h,yaw=0){
  const o=YetiModels.site(n,X+x,z,w,w,yaw,h)
  props.push(o);reserved.push([x,z,w*.41])
 }
 for(const [n,x,z,w,h] of landmarks)if(far(x,z,w*.32))plant(n,x,z,w,h)
 let k=0
 for(const [area,cx,cz,r] of clusters)for(let j=0;j<(area==='pines'?36:16);j++){
  k++;const a=k*2.4,d=Math.sqrt(seeded(k))*r,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d
  const list=species[area],n=list[Math.floor(seeded(k+721)*list.length)],tree=n==='Pine'||n==='Larch'
  const w=(tree?2.15:1.12)*(.57+seeded(k+433)*.85)
  if(area==='pines'&&(x>8&&z>-21&&z< -15||x> -4&&x<5&&z> -11.6&&z< -6))continue
  if(area==='estuary'&&z>9&&z<23&&x>-32&&x<-8)continue
  if(!far(x,z,w*.48)||R.water(x,z)>.12||Math.abs(R.level(x,z-.6)-R.level(x,z+.6))>.36)continue
  plant(n,x,z,w,tree?w*1.67:w*.94,a)
 }
 // A treeline behind the waterfall, with low ground cover at the trap.
 for(const [x,z,w] of [[-2.74,-15.58,2.06],[-1.19,-15.83,2.62],[.72,-15.68,2.19],[2.34,-15.39,2.79],[3.68,-16,1.83],[-9.05,-16.85,2.25],[-10.71,-15.74,2.91],[10.76,-21.7,2.36],[9.1,-22.05,1.8],[7.58,-21.23,2.29]]){
  if(R.water(x,z)===0&&paths.every(([r,l])=>R.reach(x,z,l)>r+.67)&&!YetiSites.some(([,a,b,u,v])=>Math.abs(x-a)<u*.5+.6&&Math.abs(z-b)<v*.5+.6))plant('Pine',x,z,w,w*1.93,x)
 }
 // Follow the bank contours with small triangular blades, silvery on the lake and amber below the mill.
 const pos=[],rgb=[],col=new T.Color()
 for(let i=0;i<6900;i++){
  const x=seeded(5*i)*82-41,z=seeded(i*5+1)*76-38,v=R.water(x,z)
  if(v<.018||v>.36||!far(x,z,.19))continue
  const y=R.level(x,z)+.026
  for(let b=0;b<7;b++){
   const a=b*2.4+i,h=.12+seeded(7*i+b)*.34,dx=Math.cos(a),dz=Math.sin(a),u=x+.12*dx,w=z+.12*dz
   pos.push(u-.04*dz,y,w+.04*dx,u+.04*dz,y,w-.04*dx,u+h*dx*.54,y+h,w+h*dz*.54)
   col.set(z< -11?0x87c9d6:z<10?0x4f907a:z<26?0x96813f:0xb98049)
   for(const l of [.55,.77,1.55])rgb.push(col.r*l,col.g*l,col.b*l)
  }
 }
 // Moss cushions and hanging ferns on the two sides of the timber crossing.
 for(let j=0;j<156;j++){
  const x=-18+seeded(j+563)*30
  if(Math.abs(x+6)<2.53||Math.abs(x-6)<2.1)continue
  const z=-13+R.rim(x)+.43,y=R.level(x,-15.36)+.11
  const l=.2+seeded(j+423)*1.38
  for(let n=0;n<7;n++){
   const t=n/7,a=x+.065*Math.sin(j+n),b=y-l*t,p=z+.23*t+.04*Math.sin(j),d=n%2?1:-1
   pos.push(a,b,p,a+.08*d,b-l/7,p+.09,a+.24*d*(1-t*.56),b-.082,p+.037)
   col.set([0x346c53,0x418052,0x789a46,0x245946][j%4])
   for(const intensity of [.67,.85,1.42])rgb.push(col.r*intensity,col.g*intensity,col.b*intensity)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const bank=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));bank.position.x=X;G.add(bank)
 R.habitatCount=props.length
}
})()
