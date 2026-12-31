import {test} from 'node:test'
import assert from 'node:assert/strict'
import {descentTime,arrivalTime,orbitPose,campusArrival} from '../src/orbitArrival.js'

for(const aspect of [390/844,1,16/9,21/9]){
  test('Orbit approaches Guangzhou and hands off behind cloud cover at aspect '+aspect,()=>{
    let prior=Infinity
    for(let i=0;i<=100;i++){
      const {altitude,opacity,lat,lon}=orbitPose(i/100*descentTime,aspect)
      assert(altitude>0&&altitude<prior)
      assert(opacity>=0&&opacity<=1&&Number.isFinite(lat+lon))
      prior=altitude
    }
    const end=orbitPose(descentTime,aspect)
    assert(Math.abs(end.lon*180/Math.PI-113.4)<1e-6)
    assert(Math.abs(end.lat*180/Math.PI-23.04)<1e-6)
    assert.equal(end.opacity,1)
    assert.equal(campusArrival(descentTime,aspect).opacity,1)
    prior=Infinity
    for(let i=0;i<=100;i++){
      const pose=campusArrival(descentTime+(arrivalTime-descentTime)*i/100,aspect)
      assert(pose.aerial&&pose.flight&&Number.isFinite(pose.x+pose.z+pose.yaw+pose.pitch))
      assert(pose.y>60&&pose.y<prior)
      assert(pose.fov>45&&pose.fov<72)
      prior=pose.y
    }
    assert.equal(campusArrival(arrivalTime,aspect).opacity,0)
  })
}
