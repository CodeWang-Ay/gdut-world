import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Scene} from 'three'
import {campusView,droneView,launchDrone,stepDrone} from '../src/freeFlight.js'
import {dining} from '../src/campusHallDining.js'
import {diningX,diningZ} from '../src/secondDiningPlan.js'
import {buildEastMarket,marketCounter} from '../src/eastMarket.js'
import {buildEast} from '../src/east.js'
import {buildCampusDorm,campusDormZ,dormX,frontageZ} from '../src/campusDorm.js'
import {labBuildings,labSpot} from '../src/labPlan.js'
import {buildLabInteriors} from '../src/labWalk.js'
import {tours} from '../src/campusFlight.js'

function cameras(spot,y){
  const drone=launchDrone({ground:0,pitch:-.4,...spot})
  if(y!==undefined)drone.pose.y=y
  const chase=droneView(drone,16/9)
  drone.follow=false
  return [chase,droneView(drone,16/9)]
}

test('both launch modes settle on the same heading, pitch and 1× field of view',()=>{
  const start={x:1132,z:1074,ground:0,yaw:.56,pitch:-.12}
  const chase=launchDrone(start),lens=launchDrone(start,{fpv:true})
  for(const drone of [chase,lens]){
    for(let i=0;i<120;i++)stepDrone(drone,1/60,0,0,0,false)
  }
  for(const aspect of [16/9,4/3,390/844]){
    const a=droneView(chase,aspect),b=droneView(lens,aspect)
    assert.equal(a.yaw,b.yaw)
    assert.equal(a.pitch,b.pitch)
    assert.equal(a.fov,b.fov)
    assert.ok(a.y>b.y,'the chase camera remains above the nose camera')
  }
})

test('the airframe sets the street detail threshold even when the two lenses straddle 16 m',()=>{
  const scene=new Scene(),hall=dining(scene)
  const spot={x:diningX,z:diningZ+42}
  for(const y of [15.8,16,16.01,80]){
    const [chase,lens]=cameras(spot,y)
    if(y===16)assert.ok(chase.y>16&&lens.y<16)
    for(const camera of [chase,lens]){
      const view=campusView(camera)
      assert.deepEqual([view.x,view.y,view.z],[spot.x,y,spot.z])
      assert.equal(view.freeFlight,true)
      assert.equal(view.aerial,y>16)
      if(y<=16)assert.ok(Number.isFinite(view.ground))
      assert.equal(camera.aerial,true,'the renderer still needs the aerial camera')
      hall.prepare(view)
      for(const name of ['二饭 · 一楼用餐区','二饭 · 二楼餐厅']){
        assert.equal(scene.getObjectByName(name).visible,y<=16,name)
      }
    }
  }
})

test('low flight retains the supermarket shelves while the atlas and high flight omit them',()=>{
  const scene=new Scene(),shop=buildEastMarket(scene)
  const goods=scene.getObjectByName('超市 · 商品与顾客')
  const atlas={...marketCounter,y:8,aerial:true,local:true,zone:'market'}
  for(const p of [atlas,marketCounter,{...atlas,y:60,flight:true}])assert.equal(campusView(p),p)
  function check(view,visible){
    shop.prepare(campusView(view))
    assert.equal(goods.visible,visible)
  }
  for(const view of cameras(marketCounter,60))check(view,false)
  for(const view of cameras(marketCounter))check(view,true)
  check({...atlas,flight:true},true)
  check(atlas,false)
})

test('the drone keeps the lab on the floor below it when hovering above eye level',()=>{
  const scene=new Scene(),labs=buildLabInteriors(scene)
  const building=labBuildings.find(b=>b.key==='实四')
  const room=building.levels.at(-2).rooms[0],spot=labSpot(room)
  const name=room.building+' · '+room.code+' '+room.name
  for(const camera of cameras(spot,room.y+2.45)){
    labs.prepare(campusView(camera))
    assert.ok(scene.getObjectByName(name))
  }
  labs.prepare(campusView(cameras(spot,building.roof+2)[0]))
  assert.equal(scene.getObjectByName(name),undefined)
})

test('both drone views retain the first canteen and parked bicycles near East 8',t=>{
  const gradient=()=>({addColorStop(){}})
  const ctx=new Proxy({getImageData:()=>({data:[]}),createLinearGradient:gradient,
    createRadialGradient:gradient},{get:(o,k)=>o[k]??(()=>{})})
  const {document,Path2D}=globalThis
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=class {}
  t.after(()=>{
    if(document)globalThis.document=document
    else delete globalThis.document
    if(Path2D)globalThis.Path2D=Path2D
    else delete globalThis.Path2D
  })
  const scene=new Scene(),east=buildEast(scene,new PerspectiveCamera())
  const dorm=buildCampusDorm(scene,east)
  east.frontage.position.set(dormX,0,frontageZ)
  const hall=dorm.spots.find(s=>s.viewId==='canteen-hall')
  const parking={x:dormX+13,z:campusDormZ(4)}
  for(const [spot,y,name] of [[hall,8,'一饭 · 二楼风味餐厅'],[parking,12,'东八北区 · 停放单车']]){
    const group=scene.getObjectByName(name)
    for(const height of [60,y,60]){
      for(const camera of cameras(spot,height)){
        east.prepare(campusView(camera))
        assert.equal(group.visible,height===y,name)
      }
    }
  }
  east.prepare(campusView(tours.promo.flightView(137.2)))
  assert.equal(scene.getObjectByName('东八南区 · 停放单车').visible,true)
})
