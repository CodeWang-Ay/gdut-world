import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {buildCampusLibrary} from '../src/campusLibrary.js'
import {rotatePoint,rotateDirection} from './libraryRotation.js'

const scene=new Group()
const night={value:0}
const lib=buildCampusLibrary(scene,undefined,night)
scene.updateMatrixWorld(true)
function hits(x,y,z,dx,dy,dz,range){
  return new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz),0,range).intersectObject(scene)
}

test('at street level both axes are open to foot traffic and clear at eye height',()=>{
  for(const [x,z,dx,dz,len] of [[1105,770,0,-1,88],[1059,734.7,1,0,112]]){
    const [rx,rz]=rotatePoint(x,z),[rdx,rdz]=rotateDirection(dx,dz)
    assert.equal(hits(rx,1.62,rz,rdx,0,rdz,len).length,0)
    for(const side of [1,-1]){
      for(let i=0;i<=len*10;i++){
        const t=side===1?i/10:len-i/10
        const a=rx+rdx*t,b=rz+rdz*t
        assert.equal(lib.height(a,b,0),0,'blocked or raised at '+[a,b])
      }
    }
  }
})

test('piers are solid, the slab is overhead, and the glass is only solid upstairs',()=>{
  const {x,z,ground}=lib.groundSpot
  assert.equal(lib.location({x,z,ground}),'图书馆 · 一楼架空层')
  assert.equal(lib.height(x,z,ground),0)
  assert(!lib.inside(x,z,ground))
  assert(!lib.under(x,z,4.9))
  const pier=rotatePoint(1109,720.2)
  assert.equal(lib.height(...pier,0),null)
  const ray=rotatePoint(1105,720.2),dir=rotateDirection(1,0)
  assert(hits(ray[0],1.62,ray[1],dir[0],0,dir[1],4).length>0)
  const cRay=rotatePoint(1113,726.2),cDir=rotateDirection(0,1)
  const ceiling=hits(cRay[0],1.62,cRay[1],cDir[0],1,cDir[1],4)[0]
  assert(ceiling.point.y>4&&ceiling.point.y<4.3)
  const slab=rotatePoint(1105,749.7)
  assert.equal(lib.height(...slab,0),0)
  assert.equal(lib.height(...slab,4.9),null)
  assert.equal(lib.height(1115,726.2,0),0)
  assert.equal(lib.height(1115,726.2,4.9),4.9)
})


test('the top-left corner of the east front is an open deep loggia, not glazed',()=>{
  const [first]=hits(1165,30,762.3,-1,0,0,50)
  assert(first)
  assert.notEqual(first.object.name,'图书馆 · 玻璃幕墙')
  assert.ok(first.distance>24.5,'the corner recess is still glazed near the facade')
})

test('both levels have a clear diagonal sightline past the corner column',()=>{
  for(const y of [25,29]){
    assert.equal(hits(1140,y,768.2,1,0,-1,10).length,0)
    const [column]=hits(1148,y,766.15,-1,0,0,5)
    assert.ok(column && Math.abs(column.distance-3.04)<.02)
  }
})

test('front gallery centres sit behind the curtain wall and the sign projects forward',()=>{
  for(const y of [17.53,21.7]){
    const [centre]=hits(1150,y,726.2,-1,0,0,10)
    const [wing]=hits(1150,y,731.8,-1,0,0,10)
    assert.ok(Math.abs(centre.distance-6.65)<.01)
    assert.ok(Math.abs(wing.distance-5)<.01)
  }
  assert.ok(hits(1150,13.6,726.2,-1,0,0,5).length)
})

test('正门金字在白梁外侧，三字间距和笔画留白与照片一致',()=>{
  const letters=scene.getObjectByName('圖書館 · 立体金字')
  const rack=scene.getObjectByName('圖書館 · 金属背架')
  const bounds=new Box3().setFromObject(letters)
  const size=bounds.getSize(new Vector3())
  assert.ok(Math.abs(size.z-8.31)<.04&&Math.abs(size.y-2.65)<.04)
  assert.ok(size.x>.1&&size.x<.15)
  assert.ok(bounds.min.x>1146.84&&Math.abs(bounds.min.y-13.155)<.05)
  assert.ok(new Box3().setFromObject(rack).max.x<bounds.max.x)
  // Probe the photo coordinates in the same frame as the 12.8 m balcony.
  function ink(x,y){
    const pos=new Vector3(1150,13.155+(290-y)*12.8/609,726.2-(x-378)*12.8/609)
    return new Raycaster(pos,new Vector3(-1,0,0),0,4).intersectObject(letters).length>0
  }
  for(const [x,y] of [[285,225],[390,235],[530,260],[217,264],[507,270]])assert.ok(ink(x,y))
  for(const [x,y] of [[250,241],[315,217],[412,264],[458,239],[503,240]])assert.ok(!ink(x,y))
})

test('the lower right curtain wall frames a recessed balcony above the stairs',()=>{
  for(const u of [16.65,22.4,31]){
    const [panel]=hits(1150,11.8,726.2-u,-1,0,0,8)
    assert.equal(panel.object.name,'图书馆 · 玻璃幕墙')
    assert.ok(Math.abs(panel.distance-5)<.05)
  }
  const [door]=hits(1150,11.8,726.2-26.1,-1,0,0,8)
  assert.ok(door.distance>5.9 && door.distance<6.2)
})

test('the three front bays share a recessed window which turns out to the lower wing',()=>{
  const look=(u,y)=>hits(1150,y,726.2-u,-1,0,0,14)[0]
  for(const u of [-10.6,-1.1,9.21]){
    const panel=look(u,11.16)
    assert.equal(panel.object.name,'图书馆 · 门厅转角格窗')
    assert.ok(Math.abs(panel.point.x-1141.65)<.01)
    assert.ok(look(u,9.82).point.x>panel.point.x+.75)
  }
  const [end]=hits(1143.15,11.16,716.2,0,0,-1,6)
  assert.equal(end.object.name,'图书馆 · 门厅转角格窗')
  assert.ok(Math.abs(end.point.z-712.75)<.01)
  // The gallery over the left stair is deeper and has an exposed guard.
  assert.ok(look(-18.2,9.82).point.x<1140.4)
  assert.ok(look(-18.2,11.16).point.x<1139.1)
  assert.ok(look(-6,11.16).point.x>1144.8)
})

test('the left gallery, entrance and curtain wall share the same night switch and reading rooms',()=>{
  const windowAt=u=>hits(1150,11.16,726.2-u,-1,0,0,14)[0]
  const gallery=windowAt(-18.2)
  assert.equal(gallery.object,windowAt(-10.2).object)
  assert.ok(Math.abs(gallery.point.x-1138.9)<.01)
  function uniforms(name){
    const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'}
    scene.getObjectByName(name).material.onBeforeCompile(shader)
    assert.equal(shader.uniforms.libraryNight,night)
    return shader.uniforms
  }
  const windows=uniforms('图书馆 · 玻璃幕墙')
  const entrance=uniforms('图书馆 · 门厅转角格窗')
  for(const key of ['bookStacks','studyTables']){
    assert.ok(windows[key])
    assert.equal(windows[key],entrance[key])
  }
  uniforms('图书馆 · 家具与人物')
})

test('the front landings lead through the doorways and the two lower aisles stay open',()=>{
  for(const u of [-18.2,0,18.2]){
    for(const offset of u?[-1.48,1.48]:[0]){
      const z=726.2-u-offset
      assert.equal(hits(1145.5,6.52,z,-1,0,0,9).length,0)
      for(let i=0;i<=90;i++)assert.equal(lib.height(1145.5-i/10,z,4.9),4.9)
      assert.ok(lib.inside(1136.5,z,4.9))
    }
  }
  for(const side of [-1,1]){
    const z=726.2-side*10
    for(let i=0;i<=240;i++)assert.equal(lib.height(1158-i/10,z,0,.78),0)
    assert.equal(lib.height(1147.05,726.2-side*7.45,0),null)
  }
})

test('the left colonnade is clear to the upper slab and has no walkable deck',()=>{
  const x=1142,z=762.2
  assert.equal(lib.height(x,z,0),0)
  assert.equal(lib.height(x,z,4.9),null)
  assert.equal(lib.height(1142,755,4.9),4.9)
  const [ceiling]=hits(x,1.6,z,0,1,0,14)
  assert.ok(ceiling.point.y>12.5 && ceiling.point.y<13.1)
})

test('the upper blue balcony has an open side and an outer pier',()=>{
  assert.equal(hits(1140,29,684.2,1,0,1,10).length,0)
  const [pier]=hits(1148,29,686.25,-1,0,0,5)
  assert.ok(pier && Math.abs(pier.distance-3.04)<.02)
})

test('the right colonnade is open up to the lowered glass bay',()=>{
  for(const x of [1125,1133,1142]){
    assert.equal(lib.height(x,690.2,0),0)
    assert.equal(lib.height(x,690.2,4.9),x===1125?4.9:null)
    const [ceiling]=hits(x,5.5,690.2,0,1,0,14)
    assert.ok(Math.abs(ceiling.point.y-(x===1125?12.565:9.14))<.01)
  }
  assert.equal(lib.height(1142,694.2,4.9),4.9)
  assert.equal(lib.height(1125,690.2,4.9),4.9)
})

test('the left gallery has a continuous railing and no exterior stair flights',()=>{
  assert.equal(lib.groundPlan.flights.length,8)
  assert.ok(!lib.groundPlan.flights.some(f=>f.nx===1))
  for(const u of [-22,-15,-1.7]){
    const x=1115+u
    for(let z=674;z<685.5;z+=.1)assert.equal(lib.height(x,z,0),0)
    assert.ok(hits(x,5.57,684,0,0,1,2).length)
    assert.equal(lib.height(x,688,4.9),4.9)
  }
})

test('rear corner sightlines pass through both levels beside a continuous pier',()=>{
  for(const y of [16.5,20.5]){
    assert.equal(hits(1083,y,761,1,0,1,10).length,0)
    const [pier]=hits(1082,y,766,1,0,0,5)
    assert.ok(Math.abs(pier.distance-3.14)<.02)
  }
  for(const y of [14,24]){
    for(const [x,z,dx,dz] of [[1082,763,1,0],[1088,770,0,-1]]){
      const [wall]=hits(x,y,z,dx,0,dz,5)
      assert.equal(wall.object.name,'图书馆 · 玻璃幕墙')
    }
  }
})

test('the right elevation has a recessed middle balcony and a lower rear bay',()=>{
  const edge=y=>hits(1121.1,y,772,0,0,-1,12)[0].point.z
  assert.ok(edge(22.2)>767.7)
  assert.ok(edge(18)<765.7)
  assert.ok(edge(13.8)>766.8)
  const [panel]=hits(1099,11,772,0,0,-1,8)
  assert.equal(panel.object.name,'图书馆 · 玻璃幕墙')
  assert.equal(hits(1106,11,772,0,0,-1,6).length,0)
})

test('the rear blue balcony is below and inboard of the open green corner',()=>{
  const [lip]=hits(1080,18.2,697.9,1,0,0,8)
  assert.ok(Math.abs(lip.point.x-1083.62)<.02)
  const [above]=hits(1080,27,697.9,1,0,0,8)
  assert.equal(above.object.name,'图书馆 · 玻璃幕墙')
  assert.equal(hits(1083,26,691,1,0,-1,10).length,0)
  const [pier]=hits(1082,26,686.4,1,0,0,5)
  assert.ok(Math.abs(pier.distance-3.14)<.02)
  const [gallery]=hits(1080,18.6,729.4,1,0,0,10)
  assert.ok(gallery.point.x>1086.4)
})

test('rear white gallery steps inward between its returns above the orange balcony',()=>{
  const edge=(z,y)=>hits(1080,y,z,1,0,0,11)[0].point.x
  for(const y of [27.28,28.59]){
    assert.ok(Math.abs(edge(747.9,y)-1087.35)<.05)
    for(const z of [744.6,751.2])assert.ok(Math.abs(edge(z,y)-1085)<.05)
  }
  assert.ok(edge(747.9,23)<1084)
  assert.equal(hits(1086,25,747.9,0,1,0,4).length,0)
})

test('rear balconies have paired door leaves just ahead of the recessed glazing',()=>{
  for(const [u,y,wall] of [
    [-37,14.75,1091],[-37,18.6,1091],[-21.7,15.2,1087.5],[-21.7,23.32,1090],
    [-21.7,27.5,1090],[-12.6,18.6,1087.5],[-3.2,14.64,1090],[-3.2,18.8,1090],
    [7.6,22.7,1087.5],[16.1,26.6,1089],[28.3,18.55,1087.5],[36.75,22.65,1091]
  ]){
    for(const offset of [-.49,.49]){
      const [leaf]=hits(1080,y+1.6,726.2-u+offset,1,0,0,12)
      assert.ok(Math.abs(leaf.point.x-(wall-.07))<.01,'door at '+[u,y,offset])
    }
  }
})

test('rear stairs climb in two runs with a full-width level landing',()=>{
  const flights=lib.groundPlan.flights.filter(f=>f.nz===-1)
  assert.equal(flights.length,3)
  for(const {u,w,extent,depth,shift} of flights){
    assert.ok(Math.abs(shift(depth/2)-shift(depth)/2)>.5)
    for(const side of [-1,1]){
      const z=726.2-u-side*w/4
      let y=0
      for(let i=0;i<=160;i++){
        const v=depth-i/10,next=lib.height(1115-extent-v,z-shift(v),y)
        assert.ok(next!==null && next>=y && next-y<.05)
        if(Math.abs(v-depth/2)<1.19)assert.equal(next,2.45)
        y=next
      }
      assert.equal(y,4.9)
    }
  }
})

test('the curved rear deck extends over the plaza and stops walkers at the rail',()=>{
  for(const u of [-28,-3,24]){
    const z=726.2-u
    assert.equal(lib.height(1081,z,4.9),null)
    assert.equal(lib.height(1085,z,0),0)
    assert.equal(hits(1081,2,z,0,1,0,4).length,0)
    assert.equal(lib.height(1083,z,4.9),4.9)
    assert.ok(hits(1083,2,z,0,1,0,4).length)
  }
})

test('two stairs serve the side gallery and the former third bay is open to the upper slab',()=>{
  const stairs=lib.groundPlan.flights.filter(f=>f.nx===-1)
  assert.deepEqual(stairs.map(f=>f.lanes),[2,3])
  for(const {u,w,lanes} of stairs){
    for(let i=0;i<lanes;i++){
      const x=1115+u+w*((i+.5)/lanes-.5)
      let y=0
      for(let j=0;j<=120;j++){
        const next=lib.height(x,777.7-j/10,y)
        assert.ok(next!==null && next>=y && next-y<.06)
        y=next
      }
      assert.equal(y,4.9)
    }
  }
  assert.equal(lib.height(1133,772,0),0)
  assert.equal(lib.height(1133,763,4.9),null)
  assert.equal(lib.height(1133,761,4.9),4.9)
  assert.equal(hits(1133,1.6,763,0,1,0,10).length,0)
  for(const u of [10.2,16.5,22.8])assert.equal(lib.height(1115+u,765.42,0),null)
})

test('south and east stairs have a level rest, raking cheeks and protected handrail ends',()=>{
  const stairs=lib.groundPlan.flights.filter(f=>f.nx===-1||f.nz===1)
  assert.equal(stairs.length,5)
  for(const {nx,u,w,extent,depth,run,lanes} of stairs){
    const pos=(a,v)=>nx?[1115+a,726.2+extent+v]:[1115+extent+v,726.2-a]
    const lane=u-w/2+w/lanes/2
    for(const v of [run+.1,depth/2,depth-run-.1]){
      assert.equal(lib.height(...pos(lane,v),2.45),2.45)
    }
    for(const sign of [-1,1]){
      const edge=u+sign*w/2
      assert.equal(lib.height(...pos(edge,depth+.35),0),null)
      for(const v of [run/2,depth/2,depth-run/2]){
        const [x,z]=pos(edge+sign*.1,v)
        const y=lib.height(...pos(lane,v),2.45)
        const hit=hits(x,y+.32,z,0,-1,0,.22)[0]
        assert.ok(hit&&hit.point.y>y+.16,'missing stone coping at '+[x,z])
      }
    }
  }
})

test('rear stair surfaces and rail collisions track the bend down to the plaza',()=>{
  for(const {u,w,depth,extent,shift} of lib.groundPlan.flights.filter(f=>f.nz===-1)){
    for(const t of [.25,.5,.9]){
      const x=1115-extent-depth*t,z=726.2-u-shift(depth*t)
      assert.equal(lib.height(x,z,2.45),null)
      for(const side of [-1,1]){
        const lane=z+side*w/4
        const [step]=hits(x,6,lane,0,-1,0,6)
        assert.ok(Math.abs(step.point.y-lib.height(x,lane,2.45))<.2)
      }
    }
  }
})

test('left elevation has two stepped galleries and glass doors on both corner terraces',()=>{
  const edge=(u,y)=>hits(1115+u,y,680,0,0,1,16)[0].point.z
  for(const [u,below,above] of [[7.8,14.18,18.35],[-7.6,18.2,22.4]]){
    assert.ok(edge(u,below-.3)<685)
    assert.ok(Math.abs(edge(u,above-.22)-687.6)<.02)
    for(const side of [-1,1])assert.ok(Math.abs(edge(u+side*2.95,above-.22)-685.7)<.02)
  }
  for(const [u,y,wall] of [[27,26.65,31.76],[-27,22.65,33]]){
    for(const dx of [-.49,.49])assert.ok(Math.abs(edge(u+dx,y+1.6)-(726.2-wall-.07))<.01)
  }
})

test('corner guards and parked bikes leave a clear ground-level entrance',()=>{
  for(const [u,v] of [[-39.22,16],[-28.9,29.32],[-28.4,22.7]]){
    assert.equal(lib.height(...rotatePoint(1115+u,726.2+v),0),null)
  }
  for(let i=0;i<=120;i++){
    const p=rotatePoint(1115-41+i*.1,726.2+28)
    assert.equal(lib.height(...p,0),0)
  }
  assert.equal(lib.height(...rotatePoint(1115-28.4,726.2+22.7),4.9),4.9)
})

test('rear corner glazing closes the dropped wing without blocking the arcade',()=>{
  const [dx,dz]=rotateDirection(-1,0)
  for(const offset of [-29.8,-27,-24.1,-23.8]){
    const [x,z]=rotatePoint(1115-32,726.2+offset)
    for(const y of [9.6,10.35,11.3,12.5]){
      const hit=hits(x,y,z,dx,0,dz,1.2)[0]
      assert.equal(hit?.object.name,'图书馆 · 玻璃幕墙')
      assert.ok(Math.abs(hit.distance-1)<.01)
    }
    assert.equal(hits(x,7,z,dx,0,dz,1.2).length,0)
  }
})
