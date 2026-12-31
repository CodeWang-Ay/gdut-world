import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3,Raycaster} from 'three'
import {makeFSAE,carLength,carWidth,wheelbase} from '../src/fsae.js'
import {panels} from '../src/fsaeLivery.js'
import {drawJerseyEdition} from '../src/fsaeJersey.js'
import {roster,coach} from '../src/basketballTeam.js'
import {formulaLiveries,stock,updateFinish} from '../src/vehicleFinish.js'

const near=(value,target,tolerance=.001)=>assert(Math.abs(value-target)<tolerance,`${value} expected near ${target}`)
test('FSAE · wing spans, exposed wheel contacts and printed panels stay within the chassis envelope',()=>{
  const m=makeFSAE(new Group(),true),bounds=new Box3()
  m.root.updateMatrixWorld(true)
  m.root.traverse(o=>{
    if(!o.isMesh||o.name==='车底阴影')return
    bounds.expandByObject(o,true)
    for(const attr of Object.values(o.geometry.attributes))assert(attr.array.every(Number.isFinite),o.name)
  })
  const size=bounds.getSize(new Vector3())
  near(size.x,carWidth);near(size.z,carLength);near(bounds.min.y,0)
  assert(!m.root.getObjectByName('FSAE · 驾驶员'))
  const skin=m.root.getObjectByName('广工 FSAE · 赛季涂装')
  assert(skin.geometry.attributes.uv.array.every(x=>x>=0&&x<=1))
  m.animate({steer:.25,distance:.235})
  const axles=m.root.getObjectsByProperty('name','车轴')
  assert.equal(axles.length,4)
  for(const axle of axles){
    near(Math.abs(axle.position.x),m.rearAxle.halfTrack)
    near(Math.abs(axle.position.z),wheelbase/2)
    near(axle.position.y,.235)
    near(axle.getObjectByName('合金轮毂').rotation.x,-1)
    if(axle.position.z<0)assert(axle.rotation.y>0)
    else near(axle.rotation.y,0)
  }
})

test('FSAE · both E59 side wordmarks and gold endplate badges are clear of the wings and wheels',()=>{
  const m=makeFSAE(new Group(),true)
  updateFinish(m,'fsae',{color:'45c6e7',plate:'E59',green:false})
  m.root.updateMatrixWorld(true)
  const skin=m.root.getObjectByName('广工 FSAE · 赛季涂装')
  for(const side of [-1,1]){
    const i=+(side>0)
    for(const [y,z,panel,x0,y0] of [[.411,-1.641,panels.hull[i],165,169],[1.212,1.456,panels.fin[i],547,44]]){
      const ray=new Raycaster(new Vector3(side,y,z),new Vector3(-side,0,0))
      const [hit]=ray.intersectObject(m.root)
      assert(hit.object===skin,hit.object.name)
      near(hit.uv.x*2048-panel[0],x0,8)
      near((1-hit.uv.y)*2048-panel[1],y0,8)
    }
  }
})

test('FSAE · 989 jersey designs move both endplate players to the nose without losing a name',t=>{
  const previous=globalThis.Path2D
  t.after(()=>{if(previous)globalThis.Path2D=previous;else delete globalThis.Path2D})
  globalThis.Path2D=class {lineTo(){} closePath(){}}
  // Capture the text actually printed onto each panel without a browser canvas.
  const printed=new Map()
  let panel
  const ctx=new Proxy({
    measureText:()=>({width:100}),createLinearGradient:()=>({addColorStop(){}}),
    fillText:text=>printed.get(panel).push(text)
  },{get:(obj,key)=>obj[key]??(()=>{})})
  function area(rect,draw){
    panel=rect
    printed.set(rect,[])
    draw(rect[2],rect[3])
  }
  for(const design of ['jersey','ribbon','playbook'])for(const wing of [true,false]){
    printed.clear()
    drawJerseyEdition(ctx,panels,area,design,wing)
    const text=[...printed.values()].flat()
    for(const [number,name] of roster){
      assert.equal(text.filter(s=>s===name).length,1,design+' '+name)
      assert.equal(text[text.indexOf(name)-1],String(number))
    }
    for(const side of [0,1]){
      const target=wing?panels.front[side]:panels.hood
      assert(printed.get(target).includes(roster[side][1]))
      assert(printed.get(panels.hull[side]).includes(coach))
      assert(printed.get(panels.vane[side]).includes('52,000+'))
    }
  }
})

for(const studio of [true,false])test('FSAE · '+(studio?'studio':'campus')+' front wing moves as one unit and leaves the rear wing and chassis fixed',()=>{
  const m=makeFSAE(new Group(),studio),{root}=m
  const wing=root.getObjectByName('FSAE · 前翼总成')
  const strip=wing.getObjectByName('FSAE · 前翼灯带'),nose=root.getObjectByName('FSAE · 鼻锥灯带')
  const chassis=root.getObjectByName('广工 FSAE · 赛季涂装')
  const sharedGeometry=chassis.geometry
  const originalPanel=wing.getObjectByName('前翼 · 端板涂装')
  assert(wing.visible&&strip&&!nose.visible)
  root.updateMatrixWorld(true)
  const fixed=new Map()
  root.traverseVisible(o=>{
    if(o.isMesh&&!wing.getObjectById(o.id))fixed.set(o,o.matrixWorld.clone())
  })
  const original=new Box3().setFromObject(wing,true)
  near(original.min.y,.035)
  near(original.max.x-original.min.x,carWidth)
  assert(original.max.z< -1) // Rear foils and diffuser must be on the chassis.
  const stripCentre=()=>new Box3().setFromObject(strip,true).getCenter(new Vector3())
  const lampY=stripCentre().y
  const paints=formulaLiveries.map(({color,number})=>({color,plate:number,green:false}))
  for(const paint of [...paints,stock('fsae')]){
    const compact=paint.plate==='E59'
    // Reapplying the same finish must not raise the wing a second time.
    for(const frontWing of ['raised','raised','off','standard']){
      updateFinish(m,'fsae',{...paint,frontWing})
      const [endplate,...extra]=wing.getObjectsByProperty('name','前翼 · 端板涂装')
      assert(!extra.length)
      assert.equal(endplate===originalPanel,!compact)
      assert(chassis.geometry===sharedGeometry)
      assert.equal(endplate.material.color.getHexString(),paint.color)
      assert(endplate.material.name.startsWith(paint.plate))
      root.updateMatrixWorld(true)
      const visible=new Set()
      root.traverseVisible(o=>visible.add(o))
      const off=frontWing==='off'
      wing.traverse(o=>assert.equal(visible.has(o),!off,o.name))
      assert.equal(visible.has(nose),off)
      for(const [o,matrix] of fixed)assert(visible.has(o)&&o.matrixWorld.equals(matrix),o.name)
      const tip=new Box3().setFromObject(chassis,true).min.z
      near(tip,-1.94)
      const kit=new Box3().setFromObject(wing,true)
      near(kit.min.z-tip,compact?.17:-.04)
      near(kit.max.x-kit.min.x,carWidth)
      assert(kit.max.z< -1.1)
      near(stripCentre().z,kit.min.z+.098)
      if(off){
        const bounds=new Box3()
        for(const o of visible)if(o.isMesh&&o.name!=='车底阴影')bounds.expandByObject(o,true)
        near(bounds.min.z,tip,.01) // Just the backup lamp at the tip.
        near(bounds.max.z,1.54)
      }else{
        const raised=frontWing==='raised'
        near(kit.min.y,raised?.095:.035)
        near(stripCentre().y,lampY+(raised?.06:0))
      }
      const lamp=off?nose:strip
      m.setHeadlights(true)
      assert(lamp.material.emissiveIntensity>0)
      m.setHeadlights(false)
      assert.equal(lamp.material.emissiveIntensity,0)
    }
  }
})

test('FSAE · pilot, rear-view glass, steering wheel and brake lights follow the active camera and controls',()=>{
  const m=makeFSAE(new Group())
  const get=name=>m.root.getObjectByName(name)
  const driver=get('FSAE · 驾驶员'),lamp=get('FSAE · 后制动灯').material
  m.animate({steer:0,speed:0})
  const idle=lamp.emissiveIntensity
  m.cockpit(true)
  assert(!driver.visible&&get('后视镜画面').visible)
  m.root.updateMatrixWorld(true)
  const eye=new Vector3(0,.954,.17),visible=[]
  m.root.traverseVisible(o=>{if(o.isMesh)visible.push(o)})
  for(const name of ['左后视镜','右后视镜','FSAE · 车速与挡位']){
    const obj=get(name),dir=obj.getWorldPosition(new Vector3()).sub(eye).normalize()
    const [hit]=new Raycaster(eye,dir).intersectObjects(visible,false)
    assert.equal(hit?.object.name,name)
  }
  m.animate({steer:-.2,speed:12,braking:true})
  assert(lamp.emissiveIntensity>idle)
  assert(get('方向盘').rotation.z<0)
  m.cockpit(false)
  assert(driver.visible&&!get('后视镜画面').visible)
})
