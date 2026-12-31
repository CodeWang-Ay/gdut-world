import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildFlightCollision} from '../src/flightCollision.js'
import {trackAccessName,trackLandingHeight} from '../src/trackAccess.js'
import {westLandingHeight,westCourtName} from '../src/gymWest.js'
import {buildGymDeck} from '../src/gymDeck.js'
import {buildCultureDistrict} from '../src/cultureDistrict.js'
import {buildSportsFence} from '../src/sportsFence.js'
import {tennisRows,tennisWidth} from '../src/campusPlan.js'
import {outdoor} from '../src/campus.js'

const scene=new Group(),gym=buildGymDeck(scene),district=buildCultureDistrict(scene),fence=buildSportsFence(scene)
function follow(points,y=0){
  for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[u,v]=points[j],n=Math.ceil(Math.hypot(u-x,v-z)/.13)
    for(let i=0;i<=n;i++){
      const a=x+(u-x)*i/n,b=z+(v-z)*i/n
      let next=gym.height(a,b,y,.235)
      if(next===undefined){
        assert(outdoor(a,b)&&!fence.blocked(a,b,.235),'obstacle '+[a,b])
        next=district.height(a,b,y)
      }
      assert(next!==null&&Math.abs(next-y)<.24,'step '+[a,b,y,next])
      y=next
    }
  }
  return y
}
const stair=[[629,547],[629,549],[608,549],[608,512]]
test('gym stairs reach both stand openings and the track at ground level',()=>{
  for(const [z,aisle] of [[512,496],[552,568]]){
    const descent=aisle===496?[[703.5,496],[703.5,522],[705.8,522],[705.8,532],[719,532]]:[[691.55,595.25],[719,595.25]]
    const path=[...stair,[670,512],[670,535],[683,535],[683,z],[691.55,z],[691.55,aisle],...descent]
    assert.equal(follow(path),.057)
    assert.equal(follow(path.reverse(),.057),0)
  }
})
test('pool promenade turns into the G-end bridge and both halves of the divided stair',()=>{
  for(const z of [595.25,597.75]){
    const path=[[683,552],[683,606],[691.55,606],[691.55,z],[712,z]]
    assert.equal(follow(path,7.2),.057)
    assert.equal(follow(path.reverse(),.057),7.2)
    assert.equal(follow([[683,z],[699.75,z]],7.2),3.6)
  }
  assert.equal(gym.height(699.75,596.5,3.6,.235),null)
  assert.equal(gym.height(699.75,594.12,3.6,.235),null)
  assert.equal(gym.height(699.75,595.25,0,.235),null)
  assert.equal(gym.height(693,600,7.2,.235),null)
})
test('the bend stair joins the roof to the track and the half landing opens onto the gallery',()=>{
  const toRoof=[[712,595.25],[691.55,595.25],[691.55,606],[759,606],[759,602],[767.1,602],[767.1,601]]
  const toField=[[767.1,600],[756,600]]
  const toGallery=[[767.1,607.4],[681,607.4],[671,607.4]]
  assert.equal(follow(toRoof,.057),3.6)
  for(const [path,y] of [[toRoof.concat(toField),.057],[toRoof.concat(toGallery),0],
    [[...toField].reverse().concat(toGallery),0]]){
    assert.equal(follow(path,.057),y)
    assert.equal(follow(path.reverse(),y),.057)
  }
  assert.equal(gym.height(764,601,3.6,.235),null)
  assert.equal(gym.height(765,604,3.6,.235),null)
  assert.equal(gym.height(767.1,603,7.2,.235),null)
  for(let i=0;i<=180;i++){
    const a=i*Math.PI/180,x=748+33.04*Math.cos(a),z=567.4+33.04*Math.sin(a)
    assert.equal(gym.height(x,z,.057,.235),undefined)
  }
})
test('flying can land on the two flights, bridge and roof without falling to the arcade',()=>{
  const fly=buildFlightCollision(scene)
  for(const [x,z,label] of [[696,595.25,'G 区外梯'],[683,573,'西南连桥'],[763,600,'弯道楼梯'],[763,602,'弯道楼梯'],[742,606]]){
    const h=trackLandingHeight(x,z,30)
    assert(h>0)
    assert.equal(gym.height(x,z,h),h)
    if(label)assert(trackAccessName(x,z,h).endsWith(label))
    const pose={x,z,y:30}
    fly(pose,0,h+1.62-pose.y,0)
    assert(Math.abs(pose.y-h-1.62)<.001)
    assert.equal(trackLandingHeight(x,z,h-.4),0)
  }
  assert.equal(district.height(705.4,600.5,.057),null)
  assert.equal(district.height(716,593,.057),.057)
})
test('the north footbridge and level east apron return to the gym stair',()=>{
  const path=[[644,396],[626,396],[626,510],[655,510],[655,544],[671,544],[671,606],[777,606],[671,606],
    [671,596],[659,596],[659,556],[563,556],[563,549],[629,549]]
  assert.equal(follow(path),0)
  assert.equal(follow(path.reverse()),0)
})
test('the west gate opens under the seats, and the road runs under the deck',()=>{
  assert.equal(follow([[629,547],[629,558],[681,558],[683,559.45],[716,559.45]]),.057)
  assert.equal(follow([[658,446],[658,558],[570,558]]),0)
  assert.equal(gym.height(570,580,0,.235),null)
})
test('pool fences, water and equipment room walls block walking, doors are open',()=>{
  for(const x of [591,637])for(const z of [583,602])assert.equal(gym.height(x,z,0,.235),null)
  assert.equal(gym.height(611,608.8,0,.235),null)
  assert.equal(follow([[605.55,612],[605.55,605]]),0)
})
test('track south wing has an independent second floor above rooms and the south gate',()=>{
  const path=[[671,607.4],[681,607.4],[781,607.4]]
  assert.equal(follow(path),3.6)
  assert.equal(follow(path.reverse(),3.6),0)
  assert.equal(follow([[735,612],[735,602]]),.057)
  for(const x of [687.55,707.55,747.55,767.55])follow([[x,612],[x,606],[x,612]])
  assert.equal(follow([[681,607.4],[781,607.4]],7.2),7.2)
  for(const x of [690,735,770]){
    assert.equal(gym.height(x,609,3.6,.235),null)
    assert.equal(gym.height(x,604.6,3.6,.235),null)
    assert(!fence.blocked(x,611))
  }
  assert(!fence.blocked(680,607.4))
})
test('three stepped tennis banks have separate gates on the common east fence',()=>{
  assert.deepEqual(tennisRows.map(row=>row[2]/tennisWidth),[3,3,4])
  for(const [x,z,w] of tennisRows){
    assert.equal(x+w/2,482)
    assert.equal(follow([[490,z+3.3],[x-w/2+3,z+3.3]]),0)
    assert.equal(gym.height(482,z-3,0,.235),null)
    for(let u=x-w/2+tennisWidth/2;u<x+w/2;u+=tennisWidth)
      assert.equal(gym.height(u,z,0,.235),null)
  }
})
test('three west stairs connect the street, both ends of the court circuit and the hall promenade',()=>{
  const west=[[492.25,545],[492.25,534],[495,534],[495,543],[507,543],[507,547.4]]
  const south=[[490,547.4],[507,547.4]]
  const hall=[[507,547.4],[525,547.4],[525,543],[521,543],[521,465],[608,465],[608,543]]
  for(const [route,base,top] of [[west,0,3.6],[south,0,3.6],[hall,3.6,7.2]]){
    assert.equal(follow(route,base),top)
    assert.equal(follow(route.toReversed(),top),base)
  }
  assert.equal(gym.height(518,548.5,5.4),null) // divider
  assert.equal(gym.height(492.25,540,0),null)
  assert.equal(gym.height(493,540,3.6),null)
})
test('both lanes of the west stair lead straight onto the pool promenade, with a passage below',()=>{
  for(const z of [547.4,549.6,550.55]){
    const route=[[507,z],[580,z],[580,557]]
    assert.equal(follow(route,3.6),7.2)
    assert.equal(follow(route.toReversed(),7.2),3.6)
  }
  assert.equal(follow([[510,548.5],[580,548.5]]),0)
  assert.equal(gym.height(548,550.9,7.2),null) // outer rail
  assert.equal(gym.height(548,551.4,7.2),null)
  assert.equal(westLandingHeight(548,549,4),0)
})
test('the last tread is flush with the rendered deck and no rail cuts across the walkway',()=>{
  const deck=scene.getObjectByName('体育馆 · 架空连廊')
  deck.updateMatrixWorld(true)
  const down=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  for(const x of [521.98,522.02,528.1,550,572.98,573.02]){
    down.ray.origin.set(x,9,549.6)
    const [hit]=down.intersectObject(deck)
    assert(hit&&Math.abs(hit.point.y-7.2)<.01,'deck surface at x='+x)
  }
  const along=new Raycaster(new Vector3(521.9,7.2+1.06,549.6),new Vector3(1,0,0),0,54)
  assert.equal(along.intersectObject(deck).length,0)
})
test('the sunken courts have a walkable rim, stepped aisles and an open lower passage',()=>{
  assert.equal(follow([[494,504],[494,464],[522.35,464],[522.35,543],[495,543],[495,504],[522.35,504]],3.6),3.6)
  for(const z of [478,491,518,529]){
    const cross=[[494,z],[509,z],[522.35,z]]
    assert.equal(follow(cross,3.6),3.6)
    assert.equal(follow(cross.toReversed(),3.6),3.6)
    assert.equal(follow(cross.slice(0,2),3.6),0)
  }
  assert.equal(follow([[509,463],[509,472],[516.5,472],[516.5,492],[514,492],[514,533]],3.6),0)
  assert.equal(gym.height(515,466,3.6),null)
  assert.equal(gym.height(509,484.5,0),null)
  assert.equal(gym.height(496,481,3.6),null)
  assert.equal(gym.height(511,502,0),null)
  assert.equal(gym.height(510,485,7.2),null)
  assert.equal(gym.height(501,483,7.2),null)
  assert.match(westCourtName(509,490,0),/下沉网球场/)
  assert.match(westCourtName(509,524,0),/下沉篮球场/)
})
test('flying can land directly on either court, the bridge, and each of the three exterior stairs',()=>{
  const fly=buildFlightCollision(scene)
  for(const [x,z,expected] of [[509,490,0],[509,524,0],[510,504,3.6],[492.25,540,1.8],
    [497,548,1.8],[518,547,5.4],[525,549,7.2],[521,510,7.2],[498,518,1.8],
    [528,549,7.2],[548,549,7.2],[573,549,7.2],[580,549,7.2]]){
    const h=westLandingHeight(x,z,30)
    assert.equal(h,expected)
    assert.equal(gym.height(x,z,h),h||undefined)
    const pose={x,z,y:30}
    fly(pose,0,h+1.62-pose.y,0)
    assert(Math.abs(pose.y-h-1.62)<.001,'blocked from above '+[x,z,pose.y])
  }
  assert.equal(westLandingHeight(514,504,1.7),0)
})
test('both stair wells and the ground-level pool aisle remain accessible',()=>{
  assert.equal(follow([[652,540.5],[630,540.5],[630,469.5],[652,469.5]]),0)
  assert.equal(gym.height(642,540.5,7.2,.235),null)
  assert.equal(follow([[620,607],[620,601],[614,601],[614,561]]),0)
})
test('the pool frontage and track portal protect the edge without cutting the promenade',()=>{
  for(const x of [584,599,629,647])assert.equal(gym.height(x,608.8,0),null)
  for(const x of [723,728]){
    assert.equal(gym.height(x,609.25,0),null)
    assert.equal(gym.height(x,608.6,7.2),null)
  }
  assert.equal(gym.height(615,608.53,3.6),null)
  assert.equal(follow([[580,606],[660,606]],3.6),3.6)
  assert.equal(follow([[660,606],[780,606]],7.2),7.2)
  assert.equal(follow([[621,611],[621,601]]),0)
  assert.equal(follow([[655,611],[655,604]]),0)
  assert.equal(follow([[671,612],[671,603],[671,565]]),0)
  assert.equal(gym.height(664,608.78,0),null)
  const globe=scene.getObjectByName('北田径场 · 银色球雕')
  assert(globe.position.y>11&&globe.position.z>603&&globe.position.z<609)
})
test('the stand and the south gallery share a level deck along the east side of the pools',()=>{
  for(const x of [659,665,670,671,680,683]){
    const path=[[x,544],[x,606],[691,606]]
    assert.equal(follow(path,7.2),7.2)
    assert.equal(follow(path.reverse(),7.2),7.2)
  }
  for(const z of [548,552,558,564,580,594,596,598,601,604]){
    assert.equal(follow([[z<560?653:658,z],[685,z]],7.2),7.2)
  }
  assert.equal(follow([[671,606],[671,552],[691.55,552]],7.2),7.2)
  assert.equal(gym.height(656.9,582,7.2),null)
  assert.equal(gym.height(657.1,596,7.2),null)
  assert.equal(gym.height(661.9,596,3.6),null)
  assert.equal(gym.height(671.85,526.5,7.2),null)
})
test('the new apron leaves a paved, passable undercroft and the west gate open',()=>{
  assert.equal(follow([[671,612],[671,558],[681,558],[683,559.45],[716,559.45]]),.057)
  for(const x of [666,676]){
    assert.equal(gym.height(x,578,0),null)
    assert.equal(gym.height(x,578,7.2),7.2)
  }
})

test('泳池连廊绕双池一周保持低一层，西侧楼梯接上体育馆平台',()=>{
  const loop=[[575,562],[655,562],[655,606],[575,606],[575,562]]
  const covered=[[575,556],[660,556],[660,606],[655,606]]
  for(const path of [loop,covered]){
    assert.equal(follow(path,3.6),3.6)
    assert.equal(follow(path.toReversed(),3.6),3.6)
  }
  const west=[[563,562],[575,562]]
  assert.equal(follow(west,7.2),3.6)
  assert.equal(follow(west.toReversed(),3.6),7.2)
  const deck=scene.getObjectByName('体育馆 · 架空连廊')
  deck.updateMatrixWorld(true)
  // A passable height map must also have clear openings in the actual rails.
  for(const [[x,z],[u,v]] of loop.slice(1).map((end,i)=>[loop[i],end])){
    const direction=new Vector3(u-x,0,v-z)
    const distance=direction.length()
    const along=new Raycaster(new Vector3(x,3.6+1.06,z),direction.normalize(),0,distance)
    assert.equal(along.intersectObject(deck).length,0,'rail across '+[x,z,u,v])
  }
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  for(let i=0;i<=20;i++){
    ray.ray.origin.set(566+.35*i,7.2+1.62-i*.18,562)
    assert(ray.intersectObject(deck)[0].distance>1.4,'clear west stair at step '+i)
  }
  for(const [x,z] of [[575,565],[591,562],[648,606],[655,573],[655,606]]){
    assert.equal(gym.height(x,z,7.2),null)
    assert.equal(gym.height(x,z,3.6),3.6)
    assert.equal(trackAccessName(x,z,3.6),'游泳池 · 二楼连廊')
  }
  assert.equal(gym.height(657.44,571.5,3.6),null)
  assert.equal(gym.height(657.44,571.5,7.2),7.2)
  assert.equal(gym.height(575,559.56,3.6),null)
  assert.equal(gym.height(575,559.56,7.2),7.2)
  for(const z of [567,600])assert.equal(gym.height(652.26,z,0),null)
})

test('泳池东侧上下层护栏连续，平台上没有横穿的楼梯扶手',()=>{
  const deck=scene.getObjectByName('体育馆 · 架空连廊')
  deck.updateMatrixWorld(true)
  for(const [edge,y] of [[657,7.2],[662,3.6]]){
    const across=new Raycaster(new Vector3(edge-1,y+1.06,596),new Vector3(1,0,0),0,2)
    assert(across.intersectObject(deck).some(hit=>Math.abs(hit.point.x-edge)<.05))
  }
  const along=new Raycaster(new Vector3(659,8.26,593),new Vector3(0,0,1),0,6)
  assert.equal(along.intersectObject(deck).length,0)
})

test('泳池柱廊上下层分别着陆，双池中间仅保留地面通道',()=>{
  const deck=scene.getObjectByName('体育馆 · 架空连廊')
  deck.updateMatrixWorld(true)
  const fly=buildFlightCollision(scene)
  for(const [x,z,start,h] of [
    [591,556,20,7.2],[591,556,6,3.6],[660,580,20,7.2],[660,580,6,3.6],
    [591,562,20,3.6],[575,582,20,3.6],[655,580,20,3.6],[648,606,20,3.6],
    [569.5,562,20,5.4],[665.5,596,20,7.2],[660,596,20,7.2],[660,596,6,3.6]
  ]){
    const ray=new Raycaster(new Vector3(x,start,z),new Vector3(0,-1,0))
    const [hit]=ray.intersectObject(deck)
    assert(hit&&Math.abs(hit.point.y-h)<(h===5.4?.19:.02),'deck at '+[x,z,start])
    assert.equal(trackLandingHeight(x,z,start),h)
    assert.equal(gym.height(x,z,h),h)
    const pose={x,z,y:start}
    fly(pose,0,h+1.62-start,0)
    assert(Math.abs(pose.y-h-1.62)<.001,'landing at '+[x,z,start])
  }
  assert.equal(follow([[607.5,565],[607.5,601]]),0)
  for(const z of [568,578,590,601]){
    assert.equal(trackLandingHeight(607.5,z,20),0)
    assert.equal(gym.height(607.5,z,3.6),null)
    const ray=new Raycaster(new Vector3(607.5,20,z),new Vector3(0,-1,0))
    assert(ray.intersectObject(deck)[0].point.y<.1)
  }
})

test('泳池西侧宽梯从二层转入，双向通行',()=>{
  for(const x of [565,568.5,572]){
    const path=[[x,598],[x,566],[575,566],[575,562]]
    assert.equal(follow(path),3.6)
    assert(follow(path.reverse(),3.6)<.1)
  }
  assert.equal(gym.height(564.1,580,2,.235),null)
})

test('球场侧两个梯段从围网前直达泳池二层，保留中柱与屋顶',()=>{
  for(const x of [660,666]){
    const path=[[x,615.7],[x,606],[655,606]]
    assert.equal(follow(path),3.6)
    assert.equal(follow(path.toReversed(),3.6),0)
    assert.equal(trackLandingHeight(x,611.8,10).toFixed(2),'1.80')
    assert.equal(gym.height(x,608,7.2),7.2)
  }
  assert.equal(gym.height(664,611.8,1.8),null)
  assert.equal(follow([[650,615.7],[671,615.7]]),0)
})
