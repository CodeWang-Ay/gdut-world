import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {brickDorms,brickDecks,brickCourt} from '../src/brickDorms.js'
import {courtEntrances} from '../src/splitDormPlan.js'
import {northCourt} from '../src/northDormPlan.js'
import {buildRides} from '../src/rides.js'
import {crossingHeight} from '../src/eastGrade.js'
import {onLink,linkDecks,linkSpot,westLinkSpot,residences,residenceHeight,residenceName,residenceRoute,
  bridgePost,buildWestInfill,buildEastInfill,eastCourt,westCourt,nearDormGate} from '../src/eastBridges.js'
import {buildFlightCollision} from '../src/flightCollision.js'
import {eastEightSite,splitSites,eastRowDepth,eastCourts} from '../src/eastDirectory.js'
import {eastNodes} from '../src/eastRoads.js'
import {distantDorm,dormX} from '../src/campusDorm.js'
import {WEST} from '../src/westPaths.js'
import {DEPTH,MIDDLE,EAST} from '../src/galleries.js'
import {EAST_DECK,STOREY,TOP,floorNumber,LINK_X} from '../src/eastPaths.js'
import {nearestLane} from '../src/campusPlan.js'
import {outdoor} from '../src/campus.js'

function follow(path,y=0){
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v,h]=path[i]
    const steps=Math.ceil(Math.hypot(a-u,b-v)/.1)
    for(let j=1;j<=steps;j++){
      const x=a+(u-a)*j/steps,z=b+(v-b)*j/steps
      const level=residenceHeight(x,z,y)
      const next=level===undefined&&y===0&&(x>1146||z>=eastCourts[0]&&z<residences[0].n||z>residences[0].s&&z<residences[1].n||z>residences[2].s&&z<residences[3].n)&&outdoor(x,z)?0:level
      assert(Number.isFinite(next)&&Math.abs(next-y)<.18,'blocked '+[x,z,y])
      y=next
    }
    if(h!==undefined)assert(Math.abs(y-h)<1e-6)
  }
  return y
}

test('all four stair towers lead from the lane to seven floors and back',()=>{
  for(const {z,s,sz,court,galleries} of residences){
    const cross=galleries.at(-1)
    const offset=1.4*sz
    const turn=court?1133.145:1136.66
    const gate=z===residences[0].z?eastCourts[0]:z===residences[1].z?eastCourts[1]:eastCourts[3]
    const path=[[1149,gate],[1143.45,gate],[1143.45,z]]
    for(let i=1;i<=6;i++){
      path.push([1143.45,z-offset],[turn,z-offset],[turn,z+offset],[1143.45,z+offset,i*STOREY],
        [1143.45,cross],[i===2?1061:1064.85,cross],[1143.45,cross])
    }
    assert.equal(follow(path),TOP)
    assert.equal(follow(path.reverse(),TOP),0)
    assert.equal(residenceHeight(court?1136:1139,z,0),null)
    assert.equal(residenceHeight(1145.6,z,TOP),null)
    assert.equal(residenceHeight(1143.45,s-.15,TOP),null)
  }
})

test('only 3F connects to East 8 and the cross streets pass underneath',()=>{
  const path=[[1143.45,333],[1143.45,201]]
  assert.equal(follow(path,EAST_DECK),EAST_DECK)
  assert.equal(follow(path.reverse(),EAST_DECK),EAST_DECK)
  for(const z of eastCourts.slice(2)){
    assert.equal(residenceHeight(1143.45,z,0),undefined)
    assert.equal(residenceHeight(1143.45,z,STOREY),null)
    assert.equal(residenceHeight(1145.6,z,EAST_DECK),EAST_DECK)
    assert.equal(residenceHeight(1147.26,z,EAST_DECK),null)
    for(let x=1050;x<1154;x++)assert(outdoor(x,z,1.08,'car'))
  }
  assert(bridgePost(1141.37,residences[0].n,.235))
  assert(bridgePost(1060.22,linkDecks[0].north+.45,.235))
  assert(!bridgePost(1060.22,207,1.08))
})

test('东七东八、东六东七、东四东五的西门均向内打开，门柱和门扇阻挡碰撞',()=>{
  const scene=new Group()
  buildWestInfill(scene)
  const fly=buildFlightCollision(scene)
  const x=dormX+WEST.rail
  const lintel=(u,v)=>new Raycaster(new Vector3(u-2,3.75,v),new Vector3(1,0,0),0,4)
    .intersectObject(scene).length
  assert.equal(lintel(x,eastNodes.n8[1]),0)
  assert.equal(scene.getObjectByName('东四至东八 · 西侧围栏与大门').userData.outdoorLamps.length,18)
  for(const {z,post,outer} of westCourt.gates){
    assert.equal(lintel(x,z),0)
    assert.equal(lintel(1144,z),0)
    for(let u=1050;u<=1068.5;u+=.25){
      assert.ok(outdoor(u,z,.235),'步行受阻 '+[u,z])
      assert.ok(outdoor(u,z,1.08,'car'),'车辆受阻 '+[u,z])
    }
    for(const side of [-1,1]){
      const fenceZ=z+side*(outer+eastRowDepth/2)/2
      assert.equal(residenceHeight(x,fenceZ,0),null)
      const fence={x:x-1,y:1.6,z:fenceZ}
      fly(fence,2,0,0)
      assert.ok(fence.x<x)
      assert.equal(residenceHeight(x-.36,z+side*post,0),null)
      assert.equal(residenceHeight(x+2.25,z+side*(post-.5),0),null)
      const p={x:x+2.25,y:1.6,z}
      fly(p,0,0,side*post)
      assert.ok(Math.abs(p.z-z)>post-1&&Math.abs(p.z-z)<post-.7)
      const car={x:x-3*side,y:2.3,z:z+side}
      fly(car,6*side,0,0)
      assert.equal(car.x,x+3*side)
      for(let j=-30;j<=30;j++){
        assert.equal(bridgePost(x+j/10,z+side,1.08),false)
        assert.equal(residenceHeight(x+side,z+j/10,EAST_DECK),EAST_DECK)
      }
    }
  }
})

test('East 1–8 bridge entrances, signs and every inter-building crossing agree on 3F',()=>{
  assert.equal(floorNumber(EAST_DECK),3)
  for(const {x,z,ground} of [linkSpot,westLinkSpot]){
    assert.equal(ground,EAST_DECK)
    assert.match(residenceName(x,z,ground),/三楼.*天桥/)
  }
  const spans=[
    ...linkDecks.map(d=>[d,eastCourts]),
    [brickDecks[0],eastCourts.slice(1,3)],[brickDecks[1],[eastCourts[2]]]
  ]
  for(const [{left,right},gaps] of spans)for(const z of gaps){
    const x=(left+right)/2
    assert.equal(residenceHeight(x,z,EAST_DECK),EAST_DECK)
    assert(onLink(x,z,EAST_DECK))
    assert.match(residenceName(x,z,EAST_DECK),/三楼.*天桥/)
    assert.equal(residenceHeight(x,z,STOREY),null)
    assert(!onLink(x,z,STOREY))
    assert(!residenceName(x,z,STOREY)?.includes('天桥'))
  }
  for(const b of [...residences,...brickDorms]){
    const x=b.X?b.X(LINK_X):dormX+LINK_X
    assert.equal(residenceHeight(x,b.z,STOREY),STOREY)
    assert.doesNotMatch(residenceName(x,b.z,STOREY),/天桥/)
    assert.match(residenceName(x,b.z,EAST_DECK),b.name==='东三'?/三楼东侧平台/:/三楼东侧天桥/)
  }
})

test('distant dorms keep their own 2F balconies and leave 3F clear for the shared decks',()=>{
  for(const brick of [false,true]){
    const far=distantDorm(new Group(),0,brick?'东一':'东八',brick)
    far.updateMatrixWorld(true)
    for(const x of [-41.16,LINK_X]){
      const hasSlab=h=>new Raycaster(new Vector3(dormX+x,h+1,DEPTH/2),new Vector3(0,-1,0),0,1.2)
        .intersectObject(far,true).length>0
      assert(hasSlab(STOREY))
      assert(!hasSlab(EAST_DECK))
    }
  }
})

test('both 3F decks stay level and full width from East 8 to East 4',()=>{
  for(const x of [1060.55,1062.75,1064.85,1142.25,1144,1146.45]){
    const {north,south}=linkDecks[0]
    const path=[[x,north+.6],[x,south-.6],[x,north+.6]]
    assert.equal(follow(path,EAST_DECK),EAST_DECK)
    assert.equal(residenceHeight(x,north+.1,EAST_DECK),null)
    assert.equal(residenceHeight(x,south-.1,EAST_DECK),null)
  }
  for(const {z,galleries} of residences)for(const cross of galleries){
    assert.equal(residenceHeight(1059.62,z,EAST_DECK),null)
    assert.equal(residenceHeight(1061,cross,TOP),null)
    const path=[[1061,cross],[1146.45,cross],[1061,cross]]
    assert.equal(follow(path,EAST_DECK),EAST_DECK)
  }
})

test('bridge directions return from the upper galleries via an actual stair',()=>{
  for(const {galleries} of residences)for(const cross of galleries)for(const ground of [0,STOREY,EAST_DECK,TOP]){
    const p={x:1085,z:cross,ground}
    const exit=residenceRoute(p,false)
    assert.equal(follow([[p.x,p.z],...exit],ground),0)
    assert(nearestLane(...exit.at(-1)).d<.01)
    const route=residenceRoute(p,true)
    assert.equal(follow([[p.x,p.z],...route.slice(0,-1),[1143.45,201]],ground),EAST_DECK)
  }
})

test('directions from the projecting edges stay on the deck and use a stair to exit',()=>{
  for(const x of [1060.55,1146.45])for(const z of [185,...eastCourts,334]){
    const p={x,z,ground:EAST_DECK}
    const towardEight=residenceRoute(p,true)
    assert.equal(follow([[x,z],...towardEight],EAST_DECK),EAST_DECK)
    assert(towardEight.at(-1)[1]<201)
    assert.equal(follow([[x,z],...residenceRoute(p,false)],EAST_DECK),0)
  }
  for(const {n} of residences){
    const p={x:1064.85,z:n+1,ground:TOP}
    assert.equal(follow([[p.x,p.z],...residenceRoute(p,false)],TOP),0)
  }
})

test('west bridge connects every third-floor cross gallery in both directions',()=>{
  const west=1064.85
  const link=[[west,201],[west,334.2]]
  assert.equal(follow(link,EAST_DECK),EAST_DECK)
  assert.equal(follow(link.reverse(),EAST_DECK),EAST_DECK)
  for(const {galleries} of residences)for(const z of galleries){
    assert.equal(follow([[west,z],[1143.45,z],[west,z]],EAST_DECK),EAST_DECK)
  }
  assert.equal(residenceHeight(west,eastCourts[2],0),undefined)
  assert.equal(residenceHeight(west,eastCourts[2],STOREY),null)
  assert.equal(residenceHeight(1061,201,EAST_DECK),EAST_DECK)
})

test('ground parking has open aisles between racks and access to east stairs',()=>{
  for(const {bays,galleries,Z} of residences)for(const [i,b] of bays.entries()){
    const cross=galleries[i]
    const mid=Z((b.north+b.south)/2),x=b.center+.95
    assert.equal(follow([[x,cross],[x,mid],[b.left+1,mid],[x,mid],[x,cross],[1143.45,cross]]),0)
    for(const [u,v] of b.racks)assert.equal(residenceHeight(u,Z(v),0),null)
  }
})

test('东四南区、东五北区和东六南区封闭，院内车棚保留入口',()=>{
  for(const {bays,n,s,name} of residences)for(const [i,bay] of bays.entries()){
    const side=i?1:-1,z=i?s:n
    const fenced=name==='东五'&&!i||(name==='东六'||name==='东四')&&i===1
    for(let j=0;j<8;j++){
      const x=bay.left+j*bay.pitch+.95
      assert.equal(residenceHeight(x,z,0),fenced?null:0,bay.name+' '+j)
      assert.equal(bridgePost(x,z+side*.16,.235),fenced)
      assert.equal(bridgePost(x,z+side*.7,.235),false)
      assert.equal(residenceHeight(x,z-side*.6,0),0)
    }
  }
})

const courtyards=residences.filter(b=>b.court)

test('东一至东十一按五排对齐，净距与进深相同',()=>{
  const columns=[
    [[eastEightSite[1],eastEightSite[3]],...residences.map(b=>[b.z,b.s-b.n])],
    brickDorms.map(b=>[b.z,b.s-b.n]),
    splitSites.map(([,z,,depth])=>[z,depth])
  ]
  const axes=[189.25,224.75,260.25,295.75,331.25]
  for(const [index,column] of columns.entries()){
    assert.deepEqual(column.map(([z])=>z),axes.slice(index,index+column.length))
    for(const [i,[z,d]] of column.entries()){
      assert.equal(d,17.75)
      if(i)assert.equal(z-d/2-(column[i-1][0]+column[i-1][1]/2),d)
    }
  }
  assert.deepEqual([eastNodes.dorm[1],eastNodes.walk[1],eastNodes.east45[1]],[207,278,313.5])
})

test('East 4 through 7 repeat the East 8 footprint, two open wells and two bicycle rows',()=>{
  assert.deepEqual(courtyards.map(b=>b.name),['东七','东六','东五','东四'])
  for(const b of courtyards){
    assert(Math.abs(b.s-b.n-eastRowDepth)<1e-6)
    assert.equal(b.bays.length,2)
    assert.equal(b.galleries.length,2)
    for(const x of [1090,1125]){
      assert.equal(residenceHeight(x,b.z,0),0)
      for(const h of [STOREY,TOP])assert.equal(residenceHeight(x,b.z,h),null)
    }
    for(const h of [STOREY,TOP])for(const stair of [WEST,MIDDLE,EAST]){
      const x=1106+stair.center
      assert.equal(follow(b.galleries.map(z=>[x,z]),h),h)
    }
    for(const bay of b.bays){
      const p={x:bay.center+3,z:b.Z((bay.north+bay.south)/2),ground:0}
      assert.equal(follow([[p.x,p.z],...residenceRoute(p,true)]),EAST_DECK)
    }
  }
  assert(courtyards[1].n-courtyards[0].s>8)
  assert(courtyards[1].s<eastNodes.n8[1]-2.7)
})

test('all courtyard dorms support all three switchbacks and directions from mid-flight',()=>{
  for(const {z,sz} of courtyards)for(const stair of [WEST,MIDDLE,EAST]){
    const x=1106+stair.center,turn=1106+(stair.turn+stair.end)/2
    const offset=sz*(stair===EAST?-1.4:1.4)
    const path=[[x,z]]
    for(let i=0;i<6;i++){
      path.push([x,z+offset],[turn,z+offset,(i+.5)*STOREY],
        [turn,z-offset],[x,z-offset,(i+1)*STOREY])
    }
    assert.equal(follow(path),TOP)
    assert.equal(follow(path.reverse(),TOP),0)
    for(const up of [true,false])for(const toEight of [false,true]){
      const p={x:1106+(stair.flight+stair.turn)/2,z:z+(up?offset:-offset),ground:(up?.25:.75)*STOREY}
      const route=residenceRoute(p,toEight)
      assert.equal(follow([[p.x,p.z],...route],p.ground),toEight?EAST_DECK:0)
    }
  }
})

test('East 1–3 share the west deck, only East 1 and 2 share the east deck',()=>{
  const [three,two,one]=brickDorms
  const [west,east]=brickDecks.map(a=>(a.left+a.right)/2)
  const path=[[west,three.z],[west,two.z],[west,one.galleries[0]],[east,one.galleries[0]],
    [east,two.galleries[1]],[west,two.galleries[1]],[west,three.galleries[1]],[three.X(37.45),three.galleries[1]]]
  assert.equal(follow(path,EAST_DECK),EAST_DECK)
  assert.equal(follow(path.reverse(),EAST_DECK),EAST_DECK)
  for(const [x,z] of [[west,243],[west,278],[east,278]]){
    assert.equal(residenceHeight(x,z,0),undefined)
    assert.equal(residenceHeight(x,z,TOP),null)
    assert(onLink(x,z,EAST_DECK))
  }
  assert.equal(residenceHeight(east,243,EAST_DECK),null)
  assert.equal(residenceHeight(three.X(37.45),243,EAST_DECK),null)
})

test('东一、东二共用东西门，东三保留独立东门，车棚从楼内进入',()=>{
  const gate=eastCourts[2]
  for(const offset of [-1,0,1])for(let x=1156;x<=1255;x+=.25){
    assert.ok(outdoor(x,gate+offset,1.08,'car'))
    assert.ok(outdoor(x,gate+offset))
  }
  for(const b of brickDorms){
    const {east,west}=b.fence
    const shared=b.name!=='东三'
    assert.equal(b.entryZ,shared?gate:b.z)
    for(const z of [b.n,b.s]){
      const facing=shared&&Math.abs(z-gate)<eastRowDepth
      for(let x=west;x<(facing?brickDecks[1].left:east);x+=.2){
        assert.equal(residenceHeight(x,z,0),null)
        assert.ok(bridgePost(x,z,.235))
      }
      assert.equal(residenceHeight(b.X(LINK_X),z,0),facing?0:null)
    }
    for(let z=b.n;z<b.s;z+=.1){
      assert.equal(residenceHeight(west,z,0),null)
      if(shared||Math.abs(z-b.z)>1.5)assert.equal(residenceHeight(east,z,0),null)
    }
    for(const offset of [-1,0,1]){
      const z=b.entryZ+offset
      assert.equal(follow([[b.entry,z],[b.X(LINK_X),z]]),0)
    }
    if(shared)assert.equal(follow([[1156,gate],[b.X(LINK_X),gate],[b.X(LINK_X),b.z]]),0)
    for(const [i,bay] of b.frame.bays.entries()){
      const x=b.X(.95),z=b.galleries[i]
      const path=[[b.entry,b.entryZ],[b.X(LINK_X),b.entryZ],[b.X(LINK_X),b.z],[b.X(LINK_X),z],[x,z],[x,b.Z((bay.north+bay.south)/2)]]
      assert.equal(follow(path),0)
      assert.equal(follow(path.reverse()),0)
    }
  }
})

test('brick dorm entrances, both galleries, all stairs and route back to the street',()=>{
  for(const b of brickDorms){
    const {X,Z}=b
    assert.equal(follow([[b.entry,b.entryZ],[X(37.45),b.entryZ],[X(37.45),b.z],[X(37.45),Z(9.5)]]),0)
    for(const stair of [WEST,MIDDLE,EAST]){
      const x=X(stair.center),turn=X((stair.turn+stair.end)/2),offset=stair===EAST?-1.4:1.4
      const path=[[x,b.z]]
      for(let i=0;i<6;i++){
        path.push([x,Z(13.7+offset)],[turn,Z(13.7+offset),(i+.5)*STOREY],
          [turn,Z(13.7-offset)],[x,Z(13.7-offset),(i+1)*STOREY])
      }
      assert.equal(follow(path),TOP)
      assert.equal(follow(path.reverse(),TOP),0)
    }
    for(let floor=0;floor<7;floor++)for(const z of b.galleries){
      const h=floor*STOREY
      assert.equal(follow([[X(-41),z],[X(37.45),z]],h),h)
      const p={x:X(-10),z,ground:h}
      const route=residenceRoute(p,false)
      assert.equal(follow([[p.x,p.z],...route],h),0)
      assert(nearestLane(...route.at(-1)).d<.01)
    }
  }
})

test('东四至东七东侧格栅封至楼板，各栋楼梯口封闭，楼间共用门可通行',()=>{
  const scene=new Group()
  buildEastInfill(scene)
  const fly=buildFlightCollision(scene)
  const [seven,six]=residences,x=dormX+LINK_X+2.2-.12
  const facade=scene.getObjectByName('东四至东七 · 东楼梯围栏')
  const hit=(z,y)=>new Raycaster(new Vector3(x+1,y,z),new Vector3(-1,0,0),0,2)
    .intersectObject(facade).length>0
  const closed=residences.flatMap(b=>[b.n+2,b.z-.9,b.z,b.z+.9,b.s-2])
  for(const z of closed){
    for(const y of [.1,1.08,2.19,3.03])assert.ok(hit(z,y))
    assert.equal(residenceHeight(x,z,0),null)
    assert.equal(residenceHeight(x,z,EAST_DECK),EAST_DECK)
    const p={x:x+1,y:1.6,z}
    fly(p,-2,0,0)
    assert.ok(p.x>x)
  }
  assert.ok(bridgePost(x-2,six.s,.235))
  for(const z of [seven.s+1,six.n-1]){
    for(const y of [.1,.76,1.96,2.18])assert.ok(hit(z,y))
    assert.equal(residenceHeight(x,z,0),null)
    const p={x:x+1,y:1.6,z}
    fly(p,-2,0,0)
    assert.ok(p.x>x)
  }
  for(const gate of [eastCourts[1],eastCourts[3]]){
    assert.ok(!hit(gate,2.75))
    for(const z of [gate-1,gate,gate+1]){
      assert.ok(!hit(z,1.08))
      const p={x:x+1,y:1.6,z}
      fly(p,-2,0,0)
      assert.equal(p.x,x-1)
    }
  }
  assert.equal(follow([[1149,eastCourts[1]],[1143.45,eastCourts[1]],[1143.45,seven.z]]),0)
})

test('东七东八共用东门岗亭避开小门，保留通往宿舍的车道',()=>{
  const {x,z}=eastCourt.gates.find(g=>g.z===eastCourts[0])
  for(const side of [-1,1])assert(bridgePost(x,z+side*7.48,.235))
  assert(bridgePost(x+1.2,z-7.48,.235))
  assert(!bridgePost(x+1.2,z-5,.4))
  for(let u=x-3;u<x+4;u+=.1)for(const v of [-2,0,2])assert(!bridgePost(u,z+v,1.08))
  assert.equal(residenceHeight(x,z-5,EAST_DECK),EAST_DECK)
})

test('东二东三西侧共用门可双向步行骑行，门柱及两侧围栏阻挡通行',()=>{
  const z=eastCourts[1],x=brickDorms[1].fence.west
  for(const offset of [-1,0,1]){
    const path=[[1157,z+offset],[x+4,z+offset]]
    assert.equal(follow(path),0)
    assert.equal(follow(path.reverse()),0)
    for(let u=1157;u<x+4;u+=.2)assert(outdoor(u,z+offset,.4,'bike'))
  }
  for(const side of [-1,1]){
    assert(bridgePost(x-.37,z+side*3.04,.235))
    assert(bridgePost(x,z+side*6,.235))
  }
})

const westDoors=[
  {x:brickDorms[1].fence.west,z:eastCourts[1],half:3.04},
  {x:dormX+WEST.rail,z:eastCourts[3],half:3.04}
]
test('东三和东四西门的两侧小门双向步行可通，蓝棚服务桌和棚脚避开通道',()=>{
  for(const {x,z,half} of westDoors){
    if(z===eastCourts[3])for(const j of [-1,1])for(let u=x-4;u<=x+3;u+=.1)
      assert(outdoor(u,z+j*1.35,1.08,'car'))
    assert(!outdoor(x-1.88,z+7.18))
    assert(!outdoor(x-.67,z+5.97))
    for(const side of [-1,1]){
      for(let u=x-4;u<=x+3;u+=.1)assert(outdoor(u,z+side*1.4,.4,'bike'))
      const lane=z+side*(half+1.2),path=[[x-4,lane],[x+3,lane]]
      assert.equal(follow(path),0)
      assert.equal(follow(path.reverse()),0)
      for(const offset of [half,half+2.4,7])assert(bridgePost(x,z+side*offset,.235))
    }
  }
})

test('东区十五处楼间院门，左右小门均可双向骑车且不能通汽车',()=>{
  const ride=buildRides(new Group())
  const gates=[...brickCourt.gates,...eastCourt.gates,...westCourt.gates,
    ...northCourt.gates,...courtEntrances.map(e=>e.gate)]
  assert.equal(new Set(gates.map(g=>[g.x,g.z].join())).size,15)
  assert(!nearDormGate(dormX+WEST.rail,eastCourts[2])) // 东五与东六之间是公共横路
  assert(!nearDormGate(brickDorms[0].fence.east,brickDorms[0].z)) // 东三独立楼梯口
  for(const {x,z,post,outer} of gates)for(const side of [-1,1]){
    const lane=z+side*(post+outer)/2
    assert(nearDormGate(x,lane),'小门不在上车范围内 '+[x,lane])
    for(const off of [post,outer])assert(bridgePost(x,z+side*off,.235),'缺少门柱 '+[x,z,off,side])
    assert(bridgePost(x,lane,1.08),'小门过宽 '+[x,lane])
    assert(!outdoor(x,lane,1.08,'car'))
    for(const dir of [-1,1]){
      const start=x-dir*4
      const p={x:start,z:lane,yaw:-dir*Math.PI/2,ground:crossingHeight(start,lane)}
      assert(ride.mount('bike',p,(u,v,r,h)=>outdoor(u,v,r,'bike',h)),'无法上车 '+[start,lane])
      assert.deepEqual([p.x,p.z],[start,lane])
      for(let i=0;i<160&&dir*(p.x-x)<4;i++)ride.step(p,0,-1,1/60,false,false)
      assert(dir*(p.x-x)>=4&&Math.abs(p.z-lane)<.001,'自行车受阻 '+[x,lane,dir,p.x])
    }
  }
})
