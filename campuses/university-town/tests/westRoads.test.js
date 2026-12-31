import test from 'node:test'
import assert from 'node:assert/strict'
import {boundary,junctions as j,segments,nearestLane,routeTo,inside} from '../src/campusPlan.js'
import {nantingGate,openFence,stadium,westRoute,gateApproach,gateRoute,cricketCoaches,cricketShed} from '../src/westRoads.js'
import {outdoor} from '../src/campus.js'
import {ringLaneNode} from '../src/ringRoads.js'

test('the cricket ground has a complete road loop with north and east access',()=>{
  const circle=segments.filter(s=>s.a.startsWith('oval')&&s.b.startsWith('oval'))
  assert.equal(circle.length,40)
  for(const s of circle){
    assert.equal(circle.filter(link=>link.a===s.b).length,1)
    const r=Math.hypot((s.x+s.u)/2-stadium.x,(s.z+s.v)/2-stadium.z)
    assert(r>stadium.radius+s.width/2+s.verge)
  }
  assert(!outdoor(stadium.x,stadium.z))
  assert(routeTo(...j.cricketExit,'oval0').includes(j.oval39))
  assert(routeTo(...j.oval8,'nanting').includes(j.w8))
})

test('both east entrances connect to the parallel drives without crossing the bus bays',()=>{
  const drives=segments.filter(s=>[s.a,s.b].some(a=>a.startsWith('cricket')&&a!=='cricketExit'))
  const spurs=drives.filter(s=>[s.a,s.b].some(a=>a.startsWith('oval')))
  assert.equal(spurs.length,2)
  assert(Math.abs(spurs[0].z-spurs[1].z)>50)
  assert(routeTo(...j.oval9,'w8').includes(j.cricketCross))
  assert(routeTo(...j.oval13,'cricketSE').includes(j.cricketFork))
  assert(routeTo(...j.cricketFork,'w8').includes(j.cricketCross))
  for(const s of drives){
    for(let i=0;i<=50;i++)for(const side of [-1,0,1]){
      const x=s.x+(s.u-s.x)*i/50+side*(s.v-s.z)/s.length
      const z=s.z+(s.v-s.z)*i/50-side*(s.u-s.x)/s.length
      assert(outdoor(x,z,1.08,'car'),'blocked at '+[x,z])
    }
  }
  for(const [x,z] of [...cricketCoaches,cricketShed])assert(!outdoor(x,z))
})

test('the west road passes east of tennis, bending only after the south junction towards Nanting',()=>{
  const keys=(westRoute+' '+gateApproach+' '+gateRoute).split(' ')
  for(const order of [keys,[...keys].reverse()]){
    const path=routeTo(...j[order[0]],order.at(-1)).slice(1)
    if(path[0]===j[order[0]])path.shift()
    assert.deepEqual(path,order.slice(1).map(k=>j[k]))
  }
  for(let z=j.w7[1];z<=j.w9[1];z+=.5)assert(nearestLane(487,z).d<.01)
  assert(j.west[0]>j.westTurn[0]&&j.westTurn[0]>j.w7[0])
  const approach=('w9 '+gateApproach).split(' ').map(k=>j[k])
  for(let i=1;i<approach.length;i++){
    assert(approach[i][0]<approach[i-1][0]&&approach[i][1]>approach[i-1][1])
  }
  assert(j.w9[0]-nantingGate.x>=10&&j.w9[0]-nantingGate.x<=12)
  assert.equal(j.gateStraight[0],nantingGate.x)
  assert.equal(j.gateRun[0],nantingGate.x)
  assert(!outdoor(399,500,1.08,'car'))
  assert(!outdoor(399,693,1.08,'car'))
  for(const road of segments.filter(s=>s.name==='环教西路')){
    for(let i=0;i<=100;i++)for(const offset of [-1.1,0,1.1]){
      const x=road.x+(road.u-road.x)*i/100+offset,z=road.z+(road.v-road.z)*i/100
      assert(outdoor(x,z,1.08,'car'),'blocked at '+[x,z])
    }
  }
  assert(routeTo(...j.gymNorth,'art').includes(j.nTrack))
  assert(routeTo(...j.villageEast,'w8').includes(j.nanting))
  // On the north side of the wall the exterior street is closer, but
  // a route out must still pass through the gate.
  assert(inside(369,690,boundary))
  assert(nearestLane(369,690).s.village)
  assert(routeTo(369,690,'villageLane').includes(j.nanting))
  const [tx,tz]=ringLaneNode(j,'w10',-1)
  assert(routeTo(...j.villageWest,'outerWest').some(([x,z])=>x===tx&&z===tz))
})

test('the wall opens at Nanting and the village pavement is reachable in both directions',()=>{
  const {x,z}=nantingGate
  assert(boundary.some((p,i)=>p[1]===z&&openFence(p,boundary[i+1])))
  assert(!inside(...j.village,boundary))
  for(const [mode,r] of [[null,.235],['bike',.36],['car',1.08]]){
    const path=('w9 '+gateApproach+' '+gateRoute).split(' ').map(k=>j[k])
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[u,v]=path[i],len=Math.hypot(u-a,v-b)
      for(let t=0;t<=1;t+=.02)for(const offset of [-1.15,0,1.15]){
        const px=a+(u-a)*t+offset*(v-b)/len,pz=b+(v-b)*t-offset*(u-a)/len
        assert(outdoor(px,pz,r,mode),mode+' '+[px,pz])
      }
    }
    for(const sign of [-1,1]){
      assert(!outdoor(x+sign*4,z,r,mode))
      assert(!outdoor(x+sign*3.6,z-2,r,mode))
      assert(!outdoor(x+sign*15,z+4,r,mode))
    }
    assert(!outdoor(x,z+24,r,mode))
  }
})
