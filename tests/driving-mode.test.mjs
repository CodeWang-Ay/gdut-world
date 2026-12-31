import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {createVehicles} from '../packages/vehicles/atlas.mjs'
import {findRoute} from '../packages/player/directions.mjs'

// Find actual open ground next to each campus road instead of mocking the terrain.
function verge(nav,rides,driving){
  for(const {x,z,dx,dz,L,width} of nav.segments){
    if(width<2.25||L<36)continue
    for(const side of [-1,1]){
      const offset=side*(width+2)/Math.sqrt(L)
      const a=x+dx/2+dz*offset,b=z+dz/2-dx*offset
      const ground=nav.driveLevel(a,b,undefined,1,true)
      if(ground===null||nav.driveLevel(a,b,ground,1)!==null)continue
      const q={x:a,z:b,yaw:Math.atan2(dx,dz),ground}
      if(rides.fitsCar(q,driving.canDrive)&&rides.fitsCar(q,driving.canDrive,2))return q
    }
  }
}
for(const id of ['longdong','shahe','dongfeng-road','panyu','jieyang'])test(id+' 越野、竞速限制、脱困和导航',async()=>{
  const root='../campuses/'+id+'/src/'
  const {campus}=await import(root+'campus.mjs')
  const {makeNavigation,stops}=await import(root+'navigation.mjs')
  const camp=campus(),nav=makeNavigation(camp)
  const make=id==='longdong'?(await import(root+'vehicles.mjs')).createVehicles:createVehicles
  const fleet=make({scene:new Group(),nav,camp}),{rides,driving}=fleet
  const p=nav.spawn(stops.gate)
  assert.ok(fleet.mount('car',p))
  assert.equal(driving.toggle(p),'offroad')
  const target=verge(nav,rides,driving)
  assert.ok(target,'可驶离校道')
  rides.repositionCar(p,target)
  fleet.step(p,0,-1,.05,false,false)
  assert.ok(Math.hypot(p.x-target.x,p.z-target.z)>0)
  assert.equal(driving.canDrive(9999,9999,1,0),false)
  driving.setRacing(true)
  assert.equal(driving.offroad,false)
  assert.equal(driving.toggle(p),false)
  assert.equal(driving.recover(p),false)
  assert.equal(driving.canDrive(p.x,p.z,1,p.ground),false)
  driving.setRacing(false)
  assert.equal(driving.toggle(p),'returned')
  assert.equal(rides.speed,0)
  assert.ok(rides.fitsCar(p,driving.canDrive))
  assert.ok(driving.recover(p))
  assert.equal(rides.kind,'car')
  fleet.reset()
  const start=nav.spawn(stops.gate),goal=stops.library??stops.lab
  const search=findRoute(nav,start,goal,null)
  let next
  do next=search.next();while(!next.done)
  assert.ok(next.value,'从校门到主要建筑的步行导航')
  for(const [x,z] of next.value.path)assert.notEqual(nav.level(x,z),null)
})
