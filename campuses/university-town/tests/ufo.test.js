import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {encounter,plaza,trajectory} from '../src/ufoEvent.js'
import {saucer} from '../src/ufoModel.js'

test('night encounters use eligible time, a 20% draw and 15 minute cooldown',()=>{
  let draws=0
  const e=encounter(()=>++draws===1?.2:.19)
  for(let i=0;i<1000;i++)e.step(1,{eligible:false})
  assert.equal(draws,0)
  for(let i=0;i<359;i++)e.step(1,{eligible:true})
  assert.equal(draws,1)
  assert.ok(e.step(1,{eligible:true}))
  assert.equal(draws,2)
  e.end()
  for(let i=0;i<899;i++)e.step(1,{eligible:true})
  assert.equal(draws,2)
  e.step(1,{eligible:true})
  assert.equal(draws,3)
})
test('the manual arrival point gets a three-second lock, ascent, fade and a single wake',()=>{
  const e=encounter()
  e.start(true)
  let held=0,wakes=0,maxRise=0,fade=0
  for(let i=0;i<410;i++){
    const s=e.step(.1,{player:plaza,eligible:true})
    if(!s)continue
    if(s.contact&&!s.lift)held+=.1
    if(s.lift){assert.ok(held>=2.8);maxRise=Math.max(maxRise,s.rise);fade=Math.max(fade,s.fade)}
    if(s.wake)wakes++
  }
  assert.equal(wakes,1);assert.equal(maxRise,1);assert.equal(fade,1);assert.ok(!e.active)
})
test('leaving the beam breaks contact, drone triggers evasion without abducting the observer',()=>{
  const e=encounter()
  e.start()
  let close=false,end=false
  for(let i=1;i<=770;i++){
    const s=e.step(.1,{eligible:true,player:i>275&&i<292?plaza:null,drone:i===440?trajectory(44):null})
    if(!s)continue
    if(s.droneNear&&s.evade>0)close=true
    if(s.done)end=true
    assert.ok(!s.lift&&!s.wake)
  }
  assert.ok(close&&end)
})
test('reusable saucer avoids drone collision geometry and has finite transforms throughout flight',()=>{
  const scene=new Scene(),model=saucer(scene)
  assert.equal(scene.children.length,1)
  assert.ok(scene.children[0].userData.skipFlightCollision)
  for(const age of [0,16,22,32,54,68,72,75]){
    model.draw({...trajectory(age),age,lift:0})
    scene.updateMatrixWorld()
    scene.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  }
  model.hide();assert.equal(scene.children[0].visible,false)
})
