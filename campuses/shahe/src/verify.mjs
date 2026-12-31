import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {inside} from './mesh.mjs'
import {name} from './profile.mjs'
import {entries,sites} from './sites.mjs'
import {boundary} from './layout.mjs'
import {stops,guideStep,choices,routes,makeNavigation,matchRoute} from './navigation.mjs'
import {campus} from './campus.mjs'
const file=fs.readFileSync(name+'.glb')
const {scene}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'')
const original=campus()
const extent=new Box3().setFromObject(scene)
assert.equal(scene.children.length,original.children.length)
let faces=0,vertices=0
for(let [i,obj] of scene.children.entries()){
  const {position:p,color:c}=obj.geometry.attributes,index=obj.geometry.index
  assert(p.count>0&&p.count===c.count&&index.count%3===0)
  const native=original.children[i].geometry
  assert.equal(index.count,native.index.count)
  let A=new Vector3(),B=new Vector3()
  for(let j=0;j<p.count;j++){
    A.fromBufferAttribute(p,j).add(obj.position)
    B.fromBufferAttribute(native.attributes.position,j)
    assert(A.distanceTo(B)<.0001)
    assert(c.getX(j)===native.attributes.color.getX(j)&&c.getY(j)===native.attributes.color.getY(j)&&c.getZ(j)===native.attributes.color.getZ(j))
  }
  for(let j=0;j<index.count;j++)assert(index.array[j]<p.count&&index.array[j]===native.index.array[j])
  faces+=index.count/3; vertices+=p.count
}
const trees=original.userData.trees
assert(trees.every(([x,z])=>inside([x,z],boundary)))
console.log({objects:scene.children.length,faces,vertices,trees:trees.length,bounds:extent.getSize(new Vector3()).toArray()})

for(const [title,start] of entries){
  const html=fs.readFileSync(title+'.html','utf8')
  assert(html.includes('<h1>'+name+'</h1>'))
  assert(!html.includes('{{name}}'))
  if(start)assert(html.includes('<body data-walk="'+start+'">'))
}
const nav=makeNavigation(original)
assert.equal(Object.keys(stops).length,sites.length)
let errors=0
function issue(...details){console.error(...details);errors++}
for(const [name,pose] of Object.entries(stops)){
  const [x,z,_,__,h]=pose,p=nav.spawn(pose)
  const dist=Math.hypot(p.x-x,p.z-z)
  if(dist>.02||h!=null&&Math.abs(p.y-h)>.25)issue('Spawn',name,p,pose)
}
const walker=nav.spawn(stops.gate)
assert.equal(choices(walker)[0]?.route,routes[0])
const length=Math.hypot(walker.x-routes[0].path[1][0],walker.z-routes[0].path[1][1])+5
const dx=-Math.sin(walker.yaw)*length,dz=-Math.cos(walker.yaw)*length
const target=[walker.x+dx,walker.z+dz]
nav.move(walker,dx,dz)
assert(Math.hypot(walker.x-target[0],walker.z-target[1])<.05,'从正门直走遇到阻挡')
for(const dt of [1/60,.13])for(const route of routes){
  let [x,z]=route.path[0],p=nav.spawn([x,z,0,0])
  const g=matchRoute(p,route)
  if(!g){issue('Cannot start',route.title,p);continue}
  let last=Infinity,stuck=0
  for(let k=0;k<15000;k++){
    const step=guideStep(p,g,dt>.1)
    if(step.dist<.115)break
    nav.move(p,step.vx*dt,step.vz*dt)
    if(step.dist>=last-1e-5)stuck++
    else stuck=0
    last=step.dist
    if(k===14999||stuck>12){issue(route.title,g.i,route.path[g.i],p,dt);break}
  }
}

assert.equal(errors,0)
console.log(name,sites.length+' 个地点、双向导览、'+entries.length+' 个离线页面、GLB 校验通过')
