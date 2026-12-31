// Campus centres in degrees, longitude first. The globe and its pin share
// the same target. Longdong and Dongfeng use the local OSM map origins.
// Other atlas centres © OpenStreetMap contributors (https://osm.org/copyright).
export const coordinates={
  'university-town':[113.4,23.04],
  longdong:[113.35491,23.19820],
  'dongfeng-road':[113.29470,23.13554],
  shahe:[113.30151,23.15136], // way 605092974
  panyu:[113.32818,22.97754], // way 607788841
  jieyang:[116.32130,22.98255] // way 1034082727
}
export const ease=t=>t*t*(3-2*t)
export const clamp=t=>Math.max(0,Math.min(1,t))
export const descentTime=3.7,arrivalTime=7
export function orbitPose(seconds,aspect,[longitude,latitude]=coordinates['university-town']){
  const t=clamp(seconds/descentTime),zoom=ease(t)
  const altitude=(1.92/Math.min(1,aspect)+.18)*Math.exp(-3.89*t**2.45)
  const lon=(longitude+32*(1-zoom)**1.75)*Math.PI/180,lat=(latitude-12*(1-zoom)**2)*Math.PI/180
  return {altitude,lon,lat,opacity:ease(clamp((t-.795)/.205))}
}

export function descentProgress(seconds){
  return clamp((seconds-descentTime)/(arrivalTime-descentTime))
}
export function cloudOpacity(progress){
  return 1-ease(clamp(progress/.26))
}
