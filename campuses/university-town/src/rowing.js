import {MathUtils} from 'three'
import {berths,dockHeight,boardingPlace} from './rowingDock.js'
import {bridgeBlocksBoat,lakeArches} from './inletBridges.js'
import {fitsLake} from './rowingWater.js'
import {fountainSite} from './lakeFountain.js'
import {buildRowingController} from './rowingController.js'
import {westDocks,westWater,westBoarding,westFits} from './westLake.js'
import {course} from '../../../packages/vehicles/rowingCourse.mjs'
import {libraryBoarding,libraryDock} from './libraryDock.js'

// Lower the chase camera before either the bow or the trailing camera
// reaches a vault. Shorten the boom on oblique approaches.
function bridgeCamera(p,sx,sz){
  let distance=5.75,clear=1
  if(p.z>1075||p.z<861){
    let gap=Infinity
    for(const b of lakeArches)gap=Math.min(gap,
      Math.hypot(Math.max(0,Math.abs(b.along(p.x,p.z))-b.half),b.side(p.x,p.z)))
    clear=MathUtils.smoothstep(gap,8,14)
    if(gap<9){
      for(let d=.5;d<=6;d+=.25){
        if(!bridgeBlocksBoat(p.x+sx*d,p.z+sz*d,.18))continue
        distance=Math.min(distance,d-.45)
        break
      }
    }
  }
  return {distance,clear}
}

const westCourse=course(...westDocks,[
  [205,432],[179,446],[154,453],[132,442],[109,423],[94,405],[78,382],[68,364],[57,347]
])
const bridgeName='湖上栈桥'
// Slip 04 faces a separate bay. The low boardwalk has no navigable arch.
export const southBerths=[...berths.map(b=>b.yaw===Math.PI?{...b,localOnly:true}:b),libraryDock]
const southCourses=berths.slice(0,3).map(b=>course({...b,name:bridgeName},libraryDock,[
  [b.x,1065],[1158,1044],[1160,1026],[1160,990],[1170,942],
  [1146,878],[1130,852],[1115,829]
]))

export function buildRowing(scene,night){
  const south=buildRowingController(scene,night,{
    berths:southBerths,stations:southBerths.map(b=>b.name??bridgeName),dockHeight,
    boardingPlace:p=>libraryBoarding(p)?berths.length:boardingPlace(p),
    fitsLake,water:fountainSite.y,dockCenter:{x:1124,z:950},bridgeCamera
  })
  const west=buildRowingController(scene,night,{
    berths:westDocks,stations:westDocks.map(d=>d.name),water:westWater,
    boardingPlace:westBoarding,fitsLake:westFits,dockCenter:{x:131,z:385}
  })
  west.fleet.name='西湖 · 手划船'
  // Each lake has its own water level, wake and collision outline. Only the
  // south fleet belongs in the south lake reflection pass.
  let current=south
  function select(p){
    if(!current.active)current=westBoarding(p)>=0?west:south
    return current
  }
  function status(p){
    if(!current.active)return ''
    if(current.returning)return '正在返航，操作船桨可取消'
    const landing=current.landingAt(p)
    if(landing)return '已到'+landing+'，可下船或掉头'
    // Once a player rows away from the far dock without landing, point
    // back to their original slip rather than to the boat they just passed.
    if(current===west)return westCourse(p,(current.slot===1)!==current.visited)
    const origin=southBerths[current.slot]
    if(origin.localOnly)return '西湾游船 · 原码头往返'
    const fromLibrary=origin===libraryDock
    return southCourses[fromLibrary?1:current.slot](p,fromLibrary!==current.visited)
  }
  return {
    fleet:south.fleet,status,
    prepare(p,time){south.prepare(p,time);west.prepare(p,time)},
    action:(p,show,message)=>select(p).action(p,show,message),
    board:p=>select(p).board(p),
    reset:()=>current.reset(),step:(...args)=>current.step(...args),
    view:(...args)=>current.view(...args),toggleView:()=>current.toggleView(),
    get location(){return current===west?'西湖 · 划船':'南湖 · 划船'},
    get lastLanding(){return current.lastLanding},
    get active(){return current.active},get returning(){return current.returning},
    get firstPerson(){return current.firstPerson},get speedLimit(){return current.speedLimit},
    get label(){return current.label},get gear(){return current.gear},
    get braking(){return current.braking},get speed(){return current.speed}
  }
}
