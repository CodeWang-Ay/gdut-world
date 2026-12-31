import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {computerFloors as floors,computerAxis,coreFront} from '../src/computerPlan.js'
import {buildComputerLift} from '../src/computerLift.js'

const centre=computerAxis+3.42

test('工一电梯在进门右侧，层门和轿门只在所选楼层同时开启',()=>{
  const scene=new Group(),lift=buildComputerLift(scene)
  const p={x:coreFront-1.5,z:centre,ground:floors[0],yaw:-Math.PI/2,pitch:0}
  const ray=i=>{
    scene.updateMatrixWorld(true)
    return new Raycaster(new Vector3(coreFront-1,floors[i]+1.62,centre+.15),new Vector3(1,0,0),0,3)
      .intersectObject(scene)[0]?.object.name
  }
  function finish(){
    for(let j=0;j<120&&lift.moving;j++)lift.update(p,.05,()=>{})
    assert(!lift.moving&&lift.inside(p))
    assert.equal(lift.blocked(p.x,p.z,.235,lift.level),false)
    assert.equal(ray(lift.level),undefined)
  }
  assert.equal(lift.action({...p,z:computerAxis},()=>{}),false)
  assert.equal(lift.action({...p,ground:0},()=>{}),false)
  assert.match(ray(0),/2F 客梯门/)
  assert(lift.blocked(coreFront,centre,.235,0))
  lift.action(p,(label,enter)=>{assert.match(label,/进入电梯/);enter()})
  finish()
  assert(Math.sin(p.yaw)>.99)
  assert.equal(floors.length,7)
  for(const i of [...floors.keys()].reverse()){
    const before=lift.level
    lift.action(p,(_,select)=>select(),(from,ride,dir)=>{
      assert.equal(dir.firstFloor,2)
      assert.equal(dir.titles.length,floors.length)
      assert.equal(from,before)
      assert(!ride(from)&&!ride(-1)&&!ride(floors.length))
      assert(ride(i))
    })
    lift.update(p,.62,()=>{})
    assert.match(ray(before),/客梯门/)
    finish()
    assert.equal(p.ground,floors[i])
    assert.equal(lift.level,i)
    assert(lift.blocked(coreFront,centre,.235,before))
    assert(lift.blocked(coreFront+2,centre+1.9,.235,i))
  }
  for(;p.x>coreFront-1.15;p.x-=.1){
    lift.update(p,.05,()=>{})
    assert(!lift.blocked(p.x,p.z,.235,0))
  }
  lift.update(p,.7,()=>{})
  assert.match(ray(0),/2F 客梯门/)
  assert(lift.blocked(coreFront,centre,.235,0))
})

test('工一可以从高层重新呼梯，切换场景会取消移动',()=>{
  const lift=buildComputerLift(new Group())
  const p={x:coreFront-1.5,z:centre+.88,ground:floors[3],yaw:-Math.PI/2}
  lift.action(p,(_,enter)=>enter())
  lift.update(p,1.6,()=>{})
  assert.equal(lift.level,3)
  assert(lift.inside(p))
  lift.action(p,(_,select)=>select(),(_,ride)=>ride(0))
  assert(lift.moving)
  lift.reset({x:coreFront-5,z:computerAxis,ground:floors[0]})
  assert(!lift.moving)
  assert(lift.blocked(coreFront,centre,.235,0))
})
