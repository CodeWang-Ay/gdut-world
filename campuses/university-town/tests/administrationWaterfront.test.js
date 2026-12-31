import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildAdministration} from '../src/administration.js'
import {administrationStart,buildAdministrationInterior} from '../src/administrationInterior.js'
import {rearPiers} from '../src/administrationPlan.js'
import {buildSouthCourt} from '../src/southCourt.js'
import {stepHeight} from '../src/southSteps.js'
import {onTerrace} from '../src/lakeCourts.js'
import {outdoor} from '../src/campus.js'

const scene=new Group()
const wing=buildAdministration(scene)
const hall=buildAdministrationInterior(scene)
hall.prepare({x:1237.52,z:1079,ground:.79})
const court=buildSouthCourt(scene,{height:stepHeight,blocked:()=>false})
scene.updateMatrixWorld(true)
function cast(object,origin,dir,range){
  return new Raycaster(new Vector3(...origin),new Vector3(...dir).normalize(),0,range).intersectObject(object)
}

function walk(path,ground=.79){
  const heights=[ground]
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v]=path[i],length=Math.hypot(u-a,v-b)
    assert.equal(cast(scene,[a,ground+1.15,b],[u-a,0,v-b],length).length,0,'obstruction at '+path[i])
    const n=Math.ceil(length/.1)
    for(let j=0;j<=n;j++){
      const x=a+(u-a)*j/n,z=b+(v-b)*j/n
      let y=hall.height(x,z,ground,.235)
      if(y===undefined){
        assert.ok(outdoor(x,z,.235,null,ground),'cannot walk at '+[x,z])
        y=court.height(x,z,ground,.235)
      }
      assert.ok(y!=null&&Math.abs(y-ground)<.24,'blocked or too steep at '+[x,z])
      if(y!==ground)heights.push(y)
      ground=y
    }
  }
  return heights
}

test('花桥经临湖窗廊和第五格通向中庭，西门和第八格入口均能原路返回',()=>{
  const path=[[1164,1079],[1175,1079],[1176,1089],[1211.36,1089],[1211.36,1077.83],
    [1211.36,1089],[1237.52,1089],[1237.52,1078.57],[1184.9,1078.57],[1184.9,1080.05],[1175,1080.05]]
  for(const route of [path,path.toReversed()])assert.deepEqual(walk(route),[.79])
  for(const [x,z] of [[1168,1084],[1175,1086],[1180,1088],[1185,1083],[1211.36,1078],[1219,1088],[1228,1089],[1234.5,1089]]){
    const floor=cast(scene,[x,1.4,z],[0,-1,0],1)[0]
    assert.ok(Math.abs(floor?.point.y-.79)<.01,'missing deck at '+[x,z])
  }
})

test('从花桥绕到后立面，沿圆弧平台在北排柱两侧往返，桥下没有横栏',()=>{
  const p=administrationStart('admin-north-walk')
  assert.deepEqual(walk([[p.x,p.z],[1175,1050.6]]),[p.ground])
  const loop=[[1163,1079],[1167,1079],[1167,1054],[1169,1051.4],[1175,1050.6],[1241,1050.6],
    [1241,1053.8],[1167,1053.8]]
  for(const route of [loop,loop.toReversed()])assert.deepEqual(walk(route),[.79])
  for(const x of [1178.6,1209.4,1228.8,1239.7]){
    const hits=cast(scene,[x,1.81,1053.8],[0,0,-1],7)
    assert.ok(Math.abs(hits[0]?.point.z-1049)<.05,'北栏错位 '+x)
    assert.equal(onTerrace(x,1049.15,.235),false)
    assert.equal(court.height(x,1048.7,.79),null)
  }
  for(const dx of rearPiers){
    const x=1207+dx
    assert.equal(onTerrace(x,1052.28),false)
    assert.equal(court.height(x,1052.28,.79),null)
    for(const z of [1051.3,1053.3]){
      assert.ok(onTerrace(x,z,.235),'柱边不通 '+[x,z])
      const floor=cast(scene,[x,1.4,z],[0,-1,0],1)[0]
      assert.ok(Math.abs(floor?.point.y-.79)<.01,'柱下无铺面 '+[x,z])
    }
  }
})

test('圆弧平台与沿水栏杆同向收口，避让天桥支承和两条车道',()=>{
  for(const [x,z] of [[1162,1051],[1165,1050],[1242,1049.1],[1243,1053],[1228.8,1042]]){
    assert.equal(onTerrace(x,z),false)
    assert.equal(cast(scene,[x,1.3,z],[0,-1,0],.65).length,0,'平台外溢 '+[x,z])
  }
  for(const [x,z] of [[1163,1055],[1166,1052],[1175,1050],[1241,1050]]){
    const floor=cast(scene,[x,1.3,z],[0,-1,0],.65)[0]
    assert.ok(onTerrace(x,z,.235)&&Math.abs(floor?.point.y-.79)<.01,'缺少弧面 '+[x,z])
  }
  for(const x of [1248.35,1252.85]){
    assert.equal(court.height(x,1051,0),0)
    assert.equal(cast(scene,[x,1.4,1046],[0,0,1],10).length,0,'车道受阻 '+x)
  }
})

test('车道西侧沿五级台阶走进第八格楼门，转入首层电梯厅后可原路下到人行道',()=>{
  const path=[[1243.25,1086],[1243.25,1102],[1237.52,1102],[1237.52,1078.57],
    [1224.4,1078.57],[1224.4,1070],[1226.35,1070]]
  const heights=walk(path,0)
  assert.deepEqual(heights.map(y=>Math.round(y*1000)),[0,158,316,474,632,790])
  assert.deepEqual(walk(path.toReversed()),heights.toReversed())
  for(const [i,z] of [1102,1100.96,1100.56,1100.16,1099.76,1099.36].entries()){
    const floor=cast(scene,[1237.52,1.4,z],[0,-1,0],1.5)[0]
    assert.ok(Math.abs(floor?.point.y-heights[i])<.03,'tread mismatch at '+z)
    assert.equal(court.arrowY(1237.52,z,heights[i]),heights[i])
  }
  assert.equal(court.height(1241,1091,0),null)
  assert.equal(court.height(1243,1091,.79),null)
  assert.equal(court.height(1242.14,1095.38,0),null)
  assert.deepEqual(walk([[1229.77,1109.57],[1234.65,1109.57],[1237.52,1105],[1237.52,1102]],0),[0])
})

test('窗廊的护栏、外柱、门框和天井边界阻止玩家踏入水面或墙内',()=>{
  for(const [x,z] of [[1172.12,1087.72],[1171.48,1081.81],[1171.48,1075.91],[1171.48,1064.09],[1171.48,1058.19],[1175.9,1070],[1185,1081.53],[1202,1084],[1211.36,1077],
    [1213,1090],[1224.44,1087.72],[1233.16,1087.72],[1228,1086.1],[1241.88,1087.72],[1242.75,1088],
    [1234.86,1094.49],[1242.02,1092.06],[1234.98,1081.31],[1240.06,1081.31]]){
    assert.equal(onTerrace(x,z,.235),false,'open at '+[x,z])
    assert.equal(court.height(x,z,.79),null)
  }
  for(const [x,z,dx,dz] of [[1213,1088,0,1],[1234.5,1092,-1,0],[1228,1087,0,-1],[1168,1086,0,1]]){
    assert.ok(cast(scene,[x,1.81,z],[dx,0,dz],2.2).length,'missing guard at '+[x,z])
  }
  assert.ok(cast(scene,[1234.86,2,1096],[0,0,-1],1.6).length,'missing tree')
})

test('车道西沿的 38 厘米防撞墩沿弯道排布，方形树池和两侧花盆均避开踏步',()=>{
  const down=(x,z)=>cast(scene,[x,1.8,z],[0,-1,0],1.6)[0]?.point.y
  for(const [x,z] of [[1242.05,1085.32],[1242.02,1092.06],[1240.98,1096.64],[1238.81,1098.84]]){
    assert.ok(Math.abs(down(x,z)-1.17)<.01,'bumper height at '+[x,z])
    assert.equal(onTerrace(x,z),false)
  }
  for(const [dx,dz,size] of [[1,0,.34],[0,1,.66]]){
    const ends=[-1,1].map(s=>cast(scene,[1242.02+s*dx*.62,.99,1092.06+s*dz*.62],[-s*dx,0,-s*dz],.62)[0].point)
    assert.ok(Math.abs(ends[0].distanceTo(ends[1])-size)<.02)
  }
  assert.equal(onTerrace(1235.86,1095.49),false)
  assert.equal(onTerrace(1236.03,1095.49),true)
  for(const x of [1234.6,1238.64]){
    assert.ok(down(x,1100.16)>.8)
    assert.equal(court.height(x,1100.96,0),null)
  }
  for(const x of [1234.8,1238.44])assert.ok(Math.abs(down(x,1100.16)-1.33)<.02)
  for(const x of [1235.09,1238.15]){
    assert.deepEqual(walk([[x,1102],[x,1098]],0).map(y=>Math.round(y*1000)),[0,158,316,474,632,790])
  }
})

test('架空平台保留水下支承，临湖格窗之间留出通透的天井过道',()=>{
  for(const x of [1193.92,1202.64,1220.08,1228.8]){
    const panes=cast(wing,[x,2.3,1088],[0,0,-1],3).filter(h=>h.object.name.includes('湖景窗格'))
    assert.equal(panes.length,1)
    assert.ok(Math.abs(panes[0].point.z-1085.94)<.02)
  }
  assert.equal(cast(wing,[1211.36,1.6,1094],[0,0,-1],16.5).length,0)
  assert.ok(cast(wing,[1211.36,1.6,1078],[0,0,-1],1).length,'missing light well guard')
  assert.ok(cast(wing,[1182.22,.22,1090],[0,0,-1],3).length)
  assert.equal(cast(wing,[1184,.22,1090],[0,0,-1],3).length,0)
})
