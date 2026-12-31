import {crossingHeight} from './eastGrade.js'
import {hillHeight} from './sportsPlan.js'

// Sample solid ground only. Bridges, roofs and their open undersides are
// handled by the scene sweep, independent of the player's current floor.
export function flightGround(x,z){
  return crossingHeight(x,z)||hillHeight(x,z)
}

// A level camera arm can run into a bank, even when the drone is clear.
// Stop on the near side of the first rise along the unobstructed segment.
export function traceTerrain(start,delta,limit){
  const steps=Math.max(1,Math.ceil(Math.hypot(delta.x,delta.z)*limit/.5))
  const clear=t=>start.y+delta.y*t>=flightGround(start.x+delta.x*t,start.z+delta.z*t)+.12
  for(let i=1;i<=steps;i++){
    let hi=limit*i/steps
    if(clear(hi))continue
    let lo=limit*(i-1)/steps
    for(let j=0;j<10;j++){
      const mid=(lo+hi)/2
      if(clear(mid))lo=mid
      else hi=mid
    }
    return lo
  }
  return limit
}
