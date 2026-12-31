import {junctions} from './campusPlan.js'
import {bridgeExit} from './engineeringBridge.js'
import {spineExit,spinePortals} from './academicSpine.js'
import {labExit,labEastPortals} from './labBridge.js'
import {collegeEntrances,recessedEntries} from './collegeEntrances.js'
import {computerAxis,computerViews,courtStart} from './computerPlan.js'

// Both approaches start at the lakeside stair. Turn back across the
// upper terrace for 工二 or continue south between the courts for 工一.
function plazaTrail({viewId,x,z,ground:y}){
  const trail=[
    [...junctions.hallEntry,0],[1258,940,0],[1258,942,0],
    [1258,947.2,y/2],[1258,948.8,y/2],[1258,954,y],
    [1258,958,y],[1263.55,958,y]
  ]
  if(viewId===collegeEntrances.工二.viewId){
    return [...trail,[1263.55,945.5,y],[1282,945.5,y],[1282,z,y],[x,z,y]]
  }
  trail.push([1263.55,computerAxis,y],[1297.75,computerAxis,y])
  if(viewId==='computer-garden'){
    // Follow the central aisle past the core before turning behind the beds.
    const turn=courtStart+1.6
    trail.push([turn,computerAxis,y],[turn,z,y])
  }
  trail.push([x,z,y])
  return trail
}

function northHallTrail(target){
  // Reverse the real descent to retain each riser run and level landing.
  const stairs=bridgeExit(target).reverse()
  return [[...junctions.qCross,0],[stairs[0][0],junctions.qCross[1],0],
    ...stairs,[target.x,target.z,target.ground]]
}

// Resolve by viewId so callers may use a search entry without coordinates.
export function collegeDestination(spot){
  const id=spot?.viewId
  if(id===collegeEntrances.综合楼.viewId){
    // The lift needs a manual floor selection. Stop in front of its doors.
    const key='auto',x=1224,z=junctions[key][1]
    return {key,x,z,ground:0,trail:[junctions[key],[x,z]],via:'综合楼一楼电梯厅'}
  }
  const target=[...Object.values(collegeEntrances),...computerViews].find(s=>s.viewId===id)
  if(!target)return
  const {x,z,ground}=target
  if(recessedEntries.includes(target)||labEastPortals.some(p=>target===collegeEntrances[p.key])){
    // A recessed landing is reached through the building's centre aisle.
    const science=target===collegeEntrances.理学院东
    const start=target.approachX??x
    const path=(science?spineExit:labExit)({x:start,z,ground}).reverse()
    if(start!==x)path.push([start,z,ground])
    path.push([x,z,ground])
    const key=science?'eng6':path[0][1]<z?'road4':'eng10'
    if(!science)path.unshift([...junctions[key],0])
    return {key,x,z,ground,trail:path,via:''}
  }
  if(target===collegeEntrances.实四||target===collegeEntrances.工一东||spinePortals.some(p=>target===collegeEntrances[p.key])){
    // Use the staircase selected by the actual exit path.
    const trail=[...spineExit(target).reverse(),[x,z,ground]]
    const key=trail[0][1]===junctions.road3[1]?'road3':'eng6'
    return {key,x,z,ground,trail,via:''}
  }
  const northHall=target===collegeEntrances.工四||target===collegeEntrances.工三||target===collegeEntrances.工三门||target===collegeEntrances.工三厅
  return {key:northHall?'qCross':'hallEntry',x,z,ground,via:'',
    trail:northHall?northHallTrail(target):plazaTrail(target)}
}
