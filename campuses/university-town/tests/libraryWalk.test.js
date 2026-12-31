import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {buildCampusLibrary} from '../src/campusLibrary.js'
import {rotatePoint} from './libraryRotation.js'

const library=buildCampusLibrary(new Group())
const deck=4.9
const distance=(p,[x,z])=>Math.hypot(p.x-x,p.z-z)
const atrium=[library.spots[0].x,library.spots[0].z]

// Replicate walking updates, including the occasional shortcut as the
// player rounds an aisle corner before landing exactly on a waypoint.
function follow(p,destination='atrium'){
  const end=library.bases[destination]||atrium
  let path,last
  for(let i=0;i<1300;i++){
    if(distance(p,end)<.75&&(destination!=='atrium'||p.ground===deck))return p
    if(!last||distance(p,last)>=.36){
      path=library.path(p,destination)
      last=[p.x,p.z]
    }
    const next=path?.find(target=>distance(p,target)>.55)
    assert(next,'missing direction at '+[p.x,p.z,destination])
    const d=.12/distance(p,next)
    const x=p.x+(next[0]-p.x)*d,z=p.z+(next[1]-p.z)*d
    const ground=library.height(x,z,p.ground)
    assert(ground!==null&&Math.abs(p.ground-ground)<.1,'blocked at '+[x,z,destination])
    p={x,z,ground}
  }
  assert.fail('stalled en route to '+destination)
}

test('the stairs lead into the atrium above the open ground floor',()=>{
  // Walk from the road through the central south portal, across the atrium
  // and into the reading area without an interaction or a scene change.
  let ground=0
  for(let z=769;z>=718;z-=.08){
    const [x0,z0]=rotatePoint(1115,z)
    const y=library.height(x0,z0,ground)
    assert(y!==null&&Math.abs(ground-y)<.1)
    ground=y
  }
  assert.equal(ground,deck)
  const inside=rotatePoint(1115,718)
  assert(library.inside(...inside,ground))
  assert(!library.inside(...inside,0))
  assert.equal(library.height(...inside,0),0)
  const arcade=rotatePoint(1115,753)
  assert.equal(library.height(...arcade,0),0)
  assert.equal(library.height(...arcade,deck),deck)
  const blocked=rotatePoint(1127,749.7)
  assert.equal(library.height(...blocked,deck),null)
  assert(library.path({x:arcade[0],z:arcade[1],ground:0})?.length)
})

test('the campus entrance routes and all four tourist locations work in both directions',()=>{
  for(const [name,[x,z]] of Object.entries(library.bases)){
    assert.equal(follow({x,z,ground:0}).ground,deck)
    for(const spot of library.spots){
      assert.equal(spot.area,'campus')
      assert(library.inside(spot.x,spot.z,spot.ground))
      assert.equal(follow(spot,name).ground,0)
    }
  }
})

test('sitting, reading and furniture colliders use the same transformed floor',()=>{
  const seat={x:4,z:-21.39,y:7.21,yaw:Math.PI}
  const local=library.local(library.global(seat))
  for(const key of Object.keys(seat))assert(Math.abs(local[key]-seat[key])<1e-9)
  for(const [x,z] of [[5.6,-22.5],[25.5,-29],[17.8,-9.94],[11.6,-21]]){
    const p=library.global({x,z})
    assert.equal(library.height(p.x,p.z,p.ground),null)
  }
  for(const {x,z,ground} of library.spots)assert.equal(library.height(x,z,ground),deck)
})

test('R directions leave the open ground floor around columns and stairs before climbing',()=>{
  // Quick entry, directly below the atrium, beside a column, and tight gaps
  // between the first row of supports and the backs of the stairs.
  for(const [x,z] of [rotatePoint(1105,754.25),atrium,rotatePoint(1120.22,732.2),rotatePoint(1092.4,756.72),rotatePoint(1074.6,703.7),rotatePoint(1138.8,696.2)]){
    const p={x,z,ground:0}
    assert.equal(library.height(x,z,0),0)
    assert.equal(library.path(p)[0][2],0)
    assert.equal(follow(p).ground,deck)
    for(const name of Object.keys(library.bases)){
      assert(library.path(p,name).every(point=>point[2]===0))
      assert.equal(follow(p,name).ground,0)
    }
  }
})
