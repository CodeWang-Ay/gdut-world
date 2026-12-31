import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {makeFSAE} from '../src/fsae.js'
import {buildRides} from '../src/rides.js'
import {createVehicles} from '../../../packages/vehicles/atlas.mjs'

const name='FSAE · 电能尾流'
const open=()=>true
function drive(atlas=false){
  const scene=new Group(),night={value:atlas?1:0},emblems={unlocked:true}
  const p={area:'campus',ground:0,x:0,y:0,z:0,yaw:0,pitch:0}
  const fleet=atlas?createVehicles({scene,night,emblems,nav:{level:()=>0,driveLevel:()=>0,park(){}}}):null
  const rides=fleet?.rides??buildRides(scene,undefined,null,night,emblems)
  assert(rides.selectCar('fsae'))
  assert(fleet?fleet.mount('car',p):rides.mount('car',p,open))
  const wake=()=>scene.getObjectByName(name)
  function frames(count,dz=-1,shift=false,brake=false){
    for(let i=0;i<count;i++)(fleet??rides).step(p,0,dz,1/60,shift,brake)
  }
  return {scene,p,rides,wake,frames}
}

test('广工 FSAE 低速无尾流，同为 30 km/h 时三挡逐级增强，Shift 临时升挡同步',()=>{
  const {scene,p,rides,wake,frames}=drive()
  const launch=(gear,shift=false)=>{
    assert(rides.mount('car',p,open))
    assert(rides.selectSpeedGear(gear))
    assert(!wake()?.visible)
    frames(10,-1,shift)
    assert(rides.speed>0&&rides.speed*3.6<10)
    assert(!wake()?.visible)
    // Measure this gear's acceleration, then compare all launches at the same speed.
    const acceleration=rides.speed/(10/60)
    rides.step(p,0,-1,(30/3.6-rides.speed)/acceleration,shift,false)
    assert(Math.abs(rides.speed*3.6-30)<1e-6)
    assert(wake()?.visible)
    const {power,time}=wake().material.uniforms
    assert(power.value>0&&power.value<=1)
    const intensity=power.value,start=time.value
    frames(3,-1,shift)
    assert(time.value>start)
    return intensity
  }
  const first=launch(1),second=launch(2),third=launch(3)
  assert(first<second&&second<third)
  assert.equal(launch(1,true),second)
  assert.equal(rides.speedGear,1)
  assert.equal(scene.getObjectsByProperty('name',name).length,1)
  assert(!scene.getObjectByName('加速尾焰'))
  rides.step(p,0,-1,1/60,true,false,()=>false)
  assert.equal(rides.speed,0)
  assert(!wake().visible)
})

test('五校共用驾驶模型在夜间松油渐隐，刹车立即熄灭尾流并点亮制动灯，倒车不触发',()=>{
  const {scene,rides,wake,frames}=drive(true)
  assert(rides.selectSpeedGear(3))
  frames(90)
  assert(wake()?.visible)
  const {power}=wake().material.uniforms
  const peak=power.value
  frames(3,0)
  assert(wake().visible&&power.value>0&&power.value<peak)
  frames(27,0)
  assert(!wake().visible)
  frames(15)
  assert(wake().visible)
  const lamp=scene.getObjectByName('FSAE · 后制动灯').material
  const idle=lamp.emissiveIntensity
  frames(1,-1,false,true)
  assert(rides.speed>0&&rides.braking&&lamp.emissiveIntensity>idle)
  assert(!wake().visible)
  frames(150,1,true)
  assert.equal(rides.gear,'R')
  assert(rides.speed*3.6>10)
  assert(!wake().visible)
})

test('广工 FSAE 停车展示、重新上车和换车不会残留尾流',()=>{
  const {rides,p,wake,frames}=drive()
  frames(60)
  assert(wake()?.visible)
  const parked={...p,...rides.parkedPose}
  assert(rides.dismount(p,open))
  rides.previewCar(parked)
  assert(!wake()?.visible)
  assert(rides.mount('car',p,open))
  assert(!wake()?.visible)
  frames(60)
  assert(wake()?.visible)
  assert(rides.selectCar('su7',p))
  frames(60)
  assert(rides.selectCar('fsae',p))
  assert(!wake()?.visible)
})

test('广工 FSAE 车库展示不创建尾流',()=>{
  const studio=makeFSAE(new Group(),true)
  studio.animate({distance:15,speed:18,speedLimit:140,thrust:1,engineTime:1})
  assert(!studio.root.getObjectByName(name))
})
