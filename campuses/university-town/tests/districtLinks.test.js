import test from 'node:test'
import assert from 'node:assert/strict'
import {districtOrbit} from '../src/campusUI.js'
import {districtLink,lectureStart} from '../src/districtLinks.js'
import {lakeStarts} from '../src/thirdGallery.js'
import {spineStart,scienceBalconyStart} from '../src/academicSpine.js'

test('分区鸟瞰按钮按原顺序循环，目标视角均已定义',()=>{
  for(const cycle of [
    ['eastMap','dorm','eastLink'],
    ['erfan','erfanRoof','erfanNorth'],
    ['teaching','academic','engineering','teachingRoads'],
    ['complex','gatePlan','deckPlan','waterCourts','courtView','complexCourt','complexLake'],
    ['sports','sportsMap','aLayout'],
    ['gym','tennis','poolView','gymWide','gymBridge','gallery','courtWall','westRoads']
  ]){
    for(const [i,zone] of cycle.entries()){
      const view=districtOrbit(zone)
      assert.ok(view.title,zone)
      const link=districtLink(view)
      assert.ok(link.label,zone)
      assert.equal(link.zone,cycle[(i+1)%cycle.length],zone)
    }
  }
  assert.equal(districtLink(districtOrbit('faculty')).zone,'eastMap')
  assert.equal(districtLink(districtOrbit('eastMap')).label,'东八近景')
  assert.equal(districtLink(districtOrbit('avenue')),undefined)
})

test('近景按钮保留特殊视角优先级及正确的步行落点',()=>{
  const spine=districtOrbit('academicSpine')
  assert.equal(districtLink(spine).spot,spineStart)
  assert.equal(districtLink({...spine,southStair:true}).spot,scienceBalconyStart)
  assert.equal(districtLink(districtOrbit('lecturePlan')).spot,lectureStart)
  assert.deepEqual(districtLink({...districtOrbit('tech'),techRoad:true}),{label:'前往楼后道路',hidePins:true})
  const corner={...districtOrbit('complexCourt'),cornerView:true,action:'切换视角'}
  assert.deepEqual(districtLink(corner),{label:corner.action})
})

test('跨湖天桥按钮显示的楼层和落点一起循环',()=>{
  const orbit=districtOrbit('lakeBridges')
  let player={ground:0}
  for(const next of [...lakeStarts,lakeStarts[0]]){
    const link=districtLink(orbit,player)
    assert.equal(link.spot,next)
    assert.equal(link.label,next.label)
    assert.equal(link.hidePins,true)
    player=link.spot
  }
})
