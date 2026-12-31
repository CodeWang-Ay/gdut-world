import {MathUtils} from 'three'

const {clamp,damp,smoothstep,lerp}=MathUtils
export const bullseye={x:748,z:528,y:.057}
export const openingHeight=145
export const route={start:640,end:-290,speed:48,altitude:800}
export const northField={bullseye,route,heading:Math.PI/2,bounds:[20,1810,20,1210],lead:208}
const inflate=1.15

// Measure the approach along the route, so a plane can arrive from any side
// of a campus. The original westbound course keeps its exact coordinates.
export function flightLead(s){
  const {bullseye,heading}=s.course??northField
  return (s.x-bullseye.x)*Math.sin(heading)+(s.z-bullseye.z)*Math.cos(heading)
}
export function boardPlane(course=northField){
  const {bullseye,route,heading}=course
  const dx=Math.sin(heading),dz=heading===Math.PI/2?0:Math.cos(heading)
  return {course,phase:'plane',time:0,phaseTime:0,open:0,bank:0,flair:0,
    x:bullseye.x+dx*route.start,y:route.altitude,z:bullseye.z+dz*route.start,
    yaw:heading,look:heading,tilt:0,vx:-dx*route.speed,vz:-dz*route.speed,vy:0,pass:1}
}
function transition(s,phase){
  s.phase=phase
  s.phaseTime=0
}

export function leavePlane(s){
  if(s.phase!=='plane')return
  transition(s,'fall')
  s.exitX=s.x
  s.exitZ=s.z
  const speed=s.course.route.speed
  s.x-=8.5*s.vx/speed
  s.z-=8.5*s.vz/speed
  s.y-=1.5
  s.vy=3
  s.vx*=.75
  s.vz*=.75
  s.exitTime=s.time
}
export function deploy(s){
  if(s.phase!=='fall')return
  transition(s,'opening')
  s.openingSpeed=s.vy
}
export function distanceToTarget(s){
  const {bullseye}=s.course??northField
  return Math.hypot(s.x-bullseye.x,s.z-bullseye.z)
}
export function rating(distance){
  return distance<=1?'神级空降':distance<=3?'精准降落':distance<=5?'优秀':distance<=10?'合格':'未命中'
}

// Controls are relative to the view. Opening keeps the initial momentum,
// then releasing the controls brakes the canopy for small corrections.
function steer(s,dt,x,z,fast){
  const c=Math.cos(s.look),sn=Math.sin(s.look)
  const ratio=Math.max(1,Math.hypot(x,z))
  const canopy=s.open
  const clearance=s.y-s.course.bullseye.y
  const approach=smoothstep(clearance,0,40)
  const glideSpeed=5+approach*14
  const speed=(1-canopy)*(fast?26:34)+canopy*glideSpeed
  const coast=(1-canopy)*12*(1-Math.min(1,Math.hypot(x,z)))
  const right=x/ratio*speed,forward=z/ratio*speed-coast
  const vx=c*right+sn*forward,vz=c*forward-sn*right
  const response=.8+canopy*(4+(1-approach)*3)
  s.vx=damp(s.vx,vx,response,dt)
  s.vz=damp(s.vz,vz,response,dt)
  s.flair=damp(s.flair,canopy*(1-Math.min(1,Math.hypot(x,z))),6,dt)
  const turn=Math.hypot(s.vx,s.vz)>.45?Math.atan2(-s.vx,-s.vz)-s.yaw:0
  const angle=Math.atan2(Math.sin(turn),Math.cos(turn))
  s.yaw+=angle*(1-Math.exp(-dt*5))
  s.bank=damp(s.bank,clamp(-angle*1.4,-1,1),5,dt)
  if(s.phase==='fall')s.vy=damp(s.vy,fast?76:54,.37,dt)
  else if(s.phase==='opening')s.vy=s.openingSpeed*(1-canopy)+7.5*canopy
  else s.vy=damp(s.vy,3.6+approach*(fast?18:3.9),5,dt)
}

export function stepSkydive(s,elapsed,{x=0,z=0,fast=false}={},groundAt=()=>s.course.bullseye.y,trace){
  const {bullseye,route,bounds,ceiling=68}=s.course
  // Bound each collision sweep, including on a slow frame during a dive.
  while(elapsed>1e-8){
    const dt=Math.min(1/60,elapsed)
    elapsed-=dt
    s.time+=dt;s.phaseTime+=dt
    if(s.phase==='landed')continue
    if(s.phase==='plane'){
      s.x+=s.vx*dt
      s.z+=s.vz*dt
      if(flightLead(s)<=route.end){
        // A missed pass waits for the player's choice on the next one.
        const lap=(route.start-route.end)/route.speed
        s.x-=s.vx*lap
        s.z-=s.vz*lap
        s.pass++
        s.phaseTime=0
      }
      continue
    }
    if(s.phase==='fall'&&s.y-bullseye.y<=openingHeight)deploy(s)
    if(s.phase==='opening'){
      s.open=smoothstep(s.phaseTime,0,inflate)
      if(s.open===1)transition(s,'glide')
    }
    steer(s,dt,x,z,fast)
    // Keep off-campus terrain outside the playable area on an early opening.
    const dx=clamp(s.x+s.vx*dt,bounds[0],bounds[1])-s.x
    const dz=clamp(s.z+s.vz*dt,bounds[2],bounds[3])-s.z
    const dy=-s.vy*dt
    if(s.y>ceiling){
      s.x+=dx;s.z+=dz;s.y+=dy
      continue
    }
    // The sweep has a 32 cm radius. Probe just above the boots and at
    // chest height so that both roof contacts and walls stop the descent.
    const feet={x:s.x,y:s.y+.32,z:s.z}
    const t=trace?Math.min(trace(feet,dx,dy,dz),trace({...feet,y:s.y+1.36},dx,dy,dz)):1
    const ground=groundAt(s.x+dx*t,s.z+dz*t)
    const hit=ground>=s.y+dy*t
    const travel=hit?clamp((ground-s.y)/dy,0,t):t
    s.x+=dx*travel;s.z+=dz*travel;s.y+=dy*travel
    if(t<1||hit){
      if(hit)s.y=ground
      s.distance=distanceToTarget(s)
      s.vx=s.vy=s.vz=s.bank=0
      transition(s,'landed')
    }
  }
}

export function skydiveView(s,aspect,trace){
  const plane=s.phase==='plane',land=s.phase==='landed'
  const fallTime=plane?0:s.time-s.exitTime
  const chase=smoothstep(fallTime,0,1.08)
  const close=land?smoothstep(s.phaseTime,0,1):0
  const turn=s.yaw-s.look
  const yaw=s.look+.31*(1-chase)+close*Math.atan2(Math.sin(turn),Math.cos(turn))
  const lead=flightLead(s)
  const cruising=s.course===northField?.84+.28*smoothstep(480-lead,0,500):
    clamp(Math.atan2(s.y,Math.max(lead,0))-.06,.68,1.46)
  const glide=.57+.59*smoothstep(s.y,0,32)
  const follow=lerp(cruising,lerp(1.19,glide,s.open),chase)
  const pitch=lerp(clamp(-follow+s.tilt,-1.54,-.09),-.16,close)
  const aerialFov=53+chase*(12+Math.min(9,s.vy*.14))+clamp(1-aspect,0,.7)*19
  const fov=lerp(aerialFov,clamp(MathUtils.radToDeg(2*Math.atan(1.07/aspect)),63,91),close)
  const half=Math.tan(fov*Math.PI/360)
  const planeArm=Math.max(40,14.5/(half*aspect*.72))
  const playerArm=(4.45+6.95*s.open)*Math.max(1,.66/aspect)
  const depth=lerp(lerp(planeArm,playerArm,chase),3.2,close)
  const lift=depth*half*(.17+.055*chase)*(1-close)
  const horizontal=depth*Math.cos(pitch)-lift*Math.sin(pitch)
  const dy=lift*Math.cos(pitch)-depth*Math.sin(pitch)
  const dx=horizontal*Math.sin(yaw),dz=horizontal*Math.cos(yaw)
  const pivot={x:s.x,y:s.y+lerp(chase*(1+s.open*1.7),1.55,close),z:s.z}
  const t=s.y<(s.course.ceiling??58)&&trace?trace(pivot,dx,dy,dz):1
  const airframe={x:s.x,y:s.y+1.62,z:s.z,yaw:s.yaw,pitch,area:'campus',zone:'flight',aerial:true,freeFlight:true}
  return {...airframe,x:pivot.x+dx*t,y:pivot.y+dy*t,z:pivot.z+dz*t,
    yaw,pitch,roll:-s.bank*.032,fov,airframe,skydive:s,local:true}
}
