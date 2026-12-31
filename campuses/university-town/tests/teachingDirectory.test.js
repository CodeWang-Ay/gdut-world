import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {teachingSites,teachingSiteAt} from '../src/teachingDirectory.js'
import {twinBuildings,twinWalks} from '../src/twinPlan.js'
import {regionById} from '../src/campusRegions.js'
import {inside,nearestLane} from '../src/campusPlan.js'
import {districtAt} from '../src/campusUI.js'
import {outdoor} from '../src/campus.js'
import {buildEastArcade} from '../src/eastArcade.js'
import {buildInnovationValley} from '../src/innovationValley.js'

test('teaching directory follows the two rows on the north-up campus plan',()=>{
  const row=id=>teachingSites.filter(s=>s.row===id).sort((a,b)=>a.x-b.x)
  const north=row('north'),south=row('south')
  assert.deepEqual(north.map(s=>s.label),['教六','教四','教二'])
  assert.deepEqual(south.map(s=>s.label),['教五','教三','教一'])
  const [training]=row('training'),[lecture]=row('lecture')
  assert.equal(training.label,'科创实训楼')
  assert.equal(lecture.label,'大教室')
  for(let i=0;i<3;i++){
    assert(training.z<north[i].z&&north[i].z<lecture.z&&lecture.z<south[i].z)
    assert(Math.abs(north[i].x-south[i].x)<20)
  }
  for(const r of [north,south]){
    assert(r[0].x<1127&&1127<r[1].x)
    assert(r[1].x<lecture.x&&lecture.x<r[2].x)
  }
  assert.equal(teachingSiteAt(1127,550),undefined)
})

test('教一教二的地图范围覆盖东西两端，入口对齐中庭主步道',()=>{
  for(const {name,a,b,z} of twinBuildings){
    const site=teachingSites.find(s=>s.label===name)
    assert.equal(site.x,(a+b)/2)
    assert.equal(site.spot.x,twinWalks[0])
    for(const x of [a+.1,b-.1])assert.equal(teachingSiteAt(x,z),site)
    for(const x of [a-.1,b+.1])assert.notEqual(teachingSiteAt(x,z),site)
  }
})

test('teaching pins land on open walks and return to the teaching view',()=>{
  const scene=new Group(),valley=buildInnovationValley(scene),arcade=buildEastArcade(scene)
  const {outline}=regionById('teaching')
  for(const site of teachingSites){
    const {x,z,label}=site.spot
    assert(inside(site.x,site.z,outline)&&inside(x,z,outline),label)
    assert.equal(teachingSiteAt(x,z),site,label)
    assert.equal(districtAt(x,z),'teachingArea',label)
    const lane=nearestLane(x,z)
    assert(lane.d>lane.s.width/2+.5,label)
    assert(outdoor(x,z,.45)&&!valley.blocked(x,z,.45)&&!arcade.blocked(x,z,.45),label)
  }
})
