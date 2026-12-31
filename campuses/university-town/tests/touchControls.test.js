import test from 'node:test'
import assert from 'node:assert/strict'
import {bindHold,stickInput,pinchGap} from '../src/touchControls.js'
import {movementInput} from '../src/movement.js'

test('摇杆按实际热区计算方向，中心消抖，满杆保持原速度',()=>{
  for(const width of [82,104,116,127.6]){
    const box={left:15,top:241,width,height:width}
    const sample=(x,y)=>stickInput(15+width/2+x*width/104,241+width/2+y*width/104,box)
    assert.deepEqual(sample(1,-1),{x:0,z:0})
    const half=sample(0,-16)
    assert.ok(Math.abs(half.z+.5)<1e-8)
    const diagonal=sample(60,-80)
    assert.ok(Math.abs(diagonal.x-.6)<1e-8&&Math.abs(diagonal.z+.8)<1e-8)
    assert.equal(sample(0,-50).z,-1)
  }
})

test('摇杆、加速及升降只接受首根手指，取消、失焦和失去捕获均归零',()=>{
  const events=[]
  let owner=null
  const node={
    setPointerCapture:id=>owner=id,hasPointerCapture:id=>id===owner,releasePointerCapture:()=>owner=null,
    classList:{add(){},remove(){}}
  }
  const touch=pointerId=>({pointerId,button:0,preventDefault(){}})
  const reset=bindHold(node,()=>events.push('down'),()=>events.push('up'),e=>events.push(e.pointerId))
  for(const release of ['onpointercancel','onlostpointercapture','onpointerup','blur']){
    node.onpointerdown(touch(7))
    node.onpointerdown(touch(8))
    node.onpointermove(touch(8))
    node.onpointerup(touch(8))
    node.onpointermove(touch(7))
    assert.equal(owner,7)
    if(release==='blur')reset()
    else node[release](touch(7))
    node.onlostpointercapture(touch(7))
    assert.deepEqual(events.splice(0),['down',7,7,'up'])
    assert.equal(owner,null)
  }
})

test('两指重合缩放保持有限值，单指松开恢复转向',()=>{
  const points=new Map([[1,{x:0,y:0}],[2,{x:3,y:4}]])
  assert.equal(pinchGap(points),5)
  points.set(2,{x:0,y:0})
  assert.ok(Number.isFinite(Math.log(5/pinchGap(points))))
  points.delete(1)
  assert.equal(pinchGap(points),0)
})

test('同方向键盘和屏幕按钮独立松开，清空后不残留输入',()=>{
  const input=movementInput()
  input.press('KeyW','KeyW')
  input.press('ArrowUp','KeyW')
  input.release('KeyW',true)
  assert.equal(input.sample(.25).z,-1)
  input.release('ArrowUp')
  assert.equal(input.active('KeyW'),false)
  input.press('KeyD','KeyD')
  input.clear()
  assert.deepEqual(input.sample(.1),{x:0,z:0})
})
