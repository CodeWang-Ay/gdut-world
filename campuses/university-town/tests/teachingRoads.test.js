import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {academicBlocks,academicBuildingAt,academicGaps,academicLabel,academicLinks,academicRows,academicStop} from '../src/academicPlan.js'
import {hallStops,bridgeLocation} from '../src/engineeringBridge.js'
import {blocks,junctions,lanes,segments,paths,routeTo,nearestLane,techRoadAt} from '../src/campusPlan.js'
import {academicApproaches,techRoad,techPass} from '../src/teachingRoads.js'
import {ringHeight,ringPoint} from '../src/ringDeck.js'
import {crossingHeight} from '../src/eastGrade.js'
import {outdoor} from '../src/campus.js'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {buildEastArcade} from '../src/eastArcade.js'
import {buildSouthCourt} from '../src/southCourt.js'
import {buildSouthAnnex} from '../src/southAnnex.js'
import {buildAdministration} from '../src/administration.js'
import {automation} from '../src/campusHallAutomation.js'
import {crossingLift,lakeDrive} from '../src/crossingPlan.js'
import {crossingSurface} from '../src/crossingSurface.js'
import {paintLakeDrive} from '../src/crossingPaint.js'
import {stepHeight} from '../src/southSteps.js'
import {districtOrbit,viewpointId,above} from '../src/campusUI.js'

test('科技楼 · the west fire lane and 明德路 junction form a two-way loop via the rear road',()=>{
  const lane=lanes.find(l=>l.name===techRoad)
  assert.equal(lane.nodes[0],'fireNorth')
  assert.equal(lane.nodes.at(-1),'road2')
  // The new cut-through is shorter than driving all the way round the rear.
  // Verify both halves of the outer loop via its northernmost bend.
  for(const [a,b] of [['fireNorth','techTop'],['techTop','road2']]){
    const path=lane.points.slice(lane.nodes.indexOf(a),lane.nodes.indexOf(b)+1)
    assert.deepEqual(routeTo(...junctions[a],b).slice(1),path)
    assert.deepEqual(routeTo(...junctions[b],a).slice(1),path.reverse())
  }
  assert.deepEqual(routeTo(...junctions.road2,'pinkGrove').slice(1),
    [junctions.road2,junctions.qNorth,junctions.road1,junctions.pinkGrove])
  assert(routeTo(...junctions.pinkGrove,'fireNorth').includes(junctions.fireBend))
  assert.equal(techRoadAt(...junctions.techTop),techRoad)
  assert(!techRoadAt(...ringPoint(1263)))
})

test('科技楼 · the covered drive connects the north fork directly to 创新大道 in both directions',()=>{
  const pass=lanes.find(l=>l.name===techPass)
  const path=[...pass.points,junctions.road7]
  assert.deepEqual(routeTo(...junctions.techCourt,'road7').slice(1),path)
  assert.deepEqual(routeTo(...junctions.road7,'techCourt').slice(1),path.reverse())
  assert.equal(pass.points.at(-1),junctions.road1)
  assert.equal(techRoadAt(...junctions.techStraight),techPass)
  const scene=new Group(),arcade=buildEastArcade(scene)
  scene.updateMatrixWorld(true)
  for(const s of segments.filter(s=>s.name===techPass)){
    const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length,n=Math.ceil(s.length*4)
    for(const offset of [-4.4,-3.85,-1.45,0,1.45,3.85,4.4]){
      const foot=Math.abs(offset)>s.width/2,r=foot?.235:1.08
      const a=s.x-dz*offset,b=s.z+dx*offset
      for(let j=0;j<=n;j++){
        const x=a+(s.u-s.x)*j/n,z=b+(s.v-s.z)*j/n
        assert(outdoor(x,z,r,foot?null:'car')&&!arcade.blocked(x,z,r),'blocked at '+[x,z])
        if(!offset)assert(nearestLane(x,z).d<.001)
      }
      // A pier, glass screen or stair left across the lane can still be
      // visible even when it is absent from the collision footprints.
      const ray=new Raycaster(new Vector3(a,1.6,b),new Vector3(dx,0,dz),.01,s.length)
      const hit=ray.intersectObject(scene)[0]
      assert(!hit,'obstruction at '+hit?.point.toArray())
    }
  }
})

test('科技楼 · both lanes and sidewalks clear the viaduct ramp and the two north building corners',()=>{
  const arcade=buildEastArcade(new Group())
  for(const s of segments.filter(s=>s.name===techRoad)){
    const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length,n=Math.ceil(s.length*2)
    const walk=(s.width+s.verge)/2
    for(let i=0;i<=n;i++)for(const offset of [-walk,-s.width/4,0,s.width/4,walk]){
      const x=s.x+(s.u-s.x)*i/n-dz*offset,z=s.z+(s.v-s.z)*i/n+dx*offset
      const foot=Math.abs(offset)===walk,r=foot?.235:1.08
      assert.equal(ringHeight(x,z,0,r),undefined)
      assert(outdoor(x,z,r,foot?null:'car')&&!arcade.blocked(x,z,r),'blocked at '+[x,z])
    }
  }
})

test('明德路止于知行大道，三条楼间车道从求是路直通博雅路',()=>{
  const street=name=>lanes.filter(l=>l.name===name).flatMap(l=>l.nodes)
  const streets=['挑战路','创新大道','求是路','明德路','博雅路','环教东路']
  const crossings=street('知行大道').filter(k=>streets.some(name=>street(name).includes(k)))
  assert.deepEqual(crossings,['libWest','cross','qCross','qTeaching','road3','road4','eastCross'])
  assert.deepEqual(street('明德路'),['northArc','road3'])
  for(const [name,a,b,c] of [['研学二路','qEng4','eng2','eng8'],['工二工三间通道','qEng3','eng3','eng9'],['研学一路','qEng2','eng4','eng10']]){
    assert.deepEqual(street(name),[a,b,c])
    for(const [start,end] of [[a,c],[c,a]]){
      const road=routeTo(...junctions[start],end)
      assert.deepEqual(road.slice(-2),[junctions[b],junctions[end]])
      assert(road.every(([,z])=>z===junctions[b][1]))
    }
  }
  for(const x of [1458,1474.5]){
    for(const z of [661,693,733.25,773.5,848,922.5,997,1033,1055]){
      assert(nearestLane(x,z).d>10)
      assert(!outdoor(x,z,1.08,'car'))
    }
    for(const z of [810.75,885.25,959.75])assert(outdoor(x,z,1.08,'car'))
  }
  for(const [x,z] of [[1370,733.25],[1520,1038],[1660,810.75],[1650,959.75]]){
    assert(nearestLane(x,z).d>10)
    assert(!outdoor(x,z,1.08,'car'))
  }
})

test('pedestrians at both skywalk stairs follow the paved approach to the road junction',()=>{
  assert.deepEqual(academicApproaches,[[[1474.5,701],junctions.road3],[[1474.5,1033],junctions.eng6]])
  for(const approach of academicApproaches){
    assert(paths.includes(approach))
    const [[x,z],road]=approach
    for(const dx of [-5,-3.5,3.5,5]){
      const [[a,b],junction]=routeTo(x+dx,z+Math.sign(road[1]-z),'south')
      assert(Math.abs(a-x)<1&&Math.abs(b-z)<5)
      assert.deepEqual(junction,road)
    }
    for(let i=0;i<=64;i++){
      const a=x+(road[0]-x)*i/64,b=z+(road[1]-z)*i/64
      assert(outdoor(a,b),'blocked approach at '+[a,b])
      if(i<=32)assert.deepEqual(routeTo(a,b,'south')[0],road)
    }
  }
})

test('traffic on the east ring can turn under the plaza and continue to the lake',()=>{
  const route=routeTo(...junctions.eng11,'lakeEnd')
  for(const name of ['eng6','qEnd','drive','lakeEnd'])assert(route.includes(junctions[name]))
  assert(!route.includes(junctions.cross))
  const fromNorth=routeTo(...junctions.qHall,'qEnd')
  for(const name of ['qSouth','qCourt','qEnd'])assert(fromNorth.includes(junctions[name]))
})

test('创新大道绕过综合楼北侧房间再转向行政楼中柱，减速带与轮胎接触面重合',()=>{
  const scene=new Group(),hall=automation(scene)
  buildAdministration(scene)
  const court=buildSouthCourt(scene,{height:stepHeight,blocked:()=>false})
  const {x,z,slabs,tables,bounds}=lakeDrive
  const pavement=crossingSurface(paintLakeDrive,slabs,tables,bounds)
  pavement.position.set(x,0,z)
  scene.add(pavement)
  scene.updateMatrixWorld(true)
  const approach=segments.filter(s=>s.name==='创新大道'&&s.z>=z&&s.v<=junctions.lakeEnd[1])
  assert.equal(approach[0].z,z)
  assert.equal(approach.at(-1).b,'lakeEnd')
  assert.equal(z+lakeDrive.length,junctions.collegeStair[1])
  for(const key of ['collegeStair','collegeExit','lakeEnd','southGate'])assert.equal(junctions[key][0],1248)
  for(const key of ['collegeNorth','collegeSouth'])assert.equal(junctions[key][0],1255.75)
  assert.equal(junctions.auto[1],997)
  for(const key of ['lane5','underHall','outlet','adminExit'])assert.equal(junctions[key][0],1250.6)
  for(const dx of [-3.4,-2.25,2.25,3.4]){
    for(const s of approach){
      const dir=new Vector3(s.u-s.x,0,s.v-s.z).normalize()
      assert(dir.z>(s.z>=junctions.collegeStair[1]&&s.z<junctions.collegeExit[1]?.91:.98))
      for(let t=0;t<=s.length;t+=.75){
        const u=s.x+t*dir.x+dx,v=s.z+t*dir.z
        assert(outdoor(u,v,1.08,'car')&&!hall.blocked(u,v,1.08,0),'blocked at '+[u,v])
        assert.equal(court.height(u,v,0,1.08),0,'raised at '+[u,v])
      }
      const [hit]=new Raycaster(new Vector3(s.x+dx,1.6,s.z),dir,0,s.length).intersectObject(scene)
      assert(!hit,'obstruction at '+hit?.point.toArray())
    }
    for(const dz of [-1.5,-1,0,1,1.5]){
      const v=z+tables[0].z+dz
      const [surface]=new Raycaster(new Vector3(x+dx,1,v),new Vector3(0,-1,0)).intersectObject(pavement)
      assert(Math.abs(surface.point.y-.044-crossingLift(x+dx,v))<.0001)
    }
  }
  assert.equal(crossingLift(x,z+tables[0].z),.06)
})

test('one straight lane runs beside the gallery through all four halls before the west turn',()=>{
  const [x,start]=junctions.qCross
  assert.equal(x,1332)
  const route=routeTo(x,start+1,'drive')
  assert.deepEqual(route.slice(1),['qHall','qEng4','qEng3','qEng2','qFirst','qSouth','qCourt','qEnd','drive'].map(k=>junctions[k]))
  for(const [u] of route.slice(0,-1))assert.equal(u,x)
  assert(junctions.drive[0]<x&&junctions.drive[1]===junctions.qEnd[1])
  for(const z of [695,725,773.5,848,922.5,997,1010,1033.5,1080]){
    const roads=segments.filter(l=>l.x>1295&&l.x<1340&&l.z<=z&&z<l.v)
    assert.equal(roads.length,1)
    assert.equal(roads[0].x,x)
    assert.equal(roads[0].u,x)
    assert(nearestLane(1307.5,z).d>10)
  }
})

test('vehicle clearance through the teaching and engineering halls and below the south plaza',()=>{
  const scene=new Group()
  const areas=[buildEastArcade(scene),buildEngineeringQuad(scene),buildSouthAnnex(scene)]
  const court=buildSouthCourt(scene,{height:stepHeight,blocked:()=>false})
  scene.updateMatrixWorld(true)
  for(const {x,z,u,v,length,name} of segments){
    if(!['求是路','明德路','环教东路','环教南路','研学一路','研学二路','工二工三间通道','博雅路'].includes(name))continue
    const dx=(u-x)/length,dz=(v-z)/length
    for(const offset of name==='求是路'&&z>=647?[-2.65,0,2.65]:[-1.55,0,1.55])for(let t=0;t<=length;t+=.55){
      const a=x+dx*t-dz*offset,b=z+dz*t+dx*offset
      assert(outdoor(a,b,1.08,'car')&&!areas.some(o=>o.blocked(a,b,1.08)),name+' at '+[a,b])
      assert.equal(court.height(a,b,0,1.08),0,name+' at '+[a,b])
    }
  }
  const [endX,endZ]=junctions.qEnd
  for(let i=0;i<=30;i++){
    const theta=i*Math.PI/60
    const x=endX-6+6*Math.cos(theta),z=endZ-6+6*Math.sin(theta)
    assert(outdoor(x,z,1.08,'car')&&!areas.some(o=>o.blocked(x,z,1.08)))
    assert.equal(court.height(x,z,0,1.08),0)
  }
  // Verify the mesh as well as the movement rules. A decorative wall or
  // window left across the road can be invisible to collision tests.
  for(const [a,b] of [['qNorth','qApproach'],['qApproach','qTeaching'],['qCross','qFirst'],['qFirst','qEnd'],['northArc','road3'],['qEng4','eng8'],['qEng3','eng9'],['qEng2','eng10'],['drive','ringCourt']]){
    const [x,z]=junctions[a],[u,v]=junctions[b]
    const h=crossingHeight(x,z)
    const direction=new Vector3(u-x,crossingHeight(u,v)-h,v-z),length=direction.length()
    direction.normalize()
    for(const t of a==='qCross'||a==='qFirst'?[-3.65,0,3.65]:[-2.3,0,2.3]){
      const start=new Vector3(x-direction.z*t,h+1.6,z+direction.x*t)
      const hit=new Raycaster(start,direction,.01,length).intersectObject(scene)[0]
      assert(!hit,a+' to '+b+': '+hit?.object.name+' at '+hit?.point.toArray())
    }
  }
  assert(!outdoor(1344.5,848,.5))
  assert(!outdoor(1350,497,.5))
  assert.equal(court.height(1294,1116,0),null)
  assert.equal(court.height(1294,1108,4.6),4.6)
})

test('the academic road view faces north and covers the lake and eastern edge',()=>{
  const o=districtOrbit('teachingRoads')
  assert.equal(viewpointId(o),'teaching')
  for(const aspect of [.5,1.8]){
    const camera=above(o,aspect)
    assert.equal(camera.pitch,-Math.PI/2)
    assert.equal(camera.yaw,0)
    const h=camera.y*Math.tan(camera.fov*Math.PI/360)
    for(const k of ['road1','southExit','eastSide','lake','southTrack']){
      const [x,z]=junctions[k]
      assert(Math.abs(x-camera.x)<h*aspect&&Math.abs(z-camera.z)<h)
    }
  }
})

test('engineering and lab courts are one building deep, with six extra metres between 实四 and 实三',()=>{
  const gaps=academicGaps.map(({south,north})=>south-north)
  assert.deepEqual(gaps,[43.25,37.25,37.25,37.25])
  for(const [i,[hall,lab]] of academicRows.entries()){
    assert.deepEqual(lab.slice(2,4),[120,37.25])
    if(!hall)continue
    assert.deepEqual(hall.slice(2,4),[143,37.25])
    assert.equal(hall[1],lab[1])
    const previous=academicRows[i-1][1]
    assert.equal(lab[1]-lab[3]/2-(previous[1]+previous[3]/2),gaps[i-1])
  }
  for(const [west,east,i] of [['eng2','eng8',1],['eng3','eng9',2],['eng4','eng10',3]]){
    const {mid}=academicGaps[i]
    assert.deepEqual(junctions[west],[1458,mid])
    assert.deepEqual(junctions[east],[1620,mid])
  }
  const {mid}=academicGaps[2]
  assert(paths.some(p=>p[0][0]===junctions.lane3[0]&&p.at(-1)===junctions.qEng3&&p.every(([,z])=>z===mid)))
})

test('the twelve buildings line up across the five rows south of 知行大道',()=>{
  const names=[
    ['实四'],
    ['工四','实三','结构实验中心'],
    ['工三','实二','环境生态研究院'],
    ['工二','实一','生物医药研究院'],
    ['工一','理学院']
  ]
  const footprint=blocks.filter(([x,z])=>x>1290&&x<1720&&z>658&&z<1020)
  assert.equal(footprint.length,12)
  assert.equal(academicLinks.length,7)
  const scene=new Group(),quad=buildEngineeringQuad(scene)
  scene.updateMatrixWorld(true)
  for(const [i,z] of [693,773.5,848,922.5,997].entries()){
    const row=footprint.filter(b=>b[1]===z).sort((a,b)=>a[0]-b[0])
    assert.deepEqual(row.map(academicLabel),names[i])
    assert.equal(row.filter(([x])=>x>1458&&x<1620).length,1)
    for(const block of row){
      const [x,,w,d,,title]=block
      assert(!outdoor(x,z,.235),title)
      const ray=new Raycaster(new Vector3(x,60,z-d/3),new Vector3(0,-1,0))
      assert(ray.intersectObject(scene).some(hit=>hit.point.y>22),'missing roof at '+title)
      if(x<1458){
        const stop=hallStops.find(h=>h.z===z)
        assert(bridgeLocation(stop.x,stop.z,stop.ground).startsWith(title))
      }else{
        const stop=academicStop(block)
        assert.equal(academicBuildingAt(stop.x,stop.z),block)
        assert(outdoor(stop.x,stop.z)&&!quad.blocked(stop.x,stop.z),'blocked entrance at '+title)
        assert(Math.abs(stop.x-x)<w/2&&Math.abs(stop.z-z)>d/2)
      }
    }
  }
  assert(outdoor(1370,693,.25),'the site west of 实四 must remain empty')
  assert(outdoor(1672,693,.25),'the site east of 实四 must remain empty')
})

test('the north-up building directory frames all three columns in portrait and landscape',()=>{
  const view=districtOrbit('academic')
  assert.equal(viewpointId(view),'teaching')
  for(const aspect of [390/844,1.7]){
    const camera=above(view,aspect)
    assert.equal(camera.pitch,-Math.PI/2)
    assert.equal(camera.yaw,0)
    const h=(camera.y-32)*Math.tan(camera.fov*Math.PI/360)
    for(const [x,z,w,d] of academicBlocks){
      assert(Math.abs(x-camera.x)+w/2<h*aspect)
      assert(Math.abs(z-camera.z)+d/2<h)
    }
  }
})
