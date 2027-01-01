const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(require.resolve('../j1.js'),'utf8')
const scope={caiu(n,e){throw e}}
vm.runInNewContext(src.slice(0,src.indexOf('}catch(e){caiu("teclas.js"'))+'}catch(e){throw e}',scope)
const t=scope.Teclas
for(const profile of [{},{teclas:{fala:['KeyJ'],atk:['Mouse0','KeyF']}},{teclas:{forte:['Mouse2','KeyU'],e:['KeyE']}}]){
 t.le(profile)
 assert.equal(t.canon('KeyE'),'Mouse2')
 assert.equal(t.canon('KeyR'),'KeyE')
 assert.equal(t.mouse(2),0)
 assert.equal(t.canon('Mouse2'),'')
 assert.equal(t.nome('RMB'),'E')
 assert.equal(t.nome('E'),'R')
 assert.equal(t.poe('e',0,'Mouse2'),false)
 assert.equal(t.poe('e',0,'KeyQ'),true)
 t.le(profile)
 assert.equal(t.canon('KeyQ'),'KeyE')
 t.padrao('tec')
 assert.equal(t.canon('KeyR'),'KeyE')
}
console.log('E, R, no right-click, custom rebind and defaults passed')
