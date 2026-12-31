import {test} from 'node:test'
import assert from 'node:assert/strict'
import {movementInput,keyCode,movePlayer,moveFreeFlight} from '../src/movement.js'

test('a tap between frames makes a single short step and then stops',()=>{
  const keys=movementInput()
  keys.press(1,'KeyW')
  keys.release(1)
  const p={x:0,z:83,yaw:0}
  for(let i=0;i<30;i++){
    const {x,z}=keys.sample(.016)
    movePlayer(p,x,z,3.95*.016,()=>true)
  }
  assert(p.z>82.3&&p.z<82.5)
  assert.deepEqual(keys.sample(.016),{x:0,z:0})
})
test('arrow and WASD can be released independently, blur cancels all sources',()=>{
  const keys=movementInput()
  assert.equal(keyCode({key:'w'}),'KeyW')
  assert.equal(keys.direction('ArrowUp'),'KeyW')
  keys.press('ArrowUp',keys.direction('ArrowUp'))
  keys.press('KeyW','KeyW')
  keys.release('KeyW')
  keys.sample(.2)
  assert.equal(keys.sample(.016).z,-1)
  keys.clear()
  assert.equal(keys.sample(.016).z,0)
})
test('pressed keys and pointer cancellation stop cleanly',()=>{
  const keys=movementInput()
  keys.press(5,'KeyD')
  keys.release(5,true)
  assert.equal(keys.sample(.016).x,0)
  keys.press(8,'KeyS')
  for(let i=0;i<30;i++)assert.equal(keys.sample(.016).z,1)
  keys.release(8)
  assert.equal(keys.sample(.016).z,0)
})
test('a drone tap moves at most one 60 Hz frame, even at full boost on a slow device',()=>{
  for(const dt of [.14,.015,1/144]){
    const keys=movementInput()
    keys.press('KeyW','KeyW')
    keys.release('KeyW')
    let distance=0
    for(let i=0;i<5;i++)distance-=keys.sample(dt,1/60).z*84*dt
    assert(Math.abs(distance-1.4)<1e-6)
    keys.press('KeyW','KeyW')
    assert.equal(keys.sample(.14,1/60).z,-1)
    keys.release('KeyW')
    assert.equal(keys.sample(.14,1/60).z,0)
  }
})
test('forward follows camera and cannot jump past a barrier',()=>{
  const p={x:0,z:83,yaw:Math.PI/2}
  movePlayer(p,0,-1,4,x=>x>=-2||x< -2.3)
  assert(p.x>=-2&&p.x< -1.8)
  assert.equal(p.z,83)
})

test('free flight keeps altitude and horizontal speed independent of pitch',()=>{
  for(const pitch of [-1.52,-.48,0,.8,1.52])for(const speed of [22,48]){
    const p={x:500,y:26,z:500,pitch,yaw:Math.PI/2}
    for(let i=0;i<120;i++)moveFreeFlight(p,0,-1,0,speed/60,1.8)
    assert.equal(p.y,26)
    assert(Math.abs(p.x-(500-2*speed))<1e-8)
    moveFreeFlight(p,0,1,0,speed,1.8)
    moveFreeFlight(p,1,0,0,speed,1.8)
    assert.equal(p.y,26)
    assert(Math.abs(p.x-(500-speed))<1e-8)
    assert.equal(p.z,500-speed)
  }
})

test('free flight can climb and descend while moving, within altitude limits',()=>{
  const p={x:500,y:26,z:500,pitch:-1.2,yaw:0}
  moveFreeFlight(p,0,-1,1,10,3)
  assert.equal(p.y,36.8)
  moveFreeFlight(p,0,-1,-1,10,3)
  assert(Math.abs(p.y-26)<1e-8)
  moveFreeFlight(p,0,0,-1,100,3)
  assert.equal(p.y,3)
  moveFreeFlight(p,0,0,1,2000,3)
  assert.equal(p.y,1800)
})
