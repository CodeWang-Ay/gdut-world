// Snapshot only the current physics step, never a previous render or save.
// Mounting, recovering a car and switching campuses can all relocate the player.
export function rideStepStart(p,kind){
  if(kind)return {kind,x:p.x,z:p.z,ground:p.ground??p.y}
}

const radius=1.35, floorTolerance=.55

export function emblemInReach(spot,p,rideStart){
  if(rideStart&&rideStart.kind!=='bike'&&rideStart.kind!=='car')return false
  if(!(Math.abs((p.ground??p.y)-spot.ground)<floorTolerance))return false
  const x=spot.x-p.x,z=spot.z-p.z
  if(Math.hypot(x,z)<radius)return true
  // A fast car can cross the whole pickup circle between two frames.
  // Only trace motion on the medal's floor, never through a stacked road.
  if(!rideStart||!(Math.abs(rideStart.ground-spot.ground)<floorTolerance))return false
  const dx=rideStart.x-p.x,dz=rideStart.z-p.z
  const length2=dx*dx+dz*dz
  if(!length2)return false
  const t=Math.max(0,Math.min(1,(x*dx+z*dz)/length2))
  return Math.hypot(x-dx*t,z-dz*t)<radius
}
