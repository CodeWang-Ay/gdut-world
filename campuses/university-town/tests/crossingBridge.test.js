import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildInnovationValley} from '../src/innovationValley.js'
import {crossingBridge,crossingDeck,onCrossingBridge} from '../src/crossingBridge.js'
import {bankHeight} from '../src/pinkGrovePlan.js'

const scene=new Group(),valley=buildInnovationValley(scene)
const {x,y,west,east,head,south}=crossingBridge

test('教六 west stair leads to the crossing bridge and back without a height jump',()=>{
  const flight=[[1032,466.14],[1039,466.14],[1039,464.42],[1032,464.42],[1032,468.45]]
  const path=[[1032,468.45],...flight,...flight,[x,468.45],[x,head+.65]]
  let ground=0
  function walk(points){
    for(let j=1;j<points.length;j++){
      const [u,v]=points[j-1],[a,b]=points[j],n=Math.ceil(Math.hypot(a-u,b-v)/.15)
      for(let i=1;i<=n;i++){
        const px=u+(a-u)*i/n,pz=v+(b-v)*i/n
        let h=valley.height(px,pz,ground,.4)
        if(h===undefined&&!valley.blocked(px,pz,.4))h=bankHeight(px,pz)
        assert.ok(Number.isFinite(h)&&Math.abs(h-ground)<.1,'blocked at '+[px,pz,ground])
        ground=h
      }
    }
    return ground
  }
  assert.equal(walk(path),8)
  assert.equal(valley.location(crossingDeck),crossingDeck.label)
  assert.equal(walk(path.reverse()),0)
})

test('the visible rail opening and walkable entrance coincide on 3F only',()=>{
  scene.updateMatrixWorld(true)
  for(const level of [4,8,12]){
    const ray=new Raycaster(new Vector3(x,level+.76,south-1),new Vector3(0,0,1),0,2)
    assert.equal(ray.intersectObject(scene).length===0,level===y)
    assert.equal(valley.height(x,south+.1,level),level===y?y:null)
  }
  for(const [u,v] of [[west+.1,451],[east-.1,451],[x,head+.1]])
    assert.equal(valley.height(u,v,y),null)
  const down=new Raycaster(new Vector3(x,y+2,451),new Vector3(0,-1,0))
  assert.ok(Math.abs(down.intersectObject(scene)[0].point.y-y)<1e-5)
})

test('the road and grove stay below the deck, with solid piers clear of traffic',()=>{
  for(let u=west-3;u<east+3;u+=.2)assert.ok(!valley.blocked(u,451,2.5))
  for(const u of [west+.47,east-.47]){
    for(const z of [441.5,460.4])assert.ok(valley.blocked(u,z,.25))
  }
  for(let z=head;z<south;z+=.2){
    const h=bankHeight(x,z)
    assert.equal(valley.height(x,z,h),undefined)
    assert.ok(!valley.blocked(x,z,.4))
    assert.ok(!onCrossingBridge(x,z,h))
    assert.equal(valley.height(x,z,y),z<head+.365?null:y)
  }
})

test('the west corner connects to 教六 301 and the previous opening is guarded',()=>{
  assert.equal(west,1025)
  assert(east<1031)
  const door=1028.65
  const path=[[x,head+.65],[x,468.45],[door,468.45],[door,470.5]]
  valley.prepare({x:door,z:468.45,ground:y,y:y+1.6})
  scene.updateMatrixWorld(true)
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v]=path[i]
    const dir=new Vector3(u-a,0,v-b),len=dir.length()
    const ray=new Raycaster(new Vector3(a,y+1.55,b),dir.normalize(),0,len)
    assert.equal(ray.intersectObject(scene).length,0)
    for(let j=0;j<=100;j++)assert.equal(valley.height(a+(u-a)*j/100,b+(v-b)*j/100,y,.35),y)
  }
  assert.equal(valley.height(1044.2,south+.1,y),null)
  const old=new Raycaster(new Vector3(1044.2,y+.76,south-1),new Vector3(0,0,1),0,2)
  assert(old.intersectObject(scene).length)
  for(const v of [444,451,458])for(const u of [west+.47,east-.47])assert(!valley.blocked(u,v,.45))
})
