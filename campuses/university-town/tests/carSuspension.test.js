import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {buildRides} from '../src/rides.js'
import {bikeSurface} from '../src/bikeSurface.js'
import {streets} from '../src/campusStreets.js'
import {segments} from '../src/campusPlan.js'
import {plazaHeight} from '../src/libraryGrounds.js'
import {ringPoint} from '../src/ringDeck.js'

const near=(x,y,e=.0001)=>assert(Math.abs(x-y)<e,x+' vs '+y)
const contacts=car=>car.getObjectsByProperty('name','车轴').map(axle=>{
  const {x,y,z}=axle.getWorldPosition(new Vector3())
  return {axle,x,z,bottom:y-axle.userData.tyre.radius}
})
function setup(paving=bikeSurface()){
  const scene=new Group(),rides=buildRides(scene,paving.lift,null,null,{unlocked:true})
  function mount(id,p){
    rides.reset()
    assert(rides.selectCar(id))
    assert(rides.mount('car',p))
    return scene.getObjectByName(rides.label)
  }
  return {scene,rides,mount}
}

function streetScene(t){
  const ctx=new Proxy({getImageData:()=>({data:[]}),measureText:()=>({width:12}),
    createLinearGradient:()=>ctx,createRadialGradient:()=>ctx},{get:(o,k)=>o[k]??(()=>{})})
  const {document,Path2D}=globalThis
  t.after(()=>{Object.assign(globalThis,{document,Path2D})})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=class {}
  const paving=bikeSurface(plazaHeight),roads=streets(new Group(),paving)
  roads.updateMatrixWorld(true)
  return {paving,roads}
}

test('西十六、体育馆、泳池的直角弯和西北门斜接中环的铺砖都不伸入车道',t=>{
  const {paving}=streetScene(t)
  const corners=new Set(['west16','gym2','pool','northwestTurn'])
  for(const s of segments){
    if(!corners.has(s.a)&&!corners.has(s.b))continue
    const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length
    for(let step=0;step<=Math.min(22,s.length);step+=.25){
      const along=corners.has(s.a)?step:s.length-step
      for(const d of [.8-s.width/2,0,s.width/2-.8]){
        const x=s.x+dx*along-dz*d,z=s.z+dz*along+dx*d
        assert.equal(paving.lift(x,z,dx,dz),0,s.a+' → '+s.b+' at '+[x,z])
      }
    }
  }
})

test('创新大道 AE86 后轮贴住地砖，前轮留在沥青上，轮胎网格没有被铺面切掉',t=>{
  const {paving,roads}=streetScene(t)
  const {mount,rides}=setup(paving)
  const p={x:1243.83,z:708,yaw:-Math.PI/2,ground:0}
  const car=mount('ae86',p)
  car.updateMatrixWorld(true)
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  assert(car.rotation.x<0)
  near(car.rotation.z,0)
  for(const {x,z,axle,bottom} of contacts(car)){
    ray.ray.origin.set(x,1,z)
    const ground=ray.intersectObject(roads)[0]?.point.y??0
    near(ground,axle.position.z>0 ? .089 : 0)
    near(bottom,ground)
    const tyre=axle.getObjectByName('AE86 · 高胎壁轮胎')
    near(new Box3().setFromObject(tyre,true).min.y,ground,.001)
  }
  assert.equal(p.ground,0)
  assert(rides.dismount(p))
  assert.equal(p.ground,0)
})

test('七种车型单轮压上路沿时其余三轮保持接地，回到平路时悬挂复位',()=>{
  const paving=bikeSurface(),{rides,mount}=setup(paving)
  paving.add(-.85,-1.2,1.1,1.5,.116)
  for(const id of ['a5','m4','ae86','su7','mx5','e300','fsae']){
    const p={x:0,z:0,yaw:0,ground:0},car=mount(id,p)
    assert(car.rotation.x>0&&car.rotation.z<0,id)
    for(let i=0;i<30;i++)rides.step(p,0,0,.016,false,false)
    const wheels=contacts(car)
    assert.equal(wheels.length,4)
    for(const {x,z,bottom} of wheels)near(bottom,x<0&&z<0 ? .116 : 0)
    rides.repositionCar(p,{x:5,z:0,yaw:0,ground:0})
    near(car.rotation.x,0)
    near(car.rotation.z,0)
    for(const w of contacts(car))near(w.bottom,0)
  }
})

test('前后轮先后滚过路沿，轮心到达边缘前开始升高，整车落在地砖后驾驶视角跟随',()=>{
  const paving=bikeSurface(),{mount,rides}=setup(paving)
  paving.add(0,-.125,6,.25,.116)
  paving.add(0,-4.25,6,8,.089)
  const p={x:0,z:1.7,yaw:0,ground:0},car=mount('ae86',p)
  rides.toggleView()
  const eye=rides.view(p).y
  let climbing=false,split=false,prev=contacts(car)
  for(let i=0;i<1000&&p.z> -3;i++){
    rides.step(p,0,-1,.002,false,false)
    const now=contacts(car)
    now.forEach((wheel,i)=>near(wheel.bottom,prev[i].bottom,.024))
    const front=now.find(w=>w.axle.position.z<0)
    if(front.z>.12&&front.z<.17){
      assert(front.bottom>0&&front.bottom<.116)
      climbing=true
    }
    if(Math.abs(p.z)<.05){
      for(const w of now)near(w.bottom,w.z<0 ? .089 : 0)
      split=true
    }
    prev=now
  }
  assert(climbing&&split)
  for(const w of prev)near(w.bottom,.089)
  near(rides.view(p).y,eye+.089)
  assert.equal(p.ground,0)
})

test('车轮的胎面宽度、车型半径和斜向接近角度都参与路缘接触',()=>{
  const paving=bikeSurface()
  paving.add(0,0,3,1,.116)
  near(paving.lift(0,.57,1,0,.287,.07),.116)
  near(paving.lift(0,.57,1,0,.287,0),0)
  assert(paving.lift(0,.72,0,1,.3595,.1065)>paving.lift(0,.72,0,1,.235,.071))
  const diagonal=Math.SQRT1_2
  near(paving.lift(1.7,.7,diagonal,-diagonal,.331,.101),0)
})

test('图书馆和大教室广场、花桥、泳池坡道和中环高架分别取当前层的铺面',()=>{
  const paving=bikeSurface(plazaHeight),{mount}=setup(paving)
  const [x,z,ground]=ringPoint(1000,8)
  paving.add(x,z,20,20,.116)
  for(const [u,v,h,lift] of [[1200,708,0,.039],[1290,715,0,.039],[1195,1121.8,1.68,.049],
    [525,555.8,0,.034],[x,z,ground,0]]){
    const p={x:u,z:v,yaw:-Math.PI/2,ground:h}
    for(const wheel of contacts(mount('su7',p)))near(wheel.bottom,h+lift)
    near(p.ground,h)
  }
})
