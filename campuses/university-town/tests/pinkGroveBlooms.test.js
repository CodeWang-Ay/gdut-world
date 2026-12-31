import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3,Matrix4,PerspectiveCamera,Frustum} from 'three'
import {pinkTrees,groveGround,groveView,groveStart,grovePath,clearance} from '../src/pinkGrovePlan.js'
import {groveTrunk,growCrown} from '../src/pinkGroveStructure.js'
import {buildCloseBlooms} from '../src/pinkGroveBlooms.js'

function groveFlowers(){
  const flowers=[]
  for(const tree of pinkTrees)growCrown(groveTrunk(tree),()=>{},()=>{},f=>flowers.push(f))
  return flowers
}

test('教六 · 花球只长在枝梢，保留裸枝和半开花序',()=>{
  for(const tree of pinkTrees){
    const trunk=groveTrunk(tree),tips=new Set(),heads=[]
    assert(trunk.anchor.y>trunk.wash.y&&trunk.fork.y>trunk.anchor.y)
    growCrown(trunk,(path,radii)=>{
      assert.equal(path.length,radii.length)
      assert(path.every((p,i)=>!i||p.distanceTo(path[i-1])>0))
    },(start,end)=>tips.add(end),head=>heads.push(head))
    assert(heads.length>0&&heads.length<tips.size)
    assert(heads.some(f=>f.size<.2)&&heads.some(f=>f.size>.25))
    for(const f of heads){
      assert(tips.has(f.p)&&f.size>0&&f.size<.6)
      assert(f.p.y>trunk.anchor.y)
    }
  }
})

test('教六 · 距离切换只实例化视点附近的立体花，返回原处位置保持不变',()=>{
  const flowers=groveFlowers(),group=new Group(),update=buildCloseBlooms(group,flowers)
  const eye=new Vector3(),matrix=new Matrix4()
  function visible(x,z,range){
    eye.set(x,groveGround(x,z)+1.62,z)
    update(eye,range)
    const expected=flowers.filter(f=>f.p.distanceToSquared(eye)<=range*range)
    const result=[]
    for(const mesh of group.children){
      assert.equal(mesh.visible,mesh.count>0)
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,matrix)
        const p=new Vector3().setFromMatrixPosition(matrix)
        assert(p.distanceTo(eye)<=range+.0001)
        result.push(p.toArray())
      }
    }
    assert.equal(result.length,expected.length)
    return result
  }
  const initial=visible(1071,432,6.4)
  assert(initial.length>0&&initial.length<flowers.length/5)
  assert(visible(1056,436,6.4).length>0)
  assert.deepEqual(visible(1200,560,0),[])
  assert.deepEqual(visible(1071,432,6.4),initial)
})

test('教六 · 林下视角均在步道上，仰视时保留视野内的花朵',()=>{
  assert.equal(groveView(null),groveStart)
  const flowers=groveFlowers(),group=new Group(),update=buildCloseBlooms(group,flowers)
  const camera=new PerspectiveCamera(63,16/9,.045,540),frustum=new Frustum()
  for(const view of ['walk','sun','flowers']){
    const {x,z,ground,yaw,pitch,firstPerson}=groveView(view)
    assert(firstPerson&&clearance(x,z,grovePath)<1.1)
    camera.position.set(x,ground+1.62,z)
    camera.rotation.set(pitch,yaw,0,'YXZ')
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    update(camera.position,6.4,frustum)
    const near=flowers.filter(f=>f.p.distanceTo(camera.position)<=6.4)
    const count=group.children.reduce((n,mesh)=>n+mesh.count,0)
    assert(count>0&&count<near.length)
    assert(count>=near.filter(f=>frustum.containsPoint(f.p)).length)
  }
})
