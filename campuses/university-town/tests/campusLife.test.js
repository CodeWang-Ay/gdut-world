import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4} from 'three'
import {buildCampusLife} from '../src/campusLife.js'
import {buildCampusLibrary} from '../src/campusLibrary.js'

test('the walking avatar follows the player and hides in first person',()=>{
  const group=new Group(),life=buildCampusLife(group)
  assert(group.getObjectByName('玩家'))
  const shadow=group.getObjectByName('玩家 · 地面阴影')
  const legs=group.getObjectByName('玩家 · 手臂与双腿')
  assert(shadow&&legs)
  const matrix=new Matrix4()
  life.avatar({x:1,z:2,ground:0,yaw:0},true)
  assert.equal(shadow.visible,true)
  assert.ok(shadow.count>=1&&legs.count>0)
  shadow.getMatrixAt(0,matrix)
  assert.ok(Math.abs(matrix.elements[12]-1)<1e-6)
  assert.ok(Math.abs(matrix.elements[14]-2)<1e-6)
  life.avatar({x:4,z:2,ground:0,yaw:0},true)
  shadow.getMatrixAt(0,matrix)
  assert.ok(Math.abs(matrix.elements[12]-4)<1e-6)
  life.avatar({x:4,z:2,ground:0,yaw:0},false)
  assert.equal(shadow.visible,false)
  assert.equal(legs.visible,false)
})

test('the first canteen guide stands on the raised porch and can be talked to',()=>{
  const group=new Group(),life=buildCampusLife(group)
  const p={x:1111.8,z:151.4,ground:1.2,aerial:false}
  life.update(p,0)
  const shadows=group.getObjectByName('同学 · 地面阴影')
  assert(shadows&&shadows.visible)
  const matrix=new Matrix4()
  let nearest=null
  for(let i=0;i<shadows.count;i++){
    shadows.getMatrixAt(i,matrix)
    const x=matrix.elements[12],y=matrix.elements[13],z=matrix.elements[14]
    const d=Math.hypot(x-p.x,z-p.z)
    if(!nearest||d<nearest.d)nearest={d,y}
  }
  assert.ok(nearest.d<.05,'the guide is drawn at the reported spot')
  assert.ok(Math.abs(nearest.y-1.2)<.03,'the guide is lifted onto the canteen porch')
  let label=null
  const shown=life.action(p,(text)=>{label=text},()=>{})
  assert.equal(shown,true)
  assert.equal(label,'和同学聊聊')
})


test('the library guide stands on the east-front plaza and can be talked to',()=>{
  const group=new Group(),life=buildCampusLife(group),library=buildCampusLibrary(group)
  const p={x:1154,z:716.4,ground:0,aerial:false}
  assert.equal(library.height(p.x,p.z,0),0)
  assert.equal(library.inside(p.x,p.z,0),false)
  life.update(p,0)
  const shadows=group.getObjectByName('同学 · 地面阴影')
  const matrix=new Matrix4()
  let nearest=null
  for(let i=0;i<shadows.count;i++){
    shadows.getMatrixAt(i,matrix)
    const x=matrix.elements[12],y=matrix.elements[13],z=matrix.elements[14]
    const d=Math.hypot(x-p.x,z-p.z)
    if(!nearest||d<nearest.d)nearest={d,y}
  }
  assert.ok(nearest.d<.05,'the guide is drawn at the reported east-front spot')
  assert.ok(Math.abs(nearest.y)<.03,'the guide stands on the plaza')
  let label=null
  const shown=life.action(p,(text)=>{label=text},()=>{})
  assert.equal(shown,true)
  assert.equal(label,'和同学聊聊')
})
