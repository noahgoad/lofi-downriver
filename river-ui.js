// Bind BittyBeasts primitives to existing controls without replacing input handlers.
(()=>{
 const R=LofiRiver, byId=id=>document.getElementById(id);
 let hintTimer;
 R.skillHint=text=>{
   const bar=byId('barra');
   if(!bar)return;
   clearTimeout(hintTimer);
   if(!text){delete bar.dataset.skillHint;return}
   bar.dataset.skillHint=text;
   hintTimer=setTimeout(()=>delete bar.dataset.skillHint,1500);
 };
 R.explainSkill=(i,S)=>{
   const h=S.hero;
   let reason='';
   if(S.vila)reason='Skills are disabled in the village.';
   else if(h.agua===2)reason='Reach shore to use skills.';
   else if(i.skill&&!S.tec(1))reason='Icebreak unlocks at level 2.';
   else if(i.parry&&h.air)reason='Land before using Frost Ring.';
   else if(i.skill&&h.air)reason='Land before using Icebreak.';
   else if((i.skill&&h.cd[1]>0)||(i.parry&&h.cd[0]>0)||(i.dash&&h.cdDash>0))reason='Skill recharging.';
   else if(i.parry&&!R.combat?.current?.list.some(f=>!f.gone&&f.hp>0&&Math.hypot(f.x-h.x,f.z-h.z)<=4))reason='Move within 4 m of a machine.';
   R.skillHint(reason);
 };
 function button(el,type='ghost'){
   el.classList.add('bb-btn','bb-btn-'+type);
 }
 function journal(panel){
   if(!panel||panel.querySelector('.riverJournal')||!R.story)return;
   const steps=R.story.journal(),step=R.story.step;
   const current=R.goal?.(),list=document.createElement('section');
   list.className='riverJournal';list.style.setProperty('--task',RiverArt.face(RiverArt.taskIcon(step)));
   const line=(tag,text,parent=list)=>{
     const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
   };
   line('small','LOFI   /   '+step+' OF '+steps.length);
   const track=line('div','');track.className='kit-bar';fill(line('span','',track),step/steps.length);
   line('h2',current?.nome||steps[step]?.region||'Lofi');
   line('p',current?.txt||steps[step]?.label||'The river is running again.');
   const route=line('div','');route.className='riverRoute';
   for(const [i,s] of steps.entries()){
     if(steps[i-1]?.region===s.region)continue;
     const node=line('div','',route);
     const end=steps.findIndex((next,n)=>n>i&&next.region!==s.region);
     const total=(end<0?steps.length:end)-i;
     const count=Math.min(total,Math.max(0,step-i));
     node.className=count===total?'visited':step>=i?'here':'';
     line('small',count+' / '+total,node);
     line('span',s.region,node);
   }
   if(!step){panel.append(list);return}
   line('small','COMPLETED');
   const log=line('ol','');
   for(let i=step-1;i>=0;i--){
     const item=line('li','',log);
     line('b','DONE',item);
     line('span',steps[i].label,item);
     line('small',steps[i].region,item);
   }
   panel.append(list);
 }
 function styleMenu(){
   const screen=byId('tela');
   RiverArt.menu(screen);
   journal(screen.querySelector('.jan .mis'));
   screen.querySelectorAll('.jan').forEach(el=>el.classList.add('bb-card'));
   screen.querySelectorAll('.jan>header h2,.jan h3').forEach(el=>el.classList.add('bb-title-3d'));
   screen.querySelectorAll('.abre>.lista .bt,.jan .bt:not(.icone),.jan .abas button').forEach(el=>{
     el.classList.add('bb-btn');
     el.classList.toggle('bb-btn-lantern',el.matches('.pri,.on,[aria-selected=true]'));
   });
 }
 const dialogue=byId('fCx');
 dialogue.classList.add('bb-dialog');
 dialogue.querySelector('header').classList.add('bb-dialog-name');
 new MutationObserver(()=>dialogue.querySelectorAll('.bt').forEach(el=>button(el,'lantern'))).observe(dialogue,{childList:true,subtree:true});
 const screen=byId('tela');
 new MutationObserver(styleMenu).observe(screen,{subtree:true,childList:true});
 styleMenu();
 // Bar geometry follows components/ui.tsx. Empty means no fill, including the caps.
 function fill(span,ratio){
   const v=Math.max(0,Math.min(1,ratio||0))*100;
   span.hidden=!v;
   span.style.width='calc('+v+'% + 18px)';
 }
 let hp,mission,last=0;
 function shortcuts(){
   const menu=byId('menu');
   if(!menu?.querySelector('[data-t=bag]')||byId('riverMore'))return;
   const more=document.createElement('button');
   more.id='riverMore';more.type='button';more.textContent='•••';
   more.setAttribute('aria-label','More menus');
   more.setAttribute('aria-expanded','false');
   more.dataset.toque='';
   more.addEventListener('click',()=>{const a=document.querySelector('#riverParty article');if(a)a.hidden=true});
   more.onclick=()=>more.setAttribute('aria-expanded',String(menu.classList.toggle('expanded')));
   menu.addEventListener('click',e=>{if(!more.contains(e.target)){menu.classList.remove('expanded');more.setAttribute('aria-expanded','false')}});
   menu.prepend(more);
 }
 document.addEventListener('pointerdown',e=>{
   if(!e.target.closest('#riverParty')){
     const a=document.querySelector('#riverParty article');if(a)a.hidden=true;
   }
   if(!e.target.closest('#menu')||e.target.closest('#riverParty')){
     byId('menu')?.classList.remove('expanded');
     byId('riverMore')?.setAttribute('aria-expanded','false');
   }
 },true);
 function update(j){
   if(!j||j.modo!=='jogo'||!j.S?.hero)return;
   const t=performance.now();
   if(t-last<85)return;
   last=t;
   const eu=byId('eu'),dock=byId('barra'),party=byId('riverParty');
   if(!hp?.isConnected){
     eu.classList.add('bb-glass');
     // Unlocking a skill should grow the tray, never spread the existing keys.
     if(dock){
       let lastSlots=0;
       const fit=()=>{
         let count=0;
         for(const el of dock.querySelectorAll('.sl:not(.pot):not(.soh)')){
           if(el.getClientRects().length)count++;
         }
         count=Math.max(4,count);
         if(count!==lastSlots){
           lastSlots=count;
           byId('hud').style.setProperty('--slots',count);
         }
       };
       const resize=new ResizeObserver(fit);
       for(const el of dock.querySelectorAll('.sl'))resize.observe(el);
       new MutationObserver(()=>{for(const el of dock.querySelectorAll('.sl'))resize.observe(el);fit()}).observe(dock,{childList:true});
       fit();
     }
     hp=document.createElement('span');
     const track=document.createElement('div');
     track.className='kit-bar';
     track.append(hp);eu.querySelector('.linha').after(track);
     mission=document.createElement('div');mission.id='riverTask';mission.className='bb-glass';
     mission.append(document.createElement('b'),document.createElement('span'));
     byId('hud').append(mission);
     const label=document.createElement('span');
     label.id='riverExp';byId('xp').append(label);
     byId('dir').classList.add('bb-glass');
   }
   const h=j.S.hero;
   hp.style.width=Math.max(0,Math.min(100,100*h.hp/h.max))+'%';
   const f=j.ficha,exp=byId('riverExp');
   if(f&&exp){
     const text=f.nv>=Regras.tetoDe(f)?'EXP  MAX':'EXP  '+f.xp+' / '+Regras.falta(f.nv);
     if(exp.textContent!==text)exp.textContent=text;
   }
   const task=R.goal?.();
   mission.hidden=j.op?.sgModo==='nada'||!task||!!R.combat?.current||!!j.ui.aberta();
   if(!mission.hidden){
     if(mission.dataset.step!==String(R.story.step)){
       mission.dataset.step=R.story.step;
       mission.style.setProperty('--task',RiverArt.face(RiverArt.taskIcon(R.story.step)));
     }
     mission.firstChild.hidden=j.op?.sgModo==='linha';
     if(mission.firstChild.textContent!==task.nome)mission.firstChild.textContent=task.nome;
     if(mission.lastChild.textContent!==task.txt)mission.lastChild.textContent=task.txt;
   }
   shortcuts();RiverArt.hud();
   const menu=byId('menu');
   if(party&&menu?.querySelector('#riverMore')&&party.parentNode!==menu)menu.prepend(party);
   
   dock?.querySelectorAll('.sl:not(.bb-btn)').forEach(el=>{
     button(el,el.dataset.s==='atk'?'lantern':'ghost');
     const label={dash:'Glacier Slide',parry:'Frost Ring',skill:'Icebreak',pocao:'Berry Tonic'}[el.dataset.s];
     if(label){el.title=label;el.setAttribute('aria-label',label)}
   });
   document.querySelectorAll('#menu button:not(.bb-btn)').forEach(el=>button(el,'ghost'));
   if(party&&!party.querySelector('.bb-glass')){
     party.querySelector('input').classList.add('bb-input');
     party.querySelector('article').classList.add('bb-glass');
     party.querySelectorAll('button').forEach(el=>button(el,el.id==='partyCreate'?'lantern':'ghost'));
   }
   document.querySelectorAll('.knockHud:not(.bb-glass,.bb-btn)').forEach(el=>el.tagName==='BUTTON'?button(el,'lantern'):el.classList.add('bb-glass'));
 }
 function watchDialogue(box){
   new MutationObserver(()=>{
     if(box.firstElementChild)return;
     const parts=box.textContent.match(/^(.{1,32})\s*•\s*(“.+)$/);
     box.classList.toggle('riverSpeech',!!parts||box.textContent.startsWith('“'));
     box.dataset.speaker=parts?.[1].trim()||'';
     if(!parts)return;
     const name=document.createElement('b');
     name.className='bb-dialog-name';name.textContent=parts[1].trim();
     box.replaceChildren(name,document.createTextNode(parts[2]));
   }).observe(box,{childList:true});
 }
 R.hud={update,fill,watchDialogue};
})();

// Journal entries are derived from the current save, even after starting over.
LofiRiver.fieldJournal=function(d){
 const R=LofiRiver,n=d.step||0,count=x=>x.toString(2).split('1').length-1;
 const entry=(ok,icon,title,detail,hint)=>`<div class="riverEntry ${ok?'':'undiscovered'}">${RiverArt.sprite(icon)}<div><strong>${ok?title:'Unknown'}</strong><small>${ok?detail:hint}</small></div></div>`;
 const section=(title,items)=>`<h3>${title}</h3><div class="riverEntries">${items.join('')}</div>`;
 const notes=[
  [1,72,'Himalayan Pass','After millennia in ice, Lofi found a lantern still warm.'],
  [5,75,'Yeti Village','At the fountain, Lofi learned how the Yetis trade on Sui.'],
  [7,77,'Pine Woods','Tracks led away from the snare.'],
  [9,79,'Mirror Lake','The floats shared a sorting mark.'],
  [14,82,'The Bottle Line','The belt fed waste into the river.'],
  [18,84,'Low Tide','Two lines held the boat steady.'],
  [19,85,'Home again','The crews founded a shared market on Sui.']
 ];
 const route=R.story.journal();
 const machines=Object.entries(R.combat.sites).map(([step,site],i)=>{
  const mask=(d.scrapped||0)>>(i*3)&7;
  return entry(mask||n>+step,RiverArt.taskIcon(+step),site[0],(mask&1||n>+step)?'Offline · '+count(mask)+' dismantled, '+(3-count(mask))+' shut down':'Active · '+count(mask)+'/3 units down',route[step].region);
 });
 const fish=d.returned?'Shelter built':count(d.twigs||0)+'/3 willow branches';
 return `<div class="rola riverField" data-r="riverField"><div class="riverSummary">${RiverArt.sprite(56)}<div><b>River restoration</b><small>${[4,7,9,15,18].filter(i=>n>=i).length}/5 stretches cleared · ${count(d.catchMask||0)}/5 bottles collected</small></div></div>
 ${section('Wildlife',[entry(n>=5,56,'River fry',fish,'Look near the fountain'),entry(n>=7,64,'Forest tracks','Snare removed','Search the pines'),entry(n>=8,78,'Lake shallows','Fishing net lifted','Check the lakeshore')])}
 ${section('Discoveries',notes.map(([step,...a],i)=>entry(n>=step,...a,'Chapter '+(i+1))))}
 ${section('Machines',machines)}${R.ledger?.(d)||''}</div>`;
};


// Profile and progress come from the same save used by the river HUD.
LofiRiver.profileLabel=f=>String(f?.nome||'Lofi').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
LofiRiver.profilePanel=(f,h)=>{
 const d=f.threeKnocks||{},n=d.step||0
 const exp=f.nv>=Regras.tetoDe(f)?'MAX':f.xp+' / '+Regras.falta(f.nv)
 const row=(icon,label,value)=>'<div class="riverEntry">'+RiverArt.sprite(icon)+'<div><strong>'+label+'</strong><small>'+value+'</small></div></div>'
 return '<section class="rola riverField" data-r="profile"><div class="riverSummary"><span class="riverPortrait"></span><div><b>'+LofiRiver.profileLabel(f)+'</b><small>Level '+f.nv+' · EXP '+exp+'</small></div></div>'+
 '<h3>On the river</h3><div class="riverEntries">'+
 row(10,'Health',Math.ceil(h?.hp||0)+' / '+(h?.max||0))+
 row(72,'Objectives',n+' / '+LofiRiver.story.journal().length)+
 row(75,'Techniques',[4,9,15].filter(i=>n>=i).length+' / 3 learned')+
 row(2,'Icebreak',f.nv>=2?'Unlocked':'Unlocks at level 2')+
 '</div></section>'
}
