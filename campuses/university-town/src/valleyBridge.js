import {Group} from 'three'
import {buildProps} from './props.js'
import {westLab,westLabDoor} from './techPlan.js'
import {nearTechBridge,techBridgeHeight,techBridgeExit} from './valleyTechBridge.js'

// Looking east from the street, north is the left end of the façade.
// The gallery covers only the inner flight. Both the landing and the lower
// flight can therefore have a second, walkable surface at the same X/Z.
const wall=westLab[0]-westLab[2]/2,north=westLab[1]-westLab[3]/2,rim=north+westLab[3]
// Set the outer face just inside the curved fire lane's clearance line.
const y=4,left=wall-5.28,right=wall-.4,edge=wall-2.77,flightWidth=2.22
const stairX=(left+right)/2,upperX=left+flightWidth/2,lowerX=right-flightWidth/2
const upperRail=left+flightWidth,lowerRail=right-flightWidth
const back=north+.56,bend=back+3.41,head=bend+7.02,turnZ=(back+bend)/2,run=head-bend
// Leave 2.1 m clear under the thin gallery slab at the half-landing.
const midY=1.71,axis=rim-1.5,galleryX=(edge+wall)/2
const west=left,east=wall-3.14,x=(west+east)/2
// The bridge meets the existing north stair landing of 教六, before the classroom row.
const south=467-3.44,door=westLabDoor
const parts=[[west,east,rim,south],[left,wall,head,rim],[edge,wall,north,head],
  [left,right,back,head],[wall,wall+door.depth,door.z-door.width/2,door.z+door.width/2]]
export const valleyBridge={x,y,west,east,north,south,axis,head,stairX,left,right,wall,rim,parts,
  upperX,lowerX,flightWidth,bend,turnZ,back,midY,edge,galleryX,door}
export const valleyBridgeStart={area:'campus',x:lowerX,z:head+2.15,ground:0,
  yaw:0,pitch:.18,label:'教六 · 北侧天桥'}
function nearWestBridge(u,z,pad){
  return u>=left-pad&&u<=wall+door.depth+pad&&z>=north-pad&&z<=south+pad&&
    parts.some(([a,b,c,d])=>u>=a-pad&&u<=b+pad&&z>=c-pad&&z<=d+pad)
}
export function nearValleyBridge(u,z,pad=0){
  return nearWestBridge(u,z,pad)||nearTechBridge(u,z,pad)
}
function stairY(u,z){
  const t=Math.max(0,(z-bend)/run)
  return u<stairX?midY+(y-midY)*t:midY*(1-t)
}
export function onValleyBridge(u,z,h){
  if(!(h>0&&nearWestBridge(u,z,0)))return false
  if(Math.abs(h-y)<.01&&(z>=head||u>=edge))return true
  return z>=back&&z<head&&u<=right&&Math.abs(h-stairY(u,z))<.01
}
export function onLabGallery(u,z,h){
  return z<head&&u>=edge&&Math.abs(h-y)<.01&&nearWestBridge(u,z,0)
}

export function valleyBridgeHeight(u,z,prev,r=.235){
  if(!nearWestBridge(u,z,r+.2))return techBridgeHeight(u,z,prev,r)
  if(z>=south)return
  const margin=r+.14
  if(z<head&&!(u>=edge&&Math.abs(prev-y)<.23)){
    // Only the half-landing crosses the central divider.
    if(z<back+margin||u<left+margin||u>right-margin)return prev>0?null:undefined
    if(z>bend-margin&&u>upperRail-margin&&u<lowerRail+margin)return null
    const h=stairY(u,z)
    return Math.abs(h-prev)<.23?h:null
  }
  if(prev<.23&&z>=head){
    if(z<head+margin&&Math.abs(u-lowerX)<flightWidth/2-margin)return 0
    if(!prev)return
  }
  if(Math.abs(prev-y)>.23||u<west+margin||z<north+margin)return null
  if(z>rim-margin&&u>east-margin)return null
  if(z<head+margin&&u>upperRail-margin&&u<edge+margin)return null
  const doorway=Math.abs(z-door.z)<door.width/2-.08-r
  const limit=doorway?wall+door.depth-.14:wall-.5
  if(u>limit-r)return null
  return y
}

export function valleyBridgeExit({x:u,z,ground}){
  if(!onValleyBridge(u,z,ground))return techBridgeExit({x:u,z,ground})
  const path=[]
  function via(a,b,h){
    const [lastX,lastZ]=path.at(-1)??[u,z]
    if(Math.hypot(a-lastX,b-lastZ)>.001)path.push([a,b,h])
  }
  const gallery=onLabGallery(u,z,ground)
  if(gallery){
    via(galleryX,z,y)
    via(galleryX,axis,y)
  }else if(z>=head){
    if(z>rim)via(x,z,y)
    via(z>rim?x:u,axis,y)
  }
  if(gallery||z>=head)via(upperX,axis,y)

  // Centre on each flight before descending. Even directly above the
  // half-landing, the gallery must exit through the south platform first.
  if(!gallery&&z>bend&&z<head&&u>stairX)via(lowerX,z,ground)
  else{
    if(!gallery&&z<=bend)via(u,turnZ,midY)
    else{
      via(upperX,gallery?head:Math.min(z,head),ground)
      via(upperX,bend,midY)
      via(upperX,turnZ,midY)
    }
    via(lowerX,turnZ,midY)
    via(lowerX,bend,midY)
  }
  const exitZ=valleyBridgeStart.z
  via(lowerX,head,0)
  path.push([lowerX,exitZ,0],[1093.95,exitZ,0],[1093.95,451,0])
  return path
}

export function buildValleyBridge(k){
  const {out,box,line,solid,shadow}=k
  const ivory=0xede8d9,concrete=0xd2ccbd,gold=0xc9b06e,steel=0x96a2a2
  function rail(a,b,c,d){
    const n=Math.ceil(Math.hypot(c-a,d-b)/1.42)
    for(let i=0;i<=n;i++)box(steel,a+(c-a)*i/n,y+.54,b+(d-b)*i/n,.073,1.08,.073)
    for(const h of [.23,.48,.74,1.06])
      line(h>1?0xf3f3eb:0xc9d0ce,[a,y+h,b],[c,y+h,d],h>1?.052:.03)
  }
  function pier(u,z,h){
    out(ivory,u,h/2,z,.49,h,.49)
    out(0x96958c,u,.19,z,.57,.38,.57)
    out(concrete,u,h-.12,z,.76,.26,.67)
    solid(u,z,.57,.57)
    shadow(u,.071,z,1.96,1.84)
  }
  function support(a,b,z){
    for(const u of [a+.42,b-.34])pier(u,z,3.46)
    out(ivory,(a+b)/2,3.49,z,b-a-.2,.31,.72)
  }

  // One tiled deck from the north door to the bridge. The edge rail stops
  // before the top tread, leaving the street-side turn open to the sky.
  for(const [a,b,c,d] of parts.slice(0,3)){
    const depth=c===north?.18:.4
    out(concrete,(a+b)/2,y-depth/2-.005,(c+d)/2,b-a,depth,d-c)
  }
  k.floor([[west,head],[edge,head],[edge,north],[wall,north],[wall,rim],
    [east,rim],[east,south],[west,south]],y,'#cecac0')
  rail(wall,north,edge,north)
  rail(edge,north,edge,head)
  rail(edge,head,upperRail,head)
  rail(east,rim,wall,rim)
  for(const z of [head+.48,rim-.48])support(left,wall,z)
  // Ahead of the curved fire lane, then on the opposite pavement.
  for(const z of [442.1,456.7,462.2])support(west,east,z)
  for(const u of [west,east]){
    const length=south-rim,mid=(rim+south)/2
    out(gold,u,y-.28,mid,.18,.56,length)
    box(0xffefcc,u,y-.04,mid,.2,.083,length)
    out(ivory,u,y+.056,mid,.19,.13,length)
    rail(u,rim,u,south)
  }
  for(const z of [bend+2,head-1.8]){
    box(steel,lowerX,y-.18,z,.24,.018,.94)
    box(0xfff4d4,lowerX,y-.187,z,.19,.01,.87)
  }

  function parapet(a,b,c,d,h=y,end=h){
    const len=Math.hypot(c-a,d-b),yaw=Math.atan2(c-a,d-b)
    const u=(a+c)/2,v=(b+d)/2,center=(h+end)/2
    out(0xf7f5ed,u,center+.19,v,.19,1.15,len,yaw,0,0,end-h)
    out(0xe5e6e2,u,center+.79,v,.25,.07,len,yaw,0,0,end-h)
    const n=Math.ceil(len/1.35)
    for(let i=0;i<n;i++)box(steel,a+(c-a)*i/n,h+(end-h)*i/n+.93,b+(d-b)*i/n,.054,.28,.054)
    line(0xb1bcbd,[a,h+1.065,b],[c,end+1.065,d],.044)
  }
  parapet(left,head,left,rim)
  out(concrete,stairX,midY-.19,turnZ,right-left,.36,bend-back)
  k.floor([[left,back],[right,back],[right,bend],[left,bend]],midY,'#cecac0')
  solid(stairX,(back+head)/2,right-left,head-back)
  for(const u of [left+.36,right-.36])pier(u,turnZ,midY-.36)
  parapet(left,back,right,back,midY)
  for(const u of [left,right])parapet(u,back,u,bend,midY)

  // Opposite slopes share a landing, with separate riser counts to keep
  // both flights close to the same riser height.
  for(const [u,end,steps] of [[upperX,y,16],[lowerX,0,12]]){
    const delta=end-midY,dir=Math.sign(delta),tread=run/steps,rise=delta/steps
    out(concrete,u,(midY+end)/2-.19,(bend+head)/2,flightWidth,.34,run,0,0,0,delta)
    for(let i=0;i<steps;i++){
      const v=bend+(i+.5)*tread,h=midY+(i+(dir>0?1:0))*rise
      const nose=v-dir*tread/2
      out(0xcac7bf,u,h-.116,v,flightWidth,.232,tread)
      box(0x898984,u,h+.002,nose+dir*.052,flightWidth-.21,.009,.033)
      box(0xeee6ce,u,h-.025,nose+dir*.009,flightWidth-.2,.046,.026)
    }
    for(const side of [u-flightWidth/2,u+flightWidth/2])parapet(side,bend,side,head,midY,end)
  }
  parapet(upperRail,bend,lowerRail,bend,midY)
  for(const u of [lowerRail,right])box(steel,u,.93,head,.054,.28,.054)

  // Keep the cut-through from the foot of the stairs to the street clear.
  const parking=new Group()
  parking.name='研究院西梯 · 架空层单车位'
  parking.position.y=.045
  k.group.add(parking)
  const bikes=[]
  for(const [u,v,count] of [[upperX,head-1.92,4],[x,439.65,4],[x,443.56,2]]){
    const length=count*.84
    for(let i=0;i<count;i++){
      const z=v+(i+.5)*.84-length/2
      bikes.push({x:u+.045*Math.sin(i),z,blue:i%3!==1,yaw:.09*Math.cos(i)})
      for(const t of [.43,.97])box(steel,u+t,.32,z,.055,.62,.055)
      line(steel,[u+.43,.62,z],[u+.97,.62,z],.037)
    }
    // The metal hoops at the front of the bay stay once the bikes leave.
    solid(u+.7,v,.6,length)
    k.parkedSolid('bike',u,v,2,length)
    for(const s of [-1,1]){
      box(0xf4f1dd,u,.055,v+s*length/2,2.1,.012,.065)
      box(0xf4f1dd,u+s*1.05,.055,v,.065,.012,length)
    }
  }
  buildProps(parking,{bikes})
  k.floor([[1096.55,418.5],[wall,418.5],[wall,rim],[1115,rim],
    [1115,446.9],[1096.55,446.9]],.043,'#b2afa7')
  shadow(x,.073,443,6,14)
  shadow(stairX,.074,(back+rim)/2,5.5,rim-back+2)
}
