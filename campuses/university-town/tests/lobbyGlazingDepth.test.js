import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {academicDeck,spineDoorHalf,westLobbyHalf} from '../src/academicPlan.js'
import {informationPortal,spinePortals} from '../src/academicSpine.js'
import {thirdPortal,westPortals} from '../src/hallGalleries.js'

const scene=new Group()
buildEngineeringQuad(scene)
scene.updateMatrixWorld(true)

function layers(x,z,dir,h){
  const start=new Vector3(x-dir*1.5,academicDeck+h,z)
  return new Raycaster(start,new Vector3(dir,0,0),0,1.75).intersectObject(scene)
}

function checkReturn({x,z},dir,offset,h,name){
  const [pane,wall]=layers(x,z-dir*offset,dir,h)
  const sample=name+' '+[x,academicDeck+h,z-dir*offset]
  assert.equal(pane?.object.name,name,sample)
  assert(Math.abs(pane.point.x-x)<.001,sample)
  assert(pane.object.material.transparent&&wall?.object.material.depthWrite,sample)
  // Require real backing in the first 16 cm, clearly behind the glass.
  const gap=wall.distance-pane.distance
  assert(gap>.025&&gap<.16,sample+' 间距 '+gap)
}

test('工一、工二、工四西厅的侧墙和吊顶饰条退到幕墙后方',()=>{
  for(const portal of westPortals){
    // Includes the computer school ceiling trim at (1333.5, 8.91, 992.54).
    for(const h of [1.62,4.31])checkReturn(portal,1,westLobbyHalf,h,portal.hall.short+' · 西厅玻璃幕墙')
  }
})

test('中央天桥两侧门厅的侧墙与踢脚线均不与玻璃共面',()=>{
  const info={...informationPortal,dir:-1,hall:{short:'工一'}}
  for(const p of [...spinePortals,info]){
    const name=p.hall.short+' · '+(p.dir>0?'西厅':'东厅')+'玻璃幕墙'
    // The environmental school sign at 工三 covers the glass from 1.61 m.
    for(const h of [1.55,4.31])checkReturn(p,p.dir,spineDoorHalf,h,name)
    // Sample the sliver of skirting visible beside the window mullion.
    checkReturn(p,p.dir,spineDoorHalf-.125,.145,name)
  }
})

test('工三西厅的侧墙避开高窗和荣誉墙两端',()=>{
  const {x,z,hall}=thirdPortal,v=z+4.395
  const [glass,wall]=layers(x,v,1,4.31)
  assert.equal(glass.object.name,'工三 · 平移玻璃门与高窗')
  assert(wall.distance-glass.distance>.01)
  for(const [edge,dir] of [[x,1],[hall.end,-1]]){
    const hits=layers(edge,v,dir,1.62).filter(h=>h.object.material.depthWrite)
    const panel=hits.find(h=>h.object.parent.name==='工三 · 材料与能源学院荣誉墙')
    assert(Math.abs(panel?.point.x-edge)<.001)
    assert(hits.length>=2&&hits[1].distance-hits[0].distance>.02)
  }
})
