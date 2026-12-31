import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {buildCultureCenter} from '../src/cultureCenter.js'
import {buildCultureGarden} from '../src/cultureGarden.js'
import {buildEastCrossing} from '../src/eastCrossing.js'
import {skyDome} from '../src/campusSky.js'
import {buildWeather} from '../src/campusWeather.js'

test('文化活动中心 and 广工天桥 switch local lighting with the campus clock',()=>{
  const scene=new T.Scene()
  scene.background=new T.Color()
  scene.fog=new T.FogExp2()
  scene.add(new T.HemisphereLight(),new T.DirectionalLight())
  buildCultureCenter(scene);buildCultureGarden(scene);buildEastCrossing(scene)
  const weather=buildWeather(scene,skyDome(scene))
  for(const night of [false,true,false]){
    weather.set('clear',night)
    for(const name of ['文化活动中心 · 门厅夜灯','文化活动中心 · 广场夜灯','广工天桥 · 桥面与桥下夜灯']){
      const group=scene.getObjectByName(name)
      assert.equal(group.visible,night)
      assert(group.children.length>=2)
    }
  }
})
