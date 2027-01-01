const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const source=file=>fs.readFileSync(require.resolve('../'+file),'utf8')
class Element{
 style={setProperty(){}}
 children=[]
 classList={add(){}}
 querySelector(){return null}
 querySelectorAll(){return []}
 append(child){this.children.push(child)}
}
const R={X:1000}
const env=vm.createContext({RiverArt:{taskIcon:i=>i,face:String},LofiRiver:R,document:{getElementById(){return new Element()},createElement(){return new Element()},addEventListener(){} }})
vm.runInContext(source('lofi-story.js'),env)
const ui=source('river-ui.js')
vm.runInContext(ui.slice(ui.indexOf(' function journal('),ui.indexOf(' function styleMenu('))+';function fill(){};const R=LofiRiver',env)
R.goal=()=>null
for(let step=0;step<=19;step++){
 R.story.bind({}, {step},()=>true)
 const panel=new Element()
 env.journal(panel)
 assert.equal(panel.children.length,1)
 const content=panel.children[0].children
 assert.equal(content[4].children.length,7)
 assert.equal(content[6]?.children.length||0,step)
}
console.log('Journal renders 7 route segments and completed tasks for all 20 save states')
env.RiverArt.sprite=i=>'<i>'+i+'</i>'
vm.runInContext(source('lofi-combat.js'),env)
vm.runInContext(ui.slice(ui.indexOf('LofiRiver.fieldJournal=')),env)
for(let step=0;step<=19;step++){
 const page=R.fieldJournal({step})
 assert(page.includes([4,7,9,15,18].filter(i=>step>=i).length+'/5 stretches'))
 assert.equal(page.includes('Home again'),step===19)
 assert.equal(page.includes('River fry'),step>=5)
 assert(!page.includes('undefined'))
}
const partial=R.fieldJournal({step:2,scrapped:2,catchMask:21,returned:true})
assert(partial.includes('Active · 1/3 units down'))
assert(partial.includes('3/5 bottles'))
assert(!R.fieldJournal({}).includes('Intake plough'))
assert(R.fieldJournal({step:19,returned:true,scrapped:32767}).includes('Shelter built'))
console.log('Field Journal passed for all stages, partial fights, raft pickup masks and shelter')
