import {test} from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,Group,PerspectiveCamera,InstancedMesh,Matrix4,Mesh,SphereGeometry,Shape,ExtrudeGeometry} from 'three'
import {buildFlightCollision} from '../src/flightCollision.js'
import {buildCampusLibrary} from '../src/campusLibrary.js'
import {moveFreeFlight} from '../src/movement.js'

const campus=new Group()
buildCampusLibrary(campus)
const fly=buildFlightCollision(campus)

test('library glass stops sustained forward flight and a full boosted frame',()=>{
  for(const [speed,frames] of [[22,60],[48,1]]){
    const p={x:1157.8,y:25.55,z:716.2,yaw:Math.PI/2,pitch:-1}
    for(let i=0;i<frames;i++)moveFreeFlight(p,0,-1,0,speed/frames,1.8,fly)
    assert.ok(p.x>1145.3&&p.x<1145.4)
    assert.equal(p.y,25.55)
    fly(p,2,0,0)
    assert.ok(p.x>1147)
  }
})

test('library roof and overhead lattice block descent and automatic lift',()=>{
  const p={x:1137,y:42,z:716.2}
  moveFreeFlight(p,0,0,-1,22,1.8,fly)
  assert.ok(p.y>32.35&&p.y<35.3)
  p.y=26
  moveFreeFlight(p,0,0,0,0,1.8,fly,24)
  assert.ok(p.y>31.45&&p.y<31.6)
})

test('both open routes through the library ground floor stay clear',()=>{
  const p={x:1158.8,y:1.8,z:736.2}
  fly(p,-88,0,0)
  assert.equal(p.x,1070.8)
  Object.assign(p,{x:1123.5,z:782.2})
  fly(p,0,0,-112)
  assert.equal(p.z,670.2)
})

test('diagonal flight slides along a thin rotated instanced wall',()=>{
  const group=new Group()
  group.rotation.y=Math.PI/4
  const wall=new InstancedMesh(new BoxGeometry(),undefined,1)
  wall.setMatrixAt(0,new Matrix4().makeScale(.04,20,60))
  group.add(wall)
  const move=buildFlightCollision(group)
  const p={x:5,y:5,z:0}
  move(p,-20,1,0)
  assert.ok(Math.abs((p.x-p.z)/Math.SQRT2-.341)<.001)
  assert.ok(Math.abs(p.x+p.z+15)<.001)
  assert.equal(p.y,6)
})

test('open air under an extruded bridge and foliage remain traversable',()=>{
  const group=new Group(),shape=new Shape()
  shape.moveTo(-5,-5).lineTo(5,-5).lineTo(5,5).lineTo(-5,5).closePath()
  const deck=new Mesh(new ExtrudeGeometry(shape,{depth:.55,bevelEnabled:false}).rotateX(-Math.PI/2))
  deck.position.y=6
  group.add(deck,new Mesh(new SphereGeometry(5)))
  const move=buildFlightCollision(group),p={x:-10,y:3,z:0}
  move(p,10,0,0)
  assert.equal(p.x,0)
  move(p,0,20,0)
  assert.ok(Math.abs(p.y-5.679)<.001)
})

test('interior loaded after takeoff blocks flight through the next floor',()=>{
  const interior=new Group()
  interior.userData.flightLazy=true
  const move=buildFlightCollision(interior)
  const floor=new Mesh(new BoxGeometry(8,.2,8))
  floor.position.y=8
  interior.add(floor)
  const p={x:0,y:5,z:0}
  move(p,0,12,0)
  assert.ok(Math.abs(p.y-7.579)<.001)
})

test('camera-mounted props never block automatic takeoff',()=>{
  const camera=new PerspectiveCamera()
  const tray=new Mesh(new BoxGeometry(2,.2,2))
  tray.position.y=5
  camera.add(tray)
  const p={x:0,y:1.8,z:0}
  moveFreeFlight(p,0,0,0,0,1.8,buildFlightCollision(camera),24)
  assert.equal(p.y,25.8)
})

test('a close spawn can move away or slide but cannot cross the wall',()=>{
  const move=buildFlightCollision(new Mesh(new BoxGeometry(.1,10,12)))
  const p={x:.28,y:2,z:0}
  move(p,-3,0,2)
  assert.ok(p.x>=.28&&p.x<.29)
  assert.equal(p.z,2)
  move(p,2,0,0)
  assert.ok(p.x>2)
})
