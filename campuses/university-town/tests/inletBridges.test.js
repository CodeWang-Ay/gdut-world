import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {inletBridges,inletHeight,buildInletBridges,bridgeBlocksBoat} from '../src/inletBridges.js'
import {buildSouthCourt} from '../src/southCourt.js'
import {outdoor} from '../src/campus.js'
import {onPromenade} from '../src/shorePromenade.js'
import {buildPavilion} from '../src/zhixingPavilion.js'
import {fitsLake} from '../src/rowingWater.js'
import {buildRowing} from '../src/rowing.js'
import {bridgeFountainSite} from '../src/lakeFountain.js'

test('两座石拱桥的桥面与步行高度一致，桥头接上红砖路，桥腹净空可行船',()=>{
  const scene=new T.Scene(),gardenBlocked=buildPavilion(scene)
  buildInletBridges(scene)
  scene.updateMatrixWorld()
  const ray=new T.Raycaster()
  for(const {name,x,z,half,dx,dz} of inletBridges){
    const bridge=scene.getObjectByName(name)
    for(const sign of [-1,1]){
      assert.ok(onPromenade(x+dx*half*sign,z+dz*half*sign))
      assert.equal(outdoor(x-dz*1.4*sign,z+dx*1.4*sign),false)
      assert.equal(fitsLake(x+dx*half*.75*sign,z+dz*half*.75*sign,Math.atan2(-dz,dx)),false)
    }
    for(let t=-half+.001;t<half;t+=.1){
      const u=x+dx*t,v=z+dz*t
      const height=inletHeight(u,v,.235)
      assert.ok(outdoor(u,v)&&!gardenBlocked(u,v,.235))
      assert.ok(!outdoor(u,v,.36,'bike'))
      ray.set(new T.Vector3(u,8,v),new T.Vector3(0,-1,0))
      const [hit]=ray.intersectObject(bridge)
      assert.ok(Math.abs(hit.point.y-height)<.01)
    }
    for(const t of [-2,0,2]){
      ray.set(new T.Vector3(x+dx*t,.09,z+dz*t),new T.Vector3(0,1,0))
      assert.ok(ray.intersectObject(bridge)[0].distance>2.8)
    }
  }
})

test('栈桥东段平直，南北两处登船台可以步行往返',()=>{
  const scene=new T.Scene()
  const court=buildSouthCourt(scene,{height:()=>0,blocked:()=>false})
  scene.updateMatrixWorld()
  for(const x of [1113.25,1132.25,1147.25,1150.25,1153.25,1163.25]){
    const ray=new T.Raycaster(new T.Vector3(x,6,1079),new T.Vector3(0,-1,0),0,6)
    assert.ok(Math.abs(ray.intersectObject(scene)[0].point.y-.79)<.002)
    assert.equal(court.height(x,1079,.79),.79)
  }
  for(let z=1073.3;z<1083.75;z+=.05){
    assert.ok(outdoor(1132,z,.235))
    assert.equal(court.height(1132,z,.79),.79)
    assert.equal(court.arrowY(1132,z,.79),.79)
  }
  assert.ok(!outdoor(1132,1084.1)&&!outdoor(1129.8,1083))
  assert.ok(!outdoor(1132,1083,.35,'bike'))
})

test('从南侧 04 号泊位经两座石拱桥划到西湾，再自动返航至南侧',()=>{
  const rowing=buildRowing(new T.Scene(),{value:0})
  const p={x:1132,z:1082.97,yaw:0,pitch:0,ground:.79}
  assert.ok(rowing.board(p))
  const {x,z}=bridgeFountainSite
  assert.equal(fitsLake(x,z,0),false)
  assert.equal(fitsLake(1195,1122,0),false)
  const step=(steer=0,drive=0,brake=false)=>{
    rowing.step(p,steer,drive,1/30,true,brake)
    if(!rowing.active)return
    assert.ok(fitsLake(p.x,p.z,p.yaw))
    const view=rowing.view(p)
    assert.ok(!bridgeBlocksBoat(view.x,view.z,.1))
  }
  for(const [x,z] of [[1132,1098],[1132,1124],[1125,1124],[1100,1124],
    [1096,1115],[1044,1120],[1013,1123],[984.4,1137.5],[948,1150],[922,1149],[887,1125],[885,1097]]){
    for(let i=0;i<550&&Math.hypot(x-p.x,z-p.z)>.72;i++){
      const turn=p.yaw-Math.atan2(p.x-x,p.z-z)
      const error=Math.atan2(Math.sin(turn),Math.cos(turn))
      step(error*2.4,Math.abs(error)<.2?-1:0)
    }
    assert.ok(Math.hypot(x-p.x,z-p.z)<.8,'blocked at '+[p.x,p.z]+' en route to '+[x,z])
    for(let j=0;j<30;j++)step(0,0,true)
  }
  rowing.action(p,(_,action)=>action(),()=>{})
  for(let i=0;rowing.active&&i<4000;i++)step()
  assert.ok(!rowing.active&&p.x===1132&&p.z===1082.97&&p.ground===.79)
})
