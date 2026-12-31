import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {createGhost} from '../src/raceGhost.js'

function record(car){
  const scene=new Group(),p={x:120,z:300,ground:6,yaw:Math.PI-.1}
  const ghost=createGhost({scene,player:()=>p,car})
  ghost.tick(-100)
  ghost.tick(0)
  assert.equal(scene.children.length,0)
  Object.assign(p,{z:304,ground:6.4,yaw:-Math.PI+.1})
  ghost.tick(200)
  p.z=305
  ghost.tick(244)
  const result=ghost.finish(244)
  ghost.dispose()
  assert.deepEqual(result.frames.map(f=>f[0]),[0,200,244])
  return JSON.parse(JSON.stringify(result))
}

for(const car of ['su7','fsae','bike']){
  test(car+' ghost interpolates the overpass and the short turn through ±π, without touching the player',()=>{
    const scene=new Group(),p={x:120,z:325,ground:6,yaw:0}
    const ghost=createGhost({scene,player:()=>p,previous:record(car),car})
    assert.equal(scene.children.length,1)
    const mesh=scene.children[0]
    ghost.tick(-50)
    assert.ok(!mesh.visible)
    ghost.tick(100)
    assert.ok(mesh.visible&&mesh.material.transparent&&!mesh.material.depthWrite)
    assert.ok(mesh.material.opacity>0&&mesh.material.opacity<.6)
    assert.equal(mesh.position.z,302)
    assert.ok(Math.abs(mesh.position.y-6.24)<.001)
    assert.ok(Math.abs(mesh.rotation.y-Math.PI)<.001)
    assert.ok(Math.abs(mesh.rotation.x-Math.atan(.1))<.001)
    assert.deepEqual(p,{x:120,z:325,ground:6,yaw:0})
    p.z=301
    ghost.tick(125)
    assert.ok(!mesh.visible,'the ghost is between the camera and driver')
    p.z=304
    ghost.tick(200)
    assert.ok(!mesh.visible,'the player overlaps the ghost')
    p.z=330
    ghost.tick(222)
    assert.ok(mesh.visible)
    assert.equal(mesh.position.z,304.5)
    ghost.tick(245)
    assert.ok(!mesh.visible)
    let disposed=0
    for(const resource of [mesh.geometry,mesh.material])resource.addEventListener('dispose',()=>disposed++)
    ghost.dispose()
    ghost.dispose()
    assert.equal(scene.children.length,0)
    assert.equal(disposed,2)
  })
}

test('missing player and corrupt or mismatched local records do not interrupt a race',()=>{
  const headless=createGhost({car:'m4'})
  headless.tick(555)
  assert.equal(headless.finish(1200),null)
  headless.dispose()
  const scene=new Group(),player=()=>({x:1000,z:1100,yaw:0})
  for(const previous of [null,{},record('su7'),{car:'m4',frames:[null,null]},
    {car:'m4',frames:[[0,0,0,0,0],[0,1,1,1,1]]}]){
    const ghost=createGhost({scene,car:'m4',player,previous})
    ghost.tick(100)
    assert.equal(scene.children.length,0)
    assert.ok(ghost.finish(120))
    ghost.dispose()
  }
})

test('the saved endpoint uses the finish gate timestamp even on a later frame',()=>{
  const ghost=createGhost({player:()=>({x:1200,z:978,yaw:-.5}),car:'mx5'})
  ghost.tick(500)
  ghost.tick(701)
  assert.deepEqual(ghost.finish(700).frames.map(f=>f[0]),[0,500,700])
  ghost.dispose()
})

test('a thirty-minute run keeps both endpoints and stays within a bounded storage budget',()=>{
  const p={x:1200,z:1200,yaw:-Math.PI,ground:7.69}
  const ghost=createGhost({player:()=>p,car:'a5'})
  for(let t=0;t<1800000;t+=17)ghost.tick(t)
  p.z=1201
  const record=ghost.finish(1800000)
  assert.equal(record.frames[0][0],0)
  assert.equal(record.frames.at(-1)[0],1800000)
  assert.equal(record.frames.at(-1)[3],120100)
  assert.ok(JSON.stringify(record).length<72000)
  ghost.dispose()
})
