import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {buildCampusLibrary} from '../src/campusLibrary.js'
import {floorY,flight,levels,stairWidth,wellZ,ramp} from '../src/libraryLevels.js'

const lib=buildCampusLibrary(new Group())
function walk(p,x,z){
  const steps=Math.ceil(Math.hypot(x-p.x,z-p.z)/.075)
  let ground=p.ground
  for(let j=1;j<=steps;j++){
    const u=p.x+(x-p.x)*j/steps,v=p.z+(z-p.z)*j/steps
    const next=lib.height(u,v,ground)
    assert.ok(next!==null&&Math.abs(next-ground)<.09,JSON.stringify([lib.local({x:u,z:v,ground}),next]))
    ground=next
  }
  return {x,z,ground}
}
for(const s of [-1,1])test('climb the offset entrance stair, then four parallel flights and descend on side '+s,()=>{
  const route=[]
  const offset=s*(flight(1,s).z-flight(0,s).z)
  assert.ok(offset>=stairWidth&&offset<1.15*stairWidth)
  for(let i=0;i<levels.length-1;i++){
    const {dir,z}=flight(i,s)
    assert.equal(dir,-s)
    if(i>0){
      assert.equal(z,flight(1,s).z)
      const aisle=wellZ+s*15.9
      route.push([dir*8,aisle,i],[-dir*8,aisle,i])
    }
    route.push([-dir*8,z,i],[dir*8,z,i+1])
  }
  let p=lib.global({x:s*8,z:flight(0,s).z})
  for(const [x,z,i] of [...route,...route.slice().reverse()]){
    const dest=lib.global({x,z,ground:floorY(i)})
    p=walk(p,dest.x,dest.z)
    assert.ok(Math.abs(p.ground-dest.ground)<.001)
  }
  assert.equal(p.ground,4.9)
})
test('only the first arrival projects into the well and the top has no outgoing landing',()=>{
  for(const s of [-1,1]){
    const groundAt=(x,z,i)=>{
      const p=lib.global({x,z,ground:floorY(i)})
      return lib.height(p.x,p.z,p.ground)
    }
    const first=flight(0,s),upper=flight(1,s)
    assert.equal(groundAt(-8*first.dir,first.z,1),null)
    assert.equal(groundAt(8*first.dir,first.z,2),null)
    assert.equal(groundAt(-8*upper.dir,upper.z,levels.length-1),null)
  }
})
test('directions from a half landing or an upper run return to the entrance without cutting across the well',()=>{
  for(const s of [-1,1])for(const i of [0,1,4])for(const u of [0,3]){
    const {dir,z}=flight(i,s)
    let p=lib.global({x:u*dir,z,ground:ramp(i,u)})
    for(const [x,z] of lib.path(p))p=walk(p,x,z)
    assert.equal(p.ground,4.9)
  }
})
for(const spot of lib.upperSpots)test(spot.label+' gallery, void and route to lobby',()=>{
  let p=spot
  assert.ok(lib.location(p).includes(spot.label))
  const voidPoint=lib.global({x:0,z:-29})
  assert.equal(lib.height(voidPoint.x,voidPoint.z,p.ground),null)
  for(const [x,z] of lib.path(p))p=walk(p,x,z)
  assert.equal(p.ground,4.9)
})

test('study seats, stacks and lounge actions stay on the selected level',()=>{
  for(const [i,x,z] of [[1,19,-19],[3,26,-19],[4,16,-46],[5,14,-26.75]]){
    const q={x,z,ground:floorY(i)}
    const p=lib.global(q)
    assert.equal(lib.height(p.x,p.z,p.ground),p.ground)
    const seat=lib.activity(q)
    assert.equal(seat.ground,p.ground)
    assert.equal(!!seat.rest,i===5)
    assert.equal(lib.height(seat.x,seat.z,seat.ground),null)
  }
  assert.equal(lib.activity({x:25,z:-21,ground:floorY(2)}),'book')
  assert.equal(lib.activity({x:25,z:-21,ground:floorY(2)+1}),undefined)
})

test('directions update while crossing the gallery between flights',()=>{
  for(let p of lib.upperSpots){
    let path,last
    const distance=t=>Math.hypot(p.x-t[0],p.z-t[1])
    for(let i=0;i<2400&&p.ground>4.9;i++){
      if(!last||distance(last)>=.36){
        path=lib.path(p)
        last=[p.x,p.z]
      }
      const n=path?.find(t=>distance(t)>.55)
      assert.ok(n,JSON.stringify(lib.local(p)))
      const d=.12/distance(n)
      p=walk(p,p.x+(n[0]-p.x)*d,p.z+(n[1]-p.z)*d)
    }
    assert.equal(p.ground,4.9,JSON.stringify(lib.local(p)))
  }
})
