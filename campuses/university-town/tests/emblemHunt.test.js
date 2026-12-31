import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {emblemHunt,quizChoices} from '../src/emblemHunt.js'
import {emblemSpots} from '../src/emblemSpots.js'
import {goldEmblems} from '../src/goldEmblems.js'
import {buildRides} from '../src/rides.js'
import {rideStepStart} from '../../../packages/events/emblemPickup.js'

function memory(raw=null){
  const data=new Map([['gdut.emblems.v1',raw]])
  return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}
}
function setup(storage){
  const scene=new Group()
  const hunt=emblemHunt(goldEmblems(scene,emblemSpots),storage)
  return {scene,hunt,rides:buildRides(scene,undefined,null,null,hunt)}
}

test('步行靠近只收集同层校徽，重复靠近和重载均不重复发奖',()=>{
  const storage=memory(),spot=emblemSpots[1]
  const {hunt}=setup(storage)
  assert.equal(hunt.total,8)
  for(const other of [null,{}, {...spot,area:'east'}, {...spot,x:spot.x+1.5}, {...spot,ground:spot.ground-3.3}]){
    assert.equal(hunt.check(other),undefined)
  }
  assert.equal(hunt.count,0)
  assert.equal(hunt.check({...spot,z:spot.z+1}),spot)
  assert.equal(hunt.check(spot),undefined)
  const reload=setup(storage)
  assert.equal(reload.hunt.count,1)
  assert(reload.hunt.has(spot.id))
  assert.equal(reload.hunt.update(.016,spot),false)
  assert.equal(reload.hunt.check(spot),undefined)
})

test('大学城骑车、开车经过校徽会自动收集，桥下不会拾取桥上的校徽',()=>{
  const storage=memory(),{hunt}=setup(storage)
  const gate=emblemSpots[0],bridge=emblemSpots.find(s=>s.id==='lab-bridge')
  const below={...bridge,ground:0}
  assert.equal(hunt.check(below,rideStepStart(below,'car')),undefined)
  assert.equal(hunt.check(gate,rideStepStart(gate,'boat')),undefined)
  assert.equal(hunt.check(gate,rideStepStart(gate,'bike')),gate)
  const p={...bridge,x:bridge.x-1.8}
  const start=rideStepStart(p,'car')
  p.x+=3.6
  assert.equal(hunt.check(p,start),bridge)
  assert.equal(hunt.check(bridge),undefined)
  assert.deepEqual(setup(storage).hunt.progress().town,[gate.id,bridge.id])
})

test('FSAE 全部涂装共用集齐奖励，最后一枚前无法选车或在驾驶中换入 FSAE',()=>{
  const storage=memory()
  const {rides,hunt,scene}=setup(storage)
  const p={area:'campus',x:0,z:0,yaw:0,pitch:0,ground:0}
  const open=()=>true
  assert(!rides.selectCar('fsae'))
  assert(!rides.canSelectCar('constructor'))
  assert(rides.selectCar('m4')&&rides.mount('car',p,open))
  for(const spot of emblemSpots.slice(1).reverse()){
    assert.equal(hunt.check(spot),spot)
    assert(!hunt.unlocked)
    assert(!rides.selectCar('fsae',p))
    assert.equal(rides.car,'m4')
  }
  assert(!scene.getObjectByName('广工 FSAE'))
  hunt.check(emblemSpots[0])
  assert(hunt.unlocked&&hunt.saved)
  assert(rides.selectCar('fsae',p))
  assert.equal(rides.label,'广工 FSAE')
  const reload=setup(storage)
  assert(reload.hunt.unlocked&&reload.rides.selectCar('fsae'))
  assert(reload.rides.mount('car',p,open))
  assert.equal(reload.rides.car,'fsae')
  for(const spot of emblemSpots)assert.equal(reload.hunt.update(.02,spot),false)
})

test('损坏的存档、未知地点或重复 ID 不能解锁赛车',()=>{
  const id=emblemSpots[0].id
  for(const raw of ['{','null','{"unlocked":true,"count":8}',JSON.stringify([id,id,id,id,id,id,id,'unknown'])]){
    const {rides,hunt}=setup(memory(raw))
    assert(hunt.count<=1)
    assert(!hunt.unlocked&&!rides.canSelectCar('fsae'))
  }
})

test('无法写入时本局仍能收集并驾驶，多个标签页先后保存时合并进度',()=>{
  const unavailable=()=>{throw Error('storage disabled')}
  const local=setup({getItem:unavailable,setItem:unavailable})
  for(const spot of emblemSpots)local.hunt.check(spot)
  assert(!local.hunt.saved&&local.hunt.unlocked&&local.rides.canSelectCar('fsae'))
  const storage=memory(),a=setup(storage),b=setup(storage)
  a.hunt.check(emblemSpots[0])
  b.hunt.check(emblemSpots[1])
  assert.equal(setup(storage).hunt.count,2)
})

test('校园梗只有一个正确答案，答对立即可驾驶，重载后仍可独立收集校徽',()=>{
  const storage=memory(),{hunt,rides}=setup(storage)
  assert.equal(new Set(quizChoices).size,4)
  assert(quizChoices.includes('广工没有女同学'))
  for(const choice of quizChoices.filter(x=>x!=='广工没有女同学')){
    assert.equal(hunt.answerQuiz(choice),false)
    assert(!rides.canSelectCar('fsae'))
  }
  assert(hunt.answerQuiz('广工没有女同学'))
  assert(rides.selectCar('fsae'))
  assert.equal(hunt.count,0)
  hunt.check(emblemSpots[0])
  const reload=setup(storage)
  assert.equal(reload.hunt.count,1)
  assert(reload.rides.selectCar('fsae'))
  assert.equal(reload.hunt.check(emblemSpots[1]),emblemSpots[1])
})

test('禁止存档时答题仍能在本局解锁',()=>{
  const fail=()=>{throw Error('storage disabled')}
  const {hunt,rides}=setup({getItem:fail,setItem:fail})
  assert(hunt.answerQuiz('广工没有女同学'))
  assert(!hunt.saved&&rides.canSelectCar('fsae'))
})
