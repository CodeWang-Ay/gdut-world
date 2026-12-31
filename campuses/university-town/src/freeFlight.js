import {MathUtils} from 'three'
import {moveFreeFlight} from './movement.js'
import {droneCamera,droneFov,firstPersonCamera} from './droneCamera.js'

const {clamp,damp}=MathUtils
export const droneGears=[
  {label:'慢拍',speed:10,boost:18},
  {label:'巡航',speed:30,boost:48},
  {label:'极速',speed:60,boost:84}
]

export function setDroneGear(f,gear){
  if(!Number.isInteger(gear)||gear<1||gear>droneGears.length)return false
  f.gear=gear
  return true
}

export function launchDrone(p,{fpv=false,stabilized=false}={}){
  const startY=Math.max(1.8,p.ground+1.62),pitch=p.pitch??0
  return {
    pose:{area:'campus',zone:'flight',aerial:true,local:true,flight:false,freeFlight:true,
      x:p.x,y:startY,z:p.z,yaw:p.yaw??0,pitch},
    startY,startPitch:pitch,targetPitch:Math.min(pitch,-.4),climbing:true,autoPitch:true,
    follow:!fpv,stabilized,magnification:1,distance:1.14,zoom:1.14,
    spin:0,bank:0,tilt:0,time:0,lastYaw:p.yaw??0,
    gear:2,driveSpeed:0,speed:0,verticalSpeed:0
  }
}

export function zoomDrone(f,delta){
  if(f.follow)f.zoom=clamp(f.zoom*Math.exp(delta),.82,2.9)
  else f.magnification=clamp(f.magnification*Math.exp(-delta),1,3)
}

export function droneView(f,aspect,trace,frameY){
  const eye=f.follow?droneCamera({...f.pose,fov:droneFov(aspect)},aspect,f.distance,trace,frameY):
    firstPersonCamera(f,aspect,trace)
  eye.airframe=f.pose
  if(eye.droneVisible)eye.drone=f
  return eye
}

// Use the aircraft for distance and floor checks even when the follow camera
// retracts against a wall. Only scene detail changes at low altitude.
export function campusView(view){
  const body=view.airframe??view
  const near=body.y<=16
  // Authored low passes (including video export) also see street furniture.
  if(!view.airframe&&!(view.flight&&near))return view
  return {...body,fov:view.fov,ground:Math.max(0,body.y-1.62),aerial:!near}
}

export function stepDrone(f,dt,x,z,vertical,boost,resolve,bounds){
  if(dt<=0)return
  const p=f.pose,px=p.x,py=p.y,pz=p.z
  f.time+=dt
  if(vertical)f.climbing=false
  let lift=0
  if(f.climbing){
    const t=Math.min(1,f.time/1.65),ease=t*t*(3-2*t)
    lift=f.startY+24*ease-p.y
    if(f.autoPitch)p.pitch=f.startPitch+(f.targetPitch-f.startPitch)*ease
    if(t>=1)f.climbing=false
  }
  if(!x&&!z)f.driveSpeed=0
  if(x||z||vertical||lift){
    const gear=droneGears[f.gear-1],target=boost?gear.boost:gear.speed
    // Ramp mid-flight shifts only. Integrate the ramp even if the selected
    // speed is reached partway through a frame. Releasing the stick stops now.
    const from=f.driveSpeed||target,accel=180
    const ramp=Math.min(dt,Math.abs(target-from)/accel)
    const to=from+clamp(target-from,-accel*dt,accel*dt)
    if(x||z)f.driveSpeed=to
    const travel=to*dt+(from-to)*ramp/2
    const scale=Math.max(1,Math.hypot(x,z))
    // Keep altitude adjustments controllable even in the fastest gear.
    const climb=vertical*Math.min(1,(boost?30:22)*dt/travel)
    moveFreeFlight(p,x/scale,z/scale,climb,travel,1.8,resolve,lift,bounds)
    if(lift&&p.y<py+lift-.0001)f.climbing=false
  }
  animateDrone(f,dt,(p.x-px)/dt,(p.y-py)/dt,(p.z-pz)/dt)
}

// Use the actual velocity after collision or route constraints. Positive X
// is right, negative Z is forward. Only FPV uses this bank.
export function animateDrone(f,dt,vx,vy,vz){
  const p=f.pose,c=Math.cos(p.yaw),s=Math.sin(p.yaw)
  const turn=clamp((p.yaw-f.lastYaw)/dt,-2,2)
  f.lastYaw=p.yaw
  f.speed=Math.hypot(vx,vy,vz)
  f.verticalSpeed=vy
  f.tilt=damp(f.tilt,clamp((vx*s+vz*c)*.0075,-.44,.44),8,dt)
  f.bank=damp(f.bank,clamp((vz*s-vx*c)*.008+turn*.073,-.44,.44),8,dt)
  f.distance=damp(f.distance,f.zoom,12,dt)
  // The blurred disc represents the exposure. Advance its visible pattern
  // independently of frame rate, with a little more thrust on the climb.
  f.spin=(f.spin+dt*(12+.1*f.speed+.13*vy))%(2*Math.PI)
}
