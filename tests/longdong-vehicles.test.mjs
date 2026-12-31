import {test,afterEach} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {campus} from '../campuses/longdong/src/campus.mjs'
import {makeNavigation,stops,portraitStart,roadPoint} from '../campuses/longdong/src/navigation.mjs'
import {createVehicles} from '../campuses/longdong/src/vehicles.mjs'
import {vehicleFits} from '../campuses/university-town/src/rides.js'
import {where,world,teaching,branch} from '../campuses/longdong/src/indoor-plan.mjs'
import {inside,howFar} from '../campuses/longdong/src/mesh.mjs'
import {lakes} from '../campuses/longdong/src/grounds.mjs'

const camp=campus(),nav=makeNavigation(camp)
const emblems={unlocked:true}
const vehicles=createVehicles({scene:new Group(),camp,nav,emblems})
const {rides}=vehicles
afterEach(()=>vehicles.reset())

for(const id of ['a5','m4','su7','ae86','mx5','e300','fsae','bike']){
  test('Longdong '+id+' clears the gate and checkpoint, brakes, parks and remounts',()=>{
    const p=nav.spawn(stops.gate),kind=id==='bike'?'bike':'car'
    if(kind==='car')assert.ok(vehicles.selectCar(id,p))
    assert.ok(vehicles.mount(kind,p))
    assert.equal(rides.kind,kind)
    if(kind==='car')assert.equal(rides.car,id)
    assert.ok(p.x>430,'must start outside the gate')
    const chase=vehicles.view(p)
    assert.equal(rides.toggleView(),true)
    const cockpit=vehicles.view(p)
    assert.ok([chase,cockpit].every(v=>[v.x,v.y,v.z,v.pitch,v.yaw].every(Number.isFinite)))
    assert.ok(chase.y>cockpit.y)
    assert.equal(rides.toggleView(),false)

    // Drive through the real gate geometry, including speed bumps, with no steering assist.
    for(let i=0;i<730&&p.x>242;i++)vehicles.step(p,0,-1,1/30,true,false)
    assert.ok(p.x<=242,'stopped on the avenue at '+p.x)
    assert.ok(rides.speed>0)
    for(let i=0;i<200&&rides.speed;i++)vehicles.step(p,0,0,1/30,false,true)
    assert.equal(rides.speed,0)
    assert.equal(rides.contact,false)
    assert.equal(p.y,p.ground)
    const parked={...p}
    assert.ok(vehicles.dismount(p))
    assert.equal(rides.kind,null)
    assert.equal(nav.level(parked.x,parked.z,parked.y),null,'parked body must block walking')
    assert.equal(nav.level(p.x,p.z,p.y),p.y,'the door must open onto safe ground')
    assert.equal(vehicles.nearby(p),kind)
    assert.ok(vehicles.mount(kind,p))
    assert.ok(Math.hypot(p.x-parked.x,p.z-parked.z)<.01)
    assert.ok(vehicles.recall(p))
    assert.equal(rides.kind,kind)
  })
}

test('library, dorms and hill trails meet the road without covering the asphalt or paint',()=>{
  for(const [x,z] of [[111,10],[58,-21],[104,-238],[-230,-113.1],[-247,-118.9],
      [-42.6,-44.7],[-92,-101.5],[-56.5,-191.3],[-94,-100.1]]){
    const y=nav.driveLevel(x,z,.155,1.11)
    assert.ok(y>=.155-1e-6&&y<=.174+1e-6,'paving at '+[x,z]+' height '+y)
  }
  assert.ok(nav.level(111,5.1)>0,'the library footpath still reaches the sidewalk')
  assert.equal(nav.driveLevel(31,54,.155,1.11),null,'the restaurant remains solid')
})

test('the mapped dorm, sports and academic links meet the adjoining roads after smoothing',()=>{
  const roads=camp.userData.lanes.filter(([,width,asphalt])=>asphalt&&width>=2.25).map(([p])=>p)
  // Pin the links themselves: checking only the roads in the scene misses a deleted street.
  const links=[
    ['岚园外围',[-264,-238],[-313,-266],[-403,-158],[-228,18]],
    ['西江路',[-403,-158],[-355,-160],[-297,-164]],
    ['岚园 A/B 区',[-276,-132],[-317,-108],[-341,-68]],
    ['食堂东侧',[-264,-238],[-202,-151],[-206,-105]],
    ['洞平湖西南',[-213,3],[-161,73]],
    ['乔园 G 区东侧',[-287,75],[-285,147],[-285,226]],
    ['门诊部',[-383,120],[-433,160],[-385,185]],
    ['风雨球馆',[-129,241],[-246,265],[-234,293]],
    ['教师公寓',[-249,343],[-200,326],[-103,280]],
    ['实验楼外围',[118,-333],[207,-342],[218,-141],[197,-56]],
    ['教学楼西侧',[166,-186],[100,-150],[-43,-45]]
  ]
  for(const [name,...points] of links){
    const p=roads.find(path=>points.every(pt=>howFar(pt,path)<2))
    assert.ok(p,name+' missing')
    for(const end of [p[0],p.at(-1)]){
      const plaza=Math.hypot(end[0]-162,end[1]+46)
      assert.ok(plaza>29&&plaza<40||roads.some(q=>q!==p&&howFar(end,q)<.001),
        name+' disconnected at '+end)
    }
  }
})

// Flood the car-accessible surface on a half-metre grid from just inside
// the gate. A road can be clear in isolation and still be cut off at a turn.
function reachableFromGate(){
  const size=2048,half=size/2
  const key=(x,z)=>Math.round(x*2)+half+(Math.round(z*2)+half)*size
  const seen=new Uint8Array(size*size),queue=[key(...roadPoint(208))]
  const directions=[-1,1,-size,size]
  seen[queue[0]]=1
  for(let j=0;j<queue.length;j++)for(const d of directions){
    const k=queue[j]+d
    if(seen[k])continue
    const x=(k%size-half)/2,z=(Math.floor(k/size)-half)/2
    if(nav.driveLevel(x,z,.155,1.11)===null)seen[k]=2
    else {seen[k]=1;queue.push(k)}
  }
  return (x,z)=>{
    const k=key(x,z)
    // The nearest grid sample can land on a gate post or outside the boundary.
    return seen[k]===1||directions.some(d=>seen[k+d]===1)
  }
}

test('a full vehicle clears each internal road and all car routes connect to the gate',()=>{
  const clear=(x,z,r,h)=>nav.driveLevel(x,z,h,r)!==null
  const reached=reachableFromGate()
  let checked=0
  for(const [path,halfWidth,asphalt] of camp.userData.lanes){
    // The entrance uses the off-centre gate lane tested above.
    if(!asphalt||path[0][0]>422)continue
    const id=halfWidth<2.25?'bike':'su7'
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],dx=path[i][0]-a,dz=path[i][1]-b
      const length=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz)
      // Leave the bumpers on the asphalt at dead ends.
      for(let d=i===1?2.5:0;d<length-(i===path.length-1?2.5:0);d+=.3){
        const x=a+dx*d/length,z=b+dz*d/length
        if(id==='su7')assert.ok(reached(x,z),'isolated road at '+[x,z])
        assert.ok(vehicleFits(id,{x,z,yaw,ground:.155},clear),id+' blocked at '+[x,z])
      }
    }
    checked++
  }
  assert.ok(checked>=31)
})

test('the portrait entrance, closed gate, island and raised plaza use vehicle clearance',()=>{
  const p=nav.spawn(portraitStart)
  const narrow=roadPoint(395,1.7)
  assert.ok(Number.isFinite(nav.driveLevel(...narrow,.155,.36)))
  assert.equal(nav.driveLevel(...narrow,.155,1.11),null)
  assert.equal(nav.driveLevel(...roadPoint(422,-2),.155,.36),null)
  assert.ok(vehicles.selectCar('su7',p)&&vehicles.mount('car',p))
  for(let i=0;i<220;i++)vehicles.step(p,0,-1,.1,true,false)
  assert.ok(p.x<200,'must reach the plaza')
  assert.ok(Math.hypot(p.x-162,p.z+46)>28.55,'the bumper must stay off the steps')
  assert.equal(rides.contact,true)
  assert.equal(rides.speed,0)
  assert.ok(vehicles.dismount(p))
})

test('walkers can climb both staircases but cannot summon a vehicle indoors',()=>{
  for(const [building,u,z,v] of [[teaching,-4.3,-2.29,2.33],[branch,12,-13.2,6.2]]){
    const [x0,z0]=world(building,u,z),[x1,z1]=world(building,v,z)
    const p=nav.spawn([x0,z0,0,0,building.y])
    const y=p.y
    nav.move(p,x1-x0,z1-z0)
    assert.ok(p.y>y+1.5)
    assert.equal(where(p.x,p.y,p.z)?.f,building)
    for(const kind of ['car','bike'])assert.equal(vehicles.mount(kind,p),false)
    assert.equal(nav.driveLevel(p.x,p.z,p.y,.36),null)
  }
})

test('walking stops at the shoreline of all three ponds, with no crossing in open water',()=>{
  for(const [x,z] of [[-169,-75],[-298,-33],[-363,31]]){
    const p=nav.spawn([x,z,0,0])
    nav.move(p,8,0)
    assert.ok(p.x>x+3&&p.x<x+4)
    assert.ok(!lakes.some(loop=>inside([p.x,p.z],loop)))
    assert.ok(lakes.some(loop=>inside([x+4,z],loop)))
    assert.equal(nav.level(x+4,z,p.y),null)
    assert.equal(nav.driveLevel(x+4,z,p.y,.36),null)
  }
})

test('hill park terrain carries a walker up the steep trail and a bicycle up a gentle slope',()=>{
  const walk=nav.spawn([9.46,-154.49,2.36,0]),start=walk.y
  nav.move(walk,-6*Math.sin(walk.yaw),-6*Math.cos(walk.yaw))
  assert.ok(walk.y>start+2)
  const p=nav.spawn([20.35,-170.33,2.743,0]),base={...p}
  assert.ok(vehicles.mount('bike',p))
  assert.equal(p.x,base.x)
  for(let i=0;i<60;i++)vehicles.step(p,0,-1,1/30,false,false)
  assert.ok(p.y>base.y+.4)
  assert.equal(p.y,p.ground)
  assert.ok(vehicles.dismount(p))
  assert.equal(nav.level(p.x,p.z,p.y),p.y)
})

test('FSAE unlock changes apply without constructing a second scene',()=>{
  const p=nav.spawn(stops.gate)
  emblems.unlocked=false
  assert.equal(vehicles.selectCar('fsae',p),false)
  emblems.unlocked=true
  assert.equal(vehicles.selectCar('fsae',p),true)
})
