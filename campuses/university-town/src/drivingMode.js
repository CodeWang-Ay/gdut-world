import {roamStore} from './raidInstance.js'
import {segments,project,ringTravelAt,nearestLane} from './campusPlan.js'
import {onRing,ringPoint,deckSections} from './ringDeck.js'
import {poolDrive} from './poolDrive.js'
import {crossingHeight} from './eastGrade.js'
import {flowerHeight} from './flowerBridge.js'

import {drivingControls} from '../../../packages/vehicles/driving.js'

// Use the same direction and side of a divided road for mounting and recovery.
export function roadPose(p,road){
  const {x,z,s}=road.s.perimeter?ringTravelAt(road.s,p.x,p.z):road
  let yaw=Math.atan2(s.u-s.x,s.v-s.z)
  if(s.side?s.side>0:Math.cos(p.yaw-yaw)<0)yaw+=Math.PI
  return {x,z,yaw}
}

function* returnPoints(p){
  // A road below a flyover can be closer in plan view than the current lane.
  if(onRing(p.x,p.z,p.ground)){
    const lane=nearestLane(p.x,p.z,p.ground),{s}=lane
    const east=p.z>=lane.z
    const axis=Math.max(deckSections[0][0],Math.min(lane.x,deckSections.at(-1)[0]))
    const [x,z,ground]=ringPoint(axis,east?8:-8)
    yield {x,z,ground,yaw:Math.atan2(s.x-s.u,s.z-s.v)+(east?0:Math.PI)}
    return
  }
  if(poolDrive(p.x,p.z,p.ground)!=null){
    yield {x:Math.min(p.x,657),z:555.75,ground:p.ground,yaw:Math.PI/2}
    return
  }
  // A projection may hit a closed barrier or an obstructed dead end. Try
  // nearby positions on the same street before looking farther afield.
  const roads=segments.filter(s=>s.width>=3).map(s=>({...project(p.x,p.z,s),s}))
  roads.sort((a,b)=>a.d-b.d)
  for(const road of roads){
    // Stay near the closest street even if an entire junction is blocked.
    if(road.d>roads[0].d+80)break
    const pose=roadPose(p,road)
    for(const offset of [0,4,-4,9,-9]){
      const x=pose.x+offset*Math.sin(pose.yaw),z=pose.z+offset*Math.cos(pose.yaw)
      yield {x,z,yaw:pose.yaw,ground:crossingHeight(x,z)||flowerHeight(x,z)}
    }
  }
}

export function drivingMode(rides,roadCar,offroadCar,align,store=roamStore){
  function* aligned(p){
    for(const point of returnPoints(p)){
      align(point)
      yield point
    }
  }
  return drivingControls(rides,roadCar,offroadCar,aligned,store)
}
