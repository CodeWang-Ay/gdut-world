import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {raceMarker} from '../src/raceMarker.js'
import {raceGuide} from '../src/raceCourse.js'
import {tracks} from '../src/raceTracks.js'

function fixture(t){
  const labels=[],scene=new Scene(),previous=globalThis.document
  const ctx=new Proxy({fillText:text=>labels.push(String(text)),clearRect(){labels.length=0}},
    {get:(o,k)=>o[k]??(()=>{})})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  t.after(()=>{
    if(previous)globalThis.document=previous
    else delete globalThis.document
  })
  const marker=raceMarker(scene)
  return {scene,marker,sprite:scene.children[0],labels}
}

test('194 米明德路长直道全段保留可读的预告牌，临近路口才定位到实体检查点',t=>{
  const {scene,marker,sprite,labels}=fixture(t)
  const track={points:[[1482.5,453],[1482.5,647],[1248,647]]}
  for(const z of [453,504,550,575,607,620,640]){
    marker.show(track,1,{x:1482.5,z},track.points.slice(1))
    assert(sprite.visible&&sprite.material.depthTest)
    assert.equal(sprite.position.z,Math.min(z+28,647))
    assert(sprite.position.y+sprite.scale.y<3.8)
    assert(labels.includes('1'))
    if(647-z>28)assert(labels.includes((647-z)+' m'))
    else assert.deepEqual(labels,['1'])
  }
  marker.show(track,2,{x:1249,z:647})
  assert.deepEqual(labels,[])
  assert.equal(sprite.position.x,1248)
  marker.dispose()
  assert.equal(scene.children.length,0)
})

test('七条赛道沿所选道路预告下一个编号，分支、高架和自由赛均有指引',t=>{
  const {marker,sprite}=fixture(t)
  for(const track of tracks){
    for(const path of track.paths??[track.preview??track.points]){
      let n=0
      const goal=raceGuide(track,()=>n++)
      for(const [x,z,ground=0] of path){
        const p={x,z,ground},route=goal.nextPath(p)
        if(!route.length)break
        marker.show(track,n+1,p,route)
        const at=sprite.position
        assert(sprite.visible&&Number.isFinite(at.y),track.name)
        assert(Math.hypot(at.x-x,at.z-z)<=28.001,track.name)
        if(ground>7)assert(at.y>6)
      }
      assert.equal(n,track.points.length-1)
    }
  }
  marker.dispose()
})
