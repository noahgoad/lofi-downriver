// Compile the validated plaza into compact data for the existing instanced renderer.
const fs=require('node:fs'), path=require('node:path');
const world=require('./world.json'),routes=require('./routes.json')
const stalls=world.solids.filter(s=>s.kind==='house').map(s=>[(s.x+s.X)/2,(s.z+s.Z)/2,s.name])
const lights=world.lights.map(l=>[l.x,l.z,l.y])
const stairs=world.floors.filter(f=>f.type==="stairs")
const segments=routes.flatMap(r=>r.slice(1).map((p,i)=>[...r[i].slice(0,2),...p.slice(0,2)]))
fs.writeFileSync(path.join(__dirname,'court.js'),'globalThis.yetiCourt='+JSON.stringify({stalls,lights,segments,stairs})+';\n')
