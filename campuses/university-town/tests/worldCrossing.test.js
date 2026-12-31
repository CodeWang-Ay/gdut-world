import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {junctions,routeTo,segments,nearestLane} from '../src/campusPlan.js'
import {outdoor} from '../src/campus.js'
import {above,atlasRegion,districtAt,viewpoint} from '../src/campusUI.js'
import {bikeSurface,wheelRadius} from '../src/bikeSurface.js'
import {buildRides} from '../src/rides.js'
import {buildWorldCrossing} from '../src/worldCrossing.js'
import {crossingName,crossingStart,crossingTrim,crossingLift} from '../src/crossingPlan.js'
import {registerValleyPaving} from '../src/valleyPaving.js'

test('世界的十字路口 uses the existing four-way junction and a north-up view',()=>{
  const {x,z}=crossingStart
  assert.equal(crossingName,'世界的十字路口')
  assert.equal(districtAt(x,z),'worldCrossing')
  assert.equal(districtAt(...junctions.art),'worldCrossing')
  const view=viewpoint('worldCrossing')
  assert.equal(view.title,crossingName)
  assert.equal(atlasRegion(view).id,'teaching')
  for(const aspect of [390/844,16/9]){
    const camera=above(view,aspect)
    assert.equal(camera.yaw,0)
    assert.equal(camera.pitch,-Math.PI/2)
    const height=2*camera.y*Math.tan(camera.fov*Math.PI/360)
    // Both asymmetric cycle turns and the southern speed table fit on screen.
    assert.ok(height*aspect/2>Math.abs(1036-camera.x))
    assert.ok(height/2>Math.abs(430-camera.z))
  }
  for(const key of ['under','northBendWest','road1','art2'])
    assert.deepEqual(routeTo(...junctions[key],'art').at(-1),junctions.art)
})

test('the junction replaces only the inner ends of the adjoining street meshes',()=>{
  for(const s of segments){
    const [start,end]=crossingTrim(s)
    if(s.b==='art'&&s.a==='under')assert.ok(start+end>=s.length)
    else if(s.a==='art')assert.deepEqual([start,end],[s.b==='art2'?50:42,s.end])
    else if(s.b==='art')assert.ok(Math.abs(end*(s.u-s.x)/s.length-42)<.02)
    else if(s.a==='libWest')assert.deepEqual([start,end],[35,s.end])
    else if(s.b==='libWest')assert.deepEqual([start,end],[s.start,s.a==='mid'?36:29])
    else assert.deepEqual([start,end],[s.start,s.end])
  }
})

test('cars and bikes clear the furniture and the west car park entrance stays open',()=>{
  const scene=new Group(),paving=bikeSurface()
  registerValleyPaving(paving)
  const {blocked,trees}=buildWorldCrossing(scene,paving)
  assert.ok(scene.getObjectByName(crossingName))
  for(const {x,z} of trees)assert.ok(blocked(x,z,.22))
  for(let x=960;x<=1040;x+=.5)assert.ok(!blocked(x,451+Math.min(0,x-1000)*5/78,1.6))
  for(let z=414;z<=498;z+=.5){
    assert.ok(!blocked(1000,z,1.6))
    if(z<440)for(const x of [993.4,1007])assert.ok(!blocked(x,z,.45))
    if(z>465)for(const x of [984.95,1016.55]){
      assert.ok(!blocked(x,z,.45))
      if(z>468)assert.ok(Math.abs(paving.lift(x,z,0,1)-.095)<.001)
    }
  }
  for(let x=970;x<=1000;x+=.5)assert.ok(!blocked(x,479,1.25))
  assert.ok(blocked(984.4,426.2,.25)) // raised hedge
  assert.ok(blocked(1013.5,471,.3)) // parked bicycles
})

test('three speed tables rise under the wheels without changing the north arm or cycle paths',()=>{
  for(const [x,z,dx,dz] of [[1000,468.87,0,1],[1023.05,451,1,0],[976.45,449.51,1,0]]){
    assert.equal(crossingLift(x,z),.06)
    const ramp=crossingLift(x+dx,z+dz)
    assert.ok(ramp>0&&ramp<.06)
    assert.equal(crossingLift(x+dx*1.3,z+dz*1.3),0)
  }
  for(const [x,z] of [[1000,451],[1016.55,468.87],[1030,458],[1000,433]])
    assert.equal(crossingLift(x,z),0)
})

test('挑战路两端的减速带朝向相反，西门南侧保持为人行道',()=>{
  const [x,south]=junctions.libWest,[,north]=junctions.art
  for(let i=0;i<=190;i++){
    const d=15+i*.05
    assert.ok(Math.abs(crossingLift(x,north+d)-crossingLift(x,south-d))<1e-8)
    assert.equal(crossingLift(x,south+d),0)
  }
  for(const dx of [-14.875,16.575])for(let d=13;d<36;d+=.5)
    assert.equal(crossingLift(x+dx,south-d),0)
})

test('挑战路两端的弧形机动车道可连续转弯，蓝道和丁字口对面仍在车道外',()=>{
  for(const [key,dir] of [['libWest',-1],['art',1]]){
    const [x,z]=junctions[key]
    for(const side of [-1,1]){
      // Trace a 12 m turning circle, including the front and rear bumper probes.
      for(let i=0;i<=90;i++){
        const a=i*Math.PI/180
        for(const d of [-1.4,0,1.4]){
          const u=x+side*(16-12*Math.cos(a)+d*Math.sin(a))
          const v=z+dir*(14.5-12*Math.sin(a)-d*Math.cos(a))
          assert(outdoor(u,v,1.11,'car'),key+' blocked at '+[u,v])
        }
      }
      assert(!outdoor(x+side*12,z+dir*9,1.11,'car'))
    }
  }
  const [x,z]=junctions.libWest
  for(const dx of [-3,0,3])assert(!outdoor(x+dx,z+6,1.11,'car'))
})

test('图书馆西门两侧都能开车转入和转出挑战路',()=>{
  const rides=buildRides(new Group()),[x,z]=junctions.libWest
  const clear=(u,v,r)=>outdoor(u,v,r,'car')
  function drive(car,side,entering,turnAt,fps){
    rides.reset()
    rides.selectCar(car)
    const p=entering?{x:x+side*36,z:z-2.5,yaw:side*Math.PI/2,ground:0}:
      {x:x+side*3.25,z:z-36,yaw:Math.PI,ground:0}
    const start=p.yaw
    assert(rides.mount('car',p,clear))
    const progress=()=>entering?z-p.z:side*(p.x-x)
    for(let frame=0;frame<6*fps&&progress()<22;frame++){
      const before=entering?side*(p.x-x):z-p.z
      const turning=before<=turnAt&&Math.abs(p.yaw-start)<Math.PI/2-.1
      rides.step(p,turning?(entering?side:-side):0,-1,1/fps,false,false)
      assert(rides.speed>0,car+' stopped at '+[p.x,p.z])
    }
    assert(progress()>=22,car+' did not clear the crossing')
  }
  for(const car of ['a5','m4','su7','ae86','mx5','e300'])for(const side of [-1,1])for(const entering of [false,true]){
    drive(car,side,entering,car==='su7'?19:14,60)
    // Turn early by the speed table and brush the inside kerb.
    drive(car,side,entering,entering?19:17,120)
  }
})

test('直冲图书馆西门丁字口会停车，仍可倒车退出',()=>{
  const rides=buildRides(new Group()),[x,z]=junctions.libWest
  const p={x,z:z-36,yaw:Math.PI,ground:0}
  assert(rides.mount('car',p,(u,v,r)=>outdoor(u,v,r,'car')))
  for(let i=0;i<6;i++)rides.step(p,0,-1,1,false,false)
  assert.equal(rides.speed,0)
  assert(p.z>z&&p.z<z+4.2)
  const stopped=p.z
  rides.step(p,0,1,1,false,false)
  assert(p.z<stopped-2)
})

test('the bike crosses the south table one wheel at a time and returns to the asphalt',()=>{
  const scene=new Group(),paving=bikeSurface()
  buildWorldCrossing(scene,paving)
  const rides=buildRides(scene,paving.lift),p={...crossingStart,yaw:0}
  assert.ok(rides.mount('bike',p))
  const wheels=[]
  scene.traverse(o=>{if(o.name==='单车轮组')wheels.push(o)})
  assert.equal(wheels.length,2)
  let tilted=false,raised=false
  const contacts=()=>wheels.map(w=>w.getWorldPosition(new Vector3()).y-wheelRadius)
  for(let i=0;i<100&&p.z>466;i++){
    rides.step(p,0,-1,.025,false,false)
    const [a,b]=contacts()
    tilted ||= Math.abs(a-b)>.04
    raised ||= Math.min(a,b)>.1
  }
  assert.ok(tilted&&raised)
  assert.ok(contacts().every(y=>Math.abs(y-.044)<.001))
  assert.equal(p.ground,0)
})

test('the north plaza has no shortcut from the underpass to the fire lane',()=>{
  for(const x of [1016,1035,1055,1075])
    assert.ok(nearestLane(x,418-(x-1000)*18/158).d>12)
  const route=routeTo(...junctions.under,'east')
  for(const key of ['art','pinkGrove','fireNorth','east'])assert.ok(route.includes(junctions[key]))
})
