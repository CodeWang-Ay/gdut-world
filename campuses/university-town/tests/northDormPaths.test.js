import test from 'node:test'
import assert from 'node:assert/strict'
import {outdoor} from '../src/campus.js'
import {junctions,nearestLane} from '../src/campusPlan.js'
import {residenceAt,residenceHeight,residenceName,residenceRoute,onLink} from '../src/eastBridges.js'
import {eastStop,northDorms,northBayLimit} from '../src/eastDirectory.js'
import {crossingHeight} from '../src/eastGrade.js'
import {EAST_DECK,dormRoomAt,FLOORS,STOREY,TOP} from '../src/eastPaths.js'
import {northRows,northStair,northLink,northBridgeSpot,overNorthWell} from '../src/northDormPlan.js'

const [fourteen,thirteen,twelve]=northRows
const {mid,center,flight,turn,end}=northStair
const {left,right,north,south}=northLink
const axis=(left+right)/2

// Sample every segment using the previous step's height. A waypoint must
// never lift the walker onto a new floor or across the void by itself.
function follow(path,h=0){
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v,target]=path[i]
    const steps=Math.ceil(Math.hypot(u-a,v-b)/.1)
    for(let j=1;j<=steps;j++){
      const x=a+(u-a)*j/steps,z=b+(v-b)*j/steps
      let y=residenceHeight(x,z,h)
      if(y===undefined&&h===0&&outdoor(x,z,.235))y=crossingHeight(x,z)
      assert(Number.isFinite(y)&&Math.abs(y-h)<.18,'blocked '+[x,z,h])
      if(y>0)assert(onLink(x,z,y),'upper floor lost at '+[x,z,y])
      h=y
    }
    if(target!==undefined)assert(Math.abs(h-target)<1e-6,'wrong floor at '+[u,v,h,target])
  }
  return h
}

function checkExit(b,x,z,ground){
  const start=residenceHeight(x,z,ground)
  assert(Number.isFinite(start)&&Math.abs(start-ground)<1e-6,'invalid start '+[x,z,ground])
  const route=residenceRoute({x,z,ground},false)
  assert.deepEqual(route.at(-1),b.road)
  assert(nearestLane(...b.road).d<.01)
  assert.equal(follow([[x,z],...route],ground),0)
}

test('each gallery serves 18 rooms in East 12 and 13 and 17 in East 14',()=>{
  assert.deepEqual(northRows.map(b=>b.name),['东十四','东十三','东十二'])
  assert.equal(northBayLimit('东八'),undefined)
  for(const b of northRows){
    const count=b===fourteen?17:18
    assert.equal(northBayLimit(b.name),(count-1)/2)
    assert.equal(b.limit,northBayLimit(b.name))
    assert(Math.abs(b.roomEdge-count*4.7/2)<1e-6)
    for(let k=1;k<FLOORS;k++){
      const h=k*STOREY,doors=new Set()
      for(const z of b.galleries){
        for(let i=0;i<count;i++){
          const x=(i-b.limit)*4.7,q=b.local({x:b.X(x),z})
          const bay=dormRoomAt(q.x,q.z,h,b.limit)
          assert(Math.abs(bay.cx-x)<1e-6)
          assert.equal(residenceName(b.X(x),z,h),b.name+' · '+bay.number+' 门前')
          doors.add(bay.number)
        }
        for(const side of [-1,1]){
          const q=b.local({x:b.X(side*(b.roomEdge+2.35)),z})
          assert.equal(dormRoomAt(q.x,q.z,h,b.limit),undefined)
        }
      }
      assert.equal(doors.size,2*count)
    }
  }
})

test('东十二至东十四从内院入口抵达两侧走廊，外围封闭，楼上天井保留',()=>{
  for(const [i,b] of northRows.entries()){
    const {x,z,X,Z,galleries:[n,s]}=b
    assert.equal(b.wells.length,3)
    const entry=eastStop(northDorms[i],outdoor)
    const through=[b.road,[entry.x,entry.z],...(b===twelve?[[x,n],[x,s]]:[[x,s],[x,n]])]
    if(b===thirteen)through.push([x,b.n-1])
    else assert.equal(residenceHeight(x,b===twelve?b.s:b.n),null)
    assert.equal(follow(through),0)
    assert.equal(follow(through.reverse()),0)
    assert.equal(residenceHeight(b.r,z),null)
    assert.equal(follow([[b.r-1,z],[b.r-2,z],[b.r-2,n]]),0)
    assert.equal(residenceAt(x,z),b)
    for(const [u,v] of b.posts)assert.equal(residenceHeight(X(u),Z(v),0),null)
    assert(!outdoor(x,z,1.08,'car'))
    for(let k=0;k<FLOORS;k++){
      const h=k*STOREY,w=b.l+2,e=b.r-2
      assert.equal(follow([[w,n],[e,n],[e,s],[w,s],[w,n]],h),h)
      for(const side of [-1,1]){
        const u=X(side*center)
        assert.equal(follow([[u,n],[u,s]],h),h)
        assert.equal(residenceHeight(u,Z(.1),h),h||b===fourteen?null:0)
      }
      for(const [a,c] of b.wells)assert.equal(residenceHeight(X((a+c)/2),z,h),h?null:0)
      const betweenDoors=b===fourteen?X(2.35):x
      assert.equal(residenceName(betweenDoors,n,h),b.name+' · '+(k+1)+' 楼走廊')
    }
  }
})

test('both central switchbacks connect 1F–7F with opposite up flights and closed ends',()=>{
  for(const b of northRows)for(const side of [-1,1]){
    const x=b.X(side*center),half=b.X(side*(turn+end)/2),run=b.X(side*(flight+turn)/2)
    const up=b.Z(mid+side*1.4),down=b.Z(mid-side*1.4)
    const path=[[x,b.z,0]]
    for(let k=0;k<FLOORS-1;k++){
      path.push([x,up,k*STOREY],[half,up,(k+.5)*STOREY],[half,down],[x,down,(k+1)*STOREY])
    }
    assert.equal(follow(path),TOP)
    assert.equal(follow(path.reverse(),TOP),0)
    assert.equal(residenceHeight(run,b.z,STOREY/4),null)
    assert.equal(residenceHeight(b.X(side*(flight+.1)),down,0),null)
    assert.equal(residenceHeight(b.X(side*(flight+.1)),up,TOP),null)
    assert(residenceName(run,up,STOREY/4).includes(side<0?'西楼梯':'东楼梯'))
  }
})

test('a camera can look over the guard rails but pedestrians stay on the galleries',()=>{
  for(const b of northRows){
    for(const [a,c] of b.wells){
      const x=b.X((a+c)/2)
      assert(overNorthWell(b,x,b.z))
      assert.equal(residenceHeight(x,b.z,STOREY),null)
      assert(!overNorthWell(b,x,b.Z(7)))
    }
    for(const side of [-1,1]){
      assert(!overNorthWell(b,b.X(side*center),b.z))
      assert.equal(residenceHeight(b.X(side*(b.roomEdge+.1)),b.z,STOREY),null)
    }
    const p={x:b.x,z:b===twelve?b.n+.4:b.s-.4,ground:0}
    assert.equal(residenceRoute(p)[0][1],b.entryZ)
    if(b===twelve)checkExit(b,b.x,b.s-.6,0)
    checkExit(b,p.x,p.z,0)
  }
})

test('only East 12 and 13 connect at 3F and the cross street remains open below',()=>{
  const z=(north+south)/2
  for(const x of [left+.55,axis,right-.55]){
    const path=[[x,twelve.galleries[0]],[x,thirteen.galleries[1]]]
    assert.equal(follow(path,EAST_DECK),EAST_DECK)
    assert.equal(follow(path.reverse(),EAST_DECK),EAST_DECK)
    assert(onLink(x,z,EAST_DECK))
    assert.equal(residenceHeight(x,z,0),undefined)
    assert(!onLink(x,z,0))
    assert.equal(residenceHeight(x,z,STOREY),null)
    assert(!onLink(x,z,STOREY))
  }
  for(const x of [left+.1,right-.1])assert.equal(residenceHeight(x,z,EAST_DECK),null)
  assert.equal(residenceHeight(axis,thirteen.n+.1,EAST_DECK),null)
  assert.equal(residenceHeight(fourteen.l+2,fourteen.s-.1,EAST_DECK),null)
  assert(!onLink(fourteen.l+2,(fourteen.s+thirteen.n)/2,EAST_DECK))
  assert.equal(residenceName(axis,z,EAST_DECK),'东十二 ↔ 东十三 · 三楼天桥')
  const [a,b]=junctions.westMid,[u,v]=junctions.midWest
  for(let x=a;x<=u;x+=.5)assert(outdoor(x,b+(v-b)*(x-a)/(u-a),1.08,'car'))
})

test('navigation descends from either flight and the inner rail of each half landing',()=>{
  for(const b of northRows)for(const side of [-1,1]){
    const run=b.X(side*(flight+turn)/2)
    for(let k=0;k<FLOORS-1;k++){
      checkExit(b,run,b.Z(mid+side*1.4),(k+.25)*STOREY)
      checkExit(b,run,b.Z(mid-side*1.4),(k+.75)*STOREY)
      checkExit(b,b.X(side*(turn+.1)),b.Z(mid-side*.5),(k+.5)*STOREY)
    }
    checkExit(b,b.X(side*flight),b.Z(mid+side*1.4),STOREY)
  }
})

test('street routes avoid stair backs and terrace posts and leave the bridge via the nearer dorm',()=>{
  for(const b of northRows)for(const side of [-1,1]){
    checkExit(b,b.X(side*35),b.galleries[0],TOP)
    checkExit(b,b.X(side*(end+.4)),b.z,0)
    checkExit(b,b.X(side*(b.edge-.5)),b.z,0)
  }
  checkExit(thirteen,left+.6,north+1,EAST_DECK)
  checkExit(twelve,northBridgeSpot.x,northBridgeSpot.z,northBridgeSpot.ground)
})
