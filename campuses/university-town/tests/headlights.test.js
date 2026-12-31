import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {buildRides} from '../src/rides.js'
import {inspection,stepInspection} from '../src/playerCamera.js'
import {stock} from '../src/vehicleFinish.js'
import {weatherSurfaces} from '../src/weatherSurfaces.js'

function setup(){
  const scene=new T.Scene(),night={value:0},rides=buildRides(scene,undefined,null,night,{unlocked:true})
  const p={area:'campus',x:0,z:0,ground:0,yaw:0,pitch:0}
  const tick=(dt=.016)=>rides.step(p,0,0,dt,false,false)
  return {scene,night,rides,p,tick}
}

test('日夜自动切换、手动开关、换车和下车同步更新各车型的近光',()=>{
  const {scene,night,rides,p,tick}=setup()
  assert(rides.mount('car',p,()=>true))
  for(const [id,name] of Object.entries({a5:'矩阵式 LED 日行灯',m4:'矩阵式 LED 日行灯',su7:'水滴大灯 · 日间行车灯',ae86:'矩形卤素大灯',mx5:'琥珀色光圈',e300:'数字大灯 · 近光'})){
    assert(rides.selectCar(id,p))
    const lamp=scene.getObjectByName(rides.label).getObjectByName(name).material
    assert(!rides.headlights)
    const dim=lamp.emissiveIntensity
    night.value=1
    tick(id==='mx5'||id==='ae86'?.45:.016)
    assert(rides.headlights&&lamp.emissiveIntensity>dim)
    assert(!rides.toggleHeadlights())
    tick()
    assert.equal(lamp.emissiveIntensity,dim)
    assert.equal(rides.beam.direction.length(),0)
    night.value=0
    tick()
    assert(rides.toggleHeadlights())
    tick(id==='mx5'||id==='ae86'?.45:.016)
    assert(lamp.emissiveIntensity>dim)
  }
  assert(rides.dismount(p))
  assert(!rides.headlights&&rides.beam.direction.length()===0)
  night.value=1
  assert(rides.mount('bike',p,()=>true))
  assert(!rides.toggleHeadlights())
})

test('临时开灯升起 MX-5 跳灯，关闭后恢复收起，车库设置仍然生效',()=>{
  const {scene,night,rides,p,tick}=setup()
  const cars={mx5:{...stock('mx5'),lights:'closed'}}
  night.value=1
  rides.customize(cars)
  rides.selectCar('mx5')
  rides.mount('car',p,()=>true)
  const pod=scene.getObjectByName('左跳灯')
  assert(!rides.headlights&&pod.rotation.x===0)
  rides.toggleHeadlights()
  tick()
  assert(pod.rotation.x>0)
  rides.toggleHeadlights()
  tick()
  assert.equal(pod.rotation.x,0)
  cars.mx5={...cars.mx5,lights:'on'}
  rides.customize(cars)
  tick()
  assert(rides.headlights&&pod.rotation.x>0)
})

test('路面着色器使用车头方向，切换驾驶位后保持照明',()=>{
  const {scene,night,rides,p,tick}=setup()
  const mat=new T.MeshBasicMaterial()
  mat.userData.campusTerrain=true
  scene.add(new T.Mesh(new T.PlaneGeometry(100,100),mat))
  weatherSurfaces(scene,{material:{uniforms:{night,cover:{value:0}}}},null,{},rides.beam)
  const shader={...T.ShaderLib.basic,uniforms:{}}
  mat.onBeforeCompile(shader)
  assert.match(shader.fragmentShader,/dot\(delta,beamDirection\)/)
  const direction=shader.uniforms.beamDirection.value
  const {beamHigh,beamRight,beamLens,beamColor}=shader.uniforms
  assert.equal(beamLens.value,rides.beam.lens)
  assert.equal(beamColor.value,rides.beam.color)
  night.value=1
  rides.mount('car',p,()=>true)
  assert(direction.z<-.99)
  assert.equal(beamHigh.value,0)
  rides.toggleHighBeam()
  rides.toggleView()
  p.yaw=Math.PI/2
  tick()
  assert(direction.x<-.99)
  assert(beamRight.value.z<-.99)
  assert.equal(beamHigh.value,1)
  assert(rides.beam.origin.x<p.x-2)
  rides.reset()
  assert.equal(direction.length(),0)
  assert.equal(beamHigh.value,0)
})

test('七款车自动近光，手动远光可切回近光或熄灯，换车和白天清除远光',()=>{
  const {rides,p,tick,night}=setup()
  const {beam}=rides
  night.value=1
  rides.mount('car',p)
  for(const id of ['a5','m4','su7','e300','ae86','mx5','fsae']){
    assert(rides.selectCar(id,p))
    tick(.5)
    assert(rides.headlights&&!rides.highBeam,id)
    assert(beam.direction.z<-.99&&beam.high.value===0,id)
    assert(beam.lens.x>0&&beam.origin.y>0&&beam.origin.z<p.z-1.5,id)
    assert.equal(beam.color.r>beam.color.b,id==='mx5'||id==='ae86',id)
    assert(rides.toggleHighBeam())
    assert.equal(beam.high.value,1)
    assert(!rides.toggleHighBeam())
    assert(rides.headlights&&beam.high.value===0)
    rides.toggleHighBeam()
    assert(!rides.toggleHeadlights())
    assert(!rides.highBeam&&beam.high.value===0&&beam.direction.length()===0)
    assert(rides.toggleHeadlights())
    assert(!rides.highBeam)
    rides.toggleHighBeam()
  }
  night.value=0
  tick()
  assert(!rides.highBeam&&!rides.headlights)
  assert(rides.toggleHighBeam())
  assert(rides.dismount(p))
  assert(!rides.highBeam&&beam.high.value===0)
  assert(rides.mount('bike',p))
  assert(!rides.toggleHighBeam())
})

test('AE86 和 MX-5 从关灯直切远光需等灯盖升到位，车库偏好保留',()=>{
  for(const id of ['ae86','mx5']){
    const {rides,p,tick,night}=setup(),{beam}=rides
    const finish={...stock(id),lights:'off'}
    night.value=1
    rides.customize({[id]:finish})
    rides.selectCar(id)
    rides.mount('car',p)
    assert(!rides.headlights)
    assert(rides.toggleHighBeam())
    tick(.2)
    assert(rides.headlights&&beam.high.value===0&&beam.direction.length()===0)
    tick(.25)
    assert(beam.high.value===1&&beam.direction.z<-.99)
    assert(!rides.toggleHeadlights())
    assert(!rides.highBeam&&beam.high.value===0&&beam.direction.length()===0)
    tick(.5)
    assert.equal(finish.lights,'off')
  }
})

test('方程式前翼抬升时灯位同步升高，拆掉前翼后由鼻锥灯投光',()=>{
  const {rides,p,tick,night}=setup(),{beam}=rides
  night.value=1
  rides.selectCar('fsae')
  rides.mount('car',p)
  const height=beam.origin.y,spacing=beam.lens.x
  rides.customize({fsae:{...stock('fsae'),frontWing:'raised'}})
  tick()
  assert(Math.abs(beam.origin.y-height-.06)<1e-6)
  rides.customize({fsae:{...stock('fsae'),frontWing:'off'}})
  tick()
  assert(beam.origin.y>height+.2&&beam.lens.x<spacing/2)
})

test('MX-5 白天平盖，升起后才照亮路面，熄灯立即收光并平滑合盖',()=>{
  const {scene,night,rides,p,tick}=setup()
  rides.selectCar('mx5')
  rides.mount('car',p)
  const left=scene.getObjectByName('左跳灯'),right=scene.getObjectByName('右跳灯')
  const lamp=scene.getObjectByName('琥珀色光圈').material
  assert.equal(left.rotation.x,0)
  night.value=1
  tick(.2)
  assert(left.rotation.x>0&&left.rotation.x<.6&&left.rotation.x===right.rotation.x)
  assert.equal(lamp.emissiveIntensity,0)
  assert.equal(rides.beam.direction.length(),0)
  tick(.25)
  assert(left.rotation.x>.6&&lamp.emissiveIntensity>0&&rides.beam.direction.z<-.99)
  rides.toggleHeadlights()
  assert.equal(lamp.emissiveIntensity,0)
  assert.equal(rides.beam.direction.length(),0)
  tick(.2)
  assert(left.rotation.x>0&&left.rotation.x<.6)
  tick(.25)
  assert.equal(left.rotation.x,0)
  rides.toggleHeadlights()
  tick(.5)
  assert(lamp.emissiveIntensity>0)
  night.value=0
  tick(.5)
  assert.equal(left.rotation.x,0)
  assert.equal(right.rotation.x,0)
})

test('MX-5 360° 展示每圈翻灯一次，退出和手动接管不改车库设置',()=>{
  const {scene,rides,p,tick}=setup()
  const finish={...stock('mx5'),lights:'off'}
  rides.customize({mx5:finish})
  rides.selectCar('mx5')
  rides.mount('car',p)
  const pod=scene.getObjectByName('左跳灯')
  const orbit=inspection('car',1.6,true)
  function advance(){
    stepInspection(orbit,.05)
    rides.setInspectionAngle(orbit.angle)
    tick(.05)
  }
  let count=0
  for(let i=0;i<960;i++){
    const wasOn=rides.headlights
    advance()
    if(!wasOn&&rides.headlights)count++
  }
  assert.equal(count,3) // The initial pass, then the front at 24 s and 48 s.
  for(let i=0;i<10;i++)advance()
  assert(pod.rotation.x>.6)
  assert(!rides.toggleHeadlights())
  for(let i=0;i<18;i++)advance()
  assert.equal(pod.rotation.x,0)
  rides.setInspectionAngle(0)
  tick()
  rides.setInspectionAngle(Math.PI)
  tick(.5)
  assert(pod.rotation.x>.6)
  rides.setInspectionAngle(null)
  tick(.5)
  assert(!rides.headlights&&pod.rotation.x===0)
  assert.equal(finish.lights,'off')
  rides.toggleHeadlights()
  tick(.5)
  rides.setInspectionAngle(Math.PI)
  tick(.5)
  assert.equal(pod.rotation.x,0)
  rides.setInspectionAngle(null)
  tick(.5)
  assert(rides.headlights&&pod.rotation.x>.6)
})
