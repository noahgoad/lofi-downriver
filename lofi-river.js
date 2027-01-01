// Lofi. All coordinates below are local to the watershed except village exits.
(()=>{
const M=globalThis.Mundo,R=globalThis.Regras,base=M.FOLHAS.base;
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
const reach=(x,z,path)=>{
 let d=1e6;
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[c,e]=path[i],u=c-a,v=e-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v));
  d=Math.min(d,Math.hypot(x-a-u*t,z-b-v*t));
 }
 return d;
};
const head=[[-39,-45],[-36,-34],[-28,-28],[-26,-16],[-24,-5],[-27,4],[-21,12],[-7,13],[3,17],[9,18],[9,29],[16,35],[31,39],[54,40]];
const melt=[[32,-32],[20,-32],[8,-29],[-6,-21],[-6,-6],[-11,4],[-21,12]];
const bypass=[[-3,15],[-1,23],[-4,31],[1,38],[14,42],[23,40]];
const water=(x,z)=>Math.max(
 smooth((2.55+smooth((z+13)/21)*1.95+.38*Math.sin(x*.59+z*.34)-reach(x,z,head))/1.65)*smooth((z+24)/3),
 smooth((2.6+.34*Math.sin(z*.42)-reach(x,z,melt))/1.32),
 smooth((3.05-reach(x,z,bypass))/1.26),
 smooth((13+.6*Math.sin(z*.53)-Math.hypot((x-30)*.85,z+32))/2.4)*
 smooth((Math.hypot((x-23.7)*.72,z+29.4+.48*Math.sin(x*1.1))-1.38)/1.28)*
 smooth((Math.hypot(x-36.8,(z+34.4)*.82)-1.16)/1.35),
 smooth((2.75-reach(x,z,[[15,38],[18.1,35.8],[20,35.3]]))/1.74)*.73,
 smooth((2.12-reach(x,z,[[42,40],[41,35.5],[43.1,33.9]]))/1.52)*.78,
 smooth((z-36.6+1.7*Math.cos(x*.24)+.42*Math.sin(x*1.31))/3)*
 smooth((x-9.3+.46*(z-41)+1.7*Math.sin(z*.57)+.43*Math.cos(z*1.41))/6.7));
// The three shelves, water, foot placement and buildings share the same heights.
const drop=6.5;
const rim=x=>.65*Math.sin(x*.39)+.35*Math.sin(x*1.21);
const rawLevel=(x,z)=>{
 const trail=Math.max(1-smooth((Math.abs(x+32)-1.6)/3),1-smooth((Math.abs(x-6)-2)/3));
 const down=(z0,span)=>smooth(.5+(z0+rim(x)*(1-trail)*smooth((Math.abs(x+6)-2.6)/2)-z)/span);
 return 4.8*down(-13,2.1+5.9*trail)+3.6*down(-26,2.5+5*trail)*smooth((-x-16)/10)+
 drop*smooth((26-z)/(1.4+7.6*smooth((Math.abs(x-9)-3.6)/5.4)*smooth((x+10)/6)))+
 1.7*smooth((Math.abs(x)-39)/6)*(1-smooth((x-31)/7)*smooth((z-29)/6))+
 2.8*smooth((-z-40)/4)*(1-smooth((x-9)/10));
};
// HD-2D section profiles. Sample once for collision, footprints, scenery and animation.
const profiles=globalThis.riverProfiles||[];
// Flat sections only paint the existing trail. Never cut the bed or spawn treads there.
const paths=profiles.filter(p=>p[4]!=='trail').map(([name,axis,c,w,style,points])=>{
 const spans=points.slice(1).map(([b,end],i)=>{
  const [a,y]=points[i],count=Math.max(1,Math.ceil(Math.abs(end-y)/.295));
  return {a,b,y,end,count};
 });
 return {name,horiz:axis==='x',c,w,style,spans,start:points[0][0],stop:points.at(-1)[0]};
});
const onSteps=(x,z)=>paths.some(p=>{
 const t=p.horiz?x:z;
 return t>p.start&&t<p.stop&&Math.abs((p.horiz?z:x)-p.c)<p.w+.15;
});
const level=(x,z,bed=false)=>{
 let y=rawLevel(x,z);
 for(const p of paths){
  const t=p.horiz?x:z,d=Math.abs((p.horiz?z:x)-p.c);
  if(t<p.start-1.5||t>p.stop+1.5||d>p.w+2.35)continue;
  const edge=smooth((p.w+2.35-d)/2.15)*smooth((t-p.start+1.5)/1.5)*smooth((p.stop+1.5-t)/1.5);
  const s=p.spans.find(s=>s.b>=t)||p.spans.at(-1);
  const q=clamp((t-s.a)/(s.b-s.a));
  const ramp=s.y+(s.end-s.y)*q;
  const steps=s.y+(s.end-s.y)*(s.y>s.end?Math.floor(q*s.count+1e-7):Math.ceil(q*s.count-1e-7))/s.count;
  const path=smooth((p.w+.18-d)/.32)*smooth((t-p.start)/.25)*smooth((p.stop-t)/.25);
  const apron=s.end===s.y&&(s.a===p.start||s.b===p.stop);
  const target=ramp+(apron?0:path)*(bed?-.19:steps-ramp);
  if(d>p.w+.1 && water(x,z)>0)continue;
  y+=(target-y)*edge;
 }
 return y+(globalThis.LofiRelief&&water(x,z)===0?LofiRelief.valley(x,z):0);
};
const gates=(x,z,id,key,nome)=>({x,z,w:1.55,d:1.32,para:[id,key],nome,limpa:1,river:true});
const points={chegada:[-41,-35,0],volta:[-33,-4,0],forest:[-14,-7,1.57],float:[-20,6,0],lake:[20,-16,0],port:[30,30,0]};
const exits=[gates(-33,0,'base','inlet','Yeti Village'),gates(-17,-7,'base','trail','Yeti Village'),gates(25,-16,'base','quay','Raft Landing'),gates(-21,8.9,'base','quay','Yeti Village'),gates(35,30,'base','fountain','Yeti Square')];
const trails=[[1.65,'t',[-41,-35],[-37,-31],[-32,-31],[-32,-28],[-32,-22],[-32,-12],[-33,1]],
 [1.55,'t',[-18,-7],[-10,-7]],[1.6,'t',[-2,-7],[6,-8],[6,-18],[8,-18.9],[12,-19.18],[16,-18.7],[20,-18.9],[25,-16]],
 [1.32,'t',[-33,-3],[-20,-3],[-19,2],[-19,7.5],[-13,7.5]],
 [1.12,'t',[-19,2],[-15,-3],[-14,-7]],[1.32,'t',[4,3],[4,-8]],
 [1.25,'t',[-33,0],[-34,13],[-33.6,19],[-32.2,21.4],[-28.8,21.14],[-24.45,21.4],[-23,22.4],[-16,22.4],[-13,22]],
 [1.5,'t',[4,3],[17,8],[18.55,16],[18.55,29],[20,30],[30,30],[36,30]],
 [1.25,'t',[-13,18],[-13,22]]];
const ledges=[];
for(const z0 of [-26,-13])for(let x=-47;x<=47;x+=1.04){
 const z=z0+rim(x);
 if((z0===-26&&x>-21)||Math.abs(x+32)<3.7||Math.abs(x-6)<3.9||water(x,z0)>.03||water(x,z0+1.8)>.03)continue;
 ledges.push([x,z]);
}
// Reserve the view from the pasture toward the lodge. The orthographic
// camera projects tall trees several units north of their roots.
const pastureView=(x,z)=>z>2&&z<9.3&&Math.abs(x+.35)<3.65-.12*(z-2);
const f=M.novaFolha({id:'river',river:true,i:18,m:50,nome:'Lofi',sub:'Headwaters to the sea',cor:'#72c3ce',calma:1,passo:1.76,
 pontos:points,passagens:exits,postos:[],muros:[...(globalThis.YetiSites||[]).map(([,x,z,w,d])=>[x,z,w/2,d/2]),...ledges.map(([x,z])=>[x,z,.58,1.04]),[-29.5,25,19.55,1.06],[-8.86,23.82,1.32,.84],[-7.1,22.9,.95,.87],[-5.81,21.56,.85,.91],[-28.68,-22.4,1.12,.47],[34,40.16,2.99,1.12],[-41,-40,5,1.5],[-20,19,3,1.8],[29.6,26.85,1.18,1.37],[38.25,27,1.47,1.47],[9,25,4.7,1.25]],
 mapa:{chao:'#b0cdde',agua:'#188aab',trilha:'#c38e60',piso:'#d7aa7c',obra:'#875541',tabua:'#ad7545'},
 trilhas:trails,seco:[],pisos:[[-16,21.7,5.8,1.6],[30,30,8,3]],pontes:[[-6,-7,2.95,1.45],[-13,13,1.65,6],[-25,-3,3.93,1.36],[-19,8,2.7,2.3],[-15.5,7.5,2.7,1.23],[-15.7,16.375,3,.675],[29,36.4,2.4,3.4],[35,35.75,1.4,1.75]],
 // Leave the channel intact where a trail crosses on a raised deck.
 channel:(x,z)=>Math.abs(x+25)<4.6&&Math.abs(z+3)<4.5||Math.abs(x+6)<3.8&&Math.abs(z+7)<3.5,
 // The upper creeks are fordable. The lake, spillway and tidal channels have a deep core.
 agua:(x,z)=>water(x,z)*(.81+.19*Math.max(smooth((z-3)/4),smooth((x-11)/5)*smooth((-z-17)/5))),obras:[],marcos:[],flora(q,s,c,x,z){
  if(pastureView(x,z))return q<.18?['moitaN',.35]:null;
  if(globalThis.YetiSites?.some(([,u,v,w,d])=>Math.abs(u-x)<w/2+.9&&z>v-d/2-.8&&z<v+d/2+2.6))return null;
 // Keep the projected crown clear of paths and landmarks as well as the trunk.
 if(paths.some(p=>Math.abs((p.horiz?z:x)-p.c)<p.w+1.1&&(p.horiz?x:z)>p.start-1&&(p.horiz?x:z)<p.stop+1))return null;
 if(c.d>.065)return z>24&&c.d<.32&&q<.48?['junco',.71+s*.45]:null;
 const trail=trails.some(([w,,...line])=>reach(x,z,line)<w+.62);if(trail)return null;
 if(c.s<.42||exits.some(p=>Math.hypot(p.x-x,p.z-z)<3.3))return null;
 if((x>19&&x<39&&z>25&&z<34)||(x< -10&&z>22.5&&z<27))return null;
 if((x>3&&x<14&&z>20&&z<32)||(x> -37&&x< -27.5&&z< -3)||(Math.abs(z+13)<1.8)||(Math.abs(z+26)<1.5&&x<-20))return null;
 if(Math.abs(x+6)<4.7&&z> -18&&z< -2||x>20&&x<35&&z> -24&&z< -16)return null;
 const shade=Math.sin(x*.54+Math.sin(z*.55))+Math.sin(z*.47+x*.23)+.53*Math.cos(z*.87-x*.72);
 const forest=z<6&&x> -24&&z> -35&&!(x>12&&z< -14);
 
 const vista=c.n||Math.hypot(x-12,z+1.3)<3.05||(x>0&&x<7&&z> -6&&z< -2)||trails.some(([width,kind,...line])=>reach(x,z-2.75,line)<width+.77);

 if(z>26){
  if(z>34&&x>16)return q<.26?['moitaD',.58+s*.44]:null;
  if(!vista&&q<.19+shade*.068)return [s<.42?'saltAlder':'windCedar',.86+s*.42];
  return q<.38?['moitaD',.52+s*.57]:null;
 }
 if(z< -22&&x< -25)return q<.16?['gelo',.47+s*.64]:q<.29?['pedraN',.52+s*.56]:null;
 if(x> -22&&x< -9&&z>11&&z<23)return null;
 if(z>5&&x<15)return q<.085?['moitaD',.42+s*.3]:null;
 if(x>12&&z< -14)return q<.16?['gelo',.32+s*.51]:q<.24?['pedraN',.48+s*.28]:null;
 if(q<.055)return ['pedraN',.56+s*.53];
 const cover=forest?.78:.34;
 if(!vista&&q<cover+shade*.095){
  const type=forest?(s<.61?'pinheiro':s<.82?'carvalhoM':s<.94?'carvalhoG':'pinheiroN'):s<.26?'carvalhoM':s<.39?'carvalhoG':s<.58?'pinheiro':'pinheiroN';
  const scale=.76+.48*((s*9.37+q*2.7)%1)+Math.max(0,shade)*.078;
  return [type,scale*(forest?1:.88)];
 }
 if(q<(forest?.79:.53))return [s<.62?'moitaN':'moitaD',.49+s*.64];
 return null;
 },beira:(q,s,c,x,z)=>{
  if(pastureView(x,z))return q<.18?['moitaN',.35]:null;
  if(globalThis.YetiSites?.some(([,u,v,w,d])=>Math.abs(u-x)<w/2+.9&&z>v-d/2-.8&&z<v+d/2+2.6))return null;
  if(c.d>.045||water(x,z)>.08||z>38&&x>5)return null;
  if(z>26)return q<.33?['windCedar',.83+s*.48]:q<.64?['moitaD',.8]:null;
  if(z< -21&&x< -24)return q<.46?['pinheiroN',.86+s*.36]:null;
  return q<.67?[s<.23?'carvalhoM':'pinheiroN',.87+s*.56]:null;
 },},{},{windCedar:[.42],saltAlder:[.49],carvalhoM:[.49],carvalhoG:[.49]},{});
const X=f.x;
globalThis.LofiRelief?.build({water,reach,trails,paths});
const old=globalThis.yetiGround;
globalThis.riverBed=(x,z)=>Math.abs(x-X)<100?level(x-X,z,true):old(x,z);
globalThis.yetiGround=(x,z)=>Math.abs(x-X)<100?level(x-X,z):old(x,z);
const zone=M.zona;
const outskirts=(x,z)=>Math.abs(x)<91&&z>=-35&&z<=125;
const regions={bend:'Himalayan Pass',pines:'Pine Woods',mirror:'Mirror Lake',line:'The Bottle Line',tide:'Low Tide'};
for(const [id,nome] of Object.entries(regions)){
 M.ZONAS[id]={nome,sub:'Lofi',cor:'#9bd4dd',entra:0};
 R.REGIOES[id]={seguro:1,bandos:[],coleta:[]};
}
R.REGIOES.river={seguro:1,bandos:[],coleta:[]};
M.zona=(x,z)=>Math.abs(x-X)>100?(outskirts(x,z)?"town":zone(x,z)):(z>=16&&x-X>15||z>=27&&x-X>5)?'tide':z>5?'line':x-X< -24&&z<4?'bend':x-X>12&&z< -14?'mirror':'pines';
Object.assign(base.pontos,{inlet:[1,-12,0],trail:[65,41,0],quay:[-63,44,0],fountain:[-1.25,39.4,0]});
// Only the watershed and its village belong to this campaign.
const travel=M.folha;
M.folha=(id,...args)=>['town','base','river'].includes(id)&&travel.call(M,id,...args);
base.passagens.length=0;
base.passagens.push(gates(1,-16,'river','volta','Himalayan Pass'),gates(69,42,'river','forest','Pine Woods'),gates(-67,43,'river','float','The Bottle Line'));

if(M.poeCorpo)for(const [x,z] of globalThis.yetiCourt?.stalls??[[-6,41],[6,41]])M.poeCorpo({x,z,w:1.9,d:1.12});
const graph=[['Himalayan Pass',-33,0,'Descend to Yeti Village.'],['Yeti Village',69,42,'Take the east path to Pine Woods.'],['Pine Woods',21,-19,'Cross the bridge to Mirror Lake.'],['Mirror Lake',25,-16,'Take the shortcut to the village dock.'],['The Bottle Line',-67,43,'Leave from the raft landing.'],['The Bottle Line',-15,20,'Reach the sorting wharf.'],['Low Tide',35,30,'Follow the channel to the port.'],['Yeti Village',0,46,'Return to the fountain.'],['Yeti Village',0,46,'Back at the village fountain.']];
const channel=[[-13,19.6],[-12.4,15],[-7,13],...bypass,[26.1,38.7],[29,37],[29,30],[35,30]];
// Aim one bend ahead, even if a player rejoins the channel halfway down.
function downstream(x,z){
 let distance=Infinity,next=1;
 for(let i=1;i<channel.length;i++){
  const [a,b]=channel[i-1],[c,d]=channel[i],u=c-a,v=d-b;
  const t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v));
  const e=Math.hypot(x-a-t*u,z-b-t*v);
  if(e<=distance){
   distance=e;next=Math.min(channel.length-1,i+(Math.hypot(x-c,z-d)<1.65?1:0));
  }
 }
 return next;
}
let stage=0,returning=false,pending=false;
const goal=()=>{
 const J=globalThis.__jogo,h=J?.S?.hero;
 if(!h||J.modo!=='jogo')return null;
 const local=Math.abs(h.x-X)<100;
 if(!local&&!outskirts(h.x,h.z))return null;
 let [nome,x,z,txt]=graph[stage];
 if(local&&stage===6){
  const i=downstream(h.x-X,h.z);
  [x,z]=channel[i];
  txt=i===1?'Leave from the timber pier.':i<9?'Follow the striped buoys.':i<11?'Land at the west pier.':'Return to the village fountain.';
 }
 return {id:'m',river:true,nome,txt,alvo:stage===8?null:{x:x+(local?X:0),z},linhas:[],i:'alvo'};
};
// Frame the headrace as the player approaches either plunge pool.
function overlook(x,z){
 x-=X;
 const near=(cx,lip)=>smooth((10-Math.abs(x-cx))/6)*smooth((z-lip+1)/4)*smooth((12-(z-lip))/5);
 return Math.max(near(-6,-13),near(9,25));
}
// Wind-scoured lip and a broken, shallow leeward tongue. Shared seam positions.
function snowShelf(T,seed){
 const g=new T.SphereGeometry(1,10,5),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const a=Math.atan2(z,x),r=Math.hypot(x,z);
  const lip=Math.sin(3*a+seed)*.14+Math.cos(5*a-seed)*.075;
  const w=1+lip+.18*x-.1*z;
  p.setXYZ(i,x*w+.16*y,Math.min(.71,y*.93)+r*(.15*x-.18*z+lip*1.25)-.39*Math.max(0,z)*r,z*w-.08*y);
 }
 g.computeVertexNormals();return g;
}
const deep=(x,z)=>Math.abs(x-X)<=f.m&&Math.abs(z)<=f.m&&!M.naPonte(x,z)&&M.fundo(x,z)<=-.86;
let notice,hideAt=0;
function warnDepth(){
 if(typeof document==='undefined')return;
 if(!notice){
  notice=document.createElement('div');
  notice.id='deepWater';notice.className='knockHud bb-glass';notice.setAttribute('role','status');
  notice.textContent='Deep water · Raft required';
  notice.style.cssText='top:30%;pointer-events:none;color:#ffe398';
  document.body.append(notice);
 }
 notice.hidden=false;
 clearTimeout(hideAt);hideAt=setTimeout(()=>notice.hidden=true,1550);
}
// Signed clearance from the solid part of a shelf. Keep the stair corridors
// open. A save already inside a face can back out but cannot cross its core.
function terrainBarrier(x,z,u,v,town){
 function face(d,e,depth,side=-Infinity,nextSide=side){
  const before=Math.max(Math.abs(d)-depth,side);
  const after=Math.max(Math.abs(e)-depth,nextSide);
  return after<0&&(before>=0||after<before-1e-8||d*e<0);
 }
 if(town){
  const rim=globalThis.YetiRim;
  if(rim&&rim.edge(u,v)>.15&&rim.edge(u,v)>rim.edge(x,z))return true;
  if(Math.min(z,v)>35||Math.max(z,v)<2)return false;
  const bank=globalThis.yetiCourt?.bank;
  if(bank){
   const {inner,outer,turn}=bank,a=Math.abs(x),b=Math.abs(u);
   if(face(a-outer,b-outer,.77,Math.max(3-z,z-turn-.4),Math.max(3-v,v-turn-.4))||
      face(a-inner,b-inner,.77,Math.max(turn-z-.4,z-34),Math.max(turn-v-.4,v-34))||
      face(z-turn,v-turn,.77,Math.max(inner-a-.4,a-outer-.4),Math.max(inner-b-.4,b-outer-.4)))return true;
  }
  for(const s of globalThis.yetiCourt?.stairs||[]){
   const margin=a=>Math.max(s.X-a,a-(s.Z===24?19.25:12.5),s.Z===24?Math.min(a-8,13-a):-Infinity);
   const mid=(s.z+s.Z)/2;
   if(face(z-mid,v-mid,(s.Z-s.z)/2+.12,margin(Math.abs(x)),margin(Math.abs(u))))return true;
  }
  return false;
 }
 // Local river coordinates. Include the bank cut-outs where the rock
 // generator skips wet cells, even where the creek is shallow enough to swim.
 if(v< -8){
  if(face(z+12.46,v+12.46,1.83,Math.abs(x+6.18)-2.49,Math.abs(u+6.18)-2.49))return true;
  for(const row of [-13,-26]){
   if(Math.abs(v-row)>2.8)continue;
   const opening=a=>Math.max(row===-26?a+18:-Infinity,...paths.map(p=>
    !p.horiz&&p.start<row&&p.stop>row?p.w-Math.abs(a-p.c):-Infinity));
   if(face(z-row-rim(x),v-row-rim(u),1.52,opening(x),opening(u)))return true;
  }
 }
 if(v>18&&v<30){
  if(face(z-26.35,v-26.35,2.25,Math.abs(x-9.05)-6.35,Math.abs(u-9.05)-6.35))return true;
  const lip=a=>24.93-.77*Math.max(0,a+10);
  if(face(z-lip(x),v-lip(u),1.39,x+4.65,u+4.65))return true;
 }
 return false;
}
// Auto-climbing interpolates outside normal movement. Validate its landing first.
function canClimb(x,z,u,v){
 const town=Math.abs(x)<90;
 if(town&&globalThis.YetiRim?.blocked(u,v))return false;
 if(!town&&Math.abs(x-X)>55)return true;
 const origin=town?0:X,n=Math.ceil(Math.hypot(u-x,v-z)/.12);
 let a=x,b=z;
 for(let i=1;i<=n;i++){
  const c=x+(u-x)*i/n,d=z+(v-z)*i/n;
  if(terrainBarrier(a-origin,b,c-origin,d,town)||(town?globalThis.YetiRim?.water(c,d)<-.86:deep(c,d)))return false;
  a=c;b=d;
 }
 return true;
}
// Sweep the whole move, including airborne movement, knockback and fast dashes.
function guardWater(h){
 const town=Math.abs(h.x)<90;
 if(!town&&Math.abs(h.x-X)>55||globalThis.LofiRiver.raft?.carries(h))return;
 const dx=h.x-h.px,dz=h.z-h.pz,len=Math.hypot(dx,dz);
 if(!len||len>60)return;
 let x=h.px,z=h.pz;
 const origin=town?0:X;
 const wall=(u,v)=>terrainBarrier(x-origin,z,u-origin,v,town);
 if(!town&&deep(x,z)){
  // Recover legacy saves inside a restricted pool to a nearby walkable bank.
  if(!deep(h.x,h.z)&&len<.25&&!wall(h.x,h.z))return;
  for(let r=.25;r<35;r+=.25){
   for(let i=0;i<64;i++){
    const a=i*Math.PI/32,u=x+r*Math.cos(a),v=z+r*Math.sin(a);
    if(!M.firme(u,v,.4)||wall(u,v)||level(u-X,v)>level(x-X,z)+.55)continue;
    h.px=h.x=u;h.pz=h.z=v;h.py=h.y=h.g=M.chao(u,v,0);h.agua=0;warnDepth();return;
   }
  }
  return;
 }
 const n=Math.ceil(len/.12);
 for(let i=1;i<=n;i++){
  const u=h.px+dx*i/n,v=h.pz+dz*i/n;
  const wet=town?globalThis.YetiRim?.water(u,v)<-.86:deep(u,v);
  if(wet||wall(u,v)){
   h.x=x;h.z=z;h.vx=h.vz=h.kx=h.kz=0;
   if(h.st==='dash'||h.st==='blink'){h.st='free';h.t=0}
   if(wet)warnDepth();
   return;
  }
  x=u;z=v;
 }
}
// One limestone mesh and palette for both the village and the prologue.
function courtFloor(T,G,box,layout){
  const rng=(a,b)=>{const v=Math.sin(a*58.37+b*93.42)*43758.53;return v-Math.floor(v)};
  // Staggered limestone flags. One vertex-colour mesh, chipped bevels and shallow mortar.
  const pos=[],rgb=[],col=new T.Color();
  function triangle(a,b,c,color,k){
   pos.push(...a,...b,...c);col.setHex(color).multiplyScalar(k);
   for(let i=0;i<3;i++)rgb.push(col.r,col.g,col.b);
  }
  function slab(x,z,y,w,d,tint,seed){
   const corners=[],rim=[],h=y+.055;
   for(let i=0;i<4;i++){
    const sx=i===0||i===3?-1:1,sz=i<2?-1:1;
    const cut=.028+rng(seed,i)*.076;
    for(let j=0;j<2;j++){
     const u=(i+j+1)%2;
     const dx=sx*(w*.5-(u?0:cut)),dz=sz*(d*.5-(u?cut:0));
     corners.push([x+dx,h,z+dz]);rim.push([x+dx+sx*.019,y+.018,z+dz+sz*.019]);
    }
   }
   for(let i=0;i<8;i++){
    let j=(i+1)%8;
    triangle([x,h+.004,z],corners[j],corners[i],tint,.98+.04*rng(i,seed));
    const k=i<3?1.16:.72;
    triangle(corners[i],corners[j],rim[i],tint,k);
    triangle(rim[i],corners[j],rim[j],tint,k);
   }
  }
  const shades=[0xd4b997,0xe2c8a5,0xbbaea4,0xc3b6aa,0xcdb59e,0xdcc6ad,0x9ea6ae];

  function tile(x,z,y,w,d,tint,seed){
   box(x,y-.024,z,w+.004,.068,d+.002,0x877e77)
   slab(x,z,y,w-.059,d-.057,tint,seed)
  }
  layout(tile,rng,shades)
  const flags=new T.BufferGeometry();
  flags.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  flags.setAttribute('color',new T.Float32BufferAttribute(rgb,3));flags.computeVertexNormals();
  const paving=new T.Mesh(flags,new T.MeshLambertMaterial({vertexColors:true}));
  paving.name='Yeti Village limestone';paving.receiveShadow=true;G.add(paving);
}
globalThis.LofiRiver={courtFloor,deep,canClimb,guardWater,snowShelf,onSteps,paths,rawLevel,trails,reach,overlook,f,X,level,water,drop,rim,ledges,start(){pending=true;stage=0;returning=false;},
 // Both maps use the same coordinates as the fountain, two stalls and approach.
 drawSquare(g,px,pz,e){
  if(px(10)<0||px(-10)>g.canvas.width||pz(49)<0||pz(18)>g.canvas.height)return;
  g.save();
  g.translate(px(0),pz(43));g.scale(e,e);
  const tile=(x,z,w,d,color)=>{g.fillStyle=color;g.fillRect(x,z-43,w,d)};
  tile(-2.45,18,4.9,18,'#d6b58c');
  for(const s of globalThis.yetiCourt.stairs){
   for(let t=s.z;t<s.Z;t+=.65)tile(s.x,t,s.X-s.x,.24,'#977458');
  }
  for(const [w,z,d] of [[4,34.5,2],[6,36.5,2],[8.5,38.5,8],[6,46.5,1.5]]){
   tile(-w-.18,z,2*w+.36,d,'#9f7658');tile(-w,z,w*2,d,'#edcf9e');
  }
  for(const [x,z] of globalThis.yetiCourt.stalls){
   tile(x-2.2,z-1.55,4.4,3.45,'#503e46');tile(x-1.9,z-1.3,3.8,2.4,x<0?'#d78733':'#2797aa');
   for(const dx of [-1.6,-.25,1.1])tile(x+dx,z+.3,.55,.8,'#fff0c7');
  }
  for(const [r,c] of [[3.15,'#674942'],[2.85,'#ffe8ab'],[2.46,'#187c96'],[2,'#54d7dc'],[1.12,'#fff7d9']]){
   g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;g.lineTo(r*Math.cos(a),r*Math.sin(a))}g.closePath();g.fill();
  }
  g.restore();
 },
 channel,downstream,goal,tick(t,h){
 globalThis.YetiModels?.tick(t,h);this.actors?.animate(t,h);this.story?.update();this.millMotion?.(t,this.story?.step||0);this.waterQuality?.(t);if(h)this.raft?.show(t,h);
 if(!h||globalThis.__jogo?.modo!=='jogo')return;
 if(globalThis.__jogo.trocando)return; if(pending){if(M.folha('river','chegada'))pending=false;return;}
 const x=h.x-X;
 if(Math.abs(x)<100){
  const k=M.zona(h.x,h.z);
  stage=k==='bend'?0:k==='mirror'?3:k==='tide'?6:k==='line'?(stage===6||h.z>=17&&x> -16||x> -10&&h.z>10?6:5):2;
  returning=true;
 }else if(outskirts(h.x,h.z)){
  // Read the arrival point after the fade. The gate can fire before a zone update.
  if(returning||![1,4,7,8].includes(stage)){
   returning=false;
   stage=Math.hypot(h.x+63,h.z-44)<4?4:Math.hypot(h.x,h.z-47)<4?7:1;
  }
  if(stage===8&&Math.hypot(h.x,h.z-46)>8)stage=h.x<0?4:1;
  if(stage===7&&Math.hypot(h.x,h.z-46)<2)stage=8;
 }
}};
})();
// Local geometry for the watershed. Static batches are built once per world.
(globalThis.FolhaVisual ||= {}).river=K=>{
 const {THREE:T,G,TEMA,FIM,CL,cores,tempo}=K,{X,level,f,drop,ledges,paths,trails,reach}=LofiRiver;
 Object.assign(CL,{
  bend:['#c2e9ff','#7998cc',1.89,'#fff0d9',2.55,1,.86,'#94c5ed',.047,.12,.94,.6,0],
  pines:['#b3d5e4','#487362',1.53,'#ffe4ac',2.43,1,.9,'#63978c',.055,.19,.94,.85,0],
  mirror:['#b6e5ff','#649fbb',1.82,'#fff9ed',2.64,1,.85,'#80bce7',.04,.12,.87,.6,0],
  line:['#cbd8db','#927353',1.63,'#ffdeb7',2.53,1,.83,'#ae9584',.054,.14,.93,.85,0],
  tide:['#bbdef5','#829799',1.85,'#ffdda8',2.88,1,.86,'#91c1ce',.065,.13,.9,.87,0]
 });
 // Both meshes use the same current in local world coordinates across the crest.
 const current=`
 float flowHash(vec2 p){vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
 float flowNoise(vec2 p){vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
  return mix(mix(flowHash(i),flowHash(i+vec2(1,0)),a.x),mix(flowHash(i+vec2(0,1)),flowHash(i+1.),a.x),a.y);}
 vec3 crestWater(vec2 world,float clock){
  vec2 v=floor(world*18.)/18.;
  float bend=v.x+.12*sin(v.y*1.31+v.x*.96+clock*.55);
  float adv=v.y-clock*2.75;
  float lane=flowNoise(vec2(bend*2.6,adv*.84));
  float ripple=flowNoise(vec2(bend*6.4+lane,adv*1.86));
  float foam=smoothstep(.57,.82,lane*.58+ripple*.42);
  return mix(vec3(.025,.41,.51)+vec3(.23,.3,.31)*lane,vec3(.79,.97,.99),foam);
 }`;
 const waterState={value:new Float32Array(5)}
 let observed=-Infinity
 LofiRiver.waterQuality=t=>{
  if(t>=observed&&t-observed<.25)return
  observed=t
  for(let i=0;i<5;i++)waterState.value[i]=LofiRiver.campaign?.clean&(1<<i)?1-Math.min(1,(LofiRiver.runs?.pollution(i)||0)/80):0
 }
 TEMA.river={...TEMA.swamp,glsl:'',current:current+'\n uniform float cleanReach[5];\n',catchment:{cleanReach:waterState},
 cascade:`{
  vec2 reachLocal=q-vec2(${X}.,0.);
  float along=reachLocal.y;
  float glass=smoothstep(10.,20.,reachLocal.x)*(1.-smoothstep(-22.,-15.,along));
  float brine=smoothstep(23.,35.,along);
  float tannin=smoothstep(1.,10.,along)*(1.-smoothstep(19.,29.,along));
  float reflection=nN(vec2(reachLocal.x*.73,along*5.+t*.51)+.65*on);
  if(s>.035){
   vec3 mirrorBlue=mix(vec3(.07,.61,.68),vec3(.018,.098,.31),smoothstep(.1,.95,s));
   c=mix(c,mirrorBlue+vec3(.027,.064,.113)*floor(reflection*4.),glass*.79);
   c=mix(c,vec3(.04,.18,.16)+vec3(.14,.16,.08)*n,tannin*.49);
   c=mix(c,mix(vec3(.085,.61,.53),vec3(.016,.17,.255),smoothstep(.09,.84,s)),brine*.68);
   float crest=sin(along*5.1+t*1.55+.74*sin(reachLocal.x*1.5)+1.6*on);
   if(crest>.8&&s<.42&&reflection>.33)c=mix(c,vec3(.77,.98,.95),brine*.73);
   if(reflection>.74)c+=glass*vec3(.27,.4,.47);
   float restored=mix(cleanReach[0],cleanReach[1],smoothstep(-26.,-22.,reachLocal.x));
   restored=mix(restored,cleanReach[2],glass);
   restored=mix(restored,cleanReach[3],smoothstep(2.,9.,along));
   restored=mix(restored,cleanReach[4],brine);
   float scum=smoothstep(.37,.61,on+.15*n-.06*s);
   c=mix(c,vec3(.165,.148,.081)+.034*n,(1.-restored)*(.09+.28*scum)*(1.-glass*.74));
   c=mix(c,c*vec3(.64,1.28,1.18)+vec3(.003,.052,.046),restored*.85);
  }
  if(uNo>.02&&s>.025){
   vec2 river=q-vec2(${X}.,0.);
   float rip=nN(vec2(river.x*1.25,river.y*8.+t*.8)+on);
   float wave=sin(river.x*.53+river.y*.41+t*.36+1.7*sin(.29*river.y-.14*t)+rip*.78);
   float iceSky=(1.-smoothstep(-15.,-4.,river.y))*(1.-smoothstep(.02,.75,uChu));
   ex+=mix(vec3(.085,.035,.15),vec3(.024,.31,.24),.5+.5*wave)*iceSky*(.19+.81*rip)*smoothstep(.04,.46,s)*(.4+.6*smoothstep(-.12,.8,wave));
   float moonLine=river.x-(uC.x-${X}.)-3.6+.63*(rip-.5)+.34*sin(river.y*2.+t);
   ex+=vec3(.33,.62,.82)*smoothstep(.54,.8,rip)*(1.-smoothstep(.06,1.54,abs(moonLine)))*smoothstep(.12,.64,s);
   for(int i=0;i<3;i++){
    vec2 delta=river-(i==0?vec2(23.5,31.4):i==1?vec2(37.33,28.39):vec2(-21.7,22.64));
    delta.x+=(rip-.5)*.74;
    ex+=vec3(1.,.51,.13)*(.12+.64*smoothstep(.39,.78,rip))*max(0.,1.-length(delta*vec2(.64,.174)));
   }
  }

  float north=1.-step(0.,q.y);
  float lip=mix(25.,-13.,north);
  float dx=vMu.x-mix(${X+9}.,${X-6}.,north);
  float dz=vMu.z-lip;
  float laneWeight=1.-smoothstep(mix(3.25,2.,north),mix(4.2,2.65,north),abs(dx));
  float run=smoothstep(-8.,-2.,dz)*(1.-smoothstep(.05,1.3,dz))*laneWeight;
  if(run>0.)c=mix(c,crestWater(vec2(dx,dz),t),run);
  if(abs(dx)<4.3&&abs(dz)<6.){
   float grain=nN(q*3.+vec2(.1*t,-t*2.));
   float edge=nN(q*1.67-vec2(t*.6,t*.78));
   float shade=smoothstep(.05,1.1,dz)*(1.-smoothstep(1.,2.5,dz));
   c=mix(c,vec3(.024,.19,.26)+grain*.095,shade);
   float center=mix(2.96,2.19,north);
   float pool=length(vec2(dx*.42,dz-center-.16*sin(dx*2.+t)))+.48*(edge-.5);
   float froth=1.-smoothstep(.68,1.52,pool+.37*(grain-.5));
   float wave=length(vec2(dx*.52,dz-center-.38));
   float ripple=sin(wave*12.-t*5.+edge*1.65);
   c=mix(c,vec3(.24,.83,.84),froth);
   if(wave<2.42&&ripple>.79&&grain>.29&&dz>center)c=mix(c,vec3(.74,.99,1.),.72*(1.-smoothstep(1.44,2.42,wave)));
   c=mix(c,vec3(.88,1.,1.),smoothstep(.51,.92,froth*.72+grain*.47));
  }
 }`,
 relief:`{
 vec3 face=normalize(cross(dFdx(vMu),dFdy(vMu)));
 float slope=1.-abs(face.y);
 // Vary exposed stone continuously over the slope, without horizontal rows.
 vec2 rockUV=vec2(u.x+.32*u.y+.41*vMu.y,vMu.y-.64*u.y+.2*u.x);
 float vein=nN(rockUV*.68+vec2(7.,13.));
 float fracture=nN(rockUV*vec2(2.2,1.3)+vec2(vein*1.9,n));
 float rockTone=clamp(.42*vein+.28*fracture+.21*n+.09*g+.12*face.x,0.,1.);
 vec3 slate=mix(vec3(.056,.072,.135),vec3(.228,.253,.366),rockTone);
 c=mix(c,slate,smoothstep(.08,.39,slope+.06*(g-.5))*(1.-.86*a.r)*(1.-smoothstep(.05,.38,a.b)));
 // Packed paths from workshop doors to the main roads, feathered into snow.
 if(slope<.09 && a.b<.15){
  float foot=100.;
  if(u.x< -22.){
   if(u.y< -16.){
    foot=min(foot,length(u-clamp(u,vec2(-37.5,-19.),vec2(-32.,-19.))));
    foot=min(foot,length(u-clamp(u,vec2(-32.,-33.),vec2(-27.6,-33.))));
   }else{
    foot=min(foot,length(u-clamp(u,vec2(-33.8,13.6),vec2(-26.7,13.6))));
    foot=min(foot,length(u-clamp(u,vec2(-28.65,13.6),vec2(-28.65,21.4))));
    foot=min(foot,length(u-clamp(u,vec2(-28.65,19.2),vec2(-23.7,19.2))));
   }
  }else if(u.x> -3. && u.y> -2. && u.y<15.){
    foot=min(foot,length(u-clamp(u,vec2(-.45,2.35),vec2(4.,2.35))));
    foot=min(foot,length(u-clamp(u,vec2(7.7,2.),vec2(21.,2.))));
    foot=min(foot,length(u-clamp(u,vec2(10.2,2.),vec2(10.2,11.6))));
    foot=min(foot,length(u-clamp(u,vec2(7.6,11.6),vec2(10.2,11.6))));
    foot=min(foot,length(u-clamp(u,vec2(13.4,14.),vec2(18.,14.))));
    foot=min(foot,length(u-clamp(u,vec2(18.,12.8),vec2(23.5,12.8))));
  }else if(u.x>8. && u.y< -18.)foot=length(u-clamp(u,vec2(14.7,-22.),vec2(14.7,-19.)));
  float wear=1.-smoothstep(.23,.89,foot+.46*(n2-.5)+.18*(g-.5));
  c=mix(c,vec3(.52,.357,.227)*(.84+.23*n+.15*g),wear*.64);
 }
 // Sample the apron at each stone centre, so every course can end independently.
 if((abs(u.x-30.)<13.&&abs(u.y-30.)<7.)||(abs(u.x+16.)<10.&&abs(u.y-22.)<5.)){
  bool quay=u.x>0.;
  vec2 brick=quay?vec2(1.08,.66):vec2(.92,.61);
  vec2 grid=u/brick;
  float stagger=.5*mod(floor(grid.y),2.);
  grid.x+=stagger;
  vec2 id=floor(grid);
  vec2 center=(id+vec2(.5-stagger,.5))*brick;
  vec2 local=center-(quay?vec2(30.,29.75):vec2(-16.6,21.65));
  vec2 bounds=quay?vec2(7.15,2.48):vec2(4.58,1.46);
  vec2 dist=abs(local)-bounds+1.2;
  float margin=1.2-length(max(dist,0.))-min(0.,max(dist.x,dist.y));
  if(quay){
   margin=max(margin,min(1.44-abs(center.y-30.+.11*(center.x-26.)),min(center.x-19.95,27.-center.x)));
   margin=max(margin,min(1.95-abs(center.x-29.),min(32.96-center.y,center.y-29.)));
  }
  float seed=hN(id+16.8);
  float wear=margin+.97*(hN(id+9.)-.5)+.78*(n2-.5)+.18*(g-.5);
  vec2 delta=abs(u-(quay?vec2(30.,29.75):vec2(-16.6,21.65)))-bounds;
  float border=-max(delta.x,delta.y);
  if(quay){
   border=max(border,min(1.23-abs(u.y-30.+.11*(u.x-26.)),min(u.x-20.72,27.-u.x)));
   border=max(border,min(2.1-abs(u.x-29.),min(33.-u.y,u.y-29.)));
  }
  float grit=nN(u*3.21)+.6*nN(u*6.37);
  float burial=smoothstep(-.87,1.04,border+(grit-.8)*1.38+.53*(g-.5));
  vec2 side=abs(fract(grid)-.5);
  float joint=max(side.x,side.y)+.26*max(0.,side.x+side.y-.74);
  float stoneMask=(1.-smoothstep(.439,.505,joint+.075*(g-.5)))*smoothstep(-.58,.36,wear);
  vec3 tile=mix(vec3(.34,.19,.135),vec3(.71,.47,.29),seed*.72+n*.28);
  tile*=.91+.11*g+.12*n2;
  if(joint>.365)tile*=fract(grid.y)<.16?1.17:.89;
  vec3 fill=mix(c,vec3(.21,.125,.107),.79*smoothstep(-.4,1.,wear));
  vec3 paved=mix(fill,tile,stoneMask);
  c=mix(c,paved,burial*(1.-smoothstep(.12,.34,a.b))*(1.-smoothstep(.07,.3,slope)));
 }
 if(slope<.1&&a.b<.22&&woods>.25&&lakeEdge<.98){
   float mixNeedles=nN(u*.82+17.);
   float firShade=(1.-smoothstep(0.,.62,mixNeedles))*(1.-smoothstep(.45,.97,a.r));
   c=mix(c,vec3(.019,.068,.056),woods*(1.-lakeEdge)*firShade*.57);
  }
  c*=.98+.13*face.x-.21*slope;
 }`,
 chao:`vec2 u=p-uCt;
 float wind=2.9*(n-.5)+1.24*(n2-.5);
 float sea=smoothstep(22.,31.,u.y+wind)*smoothstep(1.,15.,u.x);
 float woods=smoothstep(-27.,-21.,u.x+wind)*(1.-smoothstep(3.,9.,u.y+wind));
 float lakeEdge=smoothstep(10.,19.,u.x+wind)*(1.-smoothstep(-18.,-11.,u.y+wind));
 float delta=smoothstep(3.,10.,u.y+wind)*(1.-sea);
 float grade=floor((n*.51+n2*.36+g*.13)*7.)/6.;
 float veinIce=nN(vec2(u.x*.42+u.y*.27,u.y*1.24)+n*.53);
 float seam=abs(veinIce+.2*n-.53);
 vec3 snow=mix(vec3(.265,.482,.73),vec3(.868,.947,1.),smoothstep(.14,.78,grade+.14*veinIce));
 float drift=smoothstep(.31,.64,fN(u*vec2(.33,.17)+7.)+.18*wind);
 c=mix(mix(vec3(.075,.337,.532),vec3(.346,.744,.85),grade),snow,.28+.72*drift);
 if(seam<.036&&drift<.6)c*=seam<.013?.68:1.14;
 vec3 moss=mix(vec3(.023,.087,.094),vec3(.175,.345,.142),grade);
 if(n2>.62)moss=mix(moss,vec3(.258,.337,.122),.43);
 if(g>.929)moss*=vec3(1.52,1.17,.95);
 c=mix(c,moss,woods);
 c=mix(c,mix(vec3(.125,.35,.554),vec3(.7,.889,.951),grade)+.14*step(.925,g),lakeEdge);
 vec3 clay=mix(vec3(.097,.084,.069),vec3(.433,.281,.141),grade);
 if(nN(u*3.9)>.73)clay=mix(clay,vec3(.266,.269,.249),.74);
 c=mix(c,clay,delta);
 float wash=sin(u.y*6.+u.x*.86+2.5*n2);
 vec3 sand=mix(vec3(.294,.232,.157),vec3(.754,.562,.292),grade+.08*wash);
 c=mix(c,sand,sea);
 if(g>.988)c+=.1;`,
 trilha:`vec3 substrate=c;
 vec3 trail=mix(vec3(.255,.116,.053),vec3(.605,.363,.158),grade);
 trail=mix(snow*.74,trail,clamp(woods+delta+sea,0.,1.));
 trail=mix(trail,vec3(.431,.6,.678),lakeEdge);
 if(g>.951)trail*=.68;
 c=mix(substrate,trail,smoothstep(be,.94,a.r)*(.83+.16*n2));`,
 beira:'vec3 shore=mix(c*.67,mix(vec3(.12,.18,.21),vec3(.33,.514,.528),grade),lakeEdge); c=mix(c,shore,smoothstep(.04,.28,a.b+g*.025));',leito:['#28798b','#0b5677'],
 agua:['#91e8ed','#49c8db','#129cbc','#087d9d','#09577d','#ceffff','#ebffff','#77bed0'],
 vitoria:1,lentilha:0,taboa:.04,
 grama:cores(['#698785','#84a58d','#abb579','#e2c989']),
 capim(q,s,t,x,z){if(q>(z>26?.32:z<8&&x>-24?.29:.088))return null;return [.44+s*.37,.32+s*.28,7,this.grama[t],0];}
 };
 const sparks=[],nightSeeds=[];
 const glow=(x,y,z,kind,seed)=>{sparks.push(x,y,z);nightSeeds.push(kind,seed);};
 let village=true;
 let flag=null,dirtyStep=-1;
 const changed=[];
 LofiRiver.syncProps=(step,east=false)=>{
  if((east?-step:step)===dirtyStep)return;
  dirtyStep=east?-step:step;YetiModels.sync(step,east);LofiRiver.cargo?.(step,east);
  for(const {mesh,i,m,at,transform} of changed){
   const changedState=step===16&&east&&(at===15||at===16)?at===16:step>at;
   mesh.setMatrixAt(i,changedState?transform:m);mesh.instanceMatrix.needsUpdate=true;
  }
 };
 const batches={},group=new T.Group();G.add(group);group.position.x=X;group.name='Lofi';YetiModels.install(T,G);LofiRiver.raft?.install(T,G);LofiRiver.actors?.install(T,G);
 const stone=[0x564866,0x75657a,0x867384,0x51455b],snow=0xe5eaff,wood=0x8a492b,gold=0xe0a148,iron=0x39506a,red=0xbb392b;
 const geo={drift:LofiRiver.snowShelf(T,2),box:new T.BoxGeometry(),rock:new T.DodecahedronGeometry(1),bar:new T.CylinderGeometry(1,1,1,10),cap:new T.SphereGeometry(1,9,5),ring:new T.TorusGeometry(1,.125,7,24)};
 const place=(k,x,y,z,w,h,d,c,rz=0,rx=0,ry=0)=>{
  const m=new T.Object3D();m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz);m.updateMatrix();
  (batches[k] ||= []).push([m.matrix,c,flag]);
 };
 function flush(parent){
  for(const [k,items] of Object.entries(batches)){
   const mesh=new T.InstancedMesh(geo[k],new T.MeshLambertMaterial(),items.length);
   items.forEach(([m,c,at],i)=>{
    if(at!=null){
     let transform=m.clone().scale(new T.Vector3(0,0,0));
     if(at===14)transform=m.clone().setPosition(m.elements[12],m.elements[13]-.68,m.elements[14]);
     // The bars retract into the header after the safety latch opens.
     if(at===2||at===12)transform=m.clone();
     if(at===2||at===12){
      const pos=new T.Vector3(),rot=new T.Quaternion(),size=new T.Vector3();
      m.decompose(pos,rot,size);rot.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),.43));
      transform.compose(pos,rot,size);
     }
     changed.push({mesh,i,m,at,transform});
    }
    mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))});mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
  }
  for(const k in batches)delete batches[k];
 }
 const box=(...a)=>place('box',...a),bar=(...a)=>place('bar',...a),rock=(...a)=>place('rock',...a),cap=(...a)=>place('cap',...a);
 const rnd=Sim.rng(4274);
 function cliff(x,z,h,r=1){
  const y=level(x,z),a=rnd()*3;
  rock(x,y+h*.31,z,r,h*.79,r*.89,stone[Math.floor(rnd()*4)],0,0,a);
  rock(x-.12,y+h*.64,z,r*.86,h*.45,r*.87,stone[Math.floor(rnd()*4)],0,0,a+.4);
  if(Math.sin(x*2.63)>.64)return;
  place('drift',x-.11,y+h*.966,z,r*(.7+.14*Math.cos(x)),.18+h*.078,r*.77,snow,.07*Math.cos(z),0,a);
 }
 function hut(x,z,w,d,color){
  const y=level(x,z);
  box(x,y+1.36,z,w,2.72,d,wood);
  for(const s of [-1,1]){
   box(x+s*w*.26,y+3.23,z,w*.65,.27,d+.8,color,-s*.51);
   box(x+s*w*.26,y+3.41,z,w*.65,.12,d+.86,snow,-s*.51);
   box(x+s*w*.44,y+1.37,z+d*.5,.23,2.8,.22,0x593a32);
   glow(X+x+s*w*.29,y+1.52,z+d*.5+.18,1,x+s);
   K.luzf([X+x+s*w*.29,y+1.52,z+d*.5+.44,4.8,'#ffad52']);
   box(x+s*w*.29,y+1.52,z+d*.5+.04,.82,.92,.12,0xffb53f);
   box(x+s*w*.29,y+1.52,z+d*.5+.12,.08,1,.06,wood);
  }
  box(x,y+1,z+d*.5+.1,1.02,2,.2,0x453435);
  for(let j=0;j<5;j++)box(x+(j-2)*.177,y+.93,z+d*.5+.21,.16,1.84,.05,0x76422a);
  for(const h of [.43,1.48])box(x,y+h,z+d*.5+.26,.91,.09,.055,iron);
  cap(x+.28,y+.94,z+d*.5+.32,.076,.076,.07,gold);
  for(const s of [-1,1]){
   box(x+s*w*.29,y+1.52,z+d*.5+.13,.92,.072,.08,wood);
   box(x+s*w*.29,y+1.01,z+d*.5+.14,1.09,.13,.28,iron);
   box(x+s*w*.26,y+3.22,z+d*.5+.45,w*.65,.19,.13,0x653729,-s*.51);
  }
  box(x,y+2.58,z+d*.5+.17,w,.17,.21,0x653729);
  place('ring',x,y+2.97,z+d*.5+.16,.27,.27,.3,gold);
  for(let i=0;i<3;i++)box(x,y+.055+i*.088,z+d*.5+.68-i*.18,1.4,.11,.32,wood);
  bar(x+w*.34,y+3.6,z-.38,.29,1.8,.29,iron);
 }
 function lamp(x,z,y=level(x,z)){
  const wx=x+(village?0:X);
  K.luzf([wx,y+1.98,z,10,'#ffb158']);glow(wx,y+1.98,z+.21,0,x);
  bar(x,y+.95,z,.083,1.9,.083,wood);bar(x,y+1.98,z,.22,.5,.22,0xffae34);bar(x,y+2.27,z,.29,.12,.29,iron);cap(x,y+2.37,z,.28,.12,.28,snow);
 }
 // Story props stay off the walkable centreline.
 const warm=0xf9d995,blue=0x217e98,rope=0xcca467;
 function cord(x,y,z,x2,y2,z2,r,color){
  const dx=x2-x,dy=y2-y,dz=z2-z;
  const v=new T.Vector3(dx,dy,dz),o=new T.Object3D();
  o.position.set(x+dx/2,y+dy/2,z+dz/2);o.scale.set(r,v.length(),r);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());o.updateMatrix();
  (batches.bar||=[]).push([o.matrix,color,flag]);
 }
 function net(x,y,z,len){
  for(const side of [-1,1])for(let i=0;i<=8;i++){
   const a=i/8,b=Math.min(1,a+.25);
   cord(x+len*a,y+.16,z+side*.37,x+len*b,y+.15,z+side*(.37-2.96*(b-a)),.024,0x305562);
  }
  for(const s of [-1,1])cord(x,y+.16,z+s*.37,x+len,y+.16,z+s*.37,.044,rope);
  for(let i=0;i<=4;i++)cap(x+len*i/4,y+.18,z-.37,.12,.11,.12,i%2?warm:red);
 }
 function coil(x,y,z){
  for(let i=0;i<3;i++)place('ring',x,y+.06+i*.074,z,.35-i*.021,.35-i*.021,.35,rope,0,Math.PI/2);
 }
 function drum(x,y,z){
  bar(x,y+.46,z,.395,.92,.395,wood);
  for(const h of [.13,.72,.91])bar(x,y+h,z,.403,.062,.403,iron);
  bar(x,y+.947,z,.33,.024,.33,rope);
 }
 function bottle(x,y,z,i){
  const c=[blue,0x47ab9b,0x9cd1e3][i%3];
  cord(x,y,z,x+.31,y+.01,z+.15,.093,c);
  cord(x+.24,y,z+.12,x+.41,y+.01,z+.2,.049,red);
  cord(x+.08,y,z+.04,x+.18,y,z+.09,.098,warm);
 }
 flag=4;place('ring',.35,yetiGround(0,46)+.24,45.94,.28,.31,.32,0xff732b,.48);flag=null;
 // Village landing, float line and rolled net.
 net(-36.9,.04,58.9,1.92);coil(-32.3,.03,56.84);
 function sign(parent,x,y,z,name){
  // Place the sign at the shoulder, never across the walking surface.
  const inValley=parent===group;
  const dx=inValley?(x===35?-1.85:x===-21?1.7:1.87):(x<0?-1.7:1.79);
  if(!inValley&&Math.abs(x)>60){z-=3.45;x-=Math.sign(x)*3.5}
  else if(!inValley){x+=3.45;z+=2.2}
  else x+=dx;
  y=inValley?level(x,z):yetiGround(x,z);
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#173948';ctx.fillRect(0,0,512,96);
  ctx.strokeStyle='#c69b61';ctx.lineWidth=6;ctx.strokeRect(5,5,502,86);
  ctx.font='bold 54px Georgia';ctx.textAlign='center';ctx.fillStyle='#ffedbc';ctx.fillText(name,256,66,465);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const board=new T.Mesh(new T.PlaneGeometry(2.86,.57),new T.MeshBasicMaterial({map:texture}));
  board.position.set(x,y+1.83,z+.17);board.rotation.x=-.64;parent.add(board);
  bar(x,y+.94,z,.145,2.04,.145,wood);
  bar(x,y+1.34,z,.18,.105,.18,gold);
  box(x,y+2.03,z,2.97,.11,.37,wood);
  box(x,y+2.115,z,2.99,.08,.39,snow);
 }
 for(const g of Mundo.FOLHAS.base.passagens.filter(g=>g.river))sign(G,g.x,yetiGround(g.x,g.z+.52),g.z+.52,g.nome);

 // Follow the measured paths around the spring. Keep the usable centre clear.
 const court=globalThis.yetiCourt;
 if(court&&new URLSearchParams(location.search).get('court')!=='old'){
  const dist=(x,z,[a,b,c,d])=>{
   const u=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));
   return Math.hypot(x-a-u*(c-a),z-b-u*(d-b));
  };
  LofiRiver.courtFloor(T,G,box,(tile,rng,shades)=>{
  for(const [start,end,base] of court.stairs.map(f=>[f.z-2.7,f.z,f.y])){
   const rows=Math.round((end-start)/.91),depth=(end-start)/rows;
   for(let j=0;j<rows;j++){
    let z=start+(j+.5)*depth,left=-11+rng(j,start)*1.2;
    for(let i=0;left<10;i++){
     const t=rng(i+7,j+start),w=.94+t*.98,x=left+w*.5;
     left+=w;
     const a=Math.abs(x),edge=rng(j,i);
     if(a>2.4+edge*.55)continue;
     const distToPath=Math.min(...court.segments.map(seg=>dist(x,z,seg)));
     const tint=shades[Math.floor(rng(j+2,i+7)*(distToPath<1.5?6:7))];
     tile(x,z,base,w,depth,tint,i+rows*j);
    }
   }
  }
  });
  for(const [x,z,y] of court.lights){
   const base=yetiGround(x,z);
   glow(x,base+y,z+.22,0,x);
   K.luzf([x,base+y,z,6,'#ffbf65']);
   if(globalThis.YetiModels)continue;
   for(const s of [-1,1])bar(x,base+y+s*.2,z,.19,.07,.19,iron);
  }
  for(const [x,z] of court.stalls){if(globalThis.YetiModels)continue;
   const base=yetiGround(x,z),teal=x>0;
   for(let i=-5;i<=5;i++){
    const dx=i*.38;
    box(x+dx,base+.061,z+1.62,.362,.12,1.06+.09*Math.cos(i),i%2?0xa36338:0xb67548);
    box(x+dx,base+2.46,z+1.34,.381,.39,.48,i%2?0xffedc8:teal?0x1b8892:0xc76230,-.01,.19);
    cap(x+dx,base+2.27,z+1.54,.19,.11,.07,i%2?0xffedc8:teal?0x1b8892:0xc76230);
   }
   for(const s of [-1,1]){
    const px=x+s*1.67;
    box(px,base+.53,z+1.55,.63,.74,.6,wood);
    for(const dy of [.25,.77])box(px,base+dy,z+1.55,.68,.085,.65,iron);
    cap(px,base+.91,z+1.55,.39,.12,.37,snow);
   }
  }
 }
 if(!globalThis.YetiModels)LofiRiver.market?.build(T,G,place,yetiGround);
 flush(G);
 village=false;
 FIM.river=()=>{
  for(const g of f.passagens)sign(group,g.x,level(g.x,g.z+.52),g.z+.52,g.nome);
  for(let i=0;i<74;i++){
   let x=-46+i*1.24;
   cliff(x,-44-rnd()*2,2.1+rnd()*4,1.4);
  }
  // Build each outcrop from offset, tapering sections. Snow follows the crown.
  const random=Sim.rng(710),verts=[],colors=[];
  function face(a,b,c,tint,shade){
   verts.push(...a,...b,...c);
   const rgb=new T.Color(tint).multiplyScalar(shade).toArray();
   colors.push(...rgb,...rgb,...rgb);
  }
  // Adjacent facets share each chipped edge. Keep snow and small gravel smooth.
  const chips=Sim.rng(1219);
  function crag(x,y,z,w,h,d,ice=false,lean=0){
   const mids=new Map(),crown=new Set();
   function midpoint(a,b){
    if(mids.get(a)?.has(b))return mids.get(a).get(b);
    const m=a.map((v,i)=>(v+b[i])*.5);
    const k=(m[1]-y)/h,dx=m[0]-x-w*lean*k,dz=m[2]-z+d*.27*k;
    const size=Math.min(.095,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])*.074,w*.092,d*.092);
    const offset=crown.has(a)&&crown.has(b)?0:(chips()*2-1)*size/Math.max(.1,Math.hypot(dx,dz));
    m[0]+=dx*offset;m[2]+=dz*offset;
    for(const [i,j] of [[a,b],[b,a]]){
     if(!mids.has(i))mids.set(i,new Map());
     mids.get(i).set(j,m);
    }
    return m;
   }
   function slab(a,b,c,t,light){
    if(t===snow||h<.85)return face(a,b,c,t,light);
    const ab=midpoint(a,b),bc=midpoint(b,c),ca=midpoint(c,a);
    const varied=()=>light*(.925+.15*chips());
    face(a,ab,ca,t,varied());face(ab,b,bc,t,varied());
    face(ca,bc,c,t,varied());face(ab,bc,ca,t,varied());
   }
   const n=6+Math.floor(random()*4),angle=random()*3,tilt=random()*.24-.12;
   const color=[0x485469,0x566680,0x6d7584,0x4e556c,0x7c808b,0x53627a][Math.floor(random()*6)];
   const rim=Array.from({length:n},(_,i)=>{
    const a=angle+(i+random()*.34)*6.283/n;
    return [Math.cos(a)*(.83+random()*.34),Math.sin(a)*(.87+random()*.27)];
   });
   const shoulder=.43+random()*.37, top=.32+random()*.46;
   const wind=Math.sin(x*13.24+z*7.93);
   ice=ice&&wind<.84;
   let prev;
   for(const [k,r] of [[-.22,1],[.22,.96+random()*.29],[shoulder,.75+random()*.33],[.93,top+.14],[1,top],...(ice?[[1.012,top+.025],[1.032,top*.81]]:[])]){
    const row=rim.map(([u,v])=>{
     const drift=k>1?Math.sin(4*u+2*v+angle):0;
     const radius=r*(1+.115*drift);
     const lift=k>1?(k<1.02?-.085+.09*drift:.025+.038*drift):0;
     return [x+w*(u*radius+lean*k),y+h*(k+tilt*u+(k<.9?(random()-.5)*.12:0))+lift,z+d*(v*radius-.27*k)];
    });
    if(ice&&k===1)for(const v of row)crown.add(v);
    if(prev)for(let i=0;i<n;i++){
     const j=(i+1)%n,t=k>1?snow:color,s=k>1?1:k<.4?.56:k>.9?1.14:.9;
     slab(prev[i],row[i],row[j],t,s);slab(prev[i],row[j],prev[j],t,s*(.88+random()*.17));
    }
    prev=row;
   }
   for(let i=1;i<n-1;i++)slab(prev[0],prev[i+1],prev[i],ice?snow:color,1.16);
  }
  // Each landing and its tread caps share the same profile as the player's feet.
  const grain=Sim.rng(9921);
  const palettes={ice:[0x8196aa,0x899fb2,0x91a5b5],pine:[0x9f643e,0xab704b,0xb0764c],
    port:[0xa28a76,0xa99784,0xb29c83]};
  for(const p of paths){
   const colors=palettes[p.style],plank=p.style==='pine',frost=p.style==='ice';
   const pt=(t,v=0)=>p.horiz?[t,p.c+v]:[p.c+v,t];
   const block=(t,v,y,len,w,h,c)=>{
    const [x,z]=pt(t,v);
    box(x,y,z,p.horiz?len:w,h,p.horiz?w:len,c);
   };
   let seq=0;
   for(const {a,b,y,end,count} of p.spans){
    if(end===y&&(a===p.start||b===p.stop))continue;
    const n=end===y?Math.ceil((b-a)/(plank?.41:.78)):count,len=(b-a)/n;
    for(let i=0;i<n;i++,seq++){
     const t=a+(i+.5)*len,H=Math.max(y+(end-y)*i/n,y+(end-y)*(i+1)/n);
     const pieces=plank?1:seq%2?3:2;
     const edge=(a===p.start&&i===0)?-1:(b===p.stop&&i===n-1)?1:0;
     let v=-p.w;
     for(let j=0;j<pieces;j++){
      const next=j===pieces-1?p.w:v+(p.w-v)/(pieces-j)*(.82+.32*grain());
      const tint=colors[Math.floor(grain()*3)];
      const joint=edge&&paths.some(q=>q!==p&&q.c===p.c&&p.horiz===q.horiz&&(edge<0?q.stop===a:q.start===b));
      const trim=edge&&!plank?len*(.03+grain()*.23)*(joint?0:1):0;
      if(trim)block(t+edge*(len-trim)/2,(v+next)/2,H-.285,trim+.025,next-v,.54,frost?snow:0xc8b094);
      block(t-edge*trim/2,(v+next)/2,H-.254,len-.012-trim,next-v-.012,.55,tint);
      if(edge&&!plank&&grain()<.8){
       const [tx,tz]=pt(t+edge*(len*.5+.13+grain()*.12),(v+next)*.5);
       const h=level(tx,tz);
       if(Math.abs(h-H)<.12&&!joint)box(tx,h+.012,tz,.27+grain()*.2,.054,.21+grain()*.12,tint,0,0,grain()*.55-.27);
      }
      block(t+len*.45,(v+next)/2,H-.004,.066,next-v-.022,.05,plank?0xcd9360:frost?0xc7ddea:0xd7bfa4);
      block(t+len*.486,(v+next)/2,H-.077,.034,next-v-.02,.088,plank?0x603d31:frost?0x556a80:0x756860);
      v=next;
     }
     for(const side of [-1,1]){
      const u=side*(p.w+.08),[x,z]=pt(t,u);
      if(i===0&&end!==y&&side===(p.horiz?-1:1)&&!frost){

       if((p.style==='pine'&&seq<7)||p.style==='port'&&seq<6){
        block(t,u,H+1.15,.14,.14,1.12,wood);
        bar(x,H+1.84,z,.16,.37,.16,0xffc256);
        bar(x,H+2.07,z,.24,.1,.24,iron);
        K.luzf([x+X,H+1.84,z,5,'#ffb358']);glow(x+X,H+1.84,z+.13,0,x);
       }
      }
      if(end!==y){
       block(t,u,H-.19,len+.008,.21,.61,plank?wood:iron);
       if(frost)block(t,u,H+.115,len,.245,.06,snow);
      }
      if(end!==y&&(i===0||i===n-1)){
       block(t,u,H+.26,.22,.22,1.12,plank?wood:iron);
       block(t,u,H+.71,.25,.25,.13,gold);
       block(t,u,H+.84,.25,.25,.14,frost?snow:wood);
       if(i===0){
        const [xx,zz]=pt(b-len/2,u),last=Math.max(end,end-(end-y)/n);
        cord(x,H+.66,z,xx,last+.66,zz,.058,plank?rope:wood);
       }
      }
      if(grain()<.17 && !(frost&&side===1)){
       const [rx,rz]=pt(t,side*(p.w+.68+grain()*.43));
       if(trails.some(([w,,...line])=>reach(rx,rz,line)<w+.53))continue;
       const base=level(rx,rz);
       const w=.23+grain()*.44,h=.16+grain()*.48;
       rock(rx,base-.09,rz,w,h,.31+grain()*.33,stone[seq%4],grain()*.4,0,t);
       if(frost&&h>.32)place('drift',rx,base+h*.60,rz,w*.73,.087,.26,snow,.08,0,t);
      }
     }
    }
   }
  }
  const bank=shelfBuilder(T,group,398,true);
  const shelves=[[-13,[[-50,-33.66],[-30.34,-8.36],[-3.95,4.47],[7.53,50]]],
    [-26,[[-50,-33.67],[-30.33,-18.4]]]];
  for(const [row,cuts] of shelves)for(const [a,b] of cuts){
   bank.run(a,b,x=>{
    const z=row+LofiRiver.rim(x);
    return [z,level(x,z+1.97)-.08,level(x,z-1.97)];
   },1.34);
   for(let x=a+.54;x<b-.6;x+=.52+random()*2.92){
    const z=row+LofiRiver.rim(x)+1.1,w=.3+random()*.68;
    crag(x,level(x,z+1)-.1,z,w,w*(.5+random()*1.57),w*.77,random()<.36,.15);
   }
  }
  bank.run(-50,-9.58,x=>[24.93,level(x,27),level(x,23.3)],1.27);
  bank.finish();
  for(const [x,z,w,h,d,l] of [
   [4.6,25.6,2,6.8,2.1,-.28],[5.45,26.25,1.25,4.6,1.4,.36],[3.9,27.1,1.56,3.3,1.38,-.34],
   [6.1,27.3,1.42,1.7,1.22,-.28],[12.76,25.6,1.83,7.2,1.46,.46],[14,26,1.84,4.9,1.82,.31],
   [12.35,27,1.4,3.28,1.48,.22],[13.65,28,1.17,1.23,.86,.44],[11.8,27.9,.72,.86,.74,-.28],
   [8.14,25.7,1.12,6.45,1.29,-.35],[8.43,26.55,1.07,3.6,1.31,.21],[10.99,26.72,.83,2.3,1.19,.12],
   [-6.72,-12.5,.64,4.66,.84,-.32],[-5.25,-11.68,.81,1.71,.96,.32]
  ])crag(x,x<0?6.28:-.32,z,w,h,d,h>4.8,l);
  for(const [x,z,w,h] of [[-8.5,24.2,1.23,3.4],[-7.4,24,1.16,2.65],[-6.8,25.15,1.03,2.5],[-6.32,26.3,.97,1.65]]){
   crag(x,level(x,z+1.22)-.3,z,w,h,1.31,h>2.6,.34);
  }
  // Talus fans break the silhouette where the gorge opens into the pool.
  crag(13.6,-.55,28.39,1.31,2.22,1.15,false,.66);
  crag(14.83,-.54,27.87,.86,1.26,.86,false,.48);
  crag(12.54,-.56,28.83,.88,1.05,.66,false,.31);
  crag(8.42,-.54,27.72,.73,1.65,.75,false,-.51);
  for(let i=0;i<22;i++){
   const x=12.29+random()*3.62,z=28.41+random()*1.17;
   const r=.11+random()*.27;
   crag(x,-.39,z,r*1.48,r*1.53,r,false,random()-.5);
  }
  // The sorting station stands on a snow shelf above the bypass.
  // Continue the outcrop to the western map boundary.
  for(let x=-49;x<-10.5;x+=1.25+random()*2.5){
    const w=.63+random()*.91;
    crag(x,level(x,27)-.12,26.09,w,w*(.7+random()*1.43),w*.83,false,.35);
  }
  for(let i=0;i<5;i++){
   const x=-9.62+i*.92;
   crag(x,-.22,25.63,.93,6.2-i*1.09,1.26,i<2,.27);
  }
  for(let i=0;i<38;i++){
   const x=19.8+random()*6.5,z=32.34+random()*.92;
   const r=.06+random()*.18;
   crag(x,-.04,z,r*1.3,r*.87,r,false,.27);
  }
  for(const [x,z,r] of [[20.54,32.51,.46],[21.17,32.65,.28],[24.1,32.75,.39],[25,32.72,.21],[20.28,33.11,.41]]){
   crag(x,-.3,z,r*1.7,r*1.82,r*1.2,false,.15);
  }
  const {water,rim}=LofiRiver;
  // Keep the same ground profile at the exposed ends of the snow shelves.
  const bankRandom=Sim.rng(3925);
  // Along the salt marsh the bank breaks into gravel rather than an upright wall.
  for(let i=0;i<184;i++){
   const z=28+bankRandom()*26,x=-9+bankRandom()*55;
   const wet=water(x,z);
   if(wet<.022||wet>.47||x>26&&x<38&&z<41)continue;
   const r=.09+bankRandom()**2*.43;
   crag(x,level(x,z)-.39,z,r*1.52,r*.96+.13,r,false,.24);
  }
  // Snow collecting on the shoulders of the eastern and western slopes.
  for(const side of [-1,1])for(let i=0;i<43;i++){
   const z=-38+i*1.73,x=side*(40.4+bankRandom()*2.5);
   if(water(x,z)>.02||water(x-side*1.6,z)>.09||Math.abs(x+41)<3&&z<-31)continue;
   const h=.64+bankRandom()*1.42;
   crag(x,level(x,z)-.58,z,1.08+bankRandom()*.9,h,1.2,z<20,side*.36);
  }
  // Wrap the angled end face, where the snow shelf turns toward the channel.
  for(const [x,z,w,h] of [[-9.55,23.94,1.05,6.71],[-8.42,23.51,1.19,6.5],[-7.36,22.91,.97,6.22],[-6.31,22.08,.95,5.6],[-5.34,21.2,.74,4.62]]){
   crag(x,-.22,z,w,h+.23,1.23,true,-.28);
   crag(x+.38,-.1,z+1.19,w*.88,h*.67,.98,false,-.13);
  }

  for(let i=0;i<54;i++){
   const z=-41+bankRandom()*13,x=-36-Math.sin(z*.7)+(bankRandom()-.5)*2.77;
   if(Math.abs(x+36)<.54&&Math.abs(z+33.7)<.65)continue;
   const r=.045+bankRandom()**2*.19;
   crag(x,level(x,z)-.04,z,r*1.5,r*.76+.03,r,false,.21);
  }
  // Exposed corners left by the curved slope beyond the flat pier.
  for(const [x,z,w,h] of [[-9,24.56,1.32,6.77],[-7.65,24.03,1.21,6.56],[-6.58,23.4,1.27,6.42],[-5.37,22.25,1.08,5.96],[-4.59,20.96,.9,5.74],[-4.67,19.67,1.1,6.18]]){
   crag(x,-.32,z,w,h+.36,1.53,true,-.03);
  }
  for(let i=0;i<7;i++){
   const x=-51+i*.91;
   crag(x,-.35,25.86,1.05,7.71+.75*bankRandom(),1.49,true,.14);
  }
  const cliffGeo=new T.BufferGeometry();
  cliffGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  cliffGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));cliffGeo.computeVertexNormals();
  const banks=new T.Mesh(cliffGeo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  banks.receiveShadow=banks.castShadow=true;group.add(banks);
  // Glacial grotto.
  const y=level(-41,-39);
  cap(-41,y+1.55,-38.68,3.22,2.95,1.21,0x153953);
  for(let i=0;i<=12;i++){
   const a=i*Math.PI/12,x=-41+3.42*Math.cos(a),v=y+3.86*Math.sin(a);
   rock(x,v,-38.1,1.08,1.2,1.25,i%2?0x5897b8:0x84bcd4,0,0,i);
   if(i>1&&i<11){place('drift',x,v+.94,-38,.97,.28,.94,snow,.06,0,i);bar(x,v-1,-37.48,.09,.53+rnd(),.09,0x98e6ff);}
  }
  YetiModels.site('Noticeboard',X-34.9,-34.5,2.12,.88,0,1.95);
  YetiModels.site('Wrench',X-30.2,-21.6,.9,.64,0,.63).userData.step=2;
  LofiRiver.opening?.install(T,group);
  // Thin ice floes at the perimeter, clear water through the middle.
  for(let i=0;i<34;i++){
   const a=i*2.4,r=6+rnd()*5.4,x=30+Math.cos(a)*r*1.12,z=-32+Math.sin(a)*r;
   if(LofiRiver.water(x,z)<.94||z>-23.6||Math.hypot(x-27,z+23)<2.3||Math.hypot(x-29,z+27)<2.4)continue;
   rock(x,level(x,z)-.27,z,.62+rnd()*.96,.16,.51+rnd()*.6,i%3?0xcdeeff:0x86cde7,0,0,a);
  }

  // The trail of the missing mechanic. A broken runner track leads down to the safety cage.
  const asset=(n,x,z,w,d,angle=0,h=5,off=0)=>YetiModels.site(n,X+x,z,w,d,angle,h,off);
  const trailPrints=(line,stride,mark)=>{
   let index=0
   for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],[u,v]=line[j],d=Math.hypot(u-x,v-z),a=Math.atan2(u-x,v-z)
    for(let l=.12;l<d;l+=stride){
     const px=x+(u-x)*l/d,pz=z+(v-z)*l/d
     if(!LofiRiver.onSteps(px,pz)&&water(px,pz)<.05)mark(px,pz,a,index++)
    }
   }
  }
  trailPrints([[-36.18,-33.6],[-34.85,-32.2],[-32,-31.3],[-32,-21.6],[-29,-21.75]],.32,(x,z,a,i)=>{
   for(const d of [-1,1]){
    const u=x+.51*d*Math.cos(a),v=z-.51*d*Math.sin(a)
    box(u,level(u,v)+.011,v,.136,.019,.2,0x7396ae,0,0,a)
   }
  })
  for(const [x,z,h,w] of [[-44,-34,3.9,1.6],[-43,-31,3,1.43],[-38.8,-28,3.1,1.56],[-37.1,-27.8,2.35,1.32],[-35.2,-27.3,1.4,.81],[-29,-27.7,2.2,1.06],[-27,-28,3.6,1.65],[-25.6,-28.3,3.2,1.21],[-24.3,-27.5,1.9,1.12],[-40.3,-20,2,1.05]]){
   const base=level(x,z)
   for(let j=0;j<4;j++){
    const s=1-j*.17
    place('rock',x+j*.31,base+h*s*.36-.21,z+j*.25,w*s*.81,h*s*.75,w*.75*s,[0x4d93bd,0x65b5d3,0x8ad1e1,0xb3e3ef][j],.24-j*.15,.06,x)
    place('drift',x+j*.31-.13,base+h*s*1.01-.23,z+j*.25,w*s*.54,.18,w*.43*s,snow,.11,0,x)
   }
  }
  // Orange twine anchors the trap. A paired hoof trail continues east across the thaw.
  trailPrints([[8.55,-17.7],[11.8,-17.38],[14.5,-18.44],[17.4,-18.9],[20.5,-19.6],[23.35,-20.41]],.59,(x,z,a,i)=>{
   const lane=i%2?.156:-.156
   for(const d of [-1,1]){
    const u=x+(lane+d*.058)*Math.cos(a),v=z-(lane+d*.058)*Math.sin(a)
    cap(u,level(u,v)+.023,v,.049,.022,.115,0x57483e,0,0,a+.21*d)
   }
  })
  flag=6
  for(let i=0;i<9;i++)cord(11.89+i*.145,level(12,-17.3)+.35-.16*Math.sin(i*.349),-17.28,12.035+i*.145,level(12,-17.3)+.35-.16*Math.sin((i+1)*.349),-17.28,.027,0xff6721)
  flag=null
  asset('Stump',13.23,-17.27,.96,.91,1)
  for(const [x,z] of [[-1.73,-11.24],[1.68,-4.27]])asset('Woodpile',x,z,1.85,1.29,.21)
  // Ferry floats are stamped with the same double band as the mooring posts at both docks.
  for(const [x,z] of [[24.8,-20.38],[-18.05,7.16],[-20.82,6.68],[31.16,34.09],[33.8,35.63]]){
   const y=level(x,z)
   bar(x,y+.39,z,.115,1.14,.115,0x66432d)
   for(const dy of [.63,.81])bar(x,y+dy,z,.126,.083,.126,0xffecd2)
   bar(x,y+.94,z,.137,.083,.137,0xe75b27)
  }
  flag=8
  cord(24.8,level(24.8,-20.38)+.65,-20.38,25,level(25,-22)-.22,-22,.043,rope)
  flag=null
  for(const [x,z] of [[23.6,-29.25],[36.77,-34.16]]){
   asset('Rocks',x,z,2.36,1.67,.7)
   asset('Ice',x-.41,z-.23,1.62,1.71,.26)
  }
  // A working discharge chute with a descending gate, directly under the mill controls.
  const lipY=level(-17.8,21.25)
  for(const side of [-1,1]){
   const x=-17.8+side*.77
   box(x,lipY+.69,20.87,.14,1.45,.26,iron)
   box(x,lipY+1.43,20.87,.23,.155,.33,gold)
  }
  box(-17.8,lipY+1.36,20.87,1.66,.12,.19,iron)
  flag=14
  for(let j=0;j<4;j++)box(-17.8,lipY+.8+j*.175,20.88,1.4,.165,.134,j%2?0x427586:0x345469)
  flag=null
  // Dry cargo staging on the quay. Only dispatch after the captain agrees.
  const outgoing=[]
  for(const [x,z,w] of [[23.8,27.78,2.28],[25.3,26.5,2.04],[23.45,26.22,1.46]]){
   outgoing.push(asset('Woodpile',x,z,w,1.59,.03))
  }
  const lines=[]
  for(const [x,z,u,v] of [[31.16,34.09,32.46,39.86],[33.8,35.63,35.04,39.9]]){
   const curve=new T.CatmullRomCurve3([new T.Vector3(x,.52,z),new T.Vector3((x+u)*.5,.18,(z+v)*.5),new T.Vector3(u,.54,v)])
   const hawser=new T.Mesh(new T.TubeGeometry(curve,11,.047,6,false),new T.MeshLambertMaterial({color:0xf1c47b}))
   group.add(hawser);lines.push(hawser)
  }
  const arrivals=[['Woodpile',-5.8,44.25,1.87],['Crate',5.73,44.13,1.26],['Wrench',5.71,45.11,.89],['Coil',-5.5,45.37,.78]].map(([n,x,z,w])=>YetiModels.site(n,x,z,w,w,.24))
  LofiRiver.cargo=(step,east=false)=>{
    lines[0].visible=step===17||step===16&&!east
    lines[1].visible=step===17||step===16&&east
    for(const m of outgoing)m.userData.hidden=step>=18
    for(const m of arrivals)m.userData.hidden=step<18
  }
  LofiRiver.cargo(LofiRiver.story?.step||0)
  flush(group)
  // Double timber race, cross buckets and an iron transfer axle to the sorting shed.
  const wheel=new T.Group();group.add(wheel);wheel.position.set(-16.92,level(-16.92,17.53)+1.29,17.53)
  for(const d of [-1,1]){
   place('ring',0,0,d*.34,1.32,1.32,.64,0x633627)
   place('ring',0,0,d*.39,1.15,1.15,.29,0xb0713c)
   place('ring',0,0,d*.42,.36,.36,.57,iron)
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6,x=Math.sin(a),y=Math.cos(a)
    box(x*.74,y*.74,d*.32,.126,1.18,.108,0x92502e,-a)
    cap(x*1.3,y*1.3,d*.43,.061,.061,.037,gold)
    if(d>0)box(x*1.39,y*1.39,0,.385,.11,.96,j%2?0x935939:0xa26c39,-a+.15)
   }
  }
  cord(0,0,-.64,0,0,.58,.224,iron)
  cap(0,0,.59,.157,.157,.068,gold)
  flush(wheel)
  for(const z of [16.9,18.16]){
   for(const d of [-1,1])cord(-16.92+d*.78,level(-16.92,18)-.09,z,-16.92,wheel.position.y,z,.105,0x542f27)
  }
  const load=asset('Plastic-Bale',-14.5,16.44,.64,.64,0,.55,.77)
  let lastClock=0
  LofiRiver.millMotion=(time,step)=>{
    const dt=Math.max(0,Math.min(.12,time-lastClock));lastClock=time
    if(step>=13){
     wheel.rotation.z+=dt*(step===13?-.95:.62)
     load.position.x=X-14.27-(step===13?1-(time*.56%1):time*.56%1)*1.74
    }
    load.userData.hidden=step!==13&&step!==14
  }
  for(let i=0;i<9;i++)cord(-16.31+i*.248,drop+.51,16.1,-16.31+i*.248,drop+.51,16.84,.102,i%2?iron:0x6b8594)
  for(const z of [16.06,16.87])box(-15.32,drop+.55,z,2.27,.26,.094,0xb46929)
  for(const x of [-16.25,-14.49])box(x,drop+.16,16.46,.22,.8,.58,iron)
  for(const s of [-1,1])box(-13+s*2,level(-13,17)+2,17,.24,4,.26,iron);
  box(-13,level(-13,17)+4,17,4.6,.28,.32,gold);
  // The snowplough cage and rescue post.
  const intake=level(-29,-22);
  box(-28.68,intake+.85,-22.99,2.24,1.93,.14,iron);
  for(const d of [-1,1]){
   box(-28.68+d*1.04,intake+.91,-22.43,.13,1.92,1.06,iron)
   box(-28.68+d*1.04,intake+.94,-21.9,.18,1.88,.15,0x427382)
  }
  flag=3;
  for(let i=0;i<6;i++)box(-29.48+i*.32,intake+.88,-21.89,.052,1.74,.068,0x192e45);
  flag=null;
  box(-28.68,intake+1.86,-22.71,2.43,.14,.67,snow);
  for(const x of [-29.64,-27.72])bar(x,intake+1.96,-22.74,.115,.18,.115,gold);
  YetiModels.site('Lantern',X-36.02,-33.7,.68,.68,0,.91).userData.step=0;
  // Broken orange ties from the timber bridge to the lake.
  for(const [x,z] of [[-1,-8.65],[2,-10],[8.35,-15],[12,-17.72],[18,-17.6]]){
   const y=level(x,z);
   bar(x,y+.39,z,.09,.92,.09,wood);
   bar(x,y+.68,z,.115,.17,.115,red);
   flag=x===2?5:x===12?6:null;cord(x,y+.72,z,x+.46,y+.52,z+.08,.052,0xff7944);
   flag=null;cap(x,y+.87,z,.14,.07,.14,snow);
  }
  flag=7;

  flag=null;
  flag=8;
  for(let i=0;i<7;i++){
   const x=25+i*1.37,z=-22+.85*Math.sin(i*.83),y=level(x,z)-.25;
   cap(x,y,z,.24,.3,.24,red);for(const dy of [-.055,.059])bar(x,y+dy,z,.246,.052,.246,warm);
   if(i)cord(x-1.37,y,z-.85*Math.sin(i*.83)+.85*Math.sin((i-1)*.83),x,y,z,.038,rope);
   bottle(x-.54,y+.03,z-1.48,i);
  }
  flag=null;
  flag=9;net(-20.54,drop+.12,7.63,1.76);flag=null;
  for(const [n,x,z] of [[10,-14.97,10.6],[11,-11.02,13.1]]){
   flag=n;
   for(let b=0;b<6;b++)bottle(x+.23*Math.sin(b*2.47),drop-.13+.045*(b%2),z+(b-2.5)*.19,b);
  }
  flag=null;
  // Winch and belt at the sorting wharf.
  const mill=level(-18,21);
  for(let i=0;i<3;i++){const x=-20.5+i*.78;box(x,mill+.33,21.36,.78,.66,.8,[iron,blue,red][i]);box(x,mill+.675,21.36,.61,.04,.6,0x243746);bottle(x-.2,mill+.75,21.3,i);}
  for(let i=0;i<9;i++)cord(-14.14,drop+.48,15.6+i*.26,-13.03,drop+.48,15.6+i*.26,.116,i%2?iron:0x778c94);
  for(const x of [-14.2,-13])box(x,drop+.52,16.65,.09,.26,2.55,gold);
  flag=13;
  for(let i=0;i<3;i++)bottle(-14+i*.22,drop+.71,16+i*.6,i);
  flag=null;
  cord(-14.7,drop+3.59,17,-13.8,drop+3.59,17,.315,wood);
  cord(-14.2,drop+3.6,17,-14.2,drop+1.52,17,.043,rope);
  place('ring',-14.2,drop+1.38,17,.17,.19,.19,iron);
  // Striped markers keep the middle of the bypass clear.
  for(const [x,z] of [[-9,14.35],[-4.72,15.83],[-.31,19.45],[-2.56,23.7],[-4.99,30.54],[-2.1,36.33],[4.2,37.5],[10.4,42.34],[16.5,42.76],[21,39.15],[24.55,39.64]]){
   if(LofiRiver.water(x,z)<.36)continue;
   const y=level(x,z)-.28;
   cap(x,y,z,.31,.29,.31,red);bar(x,y+.32,z,.16,.36,.16,warm);
   bar(x,y+.59,z,.16,.19,.16,red);cap(x,y+.75,z,.12,.13,.12,gold);
  }
  // A low shore spur leads to the two working piers.
  // Harbour moorings, fishing gear and workboat.
  for(const [x,z] of [[25,31.5],[26.1,31.62],[36.9,32],[26.4,28.32],[-21.39,21.46]])YetiModels.site('Barrel',X+x,z,.82,.82);
  for(const [x,z] of [[26.84,32.16],[31.15,32.16],[26.84,39.42],[31.15,39.42],[33.87,37.15],[36.1,37.15]]){
   bar(x,.12,z,.16,1.32,.16,wood);bar(x,.68,z,.17,.15,.17,rope);bar(x,.8,z,.18,.09,.18,iron);
  }
  net(27.5,.06,38.4,2.78);for(const [x,z,k] of [[30.62,33.2,15],[34.53,36.64,16]])YetiModels.site('Coil',X+x,z,.84,.84,0,.45,.05).userData.step=k;
  for(const [x,z] of [[23.5,31.94],[37.33,28.39],[-21.7,22.64]])lamp(x,z);
  const bx=34,bz=40.16;
  YetiModels.site('Skimmer',X+bx,bz,5.92,2.3,0,3.5,-.42);
  for(let i=0;i<28;i++){const a=i*Math.PI/27;const x=30+8*Math.cos(a),z=38+5*Math.sin(a);
   if(i>22)continue;
   if(i){const b=a-Math.PI/27;cord(x,-.2,z,30+8*Math.cos(b),-.2,38+5*Math.sin(b),.056,rope);}
   cap(x,-.22,z,.28,.31,.28,i%4?gold:red);}
  // t measures flight time. The lip projects forward before gravity takes over.
  const stream=new T.ShaderMaterial({uniforms:{clock:tempo},side:T.DoubleSide,transparent:true,depthWrite:false,
   vertexShader:`varying vec2 v,world;uniform float clock;
   void main(){v=uv;vec3 p=position;p.x+=.048*sin(clock*4.-v.y*6.+position.x)*max(v.y,0.);
   world=p.xz-(p.z<0.?vec2(-6.,-13.):vec2(9.,25.));
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:`varying vec2 v,world;uniform float clock;
   ${current}
   void main(){
    vec2 p=floor(v*vec2(38.,76.))/vec2(38.,76.);
    float t=p.y-clock*.84+sin(p.x*9.+clock*2.)*.05;
    float a=flowNoise(vec2(p.x*5.+sin(t*11.)*.42,t*5.));
    float b=flowNoise(vec2(p.x*17.+a*2.,t*12.));
    float edge=abs(p.x-.5)*2.;
    float rim=1.-smoothstep(.83+.13*b,1.,edge);
    float m=.58*a+.42*b;
    vec3 c=mix(vec3(.018,.32,.42),vec3(.35,.85,.87),smoothstep(.18,.78,m));
    float froth=m+.37*smoothstep(.75,1.,p.y)+.22*edge+.19*(1.-smoothstep(.01,.24,p.y));
    c=mix(c,vec3(.87,1.,1.),smoothstep(.76,.91,froth));
    float head=smoothstep(-.045,.32,v.y+.048*(b-.5));
    float coverage=smoothstep(-.47,-.12,v.y)*rim;
    gl_FragColor=vec4(mix(crestWater(world,clock),c,head),coverage);
   }`});
  function pour(x,y,z,w,h,reach,shift){
   const g=new T.PlaneGeometry(1,1,18,26),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const u=p.getX(i)*2,t=(.5-p.getY(i))*1.54-.54;
    const spread=t<0?.93-.32*t:.93-.17*Math.sin(Math.PI*t)+.36*t*t;
    // Follow the upstream surface, then roll over the lip into free fall.
    const elevation=t<0?y-.015-.13*t*t:y-.015-h*t*t;
    p.setXYZ(i,x+shift*t+w*u*spread*.5,elevation+.07*Math.sin(u*7+x)*Math.max(t,0),z+reach*t-.13*u*u+.09*Math.sin(u*8+x)*t);
    g.attributes.uv.setY(i,t);
   }
   const mesh=new T.Mesh(g,stream);
   mesh.renderOrder=1;group.add(mesh);
  }
  pour(6.64,6.32,24.58,1.59,6.79,2.96,.28);
  pour(9.82,6.34,24.56,3.05,6.8,3.59,.22);
  pour(11.52,6.32,24.58,.84,4.58,2.35,-.42);
  pour(11.1,1.78,26.94,1.04,2.25,1.53,.34);
  pour(-7.48,11.12,-14.02,1.18,5,3.24,-.22);
  pour(-5.49,11.12,-14.01,2.38,5.03,3.19,.12);
  // Small droplets follow ballistic arcs, batched across both pools.
  const drops=[],seeds=[];
  for(const [x,y,z,w] of [[6.9,-.32,27.5,1.6],[10,-.32,28,3.3],[-6,6.19,-10.92,4.5]]){
   for(let i=0;i<88;i++){
    drops.push(x+(random()-.5)*w,y,z+random()*.43);
    seeds.push(random(),random(),random());
   }
  }
  const dg=new T.BufferGeometry();
  dg.setAttribute('position',new T.Float32BufferAttribute(drops,3));dg.setAttribute('seed',new T.Float32BufferAttribute(seeds,3));
  group.add(new T.Points(dg,new T.ShaderMaterial({uniforms:{clock:tempo},
   vertexShader:`attribute vec3 seed;uniform float clock;void main(){
    float a=fract(seed.x+clock*(1.15+.73*seed.y));
    vec3 p=position+vec3((seed.z-.5)*a*1.35,4.*a*(1.-a)*(.22+seed.y*seed.y*.98),a*seed.z*1.18);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=1.+2.1*(1.-a);}`,
   transparent:true,depthWrite:false,fragmentShader:'void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.82,.99,1.,1.-smoothstep(.24,.51,r));}'
  })));

  // One depth-tested batch for lantern halos, luminous leaves and flying motes.
  const randomGlow=Sim.rng(71303);
  for(let i=0;i<470;i++){
   const x=-22+randomGlow()*61,z=-31+randomGlow()*39;
   if(LofiRiver.water(x,z)>.02||LofiRiver.trails.some(([w,k,...line])=>LofiRiver.reach(x,z,line)<w+.6))continue;
   const y=level(x,z),seed=randomGlow()*43;
   if(i%4===0){
    for(let k=0;k<4;k++){
     const a=k*2.4+seed,dx=.175*Math.cos(a),dz=.175*Math.sin(a),h=.14+.067*(k%3);
     // A tapered leaf fan in the same batch as the bank props.
     cord(x,y-.025,z,x+dx,y+h,z+dz,.026,0x327967);
     place('cap',x+dx*.71,y+h*.72,z+dz*.71,.054,.108,.042,k%2?0x4bad99:0x61b4bc,-dx*3,dz*3);
     glow(X+x+dx,y+h+.06,z+dz,2,seed+k);
    }
   }else glow(X+x,y+.55+randomGlow()*1.1,z,3,seed);
  }
  flush(group);dirtyStep=-1;
  const nightGeo=new T.BufferGeometry();
  nightGeo.setAttribute('position',new T.Float32BufferAttribute(sparks,3));
  nightGeo.setAttribute('seed',new T.Float32BufferAttribute(nightSeeds,2));
  const nightMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{clock:tempo,dark:K.uNo,rain:K.uChu},
   vertexShader:`uniform float clock,dark,rain;attribute vec2 seed;varying vec2 v;
    void main(){
     float k=seed.x,t=clock*.69+seed.y;
     vec3 pt=position;
     v=vec2(k,dark*(k<.5?.87:k<1.5?.62:k<2.5?.53:.91));
     if(k>2.5){pt+=vec3(.63*sin(t),.29*cos(t*1.4),.37*cos(t*.71));v.y*=pow(.5+.5*cos(2.15*t),2.)*(1.-rain);}
     else v.y*=.91+.09*sin(t*3.);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
     gl_PointSize=k<1.5?(k<.5?58.:64.):k<2.5?12.:9.;
    }`,
   fragmentShader:`varying vec2 v;void main(){
    vec2 d=gl_PointCoord-.5;float r=length(d);
    float g=pow(max(0.,1.-2.*r),3.);
    vec3 c=v.x<1.5?vec3(1.,.49,.116):v.x<2.5?vec3(.11,.87,.81):vec3(.91,1.,.53);
    float core=1.-smoothstep(.04,.135,r);
    gl_FragColor=vec4(c,v.y*(g*.61+core*(v.x<1.5?1.26:.84)));
   }`});
  const nightPoints=new T.Points(nightGeo,nightMat);
  nightPoints.onBeforeRender=()=>nightGeo.setDrawRange(0,K.uNo.value>.01?sparks.length/3:0);
  G.add(nightPoints);
 };
};





