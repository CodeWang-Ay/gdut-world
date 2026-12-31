import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {parkingBays,inParkingBay,buildParkingBays} from '../src/parkingBays.js'
import {streetParking} from '../src/streetParking.js'
import {vehicleFits} from '../src/rides.js'
import {bikeSurface} from '../src/bikeSurface.js'
import {nearbyRoads,nearestLane,onCampusRoad,project} from '../src/campusPlan.js'

const allowed=(kind,x,z,r)=>kind==='bike'||inParkingBay(x,z)||onCampusRoad(x,z,r)
function setup(saved={}){
  const scene=new Group(),paving=bikeSurface()
  buildParkingBays(scene,paving)
  return streetParking(scene,{},allowed,paving.lift,{getItem:()=>JSON.stringify(saved)})
}

test('新增停车位与车道分离，汽车和单车均能直行离开车位',()=>{
  const fleet=setup(),seen=new Set()
  for(const {car,bike} of parkingBays)for(const bay of [car,bike]){
    const {x,z,sx,sz,width,length}=bay
    const v=fleet.nearest({x,z,ground:0,yaw:0})
    assert.ok(v&&v.x===x&&v.z===z,'missing vehicle at '+[x,z])
    assert.equal(v.id==='bike',bay.bike)
    assert.ok(v.halfLength*2<length&&v.halfWidth*2<width)
    assert.ok(v.y>0)
    for(const side of [-1,1])for(const end of [-1,1]){
      const u=x+side*width/2*sz+end*length/2*sx
      const w=z-side*width/2*sx+end*length/2*sz
      for(const s of nearbyRoads(u,w))assert.ok(project(u,w,s).d>s.width/2+1,v.key)
    }
    const kind=bay.bike?'bike':'car'
    const clear=(...args)=>allowed(kind,...args)&&!fleet.blocked(...args)
    // Probe as the driver, with only this vehicle's parked collider removed.
    fleet.take(v,v.id,()=>{
      const lane=nearestLane(x,z)
      for(let d=0;d<lane.d;d+=.2)assert.ok(vehicleFits(v.id,v,clear,d),v.key+' at '+d)
      return false
    })
    seen.add(v.key)
  }
  assert.equal(seen.size,112)
})

test('东八原有马路停车点存档仍能找回借走的车，新车位不会重复刷车',()=>{
  const start={x:1153.9,z:192.25,yaw:1.13,ground:0}
  const key='m4/1156.37/191.05/0.0'
  assert.equal(setup().nearest(start)?.key,key)
  const end={x:100,z:100,y:0,yaw:1,pitch:0,roll:0,ground:0}
  const restored=setup({[key]:end})
  assert.equal(restored.nearest(start),null)
  assert.equal(restored.nearest(end)?.key,key)
})
