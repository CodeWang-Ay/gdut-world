import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {outdoor} from '../src/campus.js'
import {inPond} from '../src/campusPlan.js'
import {buildCultureDistrict} from '../src/cultureDistrict.js'
import {buildFlightCollision} from '../src/flightCollision.js'
import {buildGymDeck} from '../src/gymDeck.js'
import {buildSportsFence} from '../src/sportsFence.js'
import {resolveSkydiveLanding,skydiveGround} from '../src/skydiveLanding.js'

// Use the same order as campus.walkHeight around the north track.
const scene=new Group(),gym=buildGymDeck(scene),district=buildCultureDistrict(scene),fence=buildSportsFence(scene)
const campus={
  walkHeight(x,z,h=0,r=.235){
    const deck=gym.height(x,z,h,r)
    if(deck!==undefined)return deck
    if(!outdoor(x,z,r,null,h)||fence.blocked(x,z,r))return null
    return district.height(x,z,h,r)
  }
}
const world={traceFlight:buildFlightCollision(scene).trace}
const openSky={traceFlight:()=>1}

test('北田径场靶心和四周落地后原地步行，保持朝向',()=>{
  for(const dx of [-24,0,24])for(const dz of [-38,0,38]){
    const x=748+dx,z=528+dz
    const ground=skydiveGround(campus,x,z)
    assert.equal(ground,.057)
    const impact=Object.freeze({x,y:ground,z,yaw:1.3})
    assert.deepEqual(resolveSkydiveLanding(campus,world,impact),
      {area:'campus',x,z,ground,yaw:1.3,pitch:-.16})
  }
})

test('跳高垫、灯杆、看台、南廊和椰树下方改在附近露天可走位置恢复',()=>{
  for(const [x,z,y] of [[748,571.7,.85],[780,593,24],[700,532,15],[735,606,7.2],[988.4,539,8]]){
    const at=resolveSkydiveLanding(campus,world,{x,y,z,yaw:-1})
    const distance=Math.hypot(at.x-x,at.z-z)
    assert(distance>0&&distance<=20,[x,z,distance].join(','))
    assert.equal(campus.walkHeight(at.x,at.z,at.ground),at.ground)
    assert.equal(world.traceFlight({...at,y:120},0,at.ground+1.62-120,0),1)
  }
})

test('湖面高度与水景一致，落水后改在近岸恢复',()=>{
  const bank={walkHeight:(x,z)=>inPond(x,z)?null:0}
  for(const [x,z,y] of [[1130,1040.5,.09],[580,80,.035]]){
    assert.equal(skydiveGround(bank,x,z),y)
    const at=resolveSkydiveLanding(bank,openSky,{x,y,z,yaw:0})
    assert(!inPond(at.x,at.z))
    assert(Math.hypot(at.x-x,at.z-z)<=120)
    assert.equal(at.ground,0)
  }
})

test('不可步行的坡地仍有正确碰地高度，失效坐标与无可用落点回到北田径场',()=>{
  const blocked={walkHeight:()=>NaN}
  assert.equal(skydiveGround(blocked,626,344),7.2)
  assert.equal(skydiveGround(blocked,920,880),4.2)
  assert.equal(skydiveGround(blocked,NaN,Infinity),0)
  for(const x of [900,NaN]){
    const at=resolveSkydiveLanding(blocked,openSky,{x,y:NaN,z:565,yaw:NaN})
    assert.deepEqual(at,{area:'campus',x:748,z:528,ground:.057,yaw:0,pitch:-.16})
    assert.equal(campus.walkHeight(at.x,at.z),at.ground)
  }
})
