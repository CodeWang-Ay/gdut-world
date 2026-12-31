import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {perimeter,ponds,inside} from '../src/campusPlan.js'
import {ringPointAt,medianHalf,laneWidth,ringWidth} from '../src/ringSection.js'
import {buildRingSurface} from '../src/ringSurface.js'
import {ringHeight} from '../src/ringDeck.js'

test('lane dividers, kerbs and planting meet on both sides of each bend',()=>{
  for(const [i,s] of perimeter.entries()){
    assert(s.length>s.start+s.end,s.a)
    if(s.start)continue
    const prev=perimeter.at(i-1)
    for(const side of [-1,1])for(const d of [medianHalf,medianHalf+laneWidth,medianHalf+2*laneWidth,ringWidth/2]){
      const [x,z]=ringPointAt(prev,prev.length,d*side)
      const [u,v]=ringPointAt(s,0,d*side)
      assert(Math.hypot(x-u,z-v)<1e-6,s.a+' at '+d*side)
    }
  }
})

test('south gate has three lanes on each side, a planted median and a clear crossing',()=>{
  const s=perimeter.find(s=>s.b==='ringSouthGate'),stop=s.length-s.end
  const scene=new Group(),ray=new Raycaster(undefined,new Vector3(0,-1,0))
  buildRingSurface(scene,[s])
  const height=(back,d)=>{
    const [x,z]=ringPointAt(s,stop-back,d)
    ray.ray.origin.set(x,2,z)
    return ray.intersectObject(scene)[0]?.point.y??0
  }
  assert(height(10,0)>.16)
  assert(height(10,medianHalf-.1)>.14)
  assert.equal(height(-9,0),0)
  for(const side of [-1,1]){
    for(const d of [6.2,9.7]){
      const paint=Array.from({length:48},(_,i)=>height(15+i*.5,d*side))
      assert(paint.some(y=>y===0)&&paint.some(y=>y>0))
    }
    for(const d of [4.45,7.95,11.45])assert.equal(height(11,d*side),0)
    const zebra=height(-2.35,9.4*side)
    assert(zebra>0&&zebra<.005)
    assert.equal(height(-2.35,9.87*side),0)
  }
  for(const d of [4.45,7.95,11.45]){
    assert(height(6.6,d)>0)
    assert.equal(height(6.9,d+1)>0,d===11.45)
    assert.equal(height(14.6,d),0)
    assert(height(14.6,d+.51)>0)
  }
})

test('the outer pavement clears the western canal and the eastern ramp clears the edge lane',()=>{
  for(const s of perimeter){
    if(s.x<200)for(let t=0;t<=s.length;t+=.5){
      const [x,z]=ringPointAt(s,t,ringWidth/2+s.verge)
      assert(!inside(x,z,ponds[1]),s.a+' at '+t)
    }
    if(s.a!=='ringEast'&&s.b!=='ringEast')continue
    for(let t=0;t<=s.length;t+=.1){
      const [x,z]=ringPointAt(s,t,ringWidth/2-1.2)
      assert.notEqual(ringHeight(x,z,0,1.08),null)
    }
  }
})
