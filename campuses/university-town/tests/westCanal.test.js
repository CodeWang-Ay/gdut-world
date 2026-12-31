import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Raycaster,Vector3} from 'three'
import {canalStarts} from '../src/canalBridges.js'
import {westLaneLinks} from '../src/westDormPlan.js'
import {buildWestDorms} from '../src/westDorms.js'
import {residenceHeight,residenceRoute,onLink} from '../src/eastBridges.js'
import {STOREY} from '../src/eastPaths.js'
import {outdoor} from '../src/campus.js'

function follow(points,h){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-x,v-z)/.085)
    for(let j=1;j<=n;j++){
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n
      let next=residenceHeight(a,b,h)
      if(!h&&next===undefined&&outdoor(a,b,.235))next=0
      assert(Number.isFinite(next)&&Math.abs(next-h)<.16,[a,b,h,next].join(','))
      if(next>0)assert(onLink(a,b,next))
      h=next
    }
  }
  return h
}

test('西十三至十六长廊和临河短桥都能沿楼梯往返，护栏不可穿越',()=>{
  for(const p of canalStarts){
    const path=[[p.x,p.z],...residenceRoute(p)]
    assert.equal(follow(path,STOREY),0)
    assert.equal(follow(path.reverse(),0),STOREY)
    for(const side of [-1,1])assert.equal(residenceHeight(p.x+side*2.1,p.z,STOREY),null)
  }
})

test('西十至十二西桥和沿河两桥桥面实心且连续，桥下横街通车',()=>{
  const scene=new Scene()
  buildWestDorms(scene)
  scene.updateMatrixWorld()
  scene.getObjectByName('西十三至西十六 · 沿河宿舍天桥').traverse(o=>{
    if(o.geometry)assert(o.geometry.attributes.position.array.every(Number.isFinite),o.name)
    if(o.instanceMatrix)assert(o.instanceMatrix.array.every(Number.isFinite),o.name)
  })
  const a=westLaneLinks[0]
  for(const [x,n,s,streets] of [[(a.left+a.right)/2,152,229,[172,212]],[130.2,109,238,[127,173,212]],[65,204,219,[213]]]){
    assert.equal(follow([[x,n],[x,s]],STOREY),STOREY)
    const ray=new Raycaster(new Vector3(x,STOREY+1,n),new Vector3(0,0,1),0,s-n)
    assert.equal(ray.intersectObject(scene).length,0)
    for(const z of streets){
      assert(outdoor(x,z,1.08,'car'),[x,z].join(','))
      assert.equal(residenceHeight(x,z,0),undefined)
      const floor=new Raycaster(new Vector3(x,STOREY+1,z),new Vector3(0,-1,0),0,2)
      assert(Math.abs(floor.intersectObject(scene)[0]?.point.y-STOREY)<.05)
    }
  }
})
