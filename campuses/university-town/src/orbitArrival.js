import {clamp,ease,descentProgress,cloudOpacity} from '../../../packages/opening/orbit.js'
export {orbitPose,descentTime,arrivalTime} from '../../../packages/opening/orbit.js'

// Easing out of the cloud deck, approach the library over the lake.
export function campusArrival(seconds,aspect){
  const t=descentProgress(seconds)
  const wide=clamp((aspect-.6)/.85)
  const h=1-(1-t)**2.7, tilt=ease(t)
  const radius=1220*Math.pow((171-29*wide)/1220,h)
  const pitch=-1.535+tilt*(1.11-.09*(1-wide)),yaw=-.12+.52*tilt
  const x=1000+(1120-47*wide-1000)*h,z=659+(748+16*wide-659)*h
  const d=radius*Math.cos(pitch)
  return {area:'campus',aerial:true,local:true,flight:true,zone:'library',
    x:x+d*Math.sin(yaw),z:z+d*Math.cos(yaw),y:13-radius*Math.sin(pitch),pitch,yaw,
    fov:56+13*(1-wide)-6*tilt,filmTime:seconds,opacity:cloudOpacity(t)}
}
