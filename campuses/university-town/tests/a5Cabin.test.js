import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {makeCar} from '../src/a5Sportback.js'
import {buildRides} from '../src/rides.js'

function visible(cab,eye,name,x=0,y=0){
  const panel=cab.getObjectByName(name)
  const target=panel.localToWorld(new Vector3(x,y,-.006))
  const [hit]=new Raycaster(eye,target.sub(eye).normalize()).intersectObject(cab,true)
  assert(hit?.object===panel,`${name} obscured by ${hit?.object.name} at (${x},${y})`)
}

test('A5 instruments and MMI remain fixed behind the rotating wheel on the road',()=>{
  const group=new Group(),rides=buildRides(group),p={x:0,z:0,ground:0,yaw:0,pitch:0}
  assert(rides.mount('car',p,()=>true))
  rides.toggleView()
  const cab=group.getObjectByName('驾驶舱'),wheel=cab.getObjectByName('方向盘')
  const glass=cab.getObjectByName('A5 · 曲面双联屏与副驾屏面板')
  const original=glass.quaternion.clone()
  for(const steer of [0,.5,1,-.5,-1]){
    rides.step(p,steer,0,.75,false,false)
    const {x,y,z,pitch,yaw}=rides.view(p),eye=new Vector3(x,y,z)
    group.updateMatrixWorld(true)
    assert(cab.visible)
    assert(steer?wheel.rotation.z/steer<-.98:wheel.rotation.z===0)
    assert(glass.quaternion.equals(original))
    visible(cab,eye,'A5 · 数字仪表',0,-.003)
    visible(cab,eye,'A5 · 数字仪表',.024,-.016)
    visible(cab,eye,'A5 · MMI 中控屏',.018,-.011)
    visible(cab,eye,'A5 · 副驾娱乐屏',-.072,0)
    for(const name of ['车内后视镜','左后视镜','右后视镜'])visible(cab,eye,name)
    if(!steer){
      const camera=new PerspectiveCamera(63,16/9,.045,540)
      camera.position.copy(eye)
      camera.rotation.set(pitch,yaw,0,'YXZ')
      camera.updateMatrixWorld(true)
      const mirror=cab.getObjectByName('车内后视镜'),vertices=mirror.geometry.attributes.position
      for(let i=0;i<vertices.count;i++){
        const point=mirror.localToWorld(new Vector3().fromBufferAttribute(vertices,i)).project(camera)
        assert(Math.abs(point.x)<1&&Math.abs(point.y)<1,'rear view mirror clipped in widescreen')
      }
    }
  }
  rides.toggleView()
  assert(!cab.visible&&group.getObjectByName('车身').visible)
})

test('A5 studio frames the three displays and the selector follows park, drive and reverse',()=>{
  const model=makeCar(new Group(),true),cab=model.root.getObjectByName('驾驶舱')
  assert.equal(model.mirrors,null)
  model.cockpit(true)
  const eye=new Vector3(-.30,1.078,.30)
  const indicator=cab.getObjectByName('A5 · 挡位指示灯')
  const positions=[]
  for(const [speed,reversing] of [[0,false],[8,false],[2,true],[0,false]]){
    model.animate({speed,reversing,steer:0,distance:0},{x:1100,z:720,yaw:0})
    model.root.updateMatrixWorld(true)
    positions.push(indicator.position.z)
  }
  assert(positions[0]<positions[2]&&positions[2]<positions[1])
  assert.equal(positions[0],positions[3])
  visible(cab,eye,'A5 · 数字仪表',0,-.003)
  visible(cab,eye,'A5 · 数字仪表',.024,-.016)
  for(const x of [-.092,.098])visible(cab,eye,'A5 · MMI 中控屏',x,0)
  for(const x of [-.072,.039])visible(cab,eye,'A5 · 副驾娱乐屏',x,0)
  const deck=cab.getObjectByName('A5 · 中央控制台')
  const down=new Vector3(0,-1,0).transformDirection(deck.matrixWorld)
  for(const z of [.12,.188,.26]){
    const ray=new Raycaster(deck.localToWorld(new Vector3(.052,.04,z)),down)
    const [floor]=ray.intersectObject(deck,true)
    assert(floor&&deck.worldToLocal(floor.point).y<-.07,'open cup holder has been filled')
  }
})
