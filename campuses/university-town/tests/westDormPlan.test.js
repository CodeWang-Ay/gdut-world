import test from 'node:test'
import assert from 'node:assert/strict'
import {westRows,westLinks,westLinkAt,overWestWell,allWestRows,westCourtRows,westCourtLinks,westFences,westGates,westPiers} from '../src/westDormPlan.js'
import {residenceHeight,residenceName,residenceRoute,residenceAt,onLink,linkDecks,nearDormGate} from '../src/eastBridges.js'
import {Group,Raycaster,Scene,Vector3} from 'three'
import {buildRides} from '../src/rides.js'
import {buildFlightCollision} from '../src/flightCollision.js'
import {DEPTH} from '../src/galleries.js'
import {dormitory} from '../src/east.js'
import {roomContext} from '../src/dormRest.js'
import {bunks} from '../src/room532.js'
import {buildWestDorms} from '../src/westDorms.js'
import {buildingRoomAt,STOREY,FLOORS,TOP} from '../src/eastPaths.js'
import {outdoor} from '../src/campus.js'
import {nearestLane} from '../src/campusPlan.js'

const [ten,eleven,twelve]=westRows
// Navigation waypoints are only targets. Recompute the floor after every
// step to catch a missing bridge slab, inaccessible landing or blocked turn.
function follow(path,h=0,rooms){
  for(let i=1;i<path.length;i++){
    const [u,v]=path[i-1],[a,b,target]=path[i]
    const count=Math.ceil(Math.hypot(a-u,b-v)/.12)
    for(let j=1;j<=count;j++){
      const x=u+(a-u)*j/count,z=v+(b-v)*j/count
      let next=residenceHeight(x,z,h,.235,rooms)
      if(next===undefined&&!h&&outdoor(x,z,.235))next=0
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

test('West 10–12 have two open wells, a full-depth central landing and three clear gallery crossings',()=>{
  assert.deepEqual(westRows.map(b=>b.name),['西十','西十一','西十二'])
  for(const b of westRows){
    const {x,z,X,Z,galleries:[n,s]}=b
    assert.equal(residenceAt(x,z),b)
    assert.equal(b.wells.length,2)
    assert.deepEqual(b.stairs.map(a=>a.name),['西梯','中梯','东梯'])
    assert.equal(follow([b.road,[x,s],[x,n],[x,b===twelve?b.n+.6:b.n-1]]),0)
    assert(!outdoor(x,z,1.08,'car'))
    for(const [u,v] of b.posts)assert.equal(residenceHeight(X(u),Z(v)),null)
    for(const [l,r] of b.wells){
      const u=X((l+r)/2)
      assert(overWestWell(b,u,z))
      assert(!overWestWell(b,x,z))
      assert.equal(residenceHeight(u,z),0)
      assert.equal(residenceHeight(u,z,STOREY),null)
      for(const v of [10.94,16.46])assert.equal(residenceHeight(u,Z(v),TOP),null)
    }
    for(let k=0;k<FLOORS;k++){
      const h=k*STOREY,w=X(-b.terrace),e=X(b.terrace)
      assert.equal(follow([[w,n],[e,n],[e,s],[w,s],[w,n],[x,n],[x,s]],h),h)
      assert.equal(residenceName(x,z,h),b.name+' · 中梯 · '+(k+1)+' 楼')
    }
  }
})

test('both bridges join seamlessly through West 11 at 2F only, with open streets below',()=>{
  assert.equal(westLinks.length,2)
  const {left,right}=westLinks[0]
  const center=(left+right)/2
  assert.ok(Math.abs(right-left-6.05)<1e-6)
  for(const x of [left+.55,center,right-.55]){
    const path=[[x,ten.galleries[0]],[x,eleven.z],[x,twelve.galleries[1]]]
    assert.equal(follow(path,STOREY),STOREY)
    assert.equal(follow(path.reverse(),STOREY),STOREY)
  }
  for(const link of westLinks){
    const {north,south,northern,southern}=link
    const x=(left+right)/2,z=(north+south)/2
    assert.equal(westLinkAt(x,z),link)
    assert.equal(residenceName(x,z,STOREY),southern.name+' ↔ '+northern.name+' · 二楼天桥')
    assert.equal(residenceHeight(x,z,0),undefined)
    assert(outdoor(x,z,1.08,'car'))
    assert(!onLink(x,z,0))
    assert.equal(residenceHeight(x,z,2*STOREY),null)
    for(const u of [left+.1,right-.1])assert.equal(residenceHeight(u,z,STOREY),null)
    exit(northern,left+.56,north+1,STOREY)
    exit(southern,right-.56,south-1,STOREY)
  }
  const x=ten.X(ten.terrace)
  assert.equal(residenceHeight(x,ten.s-.1,STOREY),null)
  assert.equal(residenceHeight(x,twelve.n+.1,STOREY),null)
})

test('all West 1–12 staircases reach 7F in both directions and support departure mid-flight',()=>{
  for(const b of allWestRows)for(const a of b.stairs){
    const x=b.X(a.center),half=b.X(a.half),run=b.X((a.flight+a.turn)/2)
    const up=b.Z(a.up),down=b.Z(a.down),start=b.X(a.flight+.12*a.dir)
    assert.equal(residenceHeight(run,b.z,STOREY/4),null)
    assert.equal(residenceHeight(start,down,0),null)
    assert.equal(residenceHeight(start,up,TOP),null)
    const path=[[x,b.z,0]]
    for(let i=0;i<FLOORS-1;i++){
      path.push([x,up,i*STOREY],[half,up,(i+.5)*STOREY],[half,down],[x,down,(i+1)*STOREY])
      exit(b,run,up,(i+.25)*STOREY)
      exit(b,run,down,(i+.75)*STOREY)
      exit(b,half,b.z,(i+.5)*STOREY)
    }
    assert.equal(follow(path),TOP)
    assert.equal(follow(path.reverse(),TOP),0)
  }
})

test('the visible decks have clear openings and solid floors in both close and aerial views',()=>{
  const scene=new Scene(),prepare=buildWestDorms(scene)
  scene.updateMatrixWorld()
  const x=eleven.X(eleven.terrace),start=ten.galleries[0],end=twelve.galleries[1]
  for(const eye of [{x,z:eleven.z,y:5},{x:0,z:0,y:300}]){
    prepare(eye)
    const meshes=[]
    scene.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
    const ray=new Raycaster(new Vector3(x,STOREY+.8,start),new Vector3(0,0,-1),0,start-end)
    assert.equal(ray.intersectObjects(meshes,false).length,0)
    ray.ray.direction.set(0,-1,0)
    for(const {north,south} of westLinks){
      ray.ray.origin.z=(north+south)/2
      const hit=ray.intersectObjects(meshes,false)[0]
      assert(Math.abs(hit.point.y-STOREY)<.05)
    }
    if(eye.y<100)for(const b of westRows){
      const centre=b.stairs[1],run=b.X((centre.flight+centre.turn)/2)
      for(const [v,h] of [[centre.up,STOREY/4],[centre.down,3*STOREY/4]]){
        ray.ray.origin.set(run,h+.5,b.Z(v))
        const hit=ray.intersectObjects(meshes,false)[0]
        assert(Math.abs(hit.point.y-h)<.18)
      }
    }
  }
})

test('all West 1–12 room doors open to four desks, loft beds and a private bathroom, with a way back to the street',t=>{
  const gradient=()=>({addColorStop(){}})
  const ctx=new Proxy({getImageData:()=>({data:[]}),createLinearGradient:gradient,
    createRadialGradient:gradient},{get:(o,k)=>o[k]??(()=>{})})
  const previous=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  t.after(()=>{if(previous)globalThis.document=previous
    else delete globalThis.document})
  const scene=new Scene(),east=dormitory(),{rooms}=east,prepare=buildWestDorms(scene,rooms)
  const ids=new Set(),at=(x,z,h)=>residenceHeight(x,z,h,.235,rooms)
  let last
  for(const b of allWestRows){
    prepare({x:b.x,z:b.z,y:4})
    const group=scene.getObjectByName(b.name+' · 双排宿舍')
    const labels=group.getObjectByName(b.name+' · 楼层门牌').geometry.attributes.position
    assert.equal(labels.count,((2*b.limit+1)*12-(b.passage?1:0))*4)
    for(let i=0;i<labels.count;i+=4){
      const u=(labels.getX(i)+labels.getX(i+1))/2,x=b.X(u)
      const sign=labels.getZ(i)<DEPTH/2?1:-1,z=v=>b.Z(sign>0?v:DEPTH-v)
      const h=Math.floor(labels.getY(i)/STOREY)*STOREY
      const q=b.local({x,z:z(9.5),ground:h,yaw:sign>0?0:Math.PI})
      const {number}=buildingRoomAt(q)
      ids.add(b.name+number)
      assert.equal(residenceName(x,z(9.5),h),b.name+' · '+number+' 门前')
      assert.equal(at(x,z(8),h),null)
      assert(rooms.action(q,(_,open)=>open()))
      if(last)assert.equal(at(...last),null)
      last=[x,z(8),h]
      const wc=b.X(u+sign*1.52)
      assert.equal(follow([[x,z(9.5)],[x,z(1.1)],[wc,z(1.1)]],h,rooms),h)
      assert.equal(residenceName(wc,z(1.1),h),b.name+' · '+number+' 独立卫生间')
      assert(rooms.furnished(b.name,number).getObjectByName('独立卫生间').visible)
      if(Math.abs(u)<.01||Math.abs(u)>28){
        exit(b,wc,z(1.1),h,rooms)
        if(Math.abs(u)<.01){
          // Near the cistern, shoe rack and jamb, a diagonal shortcut
          // to the door would cut through a fixture or the open leaf.
          for(const [dx,v] of [[2.04,1.04],[1.76,7.05],[-.38,7.92]]){
            const start=b.X(u+sign*dx)
            assert.equal(at(start,z(v),h),h)
            exit(b,start,z(v),h,rooms)
          }
        }
        for(const bed of bunks){
          const context=v=>roomContext(b.local({x:b.X(u+sign*bed.side*.77),z:z(v),ground:h}),east)
          assert.equal(context(bed.z).bed.id,bed.id)
          assert(context(bed.z).atDesk&&context(bed.ladderZ).atLadder)
        }
      }
    }
  }
  assert.equal(ids.size,468+1785)
})

test('西一至西九从首层入口上三楼，楼梯平台贯通两翼并避开天井',()=>{
  assert.deepEqual(westCourtRows.map(b=>b.name),['西一','西二','西三','西四','西五','西六','西七','西八','西九'])
  for(const b of westCourtRows){
    const [n,s]=b.galleries,w=b.X(-b.terrace),e=b.X(b.terrace)
    const end=['西四','西九'].includes(b.name)?b.n+.5:b.n-.5
    assert.equal(follow([b.road,[b.x,s],[b.x,n],[b.x,end]]),0)
    assert.equal(b.stairs.length,b.twin?4:3)
    for(const a of b.stairs){
      const x=b.X(a.center)
      assert.equal(follow([[b.x,s],[x,s],[x,n]]),0)
      assert.equal(follow([[w,n],[x,n],[x,s],[e,s],[e,n],[w,n]],2*STOREY),2*STOREY)
    }
    for(const [l,r] of b.wells)assert.equal(residenceHeight(b.X((l+r)/2),b.z,2*STOREY),null)
    if(b.passage){
      const x=b.X(b.passage*4.7)
      for(const h of [STOREY,2*STOREY,3*STOREY]){
        const bay=buildingRoomAt(b.local({x,z:s,ground:h}))
        assert.equal(!!bay,h!==2*STOREY)
        assert.equal(residenceHeight(x,b.s-3,h),h===2*STOREY?h:null)
      }
    }
  }
})

function crossing(a,offset=0){
  const {left,right,north,south,west,east,northern,southern}=a
  const x=(left+(a.entryRight??right))/2+offset,z=(north+south)/2+offset
  return west?[[west.X(west.terrace),z],[east.X(-east.terrace),z]]:
    [[x,northern.galleries[1]],[x,southern.galleries[0]]]
}

test('西区纵桥保留原内沿，外沿与相应楼端外廊齐平，错位开口不侵入寝室',()=>{
  for(const a of [...westLinks,...westCourtLinks]){
    if(a.west)continue
    const {side,northern:n,southern:s,left,right}=a
    const ref=linkDecks.find(l=>l.side===side)
    assert.ok(right-left>=ref.right-ref.left-1e-6)
    if(side<0){
      assert.equal(right,Math.min(n.X(-n.roomEdge),s.X(-s.roomEdge)))
      assert.equal(left,n.terraces[0].left)
      assert.equal(left,s.terraces[0].left)
    }else{
      assert.equal(left,s.X(s.roomEdge))
      assert.equal(right,s.terraces[1].right)
      if(n.passage)assert.equal(a.entryRight,n.X((n.passage+.5)*4.7))
      else assert.equal(right,n.terraces[1].right)
    }
  }
})

test('西七至西一双桥只往南北外扩，南桥末端平接西一转角',()=>{
  const [north,south]=westCourtLinks.filter(a=>a.west?.name==='西七')
  assert.equal(north.south,227.94)
  assert.equal(south.north,230.85)
  assert.ok(Math.abs(south.north-north.south-2.91)<1e-6)
  const h=south.deck,t=south.east.terraces[0]
  assert.equal(south.south,t.south)
  assert.equal(south.left,south.west.terraces[1].right)
  assert.equal(south.right,t.left)
  const x=t.left+.7,z=t.south-.66
  assert.equal(follow([[south.left-1,z],[x,z],[x,north.north+.7],[north.left-1,north.north+.7]],h),h)
  assert.equal(residenceHeight(t.right-.1,z,h),null)
  assert.equal(residenceHeight(370,229.4,h),undefined)
  exit(south.east,x,z,h)
})

test('两端新增外廊只在天桥层可走，沿挑出部分可以走完全程并下楼',()=>{
  const scene=new Scene(),prepare=buildWestDorms(scene)
  scene.updateMatrixWorld()
  for(const b of allWestRows){
    prepare({x:b.x,z:b.z,y:b.deck+1.6})
    const building=scene.getObjectByName(b.name+' · 天井宿舍')
    for(const t of b.terraces){
      const x=t.side<0?t.left+.6:t.right-.6
      assert(x<b.l||x>b.r)
      assert.equal(follow([[x,t.north+.6],[x,t.south-.6]],b.deck),b.deck)
      assert.equal(residenceHeight(x,b.z,b.deck+STOREY),null)
      assert.notEqual(residenceHeight(x,b.z,0),b.deck)
      exit(b,x,b.z,b.deck)
      const ray=new Raycaster(new Vector3(x,b.deck+1,b.z),new Vector3(0,-1,0),0,1.1)
      assert.ok(Math.abs(ray.intersectObject(building)[0].point.y-b.deck)<.05)
      ray.ray.origin.set(x,b.deck+.85,t.north+.6)
      ray.ray.direction.set(0,0,1)
      ray.far=t.south-t.north-1.2
      assert.equal(ray.intersectObject(building).length,0,b.name+' '+t.side)
    }
  }
})

test('两排楼各走两侧，西七至西一、西九至西三横跨街道。17 段只在三楼双向通行',()=>{
  assert.equal(westCourtLinks.length,17)
  const h=2*STOREY
  assert.deepEqual(westCourtLinks.filter(a=>a.west).map(a=>[a.west.name,a.east.name]),[['西七','西一'],['西七','西一'],['西九','西三']])
  for(const a of westCourtLinks){
    const {left,right,north,south,west,east,northern,southern}=a
    const x=(left+right)/2,z=(north+south)/2
    assert.equal(a.deck,h)
    assert.equal(residenceName(x,z,h),a.name)
    assert(!onLink(x,z,0))
    assert.equal(residenceHeight(x,z,0),undefined)
    for(const level of [STOREY,3*STOREY]){
      assert(!onLink(x,z,level))
      assert.equal(residenceHeight(x,z,level),null)
    }
    const half=(west?south-north:right-left)/2
    for(const dir of [-1,1])assert.equal(residenceHeight(west?x:x+dir*(half-.1),west?z+dir*(half-.1):z,h),null)
    assert.ok(half*2>=6.05-1e-6)
    for(const dir of [-1,1]){
      const offset=dir*(half-.55)
      assert.equal(residenceHeight(west?x:x+offset,west?z+offset:z,h),h)
      const blocked=!west&&x+offset>a.entryRight-.425
      assert.equal(residenceHeight(west?left+.1:x+offset,west?z+offset:north+.1,h),blocked?null:h)
      assert.equal(residenceHeight(west?right-.1:x+offset,west?z+offset:south-.1,h),h)
    }
    const opening=west?half:(a.entryRight-left)/2
    for(const offset of [0,.55-opening,opening-.55]){
      const path=crossing(a,offset)
      assert.equal(follow(path,h),h)
      assert.equal(follow(path.reverse(),h),h)
    }
    if(west){
      exit(west,left+.6,z,h)
      exit(east,right-.6,z,h)
    }else{
      exit(northern,x,north+.6,h)
      exit(southern,x,south-.6,h)
    }
    const road=nearestLane(x,z)
    assert(outdoor(road.x,road.z,1.08,'car'))
  }
})

test('三楼实际网格在远近景都有桥面，桥头无墙、栏杆或门楣挡路',()=>{
  const scene=new Scene(),prepare=buildWestDorms(scene)
  scene.updateMatrixWorld()
  const h=2*STOREY
  for(const a of westCourtLinks){
    const [[x,z],[u,v]]=crossing(a),cx=(x+u)/2,cz=(z+v)/2
    for(const y of [8,300]){
      prepare({x:cx,z:cz,y})
      const meshes=[]
      scene.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
      const ray=new Raycaster(new Vector3(x,h+.82,z),new Vector3(u-x,0,v-z).normalize(),0,Math.hypot(u-x,v-z))
      const hits=ray.intersectObjects(meshes,false)
      assert.equal(hits.length,0,a.name+' '+hits[0]?.object.name)
      ray.ray.origin.set(cx,h+.82,cz)
      ray.ray.direction.set(0,-1,0)
      assert(Math.abs(ray.intersectObjects(meshes,false)[0].point.y-h)<.05,a.name)
    }
  }
})

test('西区十八处共用院门对准楼间横路，东西两端围栏连续',()=>{
  assert.equal(westGates.length,18)
  for(const {x,z,w,d} of westFences){
    for(let t=-.5;t<=.5;t+=.025){
      const u=x+(w>d?w*t:0),v=z+(w>d?0:d*t)
      assert.equal(residenceHeight(u,v,0),null)
      assert(!outdoor(u,v))
    }
  }
  for(const rows of [westCourtRows.slice(0,4),westCourtRows.slice(4),westRows]){
    const first=rows[0],last=rows.at(-1)
    exit(first,first.x,first.s-1,0)
    assert.equal(residenceHeight(first.x,first.s),null)
    assert.equal(residenceHeight(last.x,last.n),null)
    for(const [i,b] of rows.slice(0,-1).entries()){
      const north=rows[i+1]
      const gates=westGates.filter(g=>g.z>north.s&&g.z<b.n&&(g.x===b.l||g.x===b.r))
      assert.deepEqual(gates.map(g=>g.x),[b.l,b.r])
      for(const {x,z,post,outer,side} of gates){
        assert.equal(z,north.streetAt(x))
        assert.equal(side,x===b.l?-1:1)
        assert(post>0&&post<outer&&outer<Math.min(z-north.s,b.n-z))
        for(const sign of [-1,1]){
          for(const offset of [post,outer])assert.equal(residenceHeight(x,z+sign*offset),null)
          for(let v=z+sign*outer;v>north.s&&v<b.n;v+=sign*.2)
            assert(!outdoor(x,v),'侧栏缺口 '+[x,v])
          for(let t=-4;t<=4;t+=.25){
            const u=x+t,v=north.streetAt(u)+sign*1.5
            assert(outdoor(u,v,1.08,'car'),'车道受阻 '+[u,v])
          }
        }
        assert.equal(follow([[x-2,z],[x+2,z]]),0)
      }
      assert.equal(follow([b.l,b.r].map(x=>[x,north.streetAt(x)])),0)
    }
  }
})

test('西区三十六个自行车小门均可双向步行、骑行，汽车须走主门',()=>{
  const rides=buildRides(new Group())
  for(const {x,z,post,outer} of westGates)for(const sign of [-1,1]){
    const lane=z+sign*(post+outer)/2
    assert(nearDormGate(x,lane),'小门不在原地上车范围内 '+[x,lane])
    assert(!outdoor(x,lane,1.08,'car'))
    for(const dir of [-1,1]){
      const start=x-dir*4
      assert.equal(follow([[start,lane],[x+dir*4,lane]]),0)
      const p={x:start,z:lane,yaw:-dir*Math.PI/2,ground:0}
      assert(rides.mount('bike',p,(u,v,r,h)=>outdoor(u,v,r,'bike',h)),'无法上车 '+[start,lane])
      assert.deepEqual([p.x,p.z],[start,lane])
      for(let i=0;i<160&&dir*(p.x-x)<4;i++)rides.step(p,0,-1,1/60,false,false)
      assert(dir*(p.x-x)>=4&&Math.abs(p.z-lane)<.001,'骑行受阻 '+[x,lane,dir,p.x])
    }
  }
})

test('西区主门和两扇小门上方无旧门梁，门柱与向院内打开的门扇可见且有碰撞',()=>{
  const scene=new Scene()
  buildWestDorms(scene)
  const fly=buildFlightCollision(scene)
  const model=scene.getObjectByName('西区宿舍 · 首层围栏与院门')
  const hit=(x,y,z)=>new Raycaster(new Vector3(x-1,y,z),new Vector3(1,0,0),0,2)
    .intersectObject(model).length>0
  for(const {x,z,post,outer,side} of westGates){
    assert(!hit(x,2.81,z),'旧门梁未移除 '+[x,z])
    for(const offset of [0,(post+outer)/2,-(post+outer)/2]){
      const v=z+offset
      assert(!hit(x,1.6,v))
      assert.equal(fly.trace({x:x-4,y:1.6,z:v},8,0,0),1,'门洞受阻 '+[x,v])
    }
    for(const sign of [-1,1])for(const offset of [post,outer]){
      const v=z+sign*offset
      assert(hit(x,1.6,v),'缺少门柱 '+[x,v])
      assert(fly.trace({x:x+side,y:1.6,z:v},-side*2,0,0)<1)
      // Cross the open leaf perpendicular to its bars, clear of the post.
      const u=x-side
      const ray=new Raycaster(new Vector3(u,.79,v-sign*1.2),new Vector3(0,0,sign),0,1.2)
      assert(ray.intersectObject(model).length,'缺少门扇 '+[u,v])
      assert.equal(residenceHeight(u,v-sign*.4),null,'门扇可穿过 '+[u,v])
      assert(!outdoor(u,v-sign*.4,.36,'bike'))
      assert(fly.trace({x:u,y:1.6,z:v-sign*1.2},0,0,sign*1.2)<1,'门扇无飞行碰撞 '+[u,v])
    }
  }
})

test('西六西七东西院门和南桥各保留两根桥柱，主车道和自行车小门畅通',()=>{
  const scene=new Scene()
  buildWestDorms(scene)
  scene.updateMatrixWorld()
  const model=scene.getObjectByName('西区宿舍 · 首层围栏与院门')
  const hit=(x,z,y)=>new Raycaster(new Vector3(x+1.5,y,z),new Vector3(-1,0,0),0,3)
    .intersectObject(model).length>0
  const six=westCourtRows[5],seven=westCourtRows[6]
  for(const x of [six.l,six.r]){
    const gate=westGates.find(g=>g.x===x&&g.z===seven.streetAt(x))
    assert.ok(gate)
    for(const sign of [-1,1]){
      const lane=gate.z+sign*(gate.post+gate.outer)/2
      for(const offset of [-.3,0,.3]){
        const z=lane+offset
        assert.ok(!hit(x,z,1.08))
        for(let t=-4;t<=4;t+=.2)assert(outdoor(x+t,z,.36,'bike'),'桥下自行车通道受阻 '+[x+t,z])
      }
    }
    const link=westCourtLinks.find(a=>a.southern===six&&Math.abs((a.left+a.right)/2-x)<3)
    assert.equal(westPiers.filter(p=>p.link===link).length,2)
  }
  assert.equal(westPiers.length,6)
  for(const {x,z,link} of westPiers){
    assert.ok(x>link.left&&x<link.right&&z>link.north&&z<link.south)
    for(const y of [1.08,3.8,5.9])assert.ok(hit(x,z,y))
    assert.equal(residenceHeight(x,z,0),null)
    assert.equal(residenceHeight(x,z,link.deck),link.deck)
    assert(!outdoor(x,z,.235))
  }
  for(let t=-4;t<=4;t+=.2)for(const offset of [-2,0,2]){
    for(const x of [six.l,six.r])assert(outdoor(x+t,seven.streetAt(x+t)+offset,1.08,'car'))
    assert(outdoor(370+offset,232.5+t,1.08,'car'))
  }
})
