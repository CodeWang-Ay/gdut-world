import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {bridgeExit,bridgeLocation,engineeringHeight} from '../src/engineeringBridge.js'
import {arcadeTrees,teachingPalms} from '../src/teachingArcade.js'
import {districtOrbit} from '../src/campusUI.js'
import {districtLink} from '../src/districtLinks.js'
import {teachingSiteAt} from '../src/teachingDirectory.js'
import {thirdPersonCamera} from '../src/playerCamera.js'

const scene=new Group(),quad=buildEngineeringQuad(scene)
scene.updateMatrixWorld(true)
const roof=(x,z)=>new Raycaster(new Vector3(x,25,z),new Vector3(0,-1,0),0,25)
  .intersectObject(scene)[0]?.point.y??0

test('1 号大教室居中，平屋面南端两座楼梯间高出屋面',()=>{
  const main=roof(1292,572)
  assert(main>8)
  assert(roof(1292,549)<main&&roof(1292,550.6)>=main-.2)
  assert(roof(1292,592)>=main-.2&&roof(1292,595)<main)
  for(const side of [-1,1]){
    const height=(offset,z)=>roof(1292+side*offset,z)
    assert(height(13.5,572)>=main-.2&&height(14.8,572)<main)
    // Sample just inside and outside the 5.6 × 9.6 m stair enclosures.
    for(const [x,z] of [[8.9,591],[13.5,591],[11.2,586.9],[11.2,595.5]])
      assert(height(x,z)>=main+1,'楼梯间顶 '+[side,x,z])
    for(const [x,z] of [[7.8,591],[14.8,591],[11.2,585.8],[11.2,596.6]])
      assert(height(x,z)<main+1,'楼梯间外 '+[side,x,z])
  }
})

test('三楼横廊通向两座楼梯间之间的门廊，地面十字通道保持畅通',()=>{
  for(let z=602;z>=594;z-=.25)assert.equal(engineeringHeight(1292,z,8),8)
  for(const [x,z] of [[1281,594],[1303,594],[1292,590]])assert.equal(engineeringHeight(x,z,8),null)
  for(const x of [1287,1292,1297]){
    const ray=new Raycaster(new Vector3(x,8.94,602),new Vector3(0,0,-1),0,8)
    assert.equal(ray.intersectObject(scene).length,0,'栏杆挡住入口 '+x)
  }
  for(const [x,z,dx,dz,length] of [[1292,546,0,1,56],[1274,568,1,0,36]]){
    const ray=new Raycaster(new Vector3(x,1.6,z),new Vector3(dx,0,dz),0,length)
    assert.equal(ray.intersectObject(scene).length,0)
    for(let i=0;i<=length;i+=.25)assert(!quad.blocked(x+dx*i,z+dz*i,.78))
  }
})

test('大教室近景与教学区楼栋标签指向同一庭院，南门可沿连廊离开',()=>{
  const view=districtOrbit('lectureHall'),{spot}=districtLink(view)
  const site=teachingSiteAt(view.x,view.z)
  assert.equal(site.row,'lecture')
  assert.equal(site.x,view.x)
  assert.equal(spot.x,site.x)
  assert.equal(spot.ground,8)
  assert.equal(bridgeLocation(spot.x,spot.z,spot.ground),spot.label)
  assert.equal(engineeringHeight(spot.x,spot.z,spot.ground),8)
  const camera=thirdPersonCamera(spot,{distance:2.05,height:1.45})
  assert.equal(engineeringHeight(camera.x,camera.z,spot.ground),8)
  assert.equal(bridgeExit(spot).at(-1)[2],0)
})

test('大教室东西两侧和北庭均有树荫，树干避开楼体和架空通道',()=>{
  const trees=[...arcadeTrees,...teachingPalms].filter(([x,z])=>x>1260.8&&x<1323&&z>508&&z<596)
  assert(trees.some(([,z])=>z<550))
  for(const side of [-1,1])assert(trees.some(([x,z])=>z>=550&&(x-1292)*side>14))
  for(const [x,z] of trees){
    assert(z<550||Math.abs(x-1292)>14,'树干穿楼 '+[x,z])
    assert(Math.abs(x-1292)>1.2&&Math.abs(z-568)>1.2,'树干挡路 '+[x,z])
  }
})
