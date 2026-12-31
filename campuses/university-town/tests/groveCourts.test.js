import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {groveBasket,groveVolley,grovePath,groveWalks} from '../src/westRoads.js'
import {buildGroveCourts,pitches,practice} from '../src/groveCourts.js'
import {outdoor} from '../src/campus.js'
import {districtAt,atlasRegion,districtOrbit} from '../src/campusUI.js'

const scene=new Group(),blocked=buildGroveCourts(scene)
test('Nanting paths and both pedestrian court entrances stay open',()=>{
  for(const path of [grovePath,...groveWalks]){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i]
      for(let t=0;t<=1;t+=.01)assert.ok(!blocked(x+t*(u-x),z+t*(v-z)))
    }
  }
  for(const [x,z] of [[454,635],[536,677]]){
    assert.ok(outdoor(x,z)&&!blocked(x,z))
    assert.equal(districtAt(x,z),'grove')
  }
  assert.equal(atlasRegion(districtOrbit('grove')).id,'culture')
})
test('real posts and net spans are solid while the sidelines remain clear',()=>{
  const [x,z]=groveVolley
  for(const [a,b] of pitches){
    assert.ok(blocked(x+a,z+b))
    assert.ok(!blocked(x+a+6.5,z+b))
  }
  assert.equal(scene.getObjectByName('标准高度篮筐').count,practice.length*2)
  assert.deepEqual(practice.map(p=>p[3]),[true,false,false])
  assert.deepEqual(pitches,[[0,-11],[15,-11],[-15,11],[0,11],[15,11]])
  for(const [a,b,n,horizontal] of practice)for(const s of [-1,1]){
    const offset=s*(n/2+1)
    assert.ok(blocked(groveBasket[0]+a+(horizontal?offset:0),groveBasket[1]+b+(horizontal?0:offset)))
  }
  for(const [u,v] of [groveBasket,groveVolley]){
    assert.ok(outdoor(u,v))
    assert.ok(!outdoor(u,v,.25,'car'))
  }
})
