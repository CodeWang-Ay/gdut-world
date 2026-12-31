import {atlasNavigation} from '../../../packages/vehicles/roads.mjs'
import {boundary,inside,pi,arc} from './mesh.mjs'
import {teaching,branch,world,landing,where} from './indoor-plan.mjs'
import {entry,bridgeX,circle} from './grounds.mjs'
import {sites} from './sites.mjs'
const {abs,sin,cos,hypot,max,min,atan2}=Math

export const interiorStops={
  hall:['七号楼门厅',landing(teaching,0,6.7,0,0,.032)],
  class305:['305 教室',landing(teaching,-11.66,3.45,2,pi,.026)],
  class808:['808 智慧教室',landing(teaching,11.66,3.45,7,pi,.033)],
  libcourt:['图书馆中庭',landing(branch,2.83,8.12,0,.335,.148)],
  libtop:['回廊俯瞰',landing(branch,5.27,8.948,2,.511,-.53)],
  libsky:['仰望天井',landing(branch,-4.3,4.93,0,-.71,1.25)],
  libstudy:['五楼共享空间',landing(branch,2.61,21.16,4,.492,-.038)],
  libbooks:['综合书库',landing(branch,17.84,8.1,3,-.853,-.035)]
}
export const stops={
  ...Object.fromEntries(sites.map(s=>[s.id,s.stop])),
  ...Object.fromEntries(Object.entries(interiorStops).map(([id,[,p]])=>[id,p]))
}
for(let n=0;n<teaching.floors;n++)stops['teach'+n]=landing(teaching,0,-1.82,n,pi,0)
for(let n=0;n<branch.floors;n++)stops['lib'+n]=landing(branch,4.4,11,n,.42,n?-.27:.1)
export const gatePortrait=[...world(entry,0,15.97),-entry.a,.17]
const lesson=world(teaching,0,38),library=world(branch,0,48)
const fromGate=[[...world(entry,0,15.98)],world(entry,0,-75),[-32,62],[-38.9,58],[-41.7,51],[-39,44],lesson]
const approach=[lesson,world(teaching,0,13),world(teaching,0,6.7)]
const toLib=[lesson,[-32,29],[-14,27],[14.8,23],[11,-19],[5,-78],[3,-118],[-37,-117],library]
const intoLib=[library,world(branch,0,28.2),world(branch,0,8.48)]
const westSteps=[bridgeX,-154],northSteps=[bridgeX,-197]
const across=[[-88,-158.6],[-37.7,-158.6],[-36.9,-154],westSteps,northSteps,[-40.5,-197],[-40.7,-210],[-42,-232],[-36,-265],[-37.2,-278],[-39,-324]]
const toNorth=[library,[-75,-116],[-88,-116],[-88,-158.6],...across.slice(1)]
export const routes=[
  ['前往七号楼',fromGate,-teaching.a,.524],
  ['走进七号楼',approach,-teaching.a,.03],
  ['去图书馆',toLib,-branch.a,.41],
  ['走进图书馆',intoLib,-branch.a,.14],
  ['过天桥去北苑',toNorth,.17,.18],
  ['返回南苑',[...across].reverse(),-pi/2,.08],
  ['回到七号楼',[...toLib].reverse(),-teaching.a,.39],
  ['走出七号楼',[...approach].reverse(),-teaching.a,.45],
  ['走出图书馆',[...intoLib].reverse(),-branch.a,.3]
].map(([title,path,yaw,pitch])=>({title,path,yaw,pitch}))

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
  if(p.y>1.39&&!(p.z< -151&&p.z> -200))return []
  const matches=routes.map(r=>matchRoute(p,r)).filter(Boolean)
  if(matches.length>1&&p.z< -152&&p.z> -200&&cos(p.yaw)<-.1)matches.reverse()
  if(p.z> -152&&p.z< -90&&matches.length>2&&cos(p.yaw)>.2)matches.reverse()
  if(p.z< -36&&p.z> -97&&p.y<.5)matches.sort((a,b)=>b.route.path[0][1]-a.route.path[0][1])
  return matches.slice(0,2)
}
export function guideStep(p,g,boost){
  const {path,yaw,pitch}=g.route
  while(g.i<path.length-1&&hypot(path[g.i][0]-p.x,path[g.i][1]-p.z)<.21)g.i++
  const [x,z]=path[g.i],d=hypot(x-p.x,z-p.z)
  let dist=d
  for(let i=g.i+1;i<path.length;i++)dist+=hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])
  const street=p.z< -151&&p.z> -201,near=dist<14
  let speed=min(d*5.6,(street?3.25:near?2.7:5.1)*(boost?1.54:1))
  let angle=atan2(p.x-x,p.z-z)
  const target=near?yaw:angle
  angle+=atan2(sin(target-angle),cos(target-angle))*max(0,1-dist/14)
  return {dist,angle,pitch:near?pitch:street?-.055:.083,vx:(x-p.x)*speed/(d||1),vz:(z-p.z)*speed/(d||1)}
}

export function makeNavigation(camp){
 return atlasNavigation(camp,{
   entry,boundary,inside,
   where,
   gate:{lane:.82,start:10,range:10},
   extraLanes:world=>[[[world(0,17),world(0,-8)],4.5],[arc(...circle,11.8,0,2*pi),3.7]],
   // The public carriageway below the pedestrian bridge is not a campus road.
   exclude:(_,width)=>width>20,
   walkable:(x,z,y)=>z>=-161||z<=-195||abs(x-bridgeX)<=1.88&&y>=6,
   classify(name){
     if(/沙盘底座|灌木|园林|行道树|·装饰·/.test(name))return
     const indoor=/^(馆内|教内)·/.test(name),slab=indoor&&name.includes('地面')
     const bridge=name.includes('人行天桥')
     return {top:indoor?54:bridge?8:2.75,floorBottom:0,slab,
       floorTop:indoor?(slab?Infinity:-Infinity):bridge?Infinity:1.27}
   }
 })
}
