import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {computerHeight} from '../src/computerWalk.js'
import {computerAxis as axis,computerFloors,courtStart,courtEnd,crossing as path} from '../src/computerPlan.js'

const scene=new Group()
buildEngineeringQuad(scene)
scene.updateMatrixWorld(true)
function sightline(x,z,y,dx,dz){
  const dir=new Vector3(dx,0,dz),length=dir.length()
  return new Raycaster(new Vector3(x,y,z),dir.normalize(),.01,length).intersectObject(scene)[0]
}

test('工一二至八楼天井两侧回廊避开柱线、管道与楼梯，连接到东端',()=>{
  for(const y of computerFloors)for(const s of [-1,1]){
    const z=axis+s*6.15
    assert(!sightline(courtStart,z,y+1.62,courtEnd-courtStart,0))
    for(let x=courtStart;x<courtEnd;x+=.12)assert.equal(computerHeight(x,z,y,.235),y)
    if(y>computerFloors[0]){
      assert(sightline(path-6,z,y+.92,0,-s*2))
      assert.equal(computerHeight(path-6,axis+s*4.7,y,.235),null)
    }
  }
})

test('工一入口层只有廊架下的小径可以横穿两座花坛，上方是天井',()=>{
  const [base,upper]=computerFloors
  assert(!sightline(path,axis-6.15,base+1.62,0,12.3))
  for(let dz=-6.15;dz<=6.15;dz+=.1)assert.equal(computerHeight(path,axis+dz,base,.235),base)
  for(const x of [path-6,path+6])assert.equal(computerHeight(x,axis,base,.235),null)
  assert.equal(computerHeight(path,axis,upper,.235),null)
})
