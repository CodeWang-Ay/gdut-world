import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Raycaster,Vector3} from 'three'
import {splitPlans,splitRows,splitLinks,splitSpots,splitDoorSpot,courtGates,overSplitWell} from '../src/splitDormPlan.js'
import {buildFlightCollision} from '../src/flightCollision.js'
import {buildSplitDorms} from '../src/splitDorms.js'
import {eastStop,splitSites,splitAxis} from '../src/eastDirectory.js'
import {outdoor} from '../src/campus.js'
import {nearestLane} from '../src/campusPlan.js'
import {crossingHeight} from '../src/eastGrade.js'
import {residenceHeight,residenceAt,residenceName,residenceRoute,onLink} from '../src/eastBridges.js'
import {EAST_DECK,STOREY,TOP,buildingRoomAt} from '../src/eastPaths.js'
import {DEPTH} from '../src/galleries.js'
import {dormitory} from '../src/east.js'
import {roomContext,dormRest,deskPose} from '../src/dormRest.js'
import {bunks} from '../src/room532.js'

const [eleven,ten,nine]=splitRows
function follow(path,h=0,rooms){
  for(let i=1;i<path.length;i++){
    const [u,v]=path[i-1],[a,b,target]=path[i]
    const count=Math.ceil(Math.hypot(a-u,b-v)/.12)
    for(let j=1;j<=count;j++){
      const x=u+(a-u)*j/count,z=v+(b-v)*j/count
      let next=residenceHeight(x,z,h,.235,rooms)
      if(next===undefined&&!h&&outdoor(x,z))next=crossingHeight(x,z)
      assert(Number.isFinite(next)&&Math.abs(next-h)<.18,'blocked at '+[x,z,h]+' toward '+path[i])
      if(next>0)assert(onLink(x,z,next))
      h=next
    }
    if(target!==undefined)assert(Math.abs(target-h)<1e-6,'expected '+target+' at '+[a,b,h])
  }
  return h
}
function exit(b,x,z,ground,rooms){
  const route=residenceRoute({x,z,ground})
  assert.deepEqual(route.at(-1),b.road)
  assert(nearestLane(...b.road).d<.001)
  assert.equal(follow([[x,z],...route],ground,rooms),0)
}

test('East 9–11 align the 60 m and 24 m wings on either side of an open 12 m passage',()=>{
  assert.deepEqual(splitRows.map(b=>b.name),['东十一','东十','东九'])
  assert.equal(follow([[splitAxis,eleven.n-2],[splitAxis,eleven.s+2]]),0)
  for(const [i,b] of splitRows.entries()){
    const {left,right,north,south}=b.bridge
    assert.deepEqual([left-b.l,right-left,b.r-right],[60,12,24])
    const stop=eastStop(splitSites[i],outdoor)
    assert.equal(stop.x,splitAxis)
    assert.equal(follow([[stop.x,stop.z],[splitAxis,b.z],[left-1.5,b.z],[right+1.5,b.z]]),0)
    assert.equal(residenceName(splitAxis,b.z,0),b.name+' · 桥下通道')
    assert.equal(residenceName(splitAxis,b.z,EAST_DECK),b.name+' · 三楼天桥')
    assert.equal(residenceAt(left-1,b.z),b)
    assert.equal(residenceHeight(splitAxis,b.z,STOREY),null)
    for(const z of [north+.1,south-.1])assert.equal(residenceHeight(splitAxis,z,EAST_DECK),null)
    for(const z of [b.z,...b.galleries]){
      const across=[[left-1.5,z],[right+1.5,z]]
      assert.equal(follow(across,EAST_DECK),EAST_DECK)
      assert.equal(follow(across.reverse(),EAST_DECK),EAST_DECK)
    }
    const start=splitSpots[i]
    assert.equal(residenceHeight(start.x,start.z,start.ground),EAST_DECK)
    exit(b,start.x,start.z,EAST_DECK)
    for(const x of [b.l,b.r,left,right])for(const z of [b.n,b.s])assert.equal(crossingHeight(x,z),0)
  }
})

test('navigation clears corner columns and bridge piers when starting near the railings',()=>{
  for(const b of splitRows){
    for(const x of [b.l+.65,b.bridge.left-.32,b.bridge.right+.32,b.r-.65]){
      for(const z of [b.z,b.n+1,b.s-1])exit(b,x,z,0)
    }
    for(const x of [splitAxis-1,splitAxis+1]){
      for(const z of [b.bridge.north+.5,b.bridge.south-.5])exit(b,x,z,EAST_DECK)
    }
  }
  const {x,z,ground}=splitDoorSpot
  assert.equal(residenceName(x,z,ground),'东九 · 西翼 522 门前')
  exit(nine,x,z,ground)
})

test('East 9 and 10 connect both ends of each wing above the street and East 11 stays separate',()=>{
  assert.deepEqual(splitLinks.map(a=>[a.left,a.right]),[[929.6,934],[990,992],[1004,1006],[1026,1030.4]])
  for(const {axis,left,right,north,south} of splitLinks){
    const x=(left+right)/2,z=(north+south)/2
    const way=[[x,ten.galleries[1]],[x,nine.galleries[0]]]
    assert.equal(follow(way,EAST_DECK),EAST_DECK)
    assert.equal(follow(way.reverse(),EAST_DECK),EAST_DECK)
    assert.equal(residenceHeight(x,z,TOP),null)
    assert.equal(residenceHeight(left+.1,z,EAST_DECK),null)
    assert.equal(residenceHeight(x,z,0),undefined)
    assert(!onLink(x,z,0))
    assert(!onLink(x,(eleven.s+ten.n)/2,EAST_DECK))
    assert.equal(residenceHeight(axis,eleven.s-.1,EAST_DECK),null)
    exit(ten,x,north+1,EAST_DECK)
    exit(nine,x,south-1,EAST_DECK)
  }
})

test('five switchbacks per row reach every floor, with separate half landings and open wells',()=>{
  assert.deepEqual(splitPlans.map(w=>w.stairs.length),[3,2])
  for(const b of splitRows)for(const wing of splitPlans){
    const {X,Z}=b
    for(const [u,v] of wing.posts)assert.equal(residenceHeight(X(u),Z(v),0),null)
    for(const [l,r] of wing.wells){
      const x=X((l+r)/2)
      assert.equal(residenceHeight(x,b.z,0),0)
      assert.equal(residenceHeight(x,b.z,STOREY),null)
      assert(overSplitWell(b,x,b.z))
    }
    for(const a of wing.stairs){
      const x=X(a.center),turn=X(a.half),up=Z(a.up),down=Z(a.down)
      const run=X((a.flight+a.turn)/2)
      const route=[[x,b.z,0]]
      assert.equal(residenceHeight(run,b.z,STOREY/4),null)
      assert.equal(residenceHeight(X(a.flight+.1*a.dir),down,0),null)
      assert.equal(residenceHeight(X(a.flight+.1*a.dir),up,TOP),null)
      for(let i=0;i<6;i++){
        route.push([x,up,i*STOREY],[turn,up,(i+.5)*STOREY],[turn,down],[x,down,(i+1)*STOREY])
        exit(b,run,up,(i+.25)*STOREY)
        exit(b,run,down,(i+.75)*STOREY)
        exit(b,turn,b.z,(i+.5)*STOREY)
      }
      assert.equal(follow(route),TOP)
      assert.equal(follow(route.reverse(),TOP),0)
    }
    for(const h of [0,STOREY,EAST_DECK,TOP]){
      const [n,s]=b.galleries,l=X(wing.terraces[0]),r=X(wing.terraces[1])
      assert.equal(follow([[l,n],[r,n],[r,s],[l,s],[l,n]],h),h)
    }
  }
})

test('the real meshes keep the passage open below and above the covered crossing at both distances',()=>{
  const scene=new Scene(),prepare=buildSplitDorms(scene)
  scene.updateMatrixWorld()
  for(const b of splitRows){
    for(const view of [{x:b.x,z:b.z},{x:0,z:0,y:500}]){
      prepare(view)
      const meshes=[]
      scene.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
      const ray=new Raycaster(new Vector3(splitAxis,40,b.z),new Vector3(0,-1,0))
      const hits=ray.intersectObjects(meshes,false).map(hit=>hit.point.y)
      assert(hits[0]>9&&hits[0]<10)
      assert(hits.some(y=>Math.abs(y-EAST_DECK)<.05))
      ray.ray.origin.z=b.z+6
      assert(!ray.intersectObjects(meshes,false).length)
    }
  }
})

test('each of 684 doors opens a furnished four-bed suite, with no room over the gap',t=>{
  const gradient=()=>({addColorStop(){}})
  const ctx=new Proxy({getImageData:()=>({data:[]}),createLinearGradient:gradient,
    createRadialGradient:gradient},{get:(o,k)=>o[k]??(()=>{})})
  const previous=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  t.after(()=>{if(previous)globalThis.document=previous
    else delete globalThis.document})
  const scene=new Scene(),east={...dormitory(),state:{night:false}},{rooms}=east,rest=dormRest(east)
  const prepare=buildSplitDorms(scene,rooms),ids=new Set()
  let last
  for(const b of splitRows){
    prepare({x:b.x,z:b.z})
    const group=scene.getObjectByName(b.name+' · 双排宿舍')
    const facade=group.getObjectByName(b.name+' · 宿舍立面').instanceMatrix,original=facade.array.slice()
    const labels=group.getObjectByName(b.name+' · 楼层门牌').geometry.attributes.position
    assert.equal(labels.count,228*4)
    for(const x of [991,994,998,1002,1005])assert(!rooms.action(b.local({x,z:b.galleries[0],ground:STOREY}),()=>{}))
    for(let i=0;i<labels.count;i+=4){
      const u=(labels.getX(i)+labels.getX(i+1))/2,x=b.X(u)
      const sign=labels.getZ(i)<DEPTH/2?1:-1,z=v=>b.Z(sign>0?v:DEPTH-v)
      const ground=(1+Math.floor(i/(38*4)))*STOREY
      const q=b.local({x,z:z(9.5),ground,yaw:sign>0?0:Math.PI})
      const {number}=buildingRoomAt(q)
      assert.equal(number,Math.floor(i/(38*4))*100+202+2*(Math.floor(i/8)%19)-Number(sign<0))
      ids.add(b.name+number)
      assert.equal(residenceHeight(x,z(8),ground,.235,rooms),null)
      assert(rooms.action(q,(_,run)=>run()))
      if(last)assert.equal(residenceHeight(...last,.235,rooms),null)
      last=[x,z(8),ground]
      const wc=x+1.52*sign*b.sx
      assert.equal(follow([[x,z(9.5)],[x,z(1.1)],[wc,z(1.1)]],ground,rooms),ground)
      assert(residenceName(wc,z(1.1),ground).includes(number+' 独立卫生间'))
      if(i%76===0||i%76===72){
        exit(b,wc,z(1.1),ground,rooms)
        for(const bed of bunks){
          const at=v=>roomContext({...q,x:u+sign*bed.side*.77,z:sign>0?v:DEPTH-v},east)
          const ladder=at(bed.ladderZ),desk=at(bed.z)
          assert(ladder.atLadder&&desk.atDesk)
          assert.equal(ladder.bed.id,bed.id)
          assert(Math.abs(deskPose(desk).x-x)<2)
          assert(Math.abs(rest.start(ladder,true).x-x)<2)
          rest.stop()
        }
        rooms.setLight(b.name,number,false)
        assert(!rooms.lightOn(b.name,number))
        rooms.setLight(b.name,number,true)
      }
    }
    rooms.update(b.local({x:b.x,z:b.z,ground:0}))
    assert.deepEqual(facade.array,original)
  }
  assert.equal(ids.size,684)
})

test('东十一西翼楼牌下直通西梯，两旁围栏和东翼外侧仍封闭',()=>{
  const {l,r,z,X,Z}=eleven,stair=splitPlans[0].stairs[0]
  const scene=new Scene()
  buildSplitDorms(scene)
  const fly=buildFlightCollision(scene)
  const entrance=scene.getObjectByName('东十一 · 首层围栏与南北门')
  const hit=v=>new Raycaster(new Vector3(l-1,1.08,v),new Vector3(1,0,0),0,2).intersectObject(entrance).length
  for(const v of [z-1,z,z+1]){
    assert.equal(hit(v),0)
    const path=[[l-2,v],[X(stair.center),v]]
    assert.equal(follow(path),0)
    assert.equal(follow(path.reverse()),0)
    const p={x:l-1,y:1.6,z:v}
    fly(p,2,0,0)
    assert.equal(p.x,l+1)
  }
  for(const v of [z-3,z+3]){
    assert.ok(hit(v))
    assert.equal(residenceHeight(l,v,0),null)
  }
  assert.equal(residenceHeight(r,z,0),null)
  assert.equal(follow([[l-2,z],[X(stair.center),z],[X(stair.center),Z(stair.up)],
    [X(stair.half),Z(stair.up)],[X(stair.half),Z(stair.down)],[X(stair.center),Z(stair.down)]]),STOREY)
})

test('东九东十首层围合，东西门通车，南北端不可穿墙',()=>{
  for(const z of [ten.n,nine.s])for(const x of [940,splitAxis,1020]){
    assert.equal(residenceHeight(x,z,0),null)
    assert(!outdoor(x,z))
  }
  for(const {x,z} of courtGates){
    for(const off of [-2,0,2]){
      assert.equal(follow([[x-2,z+off],[x+2,z+off]]),0)
      assert(outdoor(x,z+off,1.08,'car'))
    }
    for(const j of [-1,1]){
      const lane=z+j*5.2
      const path=[[x-2,lane],[x+2,lane]]
      assert.equal(follow(path),0)
      assert.equal(follow(path.reverse()),0)
      for(const off of [4,6.4,7.5])assert.equal(residenceHeight(x,z+j*off,0),null)
    }
  }
})

test('third-floor outer decks run past both facades and join the end galleries',()=>{
  for(const {side,axis,north,south} of splitLinks.filter(a=>a.side)){
    const x=axis+side*2
    assert.equal(follow([[axis,ten.galleries[0]],[x,ten.galleries[0]],[x,ten.n+.6],
      [x,nine.s-.6],[x,nine.galleries[1]],[axis,nine.galleries[1]]],EAST_DECK),EAST_DECK)
    assert.equal(residenceHeight(x,(north+south)/2,STOREY),null)
    exit(ten,x,ten.galleries[0],EAST_DECK)
  }
})

test('国防生公寓两面金字贴合三楼檐口，廊柱对齐主门柱，两侧小门可穿行',()=>{
  const scene=new Scene()
  buildSplitDorms(scene)
  const fly=buildFlightCollision(scene)
  const letters=[]
  scene.traverse(o=>{if(o.name==='国防生公寓 · 金色立字')letters.push(o)})
  assert.equal(letters.length,2)
  for(const {x,z} of courtGates){
    const side=Math.sign(x-ten.x),from=x+side*4
    const sign=letters.find(o=>Math.abs(o.position.x-x)<3)
    assert.equal(sign.rotation.y,side*Math.PI/2)
    assert.equal(sign.position.z,z)
    const cast=(y,offset)=>new Raycaster(new Vector3(from,y,z+offset),new Vector3(-side,0,0),0,8)
      .intersectObject(scene).filter(hit=>hit.object.isInstancedMesh)
    const [fascia]=cast(sign.position.y,0)
    assert(Math.abs(fascia.point.x-sign.position.x)<.002)
    for(const y of [1.28,2.94,4.8]){
      assert.equal(cast(y,0).length,0)
      const p={x:from,y,z}
      fly(p,-side*8,0,0)
      assert.equal(p.x,x-side*4)
    }
    for(const j of [-1,1]){
      const v=z+j*4
      assert(cast(3.6,j*4).length)
      assert(!outdoor(x+side*1.87,v))
      assert(!outdoor(x-side*2,z+j*3.5))
      assert(outdoor(x-side*2,z+j*2,1.08,'car'))
      assert.equal(cast(1.5,j*5.2).length,0)
      const p={x:from,y:1.5,z:z+j*5.2}
      fly(p,-8*side,0,0)
      assert.equal(p.x,x-side*4)
      const fence={x:x+side,y:1.5,z:z+j*7.5}
      fly(fence,-2*side,0,0)
      assert((fence.x-x)*side>0)
      assert(!outdoor(x,fence.z))
    }
  }
})
