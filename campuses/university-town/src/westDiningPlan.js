import {galleryRoutes} from './libraryWalk.js'
import {hallSwitchback,switchHeight,descendSwitchback} from './hallSwitchback.js'
import {thirdDiningRoom} from './thirdDiningRoom.js'
import {fourthDiningRoom} from './fourthDiningRoom.js'

// The third and fourth canteens keep the footprints registered in
// westDirectory.js. The third has the rounded southern corners visible in
// the aerial reference; the fourth is a main block with a lower south annex.
// Local x points east, local z points south, and the entrances face north.
export const westCanteensPlan={
  third:{
    x:407,z:291,w:52,d:60,h:12.3,floors:3,floorHeight:4.1,corner:9,
    title:'第三饭堂',
    skylights:[[-15,-19,10,10],[13,-16,12,14],[13,4,12,14]],
    units:[[-6,-25,2.6,1.9],[0,-25,2.6,1.9],[-15,0,2.4,1.8],[2,12,2.4,1.8],[-21,-10,2.4,1.8],[21,-25,2.2,1.8]],
    ducts:[[-6,-22,10,.8],[4,-22,14,.8]],
    penthouse:[-19,14,5,7,2.6],
    tank:[19,14,1.1]
  },
  fourth:{
    x:69,z:289,w:36,d:46,h:8.44,floors:2,floorHeight:4.1,
    title:'第四饭堂',
    main:{z:-5,w:36,d:36,h:8.44},
    annex:{z:18,w:30,d:10,h:4.7},
    skylights:[[-7,-10,15,15]],
    units:[[5,-17,2.6,1.9],[5,-9,2.6,1.9],[5,-1,2.6,1.9],[5,7,2.6,1.9],[-14,7,2.4,1.8]],
    annexUnits:[[-8,18,2.4,1.8],[9,18,2.2,1.8]],
    ducts:[[3,-18,8,.8]],
    penthouse:[14.45,-12.74,6.5,8.2,2.36],
    tank:[16.46,-18.68,1.48],
    smallTank:[16.69,-21.95,.88]
  }
}

export const westDiningFloors=[.24,4.34]
// Posts and the small service enclosure are shared by the façade and
// collision model. Coordinates are local to the main dining room.
export const fourthArcade={
  posts:[
    ...[-17,-12,-5.8,5.8,12].map(x=>[x,-24.82]),
    ...[-24.82,-18.9,-12.65,-6.4,-.15,6.1,12.45].map(z=>[19.34,z])
  ],
  kiosk:[18.78,-18.16,1.56,3.04]
}
// The street furniture is set out in world coordinates along the two kerbs.
export const fourthVerge={
  bikes:[[90.29,267.84,.27],[90.37,268.71,.09],[90.31,269.56,.19],
    [90.42,271.49,-.26],[90.32,272.4,-.17],[79.98,262.25,1.25],[80.79,262.18,1.44]],
  beds:[[90.06,277.54,1.42,6.73,6],[83.94,261.98,3.75,1.65,3]],
  bollards:[[91.46,267.44],[91.46,270.8],[91.46,273.14],[79.48,261.31],[81.73,261.31]],
  lamps:[[90.08,273.57],[86.22,262.02]]
}
const vergeObstacles=[
  ...fourthVerge.beds,
  ...fourthVerge.bollards.map(([x,z])=>[x,z,.38,.38]),
  ...fourthVerge.lamps.map(([x,z])=>[x,z,.18,.18])
]
const vergeBikes=fourthVerge.bikes.map(([x,z,yaw])=>[x,z,yaw>1?.65:1.75,yaw>1?1.75:.65])
const [base,top]=westDiningFloors
const wall=.18,walker=.235
const plans=Object.values(westCanteensPlan)
for(const p of plans){
  p.north=-p.d/2
  p.south=p.main?p.main.z+p.main.d/2:p.d/2
  // Rotate the common stair half a turn. The lower flight starts on
  // the west side and the upper one returns north into the dining room.
  p.stair=hallSwitchback(-2.31,-p.south+(p.corner?.45:.05),base,top)
  p.room=p===westCanteensPlan.third?thirdDiningRoom:fourthDiningRoom
  p.porch=[[-2.34,-2,.01,1.17],[2,2.34,.01,1.17]]
  if(p.corner)p.porch.push([3.25,6.25,0,.68],[-4.54,-3.91,1.68,2.31],[3.91,4.54,1.68,2.31])
}

function inside(p,x,z,r){
  const w=p.w/2,c=p.corner
  if(Math.abs(x)>w-r||z>p.south-r||z<p.north+r)return false
  if(!c)return true
  return Math.hypot(Math.max(0,Math.abs(x)-w+c),Math.max(0,z-p.south+c))<=c-r
}
export function westDiningAt(x,z){
  for(const p of plans)if(inside(p,x-p.x,z-p.z,0))return p
  return null
}

const layouts=new Map()
function layout(p,level){
  const key=p.title+level
  if(layouts.has(key))return layouts.get(key)
  const walls=[]
  // Replay the same furniture plan without meshes. Navigation also runs
  // before scene creation (the destination picker and offline route tests).
  function solid(x,z,w,d){
    walls.push([x-w/2,x+w/2,z-d/2,z+d/2])
  }
  p.room({solid},level,westDiningFloors[level])
  const {w,north,south,corner,stair:s}=p
  // Keep the routing grid inside the south wall of the main block.
  const bounds=[[-w,w,south-wall+1e-6,p.d],[-w,w,north-1,north+.15]]
  if(corner){
    // Sample the walkable arc on each 20 cm row of the routing grid.
    // galleryRoutes pads rectangles again, including at the starting point.
    const radius=corner-wall-walker,pad=walker+1e-6
    for(let j=0;j<radius;j+=.2){
      const edge=w/2-corner+Math.sqrt(radius**2-j**2)+pad
      const z=south-corner+j+pad
      bounds.push([edge,w,z,south],[-w,-edge,z,south])
    }
  }
  const targets=new Map()
  const route=(start,x,z)=>{
    const id=x+','+z
    if(!targets.has(id)){
      const obstacles=[...walls,...bounds,[-2.07,2.07,-s.foot-.14,south]]
      targets.set(id,galleryRoutes(w/2-.22,p.d/2-.22,obstacles,{end:[x,z]},.265))
    }
    return targets.get(id)(start,'end')
  }
  const result={walls,route}
  layouts.set(key,result)
  return result
}

export function westDiningHeight(x,z,ground=0,r=walker,staticBikes=true){
  if(x>78-r&&x<92+r&&z>260-r&&z<282+r){
    const overlaps=([u,v,w,d])=>Math.abs(x-u)<w/2+r&&Math.abs(z-v)<d/2+r
    if(vergeObstacles.some(overlaps)||staticBikes&&vergeBikes.some(overlaps))return null
  }
  for(const p of plans){
    const u=x-p.x,v=z-p.z,dx=Math.abs(u),front=p.north-v
    if(p.main&&u> -p.w/2-r&&u<p.w/2+2.15+r&&front<2.5+r&&v<p.south+r&&(front>0||u>p.w/2)){
      const [a,b,w,d]=fourthArcade.kiosk
      if(Math.abs(u-a)<w/2+r&&Math.abs(v-b)<d/2+r)return null
      if(fourthArcade.posts.some(([i,j])=>Math.abs(u-i)<.23+r&&Math.abs(v-j)<.23+r))return null
    }
    if(dx>p.w/2+r||front>3+r||v>p.south+r)continue
    if(front>0){
      if(ground>base+.2)return null
      if(staticBikes&&!p.corner&&dx>=6.8-r&&dx<=11.7+r&&front>=.59-r&&front<=2.48+r)return null
      if(p.porch.some(([a,b,c,d])=>u>=a-r&&u<=b+r&&front>=c-r&&front<=d+r))return null
      if(p.corner&&u>4.45&&u<6.41&&front<1.6)return base
      if(dx<=4.45&&front<=2.4){
        if(front<r+.16&&dx>2-r)return null
        return front>2?.08:front>1.6?.16:base
      }
      if(front<r+.12)return null
      continue
    }
    const level=ground>(base+top)/2?1:0
    const doorway=!level&&dx<=2-r&&v<p.north+1
    // Clear the unused corners of the rectangular campus footprint.
    if(p.corner&&!level&&v>p.south-p.corner&&dx>p.w/2-p.corner&&!inside(p,u,v,-r-.24))return 0
    if(!doorway&&!inside(p,u,v,r+wall))return null
    const s=p.stair
    const stair=switchHeight(s,-u,-v,ground,r)
    if(stair!==undefined)return stair
    if(dx<2.07+r&&v>-s.z-r-.1)return null
    if(Math.abs(ground-westDiningFloors[level])>.26)return null
    for(const [l,h,a,b] of layout(p,level).walls)
      if(u>=l-r&&u<=h+r&&v>=a-r&&v<=b+r)return null
    return westDiningFloors[level]
  }
}

// For ascent mirror the two flights and the heights. This works even
// when a route is requested from the middle of the shared landing.
function indoorRoute(p,start,tx,tz,level){
  const s=p.stair,goal=westDiningFloors[level],path=[]
  let x=start.x-p.x,z=start.z-p.z,h=start.ground??base
  function go(u,v,y){
    if(Math.hypot(u-x,v-z)>.001)path.push([p.x+u,p.z+v,y])
    x=u;z=v;h=y
  }
  function aisle(u,v,floor){
    const points=layout(p,floor).route([x,z],u,v)
    if(!points)return false
    for(const q of points)go(...q,westDiningFloors[floor])
    return true
  }
  const side=level?-1:1
  const onFlight=Math.abs(x)<2.07&&z>=-s.foot
  if(!onFlight&&Math.abs(h-goal)>.15){
    const aligned=Math.abs(x-side*s.w/4)<.4&&z>=-s.foot-1.25
    // Step away from the railing before routing across to the other lane.
    if(!aligned&&Math.abs(x)<2.35&&z>-s.foot-.42)go(x,-s.foot-1.25,h)
    if(!aligned&&!aisle(side*s.w/4,-s.foot-1.25,1-level))return
    go(side*s.w/4,-s.foot,h)
  }
  if(onFlight||Math.abs(h-goal)>.15){
    const flip=y=>level?top+base-y:y
    const turns=descendSwitchback(s,-side*x,-z,flip(h))
    // A recalculation on the returning lane must not send the walker
    // back to the middle of the half landing.
    if(-side*x>.55&&-z>=s.turnZ&&-z<=s.bend)turns.splice(0,2)
    for(const [a,b,y] of turns)go(-side*a,-b,flip(y))
  }else if(Math.abs(x)<2.07&&z>-s.foot-.42)go(x,-s.foot-1.25,goal)
  if(aisle(tx,tz,level))return path
}

export function westDiningRoute(start,goal){
  const p=westDiningAt(start.x,start.z)
  if(!p||westDiningAt(goal.x,goal.z)!==p)return
  return indoorRoute(p,start,goal.x-p.x,goal.z-p.z,goal.ground===top?1:0)
}

export function westDiningExit(start){
  const p=westDiningAt(start.x,start.z)
  if(!p)return
  const {x,z,north}=p,front=z+north
  const atDoor=start.z<=front+1.2&&Math.abs(start.x-x)<2&&start.ground<=base
  const path=atDoor?[]:indoorRoute(p,start,0,north+1.2,0)
  if(!path)return
  path.push([x,front,base],[x,front-1.6,base],[x,front-2,.16],[x,front-2.4,.08],[x,front-3,0])
  return path
}
