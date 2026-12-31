import {underSouthDeck} from './southPlazaGrid.js'

// The third-person camera sits on the same view ray as the first-person
// camera, behind the player's head. Positive pitch still means looking up.
// Clamp the walking pitch so the camera cannot sink below the current floor
// when the player looks steeply upward.
export const walkPitch=[-1.43,.35]

export function thirdPersonCamera(p,{distance=3.2,height=1.55}={}){
  const pitch=Math.min(walkPitch[1],Math.max(walkPitch[0],p.pitch??0))
  const cos=Math.cos(pitch),sin=Math.sin(pitch)
  return {
    ...p,
    aerial:false,
    x:p.x+Math.sin(p.yaw)*distance*cos,
    y:(p.ground??0)+height-sin*distance,
    z:p.z+Math.cos(p.yaw)*distance*cos,
    yaw:p.yaw,
    pitch
  }
}

// Angles are relative to the subject, never written back to the movement pose.
const framing={
  boat:{height:.77,distance:5.75,min:2.35,max:13},
  walk:{height:.94,distance:2.55,min:.8,max:9},
  bike:{height:.92,distance:3.45,min:1.34,max:11},
  car:{height:.79,distance:5.9,min:2.8,max:16}
}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export function inspection(kind,aspect,show=false){
  const frame=framing[kind||'walk']
  return {kind,show,auto:show,returnTime:0,angle:show?2.48:0,pitch:-.18,
    distance:frame.distance*(kind?Math.max(1,Math.min(2,.58/aspect)):1)}
}

export function changeInspection(state,dx,dy,zoom=0){
  const frame=framing[state.kind||'walk']
  state.angle-=dx
  state.pitch=clamp(state.pitch-dy,-1.49,.65)
  state.distance=clamp(state.distance*Math.exp(zoom),frame.min,frame.max)
  if(dx||dy)state.auto=false
  state.returnTime=0
}

export function stepInspection(state,dt){
  if(state.auto)state.angle+=dt*Math.PI/12
  if(state.returnTime)state.returnTime=Math.max(0,state.returnTime-dt)
}

// Blend in polar coordinates so a return from the front never crosses the subject.
export function inspectionCamera(p,state,follow,heightAt,indoors=false,lowCeiling=underSouthDeck){
  const frame=framing[state.kind||'walk'],ground=p.ground??0
  const t=state.returnTime?1-state.returnTime/.55:0,k=t*t*(3-2*t)
  const mix=(a,b)=>a+(b-a)*k
  const offset=p.yaw+state.angle-follow.yaw
  const yaw=follow.yaw+Math.atan2(Math.sin(offset),Math.cos(offset))*(1-k)
  const target=Math.hypot(follow.x-p.x,follow.z-p.z)
  const height=mix(state.height??frame.height,follow.y-ground+target*Math.tan(follow.pitch))
  const distance=mix(state.distance,target/Math.cos(follow.pitch))
  const ceiling=indoors?2.68:Infinity
  const pitch=clamp(mix(state.pitch,follow.pitch),
    -Math.asin(Math.min(1,(ceiling-height)/distance)),Math.asin(Math.min(1,Math.max(0,height-.16)/distance)))
  const sx=Math.sin(yaw),sz=Math.cos(yaw)
  let radius=distance*Math.cos(pitch)
  let rise=-distance*Math.sin(pitch)
  // Probe the same walls, fences and steps as the walker. If space is tight,
  // raise the camera above the subject rather than burying it in the car.
  // On stacked flights each sample selects its level from the preceding
  // one, just as a walker would. Keep the player's floor as the eye datum.
  let probe=ground
  for(let d=.2;d<radius+.2;d+=.2){
    const at=Math.min(d,radius),x=p.x+sx*at,z=p.z+sz*at
    const floor=heightAt(x,z,probe,.12)
    if(!Number.isFinite(floor)){
      radius=Math.max(.08,at-.2)
      rise*=radius/Math.max(.01,distance*Math.cos(pitch))
      const clearance=state.kind==='car'?Math.min(2.69,1.15/Math.max(.01,Math.abs(Math.sin(state.angle)))):frame.min
      if(radius<clearance)rise=Math.max(rise,Math.min(ceiling-height,frame.distance*.58))
      break
    }
    if(state.traceSteps)probe=floor
    rise=Math.max(rise,(floor-ground+.14-height)*radius/at)
  }
  if(lowCeiling?.(p.x+sx*radius,p.z+sz*radius))
    rise=Math.min(rise,2.64-height)
  return {...p,aerial:false,x:p.x+sx*radius,y:ground+height+rise,z:p.z+sz*radius,
    yaw,pitch:-Math.atan2(rise,radius),showcase:state.show}
}
