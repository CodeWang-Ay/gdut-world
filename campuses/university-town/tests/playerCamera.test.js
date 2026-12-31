import test from 'node:test'
import assert from 'node:assert/strict'
import {thirdPersonCamera,walkPitch,inspection,changeInspection,stepInspection,inspectionCamera} from '../src/playerCamera.js'

test('third-person camera sits behind the player and aims at the head',()=>{
  for(const [yaw,pitch] of [[0,0],[Math.PI/2,-.2],[Math.PI,.1],[-1.1,-.7]]){
    const p={x:12,z:-7,ground:3,yaw,pitch}
    const camera=thirdPersonCamera(p,{distance:3.2,height:1.55})
    assert.equal(camera.aerial,false)
    assert.equal(camera.yaw,yaw)
    assert.equal(camera.pitch,pitch)
    const anchor=[p.x,p.ground+1.55,p.z]
    assert.ok((anchor[0]-camera.x)**2+(anchor[1]-camera.y)**2+(anchor[2]-camera.z)**2>10)
    const forward=[-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)]
    const look=[anchor[0]-camera.x,anchor[1]-camera.y,anchor[2]-camera.z]
    const distance=Math.hypot(...look)
    assert.ok(Math.abs(distance-3.2)<1e-9)
    for(let i=0;i<3;i++)assert.ok(Math.abs(look[i]-forward[i]*3.2)<1e-9)
  }
})

test('looking steeply upward keeps the walking camera above the current floor',()=>{
  const camera=thirdPersonCamera({x:0,z:0,ground:5,yaw:0,pitch:1.4},{distance:3.2,height:1.55})
  assert.equal(camera.pitch,walkPitch[1])
  assert.ok(camera.y>5)
  assert.ok(camera.z>0)
  const inside=thirdPersonCamera({x:1,z:2,ground:0,yaw:Math.PI/2,pitch:.4},{distance:2.05,height:1.45})
  assert.ok(inside.x>1&&inside.y>0)
})

test('the orbit follows a moving subject through a full turn without steering it',()=>{
  for(const kind of [null,'bike','car']){
    const p={x:30,z:30,ground:1,yaw:.3,pitch:0},state=inspection(kind,1.6,true)
    const start=state.angle
    for(let i=0;i<240;i++){
      p.z-=.1
      stepInspection(state,.1)
      const camera=inspectionCamera(p,state,thirdPersonCamera(p),()=>1)
      const d=Math.hypot(camera.x-p.x,camera.z-p.z)
      assert(Math.abs(camera.x-p.x-d*Math.sin(camera.yaw))<1e-8)
      assert(Math.abs(camera.z-p.z-d*Math.cos(camera.yaw))<1e-8)
      assert.equal(p.yaw,.3)
    }
    assert(Math.abs(state.angle-start-2*Math.PI)<1e-8)
    changeInspection(state,.4,.3,-.3)
    const angle=state.angle
    stepInspection(state,.1)
    assert.equal(state.angle,angle)
    assert(!state.auto)
  }
})

test('inspection avoids walls, ground and indoor ceilings and returns along the short arc',()=>{
  const p={x:0,z:0,yaw:0,pitch:0,ground:4},follow=thirdPersonCamera(p)
  const state=inspection(null,1.7)
  const wall=inspectionCamera(p,state,follow,(x,z)=>z>1?null:4)
  assert(wall.z<=1)
  changeInspection(state,0,-4,3)
  assert(inspectionCamera(p,state,follow,()=>4).y>4.1)
  changeInspection(state,2*Math.PI-.3,4)
  assert(inspectionCamera(p,state,follow,()=>4,true).y<=6.681)
  state.returnTime=.275
  const mid=inspectionCamera(p,state,follow,()=>4)
  assert(Math.abs(mid.yaw-.15)<1e-6)
})
