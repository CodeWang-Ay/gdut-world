import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {buildRides} from '../src/rides.js'
import {brakeTone} from '../src/engineSound.js'
import {ringHeight,ringPoint} from '../src/ringDeck.js'

function setup(type='a5',p={x:0,z:0,ground:0,yaw:0}){
  const scene=new Group(),rides=buildRides(scene)
  if(type!=='bike')rides.selectCar(type)
  rides.mount(type==='bike'?'bike':'car',p,()=>true)
  const step=(dt,gas=-1,brake=false,steer=0)=>rides.step(p,steer,gas,dt,true,brake)
  return {scene,rides,p,step,marks:()=>scene.getObjectByName('急刹轮胎印')}
}

test('coasting and a held brake at rest are silent, low speed stops use the pads only',()=>{
  const {step,rides,marks}=setup()
  const silent={pad:0,ring:0,scrub:0}
  step(.8)
  step(.05,0)
  assert.deepEqual(brakeTone(rides),silent)
  step(.1,0,true)
  const light=brakeTone(rides)
  assert(light.pad>0&&light.ring>0)
  assert.equal(light.scrub,0)
  step(.8,0,true)
  assert.deepEqual(brakeTone(rides),silent)
  step(.6,1)
  assert.equal(rides.gear,'R')
  step(.1,-1)
  assert(brakeTone(rides).pad>0)
  assert.equal(marks(),undefined)
})

for(const id of ['a5','m4','su7','ae86','mx5','e300'])test(id+' hard braking follows both rear contact patches and fades after dismount',()=>{
  const {step,rides,scene,marks,p}=setup(id)
  step(1);step(1);step(.6)
  assert(!marks())
  step(.5,id==='a5'?0:1,id==='a5',.65)
  const fx=brakeTone(rides)
  assert(fx.pad>0&&fx.ring>0&&fx.scrub>0)
  const mesh=marks(),{position,color}=mesh.geometry.attributes
  const vertices=mesh.geometry.drawRange.count/12*8
  assert(vertices>32)
  const rear=scene.getObjectsByProperty('name','车轴').filter(a=>a.position.z>0)
  assert.equal(rear.length,2)
  for(const [i,axle] of rear.entries()){
    const a=vertices-4+i*2
    const x=(position.getX(a)+position.getX(a+1))/2
    const z=(position.getZ(a)+position.getZ(a+1))/2
    const wheel=axle.getWorldPosition(axle.position.clone())
    assert(Math.hypot(wheel.x-x,wheel.z-z)<.1)
    assert(Math.abs(position.getX(a)-position.getX(i*2))>.15)
  }
  const alpha=color.getW(20)
  assert(alpha>.5)
  step(.3,0)
  assert.equal(rides.skid,0)
  assert.equal(mesh.geometry.drawRange.count,vertices/8*12)
  step(.2,0,true)
  assert.equal(color.getW(vertices),0)
  assert(position.getZ(vertices)-position.getZ(vertices-1)<-1)
  rides.dismount(p)
  assert(mesh.visible)
  rides.fadeMarks(13)
  assert(color.getW(20)>0&&color.getW(20)<alpha)
  rides.fadeMarks(6)
  assert(!mesh.visible)
  assert.equal(mesh.geometry.drawRange.count,0)
})

test('the skid follows the raised ring road instead of falling to ground level',()=>{
  const [x,z,ground]=ringPoint(813,5)
  const {step,marks}=setup('a5',{x,z,ground,yaw:-Math.PI/2})
  step(1);step(1);step(.8,0,true)
  const {attributes:{position},drawRange}=marks().geometry
  const n=drawRange.count/12*8
  assert(position.getY(n-1)>position.getY(0)+.4)
  const lift=position.getY(0)-ringHeight(position.getX(0),position.getZ(0),position.getY(0),0)
  assert(lift>.068&&lift<.09)
  for(let i=0;i<n;i++){
    const y=position.getY(i),deck=ringHeight(position.getX(i),position.getZ(i),y,0)
    assert(Math.abs(y-deck-lift)<.001)
  }
})

test('a bike never deposits car tyre marks, even from top speed',()=>{
  const {step,marks}=setup('bike')
  step(1);step(1);step(1);step(.4,0,true)
  assert.equal(marks(),undefined)
})
