import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {westCanteensPlan,westCanteens} from '../src/westCanteens.js'
import {westDiningStarts,westDiningDestination,fourthStreetSpot} from '../src/westDiningStarts.js'
import {fourthArcade,fourthVerge,westDiningFloors,westDiningHeight} from '../src/westDiningPlan.js'
import {skyDome} from '../src/campusSky.js'
import {buildWeather} from '../src/campusWeather.js'
import {westSites} from '../src/westDirectory.js'

const span=([x,z,w,d])=>[x-w/2,x+w/2,z-d/2,z+d/2]
const clear=(a,b)=>a[0]>=b[1]||a[1]<=b[0]||a[2]>=b[3]||a[3]<=b[2]

test('三饭四饭从北门到二楼的路线没有玻璃、楼板或扶手阻挡',()=>{
  const scene=new T.Scene()
  westCanteens(scene)
  scene.updateMatrixWorld(true)
  const meshes=[]
  scene.traverseVisible(obj=>{if(obj.isMesh)meshes.push(obj)})
  for(const spot of westDiningStarts.filter(s=>s.ground>4)){
    const {trail}=westDiningDestination(spot)
    for(const height of [.32,1.62]){
      const points=trail.slice(2).map(([x,z,h])=>new T.Vector3(x,h+height,z))
      for(let i=1;i<points.length;i++){
        const dir=points[i].clone().sub(points[i-1])
        const ray=new T.Raycaster(points[i-1],dir.clone().normalize(),0,dir.length())
        const [hit]=ray.intersectObjects(meshes,false)
        assert(!hit,spot.label+' 路段 '+i+' 被挡住 '+hit?.object.name)
      }
    }
  }
})

test('西区饭堂门廊与过道灯光跟随校园昼夜切换',()=>{
  const scene=new T.Scene()
  scene.background=new T.Color()
  scene.fog=new T.FogExp2()
  scene.add(new T.HemisphereLight(),new T.DirectionalLight())
  westCanteens(scene)
  const weather=buildWeather(scene,skyDome(scene))
  const lamps=scene.getObjectByName('西区饭堂 · 夜灯')
  assert(lamps.children.length>=2)
  for(const night of [false,true,false]){
    weather.set('clear',night)
    assert.equal(lamps.visible,night)
  }
})

test('west canteen models keep the registered footprints and names',()=>{
  for(const [key,label] of [['third','三饭'],['fourth','四饭']]){
    const site=westSites.find(s=>s.label===label),plan=westCanteensPlan[key]
    assert(site,label)
    assert.equal(plan.x,site.x,label)
    assert.equal(plan.z,site.z,label)
    assert.equal(plan.w,site.block[2],label)
    assert.equal(plan.d,site.block[3],label)
    assert.equal(plan.title,site.block[5],label)
  }
})

test('third canteen roof fittings stay inside the rounded outline and clear of skylights',()=>{
  const p=westCanteensPlan.third,r=p.corner
  const inside=(x,z)=>{
    if(Math.abs(x)>p.w/2||Math.abs(z)>p.d/2)return false
    const cx=Math.abs(x)-(p.w/2-r),cz=z-(p.d/2-r)
    return !(cx>0&&cz>0)||Math.hypot(cx,cz)<=r
  }
  const roofs=p.skylights.map(s=>span([s[0],s[1],s[2],s[3]]))
  const fittings=[
    ...p.units.map(u=>span([u[0],u[1],u[2],u[3]])),
    span([p.penthouse[0],p.penthouse[1],p.penthouse[2],p.penthouse[3]]),
    span([p.tank[0],p.tank[1],p.tank[2]*2,p.tank[2]*2])
  ]
  for(const s of [...roofs,...fittings]){
    for(const x of [s[0],s[1]])for(const z of [s[2],s[3]])assert(inside(x,z),'roof fitting outside outline')
  }
  for(let i=0;i<roofs.length;i++){
    for(let j=i+1;j<roofs.length;j++)assert(clear(roofs[i],roofs[j]),'skylights overlap')
    for(const f of fittings)assert(clear(roofs[i],f),'skylight blocked by roof plant')
  }
})

test('fourth canteen main roof and south annex keep their roof plant inside',()=>{
  const p=westCanteensPlan.fourth
  const main=span([0,p.main.z,p.main.w,p.main.d]),annex=span([0,p.annex.z,p.annex.w,p.annex.d])
  const inside=(s,area)=>s[0]>=area[0]&&s[1]<=area[1]&&s[2]>=area[2]&&s[3]<=area[3]
  const roofs=p.skylights.map(s=>span(s))
  const fittings=[
    ...p.units.map(u=>span(u)),
    span([p.penthouse[0],p.penthouse[1],p.penthouse[2],p.penthouse[3]]),
    ...[p.tank,p.smallTank].map(([x,z,r])=>span([x,z,r*2,r*2]))
  ]
  for(const s of [...roofs,...fittings])assert(inside(s,main),'main roof fitting outside')
  for(const u of p.annexUnits)assert(inside(span(u),annex),'annex roof fitting outside')
  for(const r of roofs)for(const f of fittings)assert(clear(r,f),'skylight blocked by roof plant')
  for(let i=0;i<fittings.length;i++)for(const other of fittings.slice(i+1))assert(clear(fittings[i],other))
})

test('四饭路口可看到东侧蓝牌，二楼外廊上方是平屋顶和双水箱',()=>{
  const p=westCanteensPlan.fourth,view=fourthStreetSpot
  assert.equal(p.floors,2)
  assert.equal(p.main.h,westDiningFloors[1]+p.floorHeight)
  assert.equal(westCanteensPlan.third.floors,3)
  const scene=new T.Scene()
  westCanteens(scene)
  scene.updateMatrixWorld(true)
  const meshes=[]
  scene.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
  const sign=scene.getObjectByName('四饭 · 兰州拉面')
  const center=sign.getWorldPosition(new T.Vector3())
  assert(center.x>p.x+p.w/2&&center.y>4&&center.y<5)
  const eye=new T.Vector3(view.x,1.62,view.z)
  const dir=center.clone().sub(eye).normalize()
  assert(dir.dot(new T.Vector3(0,0,-1).applyEuler(new T.Euler(view.pitch,view.yaw,0,'YXZ')))>.85)
  assert.equal(new T.Raycaster(eye,dir,0,40).intersectObjects(meshes,false)[0].object,sign)
  for(const name of ['大水箱','小水箱']){
    const tank=scene.getObjectByName('第四饭堂 · '+name)
    const bounds=new T.Box3().setFromObject(tank)
    assert(bounds.min.y>p.main.h&&bounds.max.y>p.main.h+2.5)
  }
  for(const [x,z] of [[88.8,277],[78,263.9]]){
    const ray=new T.Raycaster(new T.Vector3(x,7,z),new T.Vector3(0,1,0))
    const roof=ray.intersectObjects(meshes,false)[0]
    assert(roof&&Math.abs(roof.point.y-p.main.h)<.6)
  }
})

test('四饭外廊柱、花池和单车有碰撞，北门与东侧廊下留有通路',()=>{
  const {x,z}=westCanteensPlan.fourth
  for(const [u,v] of [...fourthArcade.posts,fourthArcade.kiosk])assert.equal(westDiningHeight(x+u,z+v),null)
  for(const items of Object.values(fourthVerge)){
    for(const [u,v] of items)assert.equal(westDiningHeight(u,v),null)
  }
  for(let u=68;u<71;u+=.2)assert.equal(westDiningHeight(u,264.5),westDiningFloors[0])
  for(let v=274;v<301;v+=.2)assert.equal(westDiningHeight(87.65,v),undefined)
})
