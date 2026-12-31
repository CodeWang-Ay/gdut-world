import {crossingHeight} from './eastGrade.js'
import {crossingLift} from './crossingPlan.js'
import {flowerHeight,flowerPaving} from './flowerBridge.js'
import {ringHeight} from './ringDeck.js'
import {poolDrive,poolPaving} from './poolDrive.js'
import {playerStep} from './playerGait.js'

// Only the rendered soles and shadows follow the finish above a walkable
// surface. Keep collision, navigation and the camera on the original layer.
export function studentSurface(paving){
  return (x,z,ground)=>{
    const ramp=poolDrive(x,z,ground)
    if(ramp!=null&&Math.abs(ground-ramp)<.12)return ramp+poolPaving(x)
    if(ground>0){
      const deck=ringHeight(x,z,ground,0)
      if(deck!=null)return deck
      const bridge=flowerHeight(x,z)
      if(bridge&&Math.abs(ground-bridge)<.12)return bridge+flowerPaving(x,z)
    }
    const grade=crossingHeight(x,z)
    // Never apply the pavement under an upper storey or a raised platform.
    if((ground&&!grade)||Math.abs(grade-ground)>.12)return ground
    return grade+paving.lift(x,z,0,0)+(grade?0:crossingLift(x,z))
  }
}

// Sample the heel and forefoot in the direction of the visible stride.
// Keep the animation's ankle lift above this support, including when running.
export function studentFoot(a,side,surface,floor){
  const step=playerStep(a.gait,side)
  step.angle=-side*.1*(1-a.gait.weight)
  step.pitch=0
  step.height=floor
  if(a.move||a.wrists)return step
  const {yaw,scale}=a,sx=Math.sin(yaw),sz=Math.cos(yaw)
  const x=a.x+scale*(side*.094*sz+step.sole*sx)
  const z=a.z+scale*(step.sole*sz-side*.094*sx)
  const dx=Math.sin(yaw+step.angle)*scale,dz=Math.cos(yaw+step.angle)*scale
  const sample=(u,v)=>surface(x+u*dz+v*dx,z+v*dz-u*dx,a.y)
  // Probe just inside the rounded ends so the toe clears a kerb before
  // the flat part of the tread reaches it.
  const toe=.193,heel=.067
  const front=Math.max(sample(-.05,-toe),sample(.05,-toe))
  const back=Math.max(sample(-.05,heel),sample(.05,heel))
  const mid=sample(0,0)
  const rise=front-back
  const atAnkle=back+rise*heel/(toe+heel)
  // Follow smooth grades. Across a vertical kerb rest on the upper edge.
  if(Math.abs(rise)<.045&&Math.abs(mid-atAnkle)<.005){
    step.pitch=Math.atan2(rise,(toe+heel)*scale)
    step.height=Math.max(mid,atAnkle)
  }else step.height=Math.max(front,back,mid)
  return step
}
