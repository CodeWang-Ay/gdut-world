import {driveAxis as X} from '../src/techPlan.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {buildSouthPost,postRoute,postStart,shelterStart} from '../src/southPost.js'
import {outdoor} from '../src/campus.js'
import {buildRides} from '../src/rides.js'

const shelterX=X-8.5,Z=1131.5
for(const s of [1,-1]){
  const lane=X+s*4,bar=Z+s*1.94
  test((s>0?'inbound':'outbound')+' arm lifts independently, waits for clearance and closes',()=>{
    const post=buildSouthPost(new Group())
    const step=(dz,n)=>{for(let i=0;i<n;i++)post.update({x:lane,z:bar+dz*s},1/60)}
    assert(post.blocked(lane,bar))
    step(6,60)
    assert(!post.blocked(lane,bar))
    assert(post.blocked(X-s*4,Z-s*1.94))
    step(0,120)
    assert(!post.blocked(lane,bar))
    step(-8,150)
    assert(post.blocked(lane,bar))
  })
  for(const type of ['bike','car']){
    test(type+' clears the '+(s>0?'inbound':'outbound')+' lane with no contact',()=>{
      const scene=new Group(),post=buildSouthPost(scene),ride=buildRides(scene)
      const p={...postStart,x:lane,z:Z+s*24,yaw:s>0?0:Math.PI}
      assert(ride.mount(type,p,(x,z,r)=>outdoor(x,z,r,type)&&!post.blocked(x,z,r)))
      for(let i=0;i<420&&(p.z-Z)*s> -10;i++){
        ride.step(p,0,-1,1/60,true,false)
        post.update(p,1/60,ride.speed)
      }
      assert((p.z-Z)*s<=-10)
    })
  }
  test('the route avoids the central island in direction '+s,()=>{
    const post=buildSouthPost(new Group())
    const p={x:X,z:Z+s*15}
    const path=postRoute(p,[[X,Z-s*15]])
    assert.equal(path[0][0],lane)
    for(const [x,z] of path){
      const a=p.x,b=p.z
      for(let i=0;i<=100;i++){
        p.x=a+(x-a)*i/100;p.z=b+(z-b)*i/100
        post.update(p,1/30)
        assert(!post.blocked(p.x,p.z,.235))
      }
    }
  })
}
test('booth, posts and roof supports are solid, with clear sidewalks and spawns',()=>{
  const post=buildSouthPost(new Group())
  assert(post.blocked(X,Z))
  assert(post.blocked(X,Z+4))
  assert(post.blocked(shelterX+1.53,1194.5))
  for(const {x,z} of [postStart,shelterStart])assert(outdoor(x,z)&&!post.blocked(x,z))
  for(let z=1189;z<=1200;z+=.1)assert(outdoor(shelterX,z)&&!post.blocked(shelterX,z,.45))
})
test('mounting near the island starts in the corresponding lane, facing along the road',()=>{
  const post=buildSouthPost(new Group())
  const p={...postStart}
  post.alignVehicle(p)
  assert.equal(p.yaw,0)
  assert.equal(p.x,X+4)
  const q={x:X,z:Z-10,yaw:3.04}
  post.alignVehicle(q)
  assert.equal(q.yaw,Math.PI)
  assert.equal(q.x,X-4)
})
