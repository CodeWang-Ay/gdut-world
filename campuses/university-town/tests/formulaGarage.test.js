import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {finishes,formulaLiveries,stock,restoreFinish,valid,formatPlate,updateFinish} from '../src/vehicleFinish.js'
import {engineTone} from '../src/engineSound.js'
import {buildRides,vehicleFactories} from '../src/rides.js'
import {makeFSAE} from '../src/fsae.js'

const e59={color:'45c6e7',green:false,plate:'E59'}
const champions=['b80f2b','e7e8e9','ee0b2d','12151d'].map(color=>({color,green:false,plate:'989'}))

test('广工 FSAE 的六款涂装与车号绑定，存档只接受原车号',()=>{
  const ids=Object.keys(finishes),index=ids.indexOf('fsae')
  assert.deepEqual(ids.slice(index-1,index+2),['e300','fsae','bike'])
  assert.equal(vehicleFactories.fsae,makeFSAE)
  const black=stock('fsae')
  assert.deepEqual(black,{color:'17181c',green:false,plate:'07',frontWing:'standard'})
  assert.deepEqual(finishes.fsae.paint,['17181c 黑银','45c6e7 银蓝','b80f2b 冠军红金',
    'e7e8e9 球衣原色','ee0b2d 冲线飘带','12151d 战术板'])
  assert.deepEqual(finishes.fsae.raceNumbers,{'17181c':'07','45c6e7':'E59',b80f2b:'989',
    e7e8e9:'989',ee0b2d:'989','12151d':'989'})
  const studio=makeFSAE(new Group(),true)
  const shell=studio.root.getObjectByName('广工 FSAE · 赛季涂装').material
  for(const v of [black,e59,...champions,black,champions[0],e59]){
    const saved=JSON.parse(JSON.stringify(v))
    assert(valid('fsae',saved))
    assert.equal(formatPlate('fsae',saved),v.plate)
    updateFinish(studio,'fsae',saved)
    assert.equal(shell.color.getHexString(),v.color)
    if(v.plate==='989')assert(shell.name.includes(formulaLiveries.find(f=>f.color===v.color).name))
    assert(shell.name.startsWith(v.plate))
  }
  for(const invalid of [{color:e59.color},{plate:e59.plate},{color:champions[0].color},{plate:'989'},{plate:'粤AFSAE7'},{green:true},{interior:'tan'},{lights:'off'}])
    assert(!valid('fsae',{...black,...invalid}))
})

test('FSAE 旧 E12 存档迁移到银蓝 E59，保留原有前翼选项并拒绝无效组合',()=>{
  const legacy={color:'3739ad',green:false,plate:'E12'}
  assert(!valid('fsae',legacy))
  assert.deepEqual(restoreFinish('fsae',legacy),{...e59,frontWing:'standard'})
  for(const frontWing of ['standard','raised','off']){
    const migrated=restoreFinish('fsae',{...legacy,frontWing})
    assert.deepEqual(migrated,{...e59,frontWing})
    assert.deepEqual(restoreFinish('fsae',migrated),migrated)
  }
  for(const invalid of [{plate:'E59'},{color:'45c6e7'},{plate:'07'},{color:'17181c'},
    {frontWing:'constructor'},{frontWing:null},{green:true},{lights:'on'},{interior:'tan'}])
    assert.deepEqual(restoreFinish('fsae',{...legacy,...invalid}),stock('fsae'))
})

test('FSAE 前翼选装随六款涂装存档，旧存档和恢复默认都装回原厂前翼',()=>{
  const black=stock('fsae')
  for(const paint of [black,e59,...champions]){
    const modes=[],model={setFrontWing:mode=>modes.push(mode)}
    for(const frontWing of ['standard','raised','off']){
      const saved=JSON.parse(JSON.stringify({...paint,frontWing}))
      assert(valid('fsae',saved))
      assert.deepEqual(restoreFinish('fsae',saved),saved)
      updateFinish(model,'fsae',saved)
    }
    for(const frontWing of ['',null,false,1,'low','constructor',['off']])
      assert(!valid('fsae',{...paint,frontWing}))
    const legacy={...paint}
    delete legacy.frontWing
    assert(valid('fsae',legacy))
    updateFinish(model,'fsae',legacy)
    updateFinish(model,'fsae',black)
    assert.deepEqual(modes,['standard','raised','off','standard','standard'])
  }
})

test('989 的金色轮圈、头盔编号与金色面罩只随冠军涂装显示',()=>{
  const car=makeFSAE(new Group())
  const get=name=>car.root.getObjectByName(name)
  const visor=get('深色面罩').material
  for(const paint of [...champions,e59,champions[3],stock('fsae')]){
    updateFinish(car,'fsae',paint)
    const active=paint.plate==='989'
    const rings=car.root.getObjectsByProperty('name','989 · 金色轮圈')
    assert.equal(rings.length,4)
    assert(rings.every(ring=>ring.visible===active))
    assert.equal(get('989 · 头盔编号').visible,active)
    assert.equal(visor.color.getHex(),active?0xe7ae35:0x132035)
  }
})

test('广工 FSAE 支持换车、驾驶舱、夜灯和电机加速，高速刹车留下轮胎印',()=>{
  const scene=new Group(),night={value:0},rides=buildRides(scene,undefined,null,night,{unlocked:true})
  const p={area:'campus',x:0,z:0,yaw:0,pitch:0,ground:0}
  rides.customize({fsae:e59})
  assert(rides.selectCar('fsae'))
  assert(rides.mount('car',p,()=>true))
  assert.equal(rides.label,'广工 FSAE')
  const shell=scene.getObjectByName('广工 FSAE · 赛季涂装').material
  assert(shell.name.startsWith('E59'))
  assert.equal(rides.speedGear,1)
  assert.equal(rides.speedLimit,80)
  assert(rides.toggleView())
  const {x,y,z,pitch}=rides.view(p)
  assert.deepEqual([x,y,z,pitch],[0,.954,.17,-.235])
  const leds=scene.getObjectByName('FSAE · 前翼灯带').material
  assert(!rides.headlights&&leds.emissiveIntensity===0)
  night.value=1
  rides.step(p,0,-1,.3,true,false)
  assert(rides.headlights&&rides.beam.direction.z<-.99&&leds.emissiveIntensity>0)
  const nose=scene.getObjectByName('FSAE · 鼻锥灯带')
  rides.customize({fsae:{...e59,frontWing:'off'}})
  assert(nose.visible&&nose.material.emissiveIntensity>0&&rides.headlights)
  assert(!rides.toggleHeadlights()&&nose.material.emissiveIntensity===0)
  assert.equal(rides.beam.direction.length(),0)
  rides.customize({fsae:{...e59,frontWing:'raised'}})
  assert(!nose.visible&&leds.emissiveIntensity===0)
  assert(rides.toggleHeadlights()&&leds.emissiveIntensity>0)
  const start=engineTone(rides,-1)
  for(let i=0;i<4;i++)rides.step(p,0,-1,1,true,false)
  assert.equal(rides.speed,100/3.6)
  const fast=engineTone(rides,-1)
  assert(fast.rate>start.rate&&fast.rpm===0&&fast.ratio===0)
  rides.step(p,0,0,.2,false,true)
  assert(rides.speed<100/3.6&&rides.skid>0)
  assert(scene.getObjectByName('急刹轮胎印'))
  rides.customize({fsae:stock('fsae')})
  assert(shell.name.startsWith('07'))
  assert(rides.selectCar('su7',p)&&rides.selectSpeedGear(3))
  assert(rides.selectCar('fsae',p))
  assert.equal(rides.speedGear,1)
  assert.equal(rides.speedLimit,80)
  assert(rides.dismount(p))
})
