const assert=require('node:assert/strict')
let t=100,card,saved
const hero={x:6359,z:-35}
const j={S:{hero},via:'tec'}
const R=global.LofiRiver={X:6400,level:()=>0,useKey:()=>j.via==='toq'?'Tap':'F',story:{target:()=>({action:0,near:hero.near})},combat:{done:()=>false}}
global.__jogo=j
global.performance={now:()=>t}
const node=()=>({dataset:{},classList:{remove(){},toggle(){}},addEventListener(){},setAttribute(){},append(){},replaceChildren(){}})
global.document={body:{...node(),append(c){card=c}},createElement(){
 const head=node(),body=node()
 head.children=[node(),node(),node()];head.lastChild=head.children[2]
 return {...node(),children:[head,body],lastChild:body,querySelector:()=>head.lastChild}
}}
require('../river-opening.js')
const o=R.opening
let data
const tick=(n=1,ready=true)=>{for(let i=0;i<n;i++){t+=100;o.update(j,ready)}}
function bind(old){
 data={step:old?.step||0};o.bind(data,old,()=>{saved={...data}});tick()
}
const skip=()=>card.children[0].lastChild.onclick()
const title=()=>card.children[0].children[0].textContent
bind()
assert.equal(title(),'Himalayas')
tick(30,false);assert.equal(o.active,false)
tick();assert.equal(title(),'Himalayas')
tick(28);assert.equal(title(),'Himalayas');o.interact();tick(23);assert.equal(title(),'Himalayas')
assert(o.interact());tick(38)
assert(saved.sawBend);assert.equal(title(),'Walk');assert(!o.locked)
bind(saved);assert.equal(title(),'Walk')
j.via='toq';hero.near=true;tick();assert.equal(title(),'Pick up')
data.step=1;tick();assert.equal(title(),'Missing')
o.notice();data.step=2;tick(29);assert(o.answering)
assert.equal(title(),'Mechanic')
tick(26);assert(!o.answering);assert(o.interact());tick()
assert.equal(title(),'The pass')
R.combat.current={list:[{action:'track'}]};tick();assert.equal(title(),'Chisel Strike')
R.combat.current.list[0].action='warn';tick();assert.equal(title(),'Glacier Slide')
R.combat.done=()=>true;tick();assert.equal(title(),'Rescue')
data.step=4;tick();assert(!o.active)
bind();skip();tick();assert(!o.locked);assert(!saved.skipGuide);assert.equal(saved.step,0)
skip();bind(saved);assert(!o.active);assert.equal(data.step,0)
bind({step:2});assert(!o.locked)
const impacts=[]
let age
R.glacier={breakAt:1.12,hide(){},reset(){},tick(dt,phase,time){if(phase==='thaw')age=time}}
R.foley=key=>{if(key==='strike')impacts.push(age)}
bind();tick(51);o.interact()
t+=800;tick()
assert(age<=.07)
assert.equal(title(),'')
tick(23)
assert.deepEqual(impacts,[R.glacier.breakAt])
assert.equal(title(),'Lofi')
tick(36)
assert(!o.locked)
assert.equal(impacts.length,1)
console.log('Bend intro, pause, input handoff, six lessons, combat warning, skip and resume passed')
