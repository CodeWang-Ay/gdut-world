import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {map} from '../campuses/jieyang/src/plan.mjs'
import {createVehicles as longdongVehicles} from '../campuses/longdong/src/vehicles.mjs'
import {buildRowing as townRowing} from '../campuses/university-town/src/rowing.js'
import {berths as townBerths,dockHeight as townHeight} from '../campuses/university-town/src/rowingDock.js'
import {createVehicles as atlasVehicles} from '../packages/vehicles/atlas.mjs'

const lakes={
  jieyang:{
    createVehicles:atlasVehicles,approach:20,
    water:map([[752,643],[906,613],[1060,587]]),
    // The second point is in water but the bow would hit the island's edging.
    // Also check the low bridge, channel, east boardwalk, separate pond and bank.
    blocked:map([[1010,643],[999,650],[960,505],[960,456],[1133,597],[1170,510],[920,700]])
  },
  longdong:{
    createVehicles:longdongVehicles,approach:15,
    water:[[-84,-12]],
    // Zigzag bridge, north boardwalk, west platform and separate pond.
    blocked:[[-155.08,-49.38],[-68,-39],[-150,-9],[-298,2]]
  }
}

for(const [name,{createVehicles,approach,water,blocked}] of Object.entries(lakes))test(name+' rowing',async t=>{
  const root='../campuses/'+name+'/src/'
  const {campus}=await import(root+'campus.mjs')
  const {makeNavigation,stops}=await import(root+'navigation.mjs')
  const {buildRowing,routes}=await import(root+'rowing.mjs')
  const {berths,stations,boardingPlace,docks,dockStop,fitsLake}=await import(root+'rowingDock.mjs')
  const nav=makeNavigation(campus()),scene=new Scene()
  const rowing=buildRowing(scene,{value:0}),fleet=createVehicles({scene,nav,rowing})
  const {rides}=fleet
  function action(p){
    let label
    assert.ok(rowing.action(p,(text,run)=>{label=text;run()},()=>{}))
    return label
  }
  function launch(i){
    fleet.reset()
    // Start on shore and walk the length of the jetty, then across to the slip.
    const [x,z,yaw]=docks[Math.floor(i/3)].dockStop
    const distance=approach*Math.cos(yaw),p=nav.spawn([x,z+distance,yaw,0])
    assert.equal(boardingPlace(p),-1)
    nav.move(p,0,-distance)
    nav.move(p,berths[i].landX-p.x,0)
    p.ground=p.y
    assert.equal(boardingPlace(p),i)
    assert.match(action(p),/上船/)
    assert.equal(rides.kind,'boat')
    return p
  }
  function step(p,n,turn=0,drive=0,fast=false,dt=1/30){
    for(let j=0;j<n&&rowing.active;j++){
      fleet.step(p,turn,drive,dt,fast,false)
      if(rowing.active)assert.ok(fitsLake(p.x,p.z,p.yaw))
    }
  }

  await t.test('boats stay in the main lake and clear of obstacles',()=>{
    for(const [x,z] of water)assert.ok(fitsLake(x,z,0),'open water at '+[x,z])
    for(const [x,z] of [...blocked,dockStop])assert.equal(fitsLake(x,z,0),false,'obstacle at '+[x,z])
  })

  await t.test('all nine boats return to their own walkable slips',()=>{
    const stop=nav.spawn(stops.rowing)
    assert.equal(boardingPlace({...stop,ground:stop.y}),1)
    assert.equal(docks.length,3)
    assert.equal(berths.length,9)
    for(const [i,berth] of berths.entries()){
      const p=launch(i),direction=Math.cos(berth.yaw)
      step(p,60,0,-1)
      assert.ok((berth.z-p.z)*direction>5)
      assert.ok((fleet.view(p).z-p.z)*direction>0)
      rides.toggleView()
      assert.ok(rides.cockpit)
      assert.equal(fleet.view(p).z,p.z)
      assert.equal(nav.level(p.x,p.z),null)
      assert.equal(fleet.dismount(p),false)
      assert.equal(fleet.mount('bike',p),false)
      assert.equal(fleet.mount('car',p),false)
      assert.equal(action(p),'返航下船')
      assert.match(rowing.status(p),/返航/)
      step(p,180)
      assert.equal(rides.kind,null)
      assert.equal(rides.cockpit,false)
      assert.equal(boardingPlace(p),i)
      const floor=nav.level(p.x,p.z)
      assert.ok(floor!==null&&Math.abs(floor-p.y)<.01)
      assert.equal(rowing.fleet.children[i].position.z,berth.z)
    }
  })

  // Steer with the same stick input as the player. Start straight out of
  // the chosen slip, then join the route and approach the centre berth.
  function steerTo(p,from,to,berth){
    const [,,points]=routes.find(([a,b])=>a===Math.min(from,to)&&b===Math.max(from,to))
    const path=points.slice()
    if(from>to)path.reverse()
    path[0]=[berth.x,path[0][1]]
    const goal=docks[to].berths[1]
    path.push([goal.x,goal.z])
    let next=0
    for(let frame=0;frame<1800;frame++){
      const [x,z]=path[next]
      if(next<path.length-1&&Math.hypot(p.x-x,p.z-z)<1.45){next++;continue}
      const delta=p.yaw-Math.atan2(p.x-x,p.z-z)
      const steer=Math.atan2(Math.sin(delta),Math.cos(delta))*2.15
      step(p,1,steer,Math.abs(steer)>1.6?0:-1,true)
      if(rowing.landingAt(p))break
    }
    assert.equal(rowing.landingAt(p),docks[to].name,'stopped at '+[p.x,p.z]+' heading to '+path[next])
  }

  for(const [slot,berth] of berths.entries())for(const [to,destination] of docks.entries()){
    const from=Math.floor(slot/3)
    if(from===to)continue
    await t.test('slip '+(slot+1)+' · '+docks[from].name+' → '+destination.name,()=>{
      const p=launch(slot),initial=from===0?1:0
      assert.ok(rowing.status(p).includes(docks[initial].name))
      if(to!==initial)rowing.switchDestination(p)
      assert.ok(rowing.status(p).includes(destination.name))
      assert.match(rowing.status(p),/ · [1-9]\d* 米$/)
      steerTo(p,from,to,berth)
      assert.ok(rowing.status(p).startsWith('已到'+destination.name))
      assert.equal(action(p),'靠岸下船')
      assert.equal(rides.kind,null)
      assert.equal(rowing.lastLanding,destination.name)
      const floor=nav.level(p.x,p.z)
      assert.ok(floor!==null&&Math.abs(floor-p.ground)<.01)
      const next=boardingPlace(p)
      assert.equal(Math.floor(next/3),to)
      assert.equal(stations[next],destination.name)
      assert.match(action(p),/上船/)
      assert.equal(rowing.slot,next)
      assert.equal(rowing.activeStation,destination.name)
      assert.equal(action(p),'靠岸下船')
      assert.equal(rides.kind,null)
    })
  }

  await t.test('a detour can dock anywhere, turn back or continue to the third station',()=>{
    const p=launch(1)
    rowing.switchDestination(p)
    assert.ok(rowing.status(p).includes(docks[2].name))
    steerTo(p,0,1,berths[1])
    assert.ok(rowing.status(p).startsWith('已到'+docks[1].name))
    step(p,90,0,1)
    assert.equal(rowing.landingAt(p),null)
    assert.ok(rowing.status(p).includes(docks[0].name))
    rowing.switchDestination(p)
    assert.ok(rowing.status(p).includes(docks[2].name))
    assert.equal(action(p),'返航下船')
    assert.match(rowing.status(p),/返航/)
    step(p,1200)
    assert.equal(rowing.lastLanding,docks[0].name)
    assert.equal(boardingPlace(p),1)
    assert.equal(rowing.status(p),'')
  })

  await t.test('launch, cruise and sprint at the same speed as University Town',()=>{
    const town=townRowing(new Scene(),{value:0})
    const {x,landZ}=townBerths[1]
    const q={x,z:landZ,ground:townHeight,pitch:0},p=launch(1)
    assert.ok(town.board(q))
    // Sample all three phases before reaching the fountain 17 m from launch.
    for(const [frames,fast] of [[20,false],[30,false],[30,true]]){
      for(let i=0;i<frames;i++)town.step(q,0,-1,1/30,fast,false)
      step(p,frames,0,-1,fast)
      assert.ok(town.speed>0)
      assert.equal(town.speedLimit,32)
      assert.equal(rides.speed,town.speed)
    }
    fleet.reset()
    assert.equal(rowing.active,false)
  })

  await t.test('fast strokes stop at the far shore and return can be cancelled',()=>{
    const p=launch(1)
    step(p,150,0,-1,true,.13)
    assert.ok(berths[1].z-p.z>20)
    const far=p.z
    step(p,10,0,-1,true,.13)
    assert.ok(Math.abs(far-p.z)<.1)
    action(p)
    step(p,12)
    assert.ok(rowing.returning&&p.z>far)
    step(p,5,1)
    assert.ok(rowing.active&&!rowing.returning)
    action(p)
    step(p,600)
    assert.equal(rowing.active,false)
    assert.equal(boardingPlace(p),1)
  })
})
