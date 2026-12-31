import test from 'node:test'
import assert from 'node:assert/strict'
import {flowerHeight} from '../src/flowerBridge.js'
import {outdoor} from '../src/campus.js'
import {inside,ponds} from '../src/campusPlan.js'

test('the road crosses open water on two graded approaches',()=>{
  for(const kind of [null,'bike','car']){
    let h=0
    for(let x=1158;x<=1232;x+=.25){
      const z=1129-(x-1159)*.2
      assert(outdoor(x,z,kind==='car'?1.08:.36,kind))
      const y=flowerHeight(x,z)
      assert(Math.abs(y-h)<.04)
      h=y
    }
    assert.equal(h,0)
  }
  assert.equal(flowerHeight(1195,1121.8),1.68)
  assert(inside(1195,1121.8,ponds[0]))
  assert(inside(1206,1151,ponds[0]))
  assert(!outdoor(1206,1151))
})
test('both pavements are accessible but the planters are solid',()=>{
  for(const sign of [-1,1]){
    assert(outdoor(1195,1121.8+sign*5))
    assert(!outdoor(1195,1121.8+sign*6.6))
    assert(!outdoor(1195,1121.8+sign*6.6,.36,'bike'))
  }
})
