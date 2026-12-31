import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {buildRowing} from '../src/rowing.js'
import {buildRides} from '../src/rides.js'
import {buildCampusPlaces} from '../src/campusPlaces.js'
import {westFits,westWater} from '../src/westLake.js'
import {fitsLake} from '../src/rowingWater.js'
import {fountainSite} from '../src/lakeFountain.js'
import {junctions} from '../src/campusPlan.js'
import {outdoor} from '../src/campus.js'

const {spotByKey}=buildCampusPlaces([{},{}],[{},{},{x:0}])
const lakes=[
  {from:'westLake',to:'westLakeFourth',water:westWater,fits:westFits,
    route:[[205,424.9],[205,432],[179,446],[154,453],[132,442],[109,423],
      [94,405],[78,382],[68,364],[57,347],[57,342.4]]},
  {from:'bridge',to:'libraryDock',water:fountainSite.y,fits:fitsLake,
    route:[[1132,1070.7],[1132,1065],[1158,1044],[1160,1026],[1160,990],[1170,942],
      [1146,878],[1130,852],[1115,829],[1115,824]]}
]

for(const {from,to,water,fits,route} of lakes)test(from+' ↔ '+to+' · 快划到对岸下船、再登船返回，途中可以返航',()=>{
  const scene=new Scene(),rowing=buildRowing(scene,{value:0}),rides=buildRides(scene,undefined,rowing)
  const p={...spotByKey.get(from)}
  function press(){
    let title
    assert.ok(rowing.action(p,(text,run)=>{title=text;run()},()=>{}))
    return title
  }
  function step(turn,drive){
    rides.step(p,turn,drive,1/30,true,false)
    if(rowing.active){
      assert.equal(p.ground,water)
      assert.ok(fits(p.x,p.z,p.yaw))
    }
  }
  function sail(path,end,home=false){
    let next=1,peak=0
    for(let frame=0;frame<1600;frame++){
      const [x,z]=path[next]
      if(next<path.length-1&&Math.hypot(x-p.x,z-p.z)<1.6){next++;continue}
      const delta=p.yaw-Math.atan2(p.x-x,p.z-z)
      const steer=Math.atan2(Math.sin(delta),Math.cos(delta))*2.15
      step(steer,Math.abs(steer)>1.6?0:-1)
      peak=Math.max(peak,rides.speed)
      if(home&&next===path.length-1&&Math.hypot(p.x-x,p.z-z)<1.6)break
      if(!home&&next>=path.length-2&&rowing.status(p).startsWith('已到'))break
    }
    assert.equal(Math.round(peak*3.6),32)
    if(!home)assert.ok(rowing.status(p).startsWith('已到'+end.name),[p.x,p.z,rowing.status(p)])
    else assert.ok(rowing.status(p).includes(end.name))
  }
  for(const [a,b,path] of [[from,to,route],[to,from,route.toReversed()]]){
    const start=spotByKey.get(a),end=spotByKey.get(b)
    if(start.dockRoad){
      assert.deepEqual(start.trail[0],junctions[start.dockRoad])
      assert.deepEqual(start.trail.at(-1).slice(0,2),[start.x,start.z])
      assert.ok(outdoor(start.x,start.z,.235))
      assert.ok(!outdoor(start.x,start.z,.35,'bike'))
      assert.ok(!outdoor(start.x,start.z,.8,'car'))
    }
    assert.match(press(),/上船/)
    assert.equal(rides.kind,'boat')
    assert.equal(rides.speedLimit,32)
    assert.ok(rowing.status(p).includes(end.name))
    for(let i=0;i<27;i++)step(0,-1)
    assert.equal(press(),'返航下船')
    for(let i=0;i<180&&rowing.active;i++)step(0,0)
    assert.equal(rowing.lastLanding,start.name)
    assert.equal(rides.kind,null)
    assert.match(press(),/上船/)
    sail(path,end)
    assert.equal(press(),'靠岸下船')
    assert.equal(rides.kind,null)
    assert.equal(rowing.lastLanding,end.name)
    assert.equal(p.ground,end.ground)
    assert.ok(Math.hypot(p.x-end.x,p.z-end.z)<.5)
  }

  // Stay in the same boat at the second landing, turn in open water and
  // follow the reversed directions all the way back to the original slip.
  const start=spotByKey.get(from)
  assert.match(press(),/上船/)
  sail(route,spotByKey.get(to))
  for(let i=0;i<30;i++)rides.step(p,0,0,1/30,false,true)
  assert.equal(rides.speed,0)
  sail(route.toReversed(),start,true)
  assert.equal(press(),'靠岸下船')
  for(let i=0;i<180&&rowing.active;i++)step(0,0)
  assert.equal(rowing.lastLanding,start.name)
  assert.equal(rides.kind,null)
})
