import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createEastPaths,STOREY,FLOORS,TOP,FIFTH,CANTEEN_Z,LINK_X,EXIT_Z,LANE_X,ROAD_Z,isEastStair} from '../src/eastPaths.js'
import {EAST,MIDDLE} from '../src/galleries.js'
import {WEST,restroomSide,isTerrace} from '../src/westPaths.js'
import {roomNumber} from '../src/east8.js'
import {movePlayer} from '../src/movement.js'

// Simulate the same 18 cm maximum movement substeps as the game, including
// diagonal movement along walls and the previous level of a stacked stair.
function walker(x=0,z=7.74,ground=FIFTH){
  const door={open:true}
  const room={colliders:[[-2.3,-1.1,2.5,6.8],[1.1,2.3,2.5,6.8]]}
  const canteen={colliders:[],heightAt:()=>0}
  const street={colliders:[[-9,-3,-15,-13]]}
  // A sink on the left in washroom-local coordinates. Its world side
  // reverses between the even and odd galleries.
  const west={blocked:(x,z)=>x< -1.5&&z>5.75&&z<7.9}
  const at=createEastPaths({room,canteen,street,door,west})
  const p={x,z,ground,yaw:0}
  function to(x,z){
    const [dx,dz]=[x-p.x,z-p.z],d=Math.hypot(dx,dz)
    if(d>0)movePlayer(p,dx/d,dz/d,d,(x,z)=>{
      const h=at(x,z,p.ground)
      if(h===null)return false
      p.ground=h
      return true
    })
    return Math.hypot(x-p.x,z-p.z)<1e-5
  }
  return {at,p,to,door}
}

test('room entry, closed door, balcony and loft bed boundaries',()=>{
  const {p,to,door,at}=walker()
  assert(to(0,1.12)&&to(1.43,1.12)&&to(0,1.12))
  assert(!to(0,-2))
  assert.equal(p.ground,FIFTH)
  assert(to(0,4.1)&&!to(2,4.1))
  assert(to(0,7.54))
  door.open=false
  assert(!to(0,9.45))
  door.open=true
  assert(to(0,9.45))
  assert.equal(at(-.99,7.4,FIFTH),null)
  assert.equal(at(4.7,8,FIFTH),null)
  assert.equal(at(-5.95,8.6,FIFTH),null)
  assert.equal(at(35.4,9.5,FIFTH),FIFTH)
})

test('East 1–8 have 534 left of 532 and 530 right, with odd rooms opposite',()=>{
  assert.deepEqual([-1,0,1].map(i=>roomNumber(5,i)),[534,532,530])
  assert.deepEqual([-1,0,1].map(i=>roomNumber(5,i,true)),[533,531,529])
  for(let i=-7;i<=7;i++){
    assert.equal(roomNumber(5,i)%2,0)
    assert.equal(roomNumber(5,i,true),roomNumber(5,i)-1)
  }
})

test('532 to the canteen forecourt and back via all eight flights in each direction',()=>{
  const {to,p}=walker()
  const turn=(MIDDLE.turn+MIDDLE.end)/2,landing=MIDDLE.center
  assert(to(0,9.48)&&to(landing,9.48))
  for(let i=4;i>0;i--){
    assert(to(landing,12.3)&&to(turn,12.3)&&to(turn,15.1))
    assert(Math.abs(p.ground-STOREY*(i-.5))<.00001)
    assert(to(landing,15.1))
    assert(Math.abs(p.ground-STOREY*(i-1))<.00001)
  }
  const path=[[landing,9.48],[LINK_X,9.48],[LINK_X,EXIT_Z],[LANE_X,EXIT_Z],
    [LANE_X,ROAD_Z],[0,ROAD_Z],[0,CANTEEN_Z+7]]
  for(const point of path)assert(to(...point))
  assert.equal(p.ground,0)
  for(const point of path.reverse())assert(to(...point))
  for(let i=1;i<=4;i++){
    assert(to(landing,15.1)&&to(turn,15.1)&&to(turn,12.3))
    assert(Math.abs(p.ground-STOREY*(i-.5))<.00001)
    assert(to(landing,12.3))
    assert(Math.abs(p.ground-STOREY*i)<.00001)
  }
  assert(to(landing,9.48)&&to(0,9.48)&&to(0,7.74))
  assert.equal(p.ground,FIFTH)
})

test('middle flight rises along the door row, with closed side rails and terminal flights',()=>{
  const {at}=walker()
  const x=MIDDLE.flight+.1
  assert.equal(at(x,13.7,FIFTH),null)
  assert.equal(at(x,15.1,TOP),null)
  assert.equal(at(x,12.3,0),null)
  assert(at(x,15.1,FIFTH)>FIFTH)
  assert(at(x,12.3,FIFTH)<FIFTH)
  assert.equal(at(x,15.1,FIFTH),at(x,15.65,FIFTH))
  assert.equal(at(x,10.95,FIFTH),null)
  assert.equal(at(x,16.44,FIFTH),null)
  assert.equal(at(MIDDLE.end-.05,12.3,STOREY/2),null)
  assert.equal(at(4.8,18.99,1.65),null)
  assert.equal(at(0,10.98,0),0)
  assert.equal(at(3,9.8,0),0)
})

for(let level=1;level<=FLOORS;level++){
  const floor=(level-1)*STOREY
  test(level+'F central landing opens to a continuous circuit of both galleries',()=>{
    const {p,to}=walker(MIDDLE.center,11.3,floor)
    const north=9.5,south=17.9
    for(const [x,z] of [[MIDDLE.center,north],[WEST.center,north],[WEST.center,south],
      [LINK_X,south],[LINK_X,north],[MIDDLE.center,north],[MIDDLE.center,11.3]]){
      assert(to(x,z),'blocked on the way to '+x+', '+z+' at '+p.x+', '+p.z)
      assert.equal(p.ground,floor)
    }
  })

  test(level+'F full-length east and west terraces have guarded ends and sides',()=>{
    for(const [x,inner,outer] of [[-40.57,-39.6,-42.5],[LINK_X,34.6,40.6]]){
      const {to,p}=walker(x,9.5,floor)
      assert(to(x,.55)&&to(x,26.85)&&to(x,.55))
      assert.equal(p.ground,floor)
      assert(!to(x,-1))
      assert(p.z>0)
      assert(to(x,26.85))
      if(x===LINK_X&&level===1){
        assert(to(x,EXIT_Z)&&to(LANE_X,EXIT_Z))
      }else if(x===LINK_X&&level===3){
        assert(to(x,EXIT_Z)&&!to(LANE_X,EXIT_Z))
        assert(to(x,26.85))
      }else if(level===3){
        assert(to(x,27.36)&&!to(x,28.5))
      }else{
        assert(!to(x,28.5))
        assert(p.z<27.4)
      }
      assert.equal(p.ground,floor)
      // Along the room rows both sides are solid. At the two galleries
      // the inner side opens to the hall and the outer guard continues.
      const steps=Math.ceil((26.85-.55)/.18)
      for(let i=0;i<=steps;i++){
        const z=.55+(26.85-.55)*i/steps
        const targets=z<8.1||z>19.3?[outer,inner]:[outer]
        for(const target of targets){
          const walk=walker(x,z,floor)
          assert(!walk.to(target,z),'crossed terrace edge at '+target+', '+z)
          assert.equal(walk.p.ground,floor)
        }
      }
    }
  })

  test(level+'F cross passages respect the open courtyard and upper gallery rails',()=>{
    for(const x of level===1?[0,-16,20]:[0,33]){
      const {p,to}=walker(x,9.5,floor)
      assert(to(x,17.9)&&to(x,9.5),'blocked passage at x='+x)
      assert.equal(p.ground,floor)
    }
    if(level>1)for(const x of [-16,20]){
      for(const z of [9.5,17.9]){
        const {p,to}=walker(x,z,floor)
        assert(!to(x,13.7),'entered the courtyard void at '+x+', '+z)
        assert.equal(p.ground,floor)
      }
    }
  })
}

test('1F can cross both paved courts and pass the central and east stairs on either side',()=>{
  const {to,p}=walker(-29.05,13.7,0)
  for(const z of [9.5,17.9]){
    assert(to(1.2,13.7)&&to(1.2,z)&&to(12,z))
    assert(to(12,13.7)&&to(23,13.7))
    assert(!to(LINK_X,13.7),'cannot pass through the half landing')
    assert(p.x<EAST.end&&p.x>EAST.end-.5)
    assert(to(23,13.7)&&to(23,z)&&to(LINK_X,z)&&to(LINK_X,13.7))
    assert(to(LINK_X,z)&&to(1.2,z))
    assert(to(1.2,13.7)&&to(-29.05,13.7))
    assert.equal(p.ground,0)
  }
  assert(!to(12,13.7))
  assert(p.x>MIDDLE.flight-.5&&p.x<MIDDLE.flight)
})

test('the canteen street frontage is sealed in both directions',()=>{
  const {to,at,p}=walker(0,9.46,0)
  assert(!to(0,-5))
  assert(p.z>=8.1)
  const aisle=walker(.94,9.46,0)
  assert(aisle.to(.94,4.05)&&!aisle.to(.94,-1))
  const outdoor=walker(0,ROAD_Z,0)
  assert(!outdoor.to(0,9.46))
  assert(outdoor.p.z<0)
  for(let x=-35;x<=39.6;x+=.15)assert.equal(at(x,0,0),null)
  assert.equal(at(-35.2,9.46,0),0)
  assert.equal(at(WEST.rail,9.46,0),null)
})

test('west stair connects 532 to the ground floor and back via every half landing',()=>{
  const {to,p}=walker()
  const x=WEST.center,north=12.3,south=15.1,turn=-30.68
  const checkHeight=f=>assert(Math.abs(p.ground-f*STOREY)<1e-5,
    'unexpected height '+p.ground+' at '+p.x+', '+p.z)
  assert(to(0,9.46)&&to(x,9.46))
  for(const direction of [-1,1]){
    const [out,back]=direction<0?[north,south]:[south,north]
    for(let i=0;i<4;i++){
      const level=direction<0?4-i:i
      assert(to(x,out)&&to(-33.45,out))
      checkHeight(level+direction*.25)
      assert(to(turn,out)&&to(turn,back))
      checkHeight(level+direction*.5)
      assert(to(-33.45,back))
      checkHeight(level+direction*.75)
      assert(to(x,back))
      checkHeight(level+direction)
    }
    assert(to(x,9.46)&&to(0,9.46))
    if(direction<0)assert(to(x,9.46))
  }
  assert(to(0,7.74))
  assert.equal(p.ground,FIFTH)
})

test('west stair guards block closed flights, switching sides mid-run and gallery shortcuts',()=>{
  for(const [floor,z] of [[0,12.3],[TOP,15.1]]){
    const {to,p}=walker(WEST.center,z,floor)
    assert(!to(-30.68,z))
    assert(p.x<WEST.flight)
    assert.equal(p.ground,floor)
  }
  const stair=walker(WEST.center,12.3,FIFTH)
  assert(stair.to(-33.45,12.3))
  assert(!stair.to(-33.45,15.1))
  assert(stair.p.z<WEST.mid)
  assert(stair.to(-30.68,12.3)&&stair.to(-30.68,WEST.mid))
  assert(!stair.to(-28,WEST.mid))
  assert(stair.p.x<WEST.end)
  for(const z of [9.46,17.94]){
    const gallery=walker(-33.45,z,FIFTH)
    assert(!gallery.to(-33.45,WEST.mid))
    assert(Math.abs(gallery.p.z-WEST.mid)>2.8)
    assert.equal(gallery.p.ground,FIFTH)
  }
})

test('each of the three stairs connects the first through seventh floors in both directions',()=>{
  assert.equal(FLOORS,7)
  const turn=stair=>(stair.turn+stair.end)/2
  const west=turn(WEST),east=turn(EAST)
  for(const [start,a,b,end] of [
    [[WEST.center,15.1],[west,15.1],[west,12.3],[WEST.center,12.3]],
    [[MIDDLE.center,15.1],[turn(MIDDLE),15.1],[turn(MIDDLE),12.3],[MIDDLE.center,12.3]],
    [[EAST.center,12.3],[east,12.3],[east,15.1],[EAST.center,15.1]]
  ]){
    const {p,to}=walker(...start,0)
    const check=f=>assert(Math.abs(p.ground-f*STOREY)<1e-5,
      'expected floor '+(f+1)+' at '+JSON.stringify(p))
    for(const direction of [1,-1]){
      const [entry,first,second,exit]=direction===1?[start,a,b,end]:[end,b,a,start]
      for(let i=0;i<FLOORS-1;i++){
        const level=direction===1?i:FLOORS-1-i
        assert(to(...entry)&&to(...first)&&to(...second))
        check(level+direction*.5)
        assert(to(...exit))
        check(level+direction)
      }
      assert(to(...start)&&to(start[0],9.48)&&to(0,9.48))
      check(direction===1?FLOORS-1:0)
      assert(to(start[0],9.48)&&to(...start))
    }
  }
})

test('east stair rails close only the first and last flights and leave the terrace clear',()=>{
  for(const [ground,z] of [[0,15.1],[TOP,12.3]]){
    const {p,to}=walker(LINK_X,z,ground)
    assert(to(EAST.center,z)&&!to(EAST.turn,z))
    assert(p.x>EAST.flight)
    assert.equal(p.ground,ground)
  }
  const midRun=(EAST.flight+EAST.turn)/2,turn=(EAST.turn+EAST.end)/2
  const {p,to}=walker(EAST.center,12.3,FIFTH)
  assert(to(midRun,12.3)&&isEastStair(p.x,p.z))
  assert(Math.abs(p.ground-4.25*STOREY)<1e-5)
  assert(!to(midRun,15.1)&&p.z<13.7)
  assert(to(turn,12.3)&&to(turn,13.7)&&!to(23,13.7))
  assert(p.x>EAST.end)
  for(const z of [9.5,17.9]){
    const side=walker(midRun,z,FIFTH)
    assert(!side.to(midRun,13.7))
    assert.equal(side.p.ground,FIFTH)
  }
})

test('the 532 doorway only opens on 5F, even directly above and below it',()=>{
  for(let i=0;i<FLOORS;i++){
    const {p,to}=walker(0,9.48,i*STOREY)
    assert.equal(to(0,7.74),i===4)
    assert.equal(p.ground,i*STOREY)
  }
})

test('both public washrooms open to the gallery, with mirrored sinks and solid perimeter walls',()=>{
  const x=WEST.center
  for(const [side,sign,wall] of [['even',-1,WEST.evenWall],['odd',1,WEST.oddWall]]){
    const hall=wall-sign*1.3,inside=wall+sign*1.3
    const {p,to,at}=walker(x,9.46,FIFTH)
    assert(to(x,hall)&&to(x,inside))
    assert.equal(restroomSide(p.x,p.z),side)
    assert.equal(at(x+sign*1.9,inside,FIFTH),null)
    assert.equal(at(x-sign*1.2,inside,FIFTH),FIFTH)
    assert(to(x,wall+sign*7.4))
    assert(!to(x,wall+sign*9))
    assert.equal(restroomSide(p.x,p.z),side)
    assert(to(x,inside)&&to(x,hall))
    assert.equal(p.ground,FIFTH)
    for(const dx of [-1,1]){
      const outside=walker(x+dx,hall,0)
      assert(!outside.to(x+dx,inside))
      assert.equal(restroomSide(outside.p.x,outside.p.z),null)
      assert.equal(at(x+dx*2.35,inside,0),null)
    }
  }
})

test('west terrace links both galleries but cannot be crossed through the rail, columns or drying rack',()=>{
  for(const floor of [0,FIFTH]){
    const {to,p,at}=walker(-35.2,9.46,floor)
    assert(to(-40.57,9.46)&&to(-40.57,17.94)&&to(-35.2,17.94))
    assert(to(-40.57,17.94)&&to(-40.57,WEST.quilt))
    assert(isTerrace(p.x,p.z))
    assert(!to(-43,WEST.quilt))
    assert(p.x>WEST.rail)
    assert.equal(p.ground,floor)
    for(const x of [-35.76,-39.59])for(const z of [10.91,16.49])assert.equal(at(x,z,floor),null)
    assert.equal(at(-41.5,WEST.rack,floor),floor===FIFTH?null:0)
    assert.equal(at(-40.57,7.9,floor),floor)
    assert.equal(at(-40.57,19.5,floor),floor)
  }
})

test('the covered link opens fully beyond East 8 with no wall across the passage',()=>{
  const {to,p,at}=walker(LINK_X,9.46,0)
  assert(!to(LANE_X,9.46))
  assert(!to(LINK_X,ROAD_Z))
  assert(to(LINK_X,EXIT_Z)&&to(LANE_X,EXIT_Z))
  assert(to(LANE_X,ROAD_Z)&&to(0,ROAD_Z))
  for(let z=0;z<27.4;z+=.09)assert.equal(at(39.56,z,0),null)
  for(const z of [28,30,EXIT_Z,35.8]){
    const bay=walker(LANE_X,z,0)
    assert(bay.to(32,z)&&bay.to(LANE_X,z))
  }
  assert.equal(p.ground,0)
})

test('East 8 ground galleries open onto both bicycle aisles',()=>{
  for(const [entry,mid] of [[9.46,4.05],[17.9,23.35]]){
    const {to,at}=walker(.94,entry,0)
    assert(to(.94,mid)&&to(-33,mid)&&to(33,mid)&&to(.94,mid)&&to(.94,entry))
    assert.equal(at(4.4,mid-2,0),null)
    if(mid>20)assert(to(.94,EXIT_Z)&&to(.94,entry))
  }
})
