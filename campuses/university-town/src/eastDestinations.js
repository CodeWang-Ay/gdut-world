import {junctions,nearestLane} from './campusPlan.js'
import {northSpots,northRoute,northAt} from './northDormPlan.js'
import {splitSpots,splitDoorSpot,splitRoute,splitAt} from './splitDormPlan.js'

const starts=[...northSpots,...splitSpots,splitDoorSpot]

export function eastDestination(spot){
  const start=starts.find(s=>s.viewId===spot?.viewId)
  if(!start)return
  // Reverse the street and entrance legs of the exit. East 9 and 10
  // share the same courtyard road but enter from opposite sides.
  const exit=northRoute(start)??splitRoute(start)
  const street=exit.at(-1).slice(0,2),entry=exit.at(-2).slice(0,2)
  const {s}=nearestLane(...street)
  const key=s.x<s.u?s.b:s.a
  const trail=[junctions[key],street,entry]
  if(start.ground){
    // For the bridge between East 12 and 13, use the building where
    // the exit actually descends to the ground floor.
    const hall=exit.at(-3)
    const row=northAt(...hall)??splitAt(...hall)
    return {key,x:entry[0],z:entry[1],ground:0,trail,via:row.name+' · 一楼入口'}
  }
  const {x,z}=start
  trail.push([x,z])
  return {key,x,z,ground:0,trail,via:''}
}
