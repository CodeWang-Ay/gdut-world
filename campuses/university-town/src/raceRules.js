import {getTrack as townTrack} from './raceTracks.js'
import {atlasTracks} from '../../../packages/racing/tracks.mjs'
import {bikeSpeedLimits,carSpeedLimits} from '../../../packages/vehicles/speed.js'
export {tracks,limitMs} from './raceTracks.js'

// A single service validates all six campuses. The local track picker still
// lists only courses that exist in the loaded world.
export function getTrack(id){
  return townTrack(id)??atlasTracks.find(track=>track.id===id)
}

// The original exports and default arguments keep older 外环 clients valid.
export const course=getTrack('ring').points
export const cars=['a5','m4','su7','ae86','mx5','e300','fsae']
export const gateCount=course.length-1
export const countdown=3000
export function clockTime(ms){
  return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0')
}
// Monday midnight in Guangzhou, independent of the host's local timezone.
export function weekStart(now){
  const day=86400000,offset=3*day+8*3600000
  return Math.floor((now+offset)/(7*day))*7*day-offset
}
export function validEntry(car,track='ring'){
  const course=getTrack(track)
  return !!course&&(track==='morning'||course.bike?car==='bike':cars.includes(car))
}
export function validLap(car,gates,track='ring'){
  if(!validEntry(car,track)||!Array.isArray(gates))return false
  const {points,radius,limitMs,legDistances,distance}=getTrack(track)
  if(gates.length!==points.length-1)return false
  const cap=(car==='bike'?bikeSpeedLimits:carSpeedLimits).at(-1)/3600
  let [x,z]=points[0],ms=0
  for(let i=0;i<gates.length;i++){
    const gate=gates[i]
    if(!Array.isArray(gate)||gate.length!==3)return false
    const [u,v,t]=gate,[a,b]=points[i+1]
    if(!Number.isFinite(u)||!Number.isFinite(v)||!Number.isSafeInteger(t)||t<ms||t>limitMs)return false
    const reach=(t-ms)*cap*1.08+4
    if(Math.hypot(u-a,v-b)>radius+.02||Math.hypot(x-u,z-v)>reach)return false
    // On free routes, check the minimum road distance without requiring any
    // of the reference turns. Both ends may be anywhere inside their gates.
    if(legDistances&&legDistances[i]-2*radius>reach)return false
    x=u;z=v;ms=t
  }
  return ms>=(track==='ring'?4900:distance*.9)/cap
}
