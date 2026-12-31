import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4} from 'three'
import {buildCampusLibrary} from '../src/campusLibrary.js'
import {buildFlightCollision} from '../src/flightCollision.js'

const centers=[-2.595,-1.495,0,1.495,2.595]
const portalX=1138.5,gateX=portalX-3
const at=(u,d)=>({x:gateX+d,z:726.2-u,ground:4.9})
function setup(){
  const scene=new Group(),library=buildCampusLibrary(scene),{gates}=library
  const blocked=(u,d=0,y=4.9)=>gates.blocked(gateX+d,726.2-u,y)
  return {scene,library,gates,blocked}
}

test('walk through the clear entrance before reaching the indoor readers',()=>{
  const {library,gates}=setup()
  assert.ok(library.inside(library.gateSpot.x,library.gateSpot.z,library.gateSpot.ground))
  for(let x=portalX+1;x>=portalX;x-=.1){
    for(const u of [-2.04,-.95,0,.95,2.04]){
      const p={...at(u,0),x}
      assert.equal(library.height(x,p.z,p.ground),p.ground)
      assert.ok(!gates.reader(p))
      assert.ok(!gates.blocked(x,p.z,p.ground))
    }
  }
  for(const s of [-1,1]){
    for(let x=gateX;x<portalX-.32;x+=.1){
      assert.equal(library.height(x,726.2+s*3.23,4.9),null)
      assert.equal(library.height(x,726.2+s*3.23,0),0)
    }
  }
})

test('the five student card lanes line up with the main portal, clear of other doors and floors',()=>{
  const {library,gates,blocked}=setup()
  assert.ok(gates.reader(library.gateSpot))
  for(const u of centers){
    assert.ok(blocked(u))
    assert.ok(gates.reader(at(u,1)))
    assert.ok(!gates.reader(at(u,-1)))
    assert.ok(!gates.reader(at(u,3)))
    assert.ok(!gates.swipe({...at(u,1),ground:0}))
    for(const y of [0,9.352])assert.ok(!blocked(u,0,y))
  }
  for(const u of [-3.15,-2.04,-.95,.95,2.04,3.15]){
    const p=at(u,0)
    assert.equal(library.height(p.x,p.z,p.ground),null)
    assert.equal(library.height(p.x,p.z,0),0)
    assert.ok(!gates.swipe(at(u,1)))
  }
  for(const u of [-18.2,18.2]){
    assert.ok(!blocked(u))
    assert.ok(!gates.swipe(at(u,1)))
  }
  assert.ok(!blocked(0,-47))
})

test('a swipe releases just one lane, holds for the walker, then locks again',()=>{
  const {gates,blocked}=setup()
  for(const u of centers){
    const p=at(u,1.55)
    assert.ok(gates.swipe(p))
    assert.ok(!gates.swipe(p))
    gates.tick(.16,p)
    assert.ok(blocked(u))
    gates.tick(.25,p)
    for(const other of centers)assert.equal(blocked(other),other!==u)
    for(const d of [.7,.1,0,-.3,-1.12]){
      gates.tick(5,at(u,d))
      assert.ok(!blocked(u))
    }
    gates.tick(.5,at(u,-1.6))
    assert.ok(blocked(u))
  }
})

test('abandoning the entry times out and approach from inside opens towards the plaza',()=>{
  const {gates,blocked,scene}=setup()
  const p=at(0,1.6),inside=at(0,-1)
  gates.swipe(p)
  gates.tick(.45,p)
  const glass=scene.getObjectByName('图书馆 · 正门闸机 · 摆门')
  const m=new Matrix4()
  glass.getMatrixAt(4,m)
  assert.ok(m.elements[14]<gateX-1115)
  gates.tick(4,p)
  assert.ok(blocked(0))
  assert.ok(gates.reader(p))
  assert.ok(!gates.swipe(inside))
  gates.tick(.45,inside)
  glass.getMatrixAt(4,m)
  assert.ok(m.elements[14]>gateX-1115)
  assert.ok(!blocked(0)&&blocked(centers[1]))
  gates.tick(.45,at(0,.4))
  gates.tick(.45,p)
  assert.ok(blocked(0)&&gates.reader(p))
})

test('route queries do not unlock the middle gate, and flight collision follows the glass',()=>{
  const {library,gates,scene,blocked}=setup()
  assert.ok(library.path(library.gateSpot,'atrium').length)
  assert.ok(blocked(0))
  gates.swipe(library.gateSpot)
  gates.tick(.4,library.gateSpot)
  const fly=buildFlightCollision(scene)
  const through=()=>{
    const p={...at(0,1.5),y:5.55}
    fly(p,-3,0,0)
    return p.x
  }
  assert.ok(through()<gateX-.5)
  gates.tick(.5,null)
  assert.ok(through()>gateX)
})
