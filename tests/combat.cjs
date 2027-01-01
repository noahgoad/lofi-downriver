const assert=require('node:assert/strict')
const S={hero:{x:0,z:0,y:0},foes:[],zona:'bend',calmo:true}
global.__jogo={S}
global.Regras={REGIOES:{bend:{seguro:1}}}
global.LofiRiver={X:6400,level:()=>0,raft:{active:false},campaign:{down:false},story:{note(){},target:()=>({label:'Check'})}}
require('../lofi-combat.js')
const R=LofiRiver,C=R.combat
let damage=0,loot=0,saves=0
const kit={
 FOES:{jelly:{}},
 spawn(k,x,z){const f={k,x,z,cx:x,cz:z,r:this.FOES[k].r,kx:0,kz:0};S.foes.push(f);return f},
 turn:(old,a)=>a,bound(){},hitHero(){damage++},cai(k,x,z,o){loot+=o.v}
}
function frame(){C.step(S,1/60,kit)}
const save=()=>saves++
for(const i of [2,5,7,13,17]){
 const [name,,,x,z,,kind]=C.sites[i],data={step:i}
 C.bind(data,{},save)
 Object.assign(S.hero,{x:0,z:46,g:0})
 frame();assert(!C.current);assert(S.calmo)
 Object.assign(S.hero,{x:x+6400,z:z+1})
 frame();assert(C.current);assert.equal(S.foes.length,3)
 const [boss,...bots]=C.current.list
 const struck=[]
 const hp=boss.hp
 assert.equal(C.frostRing({x:-999,z:0}),false)
 bots[0].action='warn'
 assert.equal(C.frostRing(S.hero),true)
 assert.equal(boss.hp,hp)
 assert.equal(boss.chill,2)
 assert.equal(boss.kx,0)
 assert.equal(boss.kz,0)
 for(const f of bots){
  assert.equal(f.action,'track')
  assert.equal(f.chill,2)
  assert.ok((f.x-S.hero.x)*f.kx+(f.z-S.hero.z)*f.kz>0)
 }
 assert.equal(C.icebreak({x:-999,z:0},()=>assert.fail()),false)
 assert.equal(C.icebreak(S.hero,(f,n,o)=>{assert(o.sk&&o.heavy);assert.equal(n,26);struck.push(f)}),true)
 assert.equal(struck.length,3)
 for(const f of bots){f.hp=0;C.kill(f);C.kill(f)}
 const before=damage
 boss.cd=0;frame()
 assert.equal(boss.action,'warn');assert.equal(boss.shape,kind)
 for(let t=0;t<55;t++)frame()
 assert.equal(damage,before)
 for(let t=0;t<45;t++)frame()
 assert.equal(damage,before+1)
 boss.hp=boss.max*.4;boss.cd=0
 S.hero.x=boss.x;S.hero.z=boss.z+1;frame()
 assert.equal(boss.action,'warn');assert.notEqual(boss.shape,kind)
 S.hero.x+=8
 for(let t=0;t<85;t++)frame()
 assert.equal(damage,before+1)
 boss.hp=0;C.kill(boss);C.kill(boss);frame()
 assert(C.done(i));assert.equal(S.foes.length,0);assert(S.calmo)
 C.bind(data,data,save);frame()
 assert(!C.current)
 console.log(name,kind,'warning, contact, phase change, escape and restore passed')
}
assert.equal(loot,80);assert.equal(saves,15)


for(const [step,expected] of [[2,0],[5,2],[7,2],[13,5],[17,9]]){
 const data={step};C.bind(data,{},save)
 const site=C.sites[step];Object.assign(S.hero,{x:R.X+site[3],z:site[4],g:0})
 frame()
 const f=C.current.list[0]
 f.hp=40
 let sent=0
 R.party={damage(slot,v){sent=v}}
 C.hit(f,20,{})
 assert.equal(f.hp,40-expected);assert.equal(sent,20+expected)
 S.hero.x=0;frame();delete R.party
}
console.log('Combat perks and party damage passed')

 // Check close-range steering independently of attack timers.
 {
  const data={step:2};C.bind(data,{},save)
  Object.assign(S.hero,{x:R.X-31,z:-20})
  frame()
  const scout=C.current.list[1]
  Object.assign(scout,{x:S.hero.x+.35,z:S.hero.z,cd:2})
  frame()
  assert.ok(Number.isFinite(scout.x)&&Number.isFinite(scout.z))
  assert.equal(kit.FOES[scout.k].raca,'machine')
  assert.ok(S.foes.every(f=>f.riverUnit))
 }
