import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,Raycaster,Vector3} from 'three'
import {plazaStair,adminApproachX,innerLink,secondLanding,nearThirdGallery,onWaterGallery,lakeStarts,lakeAccess} from '../src/thirdGallery.js'
import {buildAdministration} from '../src/administration.js'
import {collegeDrive} from '../src/teachingRoads.js'
import {driveRoute} from '../src/administrationDrive.js'
import {automation} from '../src/campusHallAutomation.js'
import {pergolaY} from '../src/complexSixth.js'
import {outdoor} from '../src/campus.js'
import {buildSouthCourt} from '../src/southCourt.js'
import {buildFlightCollision} from '../src/flightCollision.js'
import {stepCuts,stepEast,coveredRoadZ,plazaBands} from '../src/southPlazaPlan.js'
import {plazaPaving,stepHeight} from '../src/southSteps.js'
import {fenceRuns} from '../src/campusFence.js'
import {buildSouthAnnex} from '../src/southAnnex.js'
import {annexWest as west} from '../src/academicPlan.js'
import {courtBridgeEnd} from '../src/hallGalleries.js'
import {above,districtAt,southOrbit} from '../src/campusUI.js'
import {blocks,junctions,lakesidePath} from '../src/campusPlan.js'

const scene=new Group()
const stairWalk=[plazaStair.x-plazaStair.half/2,plazaStair.x+plazaStair.half/2]
const southWalk=[[1298.42,1164],[1267.14,1164],[1267.14,1109]]
// The browser creates additional obstacles from the rendered shrubs, handrails
// and trees. Exercise the shared walking surfaces without requiring a canvas.
const court=buildSouthCourt(scene,{height:stepHeight,blocked:()=>false})
const annex=buildSouthAnnex(scene)
function follow(points,ground,kind=null){
  const r=kind==='car'?.96:.235
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[u,v]=points[i]
    const n=Math.ceil(Math.hypot(u-a,v-b)/.18)
    for(let j=0;j<=n;j++){
      const x=a+(u-a)*j/n,z=b+(v-b)*j/n
      const h=court.height(x,z,ground,r)
      assert((secondLanding(x,z,ground)||nearThirdGallery(x,z,ground)||onWaterGallery(x,z,ground)||outdoor(x,z,r,kind,ground)&&!annex.blocked(x,z,r,ground))&&h!==null,'blocked at '+x+','+z)
      assert(Math.abs(ground-h)<.2)
      if(kind)assert.equal(h,0)
      ground=h
    }
  }
  return ground
}

test('south forecourt stairs reach the admin door and allow a return on foot',()=>{
  const path=[...southWalk,[adminApproachX,1109],[adminApproachX,1070],[1242.8,1070]]
  assert.equal(follow(path,0),4.6)
  assert.equal(follow(path.reverse(),4.6),.044)
  assert(!outdoor(1241,1070))
  assert.equal(court.height(1244,1070,0),0)
  assert.equal(court.height(1298.42,1098,4.6),null)
  assert.equal(court.height(1250,1100,4.6),null)
})

test('二楼天桥西侧绿篱贴近路边柱，两柱之间可走，台阶和桥下车道保持畅通',()=>{
  scene.updateMatrixWorld(true)
  const deck=scene.getObjectByName('南门 · 二楼架空平台')
  const slabAt=(x,z)=>new Raycaster(new Vector3(x,5,z),new Vector3(0,-1,0),0,1).intersectObject(deck).length>0
  for(const z of [1082,1089,1098,1108,1116]){
    assert(!slabAt(1256.4,z))
    assert(slabAt(1256.6,z))
    assert.equal(court.height(1258.25,z,4.6),null)
    assert.equal(court.height(1260.61,z,4.6),4.6)
  }
  assert.equal(follow([[1261,1119],[1261,1115],[1260.61,1115],[1260.61,1076]],stepHeight(1261,1119)),4.6)
  assert.equal(court.height(1256.1,1116.9,4.6),null)
  assert.equal(stepHeight(1256.1,1119),null)
  assert.equal(follow([[1252,1108],[1264,1108]],0,'car'),0)
})

test('南门四段台阶与三座花坛等宽，铺装分缝延续至广场东侧',()=>{
  assert.equal(stepCuts.length,8)
  assert.equal(plazaBands.length,11)
  const width=78.2/5
  assert.equal(stepCuts[1],1274.96)
  assert.equal(plazaBands[7].length,5)
  for(const [i,band] of plazaBands.entries()){
    const a=band[0][0],b=band.at(-1)[0]
    assert(Math.abs(b-a-width)<1e-8)
    if(i<7)assert.deepEqual([a,b],stepCuts.slice(i,i+2))
  }
})

test('南门旗杆前平台的七格石材与阶梯下方逐格同色，台阶和东侧地面不被覆盖',()=>{
  const mesh=new Mesh(plazaPaving())
  const paving=[mesh]
  scene.updateMatrixWorld(true)
  scene.traverse(obj=>{if(obj.name.endsWith('南门拼色铺装'))paving.push(obj)})
  const sample=(x,z)=>new Raycaster(new Vector3(x,6,z),new Vector3(0,-1,0)).intersectObjects(paving)[0]
  const tint=hit=>new Vector3().fromBufferAttribute(hit.object.geometry.attributes.color,hit.face.a)
  let previous
  for(let i=0;i<7;i++){
    const x=(stepCuts[i]+stepCuts[i+1])/2
    const upper=sample(x,1109),lower=sample(x,1139)
    assert(Math.abs(upper.point.y-4.6)<.001)
    assert(Math.abs(lower.point.y-.044)<.001)
    assert.deepEqual(tint(upper),tint(lower))
    if(i<3)assert.deepEqual(tint(sample(x,1026)),tint(lower))
    assert.notDeepEqual(tint(upper),previous)
    previous=tint(upper)
    assert.equal(sample(x,1125),undefined)
  }
  assert.equal(sample(stepEast+2,1109),undefined)
  for(const z of [1099,1068,1026,997,988,949,944]){
    assert.deepEqual(tint(sample(1274,z)),tint(sample(1274,1139)))
  }
  for(const [x,z] of [[1274,958],[1274,1013],[1299,1046],[1281,1046],[1294,1079],[1324,1053],[1343,1094]]){
    assert(!sample(x,z),'unexpected paving at '+[x,z])
  }
})

test('南门广场从车道铺到林缘，地面沿斜向移动护栏收口',()=>{
  const fence=fenceRuns.find(s=>s.portable&&s.u<1260)
  for(const x of [1260,1274,1294,1318,1337,1348,1360]){
    const z=fence.z+(x-fence.x)*(fence.v-fence.z)/(fence.u-fence.x)
    assert.equal(stepHeight(x,z),.044)
    assert.equal(stepHeight(x,z+1),null)
    assert(!outdoor(x,z,.235))
    assert(court.inZone(x,z-1))
    assert.equal(court.height(x,z-1,0),.044)
  }
  assert.equal(stepHeight(1337,1172),.044)
  assert.equal(stepHeight(1350,1140),.044)
  assert.equal(stepHeight(1405,1122),.044)
  assert.equal(stepHeight(1430,1122),null)
  assert.equal(stepHeight(1344,1108),null)
  assert.equal(stepHeight(1248,1190),null)
  assert.equal(stepHeight(1365,1150),.044)
  assert.equal(stepHeight(1433,1136),null)
})

test('two rows of flags flank each side of the national flag with a clear aisle',()=>{
  const flags=scene.getObjectByName('南门 · 双排彩旗')
  assert.equal(flags.count,24)
  const pole=new Vector3()
  const rows=new Map()
  for(let i=0;i<flags.count;i++){
    pole.fromArray(flags.instanceMatrix.array,i*16+12)
    const x=Math.round(pole.x*100)/100
    if(!rows.has(x))rows.set(x,new Set())
    rows.get(x).add(pole.z)
    assert.equal(court.height(x,pole.z,4.6),null)
  }
  assert.equal(rows.size,4)
  for(const side of [-1,1]){
    for(const offset of [17.09,19.59])assert.equal(rows.get(Math.round((1298.42+side*offset)*100)/100).size,6)
    const x=1298.42+side*18.34
    assert.equal(follow([[x,1104],[x,1084]],4.6),4.6)
  }
})

const northApproach=[[1258,939],[1258,958],[1263.55,958],[1263.55,997],[1261.8,997],[1261.8,1026],[1278,1026],[1278,1039],[1281,1041],[1284,1043.5],[1284,1065]]
test('the same footprint carries cars below the plaza and people above',()=>{
  for(const y of [0,4.6])assert.equal(court.height(1259,1070,y),y)
  const route=['lane4','hallEntry',...Object.keys(collegeDrive),'collegeBend','adminBend','lane5','underHall','outlet','adminExit','drive','lakeEnd','admin','gate','south','southExit'].map(k=>junctions[k])
  for(const kind of ['car','bike'])for(const path of [route,route.toReversed()]){
    const [x,z]=path[0]
    follow([[x,z],...driveRoute({x,z},path.slice(1))],0,kind)
  }
  assert.equal(follow(northApproach,0),4.6)
  assert.equal(follow([...northApproach].reverse(),4.6),0)
})

test('both upper galleries are accessible by their own flights',()=>{
  for(const x of [...stairWalk,1324.38]){
    assert.equal(follow([[x,1104],[x,1073]],4.6),9.2)
    const turn=x===1324.38?[[x,1059.2],[1319.75,1059.2],[1319.75,1053.1],[1319.75,1059.2],[x,1059.2]]:[[x,1050]]
    assert.equal(follow([[x,1073],...turn,[x,1104]],9.2),4.6)
  }
  assert(annex.blocked(west+9,1068,.23))
  assert(!annex.blocked(west+9,1090,.23))
})

test('第一格铺装对齐第十三柱，十二与十三柱之间双向上楼，原梯位恢复平地',()=>{
  scene.updateMatrixWorld(true)
  const ray=(x,y,z,dx,dy,dist)=>new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,0),0,dist).intersectObject(scene)[0]
  assert.equal(plazaStair.x,1270.6)
  assert(Math.abs(plazaStair.half*2-7.01)<1e-6)
  for(const x of [1266.24,1274.96]){
    assert(x>stepCuts[0]&&x<=stepCuts[1]+.001)
    for(const z of [1051,1060.45,1070,1079.55,1087.72]){
      assert(ray(x-1,15,z,1,0,1))
      assert.equal(court.height(x,z,4.6),null)
      assert(!ray(1261.4,15,z,1,0,1))
    }
  }
  for(const z of [1055,1090]){
    for(const x of stairWalk){
      assert(Math.abs(court.height(x,z,6.9)-6.9)<1e-6)
      assert(Math.abs(court.arrowY(x,z,6.9)-6.9)<1e-6)
      assert(Math.abs(ray(x,10,z,0,-1,5).point.y-6.9)<.18)
    }
    assert.equal(court.height(plazaStair.x,z,6.9),null)
  }
  assert.equal(follow([[1265,1104],[1265,1048]],4.6),4.6)
  // At the former stair position the two full decks now overlap north of the landing.
  for(const z of [1055,1070,1090]){
    assert(Math.abs(ray(1265,7,z,0,-1,3).point.y-4.6)<.02)
    assert(Math.abs(ray(1265,10,z,0,-1,6).point.y-(z===1090?4.6:9.2))<.02)
  }
})

test('南门东侧新增平台覆盖环教东路，弯道两侧可通行，步行层独立',()=>{
  const slab=scene.getObjectByName('南门 · 二楼架空平台')
  scene.updateMatrixWorld(true)
  for(const x of [1339,1345,1354,1361,stepEast-1.5]){
    const z=coveredRoadZ(x)
    assert.equal(court.height(x,z,4.6),4.6)
    const from=new Vector3(x,1.6,z)
    const ceiling=new Raycaster(from,new Vector3(0,1,0),0,3).intersectObject(slab)[0]
    assert(Math.abs(ceiling.point.y-3.68)<.01)
  }
  for(const side of [-1,1]){
    const road=[1339,1360,stepEast+3].map(x=>[x,coveredRoadZ(x)+side*1.9])
    assert.equal(follow(road,0,'car'),0)
    assert.equal(follow(road.toReversed(),0,'car'),0)
  }
})

test('综合楼三楼平台沿外柱补齐，原折角可通行，外沿有护栏',()=>{
  scene.updateMatrixWorld(true)
  assert.equal(follow([[1271,984],[1271,1011]],9.2),9.2)
  for(const z of [984,990,997,1009]){
    assert.equal(follow([[1264,z],[1275,z]],9.2),9.2)
    const tile=new Raycaster(new Vector3(1274,9.6,z),new Vector3(0,-1,0),0,.5).intersectObject(scene)[0]
    assert.match(tile.object.name,/地砖/)
    const rail=new Raycaster(new Vector3(1265,10.18,z),new Vector3(1,0,0),0,11).intersectObject(scene)[0]
    assert.ok(Math.abs(rail.point.x-plazaStair.landingEast)<.1)
    assert.equal(court.height(1275.35,z,9.2),null)
  }
})

test('三楼西梯平台与行政楼之间整段铺通，栏杆只沿临空边折回',()=>{
  scene.updateMatrixWorld(true)
  const across=(x,z,dx)=>new Raycaster(new Vector3(x,9.2+.98,z),new Vector3(1,0,0),0,dx).intersectObject(scene)
  const tile=(x,z)=>new Raycaster(new Vector3(x,9.6,z),new Vector3(0,-1,0),0,.5).intersectObject(scene)[0]
  for(const z of [1062,1064,1067,1072,1075,1078]){
    const path=[[1259,z],[1273.2,z]]
    assert.equal(follow(path,9.2),9.2)
    assert.equal(follow(path.toReversed(),9.2),9.2)
    assert.equal(across(1259,z,14.2).length,0,'平台中间残留栏杆 '+z)
    const paving=tile(1259,z)
    assert.match(paving.object.name,/地砖/)
    assert.equal(tile(1273.2,z).object,paving.object)
    assert.ok(across(1273.2,z,3).length,'外沿缺栏杆 '+z)
    assert.equal(court.height(1275.35,z,9.2),null)
  }
  for(const z of [1058,1082]){
    assert.ok(across(1266.5,z,1).length,'楼梯侧面缺栏杆 '+z)
    assert.equal(court.height(1267.04,z,9.2),null)
  }
})

test('南门西梯北端四柱穿过独立顶板，栏杆围合，下方梯道和三楼通道留空',()=>{
  scene.updateMatrixWorld(true)
  const hit=(x,y,z,dx,dy,dz)=>{
    const v=new Vector3(dx,dy,dz),length=v.length()
    return new Raycaster(new Vector3(x,y,z),v.normalize(),0,length).intersectObject(scene)[0]
  }
  for(const x of [1265.6,1270.6,1275.6])for(const z of [1050.3,1055,1061.1])
    assert.ok(Math.abs(hit(x,16,z,0,-4,0)?.point.y-13.8)<.02,'板面 '+[x,z])
  for(const [dx,dz] of [[6,0],[-6,0],[0,7],[0,-7]]){
    for(const y of [14.26,14.49,14.72,14.95])
      assert.ok(hit(1270.6,y,1055.7,dx,0,dz),'缺栏杆 '+[dx,dz,y])
  }
  for(const [x,z] of [[1264.2,1055],[1277.2,1055],[1270.2,1049],[1270.2,1063],[1270.2,1070]])
    assert.ok(!hit(x,16,z,0,-4,0),'顶板超界 '+[x,z])
  assert.ok(!hit(stairWalk[0],10.85,1067,0,0,-17))
  const fly=buildFlightCollision(scene)
  assert.ok(fly.trace(new Vector3(1270.6,17,1055),0,-6,0)<.5)
})

test('the timber bridge reaches the fountain lookout without making the lake walkable',()=>{
  const path=[...lakesidePath,[1130.8,1079],[1130.8,1073.34]]
  assert.equal(follow(path,0),.79)
  assert.equal(follow(path.reverse(),.79),0)
  assert(!outdoor(1131,1072.8))
  assert(!outdoor(1130,1079,.36,'bike'))
  assert(!outdoor(1130,1079,.96,'car'))
})

test('the two camera presets frame the southern entrance horizontally and vertically',()=>{
  for(const aspect of [.54,1.77]){
    const front=above(southOrbit(true),aspect),side=above(southOrbit(),aspect)
    assert(front.y>16&&front.z>1164&&front.yaw===0)
    assert(side.x>1338&&side.z>1164&&side.y>front.y)
    assert(front.fov<95&&side.fov<95)
  }
})

test('west stairs lead onto the third-floor balcony and back down',()=>{
  const path=[...southWalk,[stairWalk[0],1109],[stairWalk[0],1067],[adminApproachX,1067],[adminApproachX,1010]]
  assert.equal(follow(path,0),9.2)
  assert.equal(follow(path.reverse(),9.2),.044)
})

test('报告厅西廊与东梯平台直接相接，地图、楼板和工一直桥的相对位置一致',()=>{
  const wing=scene.getObjectByName('南门 · 大讲堂弧形配楼')
  const [x,,width]=blocks.find(b=>b[4]==='auditorium')
  assert.equal(x-width/2,wing.position.x)
  assert.equal(wing.position.x,west)
  assert(Math.abs(west-(courtBridgeEnd.west+courtBridgeEnd.east)/2-5.745)<1e-6)
  scene.updateMatrixWorld(true)
  for(const y of [4.6,9.2]){
    for(const u of [west-.1,west+.1]){
      const down=new Raycaster(new Vector3(u,y+.35,1078.2),new Vector3(0,-1,0),0,.5)
      assert(Math.abs(down.intersectObject(scene)[0]?.point.y-y)<.02)
      assert.equal(court.arrowY(u,1078.2,y),y)
    }
    for(const z of [1075.5,1077.1,1078.2,1079.55,1081.5]){
      const ray=new Raycaster(new Vector3(west-1.6,y+.8,z),new Vector3(1,0,0),0,4)
      assert.equal(ray.intersectObject(scene).length,0)
      assert.equal(follow([[west-1.6,z],[west+2.4,z]],y),y)
    }
    assert.equal(court.height(west,1070,y),null)
  }
  assert(!annex.blocked(west+42,1074,.23))
  assert(annex.blocked(west+42,1034,.23))
})

test('both annex arcades connect to the square and the transverse stair works in both directions',()=>{
  const path=[[1324.38,1104],[1324.38,1078.2],[west+2.35,1078.2],[west+2.35,1084.22],[west+16,1084.22]]
  assert.equal(follow(path,4.6),4.6)
  assert.equal(follow(path.reverse(),4.6),4.6)
  assert.equal(follow([[west-.63,1086],[west-.63,1078.2],[west+4.5,1078.2]],4.6),4.6)
  assert.equal(court.height(west+16,1070,9.2),null)
  assert.equal(court.height(west+7,1085.55,9.2),null)
})

test('both south arcades stay open between the round columns and the recessed wall',()=>{
  const wing=scene.getObjectByName('南门 · 大讲堂弧形配楼')
  wing.updateWorldMatrix(true,true)
  for(const y of [4.6,9.2]){
    assert.equal(follow([[west+23,1083],[west+29,1083]],y),y)
    const sightline=new Raycaster(new Vector3(west+23,y+1.5,1083),new Vector3(1,0,0),0,6)
    assert.equal(sightline.intersectObject(wing).length,0)
  }
})

test('the recessed skylights pierce the annex roof slab',()=>{
  const roof=scene.getObjectByName('大讲堂 · 天窗屋面')
  roof.updateWorldMatrix(true,false)
  const hits=x=>new Raycaster(new Vector3(x,18,1068),new Vector3(0,-1,0)).intersectObject(roof).length
  assert.equal(hits(west+26),0)
  assert(hits(west+18))
})

test('行政楼侧三处、综合楼侧两处天井与独立东梯井保留，连接平台可通行',()=>{
  const slab=scene.getObjectByName('南门 · 二楼架空平台')
  slab.updateMatrixWorld()
  const hits=(x,z)=>new Raycaster(new Vector3(x,10,z),new Vector3(0,-1,0)).intersectObject(slab).length
  for(const [x,z] of [[1278,1030],[1298,1027],[1272,1026],[1270,1041],[1280,1068],[1299,1058],[1271,993]]){
    assert(hits(x,z))
    assert.equal(court.height(x,z,4.6),4.6)
  }
  for(const [x,z] of [[1296,1081],[1280,1046],[1299,1046],[1294,1013],[1283,967],[1343,1094]]){
    assert.equal(hits(x,z),0)
    assert.equal(court.height(x,z,4.6),null)
  }
  assert.equal(follow([...northApproach,[1287,1068],[1311,1064],[1329,1064],[1329,1026]],0),4.6)
  assert.equal(follow([[1106,1079],[1167,1079],[1167,1054]],0),.79)
})

test('lake reaches the coping between the halls and leaves the service lane clear',()=>{
  assert(!outdoor(1239,1033))
  assert.equal(court.height(1240.16,1033,0),null)
  assert(outdoor(1247,1033))
  assert.equal(court.height(1259,1033,0),0)
})

test('west stair connects both third-floor galleries in both directions',()=>{
  const route=[...southWalk,[stairWalk[0],1109],[stairWalk[0],1067],[1241.6,1067],[innerLink.x,1067],[innerLink.x,997],[1241.6,997]]
  assert.equal(follow(route,0),9.2)
  assert.equal(follow(route.reverse(),9.2),.044)
  assert.equal(court.height(1261.1,1067,9.2),9.2)
  assert.equal(court.height(1278,1067,9.2),null)
  for(const [x,z] of [[1250,1084],[1263,982],[1240.4,997],[1242.52,1064.49],[1243.45,1007.96]])
    assert.equal(court.height(x,z,9.2),null)
  assert.equal(court.height(1243,997,0),0)
})

test('三楼天桥对齐两端第十一、十二柱之间的空位，桥头与外廊相接',()=>{
  scene.updateMatrixWorld(true)
  const {x,west,east}=innerLink
  assert.equal(x,(stepCuts[0]+plazaStair.westPier)/2)
  assert(Math.abs(east-west-5.2)<1e-6)
  const down=(x,z)=>new Raycaster(new Vector3(x,10,z),new Vector3(0,-1,0),0,6).intersectObject(scene)[0]?.point.y
  for(const u of [x-2,x,x+2]){
    assert.equal(follow([[u,1009],[u,1057]],9.2),9.2)
    for(const z of [1011.9,1012.1,1016,1027.5,1033,1040,1048,1053.9,1054.1]){
      assert.equal(court.arrowY(u,z,9.2),9.2)
      assert(Math.abs(down(u,z)-9.2)<.02)
    }
  }
  for(const u of [west,east]){
    assert.equal(court.height(u,1033,9.2),null)
    assert(new Raycaster(new Vector3(u-.4,10.18,1033),new Vector3(1,0,0),0,.8).intersectObject(scene).length)
  }
  for(const z of [1012,1054])assert.equal(court.height(1266,z,9.2),null)
  for(const [u,z] of [[1243.5,1053],[1244,1053],[1255,1054.1],[1259.32,1051.85]]){
    assert.equal(court.height(u,z,9.2),null,'旧桥口和临空回栏 '+[u,z])
  }
  // The short return slopes down from the taller facade rail.
  for(const [u,y,z,dx,dz] of [[1243,10.25,1053,1,0],[1249,10.18,1054.5,0,-1],[1249,10.18,1011.5,0,1]]){
    const rail=new Raycaster(new Vector3(u,y,z),new Vector3(dx,0,dz),0,1)
    assert(rail.intersectObject(scene).length,'旧桥口缺栏杆 '+[u,z])
  }
  assert.equal(districtAt(x,1033,9.2),'lakeBridges')
  assert.notEqual(districtAt(x,1033,4.6),'lakeBridges')
  assert.notEqual(districtAt(1249,1033,9.2),'lakeBridges')
})

test('三楼桥墩落在二楼铺地上，桥下步道和原桥位的车道保持畅通',()=>{
  scene.updateMatrixWorld(true)
  for(const z of [1027.5,1040])for(const x of [innerLink.west+.36,innerLink.east-.36]){
    assert.equal(court.height(x,z,4.6),null)
    assert.equal(court.height(x,z,0),0)
    const hit=y=>new Raycaster(new Vector3(x-1,y,z),new Vector3(1,0,0),0,1).intersectObject(scene).length
    assert(hit(6.2))
    assert(!hit(1.6))
  }
  for(const x of [1258,innerLink.x])assert.equal(follow([[x,1011],[x,1048]],4.6),4.6)
  for(const z of [1016,1026,1033,1040,1048])for(const x of [1246,1250,1252]){
    assert.equal(court.height(x,z,9.2),null)
    assert.equal(court.arrowY(x,z,9.2),0)
    const above=new Raycaster(new Vector3(x,2,z),new Vector3(0,1,0),0,8)
    assert.equal(above.intersectObject(scene).length,0,'旧桥面或横梁残留 '+[x,z])
  }
  assert.notEqual(districtAt(1249,1033,0),'lakeBridges')
  for(const x of [1247.2,1251.4]){
    assert.equal(follow([[x,1016],[x,1048]],0,'car'),0)
    assert(!new Raycaster(new Vector3(x,1.6,1016),new Vector3(0,0,1),0,32).intersectObject(scene).length)
  }
})

test('each connecting bridge stays on its own floor with uninterrupted decks and open landings',()=>{
  const group=new Group()
  group.add(scene.clone())
  buildAdministration(group)
  automation(group)
  group.updateMatrixWorld(true)
  assert.deepEqual(lakeStarts.map(p=>p.ground),[4.6,9.2,13.8])
  assert.deepEqual(lakeStarts.map(lakeAccess),[lakeStarts[1],lakeStarts[2],lakeStarts[0]])
  // The fifth column now lines up with the centre of the administration building.
  for(const y of [9.2,13.8]){
    assert.equal(court.height(1207,1013.4,y),null)
    assert.equal(court.height(1208.5,1013.4,y),y)
  }
  for(const {x,z,ground:y} of lakeStarts){
    assert.equal(x,1228.8)
    const route=[[x,z],[x,1053.64],[1241.6,1053.64]]
    if(y>4.6)route.unshift([1241.75,1012.56],[x,1012.56])
    assert.equal(follow(route,y),y)
    assert.equal(follow(route.reverse(),y),y)
    for(const side of [-1,1]){
      assert.equal(court.height(x+side*2.8,1033,y),null)
      assert.equal(court.height(x+side*2.22,1033,y),y===13.8?y:null)
      assert.equal(court.height(x+side*2.22,1035,y),y)
    }
    for(const v of [z,1014.84,1014.87,1024,1033,1042,1049.09,1049.11,1049.97,1050,1051.18,1051.2,1053.64]){
      const down=new Raycaster(new Vector3(x,y+.35,v),new Vector3(0,-1,0),0,.4)
      assert(Math.abs(down.intersectObject(group)[0]?.point.y-y)<.025,'deck at '+[x,y,v])
    }
    for(const dx of [-2,0,2])for(const h of [.4,1,1.6]){
      const path=new Raycaster(new Vector3(x+dx,y+h,z),new Vector3(0,0,1),0,1053.64-z)
      assert.equal(path.intersectObject(group).length,0,'bridge clearance at '+[x+dx,y+h])
    }
  }
})

test('综合楼第九柱在二三楼东端转角挡人，外侧仍有通道',()=>{
  for(const z of [980.52,1013.48])for(const y of [4.6,9.2]){
    assert.equal(court.height(1242.25,z,y),null)
    assert.equal(court.height(1242.95,z,y),y)
  }
})

test('自动化学院二楼门前四处柱位及柱脚可通行，三楼南排及屋顶支撑保留',()=>{
  scene.updateMatrixWorld(true)
  const post=(x,y,z)=>new Raycaster(new Vector3(x-1,y,z),new Vector3(1,0,0),0,2).intersectObject(scene).length
  for(const x of [1248,1255.8]){
    for(const z of [991.66,1007.85]){
      assert.equal(follow([[x-1,z],[x+1,z]],4.6),4.6)
      for(const y of [4.7,5.21,6.2,8.6])assert.equal(post(x,y,z),0)
      assert(post(x,33,z))
    }
    assert.equal(court.height(x,991.66,9.2),9.2)
    assert.equal(court.height(x,1007.85,9.2),null)
    assert(post(x,10.8,1007.85))
  }
  for(const y of [9.2,13.8,18.4,23,27.6]){
    for(const x of [1248,1255.8])assert.equal(post(x,y+1.6,991.66),0,'广场柱穿进房间 '+[x,y])
    assert(post(plazaStair.westPier,y+1.6,992))
  }
  for(const z of [991.52,1002.48])assert.equal(court.height(1243.45,z,9.2),9.2)
})

test('both third-floor slabs meet the facade balconies without intervening rails',()=>{
  const group=new Group()
  group.add(scene.clone())
  buildAdministration(group)
  const college=automation(group)
  group.updateMatrixWorld(true)
  for(const z of [996,997,998])for(let x=1240;x<=1263;x+=.2){
    const h=college.height(x,z,9.2)
    assert.equal(h===undefined?court.height(x,z,9.2):h,9.2,'综合楼三楼东门 '+[x,z])
  }
  for(const z of [994,1000])assert.equal(college.height(1259.32,z,9.2),null)
  for(const z of [1067,997]){
    for(const x of [1241.6,1243,1245,1248,1250,1256,1263]){
      const ray=new Raycaster(new Vector3(x,10,z),new Vector3(0,-1,0))
      const y=ray.intersectObject(group)[0]?.point.y
      assert(Math.abs(y-9.2)<.025,'floor '+[x,y,z])
    }
    const ray=new Raycaster(new Vector3(1263,z===1067?10.098:10.124,z),new Vector3(-1,0,0),0,21.4)
    assert.equal(ray.intersectObject(group).length,0)
  }
})

test('courtyard parking stays below the continuous raised walk',()=>{
  assert.equal(court.height(1274.96,1009.4,0),null,'停车位')
  assert.equal(court.height(1274.96,1011.94,0),0,'车头与第十三柱之间应能走人')
  assert.equal(court.height(1274.96,1013,0),null,'第十三柱')
  assert.equal(court.height(1270.4,1033.5,0),null)
  assert.equal(court.height(1270.4,1011,0),null)
  assert.equal(court.height(1270.4,1011,4.6),4.6)
  for(const x of [1275,1278]){
    assert.equal(court.height(x,1033.5,4.6),4.6)
    assert.equal(court.height(x,1030.5,0),0)
  }
  assert.equal(court.height(1286,1033.5,4.6),null)
  assert.equal(court.height(1299,1033.5,4.6),null)
  assert.equal(court.height(1299,1030.5,0),0)
})

test('both second-floor balconies open across the entire plaza joint while the corners stay guarded',()=>{
  const route=[[1243.95,997],[1258,997],[1258,1070],[1242.8,1070]]
  assert.equal(follow(route,4.6),4.6)
  assert.equal(follow(route.reverse(),4.6),4.6)
  for(const z of [980.5,984,997,1007,1013.8,1050.5,1058,1070,1077,1079.35]){
    const path=[[1247,z],[1243.9,z]]
    assert.equal(follow(path,4.6),4.6)
    assert.equal(follow(path.reverse(),4.6),4.6)
  }
  for(const [x,z] of [[1245,979],[1245,1014.7],[1244.8,1049.33],[1245,1080.1],[1245,1090.7],
    [1243.45,991.52],[1242.52,1059.1],[1241.8,997],[1241.5,1070],[1243.72,1065.527]])
    assert.equal(court.height(x,z,4.6),null,'edge, column or wall at '+[x,z])
  assert.equal(court.height(1245.45,997,0),0)
  assert.equal(court.height(1244,1070,0),0)
})

test('the second-floor floor plates and outer handrails span the two former seams',()=>{
  const group=new Group()
  group.add(scene.clone())
  buildAdministration(group)
  automation(group)
  group.updateMatrixWorld(true)
  for(const z of [1013.55,1050.5,997,1070]){
    for(const x of [1244.2,1244.77,1244.93,1245.12,1245.62,1246.15]){
      const down=new Raycaster(new Vector3(x,4.95,z),new Vector3(0,-1,0),0,.6)
      assert(Math.abs(down.intersectObject(group)[0]?.point.y-4.6)<.025,'deck at '+[x,z])
    }
    for(const y of [4.99,5.35,5.79]){
      const across=new Raycaster(new Vector3(1247,y,z),new Vector3(-1,0,0),0,3.15)
      assert.equal(across.intersectObject(group).length,0,'obstruction at '+[y,z])
    }
  }
  for(const [x,y,z,dir] of [[1245.13,5.6665,980,-1],[1245.13,5.6855,1013.6,1],
    [1245.365,5.6665,1050.6,-1],[1245.365,5.6665,1078.9,1]]){
    const rail=new Raycaster(new Vector3(x,y,z),new Vector3(0,0,dir),0,2)
    assert(rail.intersectObject(group).length>0,'continuous guard at '+[x,z])
  }
})

test('综合楼后方停车场上空无遮挡，主跨天窗两端保留格栅',()=>{
  scene.updateMatrixWorld(true)
  const roofAt=(x,z)=>new Raycaster(new Vector3(x,z<979?33:pergolaY+2,z),new Vector3(0,-1,0),0,4).intersectObject(scene).length>0
  for(const x of [1281,1295,1310]){
    for(const z of [991,997,1003])assert(!roofAt(x,z),[x,z].join(','))
    for(const z of [990.5,1003.5])assert(roofAt(x,z),[x,z].join(','))
  }
  for(const x of [1247,1255.8,1265,1281,1297,1301.5,1305]){
    for(const z of [954,956,965,966,973,976])assert(!roofAt(x,z),[x,z].join(','))
  }
})

test('综合楼与行政楼之间没有跨院格栅或通高柱',()=>{
  scene.updateMatrixWorld(true)
  for(const x of [1266.5,1273.1,1279.7])for(const z of [1016,1026,1030,1036,1048]){
    const ray=new Raycaster(new Vector3(x,39,z),new Vector3(0,-1,0),0,24)
    assert.equal(ray.intersectObject(scene).length,0,[x,z].join(','))
  }
})

test('综合楼北庭仅西北角从地面上二层，停车场上方留空',()=>{
  const slab=scene.getObjectByName('南门 · 二楼架空平台')
  slab.updateMatrixWorld()
  const covered=(x,z)=>new Raycaster(new Vector3(x,6,z),new Vector3(0,-1,0),0,3).intersectObject(slab).length>0
  for(const [x,z] of [[1258,956],[1262,951],[1263,947],[1278,988],[1292,997],[1271,993]]){
    assert(covered(x,z))
    assert.equal(court.height(x,z,4.6),4.6)
    assert.equal(court.arrowY(x,z,4.6),4.6)
  }
  for(const [x,z] of [[1286,968],[1277,974],[1282,974],[1294,970],[1275,958],[1271,1019],[1278,984],[1278,981],[1292,978],[1288,993]]){
    assert(!covered(x,z))
    assert.equal(court.height(x,z,4.6),null)
    assert.equal(court.arrowY(x,z,4.6),0)
  }
  assert.equal(court.height(1286,966,0),0)
  assert.equal(court.height(1258,947.5,2.3),2.3)
  assert.equal(court.height(1258,947.5,0),null)
})

test('综合楼折返梯与行政楼同跨，半层可折返，原梯位保留二层直道',()=>{
  const {x,half}=plazaStair
  const start=x+half/2,end=x-half/2
  const path=[[start,985],[start,975.3],[end,975.3],[end,984.9],[1262,984.9],[1262,989.7],[1258,989.7]]
  assert.equal(follow(path,4.6),9.2)
  assert.equal(follow(path.toReversed(),9.2),4.6)
  assert.equal(court.height(x,980,6.9),null)
  assert.equal(court.height(end,981.5,4.6),null)
  assert.equal(court.height(start,981.5,9.2),null)
  scene.updateMatrixWorld(true)
  const down=(u,z,y)=>new Raycaster(new Vector3(u,y+.28,z),new Vector3(0,-1,0),0,.5).intersectObject(scene)[0]
  for(const [u,z,y] of [[x,975.3,6.9],[start,979,5.75],[end,979,8.05],[end,984,9.2]]){
    assert(Math.abs(court.height(u,z,y)-y)<.001)
    assert(Math.abs(court.arrowY(u,z,y)-y)<.001)
    assert(Math.abs(down(u,z,y)?.point.y-y)<.1)
  }
  const slab=scene.getObjectByName('南门 · 二楼架空平台')
  for(const u of [x-half+.23,x+half-.23]){
    assert(down(u,975.3,6.9))
    for(const z of [974.1,975.3,976.6]){
      const ray=new Raycaster(new Vector3(u,5,z),new Vector3(0,-1,0),0,1)
      assert.equal(ray.intersectObject(slab).length,0,'半层平台下应当挑空')
    }
  }
  for(const [u,y] of [[start,4.6],[end,9.2]]){
    const ray=new Raycaster(new Vector3(u,y+.98,983),new Vector3(0,0,-1),0,1.7)
    assert.equal(ray.intersectObject(scene).length,0,'梯口残留护栏')
  }
  const guardAt=y=>new Raycaster(new Vector3(x,y+.98,973.5),new Vector3(0,0,1),0,1).intersectObject(scene)
  assert(guardAt(6.9).length>0)
  assert.equal(guardAt(9.2).length,0)
  for(const u of [1258.25,1261.25,1263.55]){
    assert.equal(follow([[u,969],[u,990],[u,969]],4.6),4.6)
    for(const z of [975,976,979,981])assert(Math.abs(down(u,z,4.6)?.point.y-4.6)<.02)
    for(const y of [5.58,6.22,6.9]){
      const ray=new Raycaster(new Vector3(u,y,969),new Vector3(0,0,1),0,21)
      assert.equal(ray.intersectObject(scene).length,0,'旧梯位仍有障碍 '+[u,y])
    }
  }
})
