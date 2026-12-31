import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {parkingIndex,streetParking} from '../src/streetParking.js'
import {parkCar} from '../src/parkedCars.js'
import {buildProps} from '../src/props.js'
import {buildRides} from '../src/rides.js'
import {stock} from '../src/vehicleFinish.js'

const open=()=>true
const pose=(x,z,yaw=0)=>({x,z,yaw,ground:0,pitch:0})
function setup(store){
  const scene=new Group(),rides=buildRides(scene)
  const group=new Group()
  group.position.set(99,0,100)
  group.rotation.y=Math.PI/2
  scene.add(group)
  parkCar(group,{x:0,z:1,color:0x224488,id:'m4'})
  buildProps(group,{bikes:[{x:0,z:12,yaw:Math.PI/2,blue:true}]})
  const fleet=streetParking(scene,rides,()=>false,()=>0,store)
  const mount=v=>{
    const p=pose(v.x,v.z,v.yaw)
    const free=(...args)=>!fleet.blocked(...args)
    assert.ok(fleet.take(v,v.id,()=>rides.mount(v.id==='bike'?'bike':'car',p,free,v)))
    assert.equal(fleet.nearest(p),null)
    assert.ok(!fleet.blocked(p.x,p.z,.25))
    return p
  }
  const park=p=>{
    const before={...p},snapshot=rides.parkedPose
    assert.ok(rides.dismount(p))
    fleet.park(before,snapshot)
    assert.ok(!fleet.blocked(p.x,p.z,.28))
    return fleet.nearest(p)
  }
  return {rides,scene,fleet,mount,park}
}

test('Picking a parked car keeps its identity, paint and position through a reload without changing the garage',()=>{
  const saved=new Map(),store={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}
  const {rides,scene,fleet,mount,park}=setup(store)
  const start=pose(100,100)
  const v=fleet.nearest(start)
  assert.equal(v.id,'m4')
  assert.ok(Math.abs(v.yaw-Math.PI/2)<1e-8)
  fleet.focus(start)
  assert.ok(scene.getObjectByName('宝马 M4 Competition').visible)
  const p=mount(v)
  assert.equal(rides.car,'m4')
  assert.equal(rides.garageCar,'a5')
  const personal={...stock('m4'),color:'164da9'}
  rides.customize({m4:personal})
  assert.equal(rides.parkedPose.finish.color,'224488')
  for(let i=0;i<40;i++)rides.step(p,0,-1,.05,false,false)
  const end={...p},moved=park(p)
  assert.ok(end.x<start.x-5)
  assert.equal(rides.car,'a5')
  assert.equal(moved.key,v.key)
  assert.equal(moved.x,end.x)
  assert.equal(moved.yaw,end.yaw)
  assert.equal(fleet.nearest(start),null)
  assert.equal(fleet.blocked(end.x,end.z,.2),true)
  const again=setup(store)
  assert.equal(again.fleet.nearest(start),null)
  const reloaded=again.fleet.nearest(p)
  assert.equal(reloaded.key,v.key)
  assert.equal(reloaded.x,end.x)
  assert.equal(reloaded.finish.plate,v.finish.plate)
  again.mount(reloaded)
  assert.equal(again.rides.parkedPose.finish.color,'224488')
  assert.ok(rides.selectCar('m4'))
  assert.ok(rides.mount('car',start))
  assert.equal(rides.parkedPose.finish.color,personal.color)
})

test('A borrowed bike stays where it was left when storage is blocked, with no duplicate at its rack',()=>{
  const deny=()=>{throw Error('no storage')}
  const {rides,fleet,mount,park}=setup({getItem:deny,setItem:deny})
  const bike=fleet.nearest(pose(111,100))
  assert.equal(bike.id,'bike')
  assert.ok(bike.blue)
  const p=mount(bike)
  assert.equal(rides.label,'共享单车')
  for(let i=0;i<40;i++)rides.step(p,0,-1,.05,false,false)
  const moved=park(p)
  assert.equal(moved.key,bike.key)
  assert.equal(fleet.nearest(bike),null)
  assert.ok(moved.blue)
  const again=mount(moved)
  assert.equal(again.z,moved.z)
  assert.equal(park(again).key,bike.key)
})

test('Summoning the same personal car moves it once and does not move a street car of the same make',()=>{
  const {rides,fleet,park}=setup()
  rides.selectCar('m4')
  const first=pose(127,100),second=pose(133,100)
  for(const p of [first,second]){
    assert.ok(fleet.take(null,'m4',()=>rides.mount('car',p,open)))
    assert.equal(fleet.nearest(first),null)
    assert.equal(park(p).owned,true)
  }
  assert.equal(fleet.nearest(first),null)
  assert.equal(fleet.nearest(second).id,'m4')
  assert.equal(fleet.nearest(pose(100,100)).finish.color,'224488')
})

test('A garage swap reuses the old footprint only on success and leaves the personal bike and public cars alone',()=>{
  const saved=new Map(),store={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}
  const {fleet,rides,park}=setup(store)
  const bay=pose(150,100),rack=pose(170,100)
  for(const [id,type,at] of [['a5','car',bay],['bike','bike',rack]]){
    const p={...at}
    assert.ok(fleet.take(null,id,()=>rides.mount(type,p,open)))
    assert.ok(park(p).owned)
  }
  const old=fleet.personal('car')
  assert.equal(fleet.take(null,'m4',()=>false),false)
  assert.equal(fleet.nearest(bay),old)
  assert.ok(fleet.blocked(150,100,.2))
  assert.equal(setup(store).fleet.personal('car').id,'a5')
  fleet.focus(bay)
  assert.ok(rides.selectCar('m4'))
  const p={...bay}
  assert.ok(fleet.take(null,'m4',()=>rides.mount('car',p,(...args)=>!fleet.blocked(...args))))
  assert.deepEqual([p.x,p.z],[bay.x,bay.z])
  assert.equal(fleet.personal('car'),fleet.current)
  assert.equal(fleet.recall('car'),false)
  assert.equal(setup(store).fleet.personal('car'),undefined)
  assert.equal(park(p).id,'m4')
  const again=setup(store)
  assert.equal(again.fleet.personal('car').id,'m4')
  assert.ok(again.fleet.personal('bike').owned)
  assert.equal(again.fleet.nearest(pose(100,100)).id,'m4')
})

test('Remote returns clear the nearby preview, collisions and saves, without returning a borrowed vehicle',()=>{
  const saved=new Map(),store={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}
  const {fleet,rides,mount,park,scene}=setup(store)
  const bay=pose(127,100)
  rides.selectCar('m4')
  assert.ok(fleet.take(null,'m4',()=>rides.mount('car',{...bay},open)))
  const p={...bay},mine=park(p)
  fleet.focus(p)
  const model=scene.getObjectByName('宝马 M4 Competition')
  assert.ok(model.visible)
  assert.equal(fleet.recall('car'),'saved')
  assert.ok(!model.visible)
  assert.ok(!fleet.blocked(bay.x,bay.z,.25))
  assert.equal(fleet.nearest(p),null)
  assert.equal(fleet.take(mine,mine.id,()=>true),false)
  const borrowed=fleet.nearest(pose(100,100)),driver=mount(borrowed)
  assert.equal(fleet.recall('car'),false)
  for(let i=0;i<40;i++)rides.step(driver,0,-1,.05,false,false)
  const moved=park(driver)
  assert.equal(fleet.recall('car'),false)
  const again=setup(store)
  assert.equal(again.fleet.nearest(driver).key,moved.key)
  assert.equal(again.fleet.nearest(bay),null)
})

test('Old saves with several personal cars keep only the last valid car and support separate bike returns',()=>{
  const record=x=>({...pose(x,100),y:0,roll:0})
  let data=JSON.stringify({'garage/a5':record(150),'garage/bike':record(160),'garage/m4':record(170),'garage/mx5':{}})
  const store={getItem:()=>data,setItem:(_,v)=>{data=v}}
  const {fleet}=setup(store)
  assert.equal(fleet.nearest(pose(150,100)),null)
  assert.equal(fleet.personal('car').id,'m4')
  assert.deepEqual(Object.keys(JSON.parse(data)),['garage/bike','garage/m4'])
  assert.equal(fleet.recall('bike'),'saved')
  assert.equal(fleet.nearest(pose(160,100)),null)
  const again=setup({...store,setItem(){throw Error('storage blocked')}})
  assert.equal(again.fleet.personal('bike'),undefined)
  assert.equal(again.fleet.recall('car'),'session')
  assert.equal(again.fleet.nearest(pose(170,100)),null)
})

test('Tight bays prefer the last car until facing its neighbour. Other storeys never select or block it',()=>{
  const index=parkingIndex()
  const left={...pose(7,8),id:'su7',key:'left'},right={...pose(9.72,8),id:'a5',key:'right'}
  index.insert(left,true)
  index.insert(right)
  const p=pose(8.42,8)
  assert.equal(index.nearest(p),left)
  assert.equal(index.nearest({...p,yaw:-Math.PI/2}),right)
  assert.equal(index.nearest({...p,ground:3.6}),null)
  assert.equal(index.blocked(7,8,.2,3.6),false)
  assert.equal(index.take('left',()=>{
    assert.ok(!index.blocked(7,8,.2))
    assert.ok(index.blocked(9.72,8,.2))
    return false
  }),false)
  assert.ok(index.blocked(7,8,.2))
  assert.equal(index.nearest(p),left)
})
