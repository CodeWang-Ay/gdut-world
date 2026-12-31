import test from 'node:test'
import assert from 'node:assert/strict'
import {campus} from '../campuses/longdong/src/campus.mjs'
import {makeNavigation,stops} from '../campuses/longdong/src/navigation.mjs'
import {docks,berths,boardingPlace,fitsLake} from '../campuses/longdong/src/rowingDock.mjs'

const model=campus(),nav=makeNavigation(model)

// Use the rendered triangles and the walker's normal step height. A walk
// that slides along a railing instead of reaching a waypoint must fail.
function walk(path){
  const p=nav.spawn([...path[0],0,0])
  for(const [x,z] of path){
    nav.move(p,x-p.x,z-p.z)
    assert.ok(Math.hypot(p.x-x,p.z-z)<.01,'步道受阻 '+[p.x,p.z]+' → '+[x,z])
  }
  return p
}

test('洞平湖 · 三个码头的九个船位分别与岸上步道双向相通',()=>{
  assert.deepEqual(docks.map(d=>d.name),['南岸码头','北岸栈道码头','水上餐厅码头'])
  assert.deepEqual([stops.rowing,stops.rowingNorth,stops.rowingCanteen],docks.map(d=>d.dockStop))
  const approaches=[[-82.5,71],[-102,-81],[-19,49]]
  const labels=model.userData.labels.map(l=>l.text)
  for(const [index,dock] of docks.entries()){
    assert.equal(dock.berths.length,3)
    const centre=dock.dockStop.slice(0,2)
    for(const [i,b] of dock.berths.entries()){
      const slot=index*3+i
      assert.ok(labels.includes('0'+(slot+1)+' 登船'))
      const path=[approaches[index],centre,[b.landX,b.landZ]]
      const arrival=walk(path)
      assert.ok(Math.abs(arrival.y-b.ground)<.01)
      assert.equal(boardingPlace(arrival),slot)
      assert.equal(boardingPlace({...arrival,ground:0}),-1)
      assert.equal(boardingPlace(walk(path.toReversed())),-1)
    }
  }
})

test('洞平湖 · 北岸栈道东西贯通，能步行上山，也能沿水上餐厅向东走',()=>{
  for(const path of [
    [[-117,-79],[-86,-70]],
    [[-102,-66.15],[-102,-74.645],[-117,-79],[-159,-82],[-178,-73],[-181,-71.5]],
    [[-102,-66.15],[-102,-81],[-102,-98],stops.garden.slice(0,2)],
    [[-19,38.15],[-19,49],[-4,35],[4,32],[15,31],[22,25],[30,24],[38,18]]
  ]){
    walk(path)
    walk(path.toReversed())
  }
  // The openings are local, not a removal of the entire guardrail.
  const p=nav.spawn([-110,-77,0,0])
  nav.move(p,0,-6)
  assert.ok(p.z>-79)
})

test('洞平湖 · 船能正向离泊、倒回、在水中掉头，不能穿入码头或栈道',()=>{
  for(const b of berths){
    assert.equal(nav.level(b.x,b.z),null)
    const direction=Math.cos(b.yaw)
    assert.ok(!fitsLake(b.x,b.z+.2*direction,b.yaw))
    assert.ok(!fitsLake(b.landX,b.landZ,b.yaw))
    for(let i=0;i<=80;i++){
      const z=b.z-i*.1*direction
      assert.ok(fitsLake(b.x,z,b.yaw))
      assert.ok(fitsLake(b.x,z,b.yaw+Math.PI))
    }
    for(let i=0;i<24;i++)assert.ok(fitsLake(b.x,b.z-8*direction,i*Math.PI/12))
  }
  assert.ok(!fitsLake(-102,-74.645,Math.PI))
})
