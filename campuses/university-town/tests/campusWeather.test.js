import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {skyDome,skyAim} from '../src/campusSky.js'
import {buildWeather} from '../src/campusWeather.js'
import {snowMap} from '../src/snowMap.js'
import {buildInnovationValley} from '../src/innovationValley.js'
import {flightView} from '../src/campusFlight.js'

function setup(buildScene){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera()
  scene.add(new T.HemisphereLight(),new T.DirectionalLight())
  scene.fog=new T.FogExp2()
  scene.background=new T.Color()
  const floor=new T.Mesh(new T.PlaneGeometry(24,24),new T.MeshBasicMaterial({color:'#789687'}))
  scene.add(floor)
  buildScene?.(scene)
  const sky=skyDome(scene)
  const weather=buildWeather(scene,sky)
  return {scene,camera,sky,weather,floor}
}

test('snow and rain animate outdoors, leave rooms clear, and restore the original sunny colours',()=>{
  const {scene,camera,weather,floor}=setup()
  weather.prepare({},camera)
  const original=floor.material.color.clone(),count=scene.children.length,day=scene.fog.density
  for(const mode of ['snow','heavySnow','rain']){
    weather.set(mode,true)
    weather.prepare({},camera)
    assert(weather.update(.05))
    assert(scene.fog.density>day)
    assert(scene.getObjectByName('雨雪').visible)
    weather.prepare({},camera,true)
    assert(!scene.getObjectByName('雨雪').visible)
    weather.prepare({aerial:true},camera)
    assert(scene.getObjectByName('雨雪').visible)
    assert(scene.fog.density<day)
  }
  weather.set('clear',false)
  weather.prepare({},camera)
  assert(weather.update(.1))
  assert(!scene.getObjectByName('雨雪').visible)
  assert(floor.material.color.equals(original))
  assert.equal(scene.children.length,count)
})

test('小雪和大雪有不同的密度、能见度和积雪上限，昼夜切换保留积雪，放晴清除',()=>{
  const {weather,camera,scene,floor,sky}=setup()
  const spray=scene.getObjectByName('雨雪')
  const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <opaque_fragment>'}
  floor.material.onBeforeCompile(shader)
  const {campusSnow,snowAtlas}=shader.uniforms
  assert.equal(snowAtlas.value,null)
  const change=(mode,dark=false)=>{
    weather.set(mode,dark)
    weather.prepare({},camera)
  }
  change('snow')
  const lightCount=spray.geometry.instanceCount,lightFog=scene.fog.density,initial=campusSnow.value
  const map=snowAtlas.value
  assert(initial>0&&lightCount>0&&map.isDataTexture)
  assert.equal(spray.material.uniforms.snowAtlas.value,map)
  weather.update(45)
  const dusting=campusSnow.value
  assert(dusting>initial)
  change('heavySnow')
  assert(spray.geometry.instanceCount>lightCount&&scene.fog.density>lightFog)
  assert(campusSnow.value>dusting)
  const base=campusSnow.value
  weather.update(10)
  const deeper=campusSnow.value
  assert(deeper>base)
  change('heavySnow',true)
  assert.equal(campusSnow.value,deeper)
  assert(scene.fog.color.equals(sky.material.uniforms.horizon.value))
  weather.update(100)
  assert.equal(campusSnow.value,1)
  change('clear')
  assert.equal(campusSnow.value,0)
  assert(!spray.visible)
  change('snow')
  assert.equal(snowAtlas.value,map)
  assert.equal(campusSnow.value,initial)
})

test('积雪遮罩区分湖水、道路和广场，按世界坐标识别旋转顶板并保留露天天井',()=>{
  const scene=new T.Scene(),group=new T.Group()
  group.position.set(300,0,300)
  scene.add(group)
  const slabs=new T.InstancedMesh(new T.BoxGeometry(10,1,4),new T.MeshBasicMaterial(),1)
  slabs.setMatrixAt(0,new T.Matrix4().makeRotationY(Math.PI/2).setPosition(0,6.5,0))
  group.add(slabs)
  const outline=r=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([x,y])=>new T.Vector2(x,y))
  const shape=new T.Shape(outline(10))
  shape.holes.push(new T.Path(outline(3)))
  const roof=new T.Mesh(new T.ShapeGeometry(shape).rotateX(-Math.PI/2))
  roof.position.set(40,12,0)
  group.add(roof)
  const {data,width}=snowMap(scene).image
  const sample=(x,z,channel=0)=>data[((z+120)*width+x+120)*2+channel]
  assert.equal(sample(300,303),14)
  assert.equal(sample(303,300),0)
  assert.equal(sample(340,300),0)
  assert.equal(sample(346,300),24)
  assert.equal(sample(1119,1000,1),0)
  assert.equal(sample(1294,1162,1),255)
  const lane=sample(1251,1181,1)
  assert(lane>0&&lane<255)
})

test('合批的广场、道路、树冠和多材质平台接入积雪，室内地砖与标牌保持原样',()=>{
  const materials=[]
  const {weather,scene}=setup(scene=>{
    for(const name of ['南门广场 · 拼色花岗岩','校园道路 · 路缘与标线','远景树冠','图书馆 · 西北广场',
      '图书馆 · 架空层铺地','创新大道 · 标识与菜单']){
      const m=new T.MeshLambertMaterial()
      const mesh=new T.Mesh(new T.BufferGeometry(),name.endsWith('西北广场')?[m,m.clone()]:m)
      mesh.name=name
      scene.add(mesh)
      materials.push(...[mesh.material].flat())
    }
  })
  weather.set('heavySnow')
  const atlas=scene.getObjectByName('雨雪').material.uniforms.snowAtlas
  for(const [i,material] of materials.entries()){
    const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <opaque_fragment>'}
    material.onBeforeCompile(shader)
    assert.equal(shader.uniforms.snowAtlas,i<5?atlas:undefined)
  }
})

test('晴天和晚霞的云层昼夜连续计时，静止时只为可见天空低频重绘',()=>{
  const {camera,sky,weather}=setup()
  const {time}=sky.material.uniforms
  for(const mode of ['clear','sunset'])for(const night of [false,true]){
    weather.set(mode,night)
    weather.prepare({pitch:.7},camera)
    const start=time.value
    let frames=0
    for(let i=1;i<=60;i++){
      if(weather.update(1/60))frames++
      assert(Math.abs(time.value-start-i/60)<1e-9)
    }
    assert(frames>=11&&frames<=13)
    weather.prepare({pitch:.7},camera,true)
    assert(!weather.update(.1))
    weather.prepare({aerial:true,pitch:-Math.PI/2},camera)
    assert(!weather.update(.1))
    weather.prepare({aerial:true,pitch:.1},camera)
    assert(weather.update(.1))
  }
})

test('减少动态效果时静止云层与星空，不改变雨雪的计时',t=>{
  const original=globalThis.matchMedia
  globalThis.matchMedia=()=>({matches:true})
  t.after(()=>{if(original)globalThis.matchMedia=original;else delete globalThis.matchMedia})
  const {camera,sky,weather}=setup()
  const {time}=sky.material.uniforms
  for(const mode of ['clear','sunset'])for(const night of [false,true]){
    weather.set(mode,night)
    weather.prepare({},camera)
    assert(!weather.update(.1))
    assert.equal(time.value,0)
  }
  weather.set('rain',false)
  weather.prepare({},camera)
  assert(weather.update(.1))
  assert.equal(time.value,.1)
})

test('day and night keep their disk in shot during the opening flight',()=>{
  const {camera,sky,weather}=setup()
  for(const aspect of [.55,1.78]){
    const view=flightView(0,aspect)
    camera.rotation.set(view.pitch,view.yaw,0,'YXZ')
    camera.aspect=aspect;camera.fov=view.fov
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    for(const night of [false,true]){
      weather.set('clear',night)
      weather.prepare(view,camera)
      assert.equal(sky.material.uniforms.night.value,+night)
      const centre=sky.material.uniforms.aim.value.clone().project(camera)
      assert(Math.abs(centre.x)<.9&&Math.abs(centre.y)<.9)
      assert.equal(Math.asin(sky.material.uniforms.aim.value.y),skyAim.pitch)
    }
  }
})

test('晚霞沿西侧低角度照明，夜晚保留余晖，切回晴天可还原光照和地面',()=>{
  const {scene,camera,weather,sky,floor}=setup()
  const light=scene.children.find(o=>o.isDirectionalLight)
  const u=sky.material.uniforms
  const day=[light.color,scene.fog.color,floor.material.color].map(c=>c.clone())
  const count=scene.children.length
  function change(mode,night=false){
    weather.set(mode,night)
    weather.prepare({},camera)
  }
  change('rain')
  assert(weather.update(.1))
  change('sunset')
  assert.equal(u.sunset.value,1)
  assert.equal(u.cover.value,0)
  assert(!scene.getObjectByName('雨雪').visible)
  assert.equal(weather.lowSun,u.sunsetDir.value)
  assert(weather.lowSun.x<-.9&&weather.lowSun.y>0&&weather.lowSun.y<u.aim.value.y)
  const time=u.time.value
  assert(weather.update(.1))
  assert(u.time.value>time)
  assert(light.color.b<day[0].b&&scene.fog.color.r>day[1].r)
  assert(floor.material.color.b<day[2].b)
  change('sunset',true)
  assert.equal(weather.lowSun,null)
  assert.equal(u.night.value,1)
  assert.equal(u.sunset.value,1)
  assert(scene.getObjectByName('校园路灯 · 灯晕').visible)
  change('snow')
  assert.equal(u.sunset.value,0)
  assert(weather.update(.1))
  change('clear')
  assert.equal(weather.lowSun,null)
  assert.equal(u.sunset.value,0)
  assert.deepEqual([light.color,scene.fog.color,floor.material.color],day)
  assert.equal(scene.children.length,count)
})

test('the valley gardens and entrance lights track campus night mode',()=>{
  const {scene,weather}=setup(buildInnovationValley)
  const lamps=['教三 · 庭院夜灯','创谷棕榈园 · 庭院夜灯','工大创谷 · 题名石夜灯','创谷 · 草坪夜灯','创谷 · 自习夜灯'].map(name=>scene.getObjectByName(name))
  for(const group of lamps)assert.equal(group.visible,false)
  weather.set('clear',true)
  for(const group of lamps)assert.equal(group.visible,true)
  weather.set('rain',false)
  for(const group of lamps)assert.equal(group.visible,false)
})
