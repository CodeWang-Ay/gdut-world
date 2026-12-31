import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {weatherSurfaces} from '../src/weatherSurfaces.js'
import {displayKit} from '../src/secondDiningSigns.js'
import {buildTech} from '../src/techBuildings.js'
import {buildCultureCenter} from '../src/cultureCenter.js'
import {buildEastMarket} from '../src/eastMarket.js'

function compile(material){
  const source=material.isMeshLambertMaterial?'lambert':material.isMeshPhongMaterial?'phong':'basic'
  const shader={...T.ShaderLib[source],uniforms:{}}
  material.onBeforeCompile(shader)
  return shader
}

test('campus glass follows the existing night switch even on transparent or indoor batches',()=>{
  const scene=new T.Scene(),night={value:0},sky={material:{uniforms:{night,cover:{value:0}}}}
  const wall=new T.MeshBasicMaterial({map:new T.Texture({width:512,height:128})})
  wall.map.repeat.set(4,1)
  const outside=new T.Mesh(new T.BoxGeometry(),wall)
  scene.add(outside)
  const panes=new T.MeshBasicMaterial({transparent:true,opacity:.48,userData:{campusWindows:'canteen'}})
  const front=new T.InstancedMesh(new T.PlaneGeometry(),panes,2)
  front.name='东区第一饭堂'
  scene.add(front,front.clone())
  buildEastMarket(scene)
  const update=weatherSurfaces(scene,sky)
  const shader=compile(panes)
  assert.equal(shader.uniforms.windowNight,night)
  assert.equal(shader.fragmentShader.match(/vec3 roomLight\(/g).length,1)
  assert.equal(compile(wall).uniforms.windowNight,undefined)
  const glass=[]
  scene.getObjectByName('东区商业中心').traverse(o=>{
    if(o.material?.userData.campusWindows==='shop')glass.push(o)
  })
  assert.ok(glass.length)
  for(const mesh of glass){
    const ranges=mesh.geometry.getAttribute('roomRange')
    assert.equal(ranges.count,mesh.count)
    for(let i=0;i<ranges.count;i++)assert.ok(ranges.getZ(i)>0)
    assert.equal(compile(mesh.material).uniforms.windowNight,night)
  }
  for(const dark of [1,0,1]){
    night.value=dark
    update('clear',!!dark)
    assert.equal(shader.uniforms.windowNight.value,dark)
    assert.equal(panes.opacity,.48)
    assert.equal(wall.color.r,dark?.132:1)
  }
})

test('dining hall posters and signs sharing the reflection atlas never receive room numbers',()=>{
  const group=new T.Group(),display=displayKit(group)
  for(const [i,id] of ['notice','pane2','screen','pane4','pane0','welcome'].entries())
    display.add(id,i,3,1,1,3)
  display.finish()
  const {geometry,material}=group.children[0]
  assert.equal(material.userData.campusWindows,'display')
  const {roomBay,roomRow}=geometry.attributes
  assert.deepEqual([0,4,8,12,16,20].map(i=>roomRow.getX(i)),[-1,0,-1,0,0,-1])
  assert.deepEqual([4,5,12,13,16,17].map(i=>roomBay.getX(i)),[0,.5,.5,1,1,1.5])
})

test('tech walls have independent rows, while curved theatre panes share one row per storey',()=>{
  const scene=new T.Scene(),night={value:1}
  buildTech(scene)
  buildCultureCenter(scene)
  weatherSurfaces(scene,{material:{uniforms:{night,cover:{value:0}}}})
  for(const name of ['科技楼 · 蓝灰带窗与上悬气窗','环形玻璃幕墙']){
    const {geometry,material}=scene.getObjectByName(name)
    assert.equal(compile(material).uniforms.windowNight,night)
    const {roomRow,position}=geometry.attributes
    assert.equal(roomRow.count,position.count)
    for(let i=0;i<roomRow.count;i+=4){
      for(let j=1;j<4;j++)assert.equal(roomRow.getX(i),roomRow.getX(i+j))
    }
    assert.equal(new Set(roomRow.array).size,name==='环形玻璃幕墙'?2:roomRow.count/4)
  }
})
