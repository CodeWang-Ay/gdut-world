import {CubicBezierCurve,Vector2} from 'three'
import {teachingNodes} from './teachingRoads.js'

export const crossingName='世界的十字路口'
const [cx,cz]=teachingNodes.art
const [westX,westZ]=teachingNodes.libWest
// Local +Z follows 挑战路 away from each junction. At the library this
// axis points north, and both arms of the through road are level.
export const libraryJunction={west:29,east:35,north:36,brickEnd:westZ-16}
const cycleStart=cz+50,cycleEnd=westZ-libraryJunction.north
export const challengeTracks=[[-16.5,-13.25],[15,18.15]].map(([l,r])=>
  [cx+l,cycleStart,cx+r,cycleEnd,.095])

// The blue cycle lanes bound the same two curves at both ends of 挑战路.
// Share the control points with the asphalt and cycle lane paint.
function turnEdge(a,b,c,d){
  const curve=new CubicBezierCurve(...[a,b,c,d].map(([x,z])=>new Vector2(Math.abs(x),z)))
  const points=curve.getPoints(16)
  // The inside kerb is convex. A probe clears it if it lies on the road
  // side of any edge by at least its radius. Cache the unit normals.
  const edges=points.slice(1).map((p,i)=>{
    const start=points[i],tangent=p.clone().sub(start).normalize()
    return {x:start.x,z:start.y,nx:-tangent.y,nz:tangent.x}
  })
  return {start:a,end:d,out:`C${b} ${c} ${d}`,back:`C${c} ${b} ${a}`,edges}
}
export const westTurn=turnEdge([-6.5,16],[-6.5,8],[-12.8,4.1],[-19,3.8])
export const eastTurn=turnEdge([6.5,16],[6.5,9.95],[12.8,5.15],[18.2,5.15])
export function challengeKerb(x,z){
  const library=z>(cz+westZ)/2
  const v=library?westZ-z:z-cz
  const u=x-(library?westX:cx)
  const turn=u<0?westTurn:eastTurn,side=Math.abs(u)
  if(v<0||v>turn.start[1]||side>Math.abs(turn.end[0]))return
  let distance=-Infinity,normal
  for(const edge of turn.edges){
    const d=(edge.x-side)*edge.nx+(edge.z-v)*edge.nz
    if(d>distance){distance=d;normal=edge}
  }
  return {distance,nx:u<0?-normal.nx:normal.nx,nz:library?-normal.nz:normal.nz}
}

export const atCrossing=(x,z)=>Math.abs(x-cx)<25&&Math.abs(z-cz)<21
export const crossingStart={area:'campus',x:cx+1.85,z:cz+19.6,ground:0,yaw:.075,pitch:-.145,label:crossingName}
export const crossingView={title:crossingName,x:cx+1,z:cz+1.8,d:86,pitch:-Math.PI/2,yaw:0}

// Keep the regular street kit at the ends of the four approaches. Bounds
// correspond to the edges of the custom surfacing, including the sloping west arm.
export function crossingTrim({a,b,start,end,length}){
  if(a==='art')return [b==='art2'?50:42,end]
  if(b==='art')return [start,a==='under'?length:42.09]
  if(a==='libWest')return [libraryJunction.east,end]
  if(b==='libWest')return [start,a==='mid'?libraryJunction.north:libraryJunction.west]
  return [start,end]
}
export function crossingReserve(x,z){
  const north=westZ-z
  if(north>0&&north<libraryJunction.north+5.5&&
    (Math.abs(x-westX)<19||north<11&&x>westX-libraryJunction.west&&x<westX+libraryJunction.east))return true
  const u=x-cx,v=z-cz
  return v>=-43&&v<=3&&u> -33&&u<34 || v>3&&v<51&&u> -31&&u<24 ||
    u>=-54&&u<=-30&&v>2&&v<25
}

// Shared paint, mesh and tyre contact profile, relative to the road centre.
// Each side slopes up to the 6 cm plateau. The north arm stays level.
export const tableRise=.06,rampLength=.54,tableDepth=1.23
const table=(x,z,width,angle)=>({x,z,width,angle,c:Math.cos(angle),s:Math.sin(angle)})
const challengeTable=table(0,17.87,11.95,0)
export const speedTables=[
  challengeTable,table(23.05,0,9.53,-Math.PI/2),table(-23.55,-1.49,9.25,Math.PI/2+.064)
]
export const libraryTables=[
  challengeTable,table(23.05,.47,8.55,-Math.PI/2),table(-23.55,0,6.95,Math.PI/2)
]

// Local +Z follows 创新大道 south. Two metres of pavement separate the
// eastern kerb from the foot of the stairs up to 综合楼.
const [avenueX,avenueZ]=teachingNodes.lane3
const length=teachingNodes.collegeStair[1]-avenueZ
export const lakeDrive={
  x:avenueX,z:avenueZ,length,
  bounds:[-7.65,0,14.15,length],
  slabs:[[-7.65,0,-4.5,length,.095],[-4.5,0,4.5,length,.044],[4.5,0,6.5,length,.095]],
  tables:[table(0,teachingNodes.hallEntry[1]-avenueZ-7,8.9,0)]
}

function tableLift(u,v,tables){
  for(const t of tables){
    const dx=u-t.x,dz=v-t.z
    const edge=Math.min(t.width/2-Math.abs(dx*t.c+dz*t.s),tableDepth-Math.abs(dz*t.c-dx*t.s))
    if(edge>0)return tableRise*Math.min(1,edge/rampLength)
  }
  return 0
}
export function crossingLift(x,z){
  if(z>=avenueZ&&z<=avenueZ+length)return tableLift(x-avenueX,z-avenueZ,lakeDrive.tables)
  const library=Math.abs(z-westZ)<=20
  const u=x-(library?westX:cx),v=library?westZ-z:z-cz
  if(Math.abs(u)>32||Math.abs(v)>20)return 0
  return tableLift(u,v,library?libraryTables:speedTables)
}
