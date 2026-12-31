import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {arrivalPose} from '../packages/atlas/arrival.mjs'
import {buildFlightCollision} from '../packages/atlas/flight-collision.mjs'

// Facade centres in the campus models. They must be clear of the title
// across both very tall phones and wide desktop screens.
const landmarks={
  longdong:[89,17,-98],
  'dongfeng-road':[-36.67,27,-1],
  shahe:[82,12,19],
  panyu:[39,4,-13],
  jieyang:[27,15,254]
}

for(const [id,landmark] of Object.entries(landmarks))test(id+' 开场降落避障与地标取景',async()=>{
  const root='../campuses/'+id+'/src/'
  const {campus}=await import(root+'campus.mjs')
  const {surroundings}=await import(root+'environment.mjs')
  const {trace}=buildFlightCollision(campus(),surroundings())
  for(const aspect of [9/20,9/16,1,16/9,21/9]){
    let p=arrivalPose(id,0,aspect)
    assert.ok(p.y>1000)
    for(let frame=1;frame<=100;frame++){
      const q=arrivalPose(id,frame/100,aspect)
      const dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z
      assert.ok(dy<=0&&Math.hypot(dx,dy,dz)<p.y*.09)
      assert.ok(Math.abs(q.yaw-p.yaw)<.01&&Math.abs(q.pitch-p.pitch)<.02)
      assert.equal(trace(p,dx,dy,dz),1,id+' 开场镜头碰到建筑或树木')
      p=q
    }
    const eye=new PerspectiveCamera(p.fov,aspect,.5,3000)
    eye.position.set(p.x,p.y,p.z)
    eye.rotation.set(p.pitch,p.yaw,0,'YXZ')
    eye.updateMatrixWorld()
    const focus=new Vector3(...landmark).project(eye)
    assert.ok(Math.abs(focus.x)<.5&&focus.y>-.28&&focus.y<.56&&focus.z<1)
    assert.deepEqual(arrivalPose(id,1.5,aspect),p)
  }
})
