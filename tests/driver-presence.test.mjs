import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {buildRides} from '../campuses/university-town/src/rides.js'
import {cars} from '../campuses/university-town/src/raceRules.js'
import {createVehicles} from '../packages/vehicles/atlas.mjs'
import {campus} from '../campuses/longdong/src/campus.mjs'
import {makeNavigation,stops} from '../campuses/longdong/src/navigation.mjs'

function occupants(group){
  const visible=[]
  group.traverseVisible(o=>{if(o.userData.driver)visible.push(o)})
  return visible
}
function visibleStudent(group,id){
  const name=id==='fsae'?'FSAE · 驾驶员':'广工学生'
  let student
  group.traverseVisible(o=>{if(o.name===name)student=o})
  return student
}
for(const id of cars){
  test(id+' has a seated driver when occupied, park and re-entry restore visibility',()=>{
    const group=new Group(),rides=buildRides(group,undefined,null,undefined,{unlocked:true})
    const p={x:0,z:0,yaw:0,pitch:0,ground:0}
    assert.ok(rides.selectCar(id))
    for(let pass=0;pass<2;pass++){
      assert.ok(rides.mount('car',p))
      rides.step(p,.2,-1,.05,false,false)
      rides.view(p)
      const person=visibleStudent(group,id)
      assert.ok(person,'driver must be visible in third person')
      if(id!=='fsae'){
        const head=person.getObjectByName('驾驶员 · 头部')
        const root=group.children.find(o=>o.visible&&o.userData.isPlayerVehicle)
        const seat=root.worldToLocal(head.getWorldPosition(new Vector3()))
        assert.ok(seat.y>=1&&seat.y<1.32&&Math.abs(seat.z)<.48,JSON.stringify(seat))
        assert.equal(Math.sign(seat.x),id==='ae86'?1:-1)
      }
      assert.ok(rides.toggleView())
      rides.view(p)
      assert.equal(visibleStudent(group,id),undefined,'camera must not be inside a head')
      rides.toggleView()
      rides.view(p)
      assert.ok(visibleStudent(group,id))
      const pose={...p,...rides.parkedPose}
      assert.ok(rides.dismount(p,()=>true))
      rides.previewCar(pose)
      assert.deepEqual(occupants(group),[],'there should be no driving hands or student when parked')
      Object.assign(p,{x:pose.x,z:pose.z,yaw:pose.yaw,ground:pose.ground})
    }
  })
}

test('a temporary activity restores an occupied vehicle, then a parked vehicle',()=>{
  const scene=new Group(),nav=makeNavigation(campus()),p=nav.spawn(stops.gate)
  const vehicles=createVehicles({scene,nav,gatePose:()=>null})
  const {rides}=vehicles
  vehicles.selectCar('su7',p)
  assert.ok(vehicles.mount('car',p))
  rides.selectSpeedGear(3)
  rides.toggleView()
  const saved=vehicles.suspend()
  assert.ok(vehicles.mount('bike',{...p}))
  vehicles.reset()
  assert.ok(vehicles.resume(p,saved))
  assert.equal(rides.car,'su7')
  assert.equal(rides.speedGear,3)
  assert.equal(rides.cockpit,true)
  rides.toggleView()
  assert.ok(visibleStudent(scene,'su7'))
  assert.ok(vehicles.dismount(p))
  const park=vehicles.suspend()
  vehicles.resume(p,park)
  assert.deepEqual(occupants(scene),[])
  assert.equal(vehicles.nearby(p),'car')
  assert.ok(vehicles.mount('car',p))
  assert.ok(visibleStudent(scene,'su7'))
})
