import {positionOf} from './departure.js'
import {nearCampusGate,southGate} from './campusGates.js'

// Stairs and stacked floors can have identical x/z coordinates. Use the
// same collision and height tolerance as the game's saved departure point.
export function canStand(point,walkHeight){
  const floor=walkHeight(point.x,point.z,point.ground)
  return Number.isFinite(floor)&&Math.abs(floor-point.ground)<=.3
}

export function universityTravel({start,walkingPoint,previous,walkHeight,blocked}){
  function safePoint(p){
    const point=positionOf(p)
    return point&&canStand(point,walkHeight)?point:null
  }
  return {
    enter(mode,state){
      // A saved dorm room has to be prepared before its floor can be tested.
      // The game performs that final check in arriveAtHomeOrPin.
      const resume=mode==='resume'?positionOf(state):undefined
      start(mode==='opening'?state:mode==='overview'?'atlas':'southGate',resume)
    },
    snapshot(){
      return safePoint(walkingPoint())??safePoint(previous())
    },
    blocked,
    nearGate(){
      const p=walkingPoint()
      return !!p&&Math.abs(p.ground)<.3&&nearCampusGate(p.x,p.z)===southGate&&!blocked()
    }
  }
}
