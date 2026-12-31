import assert from 'node:assert/strict'
import test from 'node:test'
import {campus} from '../campuses/jieyang/src/campus.mjs'
import {makeNavigation,stops} from '../campuses/jieyang/src/navigation.mjs'
import {at} from '../campuses/jieyang/src/plan.mjs'
import {berths,boardingPlace,docks,dockStop,dockTarget,fitsLake,stations} from '../campuses/jieyang/src/rowingDock.mjs'

const model=campus(),nav=makeNavigation(model)
const paths=[
  [at(865,712),at(899,716),at(943,713),stops.library],
  [at(1001,499),at(1027,485),stops.tower,at(1054,471),stops.teach2],
  [at(830,503),stops.conference]
]
function walk(p,[x,z]){
  nav.move(p,x-p.x,z-p.z)
  assert.ok(Math.hypot(p.x-x,p.z-z)<.01,'步道受阻 '+[x,z])
}

test('揭阳 · 图书馆、景观塔、会议中心与各自码头之间可双向步行',()=>{
  assert.equal(docks.length,3)
  assert.equal(dockStop,docks[0].dockStop)
  assert.equal(dockTarget,docks[0].dockTarget)
  for(const [i,dock] of docks.entries()){
    const p=nav.spawn(dock.dockStop)
    assert.equal(boardingPlace(p),3*i+1)
    for(const point of paths[i])walk(p,point)
    assert.equal(boardingPlace(p),-1)
    for(const point of paths[i].slice(0,-1).reverse())walk(p,point)
    walk(p,dock.dockStop)
    for(const [j,b] of dock.berths.entries()){
      walk(p,[b.landX,b.landZ])
      assert.ok(Math.abs(p.y-b.ground)<.01)
      assert.equal(boardingPlace(p),3*i+j)
      assert.equal(boardingPlace({...p,y:0}),-1)
      assert.equal(stations[3*i+j],dock.name)
    }
  }
})

test('揭阳 · 九个船位的登船牌与实际泊位一致，进出水面畅通且船头不能穿过甲板',()=>{
  assert.equal(berths.length,9)
  const signs=model.userData.labels.filter(l=>l.text.endsWith(' 登船'))
  assert.equal(signs.length,berths.length)
  for(const [i,{x,z,yaw,landZ}] of berths.entries()){
    const sign=signs.find(l=>l.text==='0'+(i+1)+' 登船')
    assert.ok(sign&&Math.abs(sign.x-x)<1.5&&Math.abs(sign.z-landZ)<1.5)
    assert.equal(nav.level(x,z),null)
    const dir=i<3?-1:1
    assert.equal(yaw,i<3?0:Math.PI)
    for(let k=0;k<=50;k++){
      assert.ok(fitsLake(x,z+dir*k/10,yaw))
      assert.ok(fitsLake(x,z+dir*k/10,yaw+Math.PI))
    }
    assert.ok(!fitsLake(x,z-dir*.45,yaw))
    assert.ok(!fitsLake(x,z-dir*.45,yaw+Math.PI))
    assert.ok(fitsLake(x,z-dir*.45,yaw+Math.PI/2))
  }
})
