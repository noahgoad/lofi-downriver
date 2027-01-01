// World-space contours and corridors shared by walking, rendering and the map.
(()=>{
 const {sin,cos,abs,max,min,hypot}=Math
 const smooth=t=>{t=max(0,min(1,t));return t*t*(3-2*t)}
 const outer=(x,z)=>abs(x)<91&&z>-35&&z<125
 const belt=(x,z)=>outer(x,z)&&(abs(x)>58||z< -4||z>92)
 function edge(x,z){
  const dx=abs(x)-75+2.1*sin(z*.17+x*.04)+1.25*cos(z*.37)
  const dz=max(-21-z+2.1*cos(x*.19)+sin(x*.46),z-109+1.75*sin(x*.21)+1.2*sin(x*.45))
  const k=max(0,14-abs(dx-dz))
  return max(dx,dz)+k*k/56
 }
 // Narrow meltwater feeder in the north and a navigable-looking backwater on the west.
 function bank(x,z){
  if(x> -28)return 100
  const creek=abs(x+38+2.5*sin(min(0,z+4)*.21))-2.2
  const cove=x+71.4-2.03*cos((z-43)*.205)+.51*sin(z*.73)
  return min(max(creek,z+4),max(cove,13-z,z-75))
 }
 const water=(x,z)=>belt(x,z)?-1.35*smooth(-bank(x,z)/1.5):0
 const lanes=[
 [[0,1],[0,-9],[2,-12],[1,-16]],
 [[55,42.6],[60,42.6],[64,40.6],[69,42]],
 [[-55,43],[-61,43],[-64,44],[-67,43]],
 [[0,87],[0,95],[4,99],[14,100],[25,97],[41,102],[55,99],[62,92],[65,79],[62,65],[66,53],[64,40.6],[60,37],[60,30],[66,18],[66,12],[62,9],[55,8]],
 [[0,95],[-7,101],[-19,100],[-32,97],[-43,100],[-55,98],[-63,91],[-65,78],[-62,64],[-65,59],[-64,55],[-61,43],[-59.4,39],[-59.4,34],[-64,31],[-63,18],[-61,8],[-55,8]],
 [[62,9],[61,1],[55,-9],[42,-13],[35,-10],[20,-13],[12,-11],[2,-12]],
 [[-61,8],[-63,0],[-58,-10],[-49,-13],[-45,-11]],
 [[0,-9],[-13,-12],[-19,-10],[-29,-14],[-32,-11]],
 [[-63,91],[-53,88],[-46,88]],[[62,92],[55,87.5]],[[62,65],[57,60],[54,59]], [[-62,64],[-55,64]]
 ]
 const segments=lanes.flatMap(l=>l.slice(1).map(([u,v],i)=>{const [x,z]=l[i],dx=u-x,dz=v-z;return [x,z,dx,dz,1/(dx*dx+dz*dz)]}))
 function distance(x,z){
  let best=64
  for(const [u,v,dx,dz,k] of segments){
   const a=x-u,b=z-v
   if(abs(a)>23||abs(b)>23)continue
   const t=min(1,max(0,(a*dx+b*dz)*k))
   best=min(best,(a-t*dx)**2+(b-t*dz)**2)
  }
  return Math.sqrt(best)
 }
 function height(x,z){
  const rim=edge(x,z),shore=bank(x,z),road=distance(x,z)
  const cut=smooth((road-1.15)/3.6)
  const crest=smooth((rim+.45)/3.35)*(4.3+1.45*cos(.38*x+.27*z)+.7*sin(x*.77-z*.46))
  const drift=.55+.22*sin(.61*x+.28*z)+.16*cos(.77*z-.35*x)
  const hill=drift*(z<0?2.2:z>92?1.54:x<0?.45:1.28)
  const floor=smooth((-z-6)/12)*1.38+smooth((z-94)/10)*.59
  return (crest+floor+cut*hill)*smooth(shore/2.7)*smooth((min(90-abs(x),z+34,124-z))/5)
 }
 function blocked(x,z){return edge(x,z)>.15||water(x,z)<-.86}
 globalThis.YetiRim={outer,belt,lanes,distance,bank,water,height,edge,blocked}
})();

// Two height fields in metres. The renderer and the physics sampler share bilinear samples.
// A pad extends beyond each foundation and bends smoothly into the hillside.
(()=>{
 const sat=x=>Math.max(0,Math.min(x,1)),ease=x=>{x=sat(x);return x*x*(3-2*x)}
 function field(x0,z0,x1,z1){
  const W=2*(x1-x0)+1,H=2*(z1-z0)+1,values=new Float32Array(W*H)
  function bake(fn){
   for(let j=0;j<H;j++)for(let i=0;i<W;i++)values[j*W+i]=fn(x0+i*.5,z0+j*.5)
  }
  function pad(x,z,w,d,feather=2){
   const a=Math.max(0,Math.floor((x-w-feather-x0)*2)),b=Math.min(W,Math.ceil((x+w+feather-x0)*2)+1)
   const c=Math.max(0,Math.floor((z-d-feather-z0)*2)),e=Math.min(H,Math.ceil((z+d+feather-z0)*2)+1)
   for(let j=c;j<e;j++)for(let i=a;i<b;i++){
    const gap=Math.max(Math.abs(i*.5+x0-x)-w,Math.abs(j*.5+z0-z)-d)
    values[j*W+i]*=ease(gap/feather)
   }
  }
  function read(x,z){
   const a=(x-x0)*2,b=(z-z0)*2
   if(a<0||a>=W-1||b<0||b>=H-1)return 0
   const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,k=i+j*W
   return (values[k]*(1-u)+values[k+1]*u)*(1-v)+(values[k+W]*(1-u)+values[k+W+1]*u)*v
  }
  // Distance from the wet edge in half-metre cells. Keep a flat lip through bilinear interpolation.
  function shore(water){
   const wet=new Uint8Array(W*H)
   for(let j=0;j<H;j++)for(let i=0;i<W;i++)wet[j*W+i]=water(x0+i*.5,z0+j*.5)>0?0:5
   for(let k=0;k<wet.length;k++){
    if(k%W)wet[k]=min(wet[k],1+wet[k-1])
    if(k>=W)wet[k]=min(wet[k],1+wet[k-W])
   }
   for(let k=wet.length-1;k>=0;k--){
    if((k+1)%W)wet[k]=min(wet[k],1+wet[k+1])
    if(k+W<wet.length)wet[k]=min(wet[k],1+wet[k+W])
    values[k]*=ease((wet[k]-2)/3)
   }
  }
  return {read,bake,pad,shore}
 }
 const {sin,cos,abs,max,min}=Math
 const village=field(-91,-35,91,125),valley=field(-52,-52,52,52)
 function build({water,reach,trails,paths},B=globalThis.Bairros){
  village.bake((x,z)=>{
   const a=abs(x),margin=min(58.5-a,z+5,92-z)
   const wind=sin(.51*x+.33*z)+cos(.67*z-.14*x)+.46*sin(.98*x+.36*z)
   const ridge=ease((3.8-margin+.61*wind)/10)
   const north=ease((9-z)/14),south=ease((z-63)/20)
   const roll=.32+.11*wind+.12*sin(x*.26+sin(z*.51))
   const inner=ease((max(a-20,z-66)-.5)/4)
   const channel=B?.dCanal?ease((B.dCanal(x,z)-1)/3):1
   const valleyFloor=inner*max(0,roll)*(.96+.85*north+.42*south)
   const crest=(3.5+1.3*sin(.21*x+.16*z)+.66*wind+1.8*north)*ridge
   // Keep channels at water level. Retain the steps and all existing foundation pads.
   const bank=(u,v,w,d)=>ease(1-((x-u)/w)**2-((z-v)/d)**2)
   const ice=1.18*bank(-16,-4,23,8)+1.65*bank(38,-5,22,9)
   const hummock=.69*bank(-51,29,10,6)+.81*bank(-53,56,8,7)
   const ridgeWorks=.78*bank(32,32,10,10)+1.14*bank(56,48,9,7)
   const hill=2.18*bank(-45,92,19,10)+1.16*bank(-15,74,10,7)+1.41*bank(-57,72,9,13)
   const leas=.86*bank(12,92,17,9)+1.15*bank(46,94,17,10)+.54*bank(33,70,6,5)
   const fade=ease((3-margin)/4)
   const innerRise=(valleyFloor+ice+hummock+ridgeWorks+hill+leas)*channel
   return innerRise*(1-fade)+fade*YetiRim.height(x,z)
  })
  for(const [,x,z,u,v] of B?.RUAS||[])village.pad((x+u)/2,(z+v)/2,abs(u-x)/2+.5,abs(v-z)/2+.5)
  for(const o of [...(B?.OBRAS||[]),...(globalThis.Mundo?.CASAS||[]),...(globalThis.YetiDistricts?.yards||[])]){
   village.pad(o.x,o.z,(o.w||2)/2+.62,(o.d||2)/2+.8,2.5)
  }
  for(const b of globalThis.YetiDistricts?.outposts||[]){
   if(!['Raft','Larch','Pine','Rocks','Berries','Ice','Stump'].includes(b.name))village.pad(b.x,b.z,b.w*.5+.3,b.d*.5+.3,1.5)
  }
  village.pad(0,40,21,27)
  village.pad(-38,79,7.3,7)
  village.pad(39,81,5.2,4.4)
  village.pad(0,1,5,11)
  village.pad(-34.5,57,5,5)
  village.pad(19,46,4,4)
  valley.bake((x,z)=>{
   if(water(x,z)>.000001)return 0
   let distance=99
   for(const [w,,...line] of trails)distance=min(distance,reach(x,z,line)-w)
   if(distance<=.83)return 0
   const crest=sin(x*.54+z*.23)+cos(.64*z-x*.13)+.37*sin(x*1.09+z*.63)
   const frost=ease((-x-19)/9)*ease((-z-6)/11)
   const moraine=ease((x-11)/10)*ease((-z-11)/8)
   const forest=ease((x+24)/7)*ease((7-z)/8)*(1-moraine)
   const mud=ease((z-5)/8)*(1-ease((z-19)/8))
   const shelf=min(abs(z+26),abs(z+13),abs(z-26))
   const edge=50-max(abs(x),abs(z))
   const contour=ease((distance-.83)/3)*ease((shelf-2)/2)*ease(edge/3)
   const rise=max(0,.43+.16*crest+.09*sin(.31*x-z*.37))
   // Wind-packed glacier ribs, root banks, lake moraines and low intertidal sandbars.
   const ridge=(u,v,w,d)=>ease(1-Math.hypot((x-u)/w,(z-v)/d))
   const seracs=1.5*ridge(-39,-28,5.9,3.6)+1.1*ridge(-24,-31,5.7,5.6)+1.34*ridge(-43,-19,5,4)
   const roots=.87*ridge(-8,-18,6.5,4.6)+1.31*ridge(.2,-17,5,6.4)+.7*ridge(-16,-1,5.8,4.6)
   const spit=.8*ridge(23.7,-29.4,3,2.5)+.75*ridge(36.8,-34.4,2.5,3)
   const dunes=.36*ridge(20,33.4,4.4,2.9)+.58*ridge(42,31,3.6,4.6)
   return contour*(seracs+roots+spit+dunes+rise*(.4+frost*1.35+moraine*.71+forest*.49+mud*.3)+ease((8-edge)/7)*(1.8+.4*crest))
  })
  valley.shore(water)
  for(const p of paths){
   const mid=(p.start+p.stop)/2,len=(p.stop-p.start)/2+1
   valley.pad(p.horiz?mid:p.c,p.horiz?p.c:mid,p.horiz?len:p.w+1,p.horiz?p.w+1:len)
  }
  for(const [,x,z,w,d] of globalThis.YetiSites||[])valley.pad(x,z,w/2+.75,d/2+.75)
  for(const [x,z,w,d] of [[-41,-37,5,4],[-31,-22,4,3],[3,-10,4,3],[12,-17,2,2],[22,-20,4,4],[-19,8,4,3],[-19,19,11,4],[31,31,10,7],[9,24,6,4]])valley.pad(x,z,w,d)
 }
 globalThis.LofiRelief={build,village:village.read,valley:valley.read}
})()
