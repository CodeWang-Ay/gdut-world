import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Vector3} from 'three'
import {bankHeight,clearance,grovePath,inPinkGrove,pinkTrees,sidePath} from '../src/pinkGrovePlan.js'
import {groveTrunk} from '../src/pinkGroveStructure.js'
import {buildGroveBraces} from '../src/pinkGroveBraces.js'

const group=new Group(),supports=pinkTrees.filter(t=>t.brace).map(tree=>groveTrunk(tree))
const poles=buildGroveBraces(group,supports)

test('教六 · 花林大小树都有四向斜撑，碰撞线与实际支杆重合',()=>{
  assert(supports.length>=30&&supports.some(s=>s.tree.h>6.5))
  assert.equal(poles.length,supports.length*4)
  const steel=group.getObjectByName('教六 · 绿漆斜撑与抱箍')
  const matrix=new Matrix4()
  let i=0
  for(let j=0;j<steel.count;j++){
    steel.getMatrixAt(j,matrix)
    const start=new Vector3(0,-.5,0).applyMatrix4(matrix)
    const end=new Vector3(0,.5,0).applyMatrix4(matrix)
    if(start.distanceTo(end)<1)continue // collar, pin or socket
    const {foot,top}=poles[i],{anchor,radius}=supports[Math.floor(i/4)]
    assert(start.distanceTo(foot)<.001&&end.distanceTo(top)<.001)
    assert(Math.abs(top.distanceTo(anchor)-radius)<.09)
    i++
  }
  assert.equal(i,poles.length)
})

test('教六 · 四脚随坡面落在草地上，主路、支路和台阶保持净空',()=>{
  for(const {foot,top} of poles){
    const ground=bankHeight(foot.x,foot.z)+.065
    assert(foot.y<ground&&foot.y>ground-.16)
    for(let i=0;i<=16;i++){
      const {x,y,z}=foot.clone().lerp(top,i/16)
      assert(inPinkGrove(x,z))
      assert(clearance(x,z,grovePath)>1.4&&clearance(x,z,sidePath)>1.22,'斜撑侵入步道 '+[x,z])
      if(i>=3)assert(y>bankHeight(x,z)+.065)
    }
  }
})

test('教六 · 少数树牌朝向邻近步道，支架与树牌各一批',()=>{
  assert.equal(group.children.length,2)
  const plates=group.getObjectByName('教六 · 紫花风铃木树牌')
  assert(plates.count>=2&&plates.count<supports.length/3)
  for(let j=0;j<plates.count;j++){
    const matrix=new Matrix4()
    plates.getMatrixAt(j,matrix)
    const {x,y,z}=new Vector3().setFromMatrixPosition(matrix)
    const front=new Vector3(0,0,1).applyMatrix4(matrix)
    const distance=(a,b)=>Math.min(clearance(a,b,grovePath),clearance(a,b,sidePath))
    assert(distance(front.x,front.z)<distance(x,z)-.8)
    assert(supports.some(({base})=>Math.hypot(x-base.x,z-base.z)<.6&&y-base.y>1&&y-base.y<1.7))
  }
})
