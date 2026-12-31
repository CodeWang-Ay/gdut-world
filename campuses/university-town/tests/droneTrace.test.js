import test from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,ExtrudeGeometry,Group,InstancedMesh,Matrix4,Mesh,Path,Shape} from 'three'
import {buildFlightCollision} from '../src/flightCollision.js'

function near(actual,expected){
  assert(Math.abs(actual-expected)<1e-6,actual+' != '+expected)
}

test('the chase camera stops before the first wall while the drone can still slide',()=>{
  const scene=new Group()
  for(const x of [30,5]){
    const wall=new Mesh(new BoxGeometry(.2,10,30))
    wall.position.x=x
    scene.add(wall)
  }
  const fly=buildFlightCollision(scene)
  const p=Object.freeze({x:0,y:3,z:0})
  const t=fly.trace(p,48,2,10)
  near(t*48,5-.1-.32)
  assert.equal(fly.trace(p,0,0,0),1)
  assert.equal(fly.trace(p,-2,0,5),1)
  const drone={...p}
  fly(drone,48,2,10)
  near(drone.x,48*t-.001)
  near(drone.z,10)
  near(drone.y,5)
  assert.equal(fly.trace(p,48,2,10),t)
})

test('a tight starting position permits retreat and parallel motion but no inward travel',()=>{
  const {trace}=buildFlightCollision(new Mesh(new BoxGeometry(.1,8,8)))
  const p={x:.28,y:2,z:0}
  assert.equal(trace(p,-5,0,3),0)
  assert.equal(trace(p,2,0,0),1)
  assert.equal(trace(p,0,1,2),1)
})

test('a lazily loaded rotating doorway shares its live state with the camera query',()=>{
  const scene=new Group()
  scene.rotation.y=Math.PI/4
  scene.userData.flightLazy=true
  const fly=buildFlightCollision(scene),p={x:4,y:2,z:0}
  assert.equal(fly.trace(p,-8,0,0),1)
  const leaf=new InstancedMesh(new BoxGeometry(),undefined,1)
  const door={progress:0}
  leaf.userData.flightDoors=[door]
  leaf.userData.closedMatrices=new Matrix4().makeScale(.2,8,12).toArray()
  scene.add(leaf)
  near(fly.trace(p,-8,0,0),(4-.42*Math.SQRT2)/8)
  door.progress=1
  assert.equal(fly.trace(p,-8,0,0),1)
  const drone={...p}
  fly(drone,-8,0,0)
  assert.equal(drone.x,-4)
  door.progress=0
  near(fly.trace(p,-8,0,0),(4-.42*Math.SQRT2)/8)
})

test('the camera traces through a courtyard opening but stays below the extruded deck',()=>{
  const slab=new Shape()
  slab.moveTo(-6,-6).lineTo(6,-6).lineTo(6,6).lineTo(-6,6).closePath()
  const hole=new Path()
  hole.moveTo(-1,-1).lineTo(-1,1).lineTo(1,1).lineTo(1,-1).closePath()
  slab.holes.push(hole)
  const bridge=new Mesh(new ExtrudeGeometry(slab,{depth:.6,bevelEnabled:false}).rotateX(-Math.PI/2))
  bridge.position.y=6
  const {trace}=buildFlightCollision(bridge)
  assert.equal(trace({x:0,y:3,z:0},0,6,0),1)
  near(trace({x:3,y:3,z:0},1,6,0),(6-3-.32)/6)
})
