import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {createVehicles} from '../packages/vehicles/atlas.mjs'

const {cos,sin,hypot}=Math
const cars=['a5','m4','su7','ae86','mx5','e300','fsae','bike']
// Local coordinates on the actual gate or checkpoint. The second point
// has room for a bicycle, but not for the mirrors of a full-width car.
const gates=[
  ['dongfeng-road',[-2,0],[-4.3,2]],
  ['shahe',[-6,0],[-3.2,-1.25]],
  ['panyu',[-4,0],[4.5,0]],
  ['jieyang',[36.6,0],[33.2,-1.25]]
]
// Surface heights at the junctions where walks used to cover a lane.
// Include the new routes past the Shahe residences and Jieyang west stand.
const crossings={
  'dongfeng-road':[[29.6,-119.5,.108],[-52,-117,.108],[8.5,-333.5,.108],
    [-37,-278,.112],[-363.7,-344,.108],[-208.6,-385,.108]],
  shahe:[[13,40.25,.089],[-76,55,.079],[-78,68,.079],[-85,78,.079],[-89.73,46.35,.073]],
  panyu:[[23,19,.112],[26,17,.1]],
  jieyang:[[-521,-20.7,.092],[-207,-166.5,.092],[-464.8,91.4,.09],
    [17,-144.7,.092],[374.563,-157.595,.09],[373.097,-131.94,.09]]
}

for(const [name,barrier,narrow] of gates)test(name+' campus traffic',async t=>{
  const root='../campuses/'+name+'/src/'
  const {entry}=await import(root+(name==='dongfeng-road'?'grounds.mjs':'layout.mjs'))
  const {makeNavigation,stops}=await import(root+'navigation.mjs')
  const {campus}=await import(root+'campus.mjs')
  const camp=campus(),nav=makeNavigation(camp)
  const fleet=createVehicles({camp,nav,scene:new Group(),emblems:{unlocked:true}})
  const {rides}=fleet
  const c=cos(entry.a),s=sin(entry.a)
  const world=(u,v)=>[entry.x+u*c-v*s,entry.z+u*s+v*c]
  const outside=p=>(p.z-entry.z)*c-(p.x-entry.x)*s

  for(const id of cars)await t.test(id+' enters through the gate, brakes, parks and remounts',()=>{
    fleet.reset()
    const kind=id==='bike'?'bike':'car',p=nav.spawn(stops.gate)
    if(kind==='car')assert.ok(fleet.selectCar(id,p))
    assert.ok(fleet.mount(kind,p))
    assert.equal(rides.kind,kind)
    if(kind==='car')assert.equal(rides.car,id)
    assert.ok(outside(p)>5,'mount outside the gate')
    const chase=fleet.view(p)
    assert.equal(rides.toggleView(),true)
    const seat=fleet.view(p)
    assert.ok(chase.y>seat.y)
    assert.equal(rides.toggleView(),false)
    const start={...p}
    for(let i=0;i<420&&hypot(p.x-start.x,p.z-start.z)<29;i++)fleet.step(p,0,-1,1/30,true,false)
    assert.ok(outside(p)<-10,'failed to drive through the gate')
    assert.ok(rides.speed>0)
    for(let i=0;i<160&&rides.speed;i++)fleet.step(p,0,0,1/30,false,true)
    assert.equal(rides.speed,0)
    assert.equal(rides.contact,false)
    assert.equal(p.ground,p.y)
    const parked={...p}
    assert.ok(fleet.dismount(p))
    assert.equal(rides.kind,null)
    assert.equal(nav.level(p.x,p.z,p.y),p.y)
    assert.equal(nav.level(parked.x,parked.z,parked.y),null)
    assert.equal(fleet.nearby(p),kind)
    assert.ok(fleet.mount(kind,p))
    assert.ok(hypot(p.x-parked.x,p.z-parked.z)<.01)
    assert.ok(fleet.recall(p))
    assert.equal(rides.kind,kind)
  })

  await t.test('junctions keep the asphalt clear for a full-width car',()=>{
    fleet.reset()
    for(const [x,z,road] of crossings[name]){
      const y=nav.driveLevel(x,z,road,1.11)
      assert.ok(y!==null&&Math.abs(y-road)<1e-5,'road at '+[x,z]+' height '+y)
    }
  })
  await t.test('gate solids and vehicle widths are enforced',()=>{
    fleet.reset()
    assert.equal(nav.driveLevel(...world(...barrier),.1,.36),null)
    const q=world(...narrow),h=nav.level(...q)
    assert.ok(Number.isFinite(nav.driveLevel(...q,h,.36)))
    assert.equal(nav.driveLevel(...q,h,1.11),null)
    assert.equal(nav.driveLevel(9999,9999,0,1),null)
  })
  await t.test('outdoor stops find a safe road, elevated walks and rooms stay on foot',()=>{
    for(const [key,pose] of Object.entries(stops)){
      // Panyu's teaching courtyard is above the red steps at the arch.
      const blocked=name==='dongfeng-road'&&/^(hall|class\d+|lib(court|top|sky|study|books|\d+)|teach\d+|bridge)$/.test(key)||
        name==='panyu'&&key==='teach'||
        name==='jieyang'&&['lake','atrium','skylight'].includes(key)
      for(const kind of ['car','bike']){
        fleet.reset()
        const p=nav.spawn(pose)
        if(kind==='car')assert.ok(fleet.selectCar('su7',p))
        assert.equal(fleet.mount(kind,p),!blocked,key+' '+kind)
        if(blocked)continue
        assert.ok(Number.isFinite(nav.driveLevel(p.x,p.z,p.y,kind==='bike'?.36:1.11)),key)
        assert.ok(fleet.dismount(p),key)
        assert.equal(nav.level(p.x,p.z,p.y),p.y,key)
      }
    }
  })
  if(name==='jieyang')await t.test('the lake and pedestrian bridges are not drivable',()=>{
    fleet.reset()
    assert.equal(nav.level(0,120),null)
    const bridge=nav.spawn(stops.lake)
    assert.ok(bridge.y>1)
    for(const r of [.36,1.11]){
      assert.equal(nav.driveLevel(0,120,0,r),null)
      assert.equal(nav.driveLevel(bridge.x,bridge.z,bridge.y,r),null)
    }
  })
})
