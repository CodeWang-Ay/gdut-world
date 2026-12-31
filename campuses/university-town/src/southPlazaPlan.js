import {boundary,segments} from './campusPlan.js'
import {southGate} from './campusGates.js'
import {bands,stepCuts,stepEast,stepFoot} from './southPlazaGrid.js'
export {stepWest,stepHead,stepFoot,stepCuts,stepEast,courtEast} from './southPlazaGrid.js'
export const plazaFloor=.044

// Split the paving strip which crosses the bend in the campus fence.
const post=southGate.posts[0]
const index=boundary.indexOf(post)
const [x,z]=boundary[index-1],[u,v]=boundary[index-2]
const westSlope=(z-post[1])/(x-post[0]),eastSlope=(v-z)/(u-x)
export const plazaEdge=a=>z+(a-x)*(a>x?eastSlope:westSlope)+.38

// Beside the last flight the paving meets the south sidewalk of 环教东路,
// then tapers along the trees. This strip stays at ground level.
const road=segments.find(s=>s.a==='ringSouth'&&s.b==='ringCourt')
export const coveredRoadZ=x=>road.v+Math.max(0,x-road.u)*(road.z-road.v)/(road.x-road.u)
const sidewalk=coveredRoadZ(stepEast)+road.width/2+road.verge
const bend=bands.at(-2),east=bands.at(-1)
const treeLine=x=>sidewalk+(stepFoot-sidewalk)*Math.max(0,x-bend)/(east-bend)
export const onForecourt=(x,z)=>x>=stepCuts[0]&&x<=east&&z<=plazaEdge(x)&&
  z>=(x>stepEast?treeLine(x):stepFoot)
export const plazaBands=bands.slice(1).map((b,i)=>{
  const a=bands[i],side=a>=stepEast
  const corner=a<x&&x<b?[[x,plazaEdge(x)]]:[]
  return [[a,side?treeLine(a):stepFoot],[a,plazaEdge(a)],...corner,[b,plazaEdge(b)],[b,side?treeLine(b):stepFoot]]
})
