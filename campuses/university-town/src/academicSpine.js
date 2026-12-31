import {labCourt,courtWells,courtExit,atCourtPier,buildLabCourt} from './labCourt.js'
import * as T from 'three'
import {academicRows,academicLabel,academicGaps,academicSection,scienceHall,academicDeck,spineDoorHalf as door,spineLobbyDepth as depth} from './academicPlan.js'
import {academicApproaches,spineHalfWidth as half} from './teachingRoads.js'
import {along,withinStair,academicStair,buildAcademicStair,stepLevel,stairHeight,stairLane,descend} from './academicStairs.js'
import {balconyPlan,balconyHeight,leaveBalcony,buildBalcony,canopyPier,canopyEnd} from './academicBalconies.js'
import {inside} from './campusPlan.js'
import {buildInformationEntrance} from './informationEntrance.js'
import {gallerySlab} from './labSlabs.js'
import {buildCollegePortal} from './computerEntrance.js'
import {bridgePortal,atBridgeFront,buildEastHallPortal,buildLabDisplay} from './bridgeEntrances.js'
import {buildMechanicalEntrance} from './mechanicalEntrance.js'
import {buildPhysicsEntrance,physicsBlocked} from './physicsEntrance.js'
import {buildIcEntrance} from './icEntrance.js'
import {buildCivilEntrance} from './civilEntrance.js'

// A common second floor between the engineering and laboratory buildings.
// The opposite ends of the buildings have their own galleries.
export const spineX=academicApproaches[0][0][0],spineY=academicDeck
const landing=13
const rows=academicRows.map(([west,east])=>({
  z:east[1],sides:[west,east].filter(Boolean).map(block=>{
    const [x,,width]=block,dir=Math.sign(x-spineX)
    return {block,dir,face:x-dir*width/2}
  })
}))
// Like the west entrance of 工一, the doors and the whole display bay
// meet the approach at one facade, in front of the structural posts.
function spinePortal(key){
  const {block,dir}=rows.flatMap(row=>row.sides).find(s=>academicLabel(s.block)===key)
  const p=bridgePortal(block,dir,landing)
  p.hall.west=spineX+half
  return p
}
export const mechanicalLabPortal=spinePortal('实一')
const labTwo=spinePortal('实二'),labThree=spinePortal('实三'),science=spinePortal('理学院')
export const labPortals=[mechanicalLabPortal,labTwo,labThree,science]
export const eastHallPortals=['工二','工三','工四'].map(spinePortal)
export const spinePortals=[...labPortals,...eastHallPortals]
export const civilWall=labTwo.wall,icWall=science.wall
const length=16
const ends=academicApproaches.map(([[x,foot],road],i)=>{
  const dir=i?1:-1,z=foot-dir*length
  const flights=i?[academicStair(x,z,half*2,dir,spineY,0,length,3,12,.36,4)]:
    [-1,1].map(side=>academicStair(x+side*2.5,z,3.6,dir,spineY,0,length,3,12,.36))
  return {z,foot,road,dir,flights}
})
const [north,south]=ends
// The main stairs rise at the cross court. Only the narrow gallery
// against 实四 continues north to the separate stair at the building corner.
const labFour=rows[0],labFace=labFour.sides[0].face,sideEdge=labFace-4.6
// The west edge steps in beyond the entrance to make room for the
// eastern flight. Preserve the existing 实四 doorway and corner stair.
const insetZ=labFour.z+6,stairEdge=labFace-3.75
const galleryEdge=z=>z<insetZ?sideEdge:stairEdge
// The first riser is flush with the north facade. Measure both flights
// back along the wall to locate the upper landing and its support.
export const physicsPortal={x:labFace+3.9,z:labFour.z,depth:depth-3.9}
const labNorth=labFour.z-labFour.sides[0].block[3]/2,cornerLength=14
export const cornerStair=academicStair((sideEdge+labFace)/2,labNorth+cornerLength,3.4,-1,spineY,0,cornerLength,2,14,6.12/14)
export const forecourtTrees=[[spineX+3.65,658,10],[spineX-3.65,662,10.5],
  [spineX-3.65,670,11],[spineX-3.65,677,12]]
const verge=north.road[1]+5,sidePiers=[cornerStair.z+2,labFour.z+10,labCourt.north-1.5]
const pathWidth=7.6,girder=half-.85,bypass=half+1.42,turn=south.z-2
export const spineBalconies=rows.at(-1).sides.map(side=>balconyPlan(side,spineX,spineY))
// The east entrance of 工一 faces the central bridge. The wall occupies
// the bay to the right of the doors when approaching from the bridge.
const [firstBalcony]=spineBalconies
const faceX=rows.at(-1).sides[0].face,axis=firstBalcony.z
const wallStart=axis-landing+.24,wallEnd=axis-4
export const informationPortal={x:faceX,z:axis,half:2.55,extent:landing,depth:firstBalcony.edge-faceX,
  viewDepth:spineX-faceX,
  wall:{north:wallStart,south:wallEnd,z:(wallStart+wallEnd)/2,width:wallEnd-wallStart},
  top:firstBalcony.y-.56}
const balconyAt=x=>spineBalconies[Number(x>spineX)]
const [wide]=south.flights
export const southStairStart={area:'campus',x:spineX+wide.w/8,z:south.foot+4.2,ground:0,yaw:0,pitch:.29,label:'中央天桥 · 南侧大阶梯'}
const east=spineBalconies[1]
export const scienceBalconyStart={area:'campus',x:(east.pier+east.jamb)/2,z:east.south-3.4,ground:east.y,yaw:2.44,pitch:-.49,label:'理学院 · 三楼阳台'}
const [,northRoad,middleRoad,southRoad]=academicGaps
const sheltered=[[north.foot,northRoad.mid-6],[northRoad.mid+6,middleRoad.mid-6],[middleRoad.mid+6,southRoad.mid-6],[southRoad.mid+6,turn]]
export const spineStairs=[...north.flights,cornerStair,wide]
export const spineStart={area:'campus',x:spineX,z:north.z+3,ground:spineY,yaw:Math.PI,pitch:-.045,label:'实验区中央天桥'}

// Follow the outline into each lobby. Use the same perimeter for the slab,
// guardrails, walking surface and map. The south stair occupies the entire end.
function flank(side){
  // 实四's west gallery shares the north landing, just inside the edge
  // of the main span. Start at the gallery to avoid doubling back.
  const x=spineX+side*half,points=[[side===1?stairEdge:x,north.z]]
  if(side===1){
    const s=cornerStair,{z}=labFour
    points.push([stairEdge,insetZ],[sideEdge,insetZ],[sideEdge,s.z],[s.x-s.w/2,s.z],[s.x+s.w/2,s.z],
      [labFace,s.z],[labFace,z-door],[labFace+depth,z-door],[labFace+depth,z+door],
      [labFace,z+door],[labFace,labCourt.north],[labCourt.east,labCourt.north],
      [labCourt.east,labCourt.south],[x,labCourt.south])
  }
  for(const {z,sides} of rows.slice(1)){
    const entry=sides.find(s=>s.dir===side)
    const a=entry.face,b=a+side*depth
    points.push([x,z-landing],[a,z-landing],[a,z-door],[b,z-door],
      [b,z+door],[a,z+door],[a,z+landing],[x,z+landing])
  }
  return [...points,[x,south.z]]
}
const openings=end=>end.flights.flatMap(({x,z,w})=>[[x-w/2,z],[x+w/2,z]])
export const spineOutline=[...flank(-1),...flank(1).reverse(),...openings(north).reverse()]
// A single row of openings on the wooded (western) side. Keep the
// central aisle and the full landing immediately above both stairs solid.
const wellX=spineX-half+2.85,spacing=(labCourt.south-north.z)/5
const slots=[1,2,3,4].map(i=>north.z+i*spacing)
export const spineWells=slots.map(z=>[
  [wellX-1.15,z-2],[wellX-1.15,z+2],[wellX+1.15,z+2],[wellX+1.15,z-2]
])
spineWells.push(...courtWells)
const inCourt=(x,z,r=0)=>x>=(z<north.z?stairEdge:spineX+half)-r&&x<=labCourt.east&&z>=labCourt.north-r&&z<=labCourt.south+r
const onDeck=(x,z)=>(inside(x,z,spineOutline)||x===labCourt.east&&inCourt(x,z))&&!spineWells.some(well=>inside(x,z,well))
const edges=[spineOutline,...spineWells].flatMap(loop=>loop.map(([x,z],i)=>[x,z,...loop[(i+1)%loop.length]]))
  .filter(([x,,u])=>x!==labCourt.east||u!==x)
  .filter(([x,z,u,v])=>z!==v||!spineStairs.some(s=>s.z===z&&Math.abs(s.x-(x+u)/2)<.001))
const atEdge=(x,z,r)=>edges.some(([a,b,u,v])=>x>=Math.min(a,u)-r&&x<=Math.max(a,u)+r&&
  z>=Math.min(b,v)-r&&z<=Math.max(b,v)+r)
function atEastDoor(x,z,r){
  const dx=faceX-x,dz=Math.abs(z-axis),{half}=informationPortal
  if(dz>landing+r)return false
  return Math.abs(dx)<.26+r&&dz>=half-r||
    dx>=-r&&dx<=half+r&&Math.abs(dz-half)<.14+r
}
const atSpineEntrance=(x,z,r)=>spinePortals.some(p=>atBridgeFront(p,x,z,r))
const flight=(x,z)=>spineStairs.find(s=>withinStair(s,x,z))
const byBalcony=(x,z,r)=>Math.abs(x-spineX)<32+r&&z>=east.north-r&&z<=east.south+r
export function nearSpine(x,z,r=0){
  if(inCourt(x,z,r))return true
  if(z>=verge-r&&z<=north.z+r&&x>=spineX-half-r&&x<=labFace+r)return true
  if(z<cornerStair.foot-5-r||z>south.foot+5+r||Math.abs(x-spineX)>33+r)return false
  return byBalcony(x,z,r)||Math.abs(x-spineX)<=half+r||rows.some(row=>Math.abs(z-row.z)<=landing+r&&
    row.sides.some(s=>(x-spineX)*s.dir>0))
}
// At ground level only the approaches and the covered footpath belong to
// the walk. Preserve the view and names of intersecting roads and gardens.
export function atSpineAccess(x,z){
  if(z>=cornerStair.foot-5&&z<=cornerStair.foot&&Math.abs(x-cornerStair.x)<=cornerStair.w/2)return true
  if(z>=turn-1.3&&z<=south.foot+5&&Math.abs(x-spineX)<=bypass+1.35)return true
  if(Math.abs(x-spineX)>half)return false
  return ends.some(e=>along(e,z)>=0&&along(e,z)<=length+5)||
    Math.abs(x-spineX)<=pathWidth/2&&sheltered.some(([a,b])=>z>=a&&z<=b)
}
export function onSpine(x,z,h){
  if(!h||!nearSpine(x,z))return false
  const s=flight(x,z)
  if(s||h>=spineY&&byBalcony(x,z,0)){
    const y=spineHeight(x,z,h,0)
    return y!=null&&Math.abs(y-h)<.01
  }
  return Math.abs(h-spineY)<.01&&onDeck(x,z)&&!atCourtPier(x,z,0)&&!atEastDoor(x,z,0)&&!atSpineEntrance(x,z,0)&&!physicsBlocked(physicsPortal,x,z,0)
}
export function spineLandingHeight(x,z,y){
  if(!nearSpine(x,z))return
  const b=balconyAt(x)
  const s=flight(x,z)??(withinStair(b.stair,x,z)?b.stair:null)
  for(const h of [s&&stepLevel(s,along(s,z)),b.y,spineY])
    if(h&&y>h+.32&&spineHeight(x,z,h)===h)return h
}
export function spineHeight(x,z,h=0,r=.235){
  if(!nearSpine(x,z,1))return
  const s=flight(x,z)
  if(s)return stairHeight(s,x,z,h,r)
  if(h>=spineY&&byBalcony(x,z,1)){
    const level=balconyHeight(balconyAt(x),x,z,h,r)
    if(level!==undefined)return level
  }
  if(!h)return // Ground walk and transverse streets continue under the slab.
  if(h<.22&&spineStairs.some(a=>along(a,z)>a.length&&Math.abs(x-a.x)<a.w/2))return 0
  if(Math.abs(h-spineY)>.22||!onDeck(x,z)||atEdge(x,z,r+.19)||atCourtPier(x,z,r)||atEastDoor(x,z,r)||atSpineEntrance(x,z,r)||physicsBlocked(physicsPortal,x,z,r))return null
  return spineY
}
export function spineLocation(x,z,h){
  if(!h&&atSpineAccess(x,z)){
    if(x>=sideEdge&&z<=cornerStair.foot)return '实四 · 西北角小梯'
    const end=ends.find(e=>along(e,z)>=length)
    return '实验区中央天桥 · '+(end?(end.dir<0?'北入口':'南入口'):'桥下步道')
  }
  if(!onSpine(x,z,h))return
  if(inCourt(x,z))return '实四 ↔ 实三 · 架空平台'
  if(h>spineY){
    const b=balconyAt(x)
    return b.name+' · 三楼阳台'+(withinStair(b.stair,x,z)?'楼梯':'')
  }
  const s=flight(x,z)
  if(s===cornerStair)return '实四 · 西北角小梯'
  if(s)return '实验区中央天桥 · '+(s.dir<0?'北梯':'南侧大阶梯')
  if(atLabFourGallery(x,z))return '实验四号楼 · '+(x>labFace?'二楼门厅':'二楼连廊')
  const row=rows.find(row=>Math.abs(z-row.z)<landing)
  if(row&&Math.abs(x-spineX)>half){
    const entry=row.sides.find(s=>(x-spineX)*s.dir>0)
    if(entry)return entry.block[5]+((x-entry.face)*entry.dir>0?' · 二楼门厅':' · 二楼连廊')
  }
  return '实验区中央天桥'
}
export const atLabFourGallery=(x,z)=>x>=galleryEdge(z)&&z<labCourt.north

// On reaching ground level navigation recalculates from the current
// position. Cross into the clear central path before heading to 知行大道.
function forecourtExit(x,z){
  const path=[]
  let v=z
  if(z>north.foot-.5)v=north.foot-3
  else if(x>=cornerStair.x&&z<=cornerStair.z||x>=spineX+half&&z<=cornerStair.foot)v=cornerStair.foot-3
  else{
    const pier=sidePiers.find(p=>x>galleryEdge(p)+.46&&Math.abs(z-p)<1)
    const tree=forecourtTrees.find(([u,b])=>(x-u)*(spineX-u)<0&&Math.abs(z-b)<2.1)
    if(pier)v=pier+(z<pier?-1.5:1.5)
    if(tree)v=tree[1]+(z<tree[1]?-3:3)
  }
  if(v!==z)path.push([x,v,0])
  if(x!==spineX)path.push([spineX,v,0])
  path.push([spineX,verge,0])
  path.push([...north.road,0])
  return path
}

export function spineExit({x,z,ground}){
  if(!ground&&z>=verge&&z<=north.foot&&x>=spineX-half&&x<=labFace)return forecourtExit(x,z)
  if(!ground&&z>=turn-1.3&&z<=south.foot+.5&&Math.abs(x-spineX)<bypass+1.25){
    const u=spineX+(x<spineX?-bypass:bypass),v=south.foot+3
    const path=[]
    if(Math.abs(x-spineX)<girder&&z<south.z){
      path.push([x,turn,0],[u,turn,0])
    }else if(z<south.foot)path.push([u,z,0])
    path.push([z>=south.foot?x:u,v,0],[spineX,v,0],[...south.road,0])
    return path
  }
  if(!onSpine(x,z,ground))return
  const end=z<(north.z+south.z)/2?north:south
  const path=[]
  if(ground>spineY){
    leaveBalcony(balconyAt(x),x,z,ground,path)
    x=path.at(-1)[0]
    z=path.at(-1)[1]
  }
  if(inCourt(x,z)){
    courtExit(path,x,z,ground)
    x=path.at(-1)[0]
    z=labCourt.mid
  }
  const stairs=flight(x,z)
  const s=stairs||(z<north.z?cornerStair:end===south?wide:end.flights[Number(x>spineX)])
  const lane=stairLane(s,stairs?x:spineX+Math.sign(x-spineX))
  if(stairs)path.push([lane,z,ground])
  else{
    // Clear the lobby throat before turning. On the west side keep to
    // the same side of the wells until reaching the stair landing.
    const row=rows.find(row=>Math.abs(z-row.z)<=landing)
    const v=row&&Math.abs(x-spineX)>half?row.z:z
    // Step around an open leaf before crossing the east lobby to the axis.
    const turn=faceX-informationPortal.half-.65
    if(v===axis&&x<faceX&&x>turn&&Math.abs(z-axis)>informationPortal.half){
      x=turn
      path.push([x,z,spineY])
    }
    if(v===labFour.z&&x<physicsPortal.x&&x>physicsPortal.x-1.75&&Math.abs(z-v)>1.34){
      x=physicsPortal.x-1.75
      path.push([x,z,spineY])
    }
    // Clear either raised display before turning toward the shared axis.
    const stand=spinePortals.find(p=>v===p.z&&(z-p.wall.z)*p.dir>0&&
      (x-p.x)*p.dir<0&&atBridgeFront(p,x,p.wall.z,.235))
    if(stand){
      x=stand.wall.x-stand.dir*2
      path.push([x,z,spineY])
    }
    if(v!==z)path.push([x,v,spineY])
    if(s===north.flights[0]&&v>=slots[0]-3){
      const aisle=x<wellX?spineX-girder:spineX
      path.push([aisle,v,spineY],[aisle,north.z+2,spineY],[lane,north.z+2,spineY])
    }else path.push([lane,v,spineY])
    path.push([lane,s.z,spineY])
  }
  descend(path,s,lane,stairs?along(s,z):0)
  const apron=s.foot+s.dir*3
  path.push([lane,apron,0],[spineX,apron,0])
  if(end===north)path.push([spineX,verge,0])
  path.push([...end.road,0])
  return path
}

export function buildAcademicSpine(k,tile){
  const {out,box,line,column,solid,shadow,sign}=k
  const pale=0xe4dbcb,metal=0x87979a,white=0xf7f5eb,stone=0xb3a896,steel=0x4c6266
  const shape=new T.Shape(spineOutline.map(([x,z])=>new T.Vector2(x,-z)))
  for(const hole of spineWells)shape.holes.push(new T.Path(hole.map(([x,z])=>new T.Vector2(x,-z))))
  const slab=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.64,bevelEnabled:false}).rotateX(-Math.PI/2),
    new T.MeshLambertMaterial({color:0xb9b2a7}))
  slab.position.y=spineY-.66
  slab.name='实验区中央天桥 · 连续桥板'
  slab.castShadow=slab.receiveShadow=true
  k.group.add(slab)
  k.floor(spineOutline,spineY,'#e5ded0',spineWells)
  function rail(x,z,u,v,y,h=y){
    for(const j of [.36,.63,.9,1.15])line(j<1?metal:steel,[x,y+j,z],[u,h+j,v],j<1?.035:.06)
    const n=Math.ceil(Math.hypot(x-u,z-v)/2.1)
    for(let i=0;i<=n;i++)box(metal,x+(u-x)*i/n,y+.56+(h-y)*i/n,z+(v-z)*i/n,.09,1.14,.09)
  }
  for(let [x,z,u,v] of edges){
    if(x===u&&rows.some(row=>row.sides.some(s=>s.face+s.dir*depth===x)))continue // open to the gallery
    if(spinePortals.some(p=>x===p.x&&u===x&&Math.abs(z-p.z)<=landing&&Math.abs(v-p.z)<=landing||
      z===v&&(x===p.x||u===p.x)&&Math.abs(Math.abs(z-p.z)-door)<.001))continue
    if(x===faceX&&u===x&&Math.abs(z-axis)<=landing&&Math.abs(v-axis)<=landing)continue // east facade
    if(z===v&&(x===faceX||u===faceX)&&Math.abs(Math.abs(z-axis)-door)<.001)continue
    // The two rails at 实四 protect just the recessed forecourt. Stop the
    // coping at the facade so its ends cannot show through the corridor.
    if(z===v&&Math.abs(Math.abs(z-labFour.z)-door)<.001){
      const stop=physicsPortal.x-.16
      x=Math.min(x,stop)
      u=Math.min(u,stop)
    }
    const w=Math.abs(x-u)+.27,d=Math.abs(z-v)+.27
    out(pale,(x+u)/2,spineY-.24,(z+v)/2,w,.86,d)
    box(white,(x+u)/2,spineY+.19,(z+v)/2,w+.05,.09,d+.05)
    rail(x,z,u,v,spineY)
  }
  buildLabCourt(k,spineY,rail,tile)
  // Under the central span the columns flank the pedestrian path. Leave
  // clear bays across the two streets and the smaller east-west paths.
  // Place beams in the gaps between light wells, never across a shaft.
  const pierTop=spineY-.66
  const beamRows=[north.z+1.5,...slots.map(v=>v+spacing/2)]
  for(const {z} of rows.slice(1)){
    for(const offset of [-24,-12,12,24]){
      const v=z+offset
      if(v>labCourt.south&&v<turn)beamRows.push(v)
    }
  }
  for(const z of beamRows){
    if(academicGaps.some(gap=>Math.abs(gap.mid-z)<(gap.mid===labCourt.mid?3:8)))continue
    out(stone,spineX,pierTop-.13,z,half*2,.3,1.3)
    box(steel,spineX,pierTop-.31,z,3.04,.08,.57)
    box(0xfff6db,spineX,pierTop-.36,z,2.85,.04,.48)
    for(const side of [-1,1]){
      const u=spineX+side*girder
      column(pale,u,pierTop/2,z,1.1,pierTop,1.1)
      column(white,u,pierTop-.29,z,1.6,.25,1.6)
      column(stone,u,.35,z,1.28,.7,1.28)
      solid(u,z,1.28,1.28)
      shadow(u,.05,z,4,4)
    }
  }
  for(const [a,b] of sheltered){
    tile(0xd1c9b9,spineX,.028,(a+b)/2,pathWidth,b-a)
  }
  for(const side of [-1,1]){
    const x=spineX+side*girder
    // Recess the continuous stringers into the slab over the cross streets.
    out(stone,x,pierTop+.18,(north.z+south.z)/2,1.12,.48,south.z-north.z)
  }
  // White roof-level trellises form an open frame over each junction.
  // Keep the central light wells unobstructed, including the view to the deck.
  function canopy(z,[west,east]){
    const a=west.face,b=east.face
    const w=b-a,c=(a+b)/2,bars=Math.round(w/2.3)
    // Tie the lattice into the end frames of the taller wings. The science
    // hall still meets it at its original rooftop canopy.
    out(white,a-.47,29.83,z,.98,.7,2*canopyEnd+.61)
    if(east.block!==scienceHall)out(white,b+.47,29.83,z,.98,.7,2*canopyEnd+.61)
    for(const side of [-1,1]){
      const x=c+side*canopyPier
      out(white,c+side*half,29.83,z,.72,.68,19.5)
      for(const j of [9.5,canopyEnd])out(white,c,29.83,z+side*j,w,.7,.61)
      for(let i=0;i<=bars;i++)out(white,a+i*w/bars,30.1,z+side*(9.5+canopyEnd)/2,.34,.51,canopyEnd-9.5+.1)
      for(let j=-3;j<=3;j++)out(white,c+side*(w/2+half)/2,30.1,z+j*2.35,w/2-half,.51,.34)
      for(const dir of [-1,1]){
        const v=z+dir*canopyEnd
        out(pale,x,14.85,v,.98,29.7,.98)
        out(white,x,29.33,v,1.28,.44,1.28)
        box(stone,x,.53,v,1.11,1.06,1.11)
        solid(x,v,1.11,1.11)
        shadow(x,.049,v,4,4)
      }
    }
  }
  for(const row of rows){
    const {z,sides}=row
    if(sides.length===2)canopy(z,sides)
    for(const {block,dir,face} of sides){
      const edge=spineX+dir*pathWidth/2
      tile(0xd1c9b9,(face+edge)/2,.028,z,Math.abs(face-edge),6.5)
      for(const v of row===labFour?sidePiers.slice(0,2):[z-10,z+10]){
        const lip=row===labFour?galleryEdge(v):spineX+dir*half
        out(stone,(face+lip)/2,spineY-.84,v,Math.abs(face-lip),.49,1.12)
      }
      const portal=spinePortals.find(p=>p.block===block)
      const top=row===labFour?spineY+3.54:portal?spineY+portal.wall.height:informationPortal.top
      if(block!==scienceHall){
        // Close the plenum above the suspended ceiling, without bringing
        // a header or a sign down into the open gallery.
        const head=academicSection(block).floorY(1)+.06-gallerySlab.bottom
        box(pale,face+dir*(depth+.08),(head+top)/2,z,.16,head-top,2*(row===labFour?3.95:door))
      }
      if(row===labFour){
        buildPhysicsEntrance(k.group,physicsPortal,spineY)
        continue
      }
      // 工一 keeps its dedicated information-school facade and balcony.
      // Only the uninterrupted approach behind the glass is shared.
      const mid=face+dir*depth/2
      if(portal)out(pale,mid,top+.09,z,depth,.18,landing*2)
      else{
        // The balcony already forms most of 工一's ceiling. Only bridge
        // the short gap between its back edge and the gallery wall.
        const end=face+dir*depth
        out(0xe8dfd1,(end+firstBalcony.back)/2,top+.09,z,firstBalcony.back-end,.18,door*2+.18)
      }
      // Set the returns behind the glass on both sides of the bridge.
      // The skirting abuts the wall without sharing its exposed end face.
      const inset=.04,wallMid=mid+dir*inset/2
      for(const side of [-1,1]){
        const v=z+side*door
        box(pale,wallMid,(spineY+top)/2,v,depth-inset,top-spineY,.18)
        box(metal,wallMid,spineY+.13,v-side*.11,depth-inset,.26,.04)
        for(const t of [3,6,9])box(0xfff8de,face+dir*t,top-.03,z+side*2,1.6,.06,.32)
      }
      if(portal){
        const {wall}=portal
        const overhang=Math.abs(spineX-face)-half
        if(dir<0)buildEastHallPortal(k.group,portal,overhang)
        else buildCollegePortal(k,portal,spineY,top)
        out(white,face-dir*overhang/2,top+.09,z,overhang,.18,landing*2)
        if(portal===mechanicalLabPortal||portal===labThree){
          if(portal===mechanicalLabPortal)sign(mid,spineY+2.1,z-door+.1,3.18,.46,0,'机电工程学院 · 研究生实验室','','#182c50','#fffdf0')
          const display=portal===labThree?buildLabDisplay(k.group,wall,'实三'):buildMechanicalEntrance(k.group,wall,true)
          display.position.set(wall.x,spineY,wall.z)
          display.rotation.y=-Math.PI/2
        }else if(portal===labTwo)buildCivilEntrance(k.group,wall,spineY)
        else if(portal===science)buildIcEntrance(k.group,wall,spineY)
      }else sign(mid,spineY+2.1,z-door+.1,3.18,.46,0,block[5])
    }
    if(row===labFour)continue // only the narrow side gallery reaches 实四
    // Two-sided directional signs on the ends of the approach railings.
    const west=sides.length===2?academicLabel(sides[0].block):'',east=academicLabel(sides.at(-1).block)
    for(const dir of [-1,1]){
      const x=spineX+dir*half,v=z+dir*landing
      box(steel,x,spineY+1.41,v,.16,2.82,.16)
      box(steel,x,spineY+2.51,v,4.21,.84,.17)
      box(0xeab762,x,spineY+2.11,v,4.21,.065,.19)
      for(const face of [-1,1]){
        const [left,right]=face>0?[west,east]:[east,west]
        sign(x,spineY+2.54,v+face*.092,4.14,.73,face>0?0:Math.PI,
          [left&&'← '+left,right&&right+' →'].filter(Boolean).join('　'))
      }
    }
    for(const v of [z-landing,z+landing])box(stone,spineX,spineY+.004,v,half*2,.01,.21)
  }
  // The path from 知行大道 stays at grade all the way to the twin stairs.
  // Pave a short branch to the corner flight and keep the tree pits off axis.
  const west=spineX-half,east=spineX+half
  k.floor([[west,verge],[east,verge],[east,cornerStair.foot-6],[labFace,cornerStair.foot-6],
    [labFace,cornerStair.foot],[east,cornerStair.foot],[east,north.foot],[west,north.foot]],.042,'#e2d9c9')
  for(const [x,z] of forecourtTrees){
    box(0xd2c8b7,x,.11,z,3.5,.2,3.5)
    box(0x68744a,x,.215,z,3.13,.04,3.13)
    solid(x,z,3.5,3.5)
    shadow(x,.05,z,5,5)
  }
  for(const z of sidePiers){
    const x=galleryEdge(z)+.46
    column(pale,x,pierTop/2,z,.76,pierTop,.76)
    solid(x,z,.76,.76)
    shadow(x,.05,z,2.1,2.1)
  }
  tile(0xded7c9,spineX,.042,south.foot+2.5,2*(bypass+1.3),5.3)
  // The south foundation spans the walkway. The ground path forks before
  // the last pair of columns and returns to the apron on either side.
  for(const side of [-1,1]){
    tile(0xd1c9b9,spineX+side*bypass/2,.031,turn,bypass,2.6)
    tile(0xd1c9b9,spineX+side*bypass,.033,(turn+south.foot)/2+1,2.6,south.foot-turn+4.6)
  }
  for(const s of spineStairs)buildAcademicStair(k,s,rail)
  for(const b of spineBalconies)buildBalcony(k,b,rail)
  buildInformationEntrance(k.group,informationPortal,spineY)
}
