import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {lakeDrive} from '../src/crossingPlan.js'
import {paintLakeDrive} from '../src/crossingPaint.js'
import {crossingSurface} from '../src/crossingSurface.js'
import {valleyPaving} from '../src/valleyPaving.js'
import {headlightBeam} from '../src/headlightBeam.js'
import {weatherSurfaces} from '../src/weatherSurfaces.js'

test('创新大道减速带、图书馆西门丁字路口与挑战路自行车道跟随夜色和车灯',()=>{
  const scene=new T.Scene(),beam=headlightBeam()
  const avenue=crossingSurface(paintLakeDrive,lakeDrive.slabs,lakeDrive.tables,lakeDrive.bounds)
  avenue.name='创新大道 · 综合楼梯前减速带'
  scene.add(avenue)
  valleyPaving({group:scene,box(){}})
  const indoor=new T.Mesh(new T.PlaneGeometry(12,12),new T.MeshBasicMaterial())
  indoor.name='综合楼 · 室内地砖'
  scene.add(indoor)
  const sky={material:{uniforms:{night:{value:1},cover:{value:0}}}}
  const tint=weatherSurfaces(scene,sky,null,{},beam)
  tint('clear',true)
  for(const name of [avenue.name,'图书馆西门 · 丁字路口蓝色铺装','挑战路 · 双侧自行车道']){
    const {material}=scene.getObjectByName(name)
    const shader={...T.ShaderLib.basic,uniforms:{}}
    material.onBeforeCompile(shader)
    assert.equal(shader.uniforms.beamOrigin?.value,beam.origin,name)
    assert.equal(shader.uniforms.beamDirection?.value,beam.direction,name)
    assert.ok(material.color.r<1,name)
  }
  assert.equal(indoor.material.color.getHex(),0xffffff)
  assert.equal(indoor.material.onBeforeCompile,T.Material.prototype.onBeforeCompile)
})
