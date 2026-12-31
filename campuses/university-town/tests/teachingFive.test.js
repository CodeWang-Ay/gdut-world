import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {buildInnovationValley} from '../src/innovationValley.js'
import {buildFlightCollision} from '../src/flightCollision.js'

test('教五 has west and south signs and an open route past the stair tower',()=>{
  const scene=new Group(),valley=buildInnovationValley(scene)
  const signs=[]
  scene.traverse(obj=>{
    if(obj.name==='教 5 · 屋顶楼号'){
      assert(Math.abs(obj.position.y-16)<.1)
      signs.push(obj.getWorldDirection(new Vector3()))
    }
  })
  assert.equal(signs.length,2)
  assert(signs.some(v=>v.x<-.99)&&signs.some(v=>v.z>.99))
  assert(valley.blocked(1031,632,.35))
  assert(valley.blocked(1036.45,638.1,.35))
  for(let x=1025;x<=1040;x+=.25)assert(!valley.blocked(x,636.5,.4))
  for(let z=628.5;z<=636.5;z+=.25)assert(!valley.blocked(1026.85,z,.4))
})

test('创谷 west frontage faces the avenue and keeps the planted gap and bike racks passable',()=>{
  const scene=new Group(),valley=buildInnovationValley(scene)
  const sign=scene.getObjectByName('工大创谷 · 西立面创新创业学院')
  assert(sign.getWorldDirection(new Vector3()).x<-.99)
  assert(sign.position.z>520&&sign.position.z<539&&sign.position.y>12&&sign.position.y<16)
  for(const z of [604,616])assert(valley.blocked(1023.55,z,.235))
  assert(valley.blocked(1021,552.2,.235))
  for(const [x,z] of [[1019.5,544],[1018.5,556],[1033,542],[1037,550]]){
    assert(!valley.blocked(x,z,.235))
    assert(!valley.courtyardTrees.some(t=>t.x===x&&t.z===z))
  }
  for(let z=589;z<=622;z+=.25)assert(!valley.blocked(1021.35,z,.235))
  for(let x=1017;x<=1031;x+=.25)assert(!valley.blocked(x,568,.235))
  const fly=buildFlightCollision(scene)
  for(const z of [540,551,562])for(const y of [2,4,8,10.32,12,16]){
    const eye={x:1015,y,z}
    fly(eye,20,0,0)
    assert.equal(eye.x,1035)
  }
})
