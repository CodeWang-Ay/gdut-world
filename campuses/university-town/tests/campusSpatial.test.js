import test from 'node:test'
import assert from 'node:assert/strict'
import {inside,inPond,ponds,segments,project,nearestLane,nearbyRoads,nearbyPaths,paths,onRingRoad,ringSegments} from '../src/campusPlan.js'

test('湖岸顶点、边缘和两侧的水域判定与完整多边形测试一致',()=>{
  function check(x,z){
    assert.equal(inPond(x,z),ponds.some(poly=>inside(x,z,poly)),[x,z].join(','))
  }
  for(const poly of ponds)for(const [i,[x,z]] of poly.entries()){
    const [u,v]=poly[(i+1)%poly.length]
    check(x,z)
    for(const delta of [-1e-7,0,1e-7])check((x+u)/2+delta,(z+v)/2-delta)
  }
})

test('道路索引在路口、网格边沿和远离道路的位置保持原有最近路段及并列优先级',()=>{
  function check(x,z){
    let best={d:Infinity}
    for(const s of segments){
      const point=project(x,z,s)
      if(point.d<best.d||point.d===best.d&&s.ring&&s.width>best.s.width)best={...point,s}
    }
    const indexed=nearestLane(x,z)
    assert.equal(indexed.s,best.s)
    assert.equal(indexed.d,best.d)
  }
  for(const s of segments){
    check(s.x,s.z)
    assert.ok(nearbyRoads((s.x+s.u)/2,(s.z+s.v)/2).includes(s))
  }
  for(let x=-64;x<=1920;x+=64)for(let z=-64;z<=1280;z+=64)check(x,z)
})

test('步道索引保留所有种植退距，环路大范围搜索仍检查完整路网',()=>{
  for(const path of paths)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i]
    for(const r of [3.1,12,25]){
      const nearby=nearbyPaths((x+u)/2-r,(z+v)/2,r)
      assert.ok(nearby.some(s=>s.x===x&&s.z===z&&s.u===u&&s.v===v))
    }
  }
  for(let x=0;x<=1800;x+=64)for(let z=0;z<=1260;z+=64){
    for(const r of [-.9,-10,-55]){
      const expected=ringSegments.some(s=>project(x,z,s).d<=s.width/2+2-r)
      assert.equal(onRingRoad(x,z,r),expected)
    }
  }
})
