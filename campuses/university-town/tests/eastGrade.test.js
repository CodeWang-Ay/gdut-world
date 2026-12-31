import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {teachingNodes as q} from '../src/teachingRoads.js'
import {eastNodes as j} from '../src/eastRoads.js'
import {crossingHeight as height,slopeCaption} from '../src/eastGrade.js'
import {residenceHeight} from '../src/eastBridges.js'
import {buildRides} from '../src/rides.js'

function grade(path,dir){
  const start=height(...path[0])
  let previous=start
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i]
    const n=Math.ceil(Math.hypot(u-x,v-z)/.15)
    for(let k=1;k<=n;k++){
      const h=height(x+(u-x)*k/n,z+(v-z)*k/n)
      const change=dir*(h-previous)
      assert(change>=-1e-7&&change<.012,'unexpected grade near '+path[i])
      previous=h
    }
  }
  assert(dir*(previous-start)>.3)
}

test('two uphill streets crest independently and four downhill stretches meet at the underpass',()=>{
  const eastCrest=[1050,263]
  grade([j.n6,j.midWest,j.n5],1)
  grade([j.n7,j.eightWest,eastCrest],1)
  grade([j.n5,j.n4,j.westLower,j.southWest,j.southTurn,j.n3],-1)
  grade([eastCrest,j.n8,j.east45,j.n9,j.southCorner,j.southReturn],-1)
  grade([j.n3,j.n10],-1)
  grade([j.southReturn,j.n10],-1)
  for(const point of [j.n6,j.n7,j.n10,[898.45,278],[1059.5,265],[1000,352]])
    assert.equal(height(...point),0)
})

test('walking off either cross street reaches level ground before the bridge collision boundary',()=>{
  for(const z of [j.n8[1],j.east45[1]]){
    let h=height(1050,z)
    for(let x=1050.18;x<=1068;x+=.18){
      assert.equal(residenceHeight(x,z,h),undefined)
      const y=height(x,z)
      assert(Math.abs(h-y)<.035)
      h=y
    }
    assert.equal(h,0)
  }
})

test('the vehicle and the location caption follow the same grade in both directions',()=>{
  const group=new Group(),rides=buildRides(group)
  for(const [x,z,yaw] of [[912,198,Math.PI],[1050,211,Math.PI],[910,275,0],[1050,297,0],[945,346,Math.PI/2],[1021,347,-Math.PI/2],[q.qCross[0],812,0],[q.qCross[0],682,0]]){
    for(const dir of [1,-1]){
      const p={x,z,yaw:yaw+(dir<0?Math.PI:0),pitch:0,ground:0}
      assert(rides.mount('car',p))
      assert.equal(p.ground,height(x,z))
      assert(group.getObjectByName('奥迪 A5 Sportback').rotation.x*dir>0)
      assert(slopeCaption(p).endsWith(dir>0?'上坡':'下坡'))
      rides.reset()
    }
  }
})

test('求是路 descends straight from 知行大道 to 工一 and levels out under the plaza',()=>{
  const [x]=q.qCross
  grade([q.qCross,q.qHall,q.qFirst],-1)
  for(const z of [766,841,917,997]){
    for(const side of [-1,1]){
      assert.equal(height(x+side*6,z),0)
      assert.equal(height(x,z),height(x+side*3.75,z))
    }
  }
  for(const point of [q.qFirst,q.qSouth,q.qCourt,q.qEnd,q.drive,[1307.5,720],[1285,688]])
    assert.equal(height(...point),0)
})

test('工学馆三条横路与求是路等高衔接，两车道平缓降到庭院地面',()=>{
  for(const [,z] of [q.qEng4,q.qEng3,q.qEng2])for(const dz of [-3,0,3]){
    const x=q.qHall[0],v=z+dz
    assert.equal(height(x,v),height(x+4,v))
    assert.equal(height(x+31,v),0)
    let last=height(x,v)
    for(let u=x;u<x+32;u+=.1){
      const h=height(u,v)
      assert(h<=last+1e-8&&last-h<.008)
      last=h
    }
  }
})
