import {bridgePortal,buildEastHallPortal,atBridgeFront} from './bridgeEntrances.js'
import {labCourt} from './labCourt.js'
import * as T from 'three'
import {academicRows,academicLinks,academicGaps,scienceHall,academicDeck} from './academicPlan.js'
import {teachingNodes} from './teachingRoads.js'
import {inside} from './campusPlan.js'

// The walk runs along the east ends of the four labs. Three wider
// landings extend across 博雅路 to the opposite entrance galleries.
const labs=academicRows.map(row=>row[1]).filter(block=>block!==scienceHall)
// The north stair limits the first landing to eleven metres on each side.
export const labEastPortals=labs.map((block,i)=>bridgePortal(block,-1,i===0?11:13))
const atFront=(x,z,r)=>x<west+2+r&&labEastPortals.some(p=>atBridgeFront(p,x,z,r))
const links=academicLinks.filter(link=>!link[3])
const west=links[0][0],east=links[0][1],axis=west+5
// Span both lanes and rest the edge beam on the east pavement.
const roadX=teachingNodes.road4[0],right=roadX+6
const north=labs[0][1]-11,south=labs.at(-1)[1]+13
export const labDeck=academicDeck
const stairRun=18*.36,rest=1.8,length=stairRun*2+rest
export const labStairs=[
  {x:axis,z:north,dir:-1,w:7},
  {x:east-10,z:south,dir:1,w:15}
].map(s=>({...s,foot:s.z+s.dir*length}))
const [top,bottom]=labStairs
export const labOutline=[[west,north],[top.x-top.w/2,north],[top.x+top.w/2,north],[right,north]]
for(const [,end,z] of links){
  labOutline.push([right,z-13],[end,z-13],[end,z+13])
  if(z+13<south)labOutline.push([right,z+13])
}
labOutline.push([bottom.x+bottom.w/2,south],[bottom.x-bottom.w/2,south],[west,south])
const edges=labOutline.map(([x,z],i)=>[x,z,...labOutline[(i+1)%labOutline.length]])
  .filter(([x,z,u,v])=>!labStairs.some(s=>z===s.z&&v===z&&(x+u)/2===s.x))
  .flatMap(([x,z,u,v])=>x===west&&u===west?
    [[west,north,west,labCourt.north],[west,labCourt.south,west,south]]:[[x,z,u,v]])
const atEdge=(x,z,r)=>edges.some(([a,b,u,v])=>x>=Math.min(a,u)-r&&x<=Math.max(a,u)+r&&
  z>=Math.min(b,v)-r&&z<=Math.max(b,v)+r)
const along=(s,z)=>(z-s.z)*s.dir
const flight=(x,z)=>labStairs.find(s=>Math.abs(x-s.x)<=s.w/2&&along(s,z)>=0&&along(s,z)<=length+.001)
const height=d=>labDeck*.5*(2-Math.min(1,d/stairRun)-T.MathUtils.clamp((d-stairRun-rest)/stairRun,0,1))
export const labStart={area:'campus',x:axis,z:south-3,ground:labDeck,yaw:0,pitch:-.04,label:'实验楼东侧天桥'}
export function nearLabBridge(x,z,r=0){
  return x>=west-r&&x<=east+r&&z>=top.foot-r&&z<=bottom.foot+r
}
export function onLabBridge(x,z,h){
  if(!h||!nearLabBridge(x,z))return false
  const s=flight(x,z)
  return s?Math.abs(height(along(s,z))-h)<.01:Math.abs(labDeck-h)<.01&&inside(x,z,labOutline)&&!atFront(x,z,0)
}
export function labHeight(x,z,h=0,r=.235){
  if(!nearLabBridge(x,z,1))return
  const s=flight(x,z)
  if(s){
    if(Math.abs(x-s.x)>s.w/2-r-.18||s===bottom&&Math.abs(x-s.x)<r+.1)return null
    const y=height(along(s,z))
    return Math.abs(h-y)<.22?y:null
  }
  if(!h)return // Keep the road and the sheltered ground floor independent.
  if(h<.22&&labStairs.some(a=>along(a,z)>length&&Math.abs(x-a.x)<a.w/2))return 0
  if(h<labDeck-.22||!inside(x,z,labOutline)||atEdge(x,z,r+.23)||atFront(x,z,r))return null
  return labDeck
}
export function labExit({x,z,ground}){
  if(!onLabBridge(x,z,ground))return
  const stairs=flight(x,z)
  const s=stairs||(z<(north+south)/2?top:bottom)
  const lane=s===top?s.x:s.x+(x>s.x?1:-1)*s.w/4
  const path=[]
  function go(u,v){
    const [a,b]=path.at(-1)??[x,z]
    if(u!==a||v!==b)path.push([u,v,labDeck])
  }
  if(!stairs){
    // From a side landing, get back onto the spine before turning.
    if(s===bottom&&z>=south-26&&x>=axis){
      go(x,south-13)
    }else{
      go(axis,z)
      if(s===bottom)go(axis,south-13)
    }
    if(s===bottom)go(lane,south-13)
    go(lane,s.z)
  }else path.push([lane,z,ground])
  for(const d of [stairRun,stairRun+rest,length]){
    if(!stairs||along(s,z)<d)path.push([lane,s.z+d*s.dir,height(d)])
  }
  const end=s.foot+s.dir*2
  path.push([lane,end,0],[roadX,end,0])
  return path
}

export function buildLabBridge(k,tile){
  const {out,box,line,column,solid,shadow}=k
  const pale=0xe7ded0,metal=0xa7b2b3,trim=0xf4f4ee
  const shape=new T.Shape(labOutline.map(([x,z])=>new T.Vector2(x,-z)))
  const slab=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.64,bevelEnabled:false}).rotateX(-Math.PI/2),
    new T.MeshLambertMaterial({color:0xb4ac9f}))
  slab.position.y=labDeck-.66
  slab.name='实验楼东侧天桥 · 连续桥板'
  slab.castShadow=slab.receiveShadow=true
  k.group.add(slab)
  k.floor(labOutline,labDeck,'#d4d2ce')
  function rail(x,z,u,v,y,h=y){
    for(const j of [.33,.6,.87,1.13])line(j<1?metal:trim,[x,y+j,z],[u,h+j,v],j<1?.04:.056)
    const n=Math.ceil(Math.hypot(x-u,z-v)/2.25)
    for(let i=0;i<=n;i++)box(metal,x+(u-x)*i/n,y+.56+(h-y)*i/n,z+(v-z)*i/n,.09,1.13,.09)
  }
  function edge(x,z,u,v){
    const w=Math.abs(u-x)+.25,d=Math.abs(v-z)+.25
    out(pale,(x+u)/2,labDeck-.21,(z+v)/2,w,.83,d)
    box(trim,(x+u)/2,labDeck+.2,(z+v)/2,w+.04,.09,d+.04)
    rail(x,z,u,v,labDeck)
  }
  // No railing across a doorway or the head of a flight.
  for(const [x,z,u,v] of edges)if(x!==u||x!==west&&x!==east)edge(x,z,u,v)
  edge(west,labs[0][1]+11,west,labCourt.north)
  edge(west,labCourt.south,west,labs[1][1]-13)
  for(let i=2;i<labs.length;i++)edge(west,labs[i-1][1]+13,west,labs[i][1]-13)
  const pierTop=labDeck-.66
  function support(x,z){
    column(pale,x,pierTop/2,z,1.08,pierTop,1.08)
    column(0x908d86,x,.26,z,1.2,.52,1.2)
    column(trim,x,pierTop-.15,z,1.4,.31,1.4)
    solid(x,z,1.2,1.2)
    shadow(x,.044,z,4,4)
  }
  // Locate supports from the doors and cross streets rather than stepping
  // a regular grid through both. Each landing has one continuous beam.
  function beam(z,end){
    support(roadX-8,z)
    support(right-.6,z)
    if(end>right)support(right+4,z)
    // Keep the beam mostly inside the deck above 博雅路.
    out(0xc8bfb1,(west+end)/2,pierTop+.18,z,end-west,.48,1.16)
  }
  for(const [,z] of labs){
    const end=links.find(link=>link[2]===z)?.[1]??right
    for(const s of [-1,1])beam(z+s*10,end)
  }
  for(const {mid} of academicGaps.slice(0,labs.length-1)){
    for(const s of [-1,1])beam(mid+s*11,right)
  }
  const cross=teachingNodes.eng8[1],middle=teachingNodes.eng9[1]
  for(const [a,b] of [[north,cross-6],[cross+6,middle-6],[middle+6,south]])
    tile(0xcfcac1,axis,.027,(a+b)/2,10,b-a)
  tile(0xc7c6c1,(east+right)/2,.027,(bottom.foot+labCourt.south)/2,east-right,bottom.foot-labCourt.south)
  for(const portal of labEastPortals){
    buildEastHallPortal(k.group,portal,3)
    out(trim,west+1.5,labDeck+portal.wall.height+.09,portal.z,3,.18,2*portal.extent)
  }
  for(const s of labStairs){
    const {x,z,dir,w}=s
    // Recess the collider by one tread to allow a step up from the pavement.
    solid(x,z+dir*(length-.42)/2,w,length-.42)
    tile(0xd1cbc3,x,.029,s.foot+dir*1.5,w+.8,3.2)
    for(let f=0;f<2;f++){
      const start=f*(stairRun+rest)
      for(let i=0;i<18;i++){
        const d=start+i*.36,v=z+dir*(d+.18),h=height(d)
        out(0x898783,x,h/2,v,w,h,.363)
        box(0xcac5b9,x,h+.007,v+dir*.14,w,.019,.066)
      }
      const lo=z+dir*start,hi=lo+dir*stairRun
      for(const side of s===bottom?[-1,0,1]:[-1,1]){
        const u=x+side*(w/2-.13)
        rail(u,lo,u,hi,height(start),height(start+stairRun))
        if(!f)rail(u,hi,u,hi+dir*rest,labDeck/2)
        if(side){
          const y=height(start)-labDeck/4
          out(pale,u,y+.06,(lo+hi)/2,.37,.38,Math.hypot(stairRun,labDeck/2),0,dir*Math.atan(labDeck/2/stairRun))
          if(!f)out(pale,u,labDeck/2+.06,hi+dir*rest/2,.37,.38,rest+.06)
        }
      }
    }
    out(0xc4bfb7,x,labDeck/4,z+dir*length/2,w,labDeck/2,rest)
  }
}
