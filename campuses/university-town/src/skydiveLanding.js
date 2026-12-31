import {inPond,inside,ponds} from './campusPlan.js'
import {fountainSite} from './lakeFountain.js'
import {flightGround} from './flightTerrain.js'

// Sample the terrain even where a walker would be blocked. Buildings and
// other elevated obstacles are swept separately during the descent.
export function skydiveGround(campus,x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z))return 0
  const terrain=flightGround(x,z)
  const ground=campus.walkHeight(x,z,terrain)
  if(Number.isFinite(ground))return ground
  if(inPond(x,z))return inside(x,z,ponds[0])?fountainSite.y:.035
  return terrain
}

const steps=[[.5,0],[-.5,0],[0,.5],[0,-.5]]

// This is the position for resuming the walk. Score the original contact
// before moving the player out of water, trees or inaccessible roofs.
export function resolveSkydiveLanding(campus,world,{x,y,z,yaw}){
  const pose=(x,z,ground)=>({area:'campus',x,z,ground,yaw:Number.isFinite(yaw)?yaw:0,pitch:-.16})
  const fallback=()=>pose(748,528,.057)
  if(!Number.isFinite(x)||!Number.isFinite(z))return fallback()
  const sky=Math.max(120,Number.isFinite(y)?y+2:0)
  function clear(px,pz){
    const terrain=flightGround(px,pz)
    const ground=campus.walkHeight(px,pz,terrain,.4)
    if(!Number.isFinite(ground))return
    // Trace from above nearby roofs, even when impact was at street level.
    // A valid ground floor alone could put the player inside a building.
    if(world.traceFlight({x:px,y:sky,z:pz},0,ground+1.62-sky,0)!==1)return
    if(!steps.some(([dx,dz])=>{
      const next=campus.walkHeight(px+dx,pz+dz,ground)
      return Number.isFinite(next)&&Math.abs(next-ground)<.245
    }))return
    return pose(px,pz,ground)
  }
  const here=clear(x,z)
  if(here)return here
  // Small steps near a pole, broader rings for a lake or a large roof.
  for(const radius of [1,2,3,5,8,12,16,22,30,40,52,66,82,100,120]){
    const count=radius<5?8:radius<16?16:32
    for(let i=0;i<count;i++){
      const angle=i*2*Math.PI/count
      const nearby=clear(x+radius*Math.cos(angle),z+radius*Math.sin(angle))
      if(nearby)return nearby
    }
  }
  return fallback()
}
