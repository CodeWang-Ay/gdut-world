import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {cabinTour} from '../src/cabinTour.js'
import {makeE300} from '../src/e300.js'
import {makeCar} from '../src/a5Sportback.js'
import {makeM4} from '../src/m4.js'
import {makeSU7} from '../src/su7.js'
import {makeAE86} from '../src/ae86.js'
import {makeMX5} from '../src/mx5.js'
import {makeFSAE} from '../src/fsae.js'

const close=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} should be close to ${b}`)

function lookAt(camera,tour,x,y,z){
  const dir=new Vector3(x,y,z).sub(camera.position)
  const yaw=Math.atan2(-dir.x,-dir.z),pitch=Math.atan2(dir.y,Math.hypot(dir.x,dir.z))
  const k=1.2/(camera.fov*Math.PI/180)
  tour.look((yaw-camera.rotation.y)*k,(pitch-camera.rotation.x)*k)
}

for(const [id,make,driverX] of [
  ['su7',makeSU7,-.423],['ae86',makeAE86,.33],['mx5',makeMX5,-.342],['fsae',makeFSAE,0]
]){
  test(id+' showroom offers only real seats, with correct handedness, picking and free travel',()=>{
    const model=make(new Group(),true)
    const camera=new PerspectiveCamera(74,1.55,.025,100)
    const tour=cabinTour(camera,model,()=>{},id)
    const seats=['driver','passenger','rear'].slice(0,id==='fsae'?1:id==='mx5'?2:3)
    assert.deepEqual(tour.seats,seats)
    assert.equal(Math.sign(camera.position.x),Math.sign(driverX))
    const pick=(x,y,z)=>{
      lookAt(camera,tour,x,y,z)
      return tour.pick(0,0)
    }
    const count=model.root.getObjectsByProperty('isMesh',true).length
    for(const seat of seats){
      tour.select(seat)
      const start=camera.position.clone(),look=camera.rotation.clone()
      tour.spin(true)
      tour.tick(12)
      close(Math.cos(camera.rotation.y-look.y),-1)
      assert(camera.position.equals(start))
      tour.tick(12)
      assert(!tour.spinning&&camera.rotation.equals(look))
      if(seat==='rear'){
        for(const side of [1,-1]){
          assert.equal(pick(driverX*side,.85,.40),side>0?'driver':'passenger')
        }
      }else if(driverX){
        const sign=seat==='driver'?1:-1
        assert.equal(Math.sign(camera.position.x),Math.sign(driverX)*sign)
        assert.equal(pick(-driverX*sign,.81,id==='mx5'?.56:.37),sign>0?'passenger':'driver')
        if(seats.includes('rear'))assert.equal(pick(driverX*sign,.77,1.23),'rear')
      }else{
        assert.equal(pick(0,.2,-.04),'driver')
      }
    }
    tour.select('driver')
    tour.explore(true)
    for(const missing of ['driver','passenger','rear'].filter(s=>!seats.includes(s))){
      tour.select(missing)
      assert(tour.free&&tour.seat==='driver')
    }
    tour.move(9,9,-9)
    const pos=camera.position.clone()
    assert(pos.x<.6&&pos.y<1.23&&pos.z<1.1)
    if(id==='fsae')assert(pos.x<.16&&pos.z<.2)
    if(id==='mx5')assert(pos.z<.64)
    tour.look(.25,-.15)
    const dir=camera.rotation.clone()
    camera.aspect=.46
    tour.resize()
    assert(camera.rotation.equals(dir)&&camera.position.equals(pos))
    tour.select('driver')
    if(id==='mx5'){
      const driver=model.root.getObjectByName('MX-5 · 驾驶座')
      const passenger=model.root.getObjectByName('MX-5 · 副驾座')
      tour.select('passenger')
      for(const trim of ['ivory','tan']){
        model.setInterior(trim)
        assert(driver.visible&&!passenger.visible)
        assert.equal(pick(-.342,.407,.16),'driver')
      }
      model.cockpit(false)
      assert(driver.visible&&passenger.visible)
    }
    model.cockpit(false)
    cabinTour(camera,model,()=>{},id)
    assert.equal(model.root.getObjectsByProperty('isMesh',true).length,count)
  })
}

test('The bike has no interior tour',()=>{
  assert.equal(cabinTour(new PerspectiveCamera(),{},()=>{},'bike'),null)
})

function setup(){
  const camera=new PerspectiveCamera(74,1.55,.025,100)
  const model=makeE300(new Group(),true)
  let redraws=0
  const tour=cabinTour(camera,model,()=>redraws++)
  return {tour,camera,model,redraws:()=>redraws}
}

test('A seated tour looks all around one fixed point, completes one lap, and yields to manual input',()=>{
  const {tour,camera,redraws}=setup()
  const initial=camera.position.clone(),start=camera.rotation.clone()
  assert.equal(tour.seat,'driver')
  assert(!tour.free)
  tour.spin(true)
  tour.tick(12)
  close(Math.abs(camera.rotation.y-start.y),Math.PI)
  tour.tick(12)
  assert(!tour.spinning)
  assert(camera.rotation.equals(start))
  const count=redraws()
  tour.tick(.1)
  assert.equal(redraws(),count)
  tour.spin(true)
  tour.tick(.5)
  tour.look(1,10)
  assert(!tour.spinning)
  assert(camera.rotation.x>1.35&&camera.rotation.x<Math.PI/2)
  tour.look(1,-20)
  assert(camera.rotation.x< -1.35)
  tour.move(1,1,1)
  assert(initial.equals(camera.position))
  tour.reset()
  assert(camera.rotation.equals(start))
})

test('Seats, free camera boundaries and reset keep the correct headrests in the gallery',()=>{
  const {tour,camera,model}=setup()
  const driver=model.root.getObjectByName('前排靠背与头枕')
  const passenger=model.root.getObjectByName('副驾靠背与头枕')
  assert(!driver.visible&&passenger.visible)
  tour.select('passenger')
  assert(camera.position.x>0&&driver.visible&&!passenger.visible)
  tour.select('rear')
  assert(camera.position.z>1&&driver.visible&&passenger.visible)
  tour.explore(true)
  tour.move(-.37,0,.61)
  assert(camera.position.x<0&&!driver.visible&&passenger.visible)
  tour.move(.74,0,0)
  assert(driver.visible&&!passenger.visible)
  tour.move(9,9,9)
  assert(camera.position.x<.61&&camera.position.y<1.23&&camera.position.z>-.1)
  assert(driver.visible&&passenger.visible)
  tour.move(-9,-9,-9)
  assert(camera.position.x>-.61&&camera.position.y>.65&&camera.position.z<1.1)
  tour.select('driver')
  assert(!tour.free&&!driver.visible&&passenger.visible)
  model.cockpit(false)
  assert(driver.visible&&passenger.visible)
  assert(model.root.getObjectByName('车身').visible)
})

test('Expanding the tour preserves free movement, direction and magnification',()=>{
  const {tour,camera}=setup()
  tour.explore(true)
  tour.look(.42,-.17)
  tour.move(.11,.04,.09)
  tour.zoom(1.65)
  const eye=camera.position.clone(),look=camera.rotation.clone()
  camera.aspect=.48
  tour.resize()
  assert(camera.rotation.equals(look)&&camera.position.equals(eye))
  assert(camera.fov<90)
  tour.zoom(1000)
  close(camera.fov,21)
  tour.zoom(.00001)
  close(camera.fov,101)
  tour.reset()
  assert(tour.free)
  close(camera.fov,90)
})

test('Seat taps are resolved against visible cabin surfaces in local view coordinates',()=>{
  const {tour,camera}=setup()
  function at(x,y,z){
    camera.updateMatrixWorld(true)
    const p=new Vector3(x,y,z).project(camera)
    assert(Math.max(Math.abs(p.x),Math.abs(p.y))<1)
    return tour.pick(p.x,p.y)
  }
  assert.equal(at(.36,.51,-.06),'passenger')
  assert.equal(at(.02,.78,-.5),undefined)
  tour.select('rear')
  assert.equal(at(-.39,.89,.44),'driver')
  assert.equal(at(.39,.89,.44),'passenger')
  tour.select('driver')
  tour.spin(true)
  tour.tick(12)
  assert.equal(at(-.38,.85,1.218),'rear')
})

for(const [id,make] of [['a5',makeCar],['m4',makeM4]]){
  test(id+' showroom keeps its driver view and lets you look back and switch seats',()=>{
    const camera=new PerspectiveCamera(74,1.55,.025,100)
    const model=make(new Group(),true)
    const cab=model.root.getObjectByName('驾驶舱')
    const seat=key=>cab.children.find(obj=>obj.userData.seat===key)
    assert(!seat('rear'))
    const tour=cabinTour(camera,model,()=>{},id)
    const initial=camera.position.clone(),look=camera.rotation.clone()
    assert.deepEqual(initial.toArray(),id==='a5'?[-.30,1.078,.30]:[-.338,1.09,.206])
    assert(!seat('driver').visible&&seat('passenger').visible)
    const count=cab.children.length
    function pick(x,y,z){
      camera.updateMatrixWorld(true)
      const p=new Vector3(x,y,z).project(camera)
      assert(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<1)
      return tour.pick(p.x,p.y)
    }
    tour.spin(true)
    tour.tick(12)
    assert(camera.rotation.x>look.x)
    assert.equal(pick(-.36,.80,1.25),'rear')
    tour.tick(12)
    assert(!tour.spinning&&camera.rotation.equals(look))
    const scale=1.2/(camera.fov*Math.PI/180)
    tour.look((-Math.PI/2-look.y)*scale,(-.64-look.x)*scale)
    assert.equal(pick(.38,.5,.07),'passenger')
    tour.spin(true)
    tour.tick(12)
    close(camera.rotation.x,-.64)
    tour.reset()
    // The headliner and footwell should enclose both rows, even after
    // the exterior body is hidden for the tour.
    function enclosed(){
      const surfaces=[]
      cab.traverseVisible(obj=>{if(obj.isMesh)surfaces.push(obj)})
      for(const dir of [-1,1]){
        const ray=new Raycaster(camera.position,new Vector3(0,dir,0),.025,1.15)
        assert(ray.intersectObjects(surfaces,false).length,dir>0?'open roof':'open floor')
      }
    }
    enclosed()
    tour.select('rear')
    assert(seat('driver').visible&&seat('passenger').visible)
    assert.equal(pick(-.38,.89,.41),'driver')
    assert.equal(pick(.38,.89,.41),'passenger')
    enclosed()
    tour.select('passenger')
    assert(camera.position.x>0&&seat('driver').visible&&!seat('passenger').visible)
    tour.explore(true)
    tour.move(1,1,-1)
    assert(camera.position.x<.61&&camera.position.y<1.23&&camera.position.z<1.1)
    assert(seat('passenger').visible)
    tour.look(.3,.35)
    tour.zoom(1.4)
    const pos=camera.position.clone(),dir=camera.rotation.clone()
    camera.aspect=.46
    tour.resize()
    assert(camera.position.equals(pos)&&camera.rotation.equals(dir))
    model.cockpit(false)
    assert(!cab.visible&&model.root.getObjectByName('车身').visible)
    camera.aspect=1.55
    cabinTour(camera,model,()=>{},id)
    assert(camera.position.equals(initial)&&cab.children.length===count)
    const road=make(new Group())
    road.cockpit(true)
    assert(!road.root.getObjectByName('驾驶舱').children.some(o=>o.userData.seat))
  })
}
