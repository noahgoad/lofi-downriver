const assert=require('node:assert/strict')
let t=20834*86400000
Date.now=()=>t
const f={ouro:200},S={hero:{x:6369,z:-21,g:0},foes:[],ganha(x){this.xp=(this.xp||0)+x}}
global.__jogo={ficha:f,S}
global.Regras={REGIOES:{}}
const R=global.LofiRiver={X:6400,level:()=>0,story:{note(){}},campaign:{down:false},raft:{active:false}}
require('../river-runs.js')
require('../lofi-combat.js')
const kit={FOES:{jelly:{}},spawn(k,x,z){let m={k,x,z,r:.5,kx:0,kz:0};S.foes.push(m);return m},turn:()=>0,bound(){}}
const runs=R.runs,C=R.combat,frame=()=>C.step(S,1/60,kit)
const data={step:19},save=()=>true
runs.bind(f,data,{},save);C.bind(data,{scrapped:32767},save)
frame();assert(C.current.run.boss)
for(const m of C.current.list.slice(1))C.kill(m)
C.kill(C.current.list[0]);frame();frame()
assert(!C.current);assert.equal(data.scrapped,32767)
assert.equal(runs.state.bag.core,1)
assert.equal(f.ouro,247)
t+=181000;frame();assert(!C.current.run.boss)
for(const m of C.current.list)C.kill(m)
frame();frame();assert(!C.current)
t+=1800000;frame();assert(C.current.run.boss)
const p={x:6400-28.68,z:-21.9}
runs.near(p).doIt();assert(!runs.near(p));t+=61000;runs.near(p).doIt()
const start=f.ouro
runs.act('job','trash');runs.act('job','trash')
assert.equal(f.ouro,start+30)
runs.act('craft','steel');assert.equal(runs.state.bag.steel,1)
runs.act('craft','gear');assert.equal(runs.state.bag.core,0)
runs.act('supply','net')
runs.launch();runs.trip.mask=31;const before=f.ouro;runs.landed();runs.landed()
assert.equal(f.ouro,before+33)
const old=JSON.parse(JSON.stringify(data));runs.bind(f,data,old,save)
assert(!runs.near(p));assert.equal(runs.state.bag.gear,1)
t+=86400000;assert(runs.near(p));assert.equal(runs.pollution(0),100)
assert.equal(runs.act('job','trash'),'Finish the task first')
console.log('Repeat patrols, respawns, non-repeating story, work, recipes, raft, save, daily rollover passed')

