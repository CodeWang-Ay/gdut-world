import test from 'node:test'
import assert from 'node:assert/strict'
import {junctions,routeTo} from '../src/campusPlan.js'
import {outdoor} from '../src/campus.js'
import {continuation} from '../src/campusLinks.js'
import {movePlayer} from '../src/movement.js'
import {matchingPlaces,placeDirectory} from '../src/placeDirectory.js'
import {westCanteensPlan,westDiningAt,westDiningHeight,westDiningFloors,westDiningRoute,westDiningExit} from '../src/westDiningPlan.js'
import {westDiningStarts,westDiningLevel,westDiningHint} from '../src/westDiningStarts.js'

const {campus}=placeDirectory([],[],[],[])

test('三饭、四饭可按全称、简称或楼层链接检索，直达点均在对应楼层',()=>{
  assert.equal(westDiningStarts.length,4)
  for(const [name,short,id] of [['第三饭堂','三饭','sanfan'],['第四饭堂','四饭','sifan']]){
    const results=matchingPlaces(campus,name)
    assert.equal(results.length,2)
    for(const [i,{spot,route}] of results.entries()){
      const floor=i?'二楼':'一楼'
      assert.equal(spot.viewId,i?id+'-2f':id)
      assert.equal(matchingPlaces(campus,short+floor)[0].spot,spot)
      assert.equal(matchingPlaces(campus,spot.viewId)[0].spot,spot)
      assert.equal(spot.area,'campus')
      assert.equal(spot.ground,westDiningFloors[i])
      assert.equal(westDiningAt(spot.x,spot.z).title,name)
      assert.equal(westDiningHeight(spot.x,spot.z,spot.ground),spot.ground)
      assert.equal(spot.label,short+' · '+westDiningLevel(spot.ground))
      assert.match(westDiningHint(spot.ground),i?/下楼/:/上二楼/)
      assert.equal(route.name,spot.label)
      assert.deepEqual(route.trail.at(-1),[spot.x,spot.z,spot.ground])
      for(const kind of ['car','bike'])assert(!outdoor(spot.x,spot.z,.36,kind))
    }
  }
})

function follow(points){
  let h=points[0][2]??0
  for(let i=1;i<points.length;i++){
    const [a,b,from=0]=points[i-1],[c,d,to=0]=points[i]
    const steps=Math.ceil(Math.hypot(c-a,d-b)/.12)
    for(let j=1;j<=steps;j++){
      const f=j/steps,x=a+(c-a)*f,z=b+(d-b)*f
      let y=westDiningHeight(x,z,h)
      if(y===undefined&&outdoor(x,z,.235))y=0
      assert(Number.isFinite(y)&&Math.abs(y-h)<.21,'步行中断 '+[x,z,h,y])
      assert(Math.abs(y-(from+(to-from)*f))<.13,'导航箭头高度偏离踏步 '+[x,z,y])
      h=y
    }
  }
  return h
}

test('两栋饭堂的带路路线从南门路网进楼，沿原路下楼可返回街道',()=>{
  for(const spot of westDiningStarts){
    const {route:{key,trail}}=campus.find(item=>item.spot===spot)
    assert.deepEqual(trail[0],junctions[key])
    assert.deepEqual(routeTo(...junctions.southGate,key).at(-1),trail[0])
    assert.equal(follow(trail),spot.ground)
    assert.equal(follow([...trail].reverse()),0)
    assert(continuation(spot,trail,true))
    if(spot.ground===westDiningFloors[0]){
      assert.equal(continuation({...spot,ground:westDiningFloors[1]},trail,true),null)
    }
  }
})

test('门前保留通行净宽，台阶、门扇、服务台和停放的单车均有碰撞',()=>{
  for(const [x,z,obstacles] of [
    [407,261,[[4.8,.4],[-4.2,2],[4.2,2]]],
    [69,266,[[-8,1.5],[8,1.5]]]
  ]){
    for(const [u,v] of [[2.15,.8],[-2.15,.8],...obstacles]){
      assert.equal(westDiningHeight(x+u,z-v,0),null)
      assert(!outdoor(x+u,z-v,.36,'bike'))
    }
    for(const dx of [-1.5,0,1.5]){
      assert.equal(westDiningHeight(x+dx,z-2.2),.08)
      assert.equal(westDiningHeight(x+dx,z-1.8),.16)
      assert.equal(westDiningHeight(x+dx,z-1.2),westDiningFloors[0])
      assert.equal(westDiningHeight(x+dx,z),westDiningFloors[0])
      assert(!outdoor(x+dx,z-1.2,.36,'bike'))
    }
  }
})

test('在同一饭堂切换导航楼层时走室内楼梯，不绕回门外',()=>{
  for(const start of westDiningStarts)for(const goal of westDiningStarts){
    if(start===goal)continue
    const {route}=campus.find(item=>item.spot===goal)
    const path=westDiningRoute(start,route)
    if(start.x!==goal.x){
      assert(!path)
      continue
    }
    assert(path.every(([x,z])=>westDiningAt(x,z)))
    assert.deepEqual(path.at(-1),[goal.x,goal.z,goal.ground])
    assert.equal(follow([[start.x,start.z,start.ground],...path]),goal.ground)
  }
})

test('二楼梯口靠近护栏时可绕到下行梯段并返回门前步道',()=>{
  for(const {x,z,stair} of Object.values(westCanteensPlan)){
    for(const dx of [-1.4,-.1]){
      const start={x:x+dx,z:z-stair.foot-.37,ground:westDiningFloors[1]}
      assert.equal(westDiningHeight(start.x,start.z,start.ground),start.ground)
      const exit=westDiningExit(start)
      assert(exit?.length)
      assert.equal(follow([[start.x,start.z,start.ground],...exit]),0)
    }
  }
})

test('三饭两层沿南侧弧窗走到边缘，仍能从桌椅之间导航到北门',()=>{
  const {x,z,w,south,corner}=westCanteensPlan.third
  for(const ground of westDiningFloors)for(const d of [-1,1]){
    // 二楼两侧的档口一直延伸到弧窗起点以南 40 厘米。
    for(let i=ground===westDiningFloors[1]?2:0;i<=24;i++){
      const a=i*Math.PI/48,r=corner-.416
      const u=x+d*(w/2-corner+r*Math.cos(a)),v=z+south-corner+r*Math.sin(a)
      assert.equal(westDiningHeight(u,v,ground),ground)
      const exit=westDiningExit({x:u,z:v,ground})
      assert(exit?.length,'弧窗边无法导航 '+[u,v,ground])
      assert.equal(follow([[u,v,ground],...exit]),0)
    }
  }
})

test('边走边重新规划路线时，梯前与半层平台不会反复回指',()=>{
  for(const start of westDiningStarts){
    const goal=westDiningStarts.find(s=>s.x===start.x&&s!==start)
    const p={...start,yaw:0}
    const arrived=()=>p.ground===goal.ground&&Math.hypot(p.x-goal.x,p.z-goal.z)<.8
    let route
    for(let i=0;i<1100&&!arrived();i++){
      // The navigator refreshes after the player has moved about 36 cm.
      if(i%3===0)route=westDiningRoute(p,goal)
      const next=route.find(([x,z])=>Math.hypot(x-p.x,z-p.z)>.36)
      assert(next,start.label)
      const dx=next[0]-p.x,dz=next[1]-p.z,d=Math.hypot(dx,dz)
      movePlayer(p,dx/d,dz/d,.128,(x,z)=>{
        const h=westDiningHeight(x,z,p.ground)
        if(!Number.isFinite(h))return false
        p.ground=h
        return true
      })
    }
    assert(arrived(),start.label+' 导航受阻 '+[p.x,p.z,p.ground])
  }
})
