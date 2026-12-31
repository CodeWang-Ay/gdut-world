import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {academicGaps,academicRows,academicStop,structureHall,spineAxis} from '../src/academicPlan.js'
import {labDeck,labExit,labHeight,labStart,labStairs,onLabBridge} from '../src/labBridge.js'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {outdoor} from '../src/campus.js'
import {districtAt} from '../src/campusUI.js'

const scene=new Group(),quad=buildEngineeringQuad(scene)
scene.updateMatrixWorld(true)
const slab=scene.getObjectByName('实验楼东侧天桥 · 连续桥板')
const [north,south]=labStairs
const [four,three,two,one]=academicRows.map(row=>row[1][1])
function walk(path,h){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i]
    const count=Math.ceil(Math.hypot(x-u,z-v)/.14)
    for(let j=1;j<=count;j++){
      const a=x+(u-x)*j/count,b=z+(v-z)*j/count
      let y=labHeight(a,b,h)
      if(y===undefined){
        assert(outdoor(a,b)&&!quad.blocked(a,b),'blocked approach at '+[a,b])
        y=0
      }
      assert(Number.isFinite(y)&&Math.abs(y-h)<.16,'lost landing at '+[a,b,h,y])
      if(y)assert(onLabBridge(a,b,y),'incorrect level at '+[a,b,y])
      h=y
    }
  }
  return h
}

test('the east walk joins all four lab ends and three institutes in both directions',()=>{
  const path=[[north.x,north.foot-2]]
  for(const [,lab,institute] of academicRows.slice(0,4)){
    const z=lab[1]
    path.push([north.x,z],[1604,z],[north.x,z])
    if(institute)path.push([1642,z],[north.x,z])
    for(let x=1604;x<(institute?1643:1626);x++){
      const hit=new Raycaster(new Vector3(x,9,z),new Vector3(0,-1,0)).intersectObject(slab)[0]
      assert(hit&&Math.abs(hit.point.y-labDeck)<.025,'missing slab at '+[x,z])
    }
  }
  for(const dir of [-1,1]){
    const u=south.x+dir*3
    const route=[...path,[u,one],[u,south.foot+2]]
    assert.equal(walk(route,0),0)
    assert.equal(walk(route.reverse(),0),0)
  }
  assert.equal(districtAt(labStart.x,labStart.z),'labBridge')
  assert.equal(labHeight(south.x,south.z+1,labDeck),null)
  assert.equal(labHeight(1626,academicGaps[0].mid,labDeck),null)
  for(const z of [three,two,one])assert.equal(labHeight(1643.45,z,labDeck),null)
})

test('a route to the road leaves by a flight, even mid-stair or by a side door',()=>{
  for(const [x,z,h] of [[1608,four+1],[1624,academicGaps[0].mid],[1642,three],[1641,two],[1639,one+9],
    [north.x,(north.z+north.foot)/2,labDeck/2],[south.x+3.5,(south.z+south.foot)/2,labDeck/2]]){
    const ground=h??labDeck
    const exit=labExit({x,z,ground})
    assert(exit)
    assert.equal(walk([[x,z],...exit],ground),0)
    assert.equal(exit.at(-1)[0],1620)
  }
})

test('博雅路 passes below the deck without a vehicle hitting a beam or staircase',()=>{
  for(const x of [1617.7,1620,1622.3]){
    // Sweep the full road just below the recessed beam soffits.
    for(const y of [1.5,3.87]){
      const hit=new Raycaster(new Vector3(x,y,north.foot),new Vector3(0,0,1),.01,south.foot-north.foot+2).intersectObject(scene)[0]
      assert(!hit,hit?.object.name+' at '+hit?.point.toArray())
    }
    for(let z=north.foot;z<=south.foot;z++){
      assert.equal(labHeight(x,z,0),undefined)
      assert(!quad.blocked(x,z,1.08))
    }
  }
})

test('博雅路和三条横路的梁底在车道标线以上至少留出 3.8 米',()=>{
  // Allow 7 cm for raised paint and grates, even where the road is bare.
  function clearance(x,z){
    const ray=new Raycaster(new Vector3(x,.07,z),new Vector3(0,1,0),0,labDeck)
    const hit=ray.intersectObject(scene)[0]
    assert(hit&&hit.distance>=3.8,'桥下净空 '+[x,z,hit?.distance])
  }
  for(const d of [-2.3,0,2.3]){
    for(const z of [one,two,three,four]){
      for(const side of [-1,1])clearance(1620+d,z+side*10)
    }
    for(const {mid} of academicGaps.slice(0,3)){
      for(const side of [-1,1])clearance(1620+d,mid+side*11)
    }
    for(const {mid} of academicGaps.slice(1)){
      for(const offset of [-4.65,0,4.65])clearance(spineAxis+offset,mid+d)
    }
  }
})

test('东侧天桥下的横路、步道及南梯出口留有净空',()=>{
  assert(south.foot+2<academicGaps[3].mid-6)
  for(const {mid} of academicGaps.slice(0,3)){
    for(const z of [mid-2.3,mid,mid+2.3]){
      for(let x=1604;x<=1624;x+=.5)
        assert(!quad.blocked(x,z,1.08),'support at '+[x,z])
      const hit=new Raycaster(new Vector3(1604,1.6,z),new Vector3(1,0,0),.01,20).intersectObject(scene)[0]
      assert(!hit,'blocked cross passage at '+hit?.point.toArray())
    }
  }
})

test('the steel-roofed structure hall fills its bay, the other two roofs have open courtyards',()=>{
  for(const [,,block] of academicRows.filter(row=>row[2])){
    const [x,z]=block
    const hit=new Raycaster(new Vector3(x,45,z),new Vector3(0,-1,0)).intersectObject(scene)[0]
    assert(hit&& (block===structureHall?hit.point.y>25:hit.point.y<7),block[5])
    const stop=academicStop(block)
    assert(outdoor(stop.x,stop.z)&&!quad.blocked(stop.x,stop.z))
  }
})
