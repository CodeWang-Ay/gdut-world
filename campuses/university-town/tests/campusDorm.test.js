import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {buildCampusDorm,campusDormZ} from '../src/campusDorm.js'
import {createEastPaths,STOREY,FIFTH,TOP,FLOORS,LINK_X} from '../src/eastPaths.js'
import {EAST,MIDDLE} from '../src/galleries.js'
import {WEST} from '../src/westPaths.js'
import {movePlayer} from '../src/movement.js'

function campus(){
  const scene=new T.Scene()
  const dorm=new T.Group(),quarters=new T.Group()
  dorm.add(quarters)
  const room={colliders:[[-2.3,-1.1,2.5,6.8],[1.1,2.3,2.5,6.8]]}
  const door={open:true}
  const west={update(){},blocked:()=>false}
  const groundAt=createEastPaths({room,door,west})
  const spots=[{x:0,z:7.74,ground:FIFTH},{x:0,z:10.39,ground:FIFTH},{x:MIDDLE.center,z:9.54,ground:0}]
  const c=buildCampusDorm(scene,{dorm,quarters,room,door,west,groundAt,spots,state:{}})
  return {c,door,dorm}
}

function follow(c,p,entering){
  const end=entering?c.spots[2]:{x:1155,z:207}
  const distance=([x,z])=>Math.hypot(x-p.x,z-p.z)
  const heights=new Set()
  let path
  for(let i=0;i<1800;i++){
    if(Math.hypot(p.x-end.x,p.z-end.z)<.7&&p.ground===0)return heights
    if(i%4===0)path=c.route(p,entering)??path
    const next=path?.find(q=>distance(q)>.68)
    assert(next,'route lost at '+JSON.stringify(c.local(p)))
    const [x,z]=next,l=distance(next)
    const d=movePlayer(p,(x-p.x)/l,(z-p.z)/l,.12,(u,v)=>{
      const y=c.height(u,v,p.ground)
      if(y===null)return false
      p.ground=y??0
      heights.add(Math.round(p.ground*100))
      return true
    })
    assert(d>.001,'blocked at '+JSON.stringify(c.local(p))+' heading to '+JSON.stringify(next))
  }
  assert.fail('timeout at '+JSON.stringify(c.local(p)))
}

test('East 8 shares campus coordinates and swaps the far model without changing interaction positions',()=>{
  const {c,dorm}=campus()
  assert.equal(dorm.parent.type,'Scene')
  const spot=c.spots[0]
  assert.equal(spot.x,1106)
  assert.equal(spot.ground,FIFTH)
  assert.equal(spot.area,'campus')
  assert.deepEqual(c.global(c.local(spot)),spot)
  c.prepare({...spot,x:400})
  assert.equal(dorm.visible,false)
  c.prepare({...spot,aerial:true,zone:'dorm'})
  assert.equal(dorm.visible,true)
  c.prepare(spot)
  assert.equal(dorm.visible,true)
  assert.equal(c.height(spot.x,spot.z,spot.ground),FIFTH)
})

test('The high promotional pass uses the courtyard shell and restores the walkable dorm',()=>{
  const {c,dorm}=campus()
  const shell=dorm.parent.getObjectByName('东八 · 远景')
  const high={...c.spots[0],aerial:true,flight:true,caption:{},y:160}
  for(const [view,close] of [[high,false],[{...high,y:35},true],[high,false],
    [{...high,orbitName:'东八'},true],[{...high,orbitName:'二饭'},false],
    [{...high,caption:undefined},true],[high,false],[c.spots[0],true]]){
    c.prepare(view)
    assert.equal(dorm.visible,close)
    assert.equal(shell.visible,!close)
  }
})

test('East 8 opens across the full ground-level bay under the bridge to East 7',()=>{
  const {c}=campus()
  for(const [x,z] of [[0,-1.1],[-43,10],[41,8],[1,28.2],[37,37]])
    assert.equal(c.height(1106+x,campusDormZ(z)),undefined)
  for(const [x,z] of [[0,0],[-42.34,10],[39.84,8],[35.15,24]])
    assert.equal(c.height(1106+x,campusDormZ(z)),null)
  for(const z of [202,204,207,209,210.2]){
    for(let x=1139;x<1150;x+=.12)assert.notEqual(c.height(x,z),null)
  }
  for(let z=199;z<212;z+=.12)assert.notEqual(c.height(1106+LINK_X,z),null)
  assert.equal(c.height(1106+LINK_X,207),0)
  assert(c.inside(1106+LINK_X,207))
  assert(!c.inside(1155,207))
})

test('all eight bicycle bays open to the inner lane while the canteen side stays fenced',()=>{
  const {c}=campus()
  for(let j=0;j<8;j++){
    const x=1106-35.25+j*70.5/8+.95
    for(let z=207;z>191.7;z-=.09)assert.notEqual(c.height(x,z),null,'blocked at '+[x,z])
    assert.equal(c.height(x,campusDormZ(.16)),null)
  }
  assert.equal(c.height(1106,campusDormZ(27.02)),null,'corner post')
  assert.equal(c.height(1110.4,campusDormZ(25.46)),null,'bike rack')
  assert.equal(c.height(1107,campusDormZ(27.4),STOREY),null,'upper floor')
})

test('Campus walk navigation through the open east passage reaches the middle staircase',()=>{
  const {c}=campus()
  const p={x:1158,z:207,yaw:0,ground:0}
  follow(c,p,true)
  follow(c,p,false)
  assert(!c.inside(p.x,p.z))
})

test('Replanning from the open east passage and first-floor court never directs walkers into a column',()=>{
  const {c}=campus()
  const lobby=c.spots[2]
  // The B-court approach can enter the passage off-centre. Include positions
  // immediately before the turn and beside the post on the old shortcut.
  for(const [x,z] of [[1145.67,207.26],[1145.81,204.72],[1145.81,209.28],
    [1141.63,campusDormZ(18.95)],[1125.47,campusDormZ(12.52)],[1120.42,campusDormZ(11.41)]]){
    const p={x,z,ground:0}
    let path,last
    for(let i=0;i<600&&Math.hypot(p.x-lobby.x,p.z-lobby.z)>.8;i++){
      if(!last||Math.hypot(p.x-last.x,p.z-last.z)>=.36){
        path=c.route(p,true)
        last={...p}
      }
      const target=path?.find(([u,v])=>Math.hypot(u-p.x,v-p.z)>.37)
      assert(target,'no route at '+JSON.stringify(p))
      const dx=target[0]-p.x,dz=target[1]-p.z,k=.12/Math.hypot(dx,dz)
      p.x+=dx*k;p.z+=dz*k
      // Check the straight navigation step, without relying on collision sliding.
      assert.equal(c.height(p.x,p.z),0,'blocked at '+JSON.stringify(p))
    }
    assert(Math.hypot(p.x-lobby.x,p.z-lobby.z)<.8,'did not reach lobby from '+[x,z])
  }
})

test('Walking from 532 to the campus road descends all eight flights continuously',()=>{
  const {c,door}=campus()
  door.open=false
  assert.equal(c.height(1106,campusDormZ(8.13),FIFTH),null)
  door.open=true
  const reached=follow(c,{...c.spots[0],yaw:0},false)
  for(let i=0;i<=8;i++)assert(reached.has(Math.round(i*STOREY*50)))
})

test('Campus navigation from all three 7F landings includes all twelve flights',()=>{
  const {c}=campus()
  for(const [x,z] of [[WEST.center,12.3],[MIDDLE.center,12.3],[EAST.center,15.1]]){
    const p=c.global({x,z,ground:TOP,yaw:0})
    const route=c.route(p)
    const firstHalf=route.find(([,,h])=>Math.abs(h-(TOP-STOREY/2))<.01)
    assert(firstHalf&&Math.abs(firstHalf[0]-p.x)<8,'detour to another stair from x='+x)
    const heights=follow(c,p,false)
    for(let i=0;i<2*(FLOORS-1);i++)assert(heights.has(Math.round(i*STOREY*50)))
  }
})

test('The middle stair can rejoin routes from both flights and its open half landing',()=>{
  const {c}=campus()
  const x=(MIDDLE.turn+MIDDLE.flight)/2
  for(const entering of [true,false]){
    for(const [u,z,ground] of [[(MIDDLE.turn+MIDDLE.end)/2,13.7,TOP-STOREY/2],
      [x,15.1,STOREY*.25],[x,12.3,FIFTH-STOREY*.25]]){
      const p=c.global({x:u,z,ground,yaw:0})
      assert(Math.abs(c.height(p.x,p.z,p.ground)-ground)<.01)
      follow(c,p,entering)
    }
  }
})

test('Starting mid-flight or on a half landing of the east stair can rejoin either route',()=>{
  const {c}=campus()
  for(const entering of [true,false]){
    for(const [x,z,ground] of [[(EAST.turn+EAST.end)/2,13.7,TOP-STOREY/2],
      [(EAST.turn+EAST.flight)/2,12.3,STOREY*.25],[(EAST.turn+EAST.flight)/2,15.1,FIFTH-STOREY*.25]]){
      const p=c.global({x,z,ground,yaw:0})
      assert(Math.abs(c.height(p.x,p.z,p.ground)-ground)<.01)
      follow(c,p,entering)
    }
  }
})

test('All East 8 galleries, terraces, washrooms and ground-floor courtyards can reach the road',()=>{
  const {c}=campus()
  for(const [x,z,ground] of [[-41.32,15.36,FIFTH],[-38.74,13.21,FIFTH],[-37.6,6,FIFTH],
    [-37.6,21.2,STOREY],[37.79,25.86,FIFTH],[-21.4,13.55,0],[12.16,17.87,FIFTH]]){
    const p=c.global({x,z,ground,yaw:0})
    follow(c,p,false)
  }
})
