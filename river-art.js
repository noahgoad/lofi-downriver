(()=>{
 const atlas=new Image();atlas.src='arte/kit/river-items.png';
 const equipment={novice:6,blademaster:36,arcanist:37,beastcaller:38,ranger:39,shadowblade:40,skylancer:29,spiritfist:41,soulreaper:42,songweaver:43,clockwright:26,gunner:28,warden:44,windancer:45,alchemist:10,ravager:46,tidecaller:29,fatespinner:63};
 const gear={tooth:16,hourglass:63,potion:10,coin:11,heart:48,feather:65,rolo:3,cabeca:12,olhos:13,costas:14,corpo:15,amu:16,botas:17,anel:18,rosto:86,pocao:10,ton:10,ouro:11,bau:60,runa:63};
 const moves={n1:6,nh:7,aid:8,frostRing:113,icebreak:2,esquiva:9,pulo:65,might:50,agility:51,vigor:48,intellect:52,dexterity:39,luck:53,cadeado:61,l1:36,h1:36,m1:37,mh:69,s1:38,sh:64,r1:39,rh:39,t1:40,th:40,k1:29,kh:29,p1:41,ph:41,g1:42,gh:42,c1:43,ch:43,w1:26,wh:26,guard:44,throw:25,storm:69,chain:69,meteor:71,nova:70,wolf:64,owl:65,bear:38,trap:20,leap:65,javelin:29,turret:28,magnet:47,hymn:43,choir:43,fortify:44,gravity:70,whirlpool:70,waterprison:32};
 Object.assign(moves,{
   back:9,rain:29,step:65,poison:10,dance:45,skyfall:69,counter:44,kick:9,hundred:50,
   tether:77,wraith:2,harvest:42,lullaby:51,encore:43,colossus:26,gate:44,thousand:40,
   fallstar:71,stampede:64,elder:38,mark:31,tempest:70,double:40,eclipse:30,
   dragondive:29,ascent:65,palms:50,heavenfist:69,toll:30,quartet:43,finale:2,assembly:62,titan:47
 });
 const fields={alvo:31,pronta:31,novo:31,destino:30,bau:60,moeda:11,pass:35,folha:49,peixe:56,amigo:64,bigorna:62};
 function icon(id){
   const [type,key,grade]=String(id).split(':');
   const tier=globalThis.RiverLoadout?.tier(type,Number(type==='arma'?grade:key),key);
   if(tier!=null)return tier;
   if(type==='mat')return ({lenha:54,ferro:55,seixo:55,mato:58,sombra:57,cardume:56,amarra:20,harpia:65,brasa:71,cagado:19,erva:49,menta:49,crist:16,resina:59})[key];
   if(type==='vis')return ({snowlens:13,windmask:86,riverpack:14})[key];
   if(type==='arma')return equipment[key];
   if(type==='at'||type==='hab')return moves[key];
   if(type==='pas'||type==='mest')return moves[key]??(type==='pas'?52:2);
   return gear[type]??moves[type];
 }
 function taskIcon(step){return [49,3,62,34,34,76,77,78,79,21,80,80,81,82,83,20,20,84,85][step]??85}
 function face(n){if(n===113)return 'url("arte/kit/frost-ring.svg") center / contain no-repeat';if(n>=88)return 'url("arte/kit/tiers.png") '+((n-88)%5*25)+'% '+(Math.floor((n-88)/5)*25)+'% / 500% 500% no-repeat';if(n>=72)return 'url("arte/kit/river-tasks.png") '+((n-72)%4*100/3)+'% '+(Math.floor((n-72)/4)*100/3)+'% / 400% 400% no-repeat';return 'url("arte/kit/river-items.png") '+(n%6*20)+'% '+(Math.floor(n/6)*100/11)+'% / 600% 1200% no-repeat'}
 function sprite(n){return '<i class="riverSprite" aria-hidden="true" style=\'background:'+face(n)+'\'></i>'}
 function point(g,n,x,y,k){
   const i=fields[n];if(i==null||!atlas.naturalWidth)return false;
   const size=(i===31?17:14)*k;
   g.drawImage(atlas,i%6*96,Math.floor(i/6)*96,96,96,Math.round(x-size/2),Math.round(y-(i===31?size:size/2)),size,size);return true;
 }
 const tabs={bag:0,character:1,skills:2,quests:3,beasts:4,map:5,pause:66,miss:3,serv:62,col:49,chefe:47,online:1};
 function decorate(el,n){
   if(n==null||el.dataset.riverIcon==n)return;
   el.dataset.riverIcon=n;el.style.setProperty('--sprite',face(n));
 }
 function menu(screen){
   for(const el of screen.querySelectorAll('[data-a=aba],[data-a=filM]'))decorate(el,tabs[el.dataset.v]);
   for(const el of screen.querySelectorAll('.vagas .vz,.grd .mais'))decorate(el,el.classList.contains('mais')?61:el.dataset.v==='amu:none'?16:gear[el.dataset.v?.split(':')[1]]);
   for(const el of screen.querySelectorAll('.mpI .lg,.mpL .lu'))decorate(el,/fish|pesca/i.test(el.className+el.textContent)?56:/raft|pier|dock/i.test(el.textContent)?35:/village|yeti square/i.test(el.textContent)?34:/pine/i.test(el.textContent)?33:/mirror/i.test(el.textContent)?32:/bottle/i.test(el.textContent)?22:/low tide/i.test(el.textContent)?84:31);
   for(const el of screen.querySelectorAll('.mpL .alv:first-child'))el.style.setProperty('--task',face(taskIcon(globalThis.LofiRiver?.story?.step)));
   for(const el of screen.querySelectorAll('.jan .ouro'))decorate(el,11);
   for(const el of screen.querySelectorAll('.jan .x'))decorate(el,68);
 }
 function hud(){
   for(const el of document.querySelectorAll('#menu button:not([data-river-icon])'))decorate(el,el.id==='riverMore'?67:tabs[el.dataset.t]);
 }
 globalThis.RiverArt={taskIcon,icon,face,point,menu,hud,sprite};
})();
