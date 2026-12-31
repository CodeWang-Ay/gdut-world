import {atlasTemplate,viewOptions} from '../../../packages/atlas/template.mjs'
import {build} from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
import {campus} from './campus.mjs'
import {fileURLToPath} from 'node:url'
process.chdir(path.dirname(path.dirname(fileURLToPath(import.meta.url))))
const file='龙洞校区'
const bundle=await build(viewOptions())
const license=fs.readFileSync(new URL('../LICENSE',import.meta.resolve('three')),'utf8')
const html=atlasTemplate().replace('/*BUNDLE*/',()=> '/* '+license+' */\n'+bundle.outputFiles[0].text.replaceAll('</script','<\\/script'))
fs.writeFileSync(file+'.html',html)
fs.writeFileSync('从正门出发.html',html.replace('<body>','<body data-walk>').replace('龙洞校区 · 广东工业大学三维校园','从正门出发 · 龙洞校区漫游'))
for(let [name,start] of [['从圆广出发','plaza'],['图书馆中庭','atrium']]){
 fs.writeFileSync(name+'.html',html.replace('<body>','<body data-walk="'+start+'">').replace('龙洞校区 · 广东工业大学三维校园',name+' · 龙洞校区室内漫游'))
}
if(!process.argv.includes('--view'))exportGLB(campus())
// Static GLB with independent, labelled meshes. No external maps, plugins or compression extensions.
function exportGLB(root){
 const doc={asset:{version:'2.0',generator:'Longdong Campus | Three.js',copyright:'Geodata © OpenStreetMap contributors (ODbL) https://www.openstreetmap.org/copyright'},scene:0,scenes:[{name:root.name,nodes:[]}],nodes:[],meshes:[],materials:[{name:'Campus • Vertex colors',doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.87}}],accessors:[],bufferViews:[],buffers:[]}
 const chunks=[];let length=0,triangles=0
 function push(a,componentType,type,n,extras={}){
   let b=Buffer.from(a.buffer,a.byteOffset,a.byteLength)
   const bufferView=doc.bufferViews.push({buffer:0,byteOffset:length,byteLength:b.length,target:n===1?34963:34962})-1
   chunks.push(b);length+=b.length
   if(length%4){chunks.push(Buffer.alloc(4-length%4));length+=4-length%4}
   return doc.accessors.push({bufferView,componentType,count:a.length/n,type,...extras})-1
 }
 for(let {name,geometry:g} of root.children){
    const p=g.attributes.position.array,c=g.attributes.color.array,i=g.index.array
    let lo=g.boundingBox.min.toArray(),hi=g.boundingBox.max.toArray()
    const translation=lo.map((a,j)=>j===1?0:Math.round((a+hi[j])*.5))
    let colors=new Uint8Array(p.length/3*4)
    for(let n=0;n<p.length;n++){
       p[n]-=translation[n%3]
       if(!Number.isFinite(p[n]))throw Error(name)
       if(n%3===0)colors.set([c[n],c[n+1],c[n+2],255],n/3*4)
    }
    g.computeBoundingBox()
    const POSITION=push(p,5126,'VEC3',3,{min:g.boundingBox.min.toArray(),max:g.boundingBox.max.toArray()})
    const COLOR_0=push(colors,5121,'VEC4',4,{normalized:true})
    let little=p.length/3<65535
    const indices=push(little?new Uint16Array(i):i,little?5123:5125,'SCALAR',1)
    const mesh=doc.meshes.push({name,primitives:[{attributes:{POSITION,COLOR_0},indices,mode:4,material:0}]})-1
    doc.scenes[0].nodes.push(doc.nodes.push({name,mesh,translation})-1);triangles+=i.length/3
 }
 doc.buffers.push({byteLength:length})
 let j=Buffer.from(JSON.stringify(doc))
 const jlen=Math.ceil(j.length/4)*4,b=Buffer.alloc(20,0),h=Buffer.alloc(8)
 b.write('glTF');b.writeUInt32LE(2,4);b.writeUInt32LE(28+jlen+length,8);b.writeUInt32LE(jlen,12);b.write('JSON',16)
 h.writeUInt32LE(length,0);h.writeUInt32LE(0x004e4942,4)
 const result=Buffer.concat([b,j,Buffer.alloc(jlen-j.length,32),h,...chunks])
 fs.writeFileSync(file+'.glb',result)
 console.log(doc.nodes.length+' meshes, '+triangles+' triangles')
}
