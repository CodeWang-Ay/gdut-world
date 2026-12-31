import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {hallKit} from '../src/campusHallKit.js'
import {buildDiningService} from '../src/secondDiningService.js'

test('the second canteen parking aisle and delivery canopy stay clear between obstacles',()=>{
  const k=hallKit(new Group(),'二饭西侧',0,0)
  buildDiningService(k)
  for(let z=-34;z<6;z+=.2)assert(!k.blocked(-46.7,z,1,0))
  assert(k.blocked(-39.85,-29.18,.24,0))
  assert(!k.blocked(-39.85,-22.88,.24,0))
  for(let z=15;z>9.5;z-=.1)assert(!k.blocked(-17,z,.24,0))
  assert(k.blocked(-17,8.84,.24,0))
  assert(k.blocked(-21,14,.24,0))
  assert(k.blocked(-34.14,-24.38,.24,0))
})
