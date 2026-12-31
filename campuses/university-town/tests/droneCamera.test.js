import test from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,Mesh,PerspectiveCamera,Vector3} from 'three'
import {droneCamera,flightNear} from '../src/droneCamera.js'
import {buildFlightCollision} from '../src/flightCollision.js'

const drone=Object.freeze({x:4,y:12,z:0,yaw:0,pitch:0,fov:63,freeFlight:true,ground:6.26})
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b)

test('航拍保留低空近景，高空能区分相隔一厘米的屋面',()=>{
  for(const freeFlight of [false,true]){
    for(const y of [2,25,44])close(flightNear({y,freeFlight}),freeFlight?.06:.4)
    for(const y of [60,100,250,500,1800]){
      const near=flightNear({y,freeFlight})
      assert.ok(near*2<y-42)
      // Project onto a 24-bit depth buffer with the campus far plane.
      const c=new PerspectiveCamera(63,16/9,near,12000)
      const depth=d=>(new Vector3(0,0,-d).project(c).z+1)*.5*0xffffff
      assert.ok(depth(y)-depth(y-.01)>2)
    }
  }
})
function project(pose,eye,aspect){
  const c=new PerspectiveCamera(eye.fov,aspect,.06,12000)
  c.position.copy(eye)
  c.rotation.set(eye.pitch,eye.yaw,eye.roll??0,'YXZ')
  c.updateMatrixWorld()
  const centre=new Vector3().copy(pose)
  const right=new Vector3(.29*Math.cos(pose.yaw),0,-.29*Math.sin(pose.yaw))
  const span=centre.clone().add(right).project(c).x-centre.clone().sub(right).project(c).x
  const {x,y}=centre.project(c)
  close(x,0)
  return {width:span/2,top:(1-y)/2}
}

test('the chase eye keeps the flight heading and frames the drone below centre across screen sizes',()=>{
  for(const [aspect,fov] of [[16/9,63],[1.6,63],[1,76],[.46,91],[.46,63]]){
    for(const [yaw,pitch] of [[0,0],[Math.PI/2,-.48],[-2.3,.9]]){
      const pose=Object.freeze({...drone,yaw,pitch,fov})
      const eye=droneCamera(pose,aspect)
      assert.notEqual(eye,pose)
      assert.equal(eye.droneVisible,true)
      for(const key of ['yaw','pitch','fov','ground','freeFlight'])assert.equal(eye[key],pose[key])
      const {top,width}=project(pose,eye,aspect)
      close(top,.62)
      assert.ok(width>.14&&width<=(aspect>1.5?.17:.221))
    }
  }
  close(droneCamera(drone).z,1.8)
  close(project(drone,droneCamera(drone,16/9,3.6),16/9).width,
    project(drone,droneCamera(drone),16/9).width/2)
})

test('vertical flight looks back along the same axis without swinging around the aircraft',()=>{
  for(const pitch of [-Math.PI/2,-1.52,1.52,Math.PI/2]){
    const pose={...drone,pitch,yaw:1.2,roll:.08,fov:91}
    const eye=droneCamera(pose,.46)
    assert.ok(eye.droneVisible&&Math.hypot(eye.x-pose.x,eye.z-pose.z)<.25)
    assert.ok((pose.y-eye.y)*Math.sign(pitch)>1.8)
    const {top}=project(pose,eye,.46)
    assert.ok(Math.abs(top-.5)<.02)
  }
})

test('a wall shortens the chase ray, switches to the nose at close range and releases it in open air',()=>{
  const wall=new Mesh(new BoxGeometry(20,20,.2))
  wall.position.set(0,12,1.45)
  const {trace}=buildFlightCollision(wall)
  const pose=Object.freeze({...drone,yaw:.3,pitch:-.25})
  const open=droneCamera(pose)
  const near=droneCamera(pose,16/9,1.8,trace)
  assert.ok(near.droneVisible&&near.z>1&&near.z<1.05&&near.z<open.z)
  close(project(pose,near,16/9).top,.62)
  const tight=Object.freeze({...pose,z:.8})
  assert.deepEqual(droneCamera(tight,16/9,1.8,trace),{...tight,droneVisible:false})
  const clear=Object.freeze({...pose,z:-2})
  assert.deepEqual(droneCamera(clear,16/9,1.8,trace),droneCamera(clear))
})

test('an underground or fully obstructed eye returns to the unmodified landing pose',()=>{
  const low=Object.freeze({...drone,y:1.8,pitch:1.52})
  for(const [pose,trace] of [[low,undefined],[drone,()=>0]]){
    const eye=droneCamera(pose,16/9,2.2,trace)
    assert.notEqual(eye,pose)
    assert.deepEqual(eye,{...pose,droneVisible:false})
  }
  // A zero-width viewport must not send an infinite ray into the spatial grid.
  assert.equal(droneCamera(drone,0,1.8,assert.fail).droneVisible,false)
})
