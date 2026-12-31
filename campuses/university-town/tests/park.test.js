import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {parkBridge,parkLake,parkOutline,parkPaths,parkLanes,parkStop} from '../src/parkPlan.js'
import {buildParkScenery} from '../src/parkScenery.js'
import {boundary,inside,junctions,nearestLane,routeTo} from '../src/campusPlan.js'
import {districtAt} from '../src/campusUI.js'
import {parkLinks} from '../src/campusLinks.js'
import {campusTrees} from '../src/campusLandscape.js'
import {buildEastCrossing} from '../src/eastCrossing.js'
import {outdoor} from '../src/campus.js'
import {ringLaneNode} from '../src/ringRoads.js'

function sample(path,width,check){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
    assert(len>0)
    const n=Math.ceil(len/.45)
    for(let j=0;j<=n;j++)for(const s of width?[0,-width,width]:[0])
      check(x+dx*j/n+dz*s/len,z+dz*j/n-dx*s/len)
  }
}

test('the park is walkable between both residences, with one crossing over the inlet',()=>{
  assert.equal(districtAt(...parkStop),'park')
  assert.equal(districtAt(648,235),'parkWoods')
  for(const [x,z] of parkLake){
    assert(inside(x,z,parkOutline))
    const road=nearestLane(x,z)
    assert(road.d>road.s.width/2+3,'carriageway touches lake')
  }
  const {x,north,south,half}=parkBridge
  for(const z of [north,30,south]){
    assert(outdoor(x,z))
    assert(outdoor(x,z,.45,'bike'))
    assert(!outdoor(x,z,1,'car'))
    for(const side of [-1,1])assert(!outdoor(x+half*side,z))
  }
  for(const [x,z] of [[552,110],[669,44],[730,30]]){
    assert(inside(x,z,parkLake))
    if(x!==parkBridge.x)assert(!outdoor(x,z))
  }
  for(const [,,name] of parkLanes)assert(name)
  const keys=parkLanes[0][1].split(' ')
  const bend=keys.indexOf('parkBend')
  const checkRoad=(x,z)=>{
    assert(outdoor(x,z,1.08,'car'),'perimeter road blocked at '+[x,z])
  }
  sample(keys.slice(0,bend+1).map(key=>junctions[key]),1.5,checkRoad)
  for(const side of [-1,1])sample(keys.slice(bend).map(key=>ringLaneNode(junctions,key,side)),1.5,checkRoad)
  const route=routeTo(...junctions.w2,'westEnd')
  const [tx,tz]=ringLaneNode(junctions,'parkTop',-1)
  assert(route.some(([x,z])=>x===tx&&z===tz))
})

test('paths clear the shore, bridge rails, furniture, trees and viaduct supports',()=>{
  const scene=new Group(),park=buildParkScenery(scene),crossing=buildEastCrossing(scene)
  // Keep the real planting and collision grids, skipping only texture drawing.
  const gradient=()=>({addColorStop(){}})
  const context=new Proxy({getImageData:()=>({data:[]}),createLinearGradient:gradient,
    createRadialGradient:gradient},{get:(o,k)=>o[k]??(()=>{})})
  const previous=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>context})}
  let trees
  try{trees=campusTrees(scene)}
  finally{
    if(previous)globalThis.document=previous
    else delete globalThis.document
  }
  for(const path of parkPaths)sample(path,1.1,(x,z)=>{
    assert(inside(x,z,boundary)&&outdoor(x,z),'unwalkable at '+[x,z])
    for(const obstacle of [park,crossing,trees])assert(!obstacle.blocked(x,z,.25),'obstacle at '+[x,z])
  })
})

test('walking directions reach the lake, rejoin from the bridge and lead back out to campus',()=>{
  const link=parkLinks(),goal={key:'park',x:parkStop[0],z:parkStop[1]}
  const clear=(x,z)=>assert(outdoor(x,z),'route crosses water at '+[x,z])
  const [gx,gz]=junctions.gymNorth
  const detour=link({x:gx,z:gz},goal,outdoor,'car')
  assert.equal(detour.key,'n2')
  sample(detour.trail,0,clear)
  for(const key of ['w2','westJunction','westFence','parkBend','parkHill','parkSlope','n2']){
    const [x,z]=junctions[key]
    const result=link({x,z},goal,outdoor,'car')
    assert.equal(result.key,key)
    assert(!result.local)
    assert.deepEqual(result.trail[0],junctions[key])
    assert.deepEqual(result.trail.at(-1),parkStop)
    sample(result.trail,0,clear)
  }
  for(const [x,z] of [[730,30],[651,221],[714,-16]]){
    const {local}=link({x,z},goal,outdoor)
    assert.deepEqual(local.at(-1),parkStop)
    sample([[x,z],...local],0,clear)
  }
  for(const key of ['w1','dorm','gym']){
    const [x,z]=junctions[key]
    const {exit}=link(goal,{x,z,key},outdoor)
    sample([parkStop,...exit],0,clear)
    assert(Object.values(junctions).includes(exit.at(-1)))
  }
})
