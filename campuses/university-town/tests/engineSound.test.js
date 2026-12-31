import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {buildRides} from '../src/rides.js'
import {engineTone,engineSound} from '../src/engineSound.js'

function drive(id){
  const rides=buildRides(new Group()),p={x:0,z:0,ground:0,yaw:0}
  rides.selectCar(id)
  rides.mount('car',p,()=>true)
  let ratio=0
  return (pedal,seconds,fast=false,brake=false)=>{
    rides.step(p,0,pedal,seconds,fast,brake)
    const tone=engineTone(rides,pedal,ratio)
    ratio=tone.ratio
    return tone
  }
}

test('actual throttle raises revs, boost adds load, and release or braking cuts power',()=>{
  for(const id of ['a5','m4','ae86','mx5','e300']){
    const step=drive(id)
    const parked=step(0,.1),part=step(-.4,.15),full=step(-1,.4),boost=step(-1,.4,true)
    assert.equal(parked.gain,0)
    assert(parked.rpm<part.rpm&&part.rpm<full.rpm&&full.rpm<boost.rpm)
    assert(part.gain<full.gain&&full.gain<boost.gain)
    const coast=step(0,.1),brake=step(-1,.1,false,true)
    assert(coast.gain>0&&coast.gain<full.gain&&coast.rpm<boost.rpm)
    assert.equal(brake.load,0)
    assert.equal(step(1,1,false,true).gain,0)
    const reverse=step(1,.5)
    assert(reverse.gain>0&&reverse.rpm>parked.rpm&&reverse.gain<full.gain)
    assert.equal(step(-1,.08).load,0)
  }
})

test('E 300 instruments and sound share nine forward ratios, with a separate reverse gear',()=>{
  const tone=(speed,ratio)=>engineTone({speed,car:'e300',gear:'D',thrust:1},-1,ratio)
  let last=tone(0)
  for(let i=1;i<=100;i++){
    const next=tone(i/3.6,last.ratio)
    if(next.ratio!==last.ratio){
      assert.equal(next.ratio,last.ratio+1)
      assert.ok(next.rpm<last.rpm)
      assert.equal(tone((i-1)/3.6,next.ratio).ratio,next.ratio)
    }
    last=next
  }
  assert.equal(last.ratio,8)
  assert.equal(tone(0,last.ratio).ratio,0)
  assert.equal(engineTone({car:'e300',speed:4,gear:'R'},1,last.ratio).ratio,0)
})

test('SU7 motor follows road speed without shifts, cuts load on braking and stops at rest',()=>{
  const step=drive('su7')
  assert.equal(step(0,.1).gain,0)
  const start=step(-1,.2),fast=step(-1,1.5,true),slow=step(-1,.2,false,true)
  assert(start.gain>0&&fast.gain>start.gain)
  assert(fast.rate>start.rate&&slow.rate<fast.rate)
  assert.equal(fast.ratio,0)
  assert.equal(slow.load,0)
  assert.equal(step(0,3,false,true).gain,0)
  assert(step(1,.5).gain>0)
})

test('upshifts drop the pitch without hunting at the speed threshold',()=>{
  const car={car:'a5',gear:'D',thrust:1}
  const before=engineTone({...car,speed:8.9},-1)
  const after=engineTone({...car,speed:9.1},-1,before.ratio)
  assert(after.rpm<before.rpm)
  assert.equal(engineTone({...car,speed:8.8},-1,after.ratio).ratio,1)
  assert.equal(engineTone({...car,speed:6.8},-1,after.ratio).ratio,0)
  assert.notEqual(drive('m4')(-1,.7).rpm,drive('a5')(-1,.7).rpm)
})

test('a held pedal still sounds at cruise, and a missing audio device never blocks driving',()=>{
  const step=drive('a5')
  step(-1,1);step(-1,1)
  const cruise=step(-1,1)
  assert(cruise.gain>step(0,.1).gain)
  const sound=engineSound()
  sound.start()
  sound.drive({kind:'car'},-1,.65)
  sound.stop()
})
