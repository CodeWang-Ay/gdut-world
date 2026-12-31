import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {automation} from '../src/campusHallAutomation.js'
import {secondFloor} from '../src/thirdGallery.js'

const scene=new Group(),college=automation(scene)
college.reset({ground:secondFloor})
scene.updateMatrixWorld(true)
const entrance=scene.getObjectByName('自动化学院 · 东门')
const doors=entrance.getObjectByName('自动化学院 · 双开门')
const glass=doors.getObjectByName('自动化学院 · 东厅玻璃幕墙')
const doorX=1250.6

function walk(x,z,u,v){
  const direction=new Vector3(u-x,0,v-z)
  const length=direction.length(),eye=new Vector3(x,secondFloor+1.62,z)
  const hit=new Raycaster(eye,direction.normalize(),0,length).intersectObject(scene)[0]
  assert(!hit,hit?.object.name+' at '+hit?.point.toArray())
  const steps=Math.ceil(length/.12)
  for(let i=0;i<=steps;i++){
    const a=x+(u-x)*i/steps,b=z+(v-z)*i/steps
    assert.equal(college.height(a,b,secondFloor),secondFloor,'blocked at '+[a,b])
  }
}

test('自动化学院二楼入口与北侧玻璃幕墙齐平，门面横跨三个开间',()=>{
  const p=entrance.getWorldPosition(new Vector3())
  assert(Math.abs(p.x-doorX)<.001)
  assert.equal(p.z,997)
  assert.equal(college.height(1244.04,1001,secondFloor),secondFloor)
  assert.equal(college.height(doorX,986,secondFloor),null)
  for(const z of [988.8,992,993.6,1000.5,1004,1008.9]){
    const ray=new Raycaster(new Vector3(1254,secondFloor+1.62,z),new Vector3(-1,0,0))
    const hit=ray.intersectObject(scene)[0]
    assert.ok(hit?.object.parent===entrance||hit?.object.parent===doors,String(z))
    assert(Math.abs(hit.point.x-doorX)<.21)
    assert.equal(college.height(doorX,z,secondFloor),null)
  }
  walk(1240,997,1240,1005)
  walk(1241.5,1005,1230,1005)
  walk(1230,1005,1230,997)
  walk(1230,997,1224,997)
})

test('自动化学院东门两扇玻璃门向内打开，与院名墙垂直，中央通道双向畅通',()=>{
  const panes=entrance.getObjectsByProperty('name','自动化学院 · 玻璃门扇')
  assert.equal(panes.length,2)
  const positions=panes.map(pane=>{
    assert.ok(Math.abs(pane.getWorldDirection(new Vector3()).z)>.999)
    const p=pane.getWorldPosition(new Vector3())
    assert.ok(Math.abs(p.x-(doorX-1.275))<.001)
    assert.equal(college.height(p.x,p.z,secondFloor),null)
    return p.z
  })
  assert.deepEqual(positions.sort((a,b)=>a-b),[994.45,999.55])
  for(const z of [995,997,999]){
    walk(doorX+.6,z,doorX-3,z)
    walk(doorX-3,z,doorX+.6,z)
  }
})

test('旧门面拆除，214 与东侧两间房隔墙及端墙均与柱轴对齐',()=>{
  for(const z of [993.6,992,1001])walk(1227,z,1230,z)
  for(const x of [1233.16,1241.88,1250.6])for(const z of [986,984,982.1]){
    const ray=new Raycaster(new Vector3(x+.55,secondFloor+1.62,z),new Vector3(-1,0,0),0,1)
    const hit=ray.intersectObject(scene)[0]
    assert.ok(Math.abs(hit?.point.x-x)<.25,'wall at '+[x,z])
    assert.equal(college.height(x,z,secondFloor),null)
  }
})

test('东门和北侧办公室共用连续落地幕墙、格栅吊顶及地砖，保留跨湖天桥通道',()=>{
  const cast=(z,h)=>new Raycaster(new Vector3(1254,secondFloor+h,z),new Vector3(-1,0,0))
  for(const z of [982.2,985,988.35,988.45,990,993]){
    for(const h of [.22,1.62,3.38]){
      const pane=cast(z,h).intersectObject(glass)[0]
      assert.ok(Math.abs(pane.point.x-doorX-.19)<.001)
    }
    assert.equal(college.height(doorX,z,secondFloor),null)
  }
  for(const z of [983,988.4,993,997,1001.6,1003,1005,1008,1009.68]){
    const eye=new Vector3(doorX+2,secondFloor+2,z)
    const ceiling=new Raycaster(eye,new Vector3(0,1,0)).intersectObject(scene)[0]
    assert.equal(ceiling.object.parent.name,doors.name,String(z))
    const tile=new Raycaster(eye,new Vector3(0,-1,0)).intersectObject(scene)[0]
    assert.equal(tile.object.name,'自动化学院 · 双开门 · 地砖')
  }
  for(const z of [1001.6,1003,1005,1008,1009.68]){
    assert.equal(cast(z,1.62).intersectObject(scene)[0].object.parent.name,z===1009.68?doors.name:entrance.name,String(z))
    assert.equal(college.height(doorX,z,secondFloor),null)
  }
  walk(doorX+.59,1005,doorX+.59,1008)
  walk(1224.75,1005,1241.5,1005)
})

test('外廊沿新转角通往东门，214 从门内北廊进出',()=>{
  walk(1240,993.65,1229,993.65)
  walk(1229,997,1229,989.7)
  for(const x of [1237.52]){
    walk(1229,989.7,x,989.7)
    walk(x,989.7,x,987.5)
    walk(x,987.5,x,989.7)
    walk(x,989.7,1229,989.7)
  }
  for(const x of [1245.44,1246.24,1247.04]){
    assert.equal(college.height(x,988.4,secondFloor),null)
    for(const h of [.08,.7,1.62,2.8,3.18]){
      const hit=new Raycaster(new Vector3(x,secondFloor+h,990),new Vector3(0,0,-1),0,2).intersectObject(scene)[0]
      assert.ok(hit&&Math.abs(hit.point.z-988.48)<.02)
    }
  }
  walk(1225.6,987.5,1232,987.5)
  assert.equal(college.height(1232,988.4,secondFloor),null)
  walk(1230,997,1225.6,997)
  walk(1225.6,997,1225.6,987.5)
  walk(1225.6,987.5,1225.6,997)
})
