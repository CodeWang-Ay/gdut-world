import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {bikeSurface,wheelRadius} from '../src/bikeSurface.js'
import {buildRides} from '../src/rides.js'
import {ringPoint} from '../src/ringDeck.js'
import {buildLibraryGrounds} from '../src/libraryGrounds.js'
import {crossingLift} from '../src/crossingPlan.js'
import {registerValleyPaving} from '../src/valleyPaving.js'

const near=(a,b,tolerance=.00001)=>assert(Math.abs(a-b)<tolerance,a+' vs '+b)
test('挑战路 brick walks meet the kerbs and leave both western driveway crossings open',()=>{
  const paving=bikeSurface()
  registerValleyPaving(paving)
  for(const z of [470,535,603,630]){
    for(const x of [1008,992])near(paving.lift(x,z,0,1),.089)
    for(const x of [1006.6,993.4])near(paving.lift(x,z,0,1),.116)
    near(paving.lift(1000,z,0,1),z===630?.044:0)
  }
  for(const z of [479,583]){
    near(paving.lift(993.4,z,1,0),0)
    near(paving.lift(1008,z,1,0),.089)
  }
})

test('图书馆西门的蓝道在橙砖外侧向北延伸，减速带只横跨三条机动车道',()=>{
  const scene=new Group(),paving=bikeSurface()
  const grounds=buildLibraryGrounds(scene)
  registerValleyPaving(paving)
  scene.updateMatrixWorld(true)
  const turns=scene.getObjectByName('图书馆西门 · 丁字路口蓝色铺装')
  const tracks=scene.getObjectByName('挑战路 · 双侧自行车道')
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  const top=(x,z)=>{
    ray.ray.origin.set(x,1,z)
    return ray.intersectObject(turns)[0]?.point.y
  }
  const check=(x,z,y)=>{
    near(top(x,z),y)
    near(paving.lift(x,z,1,0)+crossingLift(x,z),y)
    assert(!grounds.blocked(x,z,.45))
  }
  for(const x of [985.125,1016.575]){
    for(let z=501;z<611;z+=.5){
      ray.ray.origin.set(x,1,z)
      near(ray.intersectObject(tracks)[0]?.point.y,.095)
      near(paving.lift(x,z,0,1),.095)
      assert(!grounds.blocked(x,z,.45))
    }
    for(let z=611;z<=630;z++)check(x,z,.095)
  }
  for(const [x,z] of [[990,626],[1012,625]]){
    assert.equal(top(x,z),undefined)
    assert(grounds.blocked(x,z,.235))
    near(paving.lift(x,z,1,0),.089)
  }
  for(const [x,z] of [[1000,639],[1000,647],[976.45,641.5],[1023.05,640.5]])check(x,z,.044)
  for(const [x,z] of [[1000,629.13],[976.45,647],[1023.05,646.53]])check(x,z,.104)
  check(1000,653,.089)
})

function setup(){
  const scene=new Group(),paving=bikeSurface()
  const rides=buildRides(scene,paving.lift)
  const p={area:'campus',x:0,z:0,yaw:0,pitch:0,ground:0}
  function contacts(){
    const y=[]
    scene.traverse(o=>{
      if(o.name==='单车轮组')y.push(o.getWorldPosition(new Vector3()).y-wheelRadius)
    })
    return y
  }
  return {rides,paving,p,contacts}
}

test('A bike stays on the tiles, leaving the navigation layer unchanged',()=>{
  const {rides,paving,p,contacts}=setup()
  paving.add(0,0,10,2,.089,Math.PI/4)
  p.yaw=-Math.PI/4
  assert(rides.mount('bike',p))
  contacts().forEach(y=>near(y,.089))
  assert.equal(p.ground,0)
  assert(rides.dismount(p))
  assert.equal(p.ground,0)
})

test('Tyres roll over the kerb one axle at a time, then return to road height',()=>{
  const {rides,paving,p,contacts}=setup()
  paving.add(0,-.125,5,.25,.116)
  paving.add(0,-1.25,5,2,.089)
  p.z=.85
  assert(rides.mount('bike',p))
  let prev=contacts(),split=false,level=false
  for(let i=0;i<500&&p.z>-3.4;i++){
    rides.step(p,0,-1,1/200,false,false)
    const now=contacts()
    now.forEach((y,j)=>near(y,prev[j],.026))
    if(p.z>.38&&p.z<.49){
      near(now[0],.116,.001);near(now[1],0,.001)
      split=true
    }
    if(p.z< -1&&p.z> -1.4){
      now.forEach(y=>near(y,.089))
      level=true
    }
    prev=now
  }
  assert(split&&level)
  prev.forEach(y=>near(y,0))
})

test('Paving under the elevated road does not raise a bike on the upper deck',()=>{
  const {rides,paving,p,contacts}=setup()
  const [x,z,ground]=ringPoint(1000)
  Object.assign(p,{x,z,ground})
  paving.add(x,z,5,5,.116)
  assert(rides.mount('bike',p))
  contacts().forEach(y=>near(y,ground))
})
