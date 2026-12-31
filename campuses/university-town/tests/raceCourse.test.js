import test from 'node:test'
import assert from 'node:assert/strict'
import {raceGuide,sectorGates,starsFor,upcoming} from '../src/raceCourse.js'
import {getTrack,tracks} from '../src/raceRules.js'
import {junctions} from '../src/campusPlan.js'
import {projection,showMap} from '../src/raceMap.js'

const pose=([x,z,ground=0])=>({x,z,ground})
test('each start faces down its road and every route reaches three ordered timing gates',()=>{
  for(const track of tracks){
    const splits=sectorGates(track)
    assert.equal(splits.length,3)
    assert(splits[0]>0&&splits[0]<splits[1]&&splits[1]<splits[2])
    assert.equal(splits[2],track.points.length-1)
    for(const path of track.paths??[track.preview??track.points]){
      let count=0
      const goal=raceGuide(track,()=>count++)
      const [u,v]=path[1]
      assert(Math.abs(Math.atan2(goal.x-u,goal.z-v)-goal.yaw)<.01)
      for(const [i,p] of path.entries()){
        const next=goal.nextPath(pose(p))
        assert.equal(next.length===0,i===path.length-1,track.id+' at '+i)
      }
      assert.equal(count,track.points.length-1)
    }
  }
})

test('the bridge checkpoint cannot be collected from the street underneath it',()=>{
  const track=getTrack('eight')
  let count=0
  const goal=raceGuide(track,()=>count++)
  const i=track.points.findIndex(p=>p[2]>7)
  for(const p of track.points.slice(0,i))goal.nextPath(pose(p))
  const p=pose(track.points[i])
  goal.nextPath({...p,ground:0})
  assert.equal(count,i-1)
  goal.nextPath(p)
  assert.equal(count,i)
})

test('both morning shortcuts guide along the actual streets and merge without a second gate',()=>{
  for(const corner of [junctions.eastLink45,junctions.n8]){
    let count=0
    const guide=raceGuide(getTrack('morning'),()=>count++)
    assert.equal(guide.fork.length,2)
    guide.nextPath(pose(junctions.walk))
    const [x,z]=corner,[a,b]=junctions.walk
    assert.equal(guide.nextPath({x:(x+a)/2,z:(z+b)/2})[0],corner)
    assert.equal(count,1)
    guide.nextPath(pose(junctions.east45))
    assert.equal(count,2)
    assert.equal(guide.fork,null)
  }
})

test('进入图书馆西门的计时范围后，箭头与转弯提示仍经过弯心',()=>{
  const track=getTrack('campus')
  let count=0
  const goal=raceGuide(track,()=>count++)
  const [x,z]=junctions.libWest,p={x,z:z-6,ground:0}
  const path=goal.nextPath(p)
  assert.equal(count,1)
  assert.equal(path[0],junctions.libWest)
  assert.equal(upcoming(p,path),'左转 6 m')
  assert.equal(goal.nextPath({x:x+3,z,ground:0})[0],junctions.valley)
  assert.equal(count,1)
  const svg={}
  showMap(svg,track)
  for(const name of ['图书馆','西区','板球场','一饭','东八'])assert(svg.innerHTML.includes(name))
})

test('landmark directions recalculate after a detour, and only the next goal advances the race',()=>{
  const track=getTrack('free')
  let count=0
  const guide=raceGuide(track,()=>count++)
  assert.equal(guide.nextPath(pose(junctions.canteen)).at(-1),junctions.libWest)
  assert.equal(count,0)
  guide.nextPath(pose(junctions.libWest))
  assert.equal(guide.nextPath(pose(junctions.art)).at(-1),junctions.w8)
  assert.equal(count,1)
})

test('turn signs, contact and inclusive time thresholds',()=>{
  const start={x:0,z:10}
  assert.equal(upcoming(start,[[0,0],[8,0]]),'右转 10 m')
  assert.equal(upcoming(start,[[0,0],[-8,0]]),'左转 10 m')
  assert.equal(upcoming(start,[[0,0]]),'终点 10 m')
  for(const track of tracks){
    const [silver,gold]=track.targets
    assert.equal(starsFor(track,1000*gold,false),3)
    assert.equal(starsFor(track,1000*gold,true),track.id==='morning'?3:2)
    assert.equal(starsFor(track,1000*silver,false),2)
    assert.equal(starsFor(track,1000*silver+1,false),1)
    const svg={}
    showMap(svg,track)
    assert.doesNotMatch(svg.innerHTML,/NaN|undefined/)
    for(const [x,y] of projection(track,300,180,18).paths.flat()){
      assert(x>=17.99&&x<=282.01&&y>=17.99&&y<=162.01)
    }
  }
})
