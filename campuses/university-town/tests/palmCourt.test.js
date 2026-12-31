import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildSouthCourt} from '../src/southCourt.js'
import {annexWest} from '../src/academicPlan.js'
import {engineeringHeight,galleryY} from '../src/engineeringBridge.js'
import {courtBridgeEnd} from '../src/hallGalleries.js'
import {stepHeight} from '../src/southSteps.js'
import {plazaAxis,plazaBay,stairEastPier} from '../src/southPlazaGrid.js'
import {courtLaneX,passageHalf} from '../src/teachingRoads.js'

const scene=new Group()
const court=buildSouthCourt(scene,{height:stepHeight,blocked:()=>false})
const deck=scene.getObjectByName('南门 · 二楼架空平台')
deck.updateWorldMatrix(true,false)
const paved=(x,z)=>new Raycaster(new Vector3(x,6,z),new Vector3(0,-1,0),0,3).intersectObject(deck).length>0

function clear(x,z,u,v,y,r){
  const n=Math.ceil(Math.hypot(u-x,v-z)/.2)
  for(let i=0;i<=n;i++){
    const a=x+(u-x)*i/n,b=z+(v-z)*i/n
    assert.equal(court.height(a,b,y,r),y,'blocked at '+[a,b,y])
  }
}

test('行政楼侧小井横向展开，大井环抱梯柱，旗杆井向南收窄，井间步道贯通',()=>{
  for(const [x,z] of [[1268,1045],[1274,1045],[1281,1045],[1282,1034],[1317,1034],
    [1318.67,1051],[1312,1057],[1287,1079],[1309,1079],[1298,1090]]){
    assert(!paved(x,z),'covered opening at '+[x,z])
    assert.equal(court.height(x,z,4.6),null)
  }
  for(const [x,z] of [[1274,1042],[1274,1048.4],[1281,1049],[1291,1088],[1306,1088]]){
    assert(paved(x,z))
    assert.equal(court.height(x,z,4.6),4.6)
  }
  clear(1278,1026,1278,1039,4.6,.55)
  clear(1278,1039,1281,1041,4.6,.55)
  clear(1281,1041,1284,1043.5,4.6,.55)
  clear(1284,1043.5,1284,1068,4.6,.55)
  clear(1282,1068,1282,1082,4.6,.55)
  clear(1322,1025,1322,1050,4.6,.55)
  clear(1282,1066,1311,1066,4.6,.7)
  clear(1305.5,1025,1311,1025,4.6,.235)
})

test('五处主天井和报告厅小井从内部都能看到四周的楼板切面',()=>{
  for(const [x,z] of [[1280,976],[1281,1011],[1298,1046],[1280.5,1045],[1293,1077],[1343,1093]]){
    const from=new Vector3(x,4.1,z)
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const dir=new Vector3(dx,0,dz)
      const hit=new Raycaster(from,dir,0,44).intersectObject(deck)[0]
      assert(hit&&hit.face.normal.dot(dir)<0,'missing inner face at '+[x,z,dx,dz])
      assert(paved(hit.point.x+dx*.2,hit.point.z+dz*.2))
    }
  }
})

test('北庭停车场向工一柱廊展开，东侧保留连续的二楼通道',()=>{
  for(const z of [959,970,980]){
    for(const x of [1308,1313,1317]){
      assert(!paved(x,z))
      assert.equal(court.height(x,z,4.6),null)
    }
    assert(paved(1322,z))
  }
  clear(1322,954,1322,984,4.6,.45)
  const pierX=plazaAxis+plazaBay*1.25
  assert(!paved(pierX,981))
  clear(pierX,979,pierX,983,0,.45)
  scene.updateMatrixWorld(true)
  for(const y of [2,6,15,28]){
    const ray=new Raycaster(new Vector3(pierX,y,983),new Vector3(0,0,-1),0,4)
    assert.equal(ray.intersectObject(scene).length,0,'unexpected pier at '+y)
  }
})

test('工一外移的梯角圆柱落在二楼实板上，井沿不切入柱脚',()=>{
  const x=1320.5,z=978.845
  assert.equal(court.height(x,z,4.6),null)
  assert.equal(court.height(x,z,0),0)
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12
    assert(paved(x+.8*Math.cos(a),z+.8*Math.sin(a)))
  }
  // The curve changes only beside the footing. Keep the opening and
  // the route between the new column and the stair clear.
  assert(!paved(x-1.3,z))
  clear(1322,976,1322,986,4.6,.75)
})

test('北庭西南角的格栅立柱落在实心楼板上',()=>{
  const x=1266.5,z=986,r=.67
  assert.equal(court.height(x,z,4.6),null)
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8
    assert(paved(x+r*Math.cos(a),z+r*Math.sin(a)))
  }
  assert(!paved(1266.5,979))
})

test('北庭二楼原有两处圆形树池的位置铺装连续，可自由通行',()=>{
  scene.updateMatrixWorld(true)
  for(const [x,z] of [[1283,1003.8],[1270,1005]]){
    clear(x-1.5,z,x+1.5,z,4.6,.235)
    clear(x,z-1.5,x,z+1.5,4.6,.235)
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8
      assert(paved(x+1.61*Math.cos(a),z+1.61*Math.sin(a)))
    }
    const ray=new Raycaster(new Vector3(x,4.62,z),new Vector3(0,1,0),0,7)
    const hits=ray.intersectObject(scene)
    if(x===1270)assert.ok(Math.abs(hits[0].point.y-8.37)<.01,'树池上方仅保留三楼楼板')
    else assert.equal(hits.length,0)
  }
})

function palmCounts(name,divider){
  const trees=scene.getObjectByName(name)
  const counts=[0,0]
  for(const mesh of trees.children){
    if(!mesh.isInstancedMesh)continue
    const m=mesh.instanceMatrix.array
    for(let i=0;i<m.length;i+=16){
      const h=m[i+5],x=m[i+12],z=m[i+14]
      if(h<6)continue
      assert(Math.abs(m[i+13]-h/2)<.01)
      assert(x+1<courtLaneX-passageHalf)
      assert.equal(court.height(x,z,0),null)
      for(const dx of [-.97,.97])for(const dz of [-.97,.97])assert(!paved(x+dx,z+dz))
      counts[z<divider?0:1]++
    }
  }
  return counts
}

test('南北两处停车庭的棕榈树池都落在天井里，树干穿过开口',()=>{
  assert.deepEqual(palmCounts('综合楼 · 北庭停车场棕榈',997),[12,4])
  assert.deepEqual(palmCounts('南门 · 停车庭棕榈',1072),[5,3])
})

test('报告厅小天井单独开孔，圆柱从一楼穿过井口，护栏留在洞沿',()=>{
  scene.updateMatrixWorld(true)
  const x=annexWest+5.48,z=1091
  const cast=(u,y,v,dir,range)=>new Raycaster(new Vector3(u,y,v),dir,0,range).intersectObject(scene)[0]
  for(const y of [1.6,4.6,8,24]){
    const hit=cast(x,y,z+3,new Vector3(0,0,-1),3)
    assert(Math.abs(hit?.point.z-z-.54)<.02,'missing shaft at '+y)
  }
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8
    assert(!paved(x+.82*Math.cos(a),z+.82*Math.sin(a)))
  }
  assert.equal(court.height(x,z,0),null)
  assert.equal(court.height(x,1094,4.6),null)
  assert.equal(cast(x,6,1094,new Vector3(0,-1,0),7)?.object.name,'南门 · 东梯天井内壁')
  for(const dir of [-1,1]){
    const hit=cast(x-1.43,5.62,1094,new Vector3(0,0,dir),4.5)
    assert(hit)
    assert(!paved(x-1.43,hit.point.z-dir*.25))
    assert(paved(x-1.43,hit.point.z+dir*.25))
  }
  clear(annexWest-.55,1099,annexWest+14,1099,4.6,.55)
})

test('南庭停车位阻挡行人，三条横向车道、纵向步道和求是路保持畅通',()=>{
  for(const [x,z] of [[1291.72,1046.5],[1297.16,1061.4],[1280.42,1064.9],[1301.58,1086.3]])
    assert.equal(court.height(x,z,0),null)
  // Turn around the north end of the relocated stair before joining 求是路.
  clear(1276.5,1054,1317,1054,0,.96)
  clear(1317,1054,1317,1047,0,.96)
  clear(1317,1047,courtLaneX,1047,0,.96)
  clear(1276.5,1081.7,courtLaneX,1081.7,0,.96)
  // The middle aisle passes south of column 13, then rejoins the centre line.
  assert.equal(court.height(stairEastPier,1070,0),null)
  clear(1274,1072,1278.6,1072,0,.96)
  clear(1278.6,1072,1281,1070,0,.96)
  clear(1281,1070,1319,1070,0,.96)
  clear(1319,1070,1319,1072,0,.96)
  clear(1319,1072,courtLaneX,1072,0,.96)
  clear(1283,1051,1283,1088,0,.75)
  clear(1286,1056,1295,1056,0,.96)
  for(const x of [courtLaneX-2.5,courtLaneX+2.5])clear(x,1040,x,1090,0,.96)
})

function follow(points,ground){
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[u,v]=points[i]
    const n=Math.ceil(Math.hypot(u-a,v-b)/.13)
    for(let j=0;j<=n;j++){
      const x=a+(u-a)*j/n,z=b+(v-b)*j/n
      const hall=engineeringHeight(x,z,ground)
      const y=hall===undefined?court.height(x,z,ground):hall
      assert(Number.isFinite(y)&&Math.abs(y-ground)<.17,'blocked at '+[x,z,ground])
      ground=y
    }
  }
  return ground
}

test('东梯向东上行、半层转西，每层均可往返，梯口与玻璃井分开',()=>{
  const path=[[1319.75,1053.1],[1326.15,1053.1],[1326.15,1055.5],[1319.75,1055.5],[1319.75,1053.1]]
  scene.updateMatrixWorld(true)
  for(const base of [0,4.6,9.2]){
    const h=follow(path,base)
    assert(Math.abs(h-base-4.6)<1e-7)
    assert.equal(follow(path.toReversed(),h),base)
    assert.equal(court.height(1323,1054.3,base+2.3),null)
    assert.equal(court.height(1321.93,1058,base),null)
    for(const [x,z,y] of [[1322.87,1053.1,1.15],[1326.15,1054.3,2.3],[1322.87,1055.5,3.45]]){
      const hit=new Raycaster(new Vector3(x,base+y+.4,z),new Vector3(0,-1,0),0,.65).intersectObject(scene)[0]
      assert(Math.abs(hit?.point.y-base-y)<.1,'missing tread at '+[x,z,base])
    }
  }
  for(const z of [1053.1,1055.5])assert(!paved(1324,z))
  assert(paved(1319.75,1053.1))
  assert.equal(court.height(1320.5,1055.5,0),null)
  assert.equal(court.height(1320.5,1053.1,13.8),null)
  assert.equal(court.height(1324.38,1061,13.8),null)
  assert.equal(court.height(1324.38,1060,9.2),9.2)
})

test('工一三楼直桥与东梯平台相接，车道和天井下方保持通行',()=>{
  const axis=1331.775
  const {west,east}=courtBridgeEnd
  assert(Math.abs(east-west-8.9)<1e-6)
  assert(Math.abs((west+east)/2-axis)<1e-6)
  const path=[[axis,1011],[axis,1057.38],[1324.54,1057.38],[1324.54,1078.2],[annexWest+2.35,1078.2]]
  assert.equal(follow(path,galleryY),9.2)
  assert.equal(follow(path.toReversed(),9.2),galleryY)
  for(const x of [west+.45,east-.45]){
    const edge=[[x,1011],[x,1058]]
    assert.equal(follow(edge,galleryY),9.2)
    assert.equal(follow(edge.toReversed(),9.2),galleryY)
  }
  assert.equal(court.height(1324.38,1078,4.6),4.6)
  clear(courtLaneX,1016,courtLaneX,1090,0,.96)
  scene.updateMatrixWorld(true)
  for(const z of [1016,1028,1035,1043,1048,1055]){
    const y=galleryY+(9.2-galleryY)*Math.min(1,Math.max(0,(z-1017)/30))
    for(const x of [west+.45,axis,east-.45]){
      const ray=new Raycaster(new Vector3(x,y+.42,z),new Vector3(0,-1,0),0,.65)
      assert(Math.abs(ray.intersectObject(scene)[0]?.point.y-y)<.02,'bridge surface at '+[x,z])
      assert(Math.abs(court.arrowY(x,z,y)-y)<1e-7)
    }
    for(const x of [west,east,1337.4])assert.equal(court.height(x,z,y),null)
    for(const dir of [-1,1]){
      const rail=new Raycaster(new Vector3(axis,y+.98,z),new Vector3(dir,0,0),0,5)
      assert(Math.abs(rail.intersectObject(scene)[0]?.distance-4.45)<.08)
    }
  }
})
