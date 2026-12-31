import {junctions,nearestLane} from './campusPlan.js'
import {STOREY,FIFTH} from './eastPaths.js'
import {westRows,westCourtRows,westCourtLinks,westAt,westDeckAt,nearestWestEnd} from './westDormPlan.js'

const [westTen,westEleven]=westRows
const westCross=westCourtLinks.find(a=>a.west)
// Street viewpoint, separate from indoor destinations with stair routes.
export const west14FrontSpot={viewId:'west14',label:'西十四 · 临街外立面',
  area:'campus',firstPerson:true,x:62,z:216.6,ground:0,yaw:-.84,pitch:.32}

export const westStarts=[
  {viewId:'west-bridge',label:'西十 → 西十一 → 西十二 · 二楼天桥',
    x:westTen.X(westTen.terrace),z:westTen.n+1.3,ground:STOREY,yaw:0,pitch:-.075},
  {viewId:'west11-532',label:'西十一 · 532 四人寝门前',
    x:westEleven.x,z:westEleven.Z(9.94),ground:FIFTH,yaw:0,pitch:-.07},
  {viewId:'west-3f',label:'西七 → 西一 · 三楼天桥',
    x:westCross.left+1.3,z:(westCross.north+westCross.south)/2,ground:westCross.deck,yaw:-Math.PI/2,pitch:-.1},
  {viewId:'west9-332',label:'西九 · 332 四人寝门前',
    x:westCourtRows[8].x,z:westCourtRows[8].Z(9.94),ground:westCourtRows[8].deck,yaw:0,pitch:-.07},
  ...westCourtRows.map((b,i)=>({viewId:'west'+(i+1),label:b.name+' · 一楼'+b.stairs[1].name,
    x:b.X(b.stairs[1].center+.85),z:b.Z(b.stairs[1].up),ground:0,yaw:Math.PI/2,pitch:.015})),
  ...westRows.map((b,i)=>({viewId:'west'+(10+i),label:b.name+' · 一楼中梯',
    x:b.X(1),z:b.Z(b.stairs[1].up),ground:0,yaw:Math.PI/2,pitch:.015}))
].map(spot=>({...spot,area:'campus'}))

export function westDestination(spot){
  const start=westStarts.find(s=>s.viewId===spot?.viewId)
  if(!start)return
  const {x,z,ground}=start
  const b=westAt(x,z)??nearestWestEnd(westDeckAt(x,z,ground),x,z)
  // Approach from the east gate without first walking past the signed entrance.
  const street=b.road.slice(0,2)
  const {s}=nearestLane(...street)
  const key=s.x<s.u?s.b:s.a
  const trail=[junctions[key],street,[b.x,b.entryZ]]
  if(ground)return {key,x:b.x,z:b.entryZ,ground:0,trail,via:b.name+' · 一楼入口'}
  // Cross the south gallery before turning north, clear of the stair flights.
  const south=b.galleries[1]
  trail.push([b.x,south],[x,south],[x,z])
  return {key,x,z,ground:0,trail,via:''}
}
