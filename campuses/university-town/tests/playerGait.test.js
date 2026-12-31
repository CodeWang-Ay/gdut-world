import test from 'node:test'
import assert from 'node:assert/strict'
import {playerGait,playerStep} from '../src/playerGait.js'

function runAt(speed,fps){
  const gait=playerGait(),p={x:0,z:0,yaw:0}
  let state=gait.sample(p,1/fps),cycles=0
  for(let i=1;i<=fps;i++){
    p.z=-speed*i/fps
    const next=gait.sample(p,1/fps)
    cycles+=(1+next.cycle-state.cycle)%1
    state=next
  }
  return {state,cycles,gait,p}
}

test('sprinting lengthens the stride with a stable cadence across frame rates',()=>{
  const walk=runAt(3.18,60),run=runAt(6.85,60)
  assert(run.cycles>walk.cycles&&run.cycles<2)
  assert(run.state.stance<walk.state.stance)
  for(const fps of [24,30,90,120]){
    const other=runAt(6.85,fps)
    assert(Math.abs(other.cycles-run.cycles)<1e-7)
    assert(Math.abs(other.state.run-run.state.run)<1e-7)
  }
})

test('the planted shoe matches ground speed and recovery lifts the heel',()=>{
  for(const speed of [1.4,3.18,6.85]){
    const {state,cycles}=runAt(speed,60)
    const foot=f=>playerStep({...state,cycle:f},1)
    const first=foot(0),next=foot(cycles/60)
    assert(Math.abs(next.sole-first.sole-speed/60)<1e-7)
    assert.equal(first.ankle,next.ankle)
    assert(foot(.65).ankle>first.ankle)
    if(speed>6)assert(foot(.45).toe>.3)
    for(const f of [0,state.stance]){
      const before=foot((1+f-1e-6)%1),after=foot(f+1e-6)
      assert(Math.abs(before.sole-after.sole)<.0001)
    }
  }
})

test('stopping blends to rest, teleporting and remounting reset the pose',()=>{
  const {state,gait,p}=runAt(6.85,60)
  const stopped=gait.sample(p,1/60)
  assert(stopped.weight>0&&stopped.weight<state.weight)
  assert.equal(stopped.stance,state.stance)
  for(let i=0;i<20;i++)gait.sample(p,1/60)
  assert.equal(gait.sample(p,1/60).weight,0)
  assert.equal(gait.sample({...p,x:55},1/60).weight,0)
  gait.reset()
  assert.equal(gait.sample(p,1/60).cycle,0)
})
