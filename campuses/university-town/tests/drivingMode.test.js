import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {outdoor} from '../src/campus.js'
import {drivingMode} from '../src/drivingMode.js'
import {buildRides} from '../src/rides.js'
import {ringPoint,ringHeight,onRing} from '../src/ringDeck.js'
import {poolDrive} from '../src/poolDrive.js'

const road=(x,z,r,h)=>outdoor(x,z,r,'car',h)
const free=(x,z,r,h)=>outdoor(x,z,r,'offroad',h)
const street=()=>({x:1248,z:708,ground:0,yaw:Math.PI/2})
function storage(){
  const data=new Map()
  return {getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)}
}
function setup({store=storage(),normal=road,expanded=free}={}){
  const rides=buildRides(new Group(),undefined,null,null,{unlocked:true})
  const mode=drivingMode(rides,normal,expanded,()=>{},store)
  return {rides,mode}
}

test('七款车都可以行驶中开启越野，驶离创新大道后关闭会停回路上',()=>{
  const {rides,mode}=setup()
  for(const car of ['a5','m4','su7','ae86','mx5','e300','fsae']){
    const p=street()
    rides.reset()
    assert(rides.selectCar(car))
    assert(!mode.offroad)
    assert(rides.mount('car',p,mode.canDrive))
    rides.step(p,0,-1,.35,false,false)
    const speed=rides.speed,pose={...p}
    assert(speed>0)
    assert.equal(mode.toggle(p),'offroad')
    assert.equal(mode.toggle(p),'road')
    assert.equal(rides.speed,speed)
    assert.deepEqual(p,pose)
    assert.equal(mode.toggle(p),'offroad')
    // Stop at the same patch of grass before faster cars reach the next road.
    for(let frame=0;frame<240&&p.x>=1220;frame++)rides.step(p,0,-1,1/60,false,false)
    assert(p.x<1220,car)
    assert.equal(mode.toggle(p),'returned')
    assert.equal(p.x,1248)
    assert.equal(rides.gear,'P')
    assert(rides.fitsCar(p,road))
    assert.equal(rides.car,car)
  }
})

test('切回公路检查车头和车尾，脱困保留车灯、驾驶视角、限速挡和越野选择',()=>{
  const {rides,mode}=setup(),p=street()
  rides.selectCar('su7')
  assert(rides.mount('car',p,mode.canDrive))
  mode.toggle(p)
  p.x=1243
  assert(road(p.x,p.z,1.11,0))
  assert(!rides.fitsCar(p,road))
  assert.equal(mode.toggle(p),'returned')
  mode.toggle(p)
  rides.toggleView()
  rides.toggleHighBeam()
  rides.selectSpeedGear(3)
  rides.step(p,0,-1,.35,false,false)
  assert(mode.recover(p))
  assert.equal(rides.speed,0)
  assert.equal(rides.thrust,0)
  assert.equal(rides.speedGear,3)
  assert(rides.headlights&&rides.highBeam)
  assert.equal(rides.toggleView(),false)
  assert(mode.offroad)
})

test('保存越野选择，计时赛临时强制公路并禁用脱困，步行骑车不响应',()=>{
  const store=storage(),{rides,mode}=setup({store}),p=street()
  assert(!mode.toggle(p))
  assert(rides.mount('bike',p))
  assert(!mode.toggle(p)&&!mode.recover(p))
  assert(rides.mount('car',p,mode.canDrive))
  mode.toggle(p)
  mode.setRacing(true)
  assert(!mode.offroad&&!mode.canDrive(1190,709,1,0))
  assert(!mode.toggle(p)&&!mode.recover(p))
  assert(setup({store}).mode.offroad)
  mode.setRacing(false)
  assert(mode.offroad&&mode.canDrive(1190,709,1,0))
  mode.toggle(p)
  assert(!setup({store}).mode.offroad)
})

test('存储不可用仍能开启越野，附近车道都被封住时不强行移车或切回',()=>{
  const blocked=()=>{throw Error('storage blocked')}
  const {rides,mode}=setup({store:{getItem:blocked,setItem:blocked},normal:()=>false})
  const p=street()
  assert(rides.mount('car',p))
  assert.equal(mode.toggle(p),'offroad')
  assert(!mode.saved)
  const pose={...p}
  assert(!mode.toggle(p)&&!mode.recover(p))
  assert(mode.offroad)
  assert.deepEqual(p,pose)
})

test('脱困沿用中环高架的行驶侧和桥面高度，泳池二层不会掉回底层',()=>{
  const elevated=(x,z,r,h)=>ringHeight(x,z,h,r)!=null||poolDrive(x,z,h,r)!=null
  const {mode,rides}=setup({normal:elevated})
  for(const axis of [1000,1320])for(const side of [-1,1]){
    const [x,z,ground]=ringPoint(axis,side*9)
    const p={x,z,ground,yaw:-side*Math.PI/2}
    assert(rides.mount('car',p,mode.canDrive))
    assert(mode.recover(p))
    assert(onRing(p.x,p.z,p.ground))
    assert(Math.abs(p.ground-ground)<.1)
    assert(-side*Math.sin(p.yaw)>.65)
  }
  const p={x:600,z:555.7,ground:3.6,yaw:Math.PI/2}
  assert(rides.mount('car',p,mode.canDrive))
  assert(mode.recover(p))
  assert.equal(p.ground,3.6)
})
