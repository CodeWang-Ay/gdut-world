import {westEastPostBlocked} from './westEastPost.js'
import {gateLockers} from './gateLockers.js'
import {northeastPostBlocked} from './northeastAccess.js'
import {driveAxis} from './techPlan.js'
import {entrance,eastGates,eastWestGate,northeastGate} from './eastGatePlan.js'

// The canal crossing and the lane beside 三饭 lead to streets already
// inside the playable area. The sports gate faces the median obliquely.
export const westWestGate=entrance('westWestGate','西门','大学城广美路',[36.5,252],0,-1,0,'west')
export const westEastGate=entrance('westEastGate','东门','往中环西路',[469,245-15/27],1,27,0,'west')
export const northwestGate=entrance('northwestGate','西北门','大学城中环西路',[482,389],20,-22,0,'culture')
// The last metres of these avenues meet the outside road beyond the fence.
export const academicGate=entrance('academicGate','东门','大学城广工一路',[1708,647],0,1,18,'teaching')
export const southGate=entrance('southGate','南门','大学城外环西路',[driveAxis,1204],-1,0,14,'leisure',7.5)
// Outside the west pier, between the end of the zebra crossing and the fence.
export const southPylon={t:12,d:-13.5,width:1.22,height:8,depth:.49}
// Arrive from outside on first entry.
const [x,z]=southGate.world(0,-12)
export const southArrival={area:'campus',label:southGate.label,x,z,ground:0,yaw:0,pitch:.117}
export const campusGates=[...eastGates,westWestGate,westEastGate,northwestGate,academicGate,southGate]

export function nearCampusGate(x,z){
  return campusGates.find(g=>Math.hypot(x-g.center[0],z-g.center[1])<14)
}

const exits=campusGates.filter(g=>g.depth>0)
export function atGatePassage(x,z,r){
  return exits.some(g=>{
    const [t,d]=g.local(x,z)
    // Paved forecourt up to the two shelters and the registration table.
    if(g===northeastGate&&d<=0&&d>=-8.22+r&&t> -g.half-3.18+r&&t<g.half+5.43-r)return true
    // Join the two pavements at the grass corner around the name sign.
    if(g===southGate&&t>g.half&&t<southPylon.t+2.5-r&&
      d>southPylon.d-4.5+r&&d<southPylon.d+2-r)return true
    return Math.abs(t)<g.half-.8-r&&d<=1&&d>=-g.depth-2+r
  })
}

export function campusGateObstacle(x,z,r){
  for(const g of campusGates){
    const lockers=gateLockers[g.key],range=(lockers?.range??20)+r
    if(Math.abs(x-g.center[0])>range||Math.abs(z-g.center[1])>range)continue
    const [t,d]=g.local(x,z),a=Math.abs(t),h=g.half
    if(lockers?.blocked(t,d,r))return true
    if(g===northeastGate){
      if(northeastPostBlocked(t,d,r))return true
      continue
    }
    if(g===westEastGate){
      if(westEastPostBlocked(t,d,r))return true
      continue
    }
    if(g===southGate&&Math.abs(t-southPylon.t)<southPylon.width/2+r&&
      Math.abs(d-southPylon.d)<southPylon.depth/2+r)return true
    if(Math.abs(a-h)<.7+r&&Math.abs(d)<.78+r)return true
    if(Math.abs(a-(h-.38))<.18+r&&d>0&&d<3.15+r)return true
    if(g!==southGate&&Math.abs(t-h-2.18)<1.5+r&&Math.abs(d-1.72)<1.44+r)return true
    if(a>h-r&&a<(g===eastWestGate?19:h+4)+r&&Math.abs(d)<.34+r)return true
  }
  return false
}
