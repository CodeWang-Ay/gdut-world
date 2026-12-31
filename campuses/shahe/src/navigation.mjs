import {atlasNavigation} from '../../../packages/vehicles/roads.mjs'
import {inside} from './mesh.mjs'
import {route,boundary,entry} from './layout.mjs'
import {sites} from './sites.mjs'
const {sin,cos,hypot,max,min,atan2}=Math
export const stops=Object.fromEntries(sites.map(s=>[s.id,s.stop]))
function itinerary(title,path){
  const [u,v]=path.at(-1),[x,z]=path.at(-2)
  const nearby=sites.find(({stop})=>hypot(u-stop[0],v-stop[1])<1)
  const [,,yaw,pitch]=nearby?.stop||[0,0,atan2(x-u,z-v),.14]
  return {title,path,yaw,pitch}
}
export const routes=[itinerary('沿校道漫游',route),itinerary('返回正门',[...route].reverse())]

// Find the closest point on a route, so a visitor can resume after manual control.
export function matchRoute(p,route){
  let best=null
  for(let i=1;i<route.path.length;i++){
    const [a,b]=route.path[i-1],[x,z]=route.path[i],dx=x-a,dz=z-b
    const f=max(0,min(1,((p.x-a)*dx+(p.z-b)*dz)/(dx*dx+dz*dz)))
    const u=a+f*dx,v=b+f*dz,d=hypot(p.x-u,p.z-v)
    if(best&&best.d<=d)continue
    best={d,i,u,v}
  }
  if(best.d>3.2||hypot(p.x-route.path.at(-1)[0],p.z-route.path.at(-1)[1])<1.1)return null
  return {route,...best}
}
export function choices(p){
  return routes.map(r=>matchRoute(p,r)).filter(Boolean)
}
export function guideStep(p,g,boost){
  const {path,yaw,pitch}=g.route
  while(g.i<path.length-1&&hypot(path[g.i][0]-p.x,path[g.i][1]-p.z)<.21)g.i++
  const [x,z]=path[g.i],d=hypot(x-p.x,z-p.z)
  let dist=d
  for(let i=g.i+1;i<path.length;i++)dist+=hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
  const near=dist<14
  let speed=min(d*5.6,(near?2.7:4.7)*(boost?1.54:1))
  let angle=atan2(p.x-x,p.z-z)
  const target=near?yaw:angle
  angle+=atan2(sin(target-angle),cos(target-angle))*max(0,1-dist/14)
  return {dist,angle,pitch:near?pitch:.075,vx:(x-p.x)*speed/(d||1),vz:(z-p.z)*speed/(d||1)}
}

export function makeNavigation(camp){
 return atlasNavigation(camp,{
   entry,boundary,inside,
   // Leave the folded gate and booth to the sides, then merge into the forecourt.
   gate:{lane:-2.05,turn:-.071,start:13,range:9},
   extraLanes:world=>[[[world(0,20),world(0,-17),[65,69]],5]]
 })
}
