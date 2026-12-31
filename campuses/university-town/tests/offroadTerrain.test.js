import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {outdoor} from '../src/campus.js'
import {inPond,specials,terraceTennis,paintedCourt} from '../src/campusPlan.js'
import {eastWestGate} from '../src/eastGatePlan.js'
import {gateLockers} from '../src/gateLockers.js'
import {westGates} from '../src/westDormPlan.js'
import {parkBridge} from '../src/parkPlan.js'
import {buildRides} from '../src/rides.js'

test('越野模式可从公路驶入图书馆东广场，公路模式停在原来的路边',()=>{
  for(const mode of ['car','offroad']){
    const p={x:1248,z:708,ground:0,yaw:Math.PI/2},rides=buildRides(new Group())
    assert(rides.mount('car',p,(x,z,r,h)=>outdoor(x,z,r,mode,h)))
    for(let frame=0;frame<370;frame++)rides.step(p,0,-1,1/60,false,false)
    if(mode==='offroad')assert(p.x<1200)
    else assert(p.x>1240)
  }
})

test('越野开放草地、宿舍区空地和宽阔步道，保留汽车通行的桥面',()=>{
  for(const [x,z] of [[630,92],[980,232],[1292,952],[1011,563]]){
    assert(!outdoor(x,z,1.11,'car'))
    assert(outdoor(x,z,.36,'bike'))
    assert(outdoor(x,z,1.11,'offroad'))
  }
  assert(inPond(1195,1121.8))
  for(let x=1158;x<=1232;x++)assert(outdoor(x,1129-(x-1159)*.2,1.11,'offroad'))
})

test('越野车不能驶入湖水、步行桥、建筑和运动场，也不能从窄门或快递柜穿过',()=>{
  for(const [x,z] of [...specials,terraceTennis,paintedCourt,[1206,1151],[552,110],[1130,1079],[788,154]]){
    assert(!outdoor(x,z,.8,'offroad'),[x,z].join(','))
  }
  assert(!inPond(539,113)&&inPond(540,113))
  assert(outdoor(539,113,.36,'bike'))
  assert(!outdoor(539,113,1.08,'offroad'))
  assert(outdoor(parkBridge.x,30,.36,'bike'))
  assert(!outdoor(parkBridge.x,30,.8,'offroad'))
  for(const {x,z,outer,post} of westGates){
    const lane=z+(outer+post)/2
    assert(outdoor(x,lane,.36,'bike'))
    assert(!outdoor(x,lane,1.08,'offroad'))
  }
  for(const {x,z} of gateLockers.eastWestGate.banks)
    assert(!outdoor(...eastWestGate.world(x,z),.8,'offroad'))
})
