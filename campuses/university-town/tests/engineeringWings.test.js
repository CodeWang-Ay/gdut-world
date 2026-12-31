import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {academicDeck,academicGaps,academicRows,firstHall} from '../src/academicPlan.js'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {labBuildings} from '../src/labPlan.js'
import {courtLaneX,passageHalf} from '../src/teachingRoads.js'

const scene=new Group()
const quad=buildEngineeringQuad(scene)
const hallX=firstHall[0]
scene.updateMatrixWorld(true)
function hit(x,y,z,dx,dy,dz,length){
  const ray=new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz),.01,length)
  return ray.intersectObject(scene)[0]
}

test('工一至工四、实一至实四南北立面各有八层窗带，室内各层走廊与楼板齐平',()=>{
  const glass=scene.getObjectByName('工学馆 · 横向带窗')
  assert.equal(glass.material.userData.campusWindows,'engineering')
  const buildings=labBuildings.filter(b=>!b.office&&!b.science)
  assert.equal(buildings.length,8)
  for(const b of buildings){
    assert.deepEqual(b.levels.map(l=>l.floor),[2,3,4,5,6,7,8])
    // Sample a continuous bay clear of the entrance, terraces and stairs.
    const x=b.x-19
    for(const s of [-1,1])for(const y of [0,...b.floors]){
      const ray=new Raycaster(new Vector3(x,y+2,b.z+s*22),new Vector3(0,0,-s),0,7)
      assert(ray.intersectObject(glass).length,b.key+' window at '+[s,y])
      if(!y)continue
      const slab=hit(x,y+.2,b.z+s*6.2,0,-1,0,.43)
      assert(Math.abs(slab?.point.y-y)<.02,b.key+' slab at '+[s,y])
    }
  }
})

test('实一至实四的屋面格栅、光伏板和东侧雨棚高于八楼，理学院仍保留原高度',()=>{
  for(const [,block] of academicRows){
    const [x,z,w,,,name]=block
    const top=name==='理学院'?26.4:33.64
    const screen=hit(x,40,z+12,0,-1,0,11)
    assert(Math.abs(screen?.point.y-top-3.915)<.01,name+' screen')
    if(name==='理学院')continue
    for(const [u,v] of [[x+7,z-12],[x+w/2-4,z]]){
      const surface=hit(u,40,v,0,-1,0,3)
      assert(Math.abs(surface?.point.y-top-4.1)<.1,name+' roof at '+[u,v])
    }
  }
})

test('the two-storey openings cut through both wings while the top window bands remain intact',()=>{
  // Sample inside the open half of each double bay, away from its column.
  for(const [z,offset,lab] of [[773.5,27,1529],[848,-40,1513],[922.5,-3.4,1534.6],[997,21.3,1508]]){
    const hall=hallX+offset
    for(const x of [hall,lab]){
      assert(!hit(x,13,z-24,0,0,1,48),'blocked opening at '+[x,z])
      assert(hit(x,x===hall?27:24,z-24,0,0,1,48),'missing upper wing at '+[x,z])
    }
  }
})

test('理学院二楼 201、202 旁的开口两翼各只有一层可见侧墙',()=>{
  const b=labBuildings.find(b=>b.science)
  const {y,gaps:[[west,east]]}=b.levels[0]
  for(const s of [-1,1])for(const [edge,dir] of [[west,-1],[east,1]]){
    // Sample the wall centre, door return, glazing and upper slab edge.
    for(const [depth,height] of [[3,2.4],[.05,2.4],[9.21,2.4],[3,b.floors[1]-y-.2]]){
      const origin=new Vector3(edge-dir,y+height,b.z+s*(b.wall+depth))
      const ray=new Raycaster(origin,new Vector3(dir,0,0),0,1.05)
      const [face,next]=ray.intersectObject(scene)
      const where=[edge,s,depth,height].join(',')
      assert.ok(Math.abs(face?.point.x-edge)<.03,'侧墙缺失 '+where)
      assert.ok(!next||next.distance-face.distance>.01,'侧墙重叠 '+where)
    }
  }
})

test('each engineering east lobby and laboratory west lobby has a clear approach at 2F',()=>{
  for(const [hall,lab] of academicRows)for(const block of [hall,lab]){
    if(!block)continue
    const [x,z,w,,,name]=block,s=block===hall?1:-1
    // 实四 has fixed side glazing at ±2 m and a 2.68 m open centre.
    const physics=block===academicRows[0][1]
    if(physics)for(const offset of [-2,2])
      assert.equal(hit(x+s*(w/2-.1),academicDeck+1.59,z+offset,-s,0,0,11.6)?.object.name,'双开玻璃门与固定侧窗')
    for(const offset of physics?[-1,0,1]:[-2,0,2])
      assert(!hit(x+s*(w/2-.1),academicDeck+1.59,z+offset,-s,0,0,11.6),name+' '+offset)
  }
})

test('工一 and 工二 have three raised roof enclosures flanked by open light wells',()=>{
  const x=hallX,span=45
  for(const z of [997,922.5]){
    for(const u of [x-span,x,x+span])assert(hit(u,40,z,0,-1,0,7.2))
    for(const s of [-1,1])assert(!hit(x+s*span/2,40,z+4,0,-1,0,30))
  }
})

test('the pipe banks and research rooftop tanks stay with their respective buildings',()=>{
  for(const [z,x] of [[773.5,hallX+44.355],[848,hallX+46.33]]){
    for(const s of [-1,1])assert(hit(x,32,z+s*21,0,0,-s,1.8),'missing riser at '+[x,z])
  }
  for(const x of [1651,1692]){
    assert(hit(x,35,848-4,0,-1,0,6),'missing tank at 环境生态研究院')
    assert(!hit(x,35,922.5-4,0,-1,0,6),'extra tank at 生物医药研究院')
  }
})

test('all nine double wings end at their new wall lines from the ground to the roof',()=>{
  for(const [hall,lab] of academicRows)for(const block of [hall,lab]){
    if(!block)continue
    const [x,z,,d,,name]=block
    assert.equal(d,37.25,name)
    for(const s of [-1,1]){
      const edge=z+s*d/2
      const facade=hit(x+1,2.6,edge+s*3,0,0,-s,4)
      assert(Math.abs(facade?.point.z-edge)<.15,name+' wall at '+edge)
      assert(hit(x+1,36,edge-s*.5,0,-1,0,10),name+' missing roof at '+edge)
      assert(!hit(x+1,36,edge+s*2,0,-1,0,10),name+' old roof at '+edge)
    }
  }
})

test('求是路 piers stop at the revised faces and leave each crosswalk open',()=>{
  for(const [[,z,,d]] of academicRows.slice(1,-1)){
    for(const side of [-1,1])for(const end of [-1,1]){
      const x=courtLaneX+side*(passageHalf-.18),v=z+end*(d/2-.5)
      assert(quad.blocked(x,v),'missing pier collision at '+[x,v])
      assert(hit(x-side,1.55,v,side,0,0,1),'missing pier at '+[x,v])
      assert(!quad.blocked(x,v+end*1.5),'pier outside hall at '+[x,v])
    }
  }
  for(const {mid} of academicGaps.slice(1))for(const dz of [-2.25,0,2.25]){
    const z=mid+dz
    assert(!hit(1292,1.55,z,1,0,0,65),'blocked crosswalk at '+z)
    for(let x=1292;x<=1357;x+=.25)assert(!quad.blocked(x,z,1.1),'blocked at '+[x,z])
  }
})
