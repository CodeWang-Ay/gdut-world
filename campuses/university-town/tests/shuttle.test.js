import test from 'node:test'
import assert from 'node:assert/strict'
import {southArrival,southGate,academicGate} from '../src/campusGates.js'
import {canStand,universityTravel} from '../src/shuttle.js'

function fixture(){
  const state={point:{...southArrival},reason:'',floor:0}
  const shuttle=universityTravel({
    start:(start,resume)=>Object.assign(state,{start,resume}),
    walkingPoint:()=>state.point,
    previous:()=>state.previous,
    walkHeight:()=>state.floor,
    blocked:()=>state.reason
  })
  return {shuttle,state}
}

test('the south arrival is in boarding range, other gates and non-walking modes are not',()=>{
  const {shuttle,state}=fixture()
  assert.equal(shuttle.nearGate(),true)
  ;[state.point.x,state.point.z]=southGate.center
  assert.equal(shuttle.nearGate(),true)
  state.reason='请先退出跑刀，返回漫游'
  assert.equal(shuttle.nearGate(),false)
  assert.equal(shuttle.blocked(),state.reason)
  state.reason=''
  ;[state.point.x,state.point.z]=academicGate.center
  assert.equal(shuttle.nearGate(),false)
  state.point=null
  assert.equal(shuttle.nearGate(),false)
})

test('overview, gate and malformed resumes do not inherit any saved pose',()=>{
  const {shuttle,state}=fixture()
  shuttle.enter('overview',southArrival)
  assert.equal(state.start,'atlas')
  assert.equal(state.resume,undefined)
  for(const [mode,data] of [['gate',southArrival],['resume',null],['resume',{...southArrival,x:Infinity}],
      ['resume',{...southArrival,z:9000}],['resume',{...southArrival,pitch:'0'}]]){
    shuttle.enter(mode,data)
    assert.equal(state.start,'southGate')
    assert.equal(state.resume,undefined)
  }
})

test('snapshot keeps only the latest safe walk, never a camera, vehicle or blocked landing',()=>{
  const {shuttle,state}=fixture()
  state.point.lab=true
  const saved=JSON.parse(JSON.stringify(shuttle.snapshot()))
  const {x,z,ground,yaw,pitch}=southArrival
  assert.deepEqual(saved,{area:'campus',x,z,ground,yaw,pitch})
  shuttle.enter('resume',{...saved,lab:true})
  assert.deepEqual(state.resume,saved)
  state.previous=saved
  state.point=undefined
  assert.deepEqual(shuttle.snapshot(),saved)
  state.point={...saved,ground:8}
  assert.deepEqual(shuttle.snapshot(),saved)
  for(const floor of [null,NaN,3.5]){
    state.floor=floor
    assert.equal(canStand(saved,()=>floor),false)
    assert.equal(shuttle.snapshot(),null)
  }
})
