import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Raycaster,Vector3} from 'three'
import {buildCanteen} from '../src/canteen.js'
import {buildStreet} from '../src/eastStreet.js'
import {CANTEEN_Z,ROAD_Z,createEastPaths} from '../src/eastPaths.js'
import {dormX,frontageZ} from '../src/campusDorm.js'
import {buildCampusLife} from '../src/campusLife.js'
import {bikeSurface,wheelRadius} from '../src/bikeSurface.js'
import {buildRides} from '../src/rides.js'
import {inside,arcade,belts,stairLane,beltDirection,boarding,first,second,stair,rise,canteenExit,furniture,heightAt} from '../src/canteenPlan.js'
import {movePlayer} from '../src/movement.js'

const canteen={heightAt,colliders:furniture}
const east=createEastPaths({canteen,street:{colliders:[]}})
const height=(x,z,y)=>east(x,CANTEEN_Z+z,y)
const exit=canteenExit(furniture)

function walker(x,z,ground){
  const p={x,z,ground,yaw:0}
  const move=(u,v,step=Infinity)=>{
    const dx=u-p.x,dz=v-p.z,d=Math.hypot(dx,dz)
    if(!d)return
    movePlayer(p,dx/d,dz/d,Math.min(d,step),(x,z)=>{
      const y=height(x,z,p.ground)
      if(y===null)return false
      p.ground=y
      return true
    })
    if(step===Infinity)assert(Math.hypot(u-p.x,v-p.z)<1e-5,'blocked on the way to '+[u,v])
  }
  return {p,move}
}

test('walk up both flights from the front door, order at each counter and return on foot',()=>{
  const {p,move}=walker(0,7.5,0)
  move(0,-2.25)
  assert.equal(p.ground,first)
  move(stair.x,-2.25)
  move(stair.x,stair.start-stair.run-.5)
  assert(Math.abs(p.ground-first-rise)<1e-6)
  move(stair.x,-15.45)
  assert.equal(p.ground,second)
  for(const x of [-7.2,0,7.2]){
    move(x,-15.8)
    assert.equal(p.ground,second)
  }
  for(const [x,z] of exit(p.x,p.z,p.ground))move(x,z)
  assert.equal(p.ground,0)
  assert.equal(p.z,7.5)
})

test('indoor railings and upstairs glazing cannot be crossed and tables occupy both levels',()=>{
  for(const y of [first,second]){
    assert.equal(height(stair.x+stair.width/2,-9,y),null)
    assert.equal(height(3.8,-5.1,y),null)
    assert.equal(height(0,-16.98,y),null)
    assert.equal(height(0,-14.45,y),y)
    assert.equal(height(0,-2,y),y)
  }
  assert.equal(height(stair.x,stair.start,second),null)
  assert.equal(height(stair.x,stair.end,first),null)
  assert.equal(height(0,-.1,second),null)
  assert.equal(height(0,0,first),first)
  assert.equal(exit(0,7.5,0),null)
})

test('recomputing the route between tables and at landings never reverses direction',()=>{
  for(const [x,z,y] of [[0,-14.45,second],[-4.8,-1,second],[19.6,-11.7,second],
    [-20,-11.6,first],[stair.x,-9,first+rise],[0,-1,first]]){
    const {p,move}=walker(x,z,y)
    let path
    for(let i=0;p.z<0&&i<500;i++){
      if(i%3===0)path=exit(p.x,p.z,p.ground)
      const next=path.find(([u,v])=>Math.hypot(u-p.x,v-p.z)>.37)
      assert(next)
      move(next[0],next[1],.12)
    }
    assert(p.z>=0,'exit not found from '+[x,z,y])
    assert.equal(p.ground,first)
  }
})

test('from East 8 the west entrance climbs north into the canteen, with the belts west of the stairs',()=>{
  assert(belts[0]<belts[1]&&belts[1]<stairLane)
  assert(arcade.foot>0&&arcade.top<0)
  for(const lane of [...belts,stairLane]){
    const {p,move}=walker(lane,10.2,0)
    move(lane,arcade.landing)
    assert(Math.abs(p.ground-boarding)<1e-6)
    move(lane,0)
    assert(p.ground>boarding&&p.ground<second)
    assert.equal(beltDirection(p.x,p.z),lane===belts[0]?-1:lane===belts[1]?1:0)
    for(const x of [arcade.west,arcade.divider,arcade.split,arcade.east])assert.equal(height(x,0,p.ground),null)
    move(lane,arcade.exit)
    assert.equal(p.ground,second)
    if(lane===belts[0]){
      move(lane,-15)
      assert.equal(p.ground,second)
    }
    assert(Math.abs(p.x-lane)<1e-6)
    move(lane,10.2)
    assert.equal(p.ground,0)
  }
  assert.equal(height(stairLane,arcade.top-.1,first),null)
})

test('navigation exits the west landing on the fixed stairs, clear of the up escalator',()=>{
  for(const [x,z,y] of [[belts[0],arcade.exit,second],[belts[0],0,heightAt(belts[0],0)],[stairLane,2,heightAt(stairLane,2)]]){
    const {p,move}=walker(x,z,y)
    for(const [u,v] of exit(p.x,p.z,p.ground))move(u,v)
    assert.equal(p.ground,0)
    assert(Math.abs(p.x-stairLane)<1e-8)
  }
})

test('north-east kitchen steps back without clipping the dining room',()=>{
  for(const [x,z] of [[10,-33],[15,-27],[20,-22.5],[25,-19.2]]){
    assert(inside(x,z))
    assert(!inside(x,z-.2))
    assert.equal(heightAt(x,z-.2),0)
    assert.equal(heightAt(x,-15,second),second)
  }
})

test('the upstairs glass entrance leaves all three approaches clear and does not block 1F',()=>{
  for(const x of [...belts,stairLane]){
    const {move,p}=walker(x,arcade.exit,second)
    move(x,-8.12)
    assert.equal(p.ground,second)
  }
  for(const [x,z] of [[-23.51,-6.52],[-18.5,-6.9],[-17.22,-7.32]]){
    assert.equal(height(x,z,second),null)
    assert.equal(height(x,z,first),first)
  }
})

function buildScene(withStreet=false){
  // Exercise the real scene, omitting only the canvas rasterization in Node.
  const gradient=()=>({addColorStop(){}})
  const context=new Proxy({getImageData:()=>({data:[]}),createLinearGradient:gradient,
    createRadialGradient:gradient},{get:(o,k)=>o[k]??(()=>{})})
  const previous=globalThis.document,path=globalThis.Path2D
  globalThis.Path2D=class {}
  globalThis.document={createElement:()=>({getContext:()=>context})}
  try{
    const block=new Group(),outside=new Group()
    const hall=buildCanteen(block)
    const street=withStreet?buildStreet(outside,true):{colliders:[]}
    return {hall,street,block,outside,walk:createEastPaths({canteen:hall,street})}
  }
  finally{
    if(previous)globalThis.document=previous
    else delete globalThis.document
    if(path)globalThis.Path2D=path
    else delete globalThis.Path2D
  }
}

test('一饭与东八的路缘有完整高差，停放单车的前后轮都贴在各自的铺装上',()=>{
  const {outside,block}=buildScene(true)
  block.position.z=CANTEEN_Z
  block.updateMatrixWorld(true)
  outside.updateMatrixWorld(true)
  const surfaces=outside.children.filter(o=>o.isMesh&&!o.name)
  surfaces.push(block.getObjectByName('一饭 · 单车停放区'))
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  function top(x,z){
    ray.ray.origin.set(x,.3,z)
    return ray.intersectObjects(surfaces,false)[0]?.point.y
  }
  for(const side of [-1,1]){
    const road=top(0,ROAD_Z),kerb=top(0,ROAD_Z+side*4.6),walk=top(0,ROAD_Z+side*5)
    assert.ok(Math.abs(kerb-road-.10)<.001)
    assert.ok(walk>road+.07&&walk<=kerb)
  }
  const matrix=new Matrix4(),v=new Vector3()
  let contacts=0
  for(const colour of ['黄','蓝']){
    const mesh=outside.getObjectByName('共享单车 · '+colour)
    const pos=mesh.geometry.attributes.position
    for(const axle of [-.54,.54]){
      // Use the actual tilted tyre, excluding the rear kickstand.
      const bottom=new Vector3(0,Infinity,0)
      for(let j=0;j<pos.count;j++){
        v.fromBufferAttribute(pos,j)
        if(Math.abs(v.x-axle)<.1&&Math.abs(v.z)<.04&&v.y<bottom.y)bottom.copy(v)
      }
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,matrix)
        const {x,y,z}=v.copy(bottom).applyMatrix4(matrix)
        assert.ok(Math.abs(y-top(x,z))<.001,'tyre at '+[x,y,z])
        contacts++
      }
    }
  }
  assert.equal(contacts,56)
})

test('骑车从一饭与东八之间的车道驶上两侧路缘，前后轮依次抬起',()=>{
  const {street}=buildScene(true)
  const paving=bikeSurface()
  for(const {x,z,w,d,y} of street.paving)paving.add(dormX+x,frontageZ+z,w,d,y)
  for(const side of [-1,1]){
    const scene=new Group(),rides=buildRides(scene,paving.lift)
    const center=frontageZ+ROAD_Z
    const p={area:'campus',x:dormX,z:center+side*3,yaw:side<0?0:Math.PI,pitch:0,ground:0}
    assert.ok(rides.mount('bike',p))
    const wheels=[]
    scene.traverse(o=>{if(o.name==='单车轮组')wheels.push(o)})
    assert.equal(wheels.length,2)
    const bottom=o=>o.getWorldPosition(new Vector3()).y-wheelRadius
    const near=(value,target)=>Math.abs(value-target)<.001
    assert.ok(wheels.every(o=>near(bottom(o),.016)))
    let split=false
    for(let i=0;i<360&&Math.abs(p.z-center)<5.55;i++){
      rides.step(p,0,-1,1/200,false,false)
      const [front,back]=wheels.map(bottom)
      if(near(front,.116)&&near(back,.016))split=true
    }
    assert.ok(split&&wheels.every(o=>near(bottom(o),.095)))
    assert.equal(p.ground,0)
    assert.ok(rides.dismount(p))
    assert.equal(p.ground,0)
    const life=buildCampusLife(scene,(x,z)=>paving.lift(x,z,0,0))
    life.avatar(p,true)
    const shadow=new Matrix4()
    scene.getObjectByName('玩家 · 地面阴影').getMatrixAt(0,shadow)
    assert.ok(shadow.elements[13]>.095&&shadow.elements[13]<.115)
  }
})

test('both furnished halls have reachable order points, seats and a clear exit',()=>{
  const {hall,walk}=buildScene()
  for(const y of [first,second]){
    const counters=hall.counters.filter(c=>c.ground===y)
    assert.equal(counters.length,5)
    assert(counters.some(c=>c.name===(y===first?'湘小悦':'小炒皇')))
    assert(hall.seats.some(s=>s.ground===y&&s.x>16&&s.z> -12))
    for(const counter of counters){
      let {x,z,ground}=counter
      assert.equal(walk(x,z+CANTEEN_Z,ground),y)
      for(const [u,v,h] of hall.path(x,z,ground)){
        const n=Math.ceil(Math.hypot(u-x,v-z)/.1)
        for(let i=1;i<=n;i++){
          ground=walk(x+(u-x)*i/n,CANTEEN_Z+z+(v-z)*i/n,ground)
          assert.notEqual(ground,null,counter.name+' exit blocked')
        }
        assert(Math.abs(ground-h)<1e-6)
        x=u;z=v
      }
      assert.equal(ground,0)
    }
  }
})

test('KFC has three lower steps, a level turning space and two routes to the first floor',()=>{
  const {walk}=buildScene(true)
  // The diagonal approach turns left at the landing. At the same X the
  // bike side has already reached the landing while the street side is flat.
  assert.equal(walk(20.9,CANTEEN_Z+2,.54),.54)
  assert.equal(walk(20.9,CANTEEN_Z+5.5,0),0)
  const approach=[[24,5.3],[20,3]]
  const west=[[11.5,3],[0,3],[0,-2]]
  const east=[[20,.56],[22,.16],[24,-.78],[27.8,-4.25],[27.8,-9.8],[25.65,-9.8],[25.65,-11.6],[22,-11.6]]
  for(const path of [west,east]){
    const route=[...approach,...path]
    let [x,z]=route[0],y=0
    for(const points of [route,route.slice().reverse()]){
      const up=y===0,levels=new Set()
      for(const [a,b] of points){
        const n=Math.ceil(Math.hypot(a-x,b-z)/.09)
        for(let i=1;i<=n;i++){
          const u=x+(a-x)*i/n,v=z+(b-z)*i/n
          const next=walk(u,v+CANTEEN_Z,y)
          assert.notEqual(next,null,'blocked at '+[u,v,y])
          assert(up?next>=y:next<=y)
          if(next!==y)levels.add(next)
          y=next
        }
        x=a;z=b
        if(x===20&&z===3)assert.equal(levels.size,up?3:5)
      }
      assert.equal(levels.size,8)
      assert.equal(y,up?first:0)
    }
  }
  assert.equal(walk(25,CANTEEN_Z+2.5,0),null,'parked bikes')
  assert.equal(walk(23,CANTEEN_Z+1.24,.54),null,'tiled retaining wall')
  assert.equal(walk(29.95,CANTEEN_Z-8,first),null,'east guardrail')
  assert.equal(walk(26.8,CANTEEN_Z-9.8,second),null,'upper glazing')
})
