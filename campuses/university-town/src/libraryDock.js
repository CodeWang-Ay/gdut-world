import {junctions} from './campusPlan.js'
import {hallKit} from './campusHallKit.js'
import {gardenTrails,lakeWalk,libraryShore} from './libraryGardenPlan.js'
import {buildSlip,dockHeight} from './rowingDock.js'

// The approach follows the existing plaza and south stair. Offset the
// gangway a little east to clear the reeds on the sloping shoreline.
const x=1115,edge=821.7,landZ=edge-1.03,span=2.35
const rampX=x+.5,neck=.84,join=820.1,base=.14
// End each plank on the diagonal waterline. The whole width of the
// brick promenade, including the far side of the ramp, stays level.
const bank=libraryShore.findIndex(([u])=>u>rampX)
const [ax,az]=libraryShore[bank-1],[bx,bz]=libraryShore[bank]
const shore=u=>az+(bz-az)*(u-ax)/(bx-ax)
const start=shore(rampX)
const approach=junctions.rail
export const libraryDock={
  id:'libraryDock',name:'图书馆码头',x,z:edge+2.3,yaw:Math.PI,
  landX:x,landZ,ground:dockHeight,approach,
  path:[approach,[1174,726],[1174,748],[1164,774],[1130,774],gardenTrails[1][0],lakeWalk[0],
    [rampX,start,base],[rampX,join,dockHeight],[x,landZ,dockHeight]]
}

const level=(u,z)=>z>=join?dockHeight:base+(dockHeight-base)*(z-shore(u))/(join-shore(u))
export function libraryDockHeight(u,z,r=0){
  const margin=r+.08
  if(z<shore(u)||z>edge+margin||Math.abs(u-x)>span+margin)return
  const side=Math.abs(u-rampX)
  if(z<join-margin&&side>neck+margin)return
  if(z>edge-margin||Math.abs(u-x)>span-margin||z<join+margin&&side>neck-margin)return null
  return level(u,z)
}

export function libraryBoarding(p){
  return Math.abs((p.ground??0)-dockHeight)<.12&&Math.abs(p.x-x)<=1.375&&
    libraryDockHeight(p.x,p.z)===dockHeight
}

// Walk across the landing before turning onto the narrower gangway.
export function libraryDockExit(p){
  if(libraryDockHeight(p.x,p.z)==null)return
  const path=[lakeWalk[0]]
  if(p.z>start)path.unshift([rampX,start])
  if(p.z>=join&&Math.abs(p.x-rampX)>neck-.4)path.unshift([rampX,p.z])
  return path
}

export function libraryDockClearance(u,z,r=0){
  return z>=lakeWalk[0][1]-r&&z<=edge+r&&
    (z<join-r?Math.abs(u-rampX)<neck+.6+r:Math.abs(u-x)<span+r)
}

export function libraryDockBlocksBoat(u,z,r){
  if(z<shore(rampX-neck)-r||z>edge+.33+r)return false
  return z<join-r-.08?Math.abs(u-rampX)<neck+r+.08:Math.abs(u-x)<span+r+.08
}

const timber=0x865a3c,metal=0x344946,cream=0xe6decb
const planks=[0xbca58c,0xc4ad93,0xb69a80,0xbca58c]
export function buildLibraryDock(scene){
  const k=hallKit(scene,libraryDock.name,0,0)
  const [a,b]=lakeWalk[0],pathEnd=812.9,length=Math.hypot(rampX-a,pathEnd-b)
  k.out(0xd5cbb7,(rampX+a)/2,.005,(pathEnd+b)/2,2*neck,.1,length,Math.atan2(rampX-a,pathEnd-b))
  const n=14,width=2*neck/n
  for(let i=0;i<n;i++){
    const u=rampX-neck+width*(i+.5),from=shore(u),mid=(from+join)/2
    const tilt=-Math.atan2(dockHeight-base,join-from)
    k.out(planks[i%planks.length],u,level(u,mid)-.072,mid,width-.003,.144,(join-from)/Math.cos(tilt),0,tilt)
  }
  k.out(timber,x,dockHeight-.145,(join+edge)/2,2*span,.2,edge-join)
  const step=(edge-join)/7
  for(let i=0;i<7;i++)
    k.out(planks[i%planks.length],x,dockHeight-.024,join+step*(i+.5),2*span,.048,step-.008)
  function rail(u,z,v,w){
    const count=Math.ceil(Math.hypot(u-v,z-w)/1.6)
    for(let j=0;j<count;j++){
      const px=u+(v-u)*j/count,pz=z+(w-z)*j/count,top=level(px,pz)+1
      k.column(metal,px,top/2-.08,pz,.115,top+.16,.115)
      k.cyl(cream,px,top+.03,pz,.135,.06,.135)
    }
    for(const h of [.3,.58,.82,1])
      k.line(h===1?timber:cream,[u,level(u,z)+h,z],[v,level(v,w)+h,w],h===1?.047:.014)
  }
  for(const side of [-1,1]){
    const u=rampX+neck*side,v=x+span*side
    rail(u,shore(u),u,join)
    rail(u,join,v,join)
    rail(v,join,v,edge)
    rail(v,edge,x+.55*side,edge)
    k.column(0xb3aca2,v,.26,edge-.2,.32,.65,.32)
  }
  buildSlip(k,x,edge,1,4)
  // Read the same station sign from the lake and the library steps.
  const board=x-1.35,y=dockHeight+1.49
  for(const u of [board-.68,board+.68])k.column(metal,u,y-.34,join,.06,.67,.06)
  k.out(timber,board,y,join,2,.49,.085)
  for(const side of [-1,1])k.sign(board,y,join+side*.047,1.92,.41,side<0?Math.PI:0,
    libraryDock.name,'','#126558','#fffae9')
  const ring=j=>[x+1.51+.34*Math.cos(j*Math.PI/12),dockHeight+.57+.34*Math.sin(j*Math.PI/12),edge+.095]
  for(let j=0;j<24;j++)k.line(j%6<2?cream:0xed632b,ring(j),ring(j+1),.067)
  k.finish()
}
