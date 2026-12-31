import test from 'node:test'
import assert from 'node:assert/strict'
import {edgeX,cornerZ,southZ,DORMS,northEnd,BEND_Z} from '../src/eastBoundary.js'
import {createEastPaths,LANE_X,ROAD_Z,CANTEEN_Z} from '../src/eastPaths.js'

test('perimeter follows the outside road past the canteen then bends by East 1',()=>{
  assert(edgeX(-55)<edgeX(ROAD_Z))
  assert(edgeX(ROAD_Z)<edgeX(39))
  assert(edgeX(39)<edgeX(75))
  assert(edgeX(75)<edgeX(BEND_Z))
  assert(edgeX(BEND_Z)>edgeX(cornerZ))
  assert(Math.abs(southZ(edgeX(cornerZ))-cornerZ)<1e-8)
  assert(edgeX(CANTEEN_Z-33)>27)
})

test('East 3 steps back while East 2 and East 1 share the same long frontage',()=>{
  const east=DORMS.filter(r=>r.number<=3)
  const [three,two,one]=east
  assert.equal(new Set(east.map(row=>row.left)).size,1)
  assert(northEnd(three)<three.right&&three.right<two.right)
  assert.equal(two.right,one.right)
  assert.equal(one.z-two.z,two.z-three.z)
  for(const row of DORMS){
    assert(northEnd(row)<edgeX(row.z-row.depth/2))
    assert(row.right<edgeX(row.z))
    assert(row.z+row.depth/2<southZ(row.right))
  }
})

test('approach remains open to the staggered side gate without crossing the campus line',()=>{
  const ground=createEastPaths({street:{colliders:[]},canteen:{heightAt:()=>0,colliders:[]}})
  for(const dz of [-4,0,4]){
    const z=ROAD_Z+dz
    const limit=edgeX(z)
    for(let x=LANE_X;x<limit-1.85;x+=.17)assert.equal(ground(x,z,0),0)
    assert.equal(ground(limit,z,0),null)
    assert.equal(ground(limit+1,z,0),null)
  }
  assert.equal(ground(53,4,0),null)
  assert.equal(ground(39,-54,0),null)
  assert.equal(ground(23,-54,0),0)
})
