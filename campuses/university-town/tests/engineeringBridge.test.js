import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Color,Group,Matrix4,Raycaster,Vector3} from 'three'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {bridgeExit,bridgeLocation,bridgeStairs,bridgeY,galleryY,galleryStairs,courtJoin,engineeringHeight,halls,hallStops,onEngineeringBridge,plazaLink} from '../src/engineeringBridge.js'
import {academicRows,academicGaps,westFrame} from '../src/academicPlan.js'
import {gallerySupports,courtPiers,westPortals,courtBridgeEnd} from '../src/hallGalleries.js'
import {thirdFlights} from '../src/thirdFlights.js'
import {buildSouthCourt} from '../src/southCourt.js'
import {stepHeight} from '../src/southSteps.js'
import {stepWest,stepCuts} from '../src/southPlazaPlan.js'
import {outdoor} from '../src/campus.js'

const scene=new Group()
const quad=buildEngineeringQuad(scene)
const court=buildSouthCourt(scene,{height:stepHeight,blocked:()=>false})
scene.updateMatrixWorld(true)
const slab=scene.getObjectByName('工学馆天桥 · 连续桥板')
const [eastStair,westStair]=bridgeStairs
const lobbyEnd=(west,label,y)=>label==='工三'&&y===bridgeY?thirdFlights.start-.6:west+19

function lobbyHeight(x,z,h){
  const floor=quad.labInteriors.height(x,z,h)
  return floor===undefined?engineeringHeight(x,z,h):floor
}

function walk(path,h=0){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v,target]=path[i]
    const n=Math.ceil(Math.hypot(x-u,z-v)/.13)
    for(let j=1;j<=n;j++){
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n
      let y=lobbyHeight(a,b,h)
      if(y===undefined){
        assert(outdoor(a,b)&&!quad.blocked(a,b,.235),'obstruction at '+[a,b])
        y=court.height(a,b,h)
      }
      assert(Number.isFinite(y)&&Math.abs(y-h)<.18,'step at '+[a,b,h,y])
      if(y>0&&y!==4.6)assert(onEngineeringBridge(a,b,y),'lost height at '+[a,b,y])
      h=y
    }
    if(target!==undefined)assert(Math.abs(h-target)<1e-6,'landing at '+[u,v,h,target])
  }
  return h
}

test('圆环广场东梯紧贴连廊，梯段和平台与西梯等宽等长，旧梯口补齐护栏',()=>{
  assert.equal(westStair.x,1258)
  assert.equal(eastStair.x+eastStair.w/2,plazaLink.west)
  assert.deepEqual(eastStair,{...westStair,x:1320.2})
  const {x,z,foot}=eastStair
  const rail=u=>new Raycaster(new Vector3(u,bridgeY+.96,z-1),new Vector3(0,0,1),0,2)
    .intersectObject(scene).length>0
  for(const oldX of [1285,1309.5]){
    assert(rail(oldX))
    assert.equal(engineeringHeight(oldX,z-.1,bridgeY),null)
    assert(!quad.blocked(oldX,z+5,.235))
  }
  assert(quad.blocked(x,z+5,.235))
  assert.equal(bridgeLocation(x,z+5,bridgeY*2/3),'大教室 · 广场东梯')
  for(const u of [x-2.3,x,x+2.3]){
    assert(!rail(u))
    assert.equal(walk([[u,foot+1],[u,z-1]]),bridgeY)
  }
  const route=bridgeExit({x:plazaLink.x,z:z+9,ground:bridgeY})
  assert.deepEqual(route.at(-1),[plazaLink.x,689.2,0])
  assert.deepEqual(route.slice(0,3),[[plazaLink.x,666,bridgeY],[x,666,bridgeY],[x,z,bridgeY]])
  assert.equal(walk([[plazaLink.x,z+9],...route],bridgeY),0)
})

test('from the ground to 工二 and 工一 and across to the south court in both directions',()=>{
  const {turnZ}=galleryStairs[0],second=halls[2].z
  const path=[[eastStair.x,690,0],[eastStair.x,666,bridgeY],[plazaLink.x,666],
    [plazaLink.x,turnZ],[1332,turnZ],[1332,halls[0].z],
    [1332,second],[1336.5,second],[1332,second],[1332,997],[1336.5,997,bridgeY],
    [1330,997],[1330,1025,4.6],[1335.5,1025],[1335.5,1036]]
  assert.equal(walk(path),4.6)
  assert.equal(walk(path.reverse(),4.6),0)
  assert.equal(bridgeLocation(1336.5,second,bridgeY),'工学二号馆 · 二楼西厅')
  assert.equal(bridgeLocation(1336.5,997,bridgeY),'工学一号馆 · 二楼西厅')
  assert.equal(engineeringHeight(1292,second,0),undefined)
  assert.equal(engineeringHeight(1292,second,bridgeY),null)
})

test('各馆连廊接到西厅，工三二楼中央下行梯前保留平台',()=>{
  for(const {x,z,west,label} of hallStops){
    const open=label==='工一'
    for(const v of [z-2,z,z+2]){
      // At 工三 the glass is stacked on both sides of the centre aisle.
      const path=label==='工三'?[[x,v],[x,z],[west+15,z],[west+15,v]]:[[x,v],[west+15,v]]
      assert.equal(walk(path,bridgeY),bridgeY)
      if(label==='工三'&&v!==z)assert.equal(engineeringHeight(west+10.5,v,bridgeY),null)
      for(let u=x;u<west+16;u+=.35){
        const hits=new Raycaster(new Vector3(u,8,v),new Vector3(0,-1,0)).intersectObject(slab)
        assert(hits.length&&Math.abs(hits[0].point.y-bridgeY)<.03,'missing deck at '+[u,v])
      }
    }
    // The west halls keep their full width right through to the corridor.
    assert.equal(lobbyHeight(west+16.96,z+2.4,bridgeY),bridgeY)
    for(const y of [bridgeY,galleryY]){
      const end=lobbyEnd(west,label,y)
      assert(Math.abs(walk([[west+6,z],[end,z],[west+6,z]],y)-y)<.001)
      assert.equal(engineeringHeight(west+19.78,z,y),open?y:null)
    }
  }
  assert.equal(engineeringHeight(1289,952,bridgeY),bridgeY)
  assert.equal(engineeringHeight(1289,959,bridgeY),undefined)
  assert.equal(court.height(1289,959,bridgeY),null)
  for(const [x,z] of [[1289,927],[1295,930],[1295,920],[1333.5,880],[1333.5,984]])
    assert.equal(engineeringHeight(x,z,bridgeY),null)
})

test('工四西门双扇向内敞开，两侧的返程导航都绕过门扇再从门中穿出',()=>{
  const {x,z,half}=westPortals.find(p=>p.hall.short==='工四')
  for(const side of [-1,1]){
    const start={x:x+1,z:z+side*3.5,ground:bridgeY}
    const ray=new Raycaster(new Vector3(start.x,bridgeY+1.62,start.z),new Vector3(0,0,-side),0,1.5)
    assert.equal(ray.intersectObject(scene)[0]?.object.name,'工四 · 玻璃门扇')
    assert.equal(lobbyHeight(start.x,z+side*half,bridgeY),null)
    assert.equal(lobbyHeight(start.x,z+side*half,galleryY),galleryY)
    const exit=bridgeExit(start)
    assert(exit[0][0]>x+half)
    assert.equal(walk([[start.x,start.z],...exit],bridgeY),0)
  }
})

test('工三南北露天连廊及三楼两翼保留东侧护栏',()=>{
  for(const [y,z] of [[bridgeY,812],[bridgeY,880],[galleryY,836],[galleryY,860]]){
    const ray=new Raycaster(new Vector3(1332.5,y+.96,z),new Vector3(1,0,0),0,1.1)
    const hit=ray.intersectObject(scene)[0]
    assert(Math.abs(hit?.point.x-1333.5)<.06)
    assert.equal(engineeringHeight(1333.5,z,y),null)
  }
})

test('综合楼北庭与双楼之间的平台西沿保持原位、东沿对齐南门第五条分缝，护栏内可通行',()=>{
  const deck=scene.getObjectByName('南门 · 二楼架空平台')
  const paved=(x,z)=>new Raycaster(new Vector3(x,6,z),new Vector3(0,-1,0),0,2)
    .intersectObjects([deck,slab]).length>0
  for(const z of [958,970,1026,1037]){
    for(const [edge,dir] of [[stepWest,1],[stepCuts[5],-1]]){
      const height=x=>{
        const y=engineeringHeight(x,z,bridgeY)
        return y===undefined?court.height(x,z,bridgeY):y
      }
      assert(paved(edge+dir*.05,z))
      assert(!paved(edge-dir*.05,z))
      assert.equal(height(edge+dir*.08),null)
      assert.equal(height(edge+dir*.85),bridgeY)
    }
  }
  const x=stepCuts[5]-2
  const {north,south}=academicGaps.at(-1)
  assert.equal(walk([[x,north+1],[x,south-1]],bridgeY),bridgeY)
  for(const z of gallerySupports.filter(v=>v>north+1&&v<south-1)){
    assert.equal(walk([[x,z],...bridgeExit({x,z,ground:bridgeY})],bridgeY),0)
  }
})

test('南门拼色石材跨过工一西厅与北侧平台的接缝，同一条带不变色',()=>{
  const floors=[]
  scene.traverse(obj=>{if(obj.name.endsWith('南门拼色铺装'))floors.push(obj)})
  const tint=(x,z)=>{
    const hit=new Raycaster(new Vector3(x,6,z),new Vector3(0,-1,0),0,2).intersectObjects(floors)[0]
    assert(hit,'missing stone at '+[x,z])
    return new Vector3().fromBufferAttribute(hit.object.geometry.attributes.color,hit.face.a)
  }
  for(const [x,z] of [[1288,946],[1290,946],[1297,950],[1299,950],[1321,970],[1305,1021]]){
    assert.deepEqual(tint(x,z),tint(x,1109))
  }
  assert.notDeepEqual(tint(1289,950),tint(1292,950))
})

test('综合楼北庭北孔向工一柱廊延伸，南孔横向展开，北孔两侧内收',()=>{
  const deck=scene.getObjectByName('南门 · 二楼架空平台')
  const decks=[slab,deck,scene.getObjectByName('综合楼 · 工二侧平台')]
  function opening(z){
    // Both cut faces must be visible from inside the opening.
    const [west,east]=[-1,1].map(dx=>{
      const ray=new Raycaster(new Vector3(1284,bridgeY-.3,z),new Vector3(dx,0,0),0,39)
      const hit=ray.intersectObject(deck)[0]
      assert(hit&&hit.face.normal.x*dx<0,'missing cut face at '+[z,dx])
      return hit.point.x
    })
    // Neither adjoining slab nor its collision surface may bridge the void.
    for(let x=west+.25;x<east;x+=.5){
      const ray=new Raycaster(new Vector3(x,bridgeY+.5,z),new Vector3(0,-1,0),0,1)
      assert.equal(ray.intersectObjects(decks).length,0,'covered void at '+[x,z])
      const h=engineeringHeight(x,z,bridgeY)
      assert.equal(h===undefined?court.height(x,z,bridgeY):h,null,'walkable void at '+[x,z])
    }
    return {west,east}
  }
  const south=opening(1013),north=opening(958),waist=opening(970),lobe=opening(980)
  assert(south.east-south.west>34)
  assert(north.east-north.west>52)
  assert(Math.abs(south.east-1305.8)<.25&&Math.abs(north.east-1320.6)<.25)
  assert(lobe.west<south.west-2)
  assert(waist.west>lobe.west+1&&waist.east<Math.min(north.east,lobe.east)-1)
})

test('两处镂空之间保留连续的二楼横向步道',()=>{
  const z=997
  // The walk crosses the two courts on the 工一 west lobby axis.
  const path=[[1263.55,958],[1263.55,z],[1297.75,z],[1312,z]]
  assert.equal(walk(path,bridgeY),bridgeY)
  assert.equal(walk(path.reverse(),bridgeY),bridgeY)
  assert.equal(walk([[1308,z],[1322,z],[1322,952],[1307.5,952]],bridgeY),bridgeY)
  assert.equal(walk([[1292,z],[1292,995.5]],bridgeY),bridgeY)
  const deck=scene.getObjectByName('南门 · 二楼架空平台')
  for(let x=1264;x<=1308;x+=.5){
    const ray=new Raycaster(new Vector3(x,bridgeY+.5,z),new Vector3(0,-1,0),0,1)
    assert(Math.abs(ray.intersectObject(deck)[0]?.point.y-bridgeY)<.025,'missing walk at '+[x,z])
  }
})

test('综合楼北平台与工二连廊水平接通，双向步行与实际铺面等高',()=>{
  const terrace=scene.getObjectByName('综合楼 · 工二侧平台')
  const z=945.5
  let h=4.6
  for(const dir of [1,-1])for(let i=0;i<=330;i++){
    const x=dir===1?1264+i/10:1297-i/10
    let y=engineeringHeight(x,z,h)
    if(y===undefined){
      assert(outdoor(x,z)&&!quad.blocked(x,z,.235)&&court.inZone(x,z),'obstruction at '+x)
      y=court.height(x,z,h)
    }
    assert.equal(y,4.6,'level deck at '+x)
    if(x>1266&&x<1289){
      const hit=new Raycaster(new Vector3(x,9,z),new Vector3(0,-1,0)).intersectObject(terrace)[0]
      assert(Math.abs(hit?.point.y-y)<.02,'surface at '+x)
    }
    h=y
  }
  assert.equal(h,4.6)
})

test('工一南面整段接入二楼平台，原台阶两侧均可平走',()=>{
  const {south}=halls.at(-1)
  for(const x of [1324.3,1330,1332.75]){
    const path=[[x,south-2.5],[x,south],[x,1022]]
    assert.equal(walk(path,4.6),4.6)
    assert.equal(walk(path.reverse(),4.6),4.6)
    const sight=new Raycaster(new Vector3(x,5.3,south-2.5),new Vector3(0,0,1),0,1024.5-south)
    assert.equal(sight.intersectObject(scene).length,0)
  }
})

test('工一三楼南口与直桥等宽，窗墙、端柱和旧栏杆不挡路',()=>{
  const {west,east,z}=courtBridgeEnd
  for(let i=0;i<=16;i++){
    const x=west+.45+(east-west-.9)*i/16
    for(const dy of [.2,.96,1.65]){
      const ray=new Raycaster(new Vector3(x,galleryY+dy,z-16),new Vector3(0,0,1),0,17)
      assert.equal(ray.intersectObject(scene).length,0,'blocked at '+[x,dy])
    }
    for(const v of [z-14,z-7,z-.1,z+.1]){
      const down=new Raycaster(new Vector3(x,galleryY+.35,v),new Vector3(0,-1,0),0,.5)
      assert(Math.abs(down.intersectObject(scene)[0]?.point.y-galleryY)<.03)
      assert.equal(v<z?lobbyHeight(x,v,galleryY):court.height(x,v,galleryY),galleryY)
    }
  }
  const side=new Raycaster(new Vector3(east-1,galleryY+1,1003),new Vector3(1,0,0),0,1.1)
  assert(Math.abs(side.intersectObject(scene)[0]?.distance-1)<.02)
})

test('directions leave all four lobbies, the plaza link and the west colonnade',()=>{
  const lobbies=halls.map(({z})=>[1337.5,z])
  for(const [x,z,ground=bridgeY] of [...lobbies,[1292,934],[1297,935],[1327.5,947],[1327.5,960],[1331.5,984],[eastStair.x,675,bridgeY*2/3],[1330,halls.at(-1).south-.8]]){
    const way=bridgeExit({x,z,ground})
    assert(way?.length,'missing exit at '+[x,z,ground])
    assert.equal(walk([[x,z],...way],ground),0)
  }
})

test('the sheltered walk remains open where the former through street is now a footpath',()=>{
  const {mid}=academicGaps.at(-1)
  assert.equal(walk([[1292,695],[1292,mid]]),0)
  assert(!outdoor(1292,mid,1.1,'car'))
  // The parking approach turns south at x=1292 before crossing 求是路.
  function clear(x,z){
    assert(outdoor(x,z,1.1,'bike')&&!quad.blocked(x,z,1.1))
    assert.equal(court.height(x,z,0,1.1),0)
    assert.equal(engineeringHeight(x,z,0),undefined)
  }
  for(const offset of [-2.25,0,2.25]){
    for(let x=1270;x<=1292;x+=.25)clear(x,952+offset)
    for(let z=952;z<=mid;z+=.25)clear(1292+offset,z)
    for(let x=1292;x<=1360;x+=.25)clear(x,mid+offset)
    for(let x=1270;x<=1360;x+=.25)clear(x,academicGaps[2].mid+offset)
  }
})

test('西廊各跨桥柱分列横向通道两侧，上下层共用支座轴线',()=>{
  for(const {north,south,mid} of academicGaps.slice(1)){
    const row=gallerySupports.filter(z=>z>north&&z<south)
    assert.equal(row.length,6)
    assert.deepEqual(row.slice(2,4),[mid-4.5,mid+4.5])
    for(const z of row.slice(1,-1)){
      for(const [x,y] of [[1323.5,1.5],[1338,1.5],[1326.88,bridgeY+1.5],[1333.12,bridgeY+1.5]]){
        const ray=new Raycaster(new Vector3(x,y,z-1),new Vector3(0,0,1),0,1)
        assert(ray.intersectObject(scene).length,'missing support at '+[x,y,z])
        if(y<bridgeY)assert(quad.blocked(x,z,.235))
        else assert.equal(engineeringHeight(x,z,bridgeY),null)
      }
    }
    for(const z of [mid-2.25,mid,mid+2.25]){
      const ray=new Raycaster(new Vector3(1315.5,1.5,z),new Vector3(1,0,0),0,27)
      assert.equal(ray.intersectObject(scene).length,0,'blocked crossing at '+z)
    }
  }
})

test('工一至工四东西端齐平，双层桥面沿同一直线穿过四座西厅',()=>{
  const upper=scene.getObjectByName('工学馆天桥 · 三楼连廊')
  for(const [[x,z,w]] of academicRows.slice(1)){
    assert.deepEqual([x-w/2,x+w/2],[1323,1466])
    for(const side of [-1,1]){
      const ray=new Raycaster(new Vector3(1323.5,36,z+side*13),new Vector3(0,-1,0),0,3)
      const roof=scene.getObjectByName('工学馆 · 屋面与连廊分缝')
      assert(Math.abs(ray.intersectObject(roof)[0]?.point.y-34.46)<.01,'missing west eave at '+z)
    }
  }
  for(const [y,mesh] of [[bridgeY,slab],[galleryY,upper]]){
    const path=hallStops.map(s=>[1332,s.z])
    assert.equal(walk(path,y),y)
    assert.equal(walk(path.reverse(),y),y)
    const start=halls[0].north+1,end=halls.at(-1).south-1
    for(let z=start;z<=end;z+=.5){
      const ray=new Raycaster(new Vector3(1332,y+1,z),new Vector3(0,-1,0),0,1.1)
      assert(Math.abs(ray.intersectObject(mesh)[0]?.point.y-y)<.03,'missing slab at '+[z,y])
    }
    const aisle=new Raycaster(new Vector3(1332,y+1.55,start),new Vector3(0,0,1),0,end-start)
    assert.equal(aisle.intersectObject(scene).length,0,'blocked aisle at '+y)
  }
  for(let z=748;z<=925;z+=.5){
    const ray=new Raycaster(new Vector3(1292,13,z),new Vector3(0,-1,0),0,8)
    assert.equal(ray.intersectObjects([slab,upper]).length,0,'extra span at '+z)
  }
})

test('工一西端屋面与综合楼格栅的两道横梁底面相接',()=>{
  const roof=scene.getObjectByName('工学馆 · 屋面与连廊分缝')
  for(const [x] of courtPiers)for(const z of [985,1008]){
    const down=new Raycaster(new Vector3(x,36,z),new Vector3(0,-1,0),0,3)
    const up=new Raycaster(new Vector3(x,34,z),new Vector3(0,1,0),0,2)
    const tile=down.intersectObject(roof)[0],beam=up.intersectObject(scene)[0]
    assert.match(beam.object.name,/南门 · 架空广场与连廊/)
    assert(Math.abs(tile.point.y-beam.point.y)<.01,'beam at '+[x,z])
  }
})

test('工一至工四的梯井、踏步和半层平台同轴，三楼外栏内不留铺砖条带',()=>{
  assert.equal(galleryStairs.length,4)
  const upper=scene.getObjectByName('工学馆天桥 · 三楼连廊')
  for(const [i,s] of galleryStairs.entries()){
    const {west,north,z}=halls[i]
    assert.equal(s.x,1323.75)
    assert.equal(s.w,6.5)
    assert(Math.abs(s.z-north)<.06)
    assert(Math.abs(s.bend-north-3)<1e-6)
    assert(Math.abs(s.foot-north-7.48)<1e-6)
    // Look through the old 1.15 m ledge. The first surface must be the
    // half-landing, including under the strip right beside the outer beam.
    for(const u of [1322,1323.75,1325.5]){
      for(const offset of [.2,.75]){
        const edge=new Raycaster(new Vector3(u,galleryY+1,north+offset),new Vector3(0,-1,0))
        assert.equal(edge.intersectObject(upper).length,0)
        assert(Math.abs(edge.intersectObject(scene)[0]?.point.y-s.mid)<.03)
      }
      assert.equal(engineeringHeight(u,north+.75,s.mid),s.mid)
      assert.equal(engineeringHeight(u,north+.75,galleryY),null)
      const rail=new Raycaster(new Vector3(u,galleryY+.69,north-1),new Vector3(0,0,1),0,1.1)
      assert(Math.abs(rail.intersectObject(scene)[0]?.point.z-north)<.06)
    }
    const x=west+5.45
    for(const y of [bridgeY,galleryY])assert.equal(walk([[x,z-17.5],[x,z-6.5]],y),y)
    const ray=new Raycaster(new Vector3(x,galleryY+1,z-12),new Vector3(0,-1,0))
    assert(Math.abs(ray.intersectObject(upper)[0]?.point.y-galleryY)<.03)
  }
})

test('四馆的外侧双跑梯只在半层连通，任一梯段都能导航回地面',()=>{
  const upper=scene.getObjectByName('工学馆天桥 · 三楼连廊')
  const mid=(bridgeY+galleryY)/2
  for(const [i,s] of galleryStairs.entries()){
    const {west}=hallStops[i]
    assert(s.switchback)
    const lower=s.x+s.w/4,higher=s.x-s.w/4
    const approach=(s.foot+halls[i].z+westFrame[1])/2
    const aisle=west+6
    const route=[[aisle,approach,bridgeY],[lower,approach,bridgeY],
      [lower,s.turnZ,mid],[higher,s.turnZ,mid],[higher,approach,galleryY],[aisle,approach,galleryY]]
    assert.equal(walk(route,bridgeY),galleryY)
    assert.equal(walk(route.reverse(),galleryY),bridgeY)
    for(const h of [bridgeY,galleryY])assert.equal(walk([[aisle,i===0?s.turnZ:s.north-2],[aisle,approach]],h),h)
    const center=(s.bend+s.foot)/2
    const starts=[[lower,center,(bridgeY+mid)/2],[higher,center,(galleryY+mid)/2],[s.x,s.turnZ,mid]]
    for(const [x,z,h] of starts){
      const down=new Raycaster(new Vector3(x,galleryY+1,z),new Vector3(0,-1,0))
      assert.equal(down.intersectObject(upper).length,0)
      assert(Math.abs(down.intersectObject(scene)[0]?.point.y-h)<.12)
      assert.equal(engineeringHeight(s.x,center,h),null)
      const way=bridgeExit({x,z,ground:h})
      assert(way?.length)
      assert.equal(walk([[x,z],...way],h),0)
    }
    assert.equal(engineeringHeight(lower,s.foot,galleryY),null)
    const y=engineeringHeight(higher,s.foot,bridgeY)
    assert.equal(y===undefined?court.height(higher,s.foot,bridgeY):y,bridgeY)
  }
})

test('四馆梯口的两根通高立柱与二三楼碰撞一致',()=>{
  for(const hall of hallStops){
    const z=hall.z+westFrame[0]
    for(const x of [1320.5,1327]){
      for(const h of [bridgeY,(bridgeY+galleryY)/2,galleryY]){
        const y=engineeringHeight(x,z,h)
        assert.equal(y===undefined?court.height(x,z,h):y,null)
      }
      for(const y of [bridgeY+1.6,galleryY+1.6,28]){
        const ray=new Raycaster(new Vector3(x,y,z+1),new Vector3(0,0,-1),.01,1)
        assert(ray.intersectObject(scene).length,'missing pier at '+[x,y,z])
      }
    }
  }
})

test('四馆西厅其余三根柱与梯口外柱同轴、同径、分缝一致，原方柱位置两层均能通过',()=>{
  // Measure the rendered shaft and rings independently of the layout data.
  function profile(z){
    const ray=new Raycaster(new Vector3(1320.5,16,z-1),new Vector3(0,0,1),0,1)
    const hit=ray.intersectObject(scene)[0]
    assert.equal(hit?.object.geometry.type,'CylinderGeometry','missing pier at '+z)
    assert(Math.abs(hit.point.z-z+.54)<.01)
    const mesh=hit.object,m=new Matrix4(),pos=new Vector3(),scale=new Vector3(),color=new Color()
    const parts=[]
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m)
      m.premultiply(mesh.matrixWorld)
      pos.setFromMatrixPosition(m)
      if(Math.abs(pos.x-1320.5)>.001||Math.abs(pos.z-z)>.001)continue
      scale.setFromMatrixScale(m)
      mesh.getColorAt(i,color)
      parts.push({y:pos.y,w:scale.x,h:scale.y,d:scale.z,tint:color.getHex()})
    }
    assert.equal(mesh.geometry.parameters.radialSegments,14)
    assert(parts.some(p=>Math.abs(p.w-1.08)<.001&&p.w===p.d&&p.h>29))
    assert(parts.some(p=>Math.abs(p.h-.036)<.001&&Math.abs(p.y-5.21)<.001))
    return parts.sort((a,b)=>a.y-b.y)
  }
  for(const hall of halls){
    const north=profile(hall.z+westFrame[0])
    // Keep the middle pier of 工一 beside the crest on the south wall.
    const middle=hall.short==='工一'?1012.2625:hall.z+westFrame[2]
    for(const z of [hall.z+westFrame[1],middle,hall.z+westFrame[3]]){
      assert.deepEqual(profile(z),north,'pier profile at '+z)
      for(const y of [bridgeY,galleryY]){
        for(const [x,expected] of [[1320.5,null],[1321.2,null],[1321.4,y]]){
          const h=engineeringHeight(x,z,y)
          assert.equal(h===undefined?court.height(x,z,y):h,expected,'pier clearance at '+[x,z,y])
        }
        assert.equal(walk([[1322.5,z],[1324.5,z]],y),y)
      }
      for(const y of [bridgeY,galleryY,26]){
        const clear=new Raycaster(new Vector3(1322.5,y+1.6,z),new Vector3(1,0,0),0,2)
        assert.equal(clear.intersectObject(scene).length,0,'old square post at '+[z,y])
      }
    }
  }
})

for(const {short,north} of halls)test(short+'北口固定楼角和桥头柱，两跨各 6.5 米',()=>{
  const z=north+.47
  const face=1333.5
  const [middle,corner]=[1327,1320.5].map(x=>{
    const hit=new Raycaster(new Vector3(x,16,z-2),new Vector3(0,0,1),0,2).intersectObject(scene)[0]
    assert.equal(hit?.object.geometry.type,'CylinderGeometry')
    assert(Math.abs(hit.point.z-z+.54)<.02)
    const matrix=new Matrix4()
    hit.object.getMatrixAt(hit.instanceId,matrix)
    return new Vector3().setFromMatrixPosition(matrix).applyMatrix4(hit.object.matrixWorld).x
  })
  const roof=scene.getObjectByName('工学馆 · 屋面与连廊分缝')
  const eave=new Raycaster(new Vector3(corner,36,z),new Vector3(0,-1,0),0,3)
  assert(Math.abs(eave.intersectObject(roof)[0]?.point.y-34.46)<.01)
  const bearing=new Raycaster(new Vector3(corner,bridgeY+.5,z),new Vector3(0,-1,0),0,1)
  const floors=[slab,scene.getObjectByName('南门 · 二楼架空平台')]
  assert(Math.abs(bearing.intersectObjects(floors)[0]?.point.y-bridgeY)<.03)
  assert.equal(face-middle,6.5)
  assert.equal(middle-corner,6.5)
  assert.equal(engineeringHeight(1328.5,z,galleryY),galleryY)
  if(short!=='工四')assert.equal(engineeringHeight(1326.88,north-.39,bridgeY),bridgeY)
  for(const [a,b] of [[corner,middle],[middle,face]]){
    const clear=new Raycaster(new Vector3(a+.85,bridgeY+1.6,z),new Vector3(1,0,0),0,b-a-1.7)
    assert.equal(clear.intersectObject(scene).length,0)
    assert.equal(walk([[a+.85,z],[b-.85,z]],bridgeY),bridgeY)
  }
})

test('工一至工四三楼直桥保持七米宽，梯井两侧护栏连续',()=>{
  function guard(x,z,dir){
    assert.equal(engineeringHeight(x-dir*.12,z,galleryY),null)
    assert.equal(engineeringHeight(x-dir*.72,z,galleryY),galleryY)
    const ray=new Raycaster(new Vector3(x-dir*.72,galleryY+.69,z),new Vector3(dir,0,0),0,1)
    assert(Math.abs(ray.intersectObject(scene)[0]?.point.x-x)<.06,'missing guard at '+[x,z])
  }
  for(const {north} of halls.slice(1))for(const z of [north-6,north-3,north-1.2]){
    guard(1326.5,z,-1)
    guard(1333.5,z,1)
  }
  for(const stair of galleryStairs)for(const z of [stair.turnZ,stair.bend+2]){
    guard(1327,z,-1)
    // The outer guard remains, but there is no longer a flat side terrace.
    const rail=new Raycaster(new Vector3(1319,galleryY+.69,z),new Vector3(1,0,0),0,1.2)
    assert(Math.abs(rail.intersectObject(scene)[0]?.point.x-1320)<.06)
    for(const x of [1320.12,1320.42,1321.9])assert.equal(engineeringHeight(x,z,galleryY),null)
  }
})

for(const [i,hall] of halls.entries())test(hall.short+'西厅两层平台与梯边齐平，沿外侧能走到南端并绕柱返回',()=>{
  const {short,north,south,z}=hall,s=galleryStairs[i]
  const upper=scene.getObjectByName('工学馆天桥 · 三楼连廊')
  for(const [y,mesh] of [[bridgeY,slab],[galleryY,upper]]){
    const path=[[1321.5,s.foot+.8],[1321.5,south-.8],[1321.5,z],[1329,z]]
    assert.equal(walk(path,y),y)
    assert.equal(walk([...path].reverse(),y),y)
    // An old transverse return at the first post, or an obsolete
    // rail down the former west edge, would still cut the walking route.
    for(const [[x,v],[u,w]] of [[path[0],path[1]],[path[2],path[3]]]){
      const ray=new Raycaster(new Vector3(x,y+.69,v),new Vector3(u-x,0,w-v).normalize(),0,Math.hypot(u-x,w-v))
      assert.equal(ray.intersectObject(scene).length,0,'blocked terrace at '+[x,v,y])
    }
    if(y===bridgeY&&short==='工一'){
      // The adjoining court owns the new strip. An exit starting just
      // inside the hall can cross the seam to avoid its round column.
      const start={x:1323.1,z:courtPiers[0][1][1],ground:y}
      assert.equal(walk([[start.x,start.z],...bridgeExit(start)],y),0)
      continue
    }
    assert.equal(bridgeLocation(1321.5,z,y),hall.title+(y===bridgeY?' · 二楼西厅':' · 三楼西厅'))
    const end=y===bridgeY&&short==='工二'?courtJoin.north:south
    for(let v=north+.25;v<end;v+=.5){
      for(const x of [1319.9,1320.1]){
        const down=new Raycaster(new Vector3(x,y+.5,v),new Vector3(0,-1,0),0,1)
        const hit=down.intersectObject(mesh)[0]
        if(x<1320)assert(!hit,'extra deck at '+[x,v,y])
        else assert(Math.abs(hit?.point.y-y)<.03,'missing deck at '+[x,v,y])
      }
    }
    for(const v of [s.turnZ,s.foot+.75,z+westFrame[1]+.5,z,end-1]){
      const rail=new Raycaster(new Vector3(1319,y+.69,v),new Vector3(1,0,0),0,1.2)
      assert(Math.abs(rail.intersectObject(scene)[0]?.point.x-1320)<.06,'missing guard at '+[v,y])
      assert.equal(engineeringHeight(1320.1,v,y),null)
    }
    if(end===south){
      const rail=new Raycaster(new Vector3(1321.5,y+.69,south-1),new Vector3(0,0,1),0,1.2)
      assert(Math.abs(rail.intersectObject(scene)[0]?.point.z-south)<.06)
      assert.equal(engineeringHeight(1321.5,south-.1,y),null)
    }
    for(const v of [z+westFrame[1],z+westFrame[2],south-.8]){
      const start={x:1321.5,z:v,ground:y}
      assert.equal(engineeringHeight(start.x,v,y),y)
      assert.equal(walk([[start.x,v],...bridgeExit(start)],y),0)
    }
  }
})

test('二楼各馆之间直桥不加宽，工二南侧与工一西侧通往广场的开口保持畅通',()=>{
  for(const {mid} of academicGaps.slice(1,-1)){
    const rail=new Raycaster(new Vector3(1322,bridgeY+.69,mid),new Vector3(1,0,0),0,1.2)
    assert(Math.abs(rail.intersectObject(scene)[0]?.point.x-1323)<.06)
    assert.equal(engineeringHeight(1322,mid,bridgeY),null)
    assert.equal(engineeringHeight(1324,mid,bridgeY),bridgeY)
  }
  for(const z of [935,997]){
    const path=[[1314,z],[1329,z]]
    assert.equal(walk(path,bridgeY),bridgeY)
    assert.equal(walk(path.reverse(),bridgeY),bridgeY)
    const clear=new Raycaster(new Vector3(1314,bridgeY+.69,z),new Vector3(1,0,0),0,15)
    assert.equal(clear.intersectObject(scene).length,0)
  }
  // The two southern piers of 工二 stand inside the shared plaza.
  for(const dz of westFrame.slice(2)){
    const start={x:1319,z:halls[2].z+dz,ground:bridgeY}
    assert.equal(walk([[start.x,start.z],...bridgeExit(start)],bridgeY),0)
  }
})

for(const [i,s] of galleryStairs.entries())test(halls[i].short+'折返梯各占 3.25 米，半层平台横贯梯井，二楼仍能下穿',()=>{
  const upper=scene.getObjectByName('工学馆天桥 · 三楼连廊')
  const z=(s.bend+s.foot)/2,{mid}=s
  for(const [left,right,y] of [[1320.5,1323.75,(galleryY+mid)/2],[1323.75,1327,(bridgeY+mid)/2]]){
    for(const x of [left+.5,right-.5]){
      for(const [v,h] of [[z,y],[s.turnZ,mid]]){
        const ray=new Raycaster(new Vector3(x,galleryY+1,v),new Vector3(0,-1,0))
        assert.equal(ray.intersectObject(upper).length,0)
        assert(Math.abs(ray.intersectObject(scene)[0]?.point.y-h)<.12,'missing tread at '+[x,v])
        assert(Math.abs(engineeringHeight(x,v,h)-h)<1e-6)
      }
    }
  }
  const path=s===galleryStairs.at(-1)?
    [[1322,977],[1322,988]]:[[1322,s.turnZ],[1322,s.foot+.8],[1329,s.foot+.8]]
  assert.equal(walk(path,bridgeY),bridgeY)
  assert.equal(walk([...path].reverse(),bridgeY),bridgeY)
  const under=new Raycaster(new Vector3(1322,bridgeY+.96,path[0][1]),new Vector3(0,0,1),0,path[1][1]-path[0][1])
  assert.equal(under.intersectObject(scene).length,0)
  if(s!==galleryStairs.at(-1)){
    const start={x:1322,z:s.north+8.5,ground:bridgeY}
    assert.equal(walk([[start.x,start.z],...bridgeExit(start)],bridgeY),0)
  }
  for(const [x,v,ground] of [[1322,s.north+.55,mid],[1321.9,s.foot+.75,galleryY],[1323.25,s.foot+.3,bridgeY],[1323.25,z,bridgeY]]){
    assert.equal(walk([[x,v],...bridgeExit({x,z:v,ground})],ground),0)
  }
})

test('两层各馆实验室门厅均能沿连廊返回地面',()=>{
  for(const {west,z,label} of hallStops)for(const ground of [bridgeY,galleryY]){
    const x=lobbyEnd(west,label,ground)
    assert.equal(walk([[x,z],...bridgeExit({x,z,ground})],ground),0)
  }
})

test('从梯洞和支柱西侧离开时先绕过障碍，再进入直廊',()=>{
  const approaches=galleryStairs.flatMap(s=>{
    const approach=1328
    return [[1324.5,s.foot+.55],[1325.5,s.foot+.55,galleryY],
      [s.x+s.w/4,s.foot,bridgeY],[approach,s.north+.5],[approach,s.north+.5,galleryY]]
  })
  for(const [x,z,ground=bridgeY] of [...approaches,[1324.5,courtPiers[0][1][0]],[1324.5,courtPiers[0][1][0],galleryY],
    [1324.5,1002],[1324.5,1002,galleryY],[1325.5,742],[1324.5,794],[1324.5,946]]){
    assert.equal(engineeringHeight(x,z,ground),ground)
    assert.equal(walk([[x,z],...bridgeExit({x,z,ground})],ground),0)
  }
})
