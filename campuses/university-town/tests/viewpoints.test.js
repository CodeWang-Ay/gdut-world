import test from 'node:test'
import assert from 'node:assert/strict'
import {above,districtAt,districtOrbit,viewpoint,viewpointId,viewpoints} from '../src/campusUI.js'

test('Each atlas button restores an independent camera on desktop and portrait screens',()=>{
  for(const [id] of viewpoints){
    const preset=viewpoint(id)
    assert.equal(viewpointId(preset),id)
    for(const aspect of [2.1,390/844]){
      const {x,y,z,yaw,pitch,fov}=above(preset,aspect)
      assert.ok([x,y,z,yaw,pitch,fov].every(Number.isFinite),id)
      assert.ok(y>0&&fov>0&&fov<180)
    }
    preset.x+=200
    assert.notEqual(viewpoint(id).x,preset.x)
  }
})

test('Local views rotate around the requested landmark',()=>{
  for(const [id,x,z] of [['west',267,248],['gym',562,504],['complex',1207,997],['teaching',1470,741]]){
    assert.equal(districtAt(x,z),id)
    const o=viewpoint(id)
    assert.ok(Math.hypot(o.x-x,o.z-z)<30)
    for(const yaw of [0,1,3]){
      const camera=above({...o,yaw},1.8)
      const distance=(camera.y-9)/-Math.tan(camera.pitch)
      assert.ok(Math.abs(camera.x-distance*Math.sin(yaw)-o.x)<1e-6)
      assert.ok(Math.abs(camera.z-distance*Math.cos(yaw)-o.z)<1e-6)
    }
  }
  assert.equal(districtAt(510,485),'tennis')
  for(const zone of ['gymWide','tennis','poolView'])assert.equal(viewpointId(districtOrbit(zone)),'gym')
})
