import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {collegeDestination} from '../src/collegeDestinations.js'
import {collegeEntrances} from '../src/collegeEntrances.js'
import {computerViews} from '../src/computerPlan.js'
import {junctions,routeTo} from '../src/campusPlan.js'
import {continuation} from '../src/campusLinks.js'
import {outdoor} from '../src/campus.js'
import {buildCampusHalls} from '../src/campusHalls.js'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {engineeringHeight,plazaLink} from '../src/engineeringBridge.js'
import {hallAxis,westPortals} from '../src/hallGalleries.js'
import {labHeight} from '../src/labBridge.js'
import {spineHeight} from '../src/academicSpine.js'
import {buildSouthCourt} from '../src/southCourt.js'
import {stepHeight} from '../src/southSteps.js'

const scene=new Group(),quad=buildEngineeringQuad(scene),halls=buildCampusHalls(scene)
const court=buildSouthCourt(scene,{height:stepHeight,blocked:()=>false})

function walk(path,ground=0){
  for(let i=1;i<path.length;i++){
    const [a,b,base]=path[i-1],[u,v,top]=path[i]
    const steps=Math.ceil(Math.hypot(u-a,v-b)/.1)
    assert(steps>0)
    for(let j=0;j<=steps;j++){
      const x=a+(u-a)*j/steps,z=b+(v-b)*j/steps,r=.235
      let y=halls.complexHeight(x,z,ground,r)
      if(y===undefined)y=engineeringHeight(x,z,ground,r,quad.computerLift)
      if(y===undefined)y=quad.labInteriors.height(x,z,ground,r)
      if(y===undefined)y=spineHeight(x,z,ground,r)
      if(y===undefined)y=labHeight(x,z,ground,r)
      if(y===undefined){
        assert(outdoor(x,z,r,null,ground)&&!quad.blocked(x,z,r)&&!halls.blocked(x,z,r,ground),
          '入口受阻 '+[x,z,ground])
        y=court.height(x,z,ground,r)
      }
      assert(Number.isFinite(y)&&Math.abs(y-ground)<.2,'高度不连续 '+[x,z,ground,y])
      if(top!==undefined)assert(Math.abs(y-(base+(top-base)*j/steps))<1e-6,
        '箭头高度与实际行走高度不符 '+[x,z,y])
      ground=y
    }
  }
  return ground
}

for(const [spot,key] of [
  ...[collegeEntrances.工一,collegeEntrances.工二,...computerViews].map(spot=>[spot,'hallEntry']),
  [collegeEntrances.工一东,'eng6'],
  [collegeEntrances.工二东,'eng6'],
  [collegeEntrances.工四东,'road3'],
  [collegeEntrances.工三东,'road3'],
  [collegeEntrances.实三,'road3'],
  [collegeEntrances.理学院东,'eng6'],
  ...['实四东','实三东','结构实验中心东','结构实验中心西'].map(key=>[collegeEntrances[key],'road4']),
  ...['实一东','实二东','环境生态研究院东','环境生态研究院西','生物医药研究院东','生物医药研究院西'].map(key=>[collegeEntrances[key],'eng10']),
  [collegeEntrances.实一,'eng6'],
  [collegeEntrances.理学院,'eng6'],
  [collegeEntrances.实四,'road3'],
  [collegeEntrances.实二,'road3'],
  [collegeEntrances.工四,'qCross'],
  [collegeEntrances.工三,'qCross'],
  [collegeEntrances.工三门,'qCross'],
  [collegeEntrances.工三厅,'qCross'],
  [collegeEntrances.综合楼,'auto']
]){
  test(spot.label+' 从南门路网进入楼梯或电梯，再上二楼到达视点',()=>{
    halls.reset()
    const stop=collegeDestination({viewId:spot.viewId})
    assert.equal(stop.key,key)
    assert.deepEqual(routeTo(...junctions.southGate,key).at(-1),junctions[key])
    assert.deepEqual(stop.trail[0].slice(0,2),junctions[key])
    assert.deepEqual(stop.trail.at(-1).slice(0,2),[stop.x,stop.z])
    assert.equal(walk(stop.trail),stop.ground)
    if(key!=='auto'){
      assert.equal(stop.via,'')
      assert(stop.trail.every(point=>point.length===3&&point.every(Number.isFinite)))
      assert.equal(stop.trail[0][2],0)
      assert.deepEqual([stop.x,stop.z,stop.ground],[spot.x,spot.z,spot.ground])
      assert.deepEqual(stop.trail.at(-1),[spot.x,spot.z,spot.ground])
    }else{
      assert.match(stop.via,/综合楼.*电梯/)
      assert.equal(stop.ground,0)
      const p={...stop,yaw:Math.PI/2}
      function ride(){
        halls.action(p,(_,act)=>act(),()=>{},(_,go)=>assert(go(1)))
        assert(halls.complexLift.moving)
        for(let i=0;i<100&&halls.complexLift.moving;i++)halls.update(p,.075,()=>{})
        assert(!halls.complexLift.moving&&halls.complexLift.inside(p))
      }
      ride() // enter the cabin
      ride() // select 2F
      assert.equal(p.ground,spot.ground)
      assert.equal(walk([[p.x,p.z],[spot.x,p.z],[spot.x,spot.z]],p.ground),spot.ground)
    }
  })
}

test('非学院地点保留原导航',()=>{
  assert.equal(collegeDestination({viewId:'west11-532'}),undefined)
  assert.equal(collegeDestination({key:'auto'}),undefined)
})

test('工四轻工化工学院从西门前沿连廊走到右侧荣誉墙，全程无需穿入门厅',()=>{
  const {x,z,wall}=westPortals.find(p=>p.hall.short==='工四')
  const stop=collegeDestination({viewId:'chemical-entrance'})
  assert(stop.trail.every(([u,,y])=>y!==stop.ground||u<x))
  assert(stop.z>wall.north&&stop.z<wall.south)
  const path=continuation({x:hallAxis,z,ground:stop.ground},stop.trail,true)
  assert.deepEqual(path,[[hallAxis,stop.z,stop.ground],[stop.x,stop.z,stop.ground]])
})

test('工三桥下步行和二楼平台投影重合，导航仍指向当前楼层的下一段',()=>{
  const {trail}=collegeDestination(collegeEntrances.工三)
  const p={x:plazaLink.x,z:670,ground:0}
  const lower=continuation(p,trail,true)
  assert.equal(lower[0][2],0)
  assert(lower[0][1]>670)
  const upper=continuation({...p,ground:collegeEntrances.工三.ground},trail,true)
  assert.equal(upper[0][2],collegeEntrances.工三.ground)
  assert.equal(upper[0][0],p.x)
  assert(upper[0][1]>lower[0][1])
})
