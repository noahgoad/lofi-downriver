const assert=require('node:assert/strict'), fs=require('node:fs'),vm=require('node:vm')
const env=vm.createContext({Image:class{}})
const source=f=>fs.readFileSync(require.resolve('../'+f),'utf8')
vm.runInContext(source('river-art.js'),env)
vm.runInContext(source('river-loadout.js'),env)
const art=env.RiverArt
const ids=source('j3.js').split('\n').filter(l=>/^\['i-(hab[23]?|armas2?|pecas|alto2?|forja)'/.test(l)).flatMap(l=>l.match(/(?:arma:[a-z]+:\d+|hab:\w+|at:\w+|pas:\w+|mest:\w+|corpo:\d+|cabeca:\d+|botas:\d+|anel:\d+)/g)||[])
function valid(i){return Number.isInteger(i)&&i>=0&&i<113}
assert(ids.length>100)
const missing=ids.filter(id=>!valid(art.icon(id)))
console.log(ids.length,'ids checked. Unmapped:',missing)
assert.deepEqual(missing,[])
for(let i=0;i<19;i++)assert(valid(art.taskIcon(i)))

