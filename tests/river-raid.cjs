const assert=require('node:assert/strict')
let t=20834*86400000
Date.now=()=>t
global.window={}
global.LofiRiver={X:6400,raft:{active:false},level:()=>0,campaign:{},story:{note(){}}}
const S={hero:{x:6431,z:35,g:0},foes:[],ganha(){}},f={ouro:0}
global.Regras={REGIOES:{}}
global.__jogo={S,ficha:f}
require('../river-runs.js')
require('../lofi-combat.js')
const R=LofiRiver,L=R.runs,C=R.combat
const K={FOES:{jelly:{}},spawn(k,x,z){let u={k,x,z,r:.5,kx:0,kz:0};S.foes.push(u);return u},turn:()=>0,bound(){}}
const data={step:19}
L.bind(f,data,null,()=>{})
C.bind(data,{},()=>{})
const frame=()=>C.step(S,1/60,K)
let hp=1800
global.fetch=async(_,opts)=>({ok:true,json:async()=>({hour:t/3600000,clean:34,hp:Math.max(0,hp-JSON.parse(opts.body).damage)})})
const sync=async()=>{L.draw(S.hero,0);await new Promise(r=>setImmediate(r))}
;(async()=>{
 await sync();frame()
 assert.equal(C.current.run.event,true)
 const boss=C.current.list[0]
 assert.equal(boss.hp,1800)
 C.hit(boss,25,{})
 await sync();frame()
 assert(boss.hp<1800&&boss.hp>0)
 hp=10
 C.hit(boss,25,{})
 await sync();frame()
 assert.equal(L.state.bag.core,3)
 assert.equal(f.ouro,110)
 frame();assert(!C.current)
 assert.equal(L.trapped,true)
 const rescue={x:6412,z:-17.32}
 assert.match(L.near(rescue).doIt(),/Yak freed/)
 assert.equal(L.trapped,false)
 assert.equal(L.near(rescue),undefined)
 t+=601000;assert(L.trapped)
 console.log('Raid shared health, once-only reward and wildlife rescue passed')
})()
