import {test} from 'node:test'
import assert from 'node:assert/strict'
import {junctions,nearestLane,routeTo,segments} from '../src/campusPlan.js'
import {eastNodes,northGatePosts} from '../src/eastRoads.js'
import {northeastLane} from '../src/northeastAccess.js'
import {clinicApron} from '../src/eastDirectory.js'
import {outdoor} from '../src/campus.js'
import {ringPointAt} from '../src/ringSection.js'
import {travelOffset} from '../src/ringRoads.js'

test('East Second Cross Road ends at Third Road, leaving the central grove intact',()=>{
  const path=routeTo(...junctions.n5,'walk')
  assert.deepEqual(path.slice(-3),[junctions.n4,junctions.n8,junctions.walk])
  for(const [x,z] of [[980,232],[1106,232],[1201,250],[1106,346],[850,346]]){
    assert(nearestLane(x,z).d>20)
    assert(!outdoor(x,z,1.08,'car'))
  }
})

test('the northern bend passes above the hospital, and the east loop returns below East 1',()=>{
  const linked=(a,b)=>segments.some(s=>s.a===a&&s.b===b||s.a===b&&s.b===a)
  for(const route of [
    'n16 clinicWest clinicTurn clinicRise clinicCorner clinicNorth clinicNE n15 clinicCross n7',
    'n0 n6 market n7 canteen bend eastFork n14 n13 loopNE loopEast loopJunction loopSE loopTurn n12 loopSouth eastLink45',
    'westLower east45 eastLink45 walk dorm bend'
  ]){
    const names=route.split(' ')
    for(let i=1;i<names.length;i++)assert(linked(names[i-1],names[i]))
  }
  assert(junctions.clinicNorth[1]<50)
  assert(junctions.n12[1]<junctions.eastLink45[1])
})

test('the north gate and clinic parking reach the east loop on either side of the triangle',()=>{
  const {northGate,n15,clinicCross,clinicFork,n7}=junctions
  const [x,z]=clinicApron
  assert(northGate[1]<n15[1]&&n15[1]<clinicCross[1]&&clinicCross[1]<n7[1])
  assert(northGatePosts[0][0]<northGate[0]-3&&northGatePosts[1][0]>northGate[0]+3)
  assert(x<clinicCross[0]&&clinicCross[0]<clinicFork[0])
  assert.equal(nearestLane(x,z).d,0)
  assert.deepEqual(routeTo(...n7,'northGate').slice(-3),[clinicCross,n15,northGate])
  const gateRoute=routeTo(...northGate,'eastFork'),parkingRoute=routeTo(x,z,'eastFork')
  assert(gateRoute.includes(n15)&&!gateRoute.includes(clinicCross))
  assert(parkingRoute.includes(clinicCross)&&!parkingRoute.includes(n15))
  for(const route of [gateRoute,parkingRoute])assert(route.includes(clinicFork)&&!route.includes(n7))
})

test('both driving directions clear the piers, kitchen setback and boundary bends',()=>{
  for(const s of segments){
    if(!eastNodes[s.a]&&!eastNodes[s.b])continue
    const divided=s.a==='eastEntry'||s.b==='eastEntry'
    if(divided||s.a==='northeastApron')assert.equal(s.width,12,s.a+' → '+s.b)
    const offset=s.perimeter?travelOffset:divided?northeastLane:1
    for(let t=0;t<=s.length;t+=.6)for(const side of [-1,1]){
      const [x,z]=ringPointAt(s,t,side*offset)
      assert(outdoor(x,z,1.08,'car'),s.a+' → '+s.b+' at '+[x,z])
    }
  }
})
