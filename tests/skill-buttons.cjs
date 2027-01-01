const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(require.resolve('../'+f),'utf8')
const hud=read('j3.js'),game=read('j4.js')
const slot=()=>({handlers:{},classList:{add(){},remove(){}},setPointerCapture(){},
 addEventListener(k,f){this.handlers[k]=f},
 send(type,button=0){this.handlers[type]({type,button,pointerId:1,preventDefault(){}})}})
const SL={},window={addEventListener(){}}
for(const s of ['atk','forte','parry','skill','dash','pocao'])SL[s]={e:slot()}
let active=true,tonics=0
const api={hudDown:()=>active,usa:()=>tonics++}
const src=game.slice(game.indexOf('const ent={},entV={}'),game.indexOf('function mudou(tipo)'))+
 'api.ent=ent;api.borda=borda;{'+hud.slice(hud.indexOf('const solto={},ent='),hud.indexOf('if(SL.atk){const a=SL.atk.e'))
vm.runInNewContext(src+'}',{SL,api,window,toq:false,modo:'jogo'})
for(const [s,{e}] of Object.entries(SL)){
 e.send('pointerdown',2)
 assert.equal(tonics,0)
 assert.ok(!api.ent[s])
 e.send('pointerdown')
 if(s==='pocao'){assert.equal(tonics,1);continue}
 assert.equal(api.ent[s],true)
 e.send('pointerup')
 assert.equal(api.ent[s],false)
 assert.equal(api.borda[s],1)
 api.borda[s]=0
 e.send('pointerdown')
 e.send('lostpointercapture')
 assert.equal(api.ent[s],false)
}
active=false
SL.atk.e.send('pointerdown')
assert.equal(api.ent.atk,false)
assert.equal(api.ent.corre,false)
console.log('HUD taps, release, lost capture, blocked input and tonic passed')

const sim=read('j1.js')
const queue=sim.slice(sim.indexOf("for(const a of ACTS)if(inp[a]&&!(h.buf"),sim.indexOf("if(h.bolaT>0)h.bolaT-="))
for(const a of ['parry','skill','dash']){
 const h={mv:'nh',rec:.39,cd:[0,0]}
 vm.runInNewContext(queue,{ACTS:[a],inp:{[a]:true},h,S:{},HERO:{buffer:.16},dt:1/60,tec:()=>true})
 assert.equal(h.buf.a,a)
 assert.ok(a==='dash'?h.buf.t===.16:h.buf.t>h.rec)
}
console.log('Ice Thrust recovery queues Q/R and leaves dash timing intact')
