import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3,Raycaster} from 'three'
import {buildEastArcade} from '../src/eastArcade.js'
import {twinBuildings,twinRooms,twinCourts,twinWalks,twinRoads,twinWest} from '../src/twinPlan.js'
import {galleryAxis,teachingShift} from '../src/teachingShift.js'
import {nearestLane} from '../src/campusPlan.js'
import {twinClimb} from '../src/twinStairs.js'
import {roomAt,schoolZone,classStart} from '../src/valleyPlan.js'
import {teachingSites} from '../src/teachingDirectory.js'
import {engineeringHeight} from '../src/engineeringBridge.js'
import {districtAt,districtOrbit,atlasRegion} from '../src/campusUI.js'
import {outdoor} from '../src/campus.js'

const scene=new Group(),arcade=buildEastArcade(scene),twins=arcade.twins
const [mainWalk,eastWalk]=twinWalks
scene.updateMatrixWorld(true)

function walk(path,y=0,r=.235){
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v]=path[i],steps=Math.max(1,Math.ceil(Math.hypot(u-a,v-b)/.14))
    for(let j=0;j<=steps;j++){
      const x=a+(u-a)*j/steps,z=b+(v-b)*j/steps
      let h=twins.height(x,z,y,r)
      if(h===undefined)h=engineeringHeight(x,z,y,r)
      if(h===undefined&&outdoor(x,z,r))h=0
      if(!Number.isFinite(h)||Math.abs(h-y)>.21||h===0&&arcade.blocked(x,z,r))
        assert.fail('Blocked at '+[x,z,y]+' from '+[a,b]+' toward '+[u,v])
      y=h
    }
  }
  return y
}

test('教一教二平移时保留原楼长、楼梯、架空车道与庭院的相对位置',()=>{
  const shifted=values=>values.map(x=>x+teachingShift)
  assert.deepEqual(twinWalks,shifted([1390,1433]))
  assert.deepEqual(twinCourts.map(c=>c.x),shifted([1364,1411.5]))
  for(const {id,a,b,z,towers,axes} of twinBuildings){
    assert.equal(a,1303+teachingShift)
    assert.equal(b-a,id===1?166:136)
    assert.deepEqual(towers.map(t=>t.x),shifted(id===1?[1309,1350,1390,1433,1466.45]:[1309,1350,1390,1433]))
    assert.deepEqual(axes,shifted(id===1?[1332,1458]:[1332]))
    for(const [i,x] of axes.entries()){
      const lane=nearestLane(x,z)
      assert.equal(lane.s.name,i?'明德路':'求是路')
      assert(lane.d<.001)
      for(const dx of [-4.9,-2.3,0,2.3,4.9]){
        const radius=Math.abs(dx)>4?.235:1.08
        assert.equal(walk([[x+dx,z-24.5],[x+dx,z+24.5]],0,radius),0)
      }
    }
  }
})

test('paired garden loops sit between both roads and share a clear cross path',()=>{
  for(const {x,z,rx} of twinCourts){
    const road=nearestLane(x,z)
    assert(road.d>rx+road.s.width/2+road.s.verge)
    assert(twinWalks.every(axis=>Math.abs(axis-x)>rx+2.5))
    const hits=new Raycaster(new Vector3(x,1,z),new Vector3(0,-1,0),0,1).intersectObject(scene)
    assert(hits.some(hit=>hit.point.y>.15))
  }
  assert.equal(walk([[twinRoads[0]+6,550],[eastWalk,550]]),0)
  for(const x of twinWalks)assert.equal(walk([[x,522],[x,578]]),0)
})

test('every classroom has two pairs of open doors, a usable aisle and a seat',()=>{
  assert.equal(new Set(twinRooms.map(o=>o.code)).size,162)
  for(const room of twinRooms){
    const {x,z,y,doors:[a,b],code}=room
    const spawn=classStart(code)
    assert(schoolZone(x,z))
    assert.equal(roomAt(spawn.x,spawn.z,spawn.ground),room)
    assert.equal(twins.location(spawn),room.label+' · '+room.kind)
    for(const s of [-1,1]){
      const lane=z+s*6.52
      assert.equal(walk([[a,lane],[a,z],[b,z],[b,lane]],y,.4),y)
      assert.equal(twins.height(x,z+s*5.5,y),null)
    }
    const ground=walk([[b,z],[x,z]],y)
    const seat=twins.seat({x,z,ground})
    assert(seat&&seat.y>ground+.9)
    assert.equal(roomAt(seat.x,seat.z,seat.ground),room)
    assert.equal(twins.height(x+room.width/2,z,y),null)
  }
})

test('教二三楼穿过西侧通廊直达教一三楼，可双向步行',()=>{
  const [north,south]=twinBuildings
  const path=[[twinWest+1,north.entry],[galleryAxis,north.entry],
    [galleryAxis,south.entry],[twinWest+1,south.entry]]
  assert.equal(walk(path,8,.4),8)
  assert.equal(walk(path.reverse(),8,.4),8)
})

for(const b of twinBuildings){
  const {id,z,a,entry,towers,wings}=b
  test(b.name+' map entrance to fifth-floor classroom and back without a jump',()=>{
    const pin=teachingSites.find(s=>s.label===b.name).spot
    const stairs=towers.find(t=>t.x===mainWalk)
    const climb=twinClimb(stairs),room=wings[0].levels[4][0]
    assert.equal(pin.x,mainWalk)
    const entrance=[[pin.x,pin.z],[mainWalk,z+(id===1?-6.75:6.75)]]
    if(id===2)entrance.push([mainWalk-3.75,z+6.75],[mainWalk-3.75,z-6.75])
    const route=[...entrance,...climb,...climb,...climb,...climb,
      [mainWalk,z-9.98],[room.doors[1],z-9.98],[room.doors[1],room.z],[room.x,room.z]]
    assert.equal(walk(route),16)
    assert.equal(walk(route.reverse(),16),0)
    assert.equal(classStart(id+'-601'),undefined)
    assert.equal(twins.height(mainWalk,z-6.75,20),null)
    assert.equal(twins.location({x:mainWalk,z,ground:20}),undefined)
  })

  test(b.name+' all stair landings connect to both wings, with guards at the light wells',()=>{
    for(const t of towers){
      const route=twinClimb(t),bypass=t.x-3.8
      for(let level=0;level<5;level++){
        const y=level*4
        if(level<4)assert.equal(walk(route,y,.4),y+4)
        if(level>0)assert.equal(walk([...route].reverse(),y,.4),y-4)
        assert.equal(walk([[t.x,z-6.75],[bypass,z-6.75],[bypass,z-9.98],[bypass,z+9.98]],y,.4),y)
      }
    }
    for(const row of wings){
      for(let level=0;level<5;level++){
        for(const s of [-1,1]){
          const lane=row.z+s*6.52
          assert.equal(walk([[a+1,lane],[b.b-1,lane]],level*4,.4),level*4)
        }
      }
    }
    assert.equal(twins.height(a+68,z,8),null)
    assert.equal(twins.height(a+68,z-8.55,8),null)
    assert.equal(twins.height(a+.1,entry,12),null)
    assert.equal(twins.height(a+.1,entry+2,8),null)
  })

  test(b.name+' the west bridge and third-floor hallway share a level entrance',()=>{
    const path=[[1235,entry],[galleryAxis,entry],[a,entry],[a+2,entry],[a+2,z-6.75],[towers[0].x,z-6.75]]
    assert.equal(walk(path,8),8)
    assert.equal(walk(path.reverse(),8),8)
    assert.equal(walk([[a-5,entry],[a+2,entry]]),0)
  })

  test(b.name+' open courts, raised stair roofs and five separate floor slabs',()=>{
    const down=(x,z,y)=>new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0)).intersectObject(scene)[0]?.point.y
    // The two through streets use the campus road mesh, outside this scene.
    for(let i=1;i<towers.length;i++){
      const x=(towers[i-1].b+towers[i].a)/2
      const y=down(x,z,30)
      if(b.axes.some(u=>Math.abs(u-x)<6))assert.equal(y,undefined)
      else assert(y<1)
    }
    for(const t of towers)assert(down(t.x,z,30)>22)
    for(const row of wings){
      for(let level=0;level<5;level++){
        const y=level*4,room=row.levels[level][0]
        assert(Math.abs(down(room.x,room.z,y+1.6)-y)<.06)
      }
      assert(Math.abs(down(a+67,row.z,30)-20)<.1)
    }
  })
}


test('both entry shortcuts load the matching furniture and return to the teaching district',()=>{
  assert.equal(atlasRegion(districtOrbit('twin')).id,'teaching')
  const root=scene.getObjectByName('教一教二 · 五层教学楼与中庭')
  const furniture=()=>root.children.filter(o=>/^教[一二] [1-5]\d\d /.test(o.name))
  for(const room of twinRooms){
    const pose=classStart(room.code)
    assert.equal(districtAt(pose.x,pose.z),'twin')
    twins.prepare(pose)
    assert(furniture().some(o=>o.visible&&o.name===room.label+' · '+room.kind))
  }
  twins.prepare({aerial:true,x:twinWest+69,z:550,y:120})
  assert(furniture().every(o=>!o.visible))
  assert(furniture().length<=16)
})
