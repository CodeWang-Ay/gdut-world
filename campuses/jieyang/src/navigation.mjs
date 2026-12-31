import {atlasNavigation} from '../../../packages/vehicles/roads.mjs'
import {inside} from './mesh.mjs'
import {route,gallery,boundary,waters,entry} from './layout.mjs'
import {sites} from './sites.mjs'
const {abs,sin,cos,hypot,max,min,atan2}=Math
export const stops=Object.fromEntries(sites.map(s=>[s.id,s.stop]))
function itinerary(title,path){
  const [u,v]=path.at(-1),[x,z]=path.at(-2)
  const nearby=sites.find(({stop})=>hypot(u-stop[0],v-stop[1])<1)
  const [,,yaw,pitch]=nearby?.stop||[0,0,atan2(x-u,z-v),.14]
  return {title,path,yaw,pitch}
}
export const routes=[itinerary('沿湖去图书馆',route),itinerary('返回正门',[...route].reverse()),
  itinerary('登六层环廊',gallery),itinerary('下楼到中庭',[...gallery].reverse())]

// Find the closest point on a route, so a visitor can resume after manual control.
export function matchRoute(p,route){
  let best=null
  for(let i=1;i<route.path.length;i++){
    const [a,b]=route.path[i-1],[x,z]=route.path[i],dx=x-a,dz=z-b
    const f=max(0,min(1,((p.x-a)*dx+(p.z-b)*dz)/(dx*dx+dz*dz)))
    const u=a+f*dx,v=b+f*dz
    const h0=route.path[i-1][2]??0,h1=route.path[i][2]??0
    const dh=(p.y??0)-(h0*(1-f)+h1*f)
    if(abs(dh)>1.1)continue
    const d=hypot(p.x-u,p.z-v,dh)
    if(best&&best.d<=d)continue
    best={d,i,u,v}
  }
  if(!best)return null
  if(best.d>3.2||hypot(p.x-route.path.at(-1)[0],p.z-route.path.at(-1)[1])<1.1)return null
  return {route,...best}
}
export function choices(p){
  const matches=routes.map(r=>matchRoute(p,r)).filter(Boolean)
  if(matches.some(m=>m.route===routes[2])&&matches.some(m=>m.route===routes[1]))
    return matches.sort((a,b)=>Number(b.route===routes[2])-Number(a.route===routes[2]))
  return matches
}
export function guideStep(p,g,boost){
  const {path,yaw,pitch}=g.route
  while(g.i<path.length-1&&hypot(path[g.i][0]-p.x,path[g.i][1]-p.z)<.21)g.i++
  const [x,z]=path[g.i],d=hypot(x-p.x,z-p.z)
  let dist=d
  for(let i=g.i+1;i<path.length;i++)dist+=hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
  const near=dist<14
  const indoor=g.route===routes[2]||g.route===routes[3]
  let speed=min(d*5.6,(indoor?2.24:near?2.7:4.7)*(boost?1.54:1))
  let angle=atan2(p.x-x,p.z-z)
  const target=near?yaw:angle
  angle+=atan2(sin(target-angle),cos(target-angle))*max(0,1-dist/14)
  return {dist,angle,pitch:near?pitch:.075,vx:(x-p.x)*speed/(d||1),vz:(z-p.z)*speed/(d||1)}
}

export function makeNavigation(camp){
 return atlasNavigation(camp,{
   entry,boundary,inside,
   // The inscription wall blocks the centre of the forecourt. Use the
   // signed vehicle portal beside it, off the central barrier island.
   // The library forecourt lies 145 m from the nearest motor road.
   waters,pickupRange:160,
   gate:{lane:u=>u< -14?-38.95:38.95,start:16,range:42},
   extraLanes:world=>[-36.6,36.6].map(u=>[[world(u,27),world(u,-78)],4.26]),
   classify(name){
     if(/沙盘底座|绿化 ·/.test(name))return
     const multi=/^(图书馆|体育馆|创新中心) · /.test(name)
     return {top:multi?36:3,floorTop:multi?Infinity:1.3}
   }
 })
}
