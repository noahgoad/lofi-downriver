(()=>{
const testing=new URLSearchParams(globalThis.location?.search).get('network')==='testnet',network=testing?'testnet':'mainnet',label=testing?'Sui Testnet':'Sui Mainnet';
const R=LofiRiver,J=()=>globalThis.__jogo;
const names=['Braided Rope','Sealed Float','Cutter Blade','Ice Pick','Upgrade Gear','Insulated Coat','Trail Boots','Survey Pack','Air Tank','Water Filter','Recovery Net','Raft Patch','Refined Steel','Willow Fibre','Drive Core','Steel Cable','Harbour Hook','Salvage Lens'];
const icons=[20,44,6,24,47,15,17,14,22,32,21,62,66,58,69,67,25,4];
const effects=['Anchor the raft · wider catch','Extra buoyancy · safer steering','Cut cables · stronger machine hits','Break ice · stronger machine hits','Upgrade Gear · Workshop material','Insulate · reduce impacts','Grip · reduce impacts','Carry a spare · recover health','Deep breath · recover health','Clean water · recover health','Wider net · wider catch','Patch hull · safer steering','Refined Steel · Workshop material','Willow Fibre · Workshop material','Drive Core · Workshop material','Secure raft · safer steering','Long reach · wider catch','Spot weak points · stronger machine hits'];
const sites=globalThis.yetiCourt?.stalls||[[-6,41,'Market'],[6,41,'Exchange']];
R.coin=(T,stack)=>{
 const image=document.createElement('canvas');image.width=image.height=96;
 const atlas=new Image(),tex=new T.CanvasTexture(image);
 tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestFilter;tex.generateMipmaps=false;
 if(T.SRGBColorSpace)tex.colorSpace=T.SRGBColorSpace;
 atlas.onload=()=>{image.getContext('2d').drawImage(atlas,480,96,96,96,0,0,96,96);tex.needsUpdate=true};
 atlas.src='arte/kit/river-items.png';
 const geo=new T.CylinderGeometry(stack?.29:.215,stack?.29:.215,stack?.14:.063,24).rotateX(Math.PI/2);
 const {position:p,normal:n,uv}=geo.attributes;
 for(let i=0;i<p.count;i++){
  const edge=Math.abs(n.getZ(i))<.5,k=stack?1.42:1.91;
  uv.setXY(i,edge?.81:.5+k*p.getX(i),edge?.5:.5+k*p.getY(i));
 }
 return {geometry:geo,material:new T.MeshBasicMaterial({map:tex,alphaTest:.35})};
};
function build(T,G,place,ground){
 for(const [x,z,label] of sites){
  const blue=x>0,y=ground(x,z),wood=0x865036,gold=0xffbb41,roof=blue?0x186089:0xf6a531;
  const b=(dx,h,d,w,a,l,c,r=0)=>place('box',x+dx,y+h,z+d,w,a,l,c,r);
  b(0,.22,0,4,.44,2.6,0x63556a);b(0,.87,-.92,3.72,1.65,.18,wood);
  for(const s of [-1,1]){
   for(const d of [-1,1]){b(s*1.77,1.52,d,.26,2.75,.26,wood);b(s*1.77,.5,d,.44,.66,.44,0x887c85)}
   b(s*1.44,2.18,1,.27,.48,.27,0xffcb5c);
   if(blue){b(s*1.11,3.26,0,2.68,.23,3.1,roof,-s*.51);b(s*1.11,3.42,0,2.64,.1,3.12,0xdcefff,-s*.51)}
   else for(let i=0;i<7;i++)place('bar',x,y+2.6+i*.17,z,2.39-i*.29,.21,1.85-i*.22,i%2?0xffe7ac:roof);
  }
  b(0,.8,1,3.42,.91,.58,wood);b(0,1.25,1,3.56,.12,.68,0xe99543);
  for(let i=-2;i<=2;i++)place('bar',x+i*.52,y+1.5,z+1,.185,.34,.185,blue?0x4ac5d0:i%2?0xef3c43:gold);
  if(blue){
   b(0,2.97,1.59,1.65,.96,.16,0x0c8690);
   for(const s of [-1,1]){b(0,2.99+s*.18,1.69,1,.092,.1,0xffefce);for(const q of [-1,1])b(-s*.45,2.99+s*.18+q*.09,1.7,.3,.09,.09,0xffefce,s*q*.68)}
   place('ring',x-1.22,y+.96,z+1.42,.4,.4,.42,0xf8944a);
  }else{
   const m=R.coin(T,false),sign=new T.Mesh(m.geometry,m.material);sign.position.set(x,y+2.81,z+1.93);sign.scale.setScalar(2.7);sign.rotation.x=-.38;G.add(sign);
  }
 }
}
let box,mode,tab,state,busy=false,selection,notice='',demo=false,epoch=0,chain;
const sprite=i=>RiverArt.sprite(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const btn=(s,a,v='',disabled=false,on=false)=>'<button class="bb-btn '+(on?'bb-btn-lantern':'')+'" data-act="'+a+'" data-id="'+esc(v)+'" '+(disabled?'disabled':'')+'>'+esc(s)+'</button>';
function row(i,name,sub,action){return '<div class="offer">'+sprite(i)+'<div><b>'+esc(name)+'</b><small>'+esc(sub)+'</small></div>'+action+'</div>'}
const goldPrice=n=>'<span class="price">'+sprite(11)+esc(n)+'</span>';
let tonicQty=1;
function goldRows(){
 const f=J().ficha;
 if(tab!=='Buy'&&tab!=='Sell')return R.runs?.panel(tab,row,btn,goldPrice)||'';
 if(tab==='Sell')return (R.runs?.panel(tab,row,btn,goldPrice)||'')+f.bolsa.map((p,i)=>p.m==='riverpack'||p.r>1?'':row(RiverLoadout.tier(p.s,p.g,f.classe)??14,Regras.nomePeca(f,p),'In your bag · ×1',goldPrice(Regras.vendaPeca(f,p))+btn('Sell','sell',i,false,true))).join('');
 return ['drink','arma','corpo','cabeca','botas','anel','snowlens','windmask','wolf','feather','heart','hourglass'].map(k=>{
  const o=RiverLoadout.offer(f,k);if(!o)return '';
  const drink=k==='drink',space=Regras.POCAO.max-f.pocoes;
  const max=drink?Math.max(0,Math.min(space,Math.floor(f.ouro/o.cost))):1;
  if(drink)tonicQty=Math.max(1,Math.min(tonicQty,max));
  const qty=drink?tonicQty:1,total=qty*o.cost;
  const why=o.disabled?'Tonic pouch full':o.level>f.nv?'Requires level '+o.level:o.p&&f.bolsa.length>=Oficios.bolsaDe(f)?'Bag full':total>f.ouro?'Need '+(total-f.ouro)+' more Gold':'';
  const info=drink?f.pocoes+'/'+Regras.POCAO.max+' owned · '+o.cost+' each':o.charm?'Charm':o.p.m?'Accessory':'Gear · Tier '+o.p.g;
  const count=drink?'<span class="tonicQty">'+btn('−','less','',qty<=1)+'<output aria-label="Quantity">'+qty+'</output>'+btn('+','more','',qty>=max)+'</span>':'<span class="oneUnit">×1</span>';
  return row(o.icon,o.label,why||info,count+goldPrice(total)+btn('Buy','buyGold',k+'/'+(o.p?.g||0),!!why,true))

 }).join('');
}
const currency=()=>demo?'TEST':testing?'tLOFI':'$LOFI';
const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const units=v=>{const [a,b='']=String(v).split('.');return BigInt(a)*1000000000n+BigInt(b.padEnd(9,'0'))};
function goods(){
 if(!state||state.ready===false)return '';
 if(tab==='History'&&state.historyUnavailable)return '<section>Receipts unavailable. Refresh to retry.</section>';
 if(tab==='Orders')return '<div class="offer"><select aria-label="Wanted item">'+names.map((n,i)=>'<option value="'+i+'">'+esc(n)+'</option>').join('')+'</select>'+btn('Request one','order')+'</div>'+state.orders.map(o=>{
  const mine=o.owner===state.user,available=state.goods.some(g=>g.owner===state.user&&!g.price&&!g.used&&g.qty===1&&g.kind===o.kind);
  return row(icons[o.kind],names[o.kind]+' ×1',o.price+' '+currency()+' · '+(mine?'Reserved':'Buyer '+String(o.owner).slice(0,9)),btn(mine?'Refund':available?'Sell one':'No stock',mine?'refund':'fill',o.id,!mine&&!available))
 }).join('');
 if(tab==='History')return state.trades.map(t=>row(icons[t.kind],names[t.kind],t.seller===state.user?'Sold':'Bought',esc(t.total)+' '+currency()+(t.digest?' <a target="_blank" rel="noopener" href="https://suiscan.xyz/'+network+'/tx/'+encodeURIComponent(t.digest)+'">Receipt ↗</a>':''))).join('');
 if(tab==='Buy'){
  const stalls=new Map();
  for(const g of state.goods){
   if(!g.price||g.owner===state.user||g.used)continue;
   if(!stalls.has(g.owner))stalls.set(g.owner,[]);
   stalls.get(g.owner).push(g);
  }
  if(!stalls.size)return '';
  return '<div class="stalls">'+Array.from(stalls,([owner,lots],i)=>
    '<article><h4>Stall #'+(i+1)+' <small title="'+esc(owner)+'">'+esc(shortId(owner))+'</small></h4>'+
    lots.map(g=>row(icons[g.kind],names[g.kind]+' ×'+g.qty,g.price+' '+currency()+' per lot',
     btn('Buy','buy',g.id,units(g.price)>units(state.balance),true))).join('')+'</article>').join('')+'</div>';
 }
 const stock=state.goods.filter(g=>g.owner===state.user&&(tab==='My stall'?!g.used:g.used)).map(g=>{
  const action=g.used?'use':g.price?'cancel':'list';
  return row(icons[g.kind],names[g.kind]+' ×'+g.qty,g.used?effects[g.kind]:g.price?'Listed · '+g.price+' '+currency():'In stock',
   btn(({use:'Use',list:'List',cancel:'Cancel'})[action],action,g.id,false,action!=='cancel'))
 }).join('');
 if(tab!=='My stall')return stock;
 const sales=state.trades.filter(t=>t.seller===state.user).slice(0,4);
 const deposits=demo&&R.runs?.state?[4,12,13,14].map(k=>{
  const n=R.runs.available(k)
  return n?row(icons[k],names[k]+' ×'+n,'Workshop · TEST only',btn('Move one','deposit',k,busy)):''
 }).join(''):''
 return deposits+'<div class="ledger"><div><h4>Inventory</h4>'+(stock||'No tradeable lots.')+'</div><article><h4>Receipts</h4>'+
 (state.historyUnavailable?'Refresh to retry.':sales.map(t=>'<p>'+esc(names[t.kind])+'<small>+'+esc(t.total)+' '+currency()+'</small></p>').join('')||'<p>No sales yet.</p>')+
 btn('History','tab','History')+'</article></div>';
}
function shortId(id){return id.length>15?id.slice(0,7)+'…'+id.slice(-5):id}
let keeper;
function render(){
 if(!box?.open)return;
 const gold=mode===0,tabs=gold?['Buy','Supplies','Sell','Workshop','Jobs']:['Buy','Orders','My stall','Purchased','History'];

 const wallet=gold?sprite(11)+' '+J().ficha.ouro+' Gold':state?esc(state.balance)+' '+currency():label;
 const title=gold?'Market':'Exchange',locked=!gold&&(!state||state.ready===false)
 const empty=gold?'No spare gear in your bag.':({Buy:'No lots for sale yet.',Purchased:'Bought items appear here.',History:'No recent trades.', 'My stall':'No tradeable lots in this wallet.'})[tab]||'No open orders.'
 let body=gold?goldRows():goods();
 if(locked)body='<h4>Tradeable items · Preview</h4>'+names.map((n,i)=>row(icons[i],n,effects[i],'')).join('');
 if(!body)body='<section>'+sprite(gold?14:60)+'<p>'+empty+'</p></section>'
 if(selection){
  const g=selection;
  body='<section class="review">'+sprite(icons[g.kind])+'<h3>'+esc(names[g.kind])+' ×'+g.qty+'</h3><p>'+esc(effects[g.kind])+'</p>'+
  (['order','list'].includes(g.op)?'<label>'+(g.op==='order'?'Reserve for one item':'Lot price')+' · '+currency()+' <input id="lotPrice" inputmode="decimal" placeholder="0.00" value="'+(demo?'5':'')+'"></label>':g.op==='use'?'<p>Use one item for its listed effect.</p>':'<p>'+esc(g.price)+' '+currency()+' · '+(['fill','refund'].includes(g.op)?'Buyer ':'Seller ')+esc(g.owner)+'</p>')+
  '<p>Market fee 0% · '+(demo?'No gas · Local demo':label+' · SUI gas applies')+'</p>'+btn('Back','back')+btn({order:'Place order',refund:'Cancel order',fill:'Sell one',use:'Use one',list:'List lot',buy:'Buy lot',cancel:'Return to bag'}[g.op],'confirm','',busy,true)+'</section>';
 }

 const mine=state?.goods.filter(g=>g.owner===state.user)||[]
 const f=J().ficha;
 const stats=gold?'Bag '+f.bolsa.length+' / '+Oficios.bolsaDe(f)+' · Tonics '+f.pocoes+' / '+Regras.POCAO.max:
 locked?currency()+' · 0% fee · SUI gas':mine.filter(g=>g.price).length+' listed · '+mine.filter(g=>g.used).length+' purchased · '+state.orders.filter(o=>o.owner===state.user).length+' requests';
 const speech=gold?({Buy:'Heading downstream? Pack a tonic before you go.',Sell:'I buy common gear and raw materials.',Supplies:'Use supplies here. Nets and bait work automatically.',Workshop:'Bring scrap, ore and willow. Drive cores come from bosses.',Jobs:'Visit the river, then return here for your pay.'})[tab]:
 testing&&!demo?'Testnet only. Test items have no cash value or gameplay bonuses.':locked?(state?'Trading opens when the contract goes live.':'Browse the gear here. Trading opens when the contract goes live.'):
 selection?'Check the lot and the total before you confirm.':
 ({Buy:'Each seller sets a price for the whole lot.',Orders:'Request one item or fill a buyer’s order.',Purchased:'Use one item to replace your field bonus.',History:'Here’s what changed hands.', 'My stall':'Set your price for the whole lot.'})[tab];
 const controls=gold?'':state?'<div class="account"><small>'+esc(demo?'Local demo · No cash value':shortId(state.user)+' · '+state.gas+' SUI · '+state.identity)+'</small>'+btn('Refresh','refresh','',busy)+btn('Leave','leave','',busy)+'</div>':
 '<div class="account">'+btn('Connect Sui','connect','',busy,true)+(local?btn('Local demo','demo','',busy):'')+'</div>';
 const view=mode+'/'+tab+'/'+(selection?.op||'')+'/'+locked;
 const scroll=box.dataset.view===view?box.querySelector('main')?.scrollTop:0;
 box.dataset.view=view;
 box.dataset.shop=gold?'gold':'exchange';
 box.setAttribute('aria-label',title);
 box.innerHTML=btn('←','close','',busy)+'<div class="scene"><aside><div class="keeper"></div><div class="speech"><b>'+(gold?'Village trader':'Exchange clerk')+'</b>'+speech+'</div></aside>'+
 '<div class="counter"><header><strong>'+title+'</strong><span>'+wallet+'</span></header>'+
 '<div class="stats">'+stats+'</div>'+controls+
 (locked||selection?'':'<nav>'+tabs.map(t=>btn(t,'tab',t,busy,t===tab)).join('')+'</nav>')+
 '<main>'+body+'</main><footer role="status">'+esc(busy?'Checking…':notice||(gold?'Yeti Village · Gold only':demo?'Local demo · TEST only':label+(state?.ready?' · 0% fee':' · View only')))+'</footer></div></div>';
 box.querySelector('[data-act=close]').setAttribute('aria-label','Back to village');
 keeper=window.mountKeeper?.(box.querySelector('.keeper'),box.dataset.shop,keeper);
 box.querySelector('main').scrollTop=scroll||0;
}
async function request(op,details={}){
 if(!demo)return chain.run(op,details);
 const token=localStorage.getItem('river.market.demo');
 const r=await fetch('/market-demo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,op,step:J().ficha?.threeKnocks?.step??0,...details}),signal:AbortSignal.timeout(7000)});
 if(!r.ok)throw Error('Local demo requires the updated localhost server.');
 const v=await r.json();if(v.error)throw Error(v.error);
 localStorage.setItem('river.market.demo',v.token);return v;
}
function apply(kind){
 const f=J().ficha;
 if(R.runs?.consume(kind))return;
 f.threeKnocks.boost=kind+1;
 if([7,8,9].includes(kind)){const h=J().S.hero;h.hp=Math.min(h.max,h.hp+Math.ceil(h.max*.35));f.threeKnocks.boost=0}
 J().salva(true);
}
async function act(a,v){
 if(busy)return;
 notice='';
 if(a==='close'){box.close();return}
 if(a==='deposit'&&demo&&state&&tab==='My stall'){
  const kind=Number(v)
  if(!R.runs?.available(kind))return
  const run=R.runs.state
  run.pending??={}
  const id=run.pending[kind]??=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
  J().salva(true);busy=true;render()
  try{
   state=await request('deposit',{id,kind})
   delete run.pending[kind]
   R.runs.withdraw(kind);notice=names[kind]+' · TEST stall'
  }catch(e){notice='Transfer unconfirmed. Retry Move one.'}
  finally{busy=false;render()}
  return
 }
 if(a==='tab'){tab=v;selection=null;tonicQty=1}
 if((a==='less'||a==='more')&&mode===0&&tab==='Buy'){
  tonicQty+=a==='more'?1:-1;
  render();return;
 }
 if(a==='back')selection=null;
 if(a==='leave'){chain?.leave();demo=false;state=null;selection=null;tab='Buy'}
 if(mode===0&&['supply','sellMat','useKit','craft','job','week','track'].includes(a)){
  notice=R.runs.act(a,v);render();return
 }
 if(['buyGold','sell'].includes(a)){
  const f=J().ficha;
  if(a==='buyGold'){
   const qty=v==='drink/0'?tonicQty:1,before=f.ouro;
   notice=RiverLoadout.buy(f,v,qty);
   if(f.ouro<before){notice+=' · −'+(before-f.ouro)+' Gold';tonicQty=1}
  }
  else if(f.bolsa[v]&&f.bolsa[v].m!=='riverpack'&&f.bolsa[v].r<=1)notice='Sold · +'+Regras.vendePeca(f,+v)+' Gold';
  J().mudou?.('gold');J().salva(true);
 }else if(a==='order')selection={op:a,qty:1,kind:Number(box.querySelector('select').value)};
 else if(a==='fill'||a==='refund'){
  const o=state.orders.find(r=>String(r.id)===v);
  if(o)selection={...o,op:a};
 }else if(['list','cancel','buy','use'].includes(a)){
  const item=state.goods.find(r=>String(r.id)===v);
  if(item)selection={...item,op:a};
 }else if(['demo','connect','refresh','confirm'].includes(a)){
  const mark=epoch,g=selection,op=a==='confirm'?g.op:'state',price=['list','order'].includes(op)?box.querySelector('input').value.trim():g?.price;
  if(['list','order'].includes(op)&&(!/^(0|[1-9]\d{0,5})(\.\d{1,9})?$/.test(price)||units(price)<=0n||units(price)>100000000000000n||demo&&price.includes('.'))){notice=demo?'Enter a whole price from 1 to 100,000.':'Enter up to 100,000 '+currency()+', max 9 decimals.';render();return}
  busy=true;render();
  try{
   if(a==='connect'){demo=false;chain=await import('./river-sui.js?v=dual1');const info=await chain.connect();if(!info.ready){notice=info.label;return}}
   if(a==='demo'&&local)demo=true;
   const result=await request(op,{id:g?.id,price:demo?Number(price):price,kind:g?.kind});
   if(mark!==epoch)return;
   state=result;selection=null;
   if(op==='use'&&demo)apply(g.kind);
   if(!testing&&!demo&&Number.isInteger(result.usedKind))apply(result.usedKind);
   if(op==='buy')tab='Purchased';
   notice=!demo&&result.digest?'Confirmed · '+result.digest:op==='state'?'Updated':op==='use'?(demo||result.usedKind===g.kind?effects[g.kind]:'Check receipt'):'Trade recorded';
  }catch(e){selection=null;notice=String(e.message).slice(0,170)}
  finally{busy=false;render()}
 }
 render();
}
function open(i){
 if(!box){
  box=document.createElement('dialog');box.id='villageMarket';box.className='bb-card';document.body.append(box);
  box.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-act]');if(b&&!b.disabled)act(b.dataset.act,b.dataset.id)});
  for(const k of ['keydown','keyup','pointerdown','mousedown','touchstart','wheel'])box.addEventListener(k,e=>e.stopPropagation());
  box.oncancel=e=>{if(busy)e.preventDefault()};
  box.onclose=()=>{keeper?.stop();epoch++;chain?.leave();J().solta?.()};
 }
 mode=i;tonicQty=1;demo=false;state=null;selection=null;notice='';tab='Buy';J().solta?.();box.showModal();render();
}
function near(h){
 const i=sites.findIndex(([x,z])=>Math.hypot(x-h.x,z+1.7-h.z)<2.8);
 if(i>=0)return {market:true,near:true,label:sites[i][2],doIt(){open(i)}};
}
R.market={near,build,sites,get active(){return !!box?.open},get atGold(){return box?.open&&mode===0}};
})();
