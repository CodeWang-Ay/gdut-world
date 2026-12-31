import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {hallKit} from '../src/campusHallKit.js'
import {buildLibraryTerrace,terraceHeight,terraceBikeAccess} from '../src/libraryTerrace.js'
import {buildRides} from '../src/rides.js'

const scene=new Group(),k=hallKit(scene,'西北广场',0,0)
k.floor([[1002,679],[1068,679],[1068,714],[1002,714]],.039)
const trees=buildLibraryTerrace(k)
k.finish()
scene.updateMatrixWorld(true)

test('Rear approach paths share a landing and have a guarded divider',()=>{
  for(const z of [666,671,677,681,693,712,714]){
    let prev=0
    for(let i=0;i<=580;i++){
      const x=1004+i/10,h=terraceHeight(x,z)
      assert(!k.blocked(x,z,.235),'blocked at '+[x,z])
      assert(Math.abs(h-prev)<.07,'drop at '+[x,z])
      prev=h
    }
    assert.equal(prev,0)
  }
  for(let z=665;z<=713;z++){
    assert.equal(terraceHeight(1043,z),1.62)
    assert(!k.blocked(1043,z,.235))
  }
  for(const x of [1022,1031,1042])assert(k.blocked(x,679,.235))
  for(const {x,z} of trees)assert(k.blocked(x,z,.235))
})

test('Cycling surface, twelve treads and two landings match the walkable elevations',()=>{
  const ray=new Raycaster(new Vector3(0,5,0),new Vector3(0,-1,0))
  function check(x,z){
    ray.ray.origin.set(x,5,z)
    const top=ray.intersectObject(scene)[0].point.y
    assert(Math.abs(top-terraceHeight(x,z)-.055)<.005,'surface at '+[x,z])
    return top
  }
  for(let x=1022;x<=1042;x+=.25)check(x,671)
  for(const start of [1030,1035,1040]){
    let last=check(start+.25,693)
    for(let i=1;i<4;i++){
      const top=check(start+.25+i*.5,693)
      assert(Math.abs(top-last-.135)<.001)
      last=top
    }
    assert.equal(check(start+2.5,693),check(start+4.5,693))
  }
})

test('Bike follows the incline in both directions and stops before the stairs',()=>{
  const group=new Group(),rides=buildRides(group)
  const can=(x,z,r)=>terraceBikeAccess(x,z,r)&&!k.blocked(x,z,r)
  for(const direction of [1,-1]){
    const p={x:direction===1?1019:1044,z:671,yaw:-direction*Math.PI/2,ground:direction===1?0:1.62}
    assert(rides.mount('bike',p,can))
    let tilted=false
    for(let i=0;i<150&&direction*(p.x-1032)<11;i++){
      rides.step(p,0,-1,.05,false,false)
      assert.equal(p.ground,terraceHeight(p.x,p.z))
      if(Math.abs(p.x-1032)<1)tilted=direction*group.getObjectByName('广工 · 共享单车').rotation.x>.07
    }
    assert(tilted)
    assert.equal(p.ground,direction===1?1.62:0)
    rides.reset()
  }
  const p={x:1019,z:693,yaw:-Math.PI/2,ground:0}
  assert(rides.mount('bike',p,can))
  for(let i=0;i<50;i++)rides.step(p,0,-1,.1,true,false)
  assert(p.x>1027&&p.x<1030)
})
