import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildCampusHalls} from '../src/campusHalls.js'
import {buildSouthCourt} from '../src/southCourt.js'
import {stepHeight} from '../src/southSteps.js'
import {apronHeight} from '../src/lakeCourts.js'
import {fountainSite} from '../src/lakeFountain.js'
import {outdoor} from '../src/campus.js'

const scene=new Group(),halls=buildCampusHalls(scene)
buildSouthCourt(scene,{height:stepHeight,blocked:()=>false})
scene.updateMatrixWorld(true)
function hit(origin,direction,range){
  return new Raycaster(new Vector3(...origin),new Vector3(...direction),0,range).intersectObject(scene)[0]?.point
}

test('综合楼南面弧台与西南窗廊连成一块架空楼板，桩间保持通水',()=>{
  const water=fountainSite.y
  for(const [x,z] of [[1175,1010],[1175,1015],[1175,1018],[1190,1017],[1220,1019]]){
    const floor=hit([x,2.1,z],[0,-1,0],.6)
    const underside=hit([x,water,z],[0,1,0],2)
    assert.ok(underside?.y-water>1.2,'净空不足 '+[x,z])
    assert.ok(Math.abs(floor?.y-underside.y-.39)<.01)
    assert.ok(Math.abs(apronHeight(x,z,.235)-floor.y)<.01)
  }
  // Two piles support the curved lip. A clear span separates them.
  for(const x of [1177,1182]){
    assert.ok(hit([x,.7,1022],[0,0,-1],3))
    assert.ok(hit([x,water+.02,1022],[0,0,-1],3))
  }
  assert.equal(hit([1179,.7,1022],[0,0,-1],10),undefined)
})

test('从一楼台阶往返临湖平台，踏面、通行高度和护栏相符',()=>{
  const r=.235
  for(const direction of [1,-1]){
    let prev=direction===1?0:1.8
    const levels=new Set()
    for(let i=0;i<=80;i++){
      const x=1210.55,z=direction===1?1011+i*.075:1017-i*.075
      assert.ok(outdoor(x,z,r,null,prev)&&!halls.blocked(x,z,r,prev))
      const y=apronHeight(x,z,r)??0
      assert.ok(Math.abs(prev-y)<.2,'高差过大 '+z)
      assert.equal(halls.onLevel({x,z,ground:y}),y)
      levels.add(Math.round(y*100))
      prev=y
    }
    assert.deepEqual([...levels].sort((a,b)=>a-b),[0,18,36,54,72,90,108,126,144,162,180])
  }
  for(let i=0;i<10;i++){
    const z=1015+(i-8.5)*.34
    const tread=hit([1210.55,2.3,z],[0,-1,0],2.3)
    assert.ok(Math.abs(tread?.y-apronHeight(1210.55,z))<.01)
  }
  assert.ok(!halls.blocked(1178.52,1013.48,r,1.8))
  for(const [x,z] of [[1208.5,1013],[1212.6,1013],[1226,1014.9],[1172.12,1014],[1180.84,1013.48],[1175,1007.8]])
    assert.ok(halls.blocked(x,z,r,1.8),'护栏或柱子可穿过 '+[x,z])
  assert.equal(apronHeight(1190,1023,r),null)
})

test('综合楼沿湖楼梯有十级，踏面、落脚高度和南侧平台双向衔接',()=>{
  const foot=1007.8-9*.34
  for(const r of [.235,.4])for(const x of [1169.3,1169.9,1170.5])for(const dir of [1,-1]){
    let prev=dir>0?0:1.8
    const heights=new Set()
    for(let i=0;i<=96;i++){
      const z=dir>0?1004+i*.05:1008.8-i*.05
      const y=apronHeight(x,z,r)??0
      assert.ok(outdoor(x,z,r,null,prev)&&!halls.blocked(x,z,r,prev),'blocked at '+[x,z,r])
      assert.ok(Math.abs(prev-y)<.181,'jump at '+[x,z])
      assert.equal(halls.onLevel({x,z,ground:y}),y)
      heights.add(Math.round(y*100))
      prev=y
    }
    assert.equal(heights.size,11)
    assert.equal(prev,dir>0?1.8:0)
  }
  for(let i=0;i<10;i++){
    const z=foot+(i+.5)*.34,y=(i+1)*.18
    const surface=hit([1169.9,2.2,z],[0,-1,0],2.3)
    assert.ok(Math.abs(surface?.y-y)<.01,'tread '+(i+1))
    assert.ok(Math.abs(apronHeight(1169.9,z)-surface.y)<.01)
    assert.ok(!hit([1169.9,y+.04,z],[0,1,0],1.85),'clearance '+(i+1))
  }
  for(const h of [.34,.56,.79,1.02,1.62])
    assert.ok(!hit([1169.9,1.8+h,1007.3],[0,0,1],1),'old cross rail '+h)
})

test('沿湖楼梯两侧护栏连续，外侧四道横杆接入弧台',()=>{
  for(const dir of [-1,1]){
    const x=1169.9+dir*1.2
    for(const t of [0,.17,.49,.83,1]){
      const z=1004.4+3.4*t
      assert.ok(halls.blocked(x,z,.235,t*1.8))
      for(const [a,b] of [[.39,.33],[.67,.56],[.95,.79],[1.18,1.02]]){
        const y=a+(1.8+b-a)*t
        const rail=hit([1169.9,y,z],[dir,0,0],1.4)
        assert.ok(Math.abs(rail?.x-x)<.05,'rail '+[x,y,z])
      }
    }
  }
  for(const h of [.33,.56,.79,1.02]){
    const turn=hit([1168.52,1.8+h,1007.4],[0,0,1],.6)
    assert.ok(Math.abs(turn?.z-1007.8)<.04)
  }
})
