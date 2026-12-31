import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {boundary,inside,close,howFar} from './mesh.mjs'
import {campus} from './campus.mjs'
const file=fs.readFileSync('龙洞校区.glb')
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
    assert(c.getX(j)===native.attributes.color.getX(j))
  }
  for(let j=0;j<index.count;j++)assert(index.array[j]<p.count)
  faces+=index.count/3; vertices+=p.count
}
const trees=original.userData.trees
assert(trees.every(([x,z])=>inside([x,z],boundary)))
let worst=0
for(let p of original.children){
  if(!p.name.startsWith('校道 ·'))continue
  const t=p.geometry.attributes.position
  for(let i=0;i<t.count;i++){
    const v=[t.getX(i),t.getZ(i)]
    if(!inside(v,boundary))worst=Math.max(worst,howFar(v,close(boundary)))
  }
}
assert(worst<=.01, 'Road overhang '+worst)
console.log({objects:scene.children.length,faces,vertices,trees:trees.length,bounds:extent.getSize(new Vector3()).toArray(),maxRoadOverhang:worst})
