import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {outdoor} from '../src/campus.js'
import {junctions,routeTo} from '../src/campusPlan.js'
import {northeastGate as gate,northeastWidth} from '../src/eastGatePlan.js'
import {buildCampusGates} from '../src/eastGates.js'
import {bikeSurface} from '../src/bikeSurface.js'
import {alignNortheastVehicle,northeastDistance,northeastLane,northeastRoute} from '../src/northeastAccess.js'
import {buildRides} from '../src/rides.js'

function player(t,d,side){
  const [x,z]=gate.world(t,d)
  return {x,z,ground:0,yaw:gate.yaw+(side>0?0:Math.PI)}
}

test('东北门双向引导绕开安全岛，任一车道都可到达地图目的地',()=>{
  for(const side of [-1,1]){
    const lane=side*northeastLane
    const end=side>0?'northeastApron':'eastFork'
    for(const [t,d] of [[0,side*8],[lane,side*2],[-lane,side*2],[0,side*4.7]]){
      const p=player(t,d,side)
      for(const key of [end,gate.key]){
        const path=northeastRoute(p,routeTo(p.x,p.z,key,0,true))
        let {x,z}=p
        for(const [u,v] of path){
          const [a,b]=gate.local(u,v)
          if(Math.abs(b)<3.5)assert(Math.abs(a-(t||lane))<.001)
          for(let i=1;i<=80;i++)assert(outdoor(x+(u-x)*i/80,z+(v-z)*i/80,1.11,'car'))
          x=u;z=v
        }
        if(key===gate.key)assert(northeastDistance({x,z})<.001)
        else assert.deepEqual([x,z],junctions[end])
      }
    }
  }
})

test('东北门内外上车后靠右直行通过两条车道，横穿路口时保留原方向',()=>{
  for(const side of [-1,1])for(const kind of ['car','bike']){
    const p=player(0,side*11,side),scene=new Group(),paving=bikeSurface()
    const post=buildCampusGates(scene,[gate],paving),ride=buildRides(scene,paving.lift)
    alignNortheastVehicle(p)
    assert(ride.mount(kind,p,(x,z,r)=>outdoor(x,z,r,kind)&&!post.blocked(x,z,r)))
    for(let i=0;i<400&&gate.local(p.x,p.z)[1]*side> -8;i++){
      ride.step(p,0,-1,1/60,true,false)
      post.update(p,1/60,ride.speed)
    }
    const [t,d]=gate.local(p.x,p.z)
    assert(d*side<=-8&&Math.abs(t-side*northeastLane)<.01)
  }
  const p=player(0,9,1)
  p.yaw+=Math.PI/2
  const before={...p}
  alignNortheastVehicle(p)
  assert.deepEqual(p,before)
})

test('东北门两侧拓宽的车道直通广工一路，原门柱位置可通行',()=>{
  assert.equal(northeastWidth,12)
  assert.equal(gate.half,7)
  for(const side of [-1,1]){
    for(const [offset,r,kind] of [[4.7,1.08,'car'],[5.5,.4,'bike'],[5,.235,null]]){
      for(let d=-gate.depth;d<=7;d+=.25){
        assert(outdoor(...gate.world(side*offset,d),r,kind),[side*offset,d,kind].join(','))
      }
    }
    const p=player(side*4.7,side*7,side)
    alignNortheastVehicle(p)
    const [t,d]=gate.local(p.x,p.z)
    assert(Math.abs(t-side*northeastLane)<.001&&Math.abs(d-side*7)<.001)
    assert(!outdoor(...gate.world(side*7,0)))
  }
})

test('东北门从广工一路看左侧为玻璃岗亭和双棚，正上方敞开，斑马线横向畅通',()=>{
  const scene=new Group(),paving=bikeSurface()
  buildCampusGates(scene,[gate],paving)
  scene.updateMatrixWorld(true)
  function hit(t,d){
    const [x,z]=gate.world(t,d)
    return new Raycaster(new Vector3(x,8,z),new Vector3(0,-1,0),0,8).intersectObject(scene,true)[0]
  }
  assert(scene.getObjectByName('东区东北门 · 保安亭玻璃'))
  assert(hit(9.5,1.65).point.y>3.5)
  for(const t of [7.9,10.65]){
    // Sample a fabric panel, clear of the raised seams at the apex.
    assert.match(hit(t+.22,-1.81).object.name,/折叠遮阳棚/)
    assert(!outdoor(...gate.world(t,-3.07)))
  }
  assert.match(hit(-7.9,-6.2).object.name,/折叠遮阳棚/)
  assert(!outdoor(...gate.world(-8.27,-6.42)))
  assert(hit(0,0).point.y>.2)
  for(let t=-7.3;t<=7.3;t+=.1)assert(outdoor(...gate.world(t,-5.46)))
  for(const side of [-1,1])for(const offset of [northeastLane,4.7]){
    const t=side*offset
    assert((hit(t,0)?.point.y??0)<.02)
    assert.match(hit(t,-5.46).object.name,/红白斑马线/)
    assert(paving.lift(...gate.world(t,side*2.69),0,0)>.05)
    assert.equal(paving.lift(...gate.world(t,-side*2.69),0,0),0)
  }
})

test('东北门步行靠近时各自抬杆，离开后落杆，重置后两闸均关闭',()=>{
  const scene=new Group(),post=buildCampusGates(scene,[gate])
  for(const side of [-1,1])for(const offset of [northeastLane,4.7]){
    const lane=side*offset
    const blocked=s=>post.blocked(...gate.world(s*offset,s*1.42))
    const advance=(d,steps)=>{
      const p=player(lane,d,side)
      for(let i=0;i<steps;i++)post.update(p,1/60)
    }
    assert(blocked(side)&&blocked(-side))
    advance(side*7,60)
    assert(!blocked(side)&&blocked(-side))
    advance(0,120)
    assert(!blocked(side))
    advance(-side*10,130)
    assert(blocked(side))
    advance(0,60)
    post.reset()
    assert(blocked(side)&&blocked(-side))
  }
})
