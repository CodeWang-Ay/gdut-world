import {guanggongSecond} from '../src/eastRoads.js'
import {northeastIsland} from '../src/northeastAccess.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {outdoor} from '../src/campus.js'
import {inside,junctions,middleRoute,nearestLane,routeTo,segments,perimeter,onRingMedian,project} from '../src/campusPlan.js'
import {ringCourse,ringLoop,ringSpine,ringWest,ringStops,ringLaneNode,travelOffset} from '../src/ringRoads.js'
import {ringPointAt,laneWidth,medianHalf} from '../src/ringSection.js'
import {villageRoute} from '../src/westRoads.js'
import {above,ringOrbit} from '../src/campusUI.js'
import {PerspectiveCamera,Vector3} from 'three'

test('the outer roads form one circuit with a cross street from the park to 中环西路',()=>{
  assert.equal(ringLoop[0],'w0')
  assert.equal(ringLoop.at(-1),'w0')
  assert.equal(new Set(ringLoop).size,ringLoop.length-1,'only the closing junction should repeat')
  for(const key of ['kangling','parkBend','parkTop','ringNorth','ringNE','ringEast','ringAcademic','ringSouthGate','outerSW','outerWest']){
    assert(ringLoop.includes(key),key)
  }
  assert.equal(ringSpine[0],'parkBend')
  assert.deepEqual(ringSpine.slice(-2),['w2','outerJoin'])
  assert.equal(ringWest[0],'outerWest')
  assert.equal(ringWest.at(-1),'outerJoin')
  for(const keys of [ringLoop,ringSpine,ringWest,guanggongSecond]){
    for(let i=1;i<keys.length;i++){
      const a=keys[i-1],b=keys[i]
      const edges=segments.filter(s=>s.a===a&&s.b===b||s.a===b&&s.b===a)
      assert.equal(edges.length,1,a+' → '+b)
      assert(edges[0].length>0,a+' → '+b)
    }
  }
})

function checkRoad(keys){
  for(let i=1;i<keys.length;i++){
    const a=keys[i-1],b=keys[i]
    const [x,z]=junctions[a],[u,v]=junctions[b]
    const dx=u-x,dz=v-z,length=Math.hypot(dx,dz)
    // Include both ends of every segment to check both headings at bends.
    const steps=Math.ceil(length/.75)
    for(let j=0;j<=steps;j++){
      const cx=x+dx*j/steps,cz=z+dz*j/steps
      const island=a==='eastEntry'&&length*j/steps<northeastIsland.length/2+.25
      assert.equal(outdoor(cx,cz),!island,'walk collision on '+a+' → '+b+' at '+[cx,cz])
      for(const offset of [-2,2]){
        const px=cx-dz*offset/length,pz=cz+dx*offset/length
        if(a==='eastEntry')assert(outdoor(px,pz),'walk blocked beside gate island at '+[px,pz])
        assert(outdoor(px,pz,1.08,'car'),'lane blocked on '+a+' → '+b+' at '+[px,pz])
      }
    }
  }
}

test('all six lanes and both pavements stay open around the campus, with gaps only at crossings',()=>{
  assert.equal(perimeter.length,ringLoop.length-1)
  for(const s of perimeter){
    assert.equal(s.width,2*(medianHalf+3*laneWidth))
    const n=Math.ceil(s.length/.75)
    for(let j=0;j<=n;j++)for(const side of [-1,1]){
      const t=s.length*j/n
      for(const lane of [.5,1.5,2.5]){
        const [x,z]=ringPointAt(s,t,side*(medianHalf+laneWidth*lane))
        assert(outdoor(x,z,1.08,'car'),s.a+' lane blocked at '+[x,z])
      }
      const [x,z]=ringPointAt(s,t,side*(s.width/2+s.verge/2))
      assert(outdoor(x,z,.235),s.a+' pavement blocked at '+[x,z])
    }
    if(s.start)assert(outdoor(s.x,s.z,.235),'blocked crossing at '+s.a)
    if(s.length>s.start+s.end+1){
      const [x,z]=ringPointAt(s,(s.start+s.length-s.end)/2)
      for(const [mode,r] of [[null,.235],['bike',.36],['car',1.08]])
        assert(!outdoor(x,z,r,mode),'median open at '+s.a)
    }
  }
})

test('the cross streets still allow walking and traffic in both directions',()=>{
  checkRoad(ringSpine)
  checkRoad(ringWest)
  checkRoad(guanggongSecond)
})

test('南亭村大街沿围墙外侧双向接到外环西路，步行、骑车和开车均可通行',()=>{
  const street=villageRoute.split(' '),keys=street.slice(street.indexOf('village'))
  assert.equal(keys.at(-1),'ringNanting')
  checkRoad(keys)
  for(const forward of [keys,[...keys].reverse()])for(const driving of [false,true]){
    const [from,...rest]=forward
    const path=routeTo(...junctions[from],forward.at(-1),0,driving)
    assert.deepEqual(path.slice(-rest.length),rest.map(k=>junctions[k]))
  }
  for(const s of segments.filter(s=>s.village&&s.z>=junctions.villageEnd[1])){
    for(let t=0;t<s.length;t+=.5)for(const side of [-1,1]){
      const bike=ringPointAt(s,t,side*2.8),walk=ringPointAt(s,t,side*5.2)
      assert(outdoor(...bike,.36,'bike'),s.a+' 骑行')
      assert(outdoor(...walk,.235),s.a+' 步行')
    }
  }
})

test('外环西路两侧均可驶入南亭，左转穿过绿化带开口，右转不绕到路中心',()=>{
  for(const [start,side] of [['outerPool',1],['outerGrove',-1]]){
    const path=routeTo(...ringLaneNode(junctions,start,side),'nanting',0,true)
    assert(path.includes(junctions.villageApproach))
    assert.equal(path.includes(junctions.ringNanting),side===-1)
    assert.equal(path.at(-1),junctions.nanting)
  }
  for(const [key,side] of [['outerVillage',1],['ringSouthGate',-1]]){
    const path=routeTo(...junctions.villageApproach,key,0,true)
    assert.deepEqual(path[side===1?2:3],ringLaneNode(junctions,'ringNanting',side))
    assert.equal(path.includes(junctions.ringNanting),side===-1)
  }
})

test('vehicles in the outer lanes can pass narrower side streets without hitting an invisible wall',()=>{
  assert(outdoor(270.81,451.63,1.08,'car'))
  for(const s of segments.filter(s=>s.ring&&s.width>=13)){
    const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length
    for(let i=0;i<s.length;i+=1.5)for(const side of [-1,1]){
      const d=(s.width/2-1.2)*side
      assert(outdoor(s.x+dx*i-dz*d,s.z+dz*i+dx*d,1.08,'car'),s.a+' to '+s.b+' at '+i)
    }
  }
})

test('navigation crosses the viaduct at deck level and stays underneath on the east campus street',()=>{
  assert.deepEqual(routeTo(...junctions.outerJoin,'ringEast').slice(1),middleRoute)
  assert.deepEqual(routeTo(...junctions.ringEast,'outerJoin').slice(1),[...middleRoute].reverse())
  const route=routeTo(1000,386,'ringEast',7.69)
  assert(route[0][2]>7&&route[1][0]>1000)
  assert.equal(route.at(-1),junctions.ringEast)
  assert.deepEqual(routeTo(1000,386,'under'),[[1000,386],junctions.under])
})

test('the guided lap starts on 外环西路, follows the outer roads and returns to the same lane',()=>{
  const path=ringCourse(junctions)
  assert.deepEqual(path[0],path.at(-1))
  assert.equal(nearestLane(...path[0]).s.name,'大学城外环西路')
  // A single checkpoint leg passes the new junction without turning.
  const legs=perimeter.filter(s=>s.a!=='ringNanting')
  const start=legs.findIndex(s=>s.a==='ringSouthGate')
  assert.equal(path.length,legs.length+2)
  let total=0
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i]
    const s=legs[(start+i-1)%legs.length]
    if(s.b==='ringNanting'){
      const mid=ringLaneNode(junctions,'ringNanting')
      assert(project(...mid,{x,z,u,v,length:Math.hypot(u-x,v-z)}).d<1e-6)
      assert.deepEqual([u,v],ringLaneNode(junctions,'outerGrove'))
    }
    assert(Math.abs(project((x+u)/2,(z+v)/2,s).d-travelOffset)<1e-6,s.a)
    const length=Math.hypot(u-x,v-z)
    for(let d=0;d<length;d++)assert(outdoor(x+(u-x)*d/length,z+(v-z)*d/length,1.11,'car'),s.a)
    total+=length
  }
  const centerline=perimeter.reduce((sum,s)=>sum+s.length,0)
  assert(centerline>5200&&centerline<5300)
  assert(total>5100&&total<centerline)
  for(const [key,,name] of ringStops){
    assert(nearestLane(...junctions[key]).s.name.endsWith(name),key)
    assert(outdoor(...ringLaneNode(junctions,key),1.08,'car'),key)
  }
})

test('guidance crosses the median only at an opening, including from the opposite carriageway',()=>{
  for(const driving of [false,true]){
    const key='villageBank'
    const path=routeTo(...ringLaneNode(junctions,key,-1),key,0,driving)
    assert.deepEqual(path.at(-1),ringLaneNode(junctions,key))
    assert(path.includes(driving?junctions.ringNanting:junctions.villageWest))
    for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[u,v]=path[j],n=Math.ceil(Math.hypot(u-x,v-z))
      for(let i=0;i<n;i++)assert(!onRingMedian(x+(u-x)*i/n,z+(v-z)*i/n,driving?1.08:.235))
    }
  }
})

test('the ring overview contains the whole circuit in portrait and landscape',()=>{
  for(const aspect of [390/844,1,4/3,16/9,844/390]){
    const view=above(ringOrbit(),aspect)
    const cam=new PerspectiveCamera(view.fov,aspect,80,12000)
    cam.position.set(view.x,view.y,view.z)
    cam.rotation.set(view.pitch,view.yaw,0,'YXZ')
    cam.updateMatrixWorld()
    for(const key of ringLoop){
      const [x,z]=junctions[key]
      const pt=new Vector3(x,0,z).project(cam)
      assert(Math.max(Math.abs(pt.x),Math.abs(pt.y))<.94,key+' at '+aspect)
    }
  }
})

test('each entrance leads to the surrounding streets and routes back through the same opening',()=>{
  const outline=ringLoop.map(k=>junctions[k])
  const streets=new Set([...ringLoop,...ringSpine,...ringWest])
  for(const approach of [
    'westWestGate w0','westEastGate w2','westTop kanglingGate',
    'northwestGate northwestTurn','nanting gateRun gateArc gateEase village villageTop villageBend villageCurve villageWest',
    'eastWestGate westJunction westFence westSlope westEnd',
    'northGate northApron ringNorth','eastEntry northeastApron ringNE',
    'academicGate academicApron ringAcademic','southGate southApron ringSouthGate'
  ]){
    const keys=approach.split(' ')
    assert(inside(...junctions[keys[0]],outline),keys[0]+' is outside the circuit')
    assert(streets.has(keys.at(-1)),approach)
    for(const route of [keys,[...keys].reverse()]){
      const start=junctions[route[0]]
      // GPS projects onto the street first and may repeat the initial junction.
      const steps=routeTo(...start,route.at(-1)).slice(1)
      if(steps[0]===start)steps.shift()
      assert.deepEqual(steps,route.slice(1).map(k=>junctions[k]),route.join(' → '))
    }
    checkRoad(keys)
  }
})
