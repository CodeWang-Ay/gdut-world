import {southShore,headlandShore} from './southBend.js'
import {forestShore,libraryShore,shoreSteps,shoreEdge,shoreLevel} from './libraryGardenPlan.js'
import {shoreline,toCampus,edgePoint,promenadeWidth} from './zhixingPlan.js'

// From the west approach of the flower bridge, follow the continuous
// mainland bank to the complex. Keep the original water polygon vertices
// as keys for the reflection mask, including the closing edge of the lake.
const bend=southShore.slice(southShore.findIndex(([x])=>x<=1159))
const gardenStart=bend.length-shoreline.length
const bank=[...bend,...headlandShore,...forestShore.slice(0,-1)]
export const promenadeBank=new Set([...bank,forestShore.at(-1),...libraryShore.slice(0,-1)])

// Split the two long edges at the stair cheeks. The narrow landing is
// part of the same brick surface and meets the bottom tread exactly.
const {north,south,foot}=shoreSteps
const landing=[[shoreEdge(south),south],forestShore.at(-1),[shoreEdge(north),north]]
const route=[...bank,...landing,...libraryShore]
const normals=route.slice(1).map(([u,v],i)=>{
  const [x,z]=route[i],length=Math.hypot(u-x,v-z)
  return [(v-z)/length,(x-u)/length]
})

// Intersect the two inward offsets at every corner. Keep the pavilion's
// exact spline normals so the lawn, steps and planting beds still fit.
export const promenadeRows=route.map((outer,i)=>{
  const p=shoreline[i-gardenStart]
  const [x,z]=outer,[a,b]=normals[i-1]??normals[i],[c,d]=normals[i]??normals[i-1]
  const inset=promenadeWidth/(1+a*c+b*d)
  const inner=p ? toCampus(edgePoint(p,promenadeWidth)) :
    landing.includes(outer) ? [foot,z] : [x+(a+c)*inset,z+(b+d)*inset]
  return {outer,inner,center:[(x+inner[0])/2,(z+inner[1])/2],garden:!!p}
})

export function promenadeLevel(x,z){
  // The southern bend shares the raised sidewalk near the flower bridge.
  if(z>1110&&x>1080)return .108
  return x<1011?Math.max(.064,shoreLevel(foot,z)+.018):.064
}

// Use the actual tiled quads, including their pointed corners, for both
// footfalls and planting clearance. Query only the nearby spans.
const cells=new Map(),cell=t=>Math.floor(t/20)
for(let i=1;i<promenadeRows.length;i++){
  const a=promenadeRows[i-1],b=promenadeRows[i]
  const corners=[a.outer,b.outer,b.inner,a.inner]
  const edges=corners.map(([x,z],j)=>{
    const [u,v]=corners[(j+1)%4],length=Math.hypot(u-x,v-z)
    return {x,z,nx:(v-z)/length,nz:(x-u)/length}
  })
  const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
  for(let x=cell(Math.min(...xs)-10);x<=cell(Math.max(...xs)+10);x++){
    for(let z=cell(Math.min(...zs)-10);z<=cell(Math.max(...zs)+10);z++){
      const key=x+z*128
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push(edges)
    }
  }
}
export function onPromenade(x,z,pad=0){
  const spans=cells.get(cell(x)+cell(z)*128)
  return !!spans&&spans.some(edges=>edges.every(e=>(x-e.x)*e.nx+(z-e.z)*e.nz>=-pad))
}
