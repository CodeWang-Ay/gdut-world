import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {buildLabInteriors} from '../src/labWalk.js'
import {buildCampusLibrary} from '../src/campusLibrary.js'
import {buildInnovationValley} from '../src/innovationValley.js'
import {dormX,localDormZ} from '../src/campusDorm.js'
import {dormRoomAt,roomHeight} from '../src/eastPaths.js'
import {indoorSites,indoorStarts} from '../src/raidInteriors.js'
import {advanceRaid,newRaid,nearby,interactRaid} from '../src/raidRules.js'

test('all four indoor entries can search, carry loot outside and extract',()=>{
  for(const kind of Object.keys(indoorStarts)){
    const r=newRaid(()=>.5,kind)
    assert.equal(r.boxes.filter(o=>o.kind===kind).length,6)
    const box=nearby(r,r.spawn)
    assert.equal(box.kind,kind)
    interactRaid(r,r.spawn)
    const {item}=advanceRaid(r,r.spawn,1.7)
    assert.equal(r.bag[0],item)
    assert.equal(nearby(r,r.spawn),undefined)
    const exit=r.exits[0]
    interactRaid(r,exit)
    assert.equal(advanceRaid(r,exit,5).win,exit.exit)
    assert.equal(newRaid(()=>.5,kind).boxes.find(b=>b.place===box.place).open,false)
  }
})
test('indoor caches occupy walkable floor and cannot be searched through slabs',()=>{
  const r=newRaid()
  const models={lab:buildLabInteriors(new Group()),library:buildCampusLibrary(new Group()),classroom:buildInnovationValley(new Group())}
  for(const site of indoorSites){
    const {x,z,ground,kind,place}=site
    assert.equal(nearby(r,site)?.place,place)
    assert.equal(nearby(r,{x,z,ground:ground+1}),undefined,place)
    if(kind==='dorm'){
      const bay=dormRoomAt(x-dormX,localDormZ(z),ground)
      assert.equal(roomHeight(bay,{open:true},[[-2.3,-1.1,2.5,6.8],[1.1,2.3,2.5,6.8]]),ground,place)
    }else assert.equal(models[kind].height(x,z,ground),ground,place)
  }
})
test('changing floors cancels an active search without spending the box',()=>{
  const r=newRaid(()=>.3,'lab')
  const box=nearby(r,r.spawn)
  interactRaid(r,r.spawn)
  const result=advanceRaid(r,{...r.spawn,ground:0},2)
  assert.ok(result.note)
  assert.equal(r.bag.length,0)
  assert.equal(box.open,false)
})
