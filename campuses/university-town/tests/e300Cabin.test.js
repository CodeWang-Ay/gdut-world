import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {e300Cabin} from '../src/e300Cabin.js'
import {e300View} from '../src/vehicleStudio.js'
import {makeE300} from '../src/e300.js'

function garageCamera(width,height){
  const camera=new PerspectiveCamera(29,width/height,.025,100)
  e300View(camera)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld(true)
  return camera
}

test('E 300 keeps the digital speed clear at both steering limits and the three displays fixed',()=>{
  for(const studio of [true,false]){
    const root=new Group(),model=e300Cabin(root,studio)
    const seats=root.getObjectByName('前排靠背与头枕')
    const wheel=root.getObjectByName('方向盘')
    const eye=studio?garageCamera(1494,672).position:new Vector3(-.375,1.215,.24)
    const cluster=root.getObjectByName('12.3 英寸数字仪表')
    const map=root.getObjectByName('MBUX · 导航与空调')
    const passenger=root.getObjectByName('MBUX · 副驾驶屏')
    root.updateMatrixWorld(true)
    const screens=[cluster,map,passenger]
    const initial=screens.map(mesh=>mesh.matrixWorld.clone())
    const meshes=[]
    function visible(mesh,x=0,y=0){
      const direction=mesh.localToWorld(new Vector3(x,y,0)).sub(eye).normalize()
      const [hit]=new Raycaster(eye,direction).intersectObjects(meshes,false)
      assert(hit?.object===mesh,mesh.name+' blocked by '+hit?.object.name)
    }
    assert(seats.visible)
    model.cockpit(true)
    assert(!seats.visible)
    root.traverseVisible(node=>{if(node.isMesh)meshes.push(node)})
    for(const steer of studio?[0]:[0,.35,.696,-.35,-.696]){
      model.animate({steer,speed:11.5,thrust:.8},{x:1000,z:720,yaw:.5})
      root.updateMatrixWorld(true)
      assert(steer?wheel.rotation.z*steer>0:wheel.rotation.z===0)
      for(const [i,screen] of screens.entries())assert(screen.matrixWorld.equals(initial[i]))
      visible(cluster,0,.053)
      visible(cluster,0,.046)
      visible(cluster,0,.024)
      visible(map)
      visible(passenger)
    }
    model.cockpit(false)
    assert(seats.visible)
  }
})

test('E 300 studio frames the rim, horn emblem and three displays at the reference aspect',()=>{
  const {root,cockpit}=makeE300(new Group(),true)
  const shell=root.getObjectByName('车身'),header=root.getObjectByName('E 300 · 前风挡内饰与后视镜')
  assert(shell.visible&&!header.visible)
  cockpit(true)
  assert(!shell.visible&&header.visible)
  root.updateMatrixWorld(true)
  const wheel=root.getObjectByName('方向盘')
  const camera=garageCamera(1494,672)
  const position=(node,...offset)=>node.localToWorld(new Vector3(...offset))
  function near(actual,expected){
    assert(Math.abs(actual-expected)<12,actual+' should be close to '+expected)
  }
  const centre=position(wheel,0,-.033,.043).project(camera)
  near((1+centre.x)*747,691)
  near((1-centre.y)*336,290)
  for(const [s,x,y] of [[-1,510,435],[1,851,91]]){
    near((1+position(wheel,s*.197,0,0).project(camera).x)*747,x)
    near((1-position(wheel,0,s*.197,0).project(camera).y)*336,y)
  }
  for(const [name,x,y] of [['12.3 英寸数字仪表',680,200],['MBUX · 导航与空调',912,254],['MBUX · 副驾驶屏',1076,241]]){
    const p=position(root.getObjectByName(name)).project(camera)
    near((1+p.x)*747,x)
    near((1-p.y)*336,y)
  }
  for(const [w,h] of [[965,700],[390,844],[320,800]]){
    const phone=garageCamera(w,h)
    const right=root.getObjectByName('MBUX · 副驾驶屏')
    assert(position(wheel,-.197,0,0).project(phone).x> -1,'rim cropped at '+w)
    assert(position(right,right.geometry.parameters.width/2,0,0).project(phone).x<1,'apps cropped at '+w)
  }
  cockpit(false)
  assert(shell.visible&&!header.visible)
})
