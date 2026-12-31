import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {buildEastMarket,marketCounter,marketEntrance,marketPoint} from '../src/eastMarket.js'

const shop=buildEastMarket(new Scene())
const upper=marketCounter.ground

function standing(u,v,ground=upper){
  const [x,z]=marketPoint(u,v)
  const y=shop.height(x,z,ground)
  assert(y!=null&&Math.abs(y-ground)<1e-5,`invalid start at ${u},${v},${ground}`)
  return {x,z,ground}
}

function step(p,[x,z]){
  const d=Math.hypot(x-p.x,z-p.z),t=Math.min(1,.12/d)
  p.x+=(x-p.x)*t
  p.z+=(z-p.z)*t
  const y=shop.height(p.x,p.z,p.ground)
  assert.notEqual(y,null,`blocked at ${p.x},${p.z},${p.ground}`)
  assert(Math.abs((y??0)-p.ground)<.07,'missed a stair')
  p.ground=y??0
}

function leave(p){
  const distance=([x,z])=>Math.hypot(p.x-x,p.z-z)
  let path,last
  for(let i=0;i<700;i++){
    if(Math.hypot(p.x-marketEntrance.x,p.z-marketEntrance.z)<.65){
      assert.equal(p.ground,0)
      return
    }
    // Recalculate at the same interval as campus navigation. At the edge
    // of the forecourt, continue along the last segment to the street.
    if(!last||distance(last)>=.36){
      path=shop.path(p)??path
      last=[p.x,p.z]
    }
    const next=path?.find(q=>distance(q)>.6)
    assert(next,`route lost at ${p.x},${p.z},${p.ground}`)
    step(p,next)
  }
  assert.fail(`route loop at ${p.x},${p.z}`)
}

test('Commercial centre connects the street to checkout and all four shelf bays by the central stairs',()=>{
  const p={...marketEntrance}
  const walk=(u,v)=>{
    const dest=marketPoint(u,v)
    while(Math.hypot(p.x-dest[0],p.z-dest[1])>.001)step(p,dest)
  }
  function use(){
    let prompt
    assert(shop.action(p,(label,f)=>{prompt=label;f()},()=>{}))
    return prompt
  }
  walk(0,-10.25)
  assert.equal(p.ground,upper)
  assert.match(use(),/收银员/)
  for(const [u,item] of [[-11,'笔记本'],[-5,'苏打饼'],[4.7,'柠檬茶'],[11,'洗衣液']]){
    walk(0,-6.5);walk(u,-6.5)
    assert(use().includes(item))
    walk(0,-6.5);walk(0,-10.25)
    assert(use().includes('结账'))
  }
  leave(p)
})

test('East door leads through the passage to the foot of the central stairs and checkout',()=>{
  const p=standing(16,0,0)
  for(const [u,v] of [[3.5,0],[3.5,10],[0,10],[0,-10.25]]){
    const dest=marketPoint(u,v)
    while(Math.hypot(p.x-dest[0],p.z-dest[1])>.001)step(p,dest)
  }
  assert.equal(p.ground,upper)
  leave(standing(16,0,0))
})

test('Upstairs exits round both stair rails, window partitions, shoppers and the checkout',()=>{
  leave({...marketCounter})
  leave(standing(0,3.4,upper/2))
  for(const [u,v] of [
    [-3.1,4],[3.1,4],[0,9.43],[-2.19,9.43],[1.4,9.73],[-14,13.5],[10,12],
    [-4.8,5],[8.5,6],[14,5],[0,-13],[-11,-10.6],[13.31,-7.07],[-14.69,-11.97]
  ])leave(standing(u,v))
})

test('Downstairs exits pass the arcade columns, parked bicycles and pedestrian',()=>{
  for(const [u,v] of [[3.4,2],[-3.4,2],[-10,12],[13,12],[-13,17],[9.39,17.03],[-8.26,16.7],[3.31,15.7]])
    leave(standing(u,v,0))
})
