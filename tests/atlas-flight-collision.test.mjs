import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,PlaneGeometry,Raycaster,Vector3} from 'three'
import {buildFlightCollision} from '../packages/atlas/flight-collision.mjs'
import {droneView,launchDrone,stepDrone} from '../campuses/university-town/src/freeFlight.js'

// Each walking stop faces a real facade. Use an independent ray against
// the render mesh to locate the wall and roof, including recessed windows.
const sites=[
  ['longdong','teach',23,/教学大楼/,'room101'],
  ['dongfeng-road','teach',25,/七号楼/,'class305'],
  ['jieyang','teaching',16,/教学1号楼/,'skylight'],
  ['shahe','lab',15,/沙河科技园 A 栋/],
  ['panyu','library',6,/图书馆/]
]
const bounds={x0:-800,x1:800,z0:-800,z1:800,ceiling:320}
const up=new Vector3(0,1,0)
function clearance(metres){
  assert.ok(metres>.34&&metres<.42,'unexpected surface clearance '+metres)
}

test('one merged mesh allows passage through a gap and sliding along either side',()=>{
  const camp=new Group()
  // Two panels in a single buffer with an open metre-wide doorway.
  const g=new PlaneGeometry(7,6,3)
  g.setIndex([0,4,1,4,5,1,2,6,3,6,7,3])
  for(const i of [1,5])g.attributes.position.setX(i,-.5)
  for(const i of [2,6])g.attributes.position.setX(i,.5)
  camp.add(new Mesh(g.translate(0,3,0)))
  const move=buildFlightCollision(camp)
  const p=new Vector3(0,3,5)
  move(p,0,0,-10)
  assert.equal(p.z,-5)
  for(const dir of [-1,1]){
    p.set(1,3,-dir*5)
    move(p,1,0,dir*10)
    clearance(-dir*p.z)
    assert.ok(Math.abs(p.x-2)<1e-5)
    // A centre ray would clear this jamb but the propellers would clip it.
    assert.ok(move.trace({x:.3,y:3,z:-dir*5},0,0,dir*10)<.5)
  }
})

test('a launch beside a wall stays on its own side and a narrow gap rejects takeoff',()=>{
  const camp=new Group()
  camp.add(new Mesh(new PlaneGeometry(5,6).translate(0,3,0)))
  const p=new Vector3(0,3,.27)
  assert.ok(buildFlightCollision(camp).place(p))
  clearance(p.z)
  camp.add(new Mesh(new PlaneGeometry(5,6).translate(0,3,.6)))
  assert.equal(buildFlightCollision(camp).place(p),false)
})

for(const [name,site,y,building,room] of sites)test(name+' drone clearance',async t=>{
  const base='../campuses/'+name+'/src/'
  const {campus}=await import(base+'campus.mjs')
  const {stops}=await import(base+'navigation.mjs')
  const {surroundings}=await import(base+'environment.mjs')
  const camp=campus(),context=surroundings(),move=buildFlightCollision(camp,context)
  const hit=(p,d)=>new Raycaster(p,d).intersectObject(camp)[0]
  const [x,z,yaw]=stops[site],dir=new Vector3(-Math.sin(yaw),0,-Math.cos(yaw))
  const wall=hit(new Vector3(x,y,z),dir)
  assert.match(wall.object.name,building)
  const normal=wall.face.normal.clone()
  if(normal.dot(dir)>0)normal.negate()
  const gap=p=>new Vector3().subVectors(p,wall.point).dot(normal)
  const faceWall=Math.atan2(normal.x,normal.z)

  await t.test('boost cannot tunnel through the facade or pin the controls',()=>{
    const start=wall.point.clone().addScaledVector(normal,5)
    const f=launchDrone({...start,ground:y-1.62,yaw:faceWall})
    f.climbing=false
    f.gear=3
    // 84 m/s for the longest frame accepted by the walker travels 10.92 m.
    for(let i=0;i<3;i++){
      stepDrone(f,.13,0,-1,0,true,move,bounds)
      clearance(gap(f.pose))
    }
    f.follow=false
    clearance(gap(droneView(f,16/9,move.trace)))
    stepDrone(f,.13,0,1,0,true,move,bounds)
    assert.ok(gap(f.pose)>10)
  })

  await t.test('follow camera retracts before crossing the wall',()=>{
    const start=wall.point.clone().addScaledVector(normal,.92)
    const f=launchDrone({...start,ground:y-1.62,yaw:faceWall+Math.PI})
    assert.ok(gap(droneView(f,16/9))<0,'unconstrained eye must be behind the wall')
    const eye=droneView(f,16/9,move.trace)
    assert.ok(eye.droneVisible)
    clearance(gap(eye))
  })

  await t.test('descent stops on the roof and can fly over the facade',()=>{
    const above=wall.point.clone().addScaledVector(dir,5)
    above.y=75
    const roof=hit(above,new Vector3(0,-1,0))
    assert.match(roof.object.name,building)
    assert.ok(roof.point.y>y)
    const p=roof.point.clone().addScaledVector(up,3)
    move(p,0,-4,0)
    clearance(p.y-roof.point.y)
    move(p,0,30,0)
    move(p,...dir.clone().multiplyScalar(-12))
    assert.ok(gap(p)>6)
  })

  function climb([x,z,yaw,pitch,ground=0]){
    const f=launchDrone({x,z,yaw,pitch,ground})
    assert.ok(move.place(f.pose))
    f.startY=f.pose.y
    for(let i=0;i<15;i++)stepDrone(f,.13,0,0,0,false,move,bounds)
    assert.equal(f.climbing,false)
    return f.pose.y
  }
  await t.test('automatic climb clears the gate and ignores the sky dome',()=>{
    assert.ok(climb(stops.gate)>=25)
    assert.ok(move.roof>=context.children[0].geometry.boundingBox.max.y&&move.roof<bounds.ceiling)
  })
  if(room)await t.test('indoor takeoff stops below the ceiling',()=>{
    const [x,z,,,floor]=stops[room]
    const ceiling=hit(new Vector3(x,floor+1.62,z),up)
    clearance(ceiling.point.y-climb(stops[room]))
  })
  if(name==='longdong')await t.test('buildings across Yinglong Road block flight too',()=>{
    const p=new Vector3(465,20,12),dir=new Vector3(1,0,0)
    const [wall]=new Raycaster(p,dir).intersectObject(context)
    assert.match(wall.object.name,/相邻街区/)
    move(p,40,0,0)
    clearance(wall.point.x-p.x)
  })
  if(name==='longdong')await t.test('the Qiaoyuan launch clears the overhanging shrub',()=>{
    assert.ok(climb(stops.qiao)>=25)
  })
})
