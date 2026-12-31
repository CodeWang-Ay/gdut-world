import {Euler,MathUtils,Vector3} from 'three'

const halfWidth=.29,standardDistance=1.8
export const cameraMount={y:-.04,z:-.099,lens:.036}

// The library mast reaches 41.95 m. Only trade near detail for distant
// depth precision once the lens is clear of the whole campus skyline.
export function flightNear(view){
  const minimum=view.freeFlight?.06:.4
  return Math.max(minimum,Math.min(80,(view.y-44)*.25))
}

// Match the walking camera at 1×. Switching lenses changes the eye position
// and can add banking, but should not also change the apparent zoom.
export function droneFov(aspect=16/9,magnification=1){
  const base=MathUtils.clamp(MathUtils.radToDeg(2*Math.atan(1.07/aspect)),63,91)
  if(magnification===1)return base
  return MathUtils.radToDeg(2*Math.atan(Math.tan(MathUtils.degToRad(base/2))/magnification))
}

// The pod hangs below the nose. Use the same pivot as the visible model,
// keeping the pilot's aim and the collision/landing point independent.
export function firstPersonCamera(f,aspect=16/9,trace){
  const {pose,tilt,bank,stabilized,magnification}=f
  const {yaw}=pose
  const response=stabilized?0:Math.cos(pose.pitch)/magnification
  const pitch=MathUtils.clamp(pose.pitch+tilt*.18*response,-1.52,1.52)
  const roll=bank*.32*response
  const forward=cameraMount.lens*Math.cos(pitch)-cameraMount.z
  const dx=-Math.sin(yaw)*forward,dz=-Math.cos(yaw)*forward
  const dy=cameraMount.y+cameraMount.lens*Math.sin(pitch)
  const t=trace?trace(pose,dx,dy,dz):1
  const fov=droneFov(aspect,magnification)
  return {...pose,x:pose.x+dx*t,y:pose.y+dy*t,z:pose.z+dz*t,pitch,roll,fov,droneVisible:false}
}

// Position the eye in camera space. The flight pose remains the physical
// centre used for steering, collision and landing.
export function droneCamera(pose,aspect=16/9,distance=standardDistance,trace,frameY=.62){
  const {fov=63,yaw=0,pitch=0,roll=0}=pose
  const tanY=Math.tan(fov*Math.PI/360),tanX=tanY*aspect
  // At the standard zoom, keep the rotor span within 22% of narrow screens.
  const depth=distance*Math.max(1,halfWidth/(.22*standardDistance*tanX))
  if(!Number.isFinite(depth)||depth<.55)return {...pose,droneVisible:false}
  // Keep the aircraft below centre, lower still for a landmark orbit.
  // Ease back to the centre when the camera points straight up or down.
  const lift=depth*Math.min((2*frameY-1)*tanY,.5*Math.cos(pitch))
  const arm=new Vector3(0,lift,depth).applyEuler(new Euler(pitch,yaw,roll,'YXZ'))
  const t=trace?trace(pose,arm.x,arm.y,arm.z):1
  const y=pose.y+arm.y*t
  // Retract along the same ray until the rotors would fill the view or
  // the eye would dip below the ground. Then use the onboard camera.
  if(depth*t<.55||depth*t*tanX<halfWidth/.6||y<.12)return {...pose,droneVisible:false}
  return {...pose,x:pose.x+arm.x*t,y,z:pose.z+arm.z*t,droneVisible:true}
}
