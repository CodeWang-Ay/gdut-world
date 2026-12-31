import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {fenceObstacle} from '../src/campusFence.js'
import {inside,ponds} from '../src/campusPlan.js'
import {buildWestDocks,westDocks,westDockExit,westBoarding,westClearance,westHeight,westFits,westWater} from '../src/westLake.js'

function sample(path,check){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(u-x,v-z)/.15)
    for(let j=0;j<=n;j++)check(x+(u-x)*j/n,z+(v-z)*j/n)
  }
}

test('西湖 · 两条接驳步道穿过围墙，坡道和登船区的模型与步行高度相符',()=>{
  const scene=new T.Scene()
  buildWestDocks(scene)
  scene.updateMatrixWorld(true)
  const ray=new T.Raycaster()
  assert.deepEqual(westDocks.map(d=>d.approach),[[209,391],[54,318]])
  for(const [i,d] of westDocks.entries()){
    let previous=0
    sample(d.path,(x,z)=>{
      assert(!fenceObstacle(x,z,.36))
      assert(westClearance(x,z,.36))
      const height=westHeight(x,z,.36)
      assert.notEqual(height,null)
      assert(Math.abs((height??0)-previous)<.05,'步道高差过大 '+[x,z])
      previous=height??0
    })
    assert.equal(previous,d.ground)
    for(const z of [d.start+1.13,d.landZ]){
      ray.set(new T.Vector3(d.x,3,z),new T.Vector3(0,-1,0))
      const [hit]=ray.intersectObject(scene,true)
      assert(hit&&Math.abs(hit.point.y-westHeight(d.x,z))<.005)
    }
    const foot={x:d.landX,z:d.landZ,ground:d.ground}
    assert.equal(westBoarding(foot),i)
    assert.equal(westBoarding({...foot,ground:westWater}),-1)
    assert.equal(westBoarding({...foot,z:d.start}),-1)
    assert.equal(westHeight(d.x+1.55,d.start+2,.235),null)
    assert.equal(westHeight(d.x-3.25,d.landZ,.235),null)
    assert.equal(westHeight(d.x,d.edge,.235),null)
    assert.equal(westHeight(d.x,d.z,.235),undefined)
    assert(!westClearance(d.x+10,d.start,2))
  }
})

test('西湖 · 离开两处码头时从平台两侧也能沿栈道走回道路，不斜穿护栏',()=>{
  for(const d of westDocks){
    for(const offset of [0,-1.15,1.15,-1.55,1.55,-2.6,2.6]){
      const p={x:d.landX+offset,z:d.landZ,ground:d.ground}
      const exit=westDockExit(p)
      assert.deepEqual(exit.at(-1),d.approach)
      sample([[p.x,p.z],...exit],(x,z)=>{
        assert(!fenceObstacle(x,z,.235))
        if(z>=d.start)assert(Number.isFinite(westHeight(x,z,.235)),'离开码头受阻 '+[x,z])
      })
    }
    const [x,z]=d.approach
    assert.equal(westDockExit({x,z,ground:0}),undefined)
  }
})

test('西湖 · 两个码头经同一水湾通航，船身可沿途掉头',()=>{
  const [a,b]=westDocks
  sample([[a.x,a.z],[205,432],[179,446],[154,453],[132,442],[109,423],
    [94,405],[78,382],[68,364],[57,347],[b.x,b.z]],(x,z)=>{
    for(let i=0;i<16;i++)assert(westFits(x,z,i*Math.PI/8),'船身受阻 '+[x,z,i])
  })
})

test('西湖 · 船首船尾不能穿入码头、石岸或四饭以北的狭窄河道',()=>{
  for(const {x,z,yaw,landZ} of westDocks){
    assert(westFits(x,z,yaw))
    assert(!westFits(x,z-.25,yaw))
    assert(!westFits(x,z-.25,yaw+Math.PI))
    assert(westFits(x,z-.25,yaw+Math.PI/2))
    assert(!westFits(x,landZ,yaw))
  }
  assert(westFits(50,336,0))
  assert(westFits(50,334,Math.PI/2))
  assert(!westFits(50,334,0))
  for(const [x,z] of [[50,332],[95,412],[152,472],[192,420]]){
    assert(inside(x,z,ponds[1]))
    for(const yaw of [0,Math.PI/2])assert(!westFits(x,z,yaw))
  }
  assert(!westFits(150,431,0))
  assert(!westFits(1132,1070,0))
  assert(!westFits(150,450,NaN))
})
