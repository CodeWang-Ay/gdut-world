import test from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,Group,Mesh,Vector3} from 'three'
import {droneGears,droneView,launchDrone,setDroneGear,stepDrone,zoomDrone} from '../src/freeFlight.js'
import {buildDrone} from '../src/drone.js'
import {buildFlightCollision} from '../src/flightCollision.js'

const start={x:100,yaw:0,z:50,pitch:.1,ground:0}
const still=f=>stepDrone(f,1/60,0,0,0,false)
function hover(){
  const f=launchDrone(start)
  for(let i=0;i<120;i++)still(f)
  return f
}

test('three drone gears allow precise shots, faster default cruising and boosted straight or diagonal travel',()=>{
  const f=hover()
  assert.equal(f.gear,2)
  for(const invalid of [0,4,2.5,NaN,'1']){
    assert.equal(setDroneGear(f,invalid),false)
    assert.equal(f.gear,2)
  }
  assert.equal(droneGears.length,3)
  for(const [gear,speed,boost] of [[1,10,18],[2,30,48],[3,60,84]]){
    assert.equal(setDroneGear(f,gear),true)
    stepDrone(f,1/60,0,-1,0,false)
    assert(Math.abs(f.speed-speed)<1e-6)
    still(f)
    stepDrone(f,1/60,1,-1,0,true)
    assert(Math.abs(f.speed-boost)<1e-6)
    const pose={...f.pose}
    still(f)
    assert.deepEqual(f.pose,pose)
    assert.equal(f.speed,0)
    assert.equal(f.gear,gear)
  }
})

test('shifts during motion ease to target across frame rates and keep the frame tilt bounded',()=>{
  function travel(hz){
    const f=hover()
    setDroneGear(f,1)
    stepDrone(f,.1,0,-1,0,false)
    setDroneGear(f,3)
    for(let i=0;i<hz;i++){
      stepDrone(f,1/hz,0,-1,0,true)
      if(!i)assert(f.speed>10&&f.speed<84)
    }
    assert(Math.abs(f.speed-84)<1e-6)
    assert(f.tilt>=-.44&&f.tilt<-.43)
    setDroneGear(f,1)
    stepDrone(f,1/hz,0,-1,0,false)
    assert(f.speed>10&&f.speed<84)
    for(let i=1;i<hz;i++)stepDrone(f,1/hz,0,-1,0,false)
    assert(Math.abs(f.speed-10)<1e-6)
    return f.pose.z
  }
  assert(Math.abs(travel(15)-travel(120))<1e-6)
})

test('maximum boost cannot pass through thin walls and vertical speed reflects actual travel',()=>{
  const f=hover(),scene=new Group()
  setDroneGear(f,3)
  const wall=new Mesh(new BoxGeometry(8,10,.02))
  wall.position.set(f.pose.x,f.pose.y,f.pose.z-3)
  scene.add(wall)
  const move=buildFlightCollision(scene)
  stepDrone(f,.1,0,-1,0,true,move)
  assert(Math.abs(f.pose.z-47.33)<.003)
  stepDrone(f,.1,0,-1,0,true,move)
  assert(f.speed<.02)
  stepDrone(f,.1,0,0,1,true,move)
  assert(f.verticalSpeed>0&&f.verticalSpeed<33)
  assert.equal(f.verticalSpeed,f.speed)
  stepDrone(f,.1,0,0,-1,false,move)
  assert(f.verticalSpeed<0)
  for(let i=0;i<20;i++)stepDrone(f,.1,0,0,-1,true,move)
  assert(Math.abs(f.pose.y-1.8)<1e-6)
  assert.equal(f.verticalSpeed,0)
})

test('take-off gains 24 metres, with the airframe in the chase shot and a clean onboard option',()=>{
  const f=hover()
  assert.equal(f.pose.y,25.8)
  assert.equal(f.speed,0)
  const snapshot={...f.pose}
  for(const aspect of [16/9,4/3,390/844]){
    const eye=droneView(f,aspect)
    assert.equal(eye.drone,f)
    assert(eye.y>snapshot.y&&eye.z>snapshot.z)
    assert(eye.fov>=63&&eye.fov<=91)
  }
  zoomDrone(f,-4)
  for(let i=0;i<60;i++)still(f)
  assert(f.distance>=.82&&f.distance<=.821)
  f.follow=false
  const fpv=droneView(f,1.5)
  assert.equal(fpv.drone,undefined)
  assert.deepEqual(snapshot,f.pose)
  assert.equal(fpv.x,snapshot.x)
  assert(fpv.y<snapshot.y&&fpv.z<snapshot.z)
  f.follow=true
  assert.equal(droneView(f,1.5,()=>0).drone,undefined)
  assert.equal(droneView(f,1.5,()=>1).drone,f)
})

test('FPV looks through the nose lens and retracts at walls without moving the aircraft',()=>{
  const model=buildDrone(new Group())
  for(const yaw of [0,Math.PI/2,-1.3]){
    const f=launchDrone({...start,yaw,pitch:-.54},{fpv:true})
    const saved={...f.pose}
    model.update(f)
    const lens=model.root.getObjectByName('云台').localToWorld(new Vector3(0,0,-.036))
    const eye=droneView(f,16/9,()=>1)
    assert(!eye.droneVisible&&!eye.drone)
    assert(lens.distanceTo(eye)<1e-9)
    const blocked=droneView(f,16/9,()=>0)
    assert(new Vector3().copy(saved).distanceTo(blocked)<1e-9)
    assert.deepEqual(f.pose,saved)
  }
})

test('first-person zoom is optical, bounded and independent of the follow distance',()=>{
  const f=hover()
  zoomDrone(f,.3)
  const chase=f.zoom
  f.follow=false
  const lens=()=>droneView(f,16/9)
  const wide=lens()
  zoomDrone(f,-Math.log(2))
  const close=lens()
  assert(Math.abs(Math.tan(wide.fov*Math.PI/360)/Math.tan(close.fov*Math.PI/360)-2)<1e-9)
  assert.deepEqual({...wide,fov:close.fov},close)
  zoomDrone(f,-5)
  assert.equal(f.magnification,3)
  assert.equal(f.zoom,chase)
  f.follow=true
  zoomDrone(f,-.3)
  assert.equal(f.magnification,3)
  f.follow=false
  zoomDrone(f,5)
  assert.deepEqual(lens(),wide)
})

test('FPV follows resolved bank and pitch, with a stabilised option and a level hover',()=>{
  const f=hover()
  f.follow=false
  for(let i=0;i<30;i++)stepDrone(f,1/60,1,-1,0,true)
  const eye=droneView(f,16/9)
  assert(eye.roll<0&&eye.roll>-.15)
  assert(eye.pitch<f.pose.pitch&&eye.pitch>f.pose.pitch-.09)
  f.stabilized=true
  const steady=droneView(f,16/9)
  assert.equal(Math.abs(steady.roll),0)
  assert.equal(steady.pitch,f.pose.pitch)
  f.stabilized=false
  for(let i=0;i<90;i++)still(f)
  assert(Math.abs(droneView(f,16/9).roll)<.0001)
  f.pose.pitch=-1.52
  stepDrone(f,.1,0,-1,0,true)
  assert(droneView(f,390/844).pitch>=-1.52)
})

test('bank and pitch follow local velocity without rolling the camera and relax at rest',()=>{
  const f=hover()
  f.pose.yaw=f.lastYaw=1.2
  for(let i=0;i<30;i++)stepDrone(f,1/60,1,-1,0,true)
  assert(f.tilt<-.18&&f.bank<-.18)
  assert(Math.abs(f.speed-48)<1e-6)
  assert.equal(droneView(f,16/9).roll??0,0)
  for(let i=0;i<70;i++)still(f)
  assert(Math.abs(f.tilt)+Math.abs(f.bank)<.001)
  const spin=f.spin
  still(f)
  assert.notEqual(f.spin,spin)
})

test('take-off and motion respect the same roof and wall clearance in both views',()=>{
  const scene=new Group()
  const ceiling=new Mesh(new BoxGeometry(12,.4,12)),wall=new Mesh(new BoxGeometry(8,9,.3))
  ceiling.position.set(100,5,50)
  wall.position.set(100,4.5,47)
  scene.add(ceiling,wall)
  const move=buildFlightCollision(scene)
  const f=launchDrone(start)
  for(let i=0;i<120;i++)stepDrone(f,1/60,0,0,0,false,move)
  assert(!f.climbing&&Math.abs(f.pose.y-4.48)<.003)
  for(const mode of [true,false]){
    f.follow=mode
    for(let i=0;i<80;i++)stepDrone(f,1/60,0,-1,0,true,move)
    assert(Math.abs(f.pose.z-47.47)<.003)
    assert(Math.abs(f.tilt)<.001)
  }
})

test('four rotors counter-rotate on adjacent arms, and the drone never collides with itself',()=>{
  const scene=new Group(),d=buildDrone(scene),f=hover()
  assert(!d.root.visible)
  d.update(f)
  const blades=d.root.getObjectsByProperty('name','旋翼')
  assert.equal(blades.length,4)
  const rotations=blades.map(b=>b.rotation.y)
  still(f);d.update(f)
  const delta=blades.map((b,i)=>Math.sign(b.rotation.y-rotations[i]))
  assert.deepEqual(delta,[1,-1,-1,1])
  const move=buildFlightCollision(scene)
  assert.equal(move.trace(f.pose,0,0,2),1)
  const position=new Vector3().copy(f.pose)
  assert(position.distanceTo(d.root.position)<.006)
})

test('aiming during take-off leaves the climb intact and manual lift takes over immediately',()=>{
  const f=launchDrone(start)
  f.autoPitch=false
  f.pose.pitch=-.95
  for(let i=0;i<40;i++)still(f)
  const y=f.pose.y
  assert(f.climbing&&y>5)
  assert.equal(f.pose.pitch,-.95)
  stepDrone(f,1/60,0,0,-1,false)
  assert(!f.climbing&&f.pose.y<y)
  const stop=f.pose.y
  still(f)
  assert.equal(f.pose.y,stop)
  assert.equal(f.speed,0)
})
