import {academicDepth,academicSection,academicPostOffsets} from './academicPlan.js'
import {academicStair,buildAcademicStair,descend,along,withinStair,stairHeight} from './academicStairs.js'
import {spineHalfWidth as half} from './teachingRoads.js'

// On the south junction the two projecting floors wrap the tall end
// columns. Leave the central bay open all the way up to the lattice.
export const canopyPier=half+1.5,canopyEnd=academicDepth/2-3
const inner=half-2.4
export function balconyPlan({block,dir,face},axis,base){
  const [cx,z,,d,,name]=block,{floorY,length}=academicSection(block)
  const edge=axis+dir*half,back=cx-dir*length/2,lip=axis+dir*inner
  const y=floorY(1)+.175,north=z-d/2,south=z+d/2
  // The west flight climbs south, keeping the information wall to the
  // north of the doors visible from the centre of the narrower bridge.
  const start=dir>0?north:south,end=dir>0?south:north
  // Add treads within the same opening and retain the half-landing.
  const count=Math.ceil((y-base)/.36)
  const stair=academicStair((edge+lip)/2,z-dir*12,half-inner,dir,y,base,9,2,count,3.77/count)
  const turn=start+dir*1.5,outline=[[edge,start],[back,start],[back,end],[edge,end],
    [edge,stair.z],[lip,stair.z],[lip,turn],[edge,turn]]
  const pier=axis+dir*canopyPier,jamb=face+dir*.5
  const posts=[]
  for(const side of [-1,1]){
    posts.push([pier,z+side*canopyEnd,.49])
    for(const [i,offset] of academicPostOffsets(d).entries())
      posts.push([jamb,z+side*offset,i===1?.385:.44])
  }
  return {name,dir,z,y,edge,back,north,south,turn,lip,stair,outline,posts,pier,jamb}
}

export function balconyHeight(b,x,z,h,r){
  const {dir,y,edge,back,north,south,turn,lip,stair,posts}=b
  if(withinStair(stair,x,z))return stairHeight(stair,x,z,h,r)
  if(h<=stair.base+.22)return
  if(Math.abs(y-h)>.22)return null
  const margin=r+.18
  if(z<north+margin||z>south-margin||(back-x)*dir<margin)return null
  if((x-edge)*dir<margin){
    if((x-lip)*dir<margin||(z-turn)*dir<margin||(z-stair.z)*dir>0)return null
  }
  if(posts.some(([u,v,half])=>Math.abs(u-x)<half+r&&Math.abs(v-z)<half+r))return null
  return y
}

// Reach the stair by following a clear line between rows of piers, then
// turn on the stair landing. Keep the route level through both turns.
export function leaveBalcony(b,x,z,h,path){
  const {dir,y,edge,pier,jamb,turn,stair}=b
  const onSteps=withinStair(stair,x,z)
  if(onSteps)path.push([stair.x,z,h])
  else{
    const v=(turn+stair.z)/2
    if((x-edge)*dir>0){
      const u=(x-jamb)*dir>0?jamb+dir*2:(x-pier)*dir>0?(jamb+pier)/2:(edge+pier)/2
      path.push([u,z,y],[u,v,y])
    }else path.push([x,v,y])
    path.push([stair.x,v,y],[stair.x,stair.z,y])
  }
  descend(path,stair,stair.x,onSteps?along(stair,z):0)
  path.push([stair.x,b.z,stair.base])
}

export function buildBalcony(k,b,rail){
  const {out,box,sign}=k
  const {name,z,y,edge,back,dir,outline,stair,pier,jamb,north,south,turn}=b
  const pale=0xe8dfd1,cap=0xf9f6ee,steel=0x6b7777
  // A thin shadow line below the pale fascia continues the wing's sill.
  out(pale,(edge+back)/2,y-.29,z,Math.abs(back-edge),.54,south-north)
  out(pale,stair.x,y-.29,(turn+stair.z)/2,stair.w,.54,Math.abs(stair.z-turn))
  k.floor(outline,y,'#e1dacb')
  for(const [i,[x,v]] of outline.entries()){
    if(i===1||i===4)continue // facade and the open stair head
    const [u,w]=outline[(i+1)%outline.length],a=(x+u)/2,c=(v+w)/2
    const width=Math.abs(u-x)+.28,depth=Math.abs(w-v)+.28
    out(cap,a,y-.17,c,width,.52,depth)
    box(0x9e9385,a,y-.47,c,width,.09,depth)
    box(pale,a,y+.14,c,width,.16,depth)
    rail(x,v,u,w,y)
  }
  for(const side of [-1,1]){
    out(pale,(edge+back)/2,y-.68,z+side*canopyEnd,Math.abs(back-edge),.32,.86)
    box(0xfff5d8,(pier+jamb)/2,y-.59,z+side*8.5,2.5,.09,.44)
  }
  // Close the atrium between the two occupied wings behind the balcony.
  box(0x425967,back+dir*.07,y+1.73,z,.14,3.46,10.35)
  for(let j=-3;j<=3;j++)box(cap,back-dir*.04,y+1.73,z+j*1.46,.1,3.46,.095)
  box(steel,back-dir*.05,y+1.05,z,.08,.13,10.35)
  out(pale,back-dir*.42,y+3.45,z,1.32,.29,10.6)
  sign(back-dir*.12,y+2.79,z,4.82,.83,-dir*Math.PI/2,name+'　3F')
  buildAcademicStair(k,stair,rail)
  const u=edge-dir*.16,v=stair.foot+dir*.09
  box(steel,u,stair.base+1.45,v,.11,2.9,.11)
  sign(u,stair.base+2.52,v+dir*.07,2.78,.7,dir>0?0:Math.PI,'↑ 三楼阳台')
}
