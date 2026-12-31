import {westFence} from './dormFence.js'
import {east8Parking} from './bikeParking.js'
import {dormOutline} from './dormLighting.js'
import {dormRoomAt,FIFTH,FLOORS,STOREY,EAST_DECK,LINK_X,EXIT_Z,LINK_END,inPassage} from './eastPaths.js'
import {CROSS,MIDDLE,DEPTH,EAST,EAST_END,GALLERIES,courtPosts,galleryPosts} from './galleries.js'
import {WEST} from './westPaths.js'
import {eastEightNorth,eastRowScale,eastCourts,hasEastGrille} from './eastDirectory.js'

// Room and stair coordinates are local to the full-size building. Keep
// the canteen, street furniture and the passage to East 7 in place.
const X=1106,Z=eastEightNorth
const exit=eastCourts[0],south=Z+DEPTH*eastRowScale
export const frontageZ=exit-EXIT_Z
const apron=(Z-frontageZ)+1,passage=(exit-south)/(EXIT_Z-DEPTH)
export function campusDormZ(z){
  if(z<=-2||z>=EXIT_Z)return frontageZ+z
  if(z< -1)return Z-1+(z+1)*apron
  if(z<0)return Z+z
  return z<=DEPTH?Z+z*eastRowScale:south+(z-DEPTH)*passage
}
export function localDormZ(z){
  if(z<=frontageZ-2||z>=exit)return z-frontageZ
  if(z<Z-1)return (z-Z+1)/apron-1
  if(z<Z)return z-Z
  return z<=south?(z-Z)/eastRowScale:DEPTH+(z-south)/passage
}
export {X as dormX}
const local=p=>({...p,area:'east',x:p.x-X,z:localDormZ(p.z)})
const global=p=>({...p,area:'campus',x:p.x+X,z:campusDormZ(p.z)})
const eastEdge=39.85,linkWall=35.12
const footprint=(x,z,r)=>x>=WEST.edge-r&&x<=eastEdge+r&&z>=-r&&
  (z<=DEPTH+r||x>=linkWall-r&&z<=LINK_END+r)

// A single batch for the distant skyline. Keep the two open courts, end
// terraces, stairs and open passage visible even on the whole-school atlas.
export function distantDorm(scene,north=Z,name='东八',brick=false){
  const {group,out,glass,finish}=dormOutline(scene,name+' · 远景',X,north)
  group.userData.skipFlightCollision=true
  const stone=brick?0xece7d9:0xe2dfd2,green=brick?0xce8769:0x458478,roof=brick?0xa5a699:0x999b8c
  for(const s of [-1,1]){
    const center=DEPTH/2+8.25*s
    out(0xc4c1b1,0,13.2,center,70.5,19.8,8.7)
    out(stone,0,23.32,center,71,.52,11)
    out(roof,0,23.6,center,70.55,.12,10.57)
    for(const x of [-28.4,28.4])out(stone,x,24.21,center,4.4,1.24,4.4)
    for(let i=1;i<7;i++){
      const y=i*STOREY
      glass(0x577371,0,y+1.53,center+s*4.4,70.5,1.68,.13)
      out(brick?green:stone,0,y,center,70.5,.32,10.96)
      out(green,0,y+.61,center+s*5.38,70.5,.62,.14)
      out(green,0,y+.74,center-s*5.38,70.5,.33,.1)
    }
    for(let k=0;k<=15;k++)out(stone,(k-7.5)*4.7,11.55,center+s*4.85,.16,23.1,1.26)
  }
  // At a steep viewing angle the floor of each well is visible between
  // the galleries. Keep the shaded paving and both flush drainage strips.
  for(const [l,r] of GALLERIES){
    out(0x839091,(l+r)/2,.04,DEPTH/2,r-l,.08,5.6)
    for(const z of [11.52,15.88])out(0x515f60,(l+r)/2,.087,z,r-l,.014,.13)
    for(const x of galleryPosts(l,r))for(const z of [10.958,16.442])
      out(stone,x,11.55,z,.24,23.1,.24)
  }
  westFence(out,{distant:true,sharedDeck:!brick})
  if(name==='东八'){
    for(const h of [.22,1.08,2.19,3.01])out(green,0,h,.08,2*EAST_END,.08,.08)
    for(let j=-30;j<=30;j++)out(green,j*1.17,1.53,.08,.08,3.06,.08)
  }
  for(const [x,w] of [[-34.9,10.1],[(EAST.end+EAST_END)/2,EAST_END-EAST.end]])
    out(stone,x,11.55,13.7,w,23.1,5.6)
  // The two stacked landings remain open when the distant model takes over.
  const half=(MIDDLE.turn+MIDDLE.end)/2
  for(let i=0;i<FLOORS;i++){
    out(stone,MIDDLE.center,i*STOREY,MIDDLE.mid,MIDDLE.flight-CROSS,.3,5.6)
    if(i<FLOORS-1)out(stone,half,(i+.5)*STOREY,MIDDLE.mid,MIDDLE.end-MIDDLE.turn,.3,5.6)
  }
  for(const side of [-1,1])out(stone,MIDDLE.end,11.55,MIDDLE.mid+side*1.87,.25,23.1,.28)
  out(stone,(CROSS+MIDDLE.end)/2,23.26,MIDDLE.mid,MIDDLE.end-CROSS,.25,5.5)
  for(const [x,w] of [[-41.16,2.4],[LINK_X,4.7]]){
    for(let i=0;i<=7;i++){
      if(i*STOREY===EAST_DECK)continue // The shared deck stays visible at atlas scale.
      out(stone,x,i*STOREY,13.7,w,.38,DEPTH)
      if(i<7&&(i||x>0&&!hasEastGrille(name)))out(green,x+Math.sign(x)*(w/2-.15),i*STOREY+.67,13.7,.2,.58,DEPTH)
    }
  }
  for(const z of [4.05,23.35])out(stone,WEST.center,11.55,z,4.7,23.1,8.1)
  finish()
  return group
}

export function detailedDorm(p,centerZ,range){
  const distance=Math.hypot(p.x-X,p.z-centerZ)
  // On the promotional pass the camera sees roofs and open courts. Keep
  // room fixtures and stair interiors for actual close approaches.
  if(p.caption)return Math.hypot(distance,p.y)<90
  if(p.flight||p.freeFlight)return distance<440
  if(p.aerial)return p.zone==='dorm'||!p.local&&p.fov<4.5
  return distance<range
}

export function buildCampusDorm(scene,east){
  const {dorm,west,room,state}=east
  const spots=east.spots.map(global)
  const lobby=spots[2]
  lobby.yaw=-2.4
  lobby.pitch=.064
  // Raise the tile skin slightly above the campus ground to avoid z-fighting.
  // Logical floor heights stay at their original multiples of STOREY.
  dorm.position.set(X,.027,Z)
  dorm.scale.z=eastRowScale
  scene.add(dorm)
  const far=distantDorm(scene)
  east.rooms?.bindDistant?.('东八',far)
  far.scale.z=eastRowScale
  function prepare(p){
    const q=local(p)
    dorm.visible=p.orbitName==='东八'||detailedDorm(p,(Z+south)/2,175)
    far.visible=!dorm.visible
    if(!dorm.visible)return
    west.update(q)
    if(state.shower)room.update(performance.now()/1000)
  }
  const inside=(x,z)=>footprint(x-X,localDormZ(z),0)
  function height(x,z,ground=0,r=.235){
    x-=X;z=localDormZ(z)
    if(!footprint(x,z,r))return
    // EastPaths also describes the old street beyond this building. Only
    // delegate the interior, so pedestrians can round either end outside.
    if(!ground&&inPassage(z))return 0
    if(x>=eastEdge)return null
    // Walk across the south edge of the bike store. The parking plan
    // still checks columns and racks within a step of the threshold.
    if(!footprint(x,z,0)&&(ground||z<DEPTH||Math.abs(x)>=EAST_END))return null
    return east.groundAt(x,z,ground)
  }
  const route=dormPaths(height,inside,lobby)
  return {spots,inside,local,global,prepare,height,route}
}

// A waypoint is [world x, world z, floor height]. Nodes on different
// storeys can share x,z, so include height when joining a stair in progress.
function dormPaths(height,inside,lobby){
  const point=(x,z,h=0)=>[X+x,campusDormZ(z),h]
  const road=point(49,EXIT_Z)
  const turn=point(LINK_X,EXIT_Z)
  const front=9.54,back=17.9
  const landing=[lobby.x,lobby.z,0]
  const entry=[road,turn,point(LINK_X,front),landing]
  function descent(stair,first,second){
    const path=[],x=stair.center,halfX=(stair.turn+stair.end)/2
    for(let i=FLOORS-1;i>0;i--){
      const half=(i-.5)*STOREY
      path.push(point(x,first,i*STOREY),point(halfX,first,half),
        point(halfX,second,half),point(x,second,(i-1)*STOREY))
    }
    return path
  }
  const down=descent(MIDDLE,12.3,15.1)
  const westDown=descent(WEST,12.3,15.1),eastDown=descent(EAST,15.1,12.3)
  // The two choices share the flights. Join the nearest unobstructed
  // portion of a route each time the player changes direction or floor.
  function trails(entering){
    const finish=entering?[landing]:entry.slice(0,-1).reverse()
    const main=[...down,point(MIDDLE.center,front),...finish]
    const west=[...westDown,point(WEST.center,front),...finish]
    const east=[...eastDown,...(entering?[point(EAST.center,front),landing]:[point(LINK_X,12.3),turn,road])]
    const paths=[main,west,east]
    const fromFloor=(path,level)=>path.slice((FLOORS-1-level)*4)
    for(let i=0;i<FLOORS;i++){
      const y=i*STOREY
      const middle=i?fromFloor(main,i):[point(MIDDLE.center,front),...finish]
      const left=i?fromFloor(west,i):[point(WEST.center,front),...finish]
      const right=i?fromFloor(east,i):[point(EAST.center,front),...finish]
      for(const z of [front,back])paths.push([point(MIDDLE.center,z,y),...middle])
      paths.push([point(EAST.center,front,y),...right])
      paths.push([point(EAST.center,back,y),...right])
      for(const z of [front,back])paths.push([point(LINK_X,z,y),point(EAST.center,z,y),...right])
      paths.push([point(WEST.center,back,y),...left])
      paths.push([point(-40.64,front,y),point(WEST.center,front,y),...left])
      paths.push([point(-40.64,back,y),point(WEST.center,back,y),...left])
      // Mirrored aisles from the open cubicles through each narrow door.
      for(const sign of [-1,1]){
        const aisle=[2.4,4.95,6.35].map(z=>point(WEST.center,WEST.mid+sign*(WEST.mid-z),y))
        paths.push([...aisle,point(WEST.center,sign<0?front:back,y),...left])
      }
    }
    for(const [l,r] of GALLERIES){
      const xs=galleryPosts(l,r)
      for(let i=1;i<xs.length;i++){
        const x=(xs[i]+xs[i-1])/2
        paths.push([point(x,DEPTH/2),point(x,front),...finish])
      }
    }
    for(const bay of east8Parking){
      const z=(bay.north+bay.south)/2,entryZ=bay.north===0?front:back
      for(let i=0;i<8;i++){
        const x=bay.left+i*bay.pitch+.92
        paths.push([point(x,z),point(x,entryZ),point(1.2,entryZ),point(1.2,front),...finish])
      }
    }
    if(!entering)paths.push([point(LINK_X,back),turn,road])
    else paths.push(entry)
    paths.push([point(1.43,1.12,FIFTH),point(0,1.12,FIFTH),point(0,7.5,FIFTH),point(0,front,FIFTH),point(MIDDLE.center,front,FIFTH),...fromFloor(main,4)])
    // Cache remaining distances and share repeated tails between routes.
    const nodes=new Map()
    for(const path of paths){
      let cost=0
      for(let i=path.length-1;i>=0;i--){
        const a=path[i],b=path[i+1]
        if(b)cost+=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
        if(!nodes.has(a))nodes.set(a,{path,i,cost})
      }
    }
    return [...nodes.values()]
  }
  const inbound=trails(true),outbound=trails(false)
  function clear(p,[x,z,h]){
    const dx=x-p.x,dz=z-p.z
    const steps=Math.ceil(Math.hypot(dx,dz)/.15)
    let floor=p.ground??0
    // A sampled line can graze a post corner between two samples. Check the
    // complete segment with clearance for the column and its drainpipe.
    if(!floor&&!h&&steps)for(const [u,v] of courtPosts){
      const a=X+u-p.x,b=campusDormZ(v)-p.z
      const t=Math.min(1,(a*dx+b*dz)/(dx*dx+dz*dz))
      if(t>0&&Math.hypot(a-dx*t,b-dz*t)<.65)return false
    }
    for(let i=1;i<=steps;i++){
      const y=height(p.x+dx*i/steps,p.z+dz*i/steps,floor)
      if(y===null)return false
      floor=y??0
    }
    return Math.abs(floor-h)<.01
  }
  return function route(p,entering=false){
    if(!inside(p.x,p.z)){
      if(!entering)return null
      return p.x>=X+eastEdge&&p.x<=road[0]&&inPassage(localDormZ(p.z))?entry.slice(1):entry
    }
    // Join the existing gallery network from the occupied room only.
    const bay=dormRoomAt(p.x-X,localDormZ(p.z),p.ground)
    if(bay&&bay.z<8.36&&bay.number!==532){
      const waypoint=z=>point(bay.cx,bay.sign===1?z:DEPTH-z,p.ground)
      const hall=waypoint(front)
      const exit=[waypoint(1.12),waypoint(7.5),hall]
      const tail=route({x:hall[0],z:hall[1],ground:p.ground},entering)
      for(let i=exit.length-1;i>=0;i--){
        if(clear(p,exit[i]))return [...exit.slice(i),...(tail??[])]
      }
      return null
    }
    // Finish the turn inside the east arcade before heading west down the
    // front gallery. Replanning here must not cut diagonally across the court.
    if(entering&&!p.ground&&p.x>=X+EAST_END&&p.z>campusDormZ(front+.7)){
      const inBay=p.x>turn[0]+.7&&inPassage(localDormZ(p.z))
      return entry.slice(inBay?1:2)
    }
    const candidates=[]
    for(const {path,i,cost} of entering?inbound:outbound){
      const [x,z,h]=path[i]
      if(Math.abs(h-(p.ground??0))>STOREY/2+.001)continue
      const d=Math.hypot(p.x-x,p.z-z,(p.ground??0)-h)
      candidates.push({path,i,score:d+cost})
    }
    candidates.sort((a,b)=>a.score-b.score)
    for(const {path,i} of candidates){
      if(clear(p,path[i]))return path.slice(i)
    }
    return null
  }
}
