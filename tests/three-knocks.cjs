const assert=require('node:assert/strict')
global.Mundo={FOLHAS:{base:{pontos:{},passagens:[]}},ZONAS:{},novaFolha:f=>({...f,x:6400}),zona:()=> 'town',folha:()=>true}
global.Regras={REGIOES:{}}
global.__jogo={modo:'jogo',S:{hero:{}}}
require('../hd2d/profile.js')
require('../lofi-river.js')
global.document={addEventListener(){},createElement(){return {addEventListener(){},setAttribute(){},replaceChildren(){}}},head:{append(){}},body:{append(){}},createTextNode(x){return x}}
global.window={}
let ms=0
global.performance={now:()=>ms}
require('../lofi-story.js')
const {story,goal,X}=LofiRiver,j=__jogo,h=j.S.hero
j.S.state='play';j.op={vol:0};j.ficha={}
let stored,count=0
function save(){count++;stored=JSON.parse(JSON.stringify(j.ficha));return true}
story.bind(j.ficha,null,save)
function move(x,z){h.x=x;h.z=z;ms+=4000}
move(0,46);assert.equal(story.use(),false);assert.equal(goal().alvo.z,-16);assert.equal(goal().alvo.x,1)
move(X-41,-35);for(let i=0;i<19;i++){
 assert.equal(story.step,i)
 if(i===4||i===18)move(0,46)
 if(i===5)move(X-2,-7)
 if(i===9)move(X-20,6)
 if(i===15)move(X+29,35)
 let at=story.target(h)
 if(i===14){assert.match(at.label,/east wall/);move(at.x,at.z);at=story.target(h)}
 move(at.x,at.z)
 j.trocando=true;assert.equal(story.use(),false);j.trocando=false
 assert.equal(story.use(),true,i+" "+goal().txt);story.use();assert.equal(story.step,i+1)
 j.ficha={};story.bind(j.ficha,stored.threeKnocks,save);assert.equal(story.step,i+1)
}
assert.equal(count,19);assert.equal(goal().alvo,null);assert.equal(story.use(),false)
story.bind({},null,save);assert.equal(story.step,0)
console.log('19 steps, transition guard, duplicate guard, reset and restore passed')






for(const east of [true,false]){
 story.bind(j.ficha,{step:15},save)
 move(X+(east?34.53:30.62),east?36.64:33.2)
 assert(story.use())
 story.bind(j.ficha,stored.threeKnocks,save)
 assert.equal(story.journal()[15].label,east?'Tie the east line':'Tie the west line')
 const other=story.target(h)
 assert.equal(other.action,east?15:16)
 move(other.x,other.z);assert(story.use())
 story.bind(j.ficha,stored.threeKnocks,save)
 assert.equal(story.journal()[16].label,other.label)
}
story.bind(j.ficha,null,save)
console.log('East-first and west-first reloads passed')
