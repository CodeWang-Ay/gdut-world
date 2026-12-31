import test from 'node:test'
import assert from 'node:assert/strict'
import {combineDocks,createDock,fitsHull} from '../packages/vehicles/rowingDock.mjs'
import {modelAPI} from '../campuses/longdong/src/mesh.mjs'
import {makeNavigation} from '../campuses/longdong/src/navigation.mjs'
import {modelAPI as jieyangModel} from '../campuses/jieyang/src/mesh.mjs'

function near(actual,expected){
  assert.ok(Math.abs(actual-expected)<1e-5,actual+' ≠ '+expected)
}

test('a default dock keeps its original north-facing boarding and camera positions',()=>{
  const dock=createDock({x:10,z:30,name:'南岸'})
  assert.equal(dock.name,'南岸')
  assert.equal(dock.yaw,0)
  assert.deepEqual(dock.dockStop,[10,31.15,0,-.24])
  assert.deepEqual(dock.dockTarget,[10,1,28.8])
  assert.deepEqual(dock.berths.map(b=>b.x),[6.85,10,13.15])
  for(const b of dock.berths){
    assert.equal(b.x,b.landX)
    assert.equal(b.z,27.6)
    assert.equal(b.landZ,31.15)
    assert.equal(b.ground,.29)
  }
})

test('rotated decks, on-foot access, signs and hull clearance agree in world coordinates',()=>{
  // Place each test deck on open water, so dry ground cannot hide a broken walkway.
  for(const yaw of [0,Math.PI,Math.PI/2,-Math.PI/2,.61]){
    const dock=createDock({x:-84,z:-12,name:'湖畔',yaw,dockHeight:.37})
    const api=modelAPI()
    dock.buildDock(api)
    const scene=api.finish(),nav=makeNavigation(scene)
    const s=Math.sin(yaw),c=Math.cos(yaw)
    const p=nav.spawn([-84+18*s,-12+18*c,yaw,0])
    const [tx,tz,heading]=dock.dockStop
    assert.equal(heading,yaw)
    near(dock.dockTarget[0],-84-1.2*s)
    near(dock.dockTarget[2],-12-1.2*c)
    assert.ok(dock.blocksDock(p.x,p.z))
    assert.equal(dock.boardingPlace(p),-1)
    nav.move(p,tx-p.x,tz-p.z)
    assert.equal(dock.boardingPlace(p),1)
    const clear=([x,z],r)=>!dock.blocksDock(x,z,r)
    for(const [i,b] of dock.berths.entries()){
      nav.move(p,b.landX-p.x,b.landZ-p.z)
      near(p.x,b.landX)
      near(p.z,b.landZ)
      near(p.y,b.ground)
      assert.equal(dock.boardingPlace(p),i)
      assert.equal(dock.boardingPlace({...p,ground:0}),-1)
      assert.equal(b.yaw,yaw)
      near(b.x,b.landX-3.55*s)
      near(b.z,b.landZ-3.55*c)
      assert.ok(fitsHull(b.x,b.z,b.yaw,clear))
      assert.ok(!fitsHull(b.x+.4*s,b.z+.4*c,b.yaw,clear))
      const [sign,back]=scene.userData.labels.slice(2+i*2,4+i*2)
      near(Math.cos(back.a+yaw),-1)
      assert.equal(back.bg,sign.bg)
      near(Math.cos(sign.a+yaw),1)
      near(sign.x,b.landX-1.04*c-1.034*s)
      near(sign.z,b.landZ+1.04*s-1.034*c)
    }
  }
})

test('three docks share fleet slots while retaining independent heights, labels and collision areas',()=>{
  const south=createDock({x:0,z:35,name:'南岸'})
  const north=createDock({x:0,z:-35,name:'北岸',yaw:Math.PI,firstNumber:4,dockHeight:.82})
  const west=createDock({x:-40,z:0,name:'西岸',yaw:-Math.PI/2,firstNumber:7,sign:'西岸登船处'})
  const lake=combineDocks([south,north,west])
  assert.equal(lake.dockStop,south.dockStop)
  assert.equal(lake.dockTarget,south.dockTarget)
  near(north.berths[0].x,3.15)
  assert.deepEqual(lake.stations,['南岸','南岸','南岸','北岸','北岸','北岸','西岸','西岸','西岸'])
  for(const [i,{landX:x,landZ:z,ground}] of lake.berths.entries()){
    assert.equal(lake.boardingPlace({x,z,ground}),i)
    assert.ok(lake.blocksDock(x,z,.72))
  }
  assert.equal(lake.boardingPlace({x:0,z:0,ground:.29}),-1)
  assert.ok(!lake.blocksDock(0,0,.72))
  const api=jieyangModel()
  lake.buildDock(api)
  const scene=api.finish()
  assert.equal(scene.children.length,3)
  assert.deepEqual(scene.userData.labels.map(l=>l.text),[
    '南岸划船码头','南岸','01 登船','01 泊位','02 登船','02 泊位','03 登船','03 泊位',
    '北岸划船码头','北岸','04 登船','04 泊位','05 登船','05 泊位','06 登船','06 泊位',
    '西岸登船处','西岸','07 登船','07 泊位','08 登船','08 泊位','09 登船','09 泊位'
  ])
})
