import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,ShaderLib} from 'three'
import {dormLighting} from '../src/dormLighting.js'
import {eastBuildings} from '../src/eastDirectory.js'
import {westLayouts} from '../src/westDirectory.js'
import {buildingRoomAt,FLOORS,STOREY} from '../src/eastPaths.js'
import {DEPTH} from '../src/galleries.js'
import {buildEast8} from '../src/east8.js'
import {createEastRooms} from '../src/eastRooms.js'
import {distantDorm} from '../src/campusDorm.js'
import {buildWestDorms} from '../src/westDorms.js'
import {weatherSurfaces} from '../src/weatherSurfaces.js'

test('each dorm lights two thirds of actual rooms with a repeatable layout per building',()=>{
  const east=eastBuildings.filter(b=>b[4]==='dorm').map(b=>b[5])
  const layouts=new Set()
  for(const building of ['东八',...east,...westLayouts.keys()]){
    const night={value:1},lights=dormLighting(building,night),repeat=dormLighting(building,night)
    const ids=[]
    for(const z of [1,DEPTH-1])for(let floor=1;floor<FLOORS;floor++){
      for(let j=-11;j<=11;j+=.5){
        const x=j*4.7,bay=buildingRoomAt({x,z,ground:floor*STOREY,building})
        if(bay?.cx===x)ids.push(bay.number)
      }
    }
    const pattern=ids.map(lights.lightOn)
    assert.equal(pattern.filter(Boolean).length,Math.round(ids.length*2/3),building)
    assert.deepEqual(pattern,ids.map(repeat.lightOn))
    layouts.add(pattern.map(Number).join(''))
    night.value=0
    assert(ids.every(lights.lightOn))
  }
  assert.equal(layouts.size,26)
})

test('the room switch updates both the detailed glass and distant strip, without touching daytime colours',()=>{
  const scene=new Scene(),dorm=new Group(),night={value:0}
  const mask=buildEast8(dorm)(dorm)
  const rooms=createEastRooms(dorm,new Group(),mask,[],night)
  const far=distantDorm(scene)
  rooms.bindDistant('东八',far)
  function mapFor(mesh,kind){
    const attr=mesh.geometry.getAttribute('dormPanel')
    assert.equal(attr.count,mesh.count)
    assert(attr.array.includes(kind))
    const shader={...ShaderLib.lambert,uniforms:{}}
    mesh.material.onBeforeCompile(shader)
    assert.equal(shader.uniforms.dormNight,night)
    return shader.uniforms.dormLights.value
  }
  const facade=dorm.getObjectByName('东八 · 宿舍立面')
  assert.equal(Object.hasOwn(facade.material,'onBeforeCompile'),false,'keep the standard facade for East 8 export')
  const before=facade.instanceColor.array.slice()
  const map=mapFor(facade,1)
  assert.equal(map,mapFor(far.getObjectByName('东八 · 远景 · 建筑'),2))
  rooms.setNight(true)
  const {data,width}=map.image
  const home=4*(3*width+7)
  assert.equal(data[home],255)
  rooms.setLight('东八',532,false)
  assert.equal(data[home],0)
  const dark=Array.from({length:width},(_,j)=>j).find(j=>data[4*j]===0)
  const number=buildingRoomAt({building:'东八',x:(dark-7)*4.7,z:1,ground:STOREY}).number
  assert.equal(rooms.lightOn('东八',number),false)
  rooms.setLight('东八',number,true)
  assert.equal(data[4*dark],255)
  rooms.setNight(false)
  assert.equal(rooms.lightOn('东八',532),false)
  rooms.setNight(true)
  assert.equal(rooms.lightOn('东八',number),true)
  assert.deepEqual(facade.instanceColor.array,before)
})

test('outdoor roofs and railings follow the sky while windows share their switch map through weather changes',()=>{
  const scene=new Scene(),night={value:0}
  const rooms=createEastRooms(new Group(),new Group(),()=>{},[],night)
  buildWestDorms(scene,rooms)
  const roof=scene.getObjectByName('西二 · 天井宿舍 · 室外构件')
  const before=roof.material.color.clone()
  assert(!roof.geometry.hasAttribute('dormPanel'))
  const tint=weatherSurfaces(scene,{material:{uniforms:{night,cover:{value:0}}}},null,{})
  rooms.setNight(true)
  tint('clear',true)
  assert(roof.material.color.r<.25)
  const block=scene.getObjectByName('西二 · 天井宿舍'),maps=[]
  block.traverse(mesh=>{
    if(!mesh.geometry?.hasAttribute('dormPanel'))return
    const shader={...ShaderLib.lambert,uniforms:{}}
    mesh.material.onBeforeCompile(shader)
    assert.equal(shader.uniforms.dormNight,night)
    maps.push(shader.uniforms.dormLights.value)
  })
  assert.equal(maps.length,2)
  assert.equal(maps[0],maps[1])
  rooms.setNight(false)
  tint('clear',false)
  assert(roof.material.color.equals(before))
})
