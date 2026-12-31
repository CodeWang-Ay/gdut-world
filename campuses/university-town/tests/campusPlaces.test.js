import test from 'node:test'
import assert from 'node:assert/strict'
import {buildCampusPlaces} from '../src/campusPlaces.js'
import {campusGates} from '../src/campusGates.js'
import {northeastGate} from '../src/eastGatePlan.js'
import {northeastLane} from '../src/northeastAccess.js'
import {junctions} from '../src/campusPlan.js'
import {groveStart} from '../src/pinkGrovePlan.js'
import {ringStops,ringLaneNode} from '../src/ringRoads.js'

// Scene builders own these views. The directory should copy their data
// without writing shortcut names or map coordinates back to the scene.
const halls=[{label:'第二饭堂'},{label:'综合楼 · 自动化学院'}]
const courts=['B','C','A'].map((name,i)=>({label:'篮球场 '+name+' 区',x:700+i,ground:i+1}))
const {spots,places,spotByKey,departure,course,lapStart}=buildCampusPlaces(halls,courts)
const marker=key=>places.find(p=>p.spot.key===key).xyz.toArray()

test('校园快捷键和地图保留各自顺序，按键查询、地图与地点列表共享对象',()=>{
  const main='dorm canteen n4 b c auto lib w1 south gym admin bridge art2 stand valley under rail a mini southTrack market nanting park'.split(' ')
  const before=[...main,...campusGates.map(g=>g.key)]
  const after=[...ringStops.map(([key])=>key),'westLake','westLakeFourth','libraryDock']
  assert.deepEqual(spots.map(s=>s.key),[...before,'art','pinkGrove',...after])
  assert.deepEqual(places.map(p=>p.spot.key),[...before,'pinkGrove','art',...after])
  assert.equal(spotByKey.size,spots.length)
  for(const spot of spots)assert.equal(spotByKey.get(spot.key),spot)
  for(const {spot} of places)assert.equal(spotByKey.get(spot.key),spot)
  assert.equal(spotByKey.get('pinkGrove'),groveStart)
})

test('跳转视角、场地高度和地图标注坐标彼此独立',()=>{
  assert.deepEqual(spotByKey.get('lib'),{key:'lib',name:'图书馆',label:'图书馆正门',area:'campus',
    x:1157.8,z:726.2,ground:0,yaw:Math.PI/2,pitch:.25})
  assert.deepEqual(marker('lib'),[1115,34,728])
  for(const [key,view] of [['n4',halls[0]],['auto',halls[1]],['b',courts[0]],['c',courts[1]],['a',courts[2]]]){
    const spot=spotByKey.get(key)
    assert.equal(spot.label,view.label)
    assert.equal(spot.ground,view.ground??0)
    assert(!('key' in view))
  }
  assert.deepEqual(marker('a'),[courts[2].x,7,742])
  for(const gate of campusGates){
    const spot=spotByKey.get(gate.key)
    if(gate===northeastGate){
      assert.deepEqual([spot.x,spot.z],gate.world(-northeastLane,-gate.depth))
      assert.equal(spot.yaw,gate.yaw+Math.PI)
    }else assert.deepEqual([spot.x,spot.z],gate.world(0,13))
    assert.equal(spot.gateRegion,gate.region)
    assert.deepEqual(marker(gate.key),[gate.center[0],5.85,gate.center[1]])
    assert.deepEqual(gate.center,junctions[gate.key])
  }
})

test('东八开局与外环路起点分别保留，环校发车点在南门斑马线外',()=>{
  assert.deepEqual(departure,{label:'东八出发',x:1158,z:207,yaw:Math.PI,pitch:-.023,area:'campus',ground:0})
  for(const [key,next,name] of ringStops){
    const spot=spotByKey.get(key),[x,z]=ringLaneNode(junctions,key)
    const [a,b]=junctions[key],[u,v]=junctions[next]
    assert.deepEqual([spot.x,spot.z,spot.yaw],[x,z,Math.atan2(a-u,b-v)])
    assert.equal(spot.name,name)
    assert(spot.ringRoad)
    assert.deepEqual(marker(key),[x,.1,z])
  }
  const gate=spotByKey.get('ringSouthGate')
  assert.deepEqual(lapStart,{...gate,x:course[0][0],z:course[0][1],lap:true,name:'环校一圈'})
  assert(Math.abs(Math.hypot(lapStart.x-gate.x,lapStart.z-gate.z)-19)<1e-8)
  assert.deepEqual(course.at(-1),course[0])
})
