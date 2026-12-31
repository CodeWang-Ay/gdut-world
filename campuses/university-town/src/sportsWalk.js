import {libraryRamp,walkingPaths} from './campusLinks.js'
import {atSport,hillGates,courtBanks,westApproach,eastApproach} from './sportsPlan.js'
import {fields} from './hoopsCourt.js'

const [b,c]=fields
const east=c.x+c.width/2,west=b.x-b.width/2,passage=(east+west)/2
const bWest=[west,b.gates.west],cEast=[east,c.gates.east],cAisle=[c.x,c.gates.east]
const onCourt=(p,field)=>Math.abs(p.x-field.x)<=field.width/2&&p.z>=field.northFence&&p.z<=field.south
function clear(p,x,z,walk){
  const n=Math.ceil(Math.hypot(p.x-x,p.z-z)/.32)
  for(let i=1;i<=n;i++){
    if(!walk(p.x+(x-p.x)*i/n,p.z+(z-p.z)*i/n))return false
  }
  return true
}
// Join an aisle before crossing a row of benches or basketball supports.
function throughGate(p,field,gate,walk){
  const {x,z}=field
  if(clear(p,...gate,walk))return [gate]
  if(clear(p,x,z,walk))return [[x,z],gate]
  for(const q of [[p.x,z],[x,p.z],[p.x-2,z],[p.x+2,z],[x,p.z-2],[x,p.z+2]]){
    if(clear(p,...q,walk))return [q,[x,z],gate]
  }
  return [[x,z],gate]
}

// C's east gate leads between two rows of baskets. Stay in that aisle
// up to the central walkway instead of cutting diagonally through the posts.
export function sharedCourtPath(p,key,walk){
  if(key!=='b'&&key!=='c')return
  const toB=key==='b',from=toB?c:b,to=toB?b:c
  const [out,into]=toB?[cEast,bWest]:[bWest,cEast]
  const tail=[[passage,into[1]],into,toB?[b.x,b.z]:cAisle]
  if(onCourt(p,from)){
    const exit=toB
      ? (clear(p,...cEast,walk)?[cEast]:[...throughGate(p,c,cAisle,walk),cEast])
      : throughGate(p,b,bWest,walk)
    return [...exit,[passage,out[1]],...tail]
  }
  if(p.x>east&&p.x<west&&p.z>=cEast[1]-3&&p.z<=bWest[1]+3){
    // Finish the short flight before turning towards the opposite gate.
    if(Math.abs(p.z-out[1])<3&&(toB?p.x<passage-1:p.x>passage+1))
      return [[passage,out[1]],...tail]
    if(Math.abs(p.z-into[1])<1.1)tail.shift()
    return tail
  }
  // Navigation is recalculated as soon as the walker steps inside C.
  if(!toB&&onCourt(p,c)&&p.x>c.x&&Math.abs(p.z-cEast[1])<3&&clear(p,...cAisle,walk))return [cAisle]
  // Approach the foot of the main ramps head-on. The generic last leg
  // from a nearby street would otherwise cut diagonally through a rail.
  const gate=toB?[b.x+b.width/2,b.z]:[c.x,c.south]
  const run=toB?courtBanks[0].runs[1]:courtBanks[1].runs[3]
  const along=toB?p.x-gate[0]:p.z-gate[1],side=toB?p.z-b.z:p.x-c.x
  if(along>0&&along<run+15&&Math.abs(side)<18){
    const end=[gate,[to.x,to.z]]
    if(Math.abs(side)>2.25){
      const lane=Math.max(along,run+1.7)
      end.unshift(toB?[gate[0]+lane,b.z]:[c.x,gate[1]+lane])
    }
    return end
  }
}

// The northern flights serve the library approach. Enter the south track
// through A, staying between the columns of hoops all the way to its gate.
export function sportsPaths(junctions,spot){
  const north=[junctions.canopy,[922,664],[922,675],[922,687]]
  // Leave room for the two players practising in the northern half.
  const {a,mini,south}=hillGates
  const aisle=spot.x+6.9
  const court=[...north,[a[0],687],a,[a[0],702],[aisle,702],[aisle,spot.z]]
  return {
    a:[...court,[spot.x,spot.z]],
    mini:[...north,[mini[0],687],mini,[mini[0],696],[932,710],[939,743]],
    southTrack:[...court,[aisle,784],[south[0],784],south,[south[0],795],[891,811],[891,888],[899,888]]
  }
}

export function sportsWalks(trails,junctions){
  const {join,directions}=walkingPaths(128)
  for(const trail of Object.values(trails))join(trail)
  const westRoad=junctions?.afield??trails.a[0]
  if(junctions)join([westRoad,...westApproach,[hillGates.south[0],hillGates.west[1]],[hillGates.south[0],784]])
  join([[hillGates.mini[0],687],...libraryRamp])
  // Cross the wider central row behind the players on the western court.
  const spot=trails.a.at(-1)
  join([spot,[spot[0],743],[850,743]])
  // A player behind a goal needs a path around its net before going
  // back to the gate. All these links remain inside their own fence.
  join([trails.mini.at(-1),[939,785],[972,785]])
  join([[891,811],[972,811],[972,888],[972,951],[891,951],[891,888]])
  join([[972,811],[972,hillGates.east[1]],...eastApproach])
  join([[891,951],[878,951]])
  join([trails.southTrack.at(-1),[972,888]])
  const routes={libraryGate:directions(libraryRamp[1])}
  for(const [key,trail] of Object.entries(trails))routes[key]=directions(trail.at(-1))
  const exit=directions(trails.a[0]),westExit=directions(westRoad)
  return function route(p,key,walk){
    if(junctions&&key!=='b'&&onCourt(p,b)){
      return [...throughGate(p,b,[b.x+b.width/2,b.z],walk),junctions.b]
    }
    if(junctions&&key!=='c'&&onCourt(p,c)){
      return [...throughGate(p,c,[c.x,c.south],walk),junctions.c]
    }
    // The diagonal road passes below the landing. Hand navigation back
    // to the road there so westbound walkers do not turn back uphill.
    const north=p.z>662&&p.z<688&&Math.abs(p.x-922)<4
    const rim=p.z>=684&&p.z<696&&p.x>911&&p.x<997.5
    const west=p.x>838&&p.x<=hillGates.west[0]&&Math.abs(p.z-hillGates.west[1])<4
    const [lakeX,lakeZ]=eastApproach.at(-1)
    if(key==='southTrack'&&p.x>=hillGates.east[0]&&p.x<=lakeX&&Math.abs(p.z-lakeZ)<6)
      return routes.southTrack(p,walk)
    if(!north&&!rim&&!west&&!atSport('a',p.x,p.z)&&!atSport('mini',p.x,p.z)&&!atSport('south',p.x,p.z))return
    const toWest=west||((key==='b'||key==='c')&&!north&&!rim&&!atSport('mini',p.x,p.z))
    return (routes[key]||(toWest?westExit:exit))(p,walk)
  }
}
