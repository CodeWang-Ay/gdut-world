import {test} from 'node:test'
import assert from 'node:assert/strict'
import {junctions,segments,routeTo,nearestLane,middleRoute,perimeter,onRingMedian} from '../src/campusPlan.js'
import {ringPointAt} from '../src/ringSection.js'
import {ringLaneNode,travelOffset} from '../src/ringRoads.js'
import {outdoor} from '../src/campus.js'
import {drivePiers} from '../src/administrationDrive.js'
import {northeastIsland,northeastLane} from '../src/northeastAccess.js'
import {adminDriveAxis as driveAxis} from '../src/administrationPlan.js'
import {Group} from 'three'
import {adminPlazaWalk} from '../src/campusLinks.js'
import {buildCampusPlaces} from '../src/campusPlaces.js'
import {buildSouthCourt} from '../src/southCourt.js'
import {buildSouthSteps} from '../src/southSteps.js'
import {stepCuts} from '../src/southPlazaGrid.js'

test('南门广场往返行政楼走第一组台阶，避开扶手、花坛和柱脚',t=>{
  // Keep the actual stair, tree and planter colliders. Only skip texture painting.
  const gradient=()=>({addColorStop(){}})
  const ctx=new Proxy({getImageData:()=>({data:[]}),createLinearGradient:gradient,
    createRadialGradient:gradient},{get:(o,k)=>o[k]??(()=>{})})
  const doc=globalThis.document,path=globalThis.Path2D
  t.after(()=>{
    if(doc)globalThis.document=doc
    else delete globalThis.document
    if(path)globalThis.Path2D=path
    else delete globalThis.Path2D
  })
  globalThis.document={createElement:()=>({getContext:()=>ctx}),querySelector:()=>null}
  globalThis.Path2D=class{}
  const scene=new Group(),steps=buildSouthSteps(scene),court=buildSouthCourt(scene,steps)
  const {spotByKey}=buildCampusPlaces([{},{}],[{},{},{}])
  const south=spotByKey.get('south'),admin=spotByKey.get('admin')
  const route=adminPlazaWalk(south,admin)
  assert.equal(route[1][0],(stepCuts[0]+stepCuts[1])/2)
  for(const [trail,from,to] of [[route,south,admin],[route.toReversed(),admin,south]]){
    let y=from.ground
    for(let i=1;i<trail.length;i++){
      const [a,b]=trail[i-1],[u,v]=trail[i],n=Math.ceil(Math.hypot(u-a,v-b)/.1)
      for(let j=1;j<=n;j++){
        const x=a+(u-a)*j/n,z=b+(v-b)*j/n
        assert(outdoor(x,z,.235,null,y))
        y=court.height(x,z,y)
        assert.notEqual(y,null,'无法通行 '+[x,z])
      }
    }
    assert.equal(y,to.ground)
  }
})

test('each campus road is wide enough for the car and its approaches',()=>{
  const gateOffsets=[-4.5,-northeastLane,-2.5,2.5,northeastLane,4.5],radius=.96
  for(const s of segments){
    const {x,z,u,v,length,a,b}=s
    assert(length>0)
    for(let k=0;k<=length;k+=1.5){
      const dx=(u-x)/length,dz=(v-z)/length
      // 创新大道穿过行政楼时由两根中柱分流，分别检查左右车道及进出段。
      const divided=x===driveAxis&&u===driveAxis&&drivePiers.some(p=>Math.abs(z+k*dz-p)<6)
      const toGate=a==='eastEntry'?k:b==='eastEntry'?length-k:Infinity
      const offsets=divided?[-3.25,-2.25,-2,2,2.25,3.25]:toGate<northeastIsland.length/2+radius?gateOffsets:
        s.perimeter?[-travelOffset,travelOffset]:[-1,0,1]
      for(const offset of offsets){
        const [X,Z]=s.perimeter?ringPointAt(s,k,offset):[x+k*dx-dz*offset,z+k*dz+dx*offset]
        assert(outdoor(X,Z,radius,'car'),a+' to '+b+' at '+X+', '+Z)
      }
    }
  }
})
test('campus routes from East 8 lead to every junction via connected edges',()=>{
  const ringEdges=[]
  for(const s of perimeter)for(const side of [-1,1]){
    const start=ringLaneNode(junctions,s.a,side)
    ringEdges.push([start,ringLaneNode(junctions,s.b,side)])
    if(s.start)ringEdges.push([start,junctions[s.a]])
  }
  for(const key of Object.keys(junctions)){
    const path=routeTo(...junctions.dorm,key)
    const ring=perimeter.find(s=>s.a===key)
    assert.deepEqual(path.at(-1),ring&&!ring.start?ringLaneNode(junctions,key):junctions[key])
    for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[u,v]=path[j]
      const a=middleRoute.indexOf(path[j-1]),b=middleRoute.indexOf(path[j])
      if(a>=0&&b>=0)assert.equal(Math.abs(a-b),1,'skipped a ring road segment to '+key)
      else {
        const mx=(x+u)/2,mz=(z+v)/2
        const road=nearestLane(mx,mz).d<1e-6||ringEdges.some(([[a,b],[c,d]])=>
          a===x&&b===z&&c===u&&d===v||a===u&&b===v&&c===x&&d===z)
        assert(road&&!onRingMedian(mx,mz,.235),'left road on route to '+key)
      }
    }
  }
})
test('no vehicles inside the courts or halls, on the lake or through dorm walls',()=>{
  for(const kind of ['bike','car']){
    for(const [x,z] of [[727,677],[627,660],[858,290],[1207,997],[1103,189],[1103,123],[1185,940],[1700,205]]){
      assert(!outdoor(x,z,.37,kind))
    }
  }
})

test('the southern road follows one bend around the inlet without a forest shortcut',()=>{
  const path=routeTo(...junctions.southTrack,'lakeEnd')
  for(const name of ['field','bridge','grove','lake']){
    assert(path.includes(junctions[name]))
    assert.equal(segments.filter(s=>s.a===name||s.b===name).length,2)
  }
  assert(nearestLane(946,1068).d>50)
  assert(!outdoor(946,1068,.96,'car'))
  assert(!outdoor(887,1108,.23))
  for(let i=2;i<path.length;i++){
    const [a,b]=path[i-2],[x,z]=path[i-1],[u,v]=path[i]
    const d=Math.hypot(x-a,z-b)*Math.hypot(u-x,v-z)
    if(d)assert(((x-a)*(u-x)+(z-b)*(v-z))/d>.94,'sharp turn at '+[x,z])
  }
})
