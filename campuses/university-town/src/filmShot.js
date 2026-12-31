import {rail} from './cameraRail.js'

// Keep the gimbal level. Each edit has its own local clock and leads gently
// into the movement, without stopping the camera on either side of a cut.
export function shot(title,zone,marks,options={}){
  const path=rail(marks)
  const length=path.length
  const camera={length,at(t,aspect){
    const u=t/length
    const at=length*(u-.26*u*(1-u)*(1-2*u))
    const p=path.at(at,aspect)
    const extra=typeof options==='function'?options(t,aspect,p):options
    return {...p,roll:0,freeFlight:true,...extra}
  }}
  return {camera,scenes:[[0,title,zone]]}
}
