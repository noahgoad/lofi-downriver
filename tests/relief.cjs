const assert=require('node:assert/strict')
require('../hd2d/relief.js')
require('./terrain.cjs')
const {village,valley}=LofiRelief
let peak=0,wet=0
for(let x=-50;x<=50;x+=.25)for(let z=-50;z<=50;z+=.25){
 const y=valley(x,z)
 assert(Number.isFinite(y)&&y>=0)
 peak=Math.max(peak,y)
 if(LofiRiver.f.agua(x,z)>0){assert.equal(y,0,'wet '+x+','+z);wet++}
}
assert(peak>1&&wet>0)
for(let x=-20;x<=20;x+=.5)for(let z=14;z<=66;z+=.5)assert.equal(village(x,z),0)
console.log({peak,wet})
