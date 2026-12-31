import test from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,Color,Group,Matrix4,MeshBasicMaterial} from 'three'
import {InstanceBatch,sharedPaint} from '../src/materials.js'
import {hallKit} from '../src/campusHallKit.js'

test('实例矩阵扩容后维持变换、挤压、颜色和原有实例顺序',()=>{
  const batch=new InstanceBatch(new BoxGeometry(),new MeshBasicMaterial())
  const expected=[],colors=[],pose=new Matrix4()
  for(let i=0;i<513;i++){
    pose.makeRotationY(i*.27).setPosition(i/3,1.5,-i)
    pose.elements[9]=i/17
    const color=i%2?'#ff6222':0x34b3ad
    expected.push(...pose.elements)
    colors.push(...new Color(color).toArray())
    batch.add(pose,color)
  }
  const mesh=batch.mesh()
  assert.equal(mesh.count,513)
  assert.deepEqual(mesh.instanceMatrix.array,new Float32Array(expected))
  assert.deepEqual(mesh.instanceColor.array,new Float32Array(colors))
  const plain=new InstanceBatch(mesh.geometry,mesh.material,false)
  plain.add(pose)
  assert.equal(plain.mesh().instanceColor,null)
})

test('相同图源保留各自纹理变换，最后一个使用者释放后可重新绘制',t=>{
  const previous=globalThis.document
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document})
  globalThis.document={createElement:()=>({getContext:()=>({})})}
  let paints=0
  const tile=(size=32,color='red')=>sharedPaint(['tile',color],size,32,()=>paints++)
  const a=tile(),b=tile()
  a.repeat.set(2.5,2.5)
  assert.equal(a.source,b.source)
  assert.equal(b.repeat.x,1)
  assert.notEqual(tile(16).source,a.source)
  assert.notEqual(tile(32,'blue').source,a.source)
  assert.equal(paints,3)
  a.dispose()
  a.dispose()
  const c=tile()
  assert.equal(c.source,b.source)
  b.dispose()
  c.dispose()
  assert.notEqual(tile().source,a.source)
  assert.equal(paints,4)
})

test('建筑标识按字样、字号与配色共用画布，位置独立',t=>{
  const previous=globalThis.document
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document})
  const context=new Proxy({},{get:()=>()=>{}})
  globalThis.document={createElement:()=>({getContext:()=>context})}
  const sign=(x,title,bg,scale=1)=>{
    const k=hallKit(new Group(),'入口',0,0,scale)
    k.sign(x,1,0,1,1,0,title,'',bg)
    k.finish()
    return k.group.children[0]
  }
  const a=sign(0,'一楼'),b=sign(1,'一楼')
  assert.equal(a.material.map.source,b.material.map.source)
  assert.notEqual(a.geometry.attributes.position.getX(0),b.geometry.attributes.position.getX(0))
  for(const other of [sign(0,'二楼'),sign(0,'一楼','#ffff00'),sign(0,'一楼',undefined,.5)]){
    assert.notEqual(a.material.map.source,other.material.map.source)
  }
})
