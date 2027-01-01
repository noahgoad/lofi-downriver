const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
require('../yeti/sites.js')
require('../yeti/assets.js')
require('../hd2d/court.js')
require('./routes.cjs')
const js=name=>fs.readFileSync(require.resolve('../'+name),'utf8')
const src=js('j1.js'),models=js('yeti/models.js'),R=LofiRiver
const town=vm.runInNewContext(src.slice(src.indexOf('const CASAS=['),src.indexOf('const RIO0='))+';({CASAS,BANCOS,POSTES})')
const ground=vm.runInNewContext(src.slice(src.indexOf('const alpine=globalThis.yetiGround'),src.indexOf('function chao(',src.indexOf('const alpine=globalThis.yetiGround')))+';alpine',{yetiCourt})
const placed=[],problems=[]
function site(name,x,z,w,d,angle=0,cap=Infinity){
 const p=YetiPack[name][3],max=[0,0,0],min=[0,0,0]
 for(let i=0;i<p.length;i++){max[i%3]=Math.max(max[i%3],p[i]);min[i%3]=Math.min(min[i%3],p[i])}
 const [W,H,D]=max.map((v,i)=>(v-min[i])/1e5),scale=Math.min(w/W,d/D,cap)
 const river=x>5000
 if(river)x-=R.X
 const y=river?R.level:ground
 const item={name,x,z,w:W*scale,d:D*scale,h:H*scale,river}
 const key=name+' '+x+','+z
 for(const other of placed){
  if(other.river!==river)continue
  const dx=Math.abs(other.x-x)-(other.w+item.w)/2,dz=Math.abs(other.z-z)-(other.d+item.d)/2
  if(dx<-.015&&dz<-.015)problems.push(key+' intersects '+other.name)
 }
 placed.push(item)
 if(w>=1.8||/cart|sled|plow/i.test(name)){
  let slope=0,water=0,lane=Infinity
  for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){
   const u=x+item.w*a/10,v=z+item.d*b/10
   slope=Math.max(slope,Math.abs(y(u,v)-y(x,z)))
   if(!river)continue
   water=Math.max(water,R.water(u,v))
   for(const [radius,,...line] of R.trails)lane=Math.min(lane,R.reach(u,v,line)-radius)
  }
  if(slope>.17||water>.15||lane<0)problems.push(key+' slope/wet/trail '+[slope,water,lane].map(n=>n.toFixed(2)))
 }
 return {userData:{}}
}
vm.runInNewContext(models.slice(models.indexOf(" site('Spring'"),models.indexOf(' for(const [n,x,z,h,l=')),{Mundo:town,site,YetiSites,yetiCourt,X:R.X})
assert(placed.length>75)
console.log('Measured '+placed.length+' model footprints')
assert.deepEqual(problems,[])

const OBRAS=[]
vm.runInNewContext(src.slice(src.indexOf('const ob=(b,id,nome,k,x,z,w,d,o)'),src.indexOf("for(const o of OBRAS){if(o.k==='templo'")),{OBRAS})
assert.equal(OBRAS.length,49)
require('../yeti/districts.js')
const parts=[]
for(const o of OBRAS){
 const pack=YetiDistricts.plan(o)
 assert(pack.length,'Missing replacement for '+o.id)
 for(const a of pack){
  assert(a.scale>0&&Number.isFinite(a.scale),o.id)
  assert(2*Math.abs(a.x-o.x)+a.w<=o.w+.001&&2*Math.abs(a.z-o.z)+a.d<=o.d+.001,'Beyond lot '+o.id)
  for(const b of parts)assert(Math.abs(a.x-b.x)*2>=a.w+b.w+.1||Math.abs(a.z-b.z)*2>=a.d+b.d+.1,'Overlap '+a.name+' / '+b.name)
  parts.push(a)
 }
}
console.log(parts.length+' district meshes fit their lots')

const all=[...OBRAS,...town.CASAS]
for(const [i,a] of all.entries()){
 for(const b of all.slice(i+1)){
  const dx=Math.abs(a.x-b.x)-(a.w+b.w)*.5,dz=Math.abs(a.z-b.z)-(a.d+b.d)*.5
  assert(Math.max(dx,dz)>=.7,'No roof clearance '+[a.id||a.tipo,b.id||b.tipo])
 }
 for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){
  const diff=ground(a.x+u*a.w/8,a.z+v*a.d/8)-ground(a.x,a.z)
  assert(Math.abs(diff)<.15,'Uneven foundation '+[a.id||a.tipo,diff])
 }
}
const carts=vm.runInNewContext(src.match(/lista\('carroca',(\[.*?\])\);/)[1])
for(const [x,z] of carts)for(const a of all){
 assert(Math.abs(x-a.x)>a.w/2+1.45||Math.abs(z-a.z)>a.d/2+.8,'Cart parked inside '+a.id)
}
console.log('Checked 49 district buildings, 9 village lots and both wagons')

const roads=vm.runInNewContext(src.slice(src.indexOf("const RUAS=[",src.indexOf("const BAIRROS=[")),src.indexOf("const PISOS=[",src.indexOf("const BAIRROS=[")))+";RUAS")
for(const [name,x,z,u,v] of roads){
 for(const b of all.concat(carts.map(([x,z])=>({x,z,w:2.9,d:1.6,id:'cart'})))){
  assert(b.x+b.w/2<=x||b.x-b.w/2>=u||b.z+b.d/2<=z||b.z-b.d/2>=v,name+' overlaps '+(b.id||b.tipo))
 }
}
console.log(roads.length+' district roads clear')

const obstacles=[]
const perimeter=vm.runInNewContext(src.slice(src.indexOf("const MUROS=[],TORRES=[],PORTOES=[],ARCOS=[];"),src.indexOf("const OBRAS=[];"))+';({MUROS,TORRES,PORTOES,ARCOS})',{YetiDistricts,MP:{poe:c=>obstacles.push(c)}})
assert.equal(perimeter.MUROS.length+perimeter.TORRES.length+perimeter.PORTOES.length,0)
assert.equal(perimeter.ARCOS.length,1)
const {entry,grove}=YetiDistricts
assert.equal(obstacles.length,grove.length+2+YetiDistricts.outposts.filter(b=>b.name!=='Raft').length)
for(const c of obstacles.slice(0,2)){
 assert(Math.abs(c.x)-c.w>2.4&&c.z+c.d<0)
 for(const u of [-1,1])for(const v of [-1,1])assert.equal(ground(c.x+u*c.w,c.z+v*c.d),ground(entry.x,entry.z))
}
// Test the actual lower vertices, including the asymmetric carved plinths.
const gateVertices=YetiPack['Log-Gate'][3]
const shift=entry.post/entry.h-.34
for(let i=0;i<gateVertices.length;i+=3){
 if(gateVertices[i+1]>20000)continue
 const dx=gateVertices[i]/1e5-.028
 const x=entry.x+(dx+shift*Math.max(-1,Math.min(1,dx/.18)))*entry.h
 const z=entry.z+gateVertices[i+2]*entry.h/1e5
 assert(Math.abs(x)>2.4&&ground(x,z)===ground(entry.x,entry.z),'Gate footprint leaves flat snow')
 assert(obstacles.slice(0,2).some(b=>Math.abs(b.x-x)<b.w+.05&&Math.abs(b.z-z)<b.d+.05),'Gate foot outside collision tolerance')
 assert(z<-5.5,'Leave room for the roadside cart')
 for(const b of grove)assert(Math.abs(x-b.x)>b.w/2+.25||Math.abs(z-b.z)>b.d/2+.25,'Gate touches grove')
}
for(const b of grove){
 for(const a of all)assert(Math.abs(a.x-b.x)*2>=a.w+b.w||Math.abs(a.z-b.z)*2>=a.d+b.d,'Grove inside '+a.id)
 for(const [name,x,z,u,v] of roads)assert(b.x+b.w/2<=x||b.x-b.w/2>=u||b.z+b.d/2<=z||b.z-b.d/2>=v,'Grove on '+name+' '+b.x+','+b.z)
}
console.log('One level entrance, no fortifications, '+grove.length+' woodland props off roads')
for(let i=0;i<22;i++){
 const y=ground(0,(i+.5)*10.5/22)
 assert(Math.abs(y-(i+1)*5.8/22)<1e-6,'North steps out of sync')
}
console.log('All 22 north treads match walking height')

const B=vm.runInNewContext(src.slice(src.indexOf("const CORPO={poste:"),src.indexOf("for(const b of YetiDistricts.yards)"))+';({OBJ,CORPO})',{PI:Math.PI,MP:{H2:()=>.5,poe(){},PLANTAS:[]}})
const propTypes=new Set([...Object.keys(YetiDistricts.props),'arvore','cereja','cipreste'])
for(const [k] of B.OBJ)assert(propTypes.has(k),'Unmapped legacy prop '+k)
for(const [name] of Object.values(YetiDistricts.props))assert(YetiPack[name],'Missing prop '+name)
assert.equal(YetiDistricts.roadside(-5,-4,2,'meadow',0),undefined)
assert.equal(YetiDistricts.roadside(5,93,2,'meadow',1),undefined)
const lamps=YetiDistricts.lamps(town,{...B,RUAS:roads,OBRAS})
const check=(cond,...msg)=>{assert(cond,msg.join(' '))}
for(const l of lamps){
 const a=l.yaw,x=l.x-.159*l.scale*Math.cos(a)-.008*l.scale*Math.sin(a),z=l.z+.159*l.scale*Math.sin(a)-.008*l.scale*Math.cos(a)
 if(Math.abs(x)<=6.1)check((l.light[0]-x)*x<0,'lamp',x,z)
 check(Math.abs(ground(x,z)-ground(l.x,l.z))<.08,'slope lamp',x,z)
}
for(const z of [11.6,18,25,30.6,72,78]){
 const row=lamps.filter(l=>Math.abs(l.z-z)<.2&&Math.abs(l.x)<5)
 assert.equal(row.length,2,'Missing lamp pair at '+z)
 for(const l of row)assert(Math.abs(l.light[0])<Math.abs(l.x),'Light outside path at '+z)
}
const yards=YetiDistricts.yards
for(const b of yards){
 const checkSpace=a=>check(Math.abs(a.x-b.x)*2>=a.w+b.w+.06||Math.abs(a.z-b.z)*2>=a.d+b.d+.06,b.name,b.x,b.z,'vs',a.id||a.name,a.x,a.z)
 for(const a of all)checkSpace(a)
 for(const [x,z] of town.BANCOS)checkSpace({x,z,w:1.7,d:.63,id:"bench"})
 for(const [x,z] of town.POSTES)checkSpace({x,z,w:.8,d:.8,id:"post"})
 for(const a of yards)if(a!==b)checkSpace(a)
 for(const [k,x,z,g] of B.OBJ){
  const c=B.CORPO[k]||[.4]
  const w=c[0]*2,d=(c[1]||c[0])*2
  checkSpace({x,z,w:g?d:w,d:g?w:d,id:k})
 }
 for(const [name,x,z,u,v] of roads)check(b.x+b.w/2<=x||b.x-b.w/2>=u||b.z+b.d/2<=z||b.z-b.d/2>=v,b.name,name)
 for(const u of [-.5,.5])for(const v of [-.5,.5])check(Math.abs(ground(b.x+u*b.w,b.z+v*b.d)-ground(b.x,b.z))<.12,b.name,'slope',b.x,b.z)
}
console.log(lamps.length,'lamp placements and',yards.length,'courtyard additions')

// Work areas remain walkable after moving equipment and stalls.
const jobs = [...models.matchAll(/\['([\w-]+)',([-.0-9]+),([-.0-9]+),'[^'\n]+','(strap|rope|brake|valve|feed)'/g)]
assert.equal(new Set(jobs.map(m=>m[4])).size,5)
for(const [,role,u,v,job] of jobs){
 const x=Number(u),z=Number(v)
 const free=(a,b)=>[...parts,...yards].every(o=>Math.abs(a-o.x)>o.w*.5+.24||Math.abs(b-o.z)>o.d*.5+.24)
 check(free(x,z),role,job,'inside geometry')
 check([[0,1],[0,-1],[1,0],[-1,0]].some(([dx,dz])=>free(x+dx,z+dz)&&free(x+.5*dx,z+.5*dz)),job,'unreachable')
}
console.log('Five local work areas have room for visitors')

// Reach the front of each workstation without crossing the canal outside a bridge.
{
 const solids=[...parts,...yards,...town.CASAS,...B.OBJ.map(([k,x,z,g])=>{
  const [w,d=w]=B.CORPO[k]||[.4]
  return {x,z,w:2*(g?d:w),d:2*(g?w:d)}
 }),{x:0,z:43,w:5.8,d:5.8},{x:-38,z:78,w:14,d:10}]
 const W=233,H=185,blocked=new Uint8Array(W*H),seen=new Uint8Array(W*H)
 for(const b of solids){
  for(let i=Math.max(0,Math.ceil(116+2*b.x-b.w-.66));i<=Math.min(W-1,116+2*b.x+b.w+.66);i++)
   for(let j=Math.max(0,Math.ceil(2*b.z-b.d-.66));j<=Math.min(H-1,2*b.z+b.d+.66);j++)blocked[j*W+i]=1
 }
 const q=[94*W+116]
 for(let n=0;n<q.length;n++){
  const a=q[n],x=(a%W-116)/2,z=Math.floor(a/W)/2
  for(const [dx,dz] of [[.5,0],[0,.5],[-.5,0],[0,-.5]]){
   const u=x+dx,v=z+dz,k=a+2*(dx+W*dz)
   if(Math.abs(u)>58||v<0||v>92||blocked[k]||seen[k])continue
   if((Math.abs(u+38)<2.5&&v<54||Math.hypot(u+38,v-54)<5.1)&&![8,24.5,43].some(p=>Math.abs(p-v)<1.9))continue
   if(Math.abs(ground(u,v)-ground(x,z))>.47)continue
   seen[k]=1;q.push(k)
  }
 }
 for(const [,role,x,z] of jobs)check(q.some(k=>Math.hypot((k%W-116)/2-x,Math.floor(k/W)/2-z)<1.7),'No route to',role)
 console.log('Fountain routes to all five jobs passed on the half-metre layout grid')
}
