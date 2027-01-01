const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(require.resolve('../'+f),'utf8')
const ui=read('j3.js'),flags=read('j1.js').split('\n').find(s=>s.startsWith('root.Liga=root.Liga||'))
assert.doesNotMatch(ui,/Founder pieces, a quest and a Discord role|lem\.id='pts'|rh-versao-vista|rh-novidades|The guild lends you a pony|Practice duels are open|Practice your new class|follow the gold pin/)
assert.doesNotMatch(flags,/\b(?:passeSite|temporada|fundador|novato|evoaviso|indica|montaria2|skinInv):1\b/)
assert.match(ui,/if\(s===undefined&&root.LofiRiver\)return root.LofiRiver.goal\(\)/)
const LofiRiver={story:{journal:()=>Array(19)}}
const src=read('river-ui.js')
vm.runInNewContext(src.slice(src.indexOf('LofiRiver.profileLabel=')),{LofiRiver,Regras:{tetoDe:()=>50,falta:()=>363},RiverArt:{sprite:()=>''}})
for(const nv of [1,2,5,50]){
 const f={nome:'Scout <img>',nv,xp:17,pts:8,threeKnocks:{step:19}}
 const html=LofiRiver.profilePanel(f,{hp:30,max:110})
 assert.match(html,/Scout &lt;img&gt;/)
 assert.match(html,/30 \/ 110/)
 assert.match(html,/3 \/ 3 learned/)
 assert.equal(html.includes('Unlocked'),nv>=2)
 assert.doesNotMatch(html,/Novice|attribute point|class quest|skill point|Founder Pass|undefined/i)
 assert.equal(f.pts,8)
}
console.log('River profiles, saved points, quest fallback and promotion removal passed')
