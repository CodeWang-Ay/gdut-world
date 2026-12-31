import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {westStadium} from '../src/westStadium.js'
import {stadium} from '../src/westRoads.js'
import {above,districtOrbit,districtAt} from '../src/campusUI.js'

function at(a,r,y){
  return new Vector3(stadium.x+Math.sin(a)*r,y,stadium.z+Math.cos(a)*r)
}

test('the cricket ground has one vaulted stand, a low opposite wing and two open aprons',()=>{
  const site=new Group()
  westStadium(site,stadium.x,stadium.z)
  site.updateMatrixWorld(true)
  function height(a,r=75){
    const ray=new Raycaster(at(a,r,30),new Vector3(0,-1,0))
    return ray.intersectObject(site,true)[0].point.y
  }
  // North-up aerial: the roof peak lies northwest and the flat block
  // cuts across the southeast boundary. The two gaps are open paving.
  const peak=height(-2.22)
  assert(peak>13)
  for(const edge of [-2.83,-1.6])assert(height(edge)<peak-4)
  for(const wing of [.38,.86,1.18,-3.15])assert(height(wing)>4&&height(wing)<5.5)
  assert(height(.77,64)>4&&height(.77,61)<.2)
  for(const apron of [-.48,2.17])assert(Math.abs(height(apron)-height(0,0))<.01)
  assert(height(Math.atan2(-6,46),Math.hypot(-6,46))>2)
  let meshes=0
  site.traverse(obj=>{if(obj.isMesh)meshes++})
  assert(meshes<=10,'keep the seats and curved architecture batched')
})

test('the ring road opens an aerial view that fits the ground on landscape and portrait screens',()=>{
  const zone=districtAt(stadium.x+90,stadium.z)
  assert.equal(zone,'cricket')
  for(const aspect of [16/9,4/3,9/16]){
    const o=above(districtOrbit(zone),aspect)
    const camera=new PerspectiveCamera(o.fov,aspect,1,1500)
    camera.position.set(o.x,o.y,o.z)
    camera.rotation.set(o.pitch,o.yaw,0,'YXZ')
    camera.updateMatrixWorld(true)
    for(let i=0;i<72;i++){
      const p=at(i*Math.PI/36,stadium.radius,0).project(camera)
      assert(Math.abs(p.x)<1&&Math.abs(p.y)<1&&Math.abs(p.z)<1)
    }
  }
})
