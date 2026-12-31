import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {buildRowing,southBerths} from '../src/rowing.js'
import {berths,dockHeight,boardingPlace} from '../src/rowingDock.js'
import {fitsLake} from '../src/rowingWater.js'
import {buildRides} from '../src/rides.js'
import {onLookout} from '../src/southCourt.js'

function setup(index=1){
  const scene=new T.Scene(),rowing=buildRowing(scene,{value:0})
  const rides=buildRides(scene,undefined,rowing)
  const p={x:berths[index].x,z:berths[index].landZ,yaw:-.13,pitch:-.32,ground:dockHeight}
  const press=()=>{
    let label
    assert.ok(rowing.action(p,(title,callback)=>{label=title;callback()},()=>{}))
    return label
  }
  const row=(n,dx=0,dz=0,brake=false)=>{
    for(let j=0;j<n;j++){
      rides.step(p,dx,dz,1/30,false,brake)
      if(rowing.active)assert.ok(fitsLake(p.x,p.z,p.yaw))
    }
  }
  const wake=scene.getObjectByName('湖上划船 · 船迹与桨花')
  return {p,scene,rides,rowing,press,row,wake}
}

test('both landings launch outward and return all four boats to their own berths',()=>{
  const {p,rowing,rides,press,row}=setup()
  assert.equal(berths.length,4)
  for(const [i,{x,z,yaw,landZ}] of berths.entries()){
    p.x=x;p.z=landZ
    assert.equal(boardingPlace({...p,z:1079}),-1)
    assert.equal(boardingPlace({...p,ground:0}),-1)
    assert.equal(boardingPlace({...p,ground:undefined}),-1)
    assert.match(press(),new RegExp('0'+(i+1)+' 号'))
    assert.equal(rides.kind,'boat')
    assert.ok(!rides.mount('bike',p)&&!rides.mount('car',p))
    assert.equal(p.z,z)
    assert.equal(p.yaw,yaw)
    const dir=i===3?1:-1
    assert.ok((rides.view(p).z-p.z)*dir<-4)
    row(90,0,-1)
    assert.ok((p.z-z)*dir>5)
    for(const [j,boat] of rowing.fleet.children.entries()){
      if(j!==i)assert.equal(boat.position.z,southBerths[j].z)
    }
    assert.equal(press(),'返航下船')
    row(150)
    assert.ok(onLookout(p.x,p.z,.235))
    assert.equal(p.ground,dockHeight)
    assert.equal(boardingPlace(p),i)
    assert.equal(p.yaw,yaw)
    assert.equal(rowing.fleet.children[i].position.z,z)
    assert.equal(rides.kind,null)
  }
})

test('oars, wake, camera and speed respond to movement, coasting, braking and reverse',()=>{
  const {p,rowing,press,row,rides,wake}=setup()
  press()
  const boat=rowing.fleet.children[1],student=boat.getObjectByName('划船同学')
  assert.ok(student.visible)
  assert.ok(rides.view(p).z>p.z+4)
  rides.toggleView()
  assert.equal(rides.view(p).z,p.z)
  assert.ok(!student.visible)
  rides.toggleView();rides.view(p)
  assert.ok(student.visible)
  row(83,0,-1)
  const speed=rides.speed,at=p.z
  assert.ok(speed>2&&wake.visible)
  const particles=wake.children[0].geometry
  const kinds=new Set()
  for(let i=0;i<particles.instanceCount;i++)kinds.add(particles.attributes.motion.getW(i))
  assert.equal(kinds.size,4)
  row(12)
  assert.ok(p.z<at&&rides.speed<speed)
  row(125,0,0,true)
  assert.equal(rides.speed,0)
  assert.ok(!wake.visible)
  const stopped=p.z
  row(25,0,1)
  assert.ok(p.z>stopped)
  rides.reset()
  assert.ok(!rowing.active&&!student.visible&&!wake.visible)
  assert.equal(boat.position.z,berths[1].z)
})

test('a winding course can be retraced after cancelling automatic return',()=>{
  const {p,rowing,press,row}=setup(0)
  press()
  row(55,0,-1)
  row(11,-1,-1)
  row(23,0,-1)
  assert.ok(p.x<berths[0].x-1.5&&p.yaw>.36)
  const turnaround=p.z
  press();row(13)
  assert.ok(p.z>turnaround)
  assert.equal(press(),'取消返航')
  row(8,1,-1)
  press();row(8,1,0)
  assert.ok(!rowing.returning&&rowing.active)
  press();row(230)
  assert.ok(!rowing.active&&onLookout(p.x,p.z,.235))
})

test('automatic return skips repeated stationary spins out on the lake',()=>{
  const {p,rowing,press,row}=setup()
  press()
  row(52,0,-1)
  row(40,0,0,true)
  const z=p.z
  row(630,1)
  assert.equal(p.z,z)
  assert.ok(Math.abs(p.yaw)>8*Math.PI)
  press()
  row(240)
  assert.ok(!rowing.active&&onLookout(p.x,p.z,.235))
})
