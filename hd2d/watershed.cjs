// Coordinates use the same X/Z and metre scale as the two playable sheets.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const dir=__dirname
const tools=process.env.HD2D_SCRIPTS||path.resolve(dir,'../../hd2d-world-builder/skills/hd2d-world-builder/scripts')
const runs=[
 // area, axis, centre, half width, material, [station,elevation] pairs
 ['Dry Bend • headgate','z',-32,1.54,'ice',[[-31,14.9],[-29,14.9],[-26.5,13.1],[-25.5,13.1],[-23,11.3],[-20,11.3]]],
 ['Dry Bend • lower switch','z',-32,1.54,'ice',[[-20,11.3],[-16.8,11.3],[-13.6,8.9],[-12.4,8.9],[-9.2,6.5],[-6,6.5]]],
 ['Pine Woods • timber trail','z',6,1.36,'pine',[[-18,11.3],[-16.6,11.3],[-13.6,8.9],[-12.4,8.9],[-9.4,6.5],[-8,6.5]]],
 ['Mirror Lake • lakeside trail','x',-18.9,1.52,'trail',[[8,11.3],[20,11.3]]],
 ['Bottle Line • sorting road','x',21.4,1.28,'trail',[[-32.2,6.5],[-23.2,6.5]]],
 ['Low Tide • old towpath','z',18.55,1.48,'port',[[16,6.5],[18,6.5],[20.5,4.4],[21.5,4.4],[24,2.2],[25,2.2],[27.5,0],[29,0]]],

]
const world={version:1,name:'Three Knocks • Watershed paths',player:{height:1.8,radius:.38,step:.5},floors:[],solids:[],lights:[],spots:[],camera:{pitch:39,fov:30,distance:25,lift:1,ahead:0}}
const routes=[]
for(const [name,axis,c,w,style,points] of runs){
 const xy=(t,v)=>axis==='x'?[t,v]:[v,t]
 const route=points.map(([t,y])=>[...xy(t,c),y])
 route[0][axis==="x"?0:1]+=.48;route.at(-1)[axis==="x"?0:1]-=.48
 routes.push(route,route.slice().reverse())
 world.spots.push([name,...route[0]])
 points.slice(1).forEach(([b,end],i)=>{
  const [a,y]=points[i],[x,z]=xy(a,c-w),[X,Z]=xy(b,c+w)
  world.floors.push({name:name+' '+(i+1),x,z,X,Z,y,tint:({ice:'b7c8d6',pine:'946443',trail:'c7a17b',port:'bb9371'})[style],...y===end?{}:{type:'stairs',axis,end}})
 })
}
const dst=path.join(dir,'watershed')
fs.mkdirSync(dst,{recursive:true})
for(const [key,data] of Object.entries({world,routes}))fs.writeFileSync(path.join(dst,key+'.json'),JSON.stringify(data,null,2))
const source=path.join(dst,'world.json')
for(const [file,...args] of [['check-world',source],['check-views',source,'--route','all']])cp.execFileSync(process.execPath,[path.join(tools,file+'.mjs'),...args],{stdio:'inherit'})
if(process.argv[2])cp.execFileSync(process.execPath,[path.join(tools,'blockout.mjs'),source,path.resolve(process.argv[2])],{stdio:'inherit'})
fs.writeFileSync(path.join(dir,'profile.js'),'globalThis.riverProfiles='+JSON.stringify(runs)+';\n')

