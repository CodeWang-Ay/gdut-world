import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {buildEastCrossing} from '../src/eastCrossing.js'
import {deckAt,ringPoint,ringHeight,onRing} from '../src/ringDeck.js'
import {junctions,nearestLane,onRingRoad,routeTo} from '../src/campusPlan.js'
import {buildRides} from '../src/rides.js'

const scene=new Group()
const crossing=buildEastCrossing(scene)

test('both carriageways join the ramps without a gap at the median or a step on a bend',()=>{
  const mesh=scene.getObjectByName('大学城中环西路 · 双向桥面')
  const ray=new Raycaster(undefined,new Vector3(0,-1,0))
  for(const direction of [-1,1])for(const offset of [-11,0,11]){
    let level=0
    for(let i=0;i<=3500;i++){
      const t=direction>0?483+i/4:1358-i/4
      const [x,z]=ringPoint(t,offset),y=ringHeight(x,z,level,1.08)
      assert(y>0&&Math.abs(y-level)<.1)
      if(t<1348||offset>=0)assert(onRing(x,z,y))
      if(i%200===80){
        ray.ray.origin.set(x,15,z)
        const [hit]=ray.intersectObject(mesh)
        assert(hit&&Math.abs(hit.point.y-y)<.05)
      }
      level=y
    }
  }
})

test('park T joins the two carriageways from the north only',()=>{
  const [x,z]=junctions.parkEntrance
  for(const side of [-1,1]){
    const path=routeTo(...junctions.n2,side<0?'outerJoin':'ringEast')
    assert(path.includes(junctions.parkEntrance))
    const lane=side<0?-6.45:5.5
    for(let i=0;i<=160;i++){
      const a=Math.PI*i/320
      const u=x+side*(2+10*(1-Math.cos(a)))
      const v=deckAt(u).z+lane-10*(1-Math.sin(a))
      assert.notEqual(ringHeight(u,v,0,1.08),null)
      assert(!crossing.blocked(u,v,1.08))
    }
  }
  assert.equal(ringHeight(x,z+13,0,1.08),null)
  for(let i=0;i<=200;i++){
    const u=759-i/100,v=360+39*i/200
    assert.notEqual(ringHeight(u,v,0,.235),null)
  }
})

test('the level eastern apron keeps navigation on 广工一路 when approaching from the north',()=>{
  const [a,b]=junctions.guanggongTurn,[u,v]=junctions.ringEast
  let level=0
  for(let i=1;i<100;i++){
    const x=a+(u-a)*i/100,z=b+(v-b)*i/100
    const h=ringHeight(x,z,level,1.08)
    assert.notEqual(h,null)
    level=h??0
    assert.equal(nearestLane(x,z,level).s.a,'guanggongTurn')
  }
  assert(level>0)
})

test('the parapets and low beams block shortcuts while the East 8 underpass stays clear',()=>{
  for(const x of [992,1000,1008]){
    for(let z=355;z<=407;z+=.25){
      assert.equal(ringHeight(x,z,0,1.08),undefined)
      assert(!crossing.blocked(x,z,.36))
    }
    const {z,y}=deckAt(x)
    assert(!onRing(x,z,0))
    assert(Math.abs(ringHeight(x,z,y)-y)<.005)
  }
  for(const x of [640,1000,1330])for(const side of [-1,1]){
    const [u,v,y]=ringPoint(x,13.1*side)
    for(const r of [.235,.36,1.08])assert.equal(ringHeight(u,v,y,r),null)
    if(y<3.8)assert.equal(ringHeight(u,v,0),null)
  }
})

for(const type of ['car','bike'])test(type+' can climb, dismount above a pier and descend from either direction',()=>{
  const rides=buildRides(new Group())
  const allowed=(x,z,r,g)=>{
    const deck=ringHeight(x,z,g,r)
    return deck===undefined?onRingRoad(x,z,r):deck!==null
  }
  for(const direction of [-1,1]){
    const east=direction>0
    const p=east?{x:479,z:366,yaw:-Math.PI/2,ground:0}:{x:1360,z:301,yaw:Math.PI*.75,ground:0}
    assert(rides.mount(type,p,allowed))
    let reachedTop=false
    for(let i=0;east?p.x<1363:p.x>476;i++){
      assert(i<1200,'did not reach the far end')
      const x=p.x+4*direction
      const [u,v]=x>1358?[1368,303.5]:x<483?[473,367]:ringPoint(x)
      p.yaw=Math.atan2(p.x-u,p.z-v)
      assert(rides.step(p,0,-1,.1,true,false)>0)
      if(p.x>730&&p.x<795)assert(p.ground<.2)
      if(p.x>885&&p.x<1250){
        assert(p.ground>7)
        reachedTop=true
      }
    }
    assert(reachedTop)
    assert.equal(p.ground,0)
    rides.reset()
  }
  const p={x:989.15,z:378.3,ground:deckAt(989.15).y,yaw:-Math.PI/2}
  assert(crossing.blocked(p.x,p.z,.36))
  assert(rides.mount(type,p,allowed))
  assert(rides.dismount(p,allowed))
  assert(onRing(p.x,p.z,p.ground))
})

test('ambient traffic clears the deck for the player and returns when viewed from below',()=>{
  const cars=scene.getObjectByName('中环路 · 双向车流')
  const p={x:1000,z:386,ground:deckAt(1000).y}
  crossing.update(p,.1)
  assert(!cars.visible)
  crossing.update({...p,ground:0},.1)
  assert(cars.visible)
})

test('广工天桥 has four supported decks with three open slots and usable end landings',()=>{
  const deck=scene.getObjectByName('大学城中环西路 · 双向桥面')
  const ray=new Raycaster(undefined,new Vector3(0,-1,0))
  for(const offset of [-18.6,-15,-7,2.9,8,15,18.6]){
    const [x,z,y]=ringPoint(1000,offset)
    const gap=[-15,2.9,15].includes(offset)
    ray.ray.origin.set(x,20,z)
    assert.equal(ray.intersectObject(deck).length>0,!gap)
    assert.equal(ringHeight(x,z,y,.35)===null,gap)
    assert.equal(onRing(x,z,y),!gap)
    assert.equal(ringHeight(x,z,0),undefined)
  }
  for(const sign of [-1,1]){
    for(const t of [970.5,1030.5])for(let d=11;d<19;d+=.25){
      const [x,z,y]=ringPoint(t,d*sign)
      assert(ringHeight(x,z,y,.35)>7)
    }
    for(let t=970.5;t<=1030.5;t+=.5){
      const [x,z,y]=ringPoint(t,18.6*sign)
      assert(ringHeight(x,z,y,.35)>7)
    }
  }
})
