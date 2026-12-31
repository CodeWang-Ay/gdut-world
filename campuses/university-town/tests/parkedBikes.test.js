import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Vector3} from 'three'
import {buildProps} from '../src/props.js'
import {collectParkedBikes,renderParkedBikes} from '../src/parkedBikes.js'
import {hallKit} from '../src/campusHallKit.js'
import {buildEastMarket,marketPoint} from '../src/eastMarket.js'
import {buildInnovationValley} from '../src/innovationValley.js'
import {westDiningHeight} from '../src/westDiningPlan.js'

function matrix(mesh,i=0){
  const m=new Matrix4()
  mesh.getMatrixAt(i,m)
  return m
}

test('Picking a single blue bike in a rotated rack leaves adjacent frames, benches and shadows intact',()=>{
  const scene=new Group(),rack=new Group()
  scene.add(rack)
  rack.visible=false
  rack.position.set(30,1,10)
  rack.rotation.y=Math.PI/2
  rack.scale.z=.8
  buildProps(rack,{bikes:[{x:1,z:1,blue:true},{x:3,z:1},{x:6,y:.125,z:5,blue:true}],benches:[{x:10,z:0}]})
  const all=collectParkedBikes(scene)
  assert.equal(all.length,3)
  const last=all.find(v=>v.blue&&Math.abs(v.z-4)<1e-7)
  assert.ok(Math.abs(last.x-34)<1e-7)
  assert.equal(last.y,1.125)
  assert.ok(Math.abs(last.yaw)<1e-7)
  const blue=rack.getObjectByName('共享单车 · 蓝'),shadows=rack.getObjectByName('接触阴影')
  const original=matrix(blue,0)
  last.hide()
  assert.deepEqual(matrix(blue,0),original)
  assert.equal(matrix(blue,1).determinant(),0)
  for(let i=0;i<shadows.count;i++)assert.equal(matrix(shadows,i).determinant()===0,i>=6&&i<9)
  assert.equal(collectParkedBikes(scene).length,2)
})

test('Reparked bikes keep yaw, slope and colour without being collected as new stock',()=>{
  const scene=new Group()
  const record={x:7,y:3,z:11,yaw:-1,pitch:.12,color:0x15847d}
  const other={x:64,y:.1,z:23,yaw:0,blue:true}
  const redraw=renderParkedBikes(scene,[record,other])
  const frame=scene.getObjectByName('共享单车 · 绿')
  const blue=scene.getObjectByName('共享单车 · 蓝')
  scene.updateMatrixWorld()
  const pose=matrix(frame).premultiply(frame.matrixWorld)
  const at=new Vector3().setFromMatrixPosition(pose)
  assert.deepEqual(at.toArray(),[7,3,11])
  const dir=new Vector3(1,0,0).transformDirection(pose)
  assert.ok(Math.abs(dir.y-Math.sin(record.pitch))<1e-6)
  assert.ok(Math.abs(Math.atan2(-dir.x,-dir.z)-record.yaw)<1e-6)
  assert.equal(collectParkedBikes(scene).length,0)
  redraw([other])
  assert.equal(scene.getObjectByName('共享单车 · 绿'),undefined)
  assert.equal(scene.getObjectByName('共享单车 · 蓝'),blue)
  redraw([])
  assert.equal(scene.children.length,0)
})

test('Bike and car collection release only their own walls, leaving the building solid',()=>{
  const scene=new Group(),k=hallKit(scene,'rack',0,0)
  k.solid(0,0,1,1)
  k.parkedSolid('car',4,0,2,4)
  k.parkedSolid('bike',8,0,1,2)
  const blocked=x=>k.blocked(x,0,.25,0)
  assert.deepEqual([0,4,8].map(blocked),[true,true,true])
  collectParkedBikes(scene)
  assert.deepEqual([0,4,8].map(blocked),[true,true,false])
  k.group.userData.releaseCarSolids()
  assert.deepEqual([0,4,8].map(blocked),[true,false,false])
})

test('Market and fourth canteen parking bays are traversable once handed over to the live fleet',()=>{
  const scene=new Group(),market=buildEastMarket(scene)
  const p=marketPoint(7.7,16.7)
  assert.equal(market.height(...p),null)
  const bikes=collectParkedBikes(scene)
  assert.equal(bikes.length,6)
  assert.ok(bikes.some(b=>Math.hypot(b.x-p[0],b.z-p[1])<1e-5))
  assert.equal(market.height(...p),0)
  for(const [x,z] of [[90.29,267.84],[61,264.5]]){
    assert.equal(westDiningHeight(x,z,0),null)
    assert.equal(westDiningHeight(x,z,0,.235,false),undefined)
  }
})

test('The west innovation racks keep their location and angle across LOD changes',()=>{
  const scene=new Group(),valley=buildInnovationValley(scene)
  const x=1023.55,z=599.9
  assert.ok(valley.blocked(x,z,.235))
  const all=collectParkedBikes(scene)
  const bike=all.find(b=>Math.hypot(b.x-x,b.z-z)<.001)
  assert.ok(Math.abs(bike.yaw+Math.PI/2+.48)<1e-6)
  assert.equal(valley.blocked(x,z,.235),false)
  bike.hide()
  scene.traverse(o=>{if(o.isLOD)o.visible=!o.visible})
  assert.equal(collectParkedBikes(scene).length,all.length-1)
})
