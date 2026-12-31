import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {labHeight} from '../src/labBridge.js'
import {academicGaps,academicLinks,academicRows,academicStop,spineDoorHalf,spineLobbyDepth} from '../src/academicPlan.js'
import {labCourt} from '../src/labCourt.js'
import {spineX,spineY,spineWells,spineStairs,cornerStair,spineStart,onSpine,spineHeight,spineExit,spineLocation,
  informationPortal,spineBalconies,spineLandingHeight,southStairStart,scienceBalconyStart} from '../src/academicSpine.js'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {outdoor} from '../src/campus.js'
import {junctions} from '../src/campusPlan.js'
import {above,districtAt,districtOrbit} from '../src/campusUI.js'

const scene=new Group(),quad=buildEngineeringQuad(scene)
scene.updateMatrixWorld(true)
const slab=scene.getObjectByName('实验区中央天桥 · 连续桥板')
const links=academicLinks.filter(link=>link[3])
const [labX,labZ,labW,labD]=academicRows[0][1],labWest=labX-labW/2,labNorth=labZ-labD/2
const north=spineStairs.filter(s=>s.dir<0&&s!==cornerStair),south=spineStairs.filter(s=>s.dir>0)
const [wide]=south
const lanes=[-3,-1,1,3].map(side=>spineX+side*wide.w/8)

// Advance in small steps, carrying the actual floor height through every
// junction. A route above a road must never fall through to the road.
function walk(path,ground=0){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v,target]=path[i]
    const n=Math.ceil(Math.hypot(u-x,v-z)/.13)
    for(let j=1;j<=n;j++){
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n
      let y=spineHeight(a,b,ground)
      if(y===undefined){
        assert(outdoor(a,b)&&!quad.blocked(a,b),'blocked approach at '+[a,b])
        y=0
      }
      assert(Number.isFinite(y)&&Math.abs(y-ground)<.17,'discontinuity at '+[a,b,ground,y])
      if(y>1e-6)assert(onSpine(a,b,y),'wrong floor at '+[a,b,y])
      ground=y
    }
    if(target!==undefined)assert(Math.abs(ground-target)<1e-5,'wrong landing at '+[u,v,ground,target])
  }
  return ground
}

test('the north pair and the south grand stair join 实四 and the eight other second-floor lobbies',()=>{
  assert.equal(north.length,2)
  assert.equal(south.length,1)
  assert.deepEqual(links.map(row=>row[2]),[773.5,848,922.5,997])
  const turn=north[0].z+3
  const route=[[cornerStair.x,turn],[cornerStair.x,labZ],[labWest+10,labZ,spineY],
    [cornerStair.x,labZ],[cornerStair.x,turn],[spineX,turn,spineY]]
  assert(spineLocation(labWest+10,labZ,spineY))
  for(const [west,east,z] of links){
    route.push([spineX,z,spineY],[west-10,z,spineY],[east+10,z,spineY],[spineX,z,spineY])
    for(const x of [west-10,east+10])assert(spineLocation(x,z,spineY))
  }
  for(const [i,x] of lanes.entries()){
    const a=north[i%2],b=wide
    const path=[[a.x,a.foot-2,0],[a.x,a.z+3,spineY],[spineX,a.z+3],...route,
      [spineX,b.z-3],[x,b.z-3,spineY],[x,b.foot+2,0]]
    assert.equal(walk(path),0)
    assert.equal(walk(path.reverse()),0)
  }
  const {x,z,ground}=spineStart
  assert.equal(districtAt(x,z,ground),'academicSpine')
  assert.equal(districtAt(1470,741,0),'teaching')
  assert.equal(districtAt(1470,741,spineY),'academicSpine')
  assert.match(spineLocation(spineX,741,0),/桥下步道/)
  for(const [,v] of [junctions.eng2,junctions.eng3,junctions.eng4])assert.equal(spineLocation(spineX,v,0),undefined)
  assert.equal(spineHeight(x,z,ground),spineY)
  assert(spineLocation(x,z,ground))
})

test('a single slab spans the north–south walk and every cross passage, stopping at the rails',()=>{
  assert(slab)
  function deck(x,z){
    const hit=new Raycaster(new Vector3(x,spineY+2,z),new Vector3(0,-1,0)).intersectObject(slab)[0]
    assert(hit&&Math.abs(hit.point.y-spineY)<.03,'missing slab at '+[x,z])
    assert.equal(spineHeight(x,z,spineY),spineY)
  }
  for(let z=north[0].z+1;z<south[0].z;z++)deck(spineX,z)
  for(let x=cornerStair.x;x<=labWest+10;x+=.5)deck(x,labZ)
  for(let z=cornerStair.z+1;z<=north[0].z+3;z+=.5)deck(cornerStair.x,z)
  assert.equal(spineHeight(labWest+12,labZ,spineY),null)
  assert(!onSpine(links[0][0],labZ,spineY))
  for(const [west,east,z] of links){
    for(let x=west-10;x<=east+10;x+=.5)for(const dz of [-2,0,2])deck(x,z+dz)
    for(const x of [west-12,east+12])assert.equal(spineHeight(x,z,spineY),null)
    const hit=new Raycaster(new Vector3(west-10,spineY+1.55,z),new Vector3(1,0,0),.01,east-west+20)
      .intersectObject(scene)[0]
    assert(!hit,'obstructed opening at '+hit?.point.toArray())
  }
  for(const {mid:z} of academicGaps.slice(1))for(const side of [-1,1]){
    deck(spineX+side*(wide.w/2-.75),z)
    assert.equal(spineHeight(spineX+side*wide.w/2,z,spineY),null)
  }
})

test('实四西门保留门外两侧的护栏，压顶不穿过门厅背墙',()=>{
  for(const side of [-1,1]){
    const origin=new Vector3(labWest+spineLobbyDepth+1,spineY+.19,labZ+side*spineDoorHalf)
    const hits=new Raycaster(origin,new Vector3(-1,0,0),0,1.1).intersectObject(scene)
    assert.equal(hits.length,1)
    assert.match(hits[0].object.name,/实四 · 两翼实验室/)
    for(const h of [.19,1.15]){
      const p=new Vector3(labWest+1.71,spineY+h,labZ+side*3.4)
      const [rail]=new Raycaster(p,new Vector3(0,0,side),0,1.1).intersectObject(scene)
      assert.ok(rail?.distance>.85)
    }
  }
})

test('实四小梯第一级与北外墙齐平，梯顶接入二楼侧廊',()=>{
  const s=cornerStair
  assert.equal(s.foot,labNorth)
  assert(s.z<labZ-4.45)
  const surface=z=>new Raycaster(new Vector3(s.x,1,z),new Vector3(0,-1,0)).intersectObject(scene)[0].point.y
  assert(surface(labNorth-.1)<.05)
  assert(surface(labNorth+.1)>.15)
  assert.equal(spineHeight(s.x,labNorth-.1,0),undefined)
  assert(spineHeight(s.x,labNorth+.1,0)>0)
})

test('实四北端双梯退到楼间平台，楼角小梯经贴楼侧廊接入同一层',()=>{
  const s=cornerStair
  assert.equal(spineStairs.length,4)
  assert(s.x<labWest&&labWest-s.x<3&&s.w<north[0].w)
  for(const a of north){
    assert.equal(a.z,717)
    assert.equal(a.foot,701)
    assert.equal(a.runs.length,3)
    const route=[[s.x,s.foot-2],[s.x,labZ,spineY],[s.x,a.z+2],[a.x,a.z+2],[a.x,a.foot-2,0]]
    assert.equal(walk(route),0)
    assert.equal(walk(route.reverse()),0)
  }
  for(const x of [north[0].x,spineX,north[1].x]){
    for(let z=658;z<701;z++){
      const ray=new Raycaster(new Vector3(x,10,z),new Vector3(0,-1,0))
      assert.equal(ray.intersectObject(slab).length,0,'old deck at '+[x,z])
      assert(!onSpine(x,z,spineY))
    }
  }
  assert.equal(walk([[spineX,653],[spineX,733]]),0)
  assert.equal(walk([[spineX,s.foot-3],[s.x,s.foot-3],[s.x,labZ],[labWest+10,labZ]]),spineY)
  const y=walk([[s.x,s.foot-1],[s.x,s.foot+5]])
  assert.match(spineLocation(s.x,s.foot+5,y),/小梯/)
  assert.equal(spineLandingHeight(s.x,s.foot+5,y+2),y)
  const ray=new Raycaster(new Vector3(s.x,spineY+1.2,s.z),new Vector3(0,0,1),.01,40)
  assert(!ray.intersectObject(scene).length,'rail or sign across the side gallery')
})

test('the north light wells are open to the ground and guarded on all four sides',()=>{
  assert.equal(spineWells.length,16)
  const slots=spineWells.slice(0,4)
  assert(slots.every(([[x,z]])=>x===slots[0][0][0]&&x<spineX&&z>north[0].z))
  assert.equal(new Set(slots.map(([[,z]])=>z)).size,4)
  for(const [[x,z],,[u,v]] of spineWells){
    const a=(x+u)/2,b=(z+v)/2
    const ray=new Raycaster(new Vector3(a,spineY+2,b),new Vector3(0,-1,0),0,spineY+1.8)
    assert(!ray.intersectObject(scene)[0])
    assert(!onSpine(a,b,spineY))
    assert.equal(spineHeight(a,b,spineY),null)
    assert.equal(spineHeight(a,b,0),undefined)
    for(const [i,j] of [[x,b],[u,b],[a,z],[a,v]])assert.equal(spineHeight(i,j,spineY),null)
  }
})

test('中央天桥南北通道对齐四组格栅，工三、工四东厅可从采光井西侧下北梯',()=>{
  for(const [west,east,z] of links){
    assert.equal(east-west,17)
    assert.equal(spineX,(west+east)/2)
    assert.equal(spineX-wide.w/2-west,3)
    assert.equal(east-spineX-wide.w/2,3)
    const centre=new Vector3(spineX,29.9,z)
    for(const dir of [-1,1]){
      const [hit]=new Raycaster(centre,new Vector3(dir,0,0),0,9).intersectObject(scene)
      assert(hit&&Math.abs(hit.point.x-spineX-dir*(wide.w/2-.36))<.01)
    }
    if(z>=academicGaps[2].mid)continue
    const x=west-10.5,route=spineExit({x,z,ground:spineY})
    assert.deepEqual(route.at(-1),[...junctions.road3,0])
    assert.equal(walk([[x,z],...route],spineY),0)
    const [u]=route[0],edge=spineWells[0][0][0]
    assert(u>spineX-wide.w/2&&u<edge)
    const ray=new Raycaster(new Vector3(u,spineY+1.62,z),new Vector3(0,0,-1),.01,z-north[0].z-2)
    assert(!ray.intersectObject(scene)[0])
  }
})

test('navigation descends a real flight before rejoining the road network',()=>{
  function exit(x,z,ground){
    const route=spineExit({x,z,ground})
    assert(route?.length,'no exit from '+[x,z,ground])
    assert.equal(walk([[x,z],...route],ground),0)
    const [a,b]=route.at(-1)
    assert([junctions.road3,junctions.eng6].some(([u,v])=>u===a&&v===b))
  }
  for(const [[x,z],,[u,v]] of spineWells){
    exit(x-.78,(z+v)/2,spineY)
    exit(u+.78,(z+v)/2,spineY)
  }
  exit(labWest+10,labZ,spineY)
  for(const [west,east,z] of links){
    for(const x of [west-10,spineX,east+10])exit(x,z+1.5,spineY)
  }
  for(const s of spineStairs){
    const z=(s.z+s.foot)/2
    const x=s===wide?lanes[1]:s.x
    const y=walk([[x,s.foot+s.dir],[x,z]])
    assert(y>0&&y<spineY)
    assert.equal(spineHeight(s.x,z,0),null)
    assert.equal(spineHeight(s.x+s.w/2-.02,z,y),null)
    exit(x,z,y)
  }
  assert(!spineExit({x:spineX,z:junctions.eng2[1],ground:0}))
})

test('实四前庭导航绕开树池、侧廊支柱和小梯',()=>{
  for(const [x,z] of [[1480,693],[1469.65,694],[1471.25,656],[1474,683],[1479.5,cornerStair.z+2.25],
    [1482.75,labNorth+2],[1469.75,667],[cornerStair.x,cornerStair.foot],...north.map(s=>[s.x,s.foot])]){
    const path=spineExit({x,z,ground:0})
    assert.deepEqual(path.at(-1),[...junctions.road3,0])
    assert.equal(walk([[x,z],...path]),0)
  }
})

test('the covered footpath forks around the south stair and both cross streets stay open',()=>{
  assert(quad.blocked(spineX,wide.z+5))
  for(const side of [-1,1]){
    const u=spineX+side*(wide.w/2+1.42),turn=wide.z-2
    assert.equal(walk([[spineX,north[0].foot-2],[spineX,turn],[u,turn],[u,1036],[spineX,1036]]),0)
    for(const [x,z] of [[spineX+side*2,1015.5],[u,1026]]){
      const route=spineExit({x,z,ground:0})
      assert.equal(walk([[x,z],...route]),0)
      assert.deepEqual(route.at(-1),[...junctions.eng6,0])
    }
  }
  for(const [x,z] of [junctions.eng2,junctions.eng3,junctions.eng4]){
    for(const dz of [-2.3,0,2.3]){
      for(let u=x;u<=1484;u+=.5){
        assert(outdoor(u,z+dz,1.08,'car')&&!quad.blocked(u,z+dz,1.08),'blocked road at '+[u,z+dz])
        assert.equal(spineHeight(u,z+dz,0),undefined)
        assert(!onSpine(u,z+dz,0))
      }
      // The deck itself is at 4.60 m. Probe just below the lowest stringer.
      for(const y of [1.6,3.87]){
        const hit=new Raycaster(new Vector3(x,y,z+dz),new Vector3(1,0,0),.01,1484-x).intersectObject(scene)[0]
        assert(!hit,'beam or column at '+hit?.point.toArray())
      }
    }
  }
})

test('the skywalk view keeps both ends in frame on desktop and portrait screens',()=>{
  for(const aspect of [1280/760,390/844]){
    const pose=above(districtOrbit('academicSpine'),aspect)
    const camera=new PerspectiveCamera(pose.fov,aspect,1.5,12000)
    camera.position.set(pose.x,pose.y,pose.z)
    camera.rotation.set(pose.pitch,pose.yaw,0,'YXZ')
    camera.updateMatrixWorld()
    for(const {x,w,foot} of spineStairs)for(const side of [-1,1]){
      const p=new Vector3(x+side*w/2,0,foot).project(camera)
      assert(Math.abs(p.x)<.92&&p.y>-.8&&p.y<.55,'stair foot hidden behind controls')
    }
  }
})

test('the south steps span the former gap, with three runs, unobstructed landings and pale divider rails',()=>{
  assert.equal(wide.runs.length,3)
  assert.equal(wide.rails.length,3)
  assert.equal(wide.w,11)
  const {x,z}=southStairStart
  assert.equal(districtAt(x,z,0),'academicSpine')
  assert.equal(walk([[x,z],[x,wide.z-1]]),spineY)
  for(const [i,{a,b,h}] of wide.runs.entries()){
    const v=wide.z+(a+b)/2
    for(const u of wide.rails){
      const ray=new Raycaster(new Vector3(u,9,v),new Vector3(0,-1,0),0,9)
      const levels=ray.intersectObject(scene).map(hit=>hit.point.y)
      const y=h+wide.rise/2
      assert(levels.some(l=>Math.abs(l-y-1.04)<.09),'missing divider at '+[u,v])
      assert(levels.some(l=>Math.abs(l-y)<.2),'gap under rail at '+[u,v])
      assert.equal(spineHeight(u,v,y),null)
    }
    for(const u of lanes){
      const ground=walk([[u,wide.foot+1],[u,v]])
      const path=spineExit({x:u,z:v,ground})
      assert.equal(walk([[u,v],...path],ground),0)
    }
    if(i===2)continue
    const rest=wide.z+b+wide.rest/2
    assert.equal(walk([[lanes[0],rest],[lanes.at(-1),rest]],h),h)
    const across=new Raycaster(new Vector3(lanes[0],h+.8,rest),new Vector3(1,0,0),.01,lanes.at(-1)-lanes[0])
    assert(!across.intersectObject(scene)[0])
    const route=spineExit({x:spineX,z:rest,ground:h})
    assert.equal(walk([[spineX,rest],...route],h),0)
  }
})

test('工一东门顶板与阳台底面接平，接缝两侧均只有一层可见天花',()=>{
  const {x:face,z,top}=informationPortal
  const {back}=spineBalconies[0],eye=spineY+1.62
  for(const x of [face-spineLobbyDepth+.08,back-.01,back+.01,face-6.25,face-.2]){
    for(const dz of [-3.7,.23,3.7]){
      const ray=new Raycaster(new Vector3(x,eye,z+dz),new Vector3(0,1,0),0,top-eye+.01)
      const hits=ray.intersectObject(scene)
      assert.equal(hits.length,1,'天花缺失或重叠 '+[x,z+dz])
      assert.ok(Math.abs(hits[0].point.y-top)<.001)
    }
  }
})

test('both third-floor balconies are reached from the concourse and have clear exits around their columns',()=>{
  assert.equal(spineBalconies.length,2)
  assert(spineBalconies[0].y>spineBalconies[1].y)
  const {x,z,ground}=scienceBalconyStart
  assert.match(spineLocation(x,z,ground),/理学院 · 三楼阳台/)
  assert.equal(districtAt(x,z,ground),'academicSpine')
  for(const b of spineBalconies){
    const {stair:s,y,dir,pier}=b,u=(b.jamb+pier)/2,v=(b.turn+s.z)/2
    const path=[[spineX,b.z],[s.x,b.z,spineY],[s.x,v,y],[u,v,y],[u,b.south-1,y]]
    assert.equal(walk(path,spineY),y)
    assert.equal(walk(path.reverse(),y),spineY)
    // Check the open stair heads and feet against the rendered handrails,
    // including the south-facing flight above the engineering entrance.
    assert.equal(s.dir,dir)
    for(const [a,c,h] of [[b.z,s.foot-dir,spineY],[s.z+dir,v,y]]){
      const ray=new Raycaster(new Vector3(s.x,h+1.62,a),new Vector3(0,0,-dir),0,Math.abs(c-a))
      assert(!ray.intersectObject(scene)[0])
    }
    assert.match(spineLocation(u,b.south-1,y),/三楼阳台/)
    assert.equal(spineHeight(u,b.south,y),null)
    assert.equal(spineHeight(b.edge,b.z,y),null)
    for(const [a,c,half] of b.posts){
      assert.equal(spineHeight(a,c,y),null)
      const ray=new Raycaster(new Vector3(u,y+1.62,c),new Vector3(Math.sign(a-u),0,0),.01,Math.abs(a-u))
      const [hit]=ray.intersectObject(scene)
      assert(hit&&Math.abs(Math.abs(hit.point.x-a)-half)<.01,'misaligned balcony post at '+[a,c])
    }
    assert.equal(spineLandingHeight(u,b.z,y+2),y)
    assert.equal(spineLandingHeight(u,b.z,spineY+2),spineY)
    for(const a of [u,b.edge+dir*1.25,b.jamb+dir*2]){
      for(const c of [b.north+1,b.z,b.south-1]){
        const ray=new Raycaster(new Vector3(a,y+1.6,c),new Vector3(0,-1,0),.01,2)
        const hit=ray.intersectObject(scene)[0]
        assert(hit&&Math.abs(hit.point.y-y)<.03,'missing balcony at '+[a,c])
        const route=spineExit({x:a,z:c,ground:y})
        assert.equal(walk([[a,c],...route],y),0)
      }
    }
    for(const dist of [1,s.length/2,s.length-1]){
      const c=s.z+s.dir*dist,ground=walk([[s.x,b.z],[s.x,c]],spineY)
      assert.equal(spineHeight(s.x,c,0),undefined)
      assert.equal(spineHeight(s.x,c,spineY),null)
      const route=spineExit({x:s.x,z:c,ground})
      assert.equal(walk([[s.x,c],...route],ground),0)
    }
  }
})

test('实四与实三之间的架空平台三条通道贯通，底层留出步行空间',()=>{
  const {north,south,mid}=labCourt,span=south-north
  assert.equal(north,labZ+labD/2)
  assert.equal(south,academicRows[1][1][1]-academicRows[1][1][3]/2)
  assert.equal(span,43.25)
  assert.equal(mid,733.25)
  for(const z of [mid-span/3,mid,mid+span/3]){
    for(let x=spineX;x<=1608;x+=.125){
      const v=spineHeight(x,z,spineY)
      assert.equal(v===undefined?labHeight(x,z,spineY):v,spineY,'deck at '+[x,z])
    }
    const hit=new Raycaster(new Vector3(spineX,spineY+1.55,z),new Vector3(1,0,0),.01,1608-spineX).intersectObject(scene)[0]
    assert(!hit,'obstacle at '+hit?.point.toArray())
  }
  for(let x=spineX;x<=1608;x+=.25)assert(!quad.blocked(x,mid,.235),'ground at '+x)
  const below=new Raycaster(new Vector3(spineX,1.62,mid),new Vector3(1,0,0),.01,1608-spineX)
  assert.equal(below.intersectObject(scene).length,0,'ground passage blocked under platform')
  const stop=academicStop(academicRows[0][1])
  assert.equal(walk([[stop.x,mid],[stop.x,stop.z]]),0)
  for(const z of [mid-span/6,mid+span/6])for(const x of [labX-6.7,labX+6.7]){
    assert.equal(spineHeight(x,z,spineY),null,'upper gallery pier at '+[x,z])
    assert.equal(spineHeight(x,z,0),undefined)
  }
})
