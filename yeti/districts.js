// Existing district ids remain stable for routes, dialogue and map labels.
// Measure the packed geometry once. Width, height and depth never scale independently.
(()=>{
const types={
 ferry:'Boat-House',fisher:'Stilt-House',fishmonger:'Warehouse',home1:'Terrace-House',
 inn:'Inn',clock:'Clock',bakery:'Bakery',home2:'Lofi-Home',exchange:'LOFI-Player-Market',
 home3:'Courtyard-House',weaver:'Round-Longhouse',joiner:'Repair-Works',
 hallW:'Gold-NPC-Market',hallE:'LOFI-Player-Market',
 willow1:'Lofi-Home',willow2:'Courtyard-House',willow3:'Stilt-House',bath:'Bathhouse',
 willow4:'Clinic',coreto:'Spring',estufa:'Greenhouse',tea:'Tent',kiosk:'Gold-NPC-Market',
 cooper:'Warehouse',tinker:'Sorting-Hall',glass:'Lab',smithy:'Repair-Works',
 kiln1:'Silo',kiln2:'Bakery',sawmill:'Sawmill',tannery:'Sorting-Hall',
 armory:'Warehouse',mill1:'Terrace-House',barracks:'Round-Longhouse',miller:'Watermill',
 temple:'Community-Hall',tomb:'Cliff-House',shed:'Coop',parish:'Ranger-Hut',
 gateS:'Ranger-Hut',gateW:'Ice-Hut',barn:'Yak-Lodge',silo:'Silo',granary:'Granary',
 farmhouse:'Courtyard-House',coop:'Coop',dovecote:'Post',shelter:'Trough',stable:'Rescue'
};
const sizes=new Map();
function measure(name){
 if(sizes.has(name))return sizes.get(name);
 const p=YetiPack[name][3],lo=[0,0,0],hi=[0,0,0];
 for(let i=0;i<p.length;i++){
  const axis=i%3;lo[axis]=Math.min(lo[axis],p[i]);hi[axis]=Math.max(hi[axis],p[i]);
 }
 const size=hi.map((v,i)=>(v-lo[i])/100000);
 sizes.set(name,size);return size;
}
function fit(name,x,z,w,d,h,dy=0){
 const [W,H,D]=measure(name),scale=Math.min(w/W,h/H,d/D);
 return {name,x,z,w:W*scale,d:D*scale,h:H*scale,scale,dy};
}
function plan(o){
 const name=types[o.id];
 if(!name)return [];
 const y=o.k==='templo'?1.37:0;
 const fitLot=(n,x,w,d,h,z=o.z)=>fit(n,x,z,w,d,h,y);
 if(o.k==='feira'){
  const west=o.id==='hallW';
  return [fitLot(west?'Tent':'Gold-NPC-Market',o.x-3.52,2.94,3.12,3.4),
   fitLot(name,o.x,3.6,3.55,4),fitLot(west?'Gold-NPC-Market':'Tent',o.x+3.52,2.94,3.15,3.4)];
 }
 const max={clock:7.9,inn:7.1,temple:6.7,gateW:4.2,gateS:4.2,armory:4.3,coreto:2.35,dovecote:1.9};
 const main=fitLot(name,o.x,o.w,o.d,max[o.id]||5.55);
 main.z+=(o.d-main.d)*.43;
 const parts=[main];
 const side={ferry:['Coil','Crate'],inn:['Lamp','Flowerbox'],exchange:['Barrel','Sacks'],
  stable:['Trough','Haycart'],barn:['Woodpile','Sacks'],bath:['Pine','Lamp'],
  sawmill:['Woodpile','Stump'],smithy:['Barrel','Woodpile'],temple:['Lamp','Lamp'],
  tinker:['Crate','Coil'],tannery:['Sacks','Handcart'],fisher:['Rod','Basket'],clock:['Flowerbox','Flowerbox']};
 const room=(o.w-main.w)/2-.29;
 if(room>.62&&side[o.id])for(const s of [-1,1]){
  const n=side[o.id][s<0?0:1],w=Math.min(room,1.54);
  parts.push(fitLot(n,o.x+s*(main.w*.5+.2+w*.5),w,Math.min(1.6,o.d*.68),n==='Lamp'?2.65:1.6,o.z+o.d*.18));
 }
 return parts;
}
// The path enters through a single freestanding gate on the lower snowfield.
const entry={x:0,z:-8,post:3.25,r:.77,h:5.6};
const props={carroca:['Haycart',2.45,1.64],banca:['Tent',3.15,1.92],barris:['Barrel',1.12,1.12],caixas:['Crate',1.15,1.12],sacos:['Sacks',1.25,.91],toras:['Woodpile',1.65,1.16],lenha:['Woodpile',1.2,1.12],
 poste:['Lamp',1.65,1.3,2.75],banco:['Bench',1.7,.68],cerca:['Fence',3,.85],cocho:['Trough',1.66,.83],estatua:['Ice',1.58,1.52],poco:['Spring',1.72,1.72],feno:['Sacks',1.34,1.23],tanque:['Trough',1.58,.92],buxo:['Berries',1.08,1.08]};
const grove=[];
for(const [x,z,h,s] of [[-54,-5,5,1],[-44,-4,3.8,1],[-25,-4,4.7,-1],[-9,-5,5,-1],[7,-4,4,1],[23,-5,5,1],[41,-5,4.7,1],[55,-4,4,-1],
 [-59,17,4,-1],[-60,34,5,-1],[-60,60,4,-1],[-59,81,4,-1],[60,12,4,1],[60,33,4.7,1],[59,67,5,1],[60,86,4,1],[-48,93,4,-1],[-31,94,4,1],[-10,92,4,-1],[12,94,4,1],[32,93,5,1],[50,93,4,1]]){
 grove.push(fit('Pine',x,z,3.3,3.3,h),fit('Larch',x+2.35*s,z-.65,2.3,2.3,h*.68),fit('Rocks',x+1.1*s,z+1.48,1.45,1.16,.84));
}
// Local +X is the arm. The centre of the granite foot and the glass
// lantern were measured separately on the packed model.
function lamp(x,z,roads=[],scale=2.5,dy=0,face=0){
 let dx=face||-Math.sign(x)||1,dz=0,best=6;
 if(!face&&!(Math.abs(x)<8||Math.abs(x)<=12&&z>24&&z<54)){
  for(const [,l,t,r,b] of roads){
   const alongX=r-l>b-t;
   const across=alongX?(t+b)/2-z:(l+r)/2-x;
   const end=alongX?Math.max(l-x,0,x-r):Math.max(t-z,0,z-b);
   const score=Math.abs(across)+end*2;
   if(score>=best||Math.abs(across)<.1)continue;
   best=score;dx=alongX?0:Math.sign(across);dz=alongX?Math.sign(across):0;
  }
 }
 const yaw=dz?Math.atan2(-dz,x<0?.81:-.81):Math.atan2(0,dx)+.13;
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const mx=x+scale*(.159*c+.008*s),mz=z+scale*(-.159*s+.008*c);
 return {x:mx,z:mz,yaw,scale,dy,light:[mx+scale*(.213*c+.045*s),dy+scale*.59,mz+scale*(-.213*s+.045*c),4.6,'#ffb45c']};
}
function lamps(M,B){
 const all=M.POSTES.map(([x,z])=>lamp(x,z));
 if(globalThis.YetiRim)for(const [x,z,face] of borderLights)all.push(lamp(x,z,[],2.56,0,face));
 for(const [k,x,z] of B.OBJ)if(k==='poste')all.push(lamp(x,z,B.RUAS));
 for(const o of B.OBRAS)for(const b of plan(o))if(b.name==='Lamp'){
  const side=Math.sign(o.x-b.x);
  all.push(lamp(b.x-side*b.scale*.159,b.z,[],b.scale,b.dy,side));
 }
 return all;
}
Object.assign(props,{jarros:['Basket',1.13,.7],couro:['Woodpile',1.65,.77],sebe:['Flowerbox',2.94,.83],placa:['Noticeboard',1.65,.82]});
// Small yards are authored as groups. Keep their fronts and the approaches
// to the square open. Sizes are full extents, shared by renderer and physics.
const yards=[
 ['Flowerbox',-6.2,18,1.65,.78],['Flowerbox',6.2,18,1.65,.78],
 ['Basket',-7.55,18.25,.81,.76],['Coil',7.52,17.83,.75,.69],
 ['Flowerbox',-5.72,11.52,1.15,.67],['Flowerbox',5.72,11.52,1.15,.67],
 ['Flowerbox',-4.68,29.48,1.5,.68],['Flowerbox',4.68,29.48,1.5,.68],
 ['Flowerbox',-6.95,47.4,1.45,.68],['Flowerbox',6.95,47.4,1.45,.68],
 ['Flowerbox',-2.75,38.4,1.38,.77],['Coop',-10,56.2,3.15,2.9],
 ['Handcart',-12.6,36.2,2.25,1.5],['Basket',11.6,51.6,1.2,1],['Filter',13,36.4,1.58,1.35],
 ['Ice-Hut',-29,47.55,2.4,2.7],['Rod',-30.78,47.8,.75,.73,1.7],['Coil',-27.35,47.9,1,.92],
 ['Rescue-Sled',-49.8,79.5,2.6,3.8],['Crate',-48.2,81.5,1.1,1.1],
 ['Ranger-Hut',-54.05,79.5,3.25,3.5],['Woodpile',-55.1,82.45,1.6,1],
 ['Sorting-Hall',48.4,52.84,4.4,4.55],['Plastic-Bale',45.12,53.67,1.42,1.22],
 ['Handcart',51.85,54,1.9,1.75],['Barrel',45.18,52.1,1.04,1],
 ['Crate',46.55,55.89,1.1,1.1],['Coil',47.78,55.75,.91,.86],
 ['Greenhouse',-19.65,78.1,4.8,4.94],['Flowerbox',-20.7,81.35,1.65,.76],
 ['Basket',-18.97,81.06,.83,.74],['Barrel',-16.48,78.5,1,1],
 ['Trough',50.1,84.3,1.95,.92],['Basket',52.35,84.36,.93,.91]
,
 ["Rescue-Sled",-29,12.6,2.5,3.5,4],
 ["Ice",-32,11.8,1.6,1.2,4],
 ["Pine",-53.8,13,3,3,4],
 ["Pine",-21,13.2,2.5,2.5,4],
 ["Larch",31.6,12.5,2.4,2.2,4],
 ["Berries",37,13,1.3,1,4],
 ["Woodpile",53,13,2,1.3,4],
 ["Winch",-44.9,31,1.6,1.7,4],
 ["Coil",-44.8,33.1,1,1,4],
 ["Dip-Net",-44.6,37.2,1.3,1.5,4],
 ["Raft",-29.4,29.8,3.7,2.9,4],
 ["Rod",-31.6,31,0.85,0.8,4],
 ["Torn-Net",-47.4,29.4,2.3,1.35,4],
 ["Larch",-54.5,47.6,2.4,2.5,4],
 ["Coil",-45.4,48.7,1,0.9,4],
 ["Rocks",-46.5,59.3,1.9,1.3,4],
 ["Repair-Works",31.6,30.1,7.2,5.1,5],
 ["Conveyor",35.8,35.4,3.5,2.4,4],
 ["Plastic-Bale",37.9,35.3,1.45,1.4,4],
 ["Crate",34,37.1,1.3,1.2,4],
 ["Tire",29,34.6,1.5,1.2,4],
 ["Winch",31.1,37,1.8,1.75,4],
 ["Pipe",29,37.7,2,1.3,4],
 ["Woodpile",36.8,28,2,1.5,4],
 ["Compactor",32.6,50,4,3,4],
 ["Plastic-Bale",35.9,49.9,2,1.7,4],
 ["Plastic-Bale",36.3,52,1.4,1.4,4],
 ["Handcart",31,53,2.3,1.9,4],
 ["Larch",28,49,3,2.7,4],
 ["Spring",-39,69,3.4,3,4],
 ["Filter",-36.7,69,1.4,1.4,4],
 ["Pipe",-37.2,71.4,2.6,1.1,4],
 ["Valve",-40.8,71.1,1.25,1.2,4],
 ["Ice",-43.7,69.4,2,1.7,4],
 ["Pine",-47,70.7,2.8,2.7,4],
 ["Rocks",-32.8,70,2,1.6,4],
 ["Pine",-16.1,72.6,3.1,3,4],
 ["Larch",-9.2,73.8,2.6,2.5,4],
 ["Rocks",-6,78.5,2,1.75,4],
 ["Ice",-25,84,1.6,1.4,4],
 ["Rocks",-45.8,84.5,1.7,1.2,4],
 ["Haycart",9.7,84.4,2.5,1.8,4],
 ["Trough",15.6,83.9,2,0.91,4],
 ["Basket",16.9,84,0.9,0.9,4],
 ["Sacks",5.8,80,1.5,1.4,4],
 ["Fence",5.8,78,2.9,0.7,4],
 ["Berries",5.6,82.8,1.6,1.3,4],
 ["Larch",33.3,72,2.7,2.7,4],
 ["Fence",46.5,72.2,2.8,0.7,4],
 ["Trough",48.9,71.6,2,1,4],
 ["Haycart",52.5,71,2.6,1.8,4],
 ["Berries",54.7,70.6,1.5,1.4,4],
 ["Sacks",53.2,76.9,1.6,1.18,4]
].map(([n,x,z,w,d,h=4.5])=>fit(n,x,z,w,d,h));
// Roadside dressing replaces the old random carts and shrines before
// physics builds its grid. Leave village approaches completely clear.
const trailProps=[];
function roadside(x,z,r,zone,n){
 if(rim?.outer(x,z)||Math.abs(x)<63&&z>-12&&z<99)return;
 const winter=['Ice','Pine','Rocks','Larch','Stump'];
 const pool=zone==='snow'?winter:zone==='woods'?['Pine','Stump','Berries','Larch','Woodpile']:['Rocks','Berries','Stump','Pine','Larch'];
 const kind=pool[(Math.floor(Math.abs(7*x+11*z))+n)%pool.length];
 const span=Math.min(2*r-.7,2.5);
 const b=fit(kind,x,z,span,span,kind==='Pine'||kind==='Larch'?3.25:1.42);
 trailProps.push(b);return b;
}
// Trailhead lots, upland shelters and river freight are measured from the packed assets.
const borderLights=[[-1.36,-15,1],[3.36,-15,-1],[-66.85,41.05,1],[-66.85,45.05,1],[68.7,40,-1],[68.7,44,-1]]
const outposts=[],rim=globalThis.YetiRim
if(rim){
 for(let i=grove.length-1;i>=0;i--){
  const b=grove[i]
  if(rim.distance(b.x,b.z)<1.6)grove.splice(i,1)
 }
 const add=(name,x,z,w,d,h)=>outposts.push(fit(name,x,z,w,d,h))
 for(const lot of [
  ['Ice',-5.6,-15,4,4,4.8],['Ice',6.6,-14,3,3,3.7],['Rocks',-7.3,-14,2,2,1.7],
  ['Rescue-Sled',-6,-6.8,2.7,3.7,1.8],['Weather',-9,-8,1.7,1.6,2.7],
  ['Ice-Hut',-28,-8,4.2,3.8,4],['Ice',-31,-8,1.8,1.8,2.1],['Rod',-25,-7,1.1,1,1.7],
  ['Pine',16,-8.5,3,3,4.8],['Cliff-House',26,-8,5,4,4.2],['Woodpile',29.6,-7,1.6,1.4,1.2],
  ['Raft',-71.3,43,3.6,3.9,1.2],['Winch',-67.6,39.4,1.9,1.6,1.3],['Coil',-66,39.6,1,1,.7],
  ['Sacks',-68,46,1.25,1,1],['Barrel',-67,47.4,1,1,1.2],['Boat-House',-62,36,4,3.6,3.5],
  ['Torn-Net',-61,38.7,1.8,1.2,1],['Basket',-63.3,38.7,.86,.82,.87],
  ['Ranger-Hut',64,35.5,4,3.3,3.6],['Woodpile',66.9,35.5,1.6,1.2,1.2],
  ['Noticeboard',59.05,39.5,1.4,1,1.8],['Stump',69,46,1.3,1.3,1.2],
  ['Rescue',67,61,4.1,3.5,3.8],['Trough',67,64,1.9,1.1,1.1],
  ['Yak-Lodge',19,94.6,5.5,4,4],['Trough',23.3,94.7,2,1,1],['Haycart',14.5,94.5,2.4,1.6,1.6],
  ['Berries',21,102,1.6,1.3,1],['Berries',23,102,1.45,1.25,1.4],
  ['Spring',-14,96,2.5,2.6,2.7],['Filter',-16.6,96,1.6,1.4,1.7],['Bench',-10,96,2,1,1],
  ['Greenhouse',-36,101.4,4.7,4.2,3.9],['Basket',-32.7,101.6,1,1,.95],
  ['Larch',-43,95.4,3,3,4.5],['Rocks',-46,95.7,1.7,1.7,1.4]
 ])add(...lot)
 let seed=24731
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // Broken clumps with open meadow and bare scree between stands.
 for(let i=0;i<2000&&outposts.length<385;i++){
  const x=random()*156-78,z=random()*136-24
  if(Math.max(Math.abs(x)-58,-4-z,z-92)<3.25||rim.edge(x,z)>1||rim.distance(x,z)<2.5||rim.bank(x,z)<1.55)continue
  const north=z<0,east=x>58,south=z>92
  if(south&&x>0&&random()<.74||Math.sin(x*.42+z*.39)+Math.sin(z*.34-x*.18)<-.42)continue
  const q=random(),name=north?(q<.34?'Ice':q<.69?'Rocks':'Pine'):east?(q<.58?'Pine':q<.83?'Larch':'Stump'):south?(q<.4?'Larch':q<.7?'Berries':'Rocks'):(q<.45?'Pine':q<.75?'Rocks':'Larch')
  const tree=name==='Pine'||name==='Larch',w=tree?2.2+random()*1.9:1.1+random()*1.55
  if(borderLights.some(([u,v])=>Math.hypot(u-x,v-z)<w/2+1.55))continue
  if([...outposts,...grove].some(b=>Math.hypot(x-b.x,z-b.z)<(Math.max(b.w,b.d)+w)*.48+.24))continue
  add(name,x,z,w,w,tree?3.5+random()*2.7:w*1.06)
 }
}
globalThis.YetiDistricts={borderLights,outposts,types,plan,measure,entry,props,grove,yards,lamps,lamp,roadside,trailProps};
})();
