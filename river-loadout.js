// Inventory items stay in the native save schema. Only claim flags live in the story.
(()=>{
 const slots=['arma','corpo','cabeca','botas','anel'];
 const prizes=[
  [3,'arma','bate',3],[4,'cabeca','vida',12],[6,'botas','vel',3],
  [8,'anel','crit',2],[14,'corpo','def',2],[17,'arma','tec',5],[18,'anel','bate',4]
 ];
 function bind(d,src){
   d.trailXP=1;
   d.claimed=(src?.claimed|0)&127;
   d.experience=src?.experience==null?d.step:Math.max(0,Math.min(d.step,src.experience|0));
 }
 function due(f){
   const d=f.threeKnocks;
   return prizes.findIndex(([step],i)=>step<d.step&&!(d.claimed&(1<<i)));
 }
 function claim(f){
   const i=due(f);
   if(i<0||f.bolsa.length>=Oficios.bolsaDe(f))return null;
   const [,s,k,value]=prizes[i];
   const p=Oficios.pecaOk({s,g:1,r:1,a:[[k,value]]});
   if(!p)return null;
   f.bolsa.push(p);
   f.threeKnocks.claimed|=1<<i;
   return p;
 }
 function reward(j){
   const f=j.ficha,d=f.threeKnocks;
   if(d.experience>=d.step)return '';
   d.experience=d.step;
   j.S.ganha(80);
   const p=claim(f);
   return '  ·  +80 XP'+(p?'  ·  '+Regras.nomePeca(f,p):due(f)>=0?'  ·  Claim in Inventory':'');
 }
 function tier(s,g,cl){
   const row=slots.indexOf(s);
   if(row<0||s==='arma'&&cl!=='novice'||!g)return null;
   return 88+row*5+Math.min(4,g-1);
 }
 const charms={wolf:16,feather:65,heart:48,hourglass:63};
 const accessories={snowlens:13,windmask:86};
 function offer(f,key){
   const rg=Regras;
   if(key==='drink')return {label:'Berry Tonic',cost:rg.POCAO.preco,icon:10,disabled:f.pocoes>=rg.POCAO.max};
   if(Object.hasOwn(accessories,key)){
     const p=Oficios.visual(key),v=Oficios.vis(p);
     if(f.eq[p.s]?.m===key||f.bolsa.some(q=>q.m===key))return;
     return {label:v.nome,cost:v.or.loja,icon:accessories[key],p,level:v.nv};
   }
   if(Object.hasOwn(charms,key)){
     const a=rg.AMULETO[key];
     if(f.temAmuleto.includes(key))return;
     return {label:a.nome,cost:a.preco,level:a.nv,icon:charms[key],charm:key};
   }
   if(!slots.includes(key))return;
   const best=Math.max(0,...[f.eq[key],...f.bolsa].filter(p=>p?.s===key&&!p.m).map(p=>p.g));
   const g=best+1;
   if(g>5||g>=Oficios.NVG.length)return;
   const p=Oficios.pecaOk({s:key,g,r:0,a:[]});
   if(!p)return;
   const cost=Math.max([0,50,95,180,310,500][g],rg.vendaPeca(f,p)+5);
   return {label:rg.nomePeca(f,p),cost,p,level:Oficios.nvPeca(p),icon:tier(key,g,f.classe)??RiverArt.icon('arma:'+f.classe+':'+g)};
 }
 function buy(f,key,qty=1){
   if(key!=='claim'&&globalThis.LofiRiver?.market&&!LofiRiver.market.atGold)return 'Visit the Market';
   if(key==='claim')return claim(f)?'Reward collected':'No space or no reward';
   const [slot,grade]=key.split('/');
   const o=offer(f,slot);
   if(!o||o.disabled||String(o.p?.g||0)!==grade)return 'Offer unavailable';
   if(!Number.isSafeInteger(qty)||qty<1||(slot!=='drink'&&qty!==1))return 'Invalid quantity';
   if(slot==='drink'&&qty>Regras.POCAO.max-f.pocoes)return 'Tonic limit reached';
   const total=o.cost*qty;
   if(!Number.isSafeInteger(total)||total<=0)return 'Offer unavailable';
   if(f.nv<o.level)return 'Level too low';
   if(f.ouro<total)return 'Not enough gold';
   if(o.charm)f.temAmuleto.push(o.charm);
   else if(o.p){
     if(f.bolsa.length>=Oficios.bolsaDe(f))return 'Bag full';
     f.bolsa.push(o.p);
   }else f.pocoes+=qty;
   f.ouro-=total;
   return o.label+(qty>1?' x'+qty:'')+' added';
 }
 function stock(f){
   if(!f.threeKnocks)return '';
   if(!globalThis.LofiRiver?.market?.atGold)return due(f)>=0?'<section class="riverStore"><button data-a="riverBuy" data-v="claim">Collect mission gear</button></section>':'';
   const ready=due(f)>=0;
   const rows=['drink',...slots,...Object.keys(accessories),...Object.keys(charms)].map(slot=>{
     const o=offer(f,slot);if(!o)return '';
     const why=o.disabled?'Full':o.level>f.nv?'Lv '+o.level:o.p&&f.bolsa.length>=Oficios.bolsaDe(f)?'Bag full':'';
     return '<button data-a="riverBuy" data-v="'+slot+'/'+(o.p?.g||0)+'" '+(why||f.ouro<o.cost?'disabled':'')+'>'+RiverArt.sprite(o.icon)+'<span>'+o.label+'</span><strong>'+(why||o.cost+' G')+'</strong></button>'
   }).join('');
   return '<section class="riverStore"><h3>Trail supplies</h3>'+(ready?'<button data-a="riverBuy" data-v="claim">Collect mission gear</button>':'')+rows+'</section>';
 }
 globalThis.RiverLoadout={bind,claim,reward,stock,buy,tier,offer};
})();
