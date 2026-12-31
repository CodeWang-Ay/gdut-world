import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildCampusHalls} from '../src/campusHalls.js'
import {lab620Start,balconyStart,frontBalconyStart,onSixthBalcony,sixth} from '../src/complexSixth.js'
import {liftAisle,sixthRoomAt,sixthRooms,southAisle} from '../src/sixthRooms.js'

const scene=new Group(),halls=buildCampusHalls(scene)
halls.reset(lab620Start)
scene.updateMatrixWorld(true)
const X=1207,Z=997,r=.235
const height=(x,z)=>halls.complexHeight(X+x,Z+z,sixth,r)
const blocked=(x,z)=>halls.blocked(X+x,Z+z,r)
function cast(x,z,h,dx,dy,dz){
  const origin=new Vector3(X+x,sixth+h,Z+z)
  const dir=new Vector3(dx,dy,dz),length=dir.length()
  return new Raycaster(origin,dir.normalize(),0,length).intersectObject(scene)
}

// Check the actual mesh as well as player collision. In particular, an
// old guard left behind on the original slab must not cross the new walk.
function walk(...path){
  for(const [i,[x,z]] of path.entries()){
    const floor=cast(x,z,.22,0,-.4,0)[0]
    assert.ok(Math.abs(floor?.point.y-sixth)<.07,'missing deck at '+[x,z])
    if(!i)continue
    const [u,v]=path[i-1],dx=x-u,dz=z-v
    for(const h of [.895,1.58]){
      const hit=cast(u,v,h,dx,0,dz)[0]
      assert.ok(!hit,hit?.object.name+' across walk at '+hit?.point.toArray())
    }
    const n=Math.ceil(Math.hypot(dx,dz)/.12)
    for(let j=0;j<=n;j++){
      const a=u+dx*j/n,b=v+dz*j/n
      assert.equal(height(a,b),sixth,'lost 6F at '+[a,b])
      assert.ok(!blocked(a,b),'blocked at '+[a,b])
    }
  }
}

test('综合楼六楼北廊通往东北消防梯及两间临湖自习室，东侧外廊绕过窗墙',()=>{
  const rooms=sixthRooms.filter(r=>r.front===-8.65&&r.left>=17.44)
  assert.deepEqual(rooms.map(r=>r.id),['north-stairs','northeast-west','northeast-east'])
  for(const {door,front,kind} of rooms){
    walk([liftAisle,0],[liftAisle,-7.8],[door,-7.8],[door,front-1.25])
    assert.ok(blocked(door,-15.38))
    assert.ok(cast(door,-16.15,2.38,0,0,1).some(hit=>hit.object.name.includes('湖景窗格')))
    if(kind==='study'){
      walk([door,-9.9],[door,-14.5])
      for(const z of [-12.23,-14.56])assert.ok(blocked(door+2.48,z),'missing desk at '+[door,z])
    }
  }
  for(const x of [26.16,34.88,43.6])assert.ok(blocked(x,-12))
  for(const x of [26.16,43.6]){
    const panes=cast(x+1,-11,2.4,-1.5,0,0).some(hit=>hit.object.name.includes('湖景窗格'))
    assert.equal(panes,x===43.6,'east glazing at '+x)
  }
  walk([23,-7.8],[44.9,-7.8],[44.9,-17.6],[26,-17.6])
  for(const z of [-12,-18.2])assert.ok(cast(39,z,-.9,0,.85,0).length,'missing northeast slab at '+z)
  for(const [x,z] of [[45.46,-12],[48,-8.16],[39,-18.1]])assert.equal(height(x,z),null)
  for(const [x,z] of [[45.8,-12],[48,-8.6],[39,-18.65]])assert.equal(cast(x,z,.22,0,-.4,0).length,0)
})

test('综合楼六楼两间教室延伸至第十跨，原门洞连通，窗外走廊绕至南侧露台',()=>{
  walk([44.9,-12],[44.9,-7.6],[53.5,-7.6],[53.5,7.6],[47.96,7.6],[47.96,southAisle])
  walk([51,-1.5],[34.6,-1.5],[34.6,1.9],[51,1.9])
  for(const z of [-1.5,1.9]){
    assert.match(sixthRoomAt({x:X+51,z:Z+z}),z<0?/北教室 24座/:/南教室 24座/)
    assert.equal(height(52.32,z),null)
    assert.equal(height(54.18,z),null)
    assert.ok(cast(53.5,z,.895,.9,0,0).some(hit=>hit.object.name.includes('栏杆')))
    assert.ok(cast(53.5,z,-.9,0,.85,0).length,'missing classroom gallery slab at '+z)
  }
  for(const [x,z] of [[51,-7],[51,.54],[51,6.18],[43.6,7.6],[42,8.4]])
    assert.ok(blocked(x,z),'missing classroom wall at '+[x,z])
  assert.equal(sixthRoomAt({x:X+47.96,z:Z+7.6}),undefined)
})

test('综合楼六楼从电梯经 620 直达西北阳台，西廊内外两路可到消防楼梯',()=>{
  const stairs=sixthRooms.find(room=>room.id==='west-stairs')
  walk([liftAisle,0],[liftAisle,-7.2],[lab620Start.x-X,-7.2],
    [-28,-7.2],[-28,-12],[-35.5,-12],[-35,-12],[-35,4.4],
    [stairs.door,4.4],[stairs.door,stairs.front-1])
  walk([-32.3,4.4],[-32.3,0],[-32.3,-7.2],[-28,-7.2])
  assert.ok(blocked(-26.16,-12),'620 west wall')
})

test('综合楼六楼从电梯经院长办公室通到正面阳台，再沿西廊绕到背面',()=>{
  walk([liftAisle,0],[liftAisle,southAisle],[frontBalconyStart.x-X,frontBalconyStart.z-Z],[-28,southAisle],
    [-28,15],[-34,15],[-34,11],[-35,4.4],[-35,-12])
  assert.ok(blocked(-25,14),'dean west wall')
})

test('综合楼六楼南廊从挑空后方通向六间房，东侧实验室有地面和朝南窗墙',()=>{
  const rooms=sixthRooms.filter(r=>r.back===15.72&&r.kind!=='classroom')
  assert.deepEqual(rooms.map(r=>r.id),['dean','meeting','outer-west','outer-east','southeast-west','southeast-east'])
  for(const {door,front} of rooms){
    walk([liftAisle,southAisle],[door,southAisle],[door,front+1])
    assert.ok(blocked(door,15.72),'missing window wall at '+door)
    assert.ok(cast(door,16.4,2.38,0,0,-1).some(hit=>hit.object.name.includes('湖景窗格')))
  }
  walk([4.36,13.12],[4.36,15.12])
  walk([-21.22,southAisle],[-21.22,7.5])
})

test('综合楼六楼中间两跨外挑，角柱内侧可通行，外沿与折角均有栏杆和碰撞',()=>{
  for(const s of [-1,1]){
    const lane=s<0?-17.55:16.55
    walk([-39.5,s*5],[-35.5,s*5],[-35.5,s*12],[-29,s*12],[-29,s*18],[-23,s*18],[-23,lane],[s<0?9.65:-17,lane])
    if(s<0)walk([9.65,lane],[9.65,-9.4],[16.51,-9.4],[16.51,lane],[36,lane])
    walk([-35.5,s*15.8],[-33.5,s*15.8],[-33.5,lane],[-26,lane])
    for(const [x,z,dx,dz] of [[-39.97,s*5,-1,0],[-38,s*9.06,0,s],[-36.07,s*12,-1,0],
      [-29,s*18.95,0,s],[-22.29,s*18.25,1,0]]){
      assert.ok(blocked(x,z),'missing guard collision at '+[x,z])
      assert.equal(height(x+.4*dx,z+.4*dz),null,'outside guard at '+[x,z])
      const bars=cast(x+.3*dx,z+.3*dz,.895,-.6*dx,0,-.6*dz)
      assert.ok(bars.some(hit=>hit.object.name.includes('栏杆')),'missing guard at '+[x,z])
    }
  }
})

test('综合楼六楼西侧中间三根圆柱保留，两端角柱对齐行政楼',()=>{
  for(const z of [-17,-8.25,0,8.25,17]){
    const x=Math.abs(z)===17?-34.88:-39.12
    assert.ok(blocked(x,z),'missing column collision at '+z)
    assert.equal(height(x,z),null)
    assert.ok(cast(x+1.12,z,1.58,-1.2,0,0).some(hit=>hit.object.name.includes('石柱')),'missing column at '+z)
  }
})

test('综合楼六楼西侧楼板随退台转折，七楼西北角退台伸到临湖栏杆，西南角保持原位',()=>{
  for(const s of [-1,1]){
    // Probe below the slab so only the fascia can close the stepped edge.
    for(const [x,z,dx,dz] of [[-40.26,5,1,0],[-36.36,12,1,0],[-38,9.35,0,-1]]){
      const edge=cast(x-dx,s*(z-dz),-.52,dx*1.1,0,s*dz*1.1)[0]
      assert.ok(Math.abs(edge?.distance-1)<.05,'misaligned fascia at '+[x,s*z])
    }
    // Check the supporting slab from below as well as its tiled surface.
    for(const [x,z] of [[-34,13],[-39.5,5],[-35.5,12],[-29,18.5]]){
      const soffit=cast(x,s*z,-.9,0,.85,0)[0]
      assert.ok(soffit?.point.y<sixth-.3,'missing slab at '+[x,s*z])
    }
    for(const x of [-39.5,-38,-36.9]){
      assert.equal(cast(x,s*12,.3,0,-1.2,0).length,0,'slab or tiles outside return at '+[x,s*12])
      assert.equal(height(x,s*12),null)
      assert.ok(!onSixthBalcony({x:X+x,z:Z+s*12,ground:sixth}))
    }
    for(const [x,z] of [[-35.4,14],[-30.5,11],[-29.1,10.5],[-34,7.6]]){
      const deck=s<0&&z<12.35
      assert.equal(cast(x,s*z,1,0,5.9,0).length>0,deck,'wrong upper deck at '+[x,s*z])
    }
    for(const [x,z] of [[-27,11],[-34,6.7]])assert.ok(cast(x,s*z,1,0,5.9,0).length)
  }
})

test('综合楼六楼西南与西北两端都有阳台定位和观景提示',()=>{
  for(const [start,s] of [[balconyStart,-1],[frontBalconyStart,1]]){
    for(const p of [start,{x:X-39.5,z:Z+s*5,ground:sixth},{x:X-35.5,z:Z+s*12,ground:sixth}]){
      assert.ok(onSixthBalcony(p))
      assert.match(halls.hud(p),s<0?/临湖阳台/:/正面阳台/)
    }
  }
  for(const p of [lab620Start,{...balconyStart,ground:0},{...balconyStart,x:X-41},{...frontBalconyStart,z:Z+19.5}])
    assert.ok(!onSixthBalcony(p))
})

test('620 湖面窗带从外侧可见，室内向外仍能看湖',()=>{
  const panes=hits=>hits.some(hit=>hit.object.name.includes('湖景窗格'))
  assert.ok(panes(cast(-19.71,-16.4,1.92,0,0,2)))
  assert.ok(!panes(cast(-19.71,-14.4,1.92,0,0,-2)))
})
