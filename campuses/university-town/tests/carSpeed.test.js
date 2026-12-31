import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {buildRides} from '../src/rides.js'
import {carLength} from '../src/su7.js'

const open=()=>true
const cars=[
  // Model, acceleration (m/s²), braking (m/s²), reverse limit (m/s).
  ['a5',5.4,11,4.1],
  ['m4',5.8,11.4,4.2],
  ['su7',7.7,11.65,4.2],
  ['ae86',4.8,10.5,4],
  ['mx5',4.65,10.6,3.9],
  ['e300',5.1,10.9,4],
  ['fsae',8.6,13.2,3.5]
]
function drive(id){
  const rides=buildRides(new Group(),undefined,null,null,{unlocked:true})
  const p={area:'campus',ground:0,x:0,z:0,yaw:0,pitch:0}
  assert(rides.selectCar(id))
  assert(rides.mount('car',p,open))
  function cruise(kmh,shift=false){
    for(let i=0;i<8;i++)rides.step(p,0,-1,1,shift,false)
    assert.equal(rides.speedLimit,kmh)
    assert.equal(rides.speed,kmh/3.6)
    const z=p.z
    rides.step(p,0,-1,1,shift,false)
    assert(Math.abs(z-p.z-kmh/3.6)<1e-6)
  }
  return {rides,p,cruise}
}

for(const [id,accel,brake,reverse] of cars){
  test(`${id} starts at 80 km/h and Shift temporarily raises the limit to 100`,()=>{
    const {rides,p,cruise}=drive(id)
    assert.deepEqual(rides.speedLimits,[80,100,140])
    assert.equal(rides.speedGear,1)
    assert.equal(rides.speedLimit,80)
    cruise(80)
    cruise(100,true)
    assert.equal(rides.speedGear,1)
    rides.step(p,0,-1,1/60,false,false)
    assert.equal(rides.speedLimit,80)
    assert(rides.speed>80/3.6&&rides.speed<100/3.6)
    cruise(80)
  })

  test(`${id} holds manual gears with or without Shift and downshifts gradually`,()=>{
    const {rides,p,cruise}=drive(id)
    for(const [gear,kmh] of [[2,100],[3,140]]){
      assert(rides.selectSpeedGear(gear))
      for(const shift of [false,true,false]){
        cruise(kmh,shift)
        assert.equal(rides.speedGear,gear)
      }
    }
    for(const invalid of [0,4,1.5,'2',null,NaN])assert.equal(rides.selectSpeedGear(invalid),false)
    assert.equal(rides.speedGear,3)
    assert.equal(rides.speedLimit,140)
    assert(rides.selectSpeedGear(1))
    rides.step(p,0,-1,1/60,false,false)
    assert(rides.speed>80/3.6&&rides.speed<140/3.6)
    cruise(80)
  })

  test(`${id} retains its own acceleration, braking and reverse speed`,()=>{
    const {rides,p,cruise}=drive(id)
    rides.step(p,0,-1,1,false,false)
    assert(Math.abs(rides.speed-accel)<1e-6)
    assert(rides.selectSpeedGear(3))
    cruise(140)
    rides.step(p,0,-1,1,true,true)
    assert(Math.abs(140/3.6-rides.speed-brake)<1e-6)
    for(let i=0;i<3;i++)rides.step(p,0,-1,1,true,true)
    assert.equal(rides.speed,0)
    assert.equal(rides.gear,'P')
    rides.step(p,0,1,1,true,false)
    assert.equal(rides.speed,reverse)
    assert.equal(rides.gear,'R')
    cruise(140)
  })
}

test('third gear respects thin obstacles at 140 km/h',()=>{
  const {rides,p,cruise}=drive('su7')
  assert(rides.selectSpeedGear(3))
  cruise(140)
  const wall=p.z-15
  rides.step(p,0,-1,1,false,false,(x,z,r)=>z-r>=wall||z+r<wall-.02)
  assert.equal(rides.speed,0)
  assert(p.z>=wall+carLength/2&&p.z<wall+carLength/2+.14)
})

test('changing cars at speed resets each model to first gear',()=>{
  const {rides,p,cruise}=drive('fsae')
  for(const [id] of cars){
    assert(rides.selectSpeedGear(3))
    cruise(140)
    assert(rides.selectCar(id,p))
    assert.equal(rides.speedGear,1)
    assert.equal(rides.speedLimit,80)
    cruise(80)
  }
})

test('leaving the car clears the gear and neither the bike nor the next drive inherits it',()=>{
  const {rides,p}=drive('m4')
  assert(rides.selectSpeedGear(3))
  assert(rides.dismount(p))
  assert.equal(rides.selectSpeedGear(3),false)
  assert.equal(rides.speedGear,null)
  assert.equal(rides.speedLimit,null)
  assert(rides.mount('car',p,open))
  assert.equal(rides.speedGear,1)
  assert.equal(rides.speedLimit,80)
  assert(rides.selectSpeedGear(3))
  assert(rides.mount('bike',p,open))
  assert.deepEqual(rides.speedLimits,[30,50])
  assert.equal(rides.selectSpeedGear(3),false)
  assert.equal(rides.speedGear,1)
  assert.equal(rides.speedLimit,30)
  assert(rides.selectSpeedGear(2))
  assert(rides.mount('car',p,open))
  assert.equal(rides.speedGear,1)
  assert.equal(rides.speedLimit,80)
})
