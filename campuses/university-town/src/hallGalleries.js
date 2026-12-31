import * as T from 'three'
import {academicRows,academicGaps,academicSection,academicLabel,hallWest as west,hallLobbyDepth,westLobbyHalf,westLobbyClear,westFrame,firstHall,courtBridgeEnd} from './academicPlan.js'
import {withinStair} from './academicStairs.js'
import {hallSwitchback,switchHeight,descendSwitchback,buildSwitchback} from './hallSwitchback.js'
import {inside} from './campusPlan.js'
import {secondFloor} from './thirdGallery.js'
import {courtWall} from './computerPlan.js'
import {buildComputerEntrance,buildCollegePortal,buildPortalGlazing} from './computerEntrance.js'
import {buildMechanicalEntrance} from './mechanicalEntrance.js'
import {buildChemicalEntrance} from './chemicalEntrance.js'
import {buildMaterialsEntrance} from './materialsEntrance.js'
import {buildThirdLobby,inThirdFixture} from './thirdLobby.js'

// The west colonnade continues straight beneath the lattice at 工一.
// A narrower high bridge sits over the sheltered second-floor walk.
export const bridgeY=secondFloor,galleryY=academicSection(firstHall).floorY(1)+.06
export const hallAxis=west+9
export const halls=academicRows.map(([b])=>b).filter(Boolean).map(block=>{
  const [,z,,depth,,title]=block
  return {west,z,title,short:academicLabel(block),north:z-depth/2,south:z+depth/2,end:west+hallLobbyDepth}
})
const left=west+3.5,right=west+10.5
const first=halls.at(-1)
const soffit=galleryY-.6
// The crest wall fills the bay between the ribbed door reveal and the
// south end post. The open door and the north glazing stay on axis.
// The end pier in steppedWing extends 0.37 + 1.06 / 2 m inside the facade.
const doorHalf=2.55
function westPortal(hall){
  const {z,south}=hall,north=z+doorHalf+1.45,end=south-.9
  return {hall,x:right,z,half:doorHalf,north:z-9.9,
    wall:{north,south:end,width:end-north,z:(north+end)/2,height:soffit-bridgeY-.08}}
}
export const computerPortal=westPortal(first)
const mechanicalPortal=westPortal(halls.find(h=>h.short==='工二'))
const chemicalPortal=westPortal(halls.find(h=>h.short==='工四'))
export const westPortals=[computerPortal,mechanicalPortal,chemicalPortal]
// The two piers at 工一 frame the expanded lettering when seen from
// the opposite entrance. Keep all other halls on their original grid.
const crestPost=computerPortal.wall.z-first.z+4.4
const computerFrame=westFrame.with(2,crestPost)
const third=halls.find(h=>h.short==='工三')
// Only the lower west lobby extends north into the lift and display bay.
export const thirdPortal={x:right,z:third.z,half:1.44,hall:third,north:third.z-8.5,south:third.z+4.5}

// The sliding doors and lift bay have their own glazing. Close only the
// two recesses beyond their jambs, leaving the lobby displays visible.
function buildThirdFacade(k){
  const {x,z,north,south,hall}=thirdPortal
  const h=soffit-bridgeY,mid=bridgeY+h/2
  const bays=[[hall.north-z,north-z,0,5],[south-z,hall.south-z,0,7]]
  buildPortalGlazing(k,thirdPortal,bridgeY,soffit,bays)
  for(const [a,b] of bays){
    const centre=z+(a+b)/2
    k.box(0x485d64,x+.21,mid,centre,.16,h,b-a)
    k.box(0x273032,x+.09,bridgeY+.52,centre,.06,1.04,b-a)
  }
  for(const [edge,dir] of [[north,-1],[south,1]]){
    k.box(0x273032,x,mid,edge+dir*.23,.25,h,.64)
    for(let i=0;i<6;i++)k.box(0xe5e6e2,x-.14,mid,edge+dir*i*.094,.135,h,.053)
  }
}
const materials={short:third.short,x:(right+third.end)/2,z:third.z+4.38,yaw:Math.PI,build:buildMaterialsEntrance}
function entranceWall(portal,build){
  return {short:portal.hall.short,x:right-.06,z:portal.wall.z,yaw:-Math.PI/2,portal,build}
}
export const lobbyDisplays=[
  entranceWall(computerPortal,buildComputerEntrance),
  entranceWall(mechanicalPortal,buildMechanicalEntrance),
  materials,
  entranceWall(chemicalPortal,buildChemicalEntrance)
]
const between=academicGaps.slice(1)
// Both decks bear on the same transverse beams. Leave a nine-metre bay
// over the centre of each crosswalk and split the two remaining spans.
const halfBay=4.5
export const gallerySupports=between.flatMap(({north,south,mid})=>{
  const a=north+.39,b=mid-halfBay,c=mid+halfBay,d=south-.39
  return [a,(a+b)/2,b,c,(c+d)/2,d]
})

// Keep the bridge jamb fixed. Mirror the facade post across it for
// the outer round pier, with the same half-metre setback on both edges.
const midPost=left+.5,corner=midPost-(right-midPost)
export const landingWest=corner-.5
const stairBay={edge:corner,w:midPost-corner,openBelow:true,inset:0}
// The next pier sets the clear approach to the two flights.
export const galleryStairs=halls.map(h=>({
  ...hallSwitchback(west,h.north,bridgeY,galleryY,stairBay),postZ:h.z+westFrame[1]
}))
// Each outer row shares the stair corner's axis and circular section.
const pierRadius=.54
const galleryPiers=halls.map(h=>{
  const frame=h===first?computerFrame:westFrame
  return [...frame.map(dz=>[corner,h.z+dz,pierRadius]),[midPost,h.z+frame[0],pierRadius]]
})
export const firstHallPiers=galleryPiers.at(-1)
// Match the joints of the parking-court columns at all four stair bays.
export function pierJoints(shoulder){
  const heights=[5.21,8.95,11.08,13.28,15.41,17.55,19.7,21.83,24,26.13,28.27,29.73]
  for(let y=30.46;y<shoulder-.5;y+=2.155)heights.push(y)
  return heights
}
const firstStair=galleryStairs.at(-1)
const stairApproach=s=>(s.foot+s.postZ)/2

// Carry the full lobby width to the lab floor. Only the lower landing
// at 工三 narrows around the descending stair; its upper slab spans it.
const labEdge=hall=>hall.end+2.8
function lobbyEdges(lower){
  return halls.flatMap(hall=>{
    const {z,end}=hall
    if(lower&&hall===third)return [
      [right,z-4.5],[end,z-4.5],[end,z-1.7],[labEdge(hall),z-1.7],
      [labEdge(hall),z+1.7],[end,z+1.7],[end,z+4.5],[right,z+4.5]
    ]
    const edge=hall===first?end:labEdge(hall)
    return [[right,z-4.5],[edge,z-4.5],[edge,z+4.5],[right,z+4.5]]
  })
}
export const eastSide=lobbyEdges(true)
// Keep the full stair width along each west hall. Only the spans
// between buildings narrow back to the seven-metre bridge.
export {courtBridgeEnd}
const upperEast=lobbyEdges(false).with(-1,[courtBridgeEnd.east,first.z+4.5])
export const galleryOutline=[[landingWest,halls[0].north],[right,halls[0].north],...upperEast,
  [courtBridgeEnd.east,first.south],[landingWest,first.south],
  ...between.toReversed().flatMap(({north,south})=>[
    [landingWest,south],[left,south],[left,north],[landingWest,north]
  ])]

// The east stair of the south court joins the upper aisle through this bay.
// Trim both the concrete fascia/rail and its collision footprint at the joint.
const rails=galleryOutline.map(([x,z],i)=>{
  const [u,v]=galleryOutline[(i+1)%galleryOutline.length]
  return [z===first.south&&v===z?courtBridgeEnd.west:x,z,u,v]
})
const within=(x,z,r,[a,b,c,d])=>x>=Math.min(a,c)-r&&x<=Math.max(a,c)+r&&z>=Math.min(b,d)-r&&z<=Math.max(b,d)+r
// The cut ends inside the 19 cm perimeter beam. Avoid a coincident
// polygon edge without leaving an exposed strip of paving.
const holes=galleryStairs.map(({x,z,w,foot})=>[[x-w/2,z+.04],[x+w/2,z+.04],[x+w/2,foot],[x-w/2,foot]])
const roundPosts=galleryPiers.flat()
const posts=[]
// Shift the opposite row clear of the view between the school signs.
export const southFrameZ=first.z+westFrame[2]+1.35
// Keep the approach to the bottom flight open when the hall depth changes.
const afterLanding=firstStair.foot+3.2
export const courtPiers=[[west+3,[afterLanding,991.66,first.z+crestPost,1013]],[west+15,[981,991.66,1002.33,1013]]]
for(const [x,row] of courtPiers)for(const z of row)posts.push([x,z,.635])
// Each south end beam bears on the round pier at its stair.
const atStair=z=>between.some(gap=>z===gap.south-.39)
const supports=gallerySupports.flatMap(z=>
  (atStair(z)?[right-.38]:[left+.38,right-.38]).map(x=>[x,z,.325]))
posts.push(...supports)
export const atPier=(x,z,r)=>posts.some(([u,v,d])=>Math.abs(x-u)<d+r&&Math.abs(z-v)<d+r)||
  roundPosts.some(([u,v,d])=>(x-u)**2+(z-v)**2<(d+r)**2)

export function galleryHeight(x,z,h,r){
  if(h<bridgeY-.22||z<halls[0].north-.5||z>first.south+.5||x<landingWest-.5)return
  for(const s of galleryStairs){
    // The two columns now stand inside the half-landing corners.
    if(Math.abs(h-s.mid)<.22&&z<=s.bend&&z>=s.z&&atPier(x,z,r))return null
    const y=switchHeight(s,x,z,h,r)
    if(y!==undefined)return y
  }
  if(Math.abs(h-bridgeY)<.22){
    if(inThirdFixture(thirdPortal,x,z,r))return null
    if(z>=materials.z-.44-r&&z<=materials.z+r&&Math.abs(x-materials.x-.097)<=2.12+r)return null
    for(const {z:axis,half} of westPortals){
      const dz=Math.abs(z-axis)
      if(Math.abs(x-right)<.26+r&&dz>=half-r&&dz<=4.5+r)return null
      // Both glass leaves stand open at right angles into the lobby.
      if(x>=right-r&&x<=right+half+r&&Math.abs(dz-half)<.13+r)return null
    }
  }
  if(Math.abs(h-galleryY)>.22)return
  if(!inside(x,z,galleryOutline)||atPier(x,z,r)||rails.some(e=>within(x,z,r+.16,e)))return null
  return galleryY
}

// From the front of either round pier, first step inwards before
// crossing its axis. The rest of the underpass is clear to the aisle.
export function underLanding(s,x,z,target){
  const path=[]
  if(z<s.turnZ&&x>corner&&x<midPost){
    const u=Math.max(s.x-s.w/4,Math.min(s.x+s.w/4,x))
    if(u!==x)path.push([u,z,bridgeY])
    x=u
  }
  if(z!==s.turnZ)path.push([x,s.turnZ,bridgeY])
  path.push([target,s.turnZ,bridgeY])
  return path
}

// The south plaza wraps around the outside of the last two 工二 piers.
// When starting west of a pier, clear its side before walking east.
function clearOuterPier(path,x,z,y){
  if(x>=corner)return z
  const pier=roundPosts.find(([u,v,r])=>u===corner&&Math.abs(z-v)<r+.24)
  if(!pier)return z
  const turn=pier[1]+(z<pier[1]?-1:1)
  path.push([x,turn,y])
  return turn
}

export function aisleApproach(x,z,y){
  const path=[]
  // From the widened north court, clear the outside row before turning
  // west into the aisle. Stay on the approach side of the nearest pier.
  const gap=between.at(-1)
  if(y===bridgeY&&x>right&&z>gap.north&&z<gap.south){
    const pier=gallerySupports.find(v=>Math.abs(v-z)<.64)
    if(pier!==undefined){
      z=pier+(z<pier?-1:1)*1.25
      path.push([x,z,y])
    }
  }
  for(const s of galleryStairs){
    if(x>=midPost)continue
    if(y===bridgeY&&z>=s.north&&z<s.foot){
      return underLanding(s,x,z,hallAxis)
    }
    if(z>=s.north-1.25&&z<s.north)return [[x,s.north-1.25,y],[hallAxis,s.north-1.25,y]]
    if(z>=s.foot&&z<s.postZ){
      const turn=stairApproach(s)
      return [[x,turn,y],[hallAxis,turn,y]]
    }
  }
  z=clearOuterPier(path,x,z,y)
  const pier=posts.some(([u,v,d])=>x<u&&u<hallAxis&&Math.abs(z-v)<d+.24)
  if(x<left+.38&&pier){
    const hall=halls.find(h=>z>=h.north&&z<=h.south)
    const strip=west+1.55
    path.push([strip,z,y])
    if(hall)z=hall.z
    else z+=z<first.north-1.6?1.45:-1.45
    path.push([strip,z,y])
  }
  path.push([hallAxis,z,y])
  return path
}

// Guide across the lobby to the open half of the stair on this floor.
export function galleryExit(x,z,h){
  if(h<=bridgeY)return
  const s=galleryStairs.find(s=>withinStair(s,x,z))
  if(!s&&h<galleryY-.1)return
  const hall=halls.findIndex(a=>a.north<=z&&z<=a.south)
  const stair=s??galleryStairs[hall]??galleryStairs.reduce((a,b)=>Math.abs(a.z-z)<Math.abs(b.z-z)?a:b)
  const path=[]
  if(!s){
    const approach=stairApproach(stair),upper=stair.x-stair.w/4
    if(hall>=0&&x<=west+1.55&&z>=stair.postZ){
      // Stay in the clear aisle between the outer row and the court piers.
      z=clearOuterPier(path,x,z,galleryY)
      path.push([upper,z,galleryY])
    }else if(x<=midPost&&z>stair.foot&&z<stair.postZ){
      path.push([x,approach,galleryY])
    }else{
      path.push(...aisleApproach(x,z,galleryY),[hallAxis,approach,galleryY])
    }
    x=upper
    path.push([x,approach,galleryY])
    z=stair.foot
  }
  path.push(...descendSwitchback(stair,x,z,h),[hallAxis,stair.foot+1.25,bridgeY])
  return path
}

export function buildGalleries(k,guard){
  const {out,box,sign}=k
  const cream=0xeee7dc,stone=0xcfc7b9
  const vec=([x,z])=>new T.Vector2(x,-z)
  const shape=new T.Shape(galleryOutline.map(vec))
  for(const hole of holes)shape.holes.push(new T.Path(hole.map(vec)))
  const slab=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.58,bevelEnabled:false}).rotateX(-Math.PI/2),
    new T.MeshLambertMaterial({color:stone}))
  slab.name='工学馆天桥 · 三楼连廊'
  slab.position.y=soffit
  slab.castShadow=slab.receiveShadow=true
  k.group.add(slab)
  k.paveShapes(shape,galleryY,'#827f79')
  for(const [x,z,u,v] of rails){
    if(Math.max(x,u)>right)continue // the lobby side walls meet the lab corridor
    out(cream,(x+u)/2,galleryY-.26,(z+v)/2,Math.abs(x-u)+.19,.62,Math.abs(z-v)+.19)
    guard(x,z,u,v,galleryY)
  }
  const roof=academicSection(firstHall).top
  for(const row of galleryPiers){
    out(cream,(midPost+landingWest)/2,roof-.36,row[0][1],midPost-landingWest+.5,.65,.86)
    // 工一 shares its columns with the parking-court deck.
    if(row===firstHallPiers)continue
    for(const [x,z,r] of row){
      k.column(0xe1d6c8,x,(bridgeY+roof)/2,z,2*r,roof-bridgeY,2*r)
      k.column(0xb4aaa0,x,bridgeY+.1,z,2*r+.26,.2,2*r+.26)
      for(const y of pierJoints(roof))k.column(0x8f8680,x,y,z,2*r+.018,.036,2*r+.018)
      k.shadow(x,bridgeY+.018,z,3.85,3.85)
    }
  }
  for(const stair of galleryStairs)buildSwitchback(k,stair,guard)
  const spans=between.map(({north:a,south:b})=>new T.Shape([[left,a],[right,a],[right,b],[left,b]].map(vec)))
  k.paveShapes(spans,galleryY+.012,'#dfd5c4')
  const {north:a,south:b}=between[1]
  k.floor([[west,a],[right,a],[right,b],[west,b]],bridgeY+.012,'#807e78')
  for(const [x,z] of supports){
    out(cream,x,(bridgeY+galleryY)/2,z,.58,galleryY-bridgeY,.58)
    box(stone,x,bridgeY+.24,z,.65,.48,.65)
  }
  for(const z of gallerySupports){
    // Extend the last bearing into the pier at the lobby threshold.
    const depth=atStair(z)?.78:.57
    out(cream,(left+right)/2,galleryY-.63,z,right-left,.34,depth)
  }
  for(const {x,z,yaw,build,portal} of lobbyDisplays){
    const display=build(k.group,portal?.wall)
    display.position.set(x,bridgeY,z)
    display.rotation.y=yaw
    if(portal){
      buildCollegePortal(k,portal,bridgeY,soffit)
    }
  }
  buildThirdLobby(k.group,thirdPortal,bridgeY,soffit)
  buildThirdFacade(k)
  for(const hall of halls){
    const {z,end,title,short}=hall
    sign(landingWest-.14,galleryY-.27,z,4.5,.52,-Math.PI/2,short+'　西厅')
    const height=soffit-bridgeY
    if(short==='工一'){
      // Turn the south lobby wall along the widened aisle up to the wing.
      const jamb=courtBridgeEnd.east
      box(cream,end-3.2,galleryY+1.91,z-westLobbyHalf,6.4,3.82,.15)
      box(cream,(jamb+end)/2,galleryY+1.91,z+westLobbyHalf,end-jamb,3.82,.15)
      box(cream,jamb+.06,galleryY+1.91,z+(westLobbyHalf+courtWall)/2,.12,3.82,courtWall-westLobbyHalf)
      continue
    }
    if(hall===third){
      // The high window is set 10.3 cm inside the facade. Keep both
      // returns behind it and run the south one past the display edge.
      const front=right+.12
      for(const [v,back] of [[thirdPortal.north+.04,end],[thirdPortal.south-.04,end+.03]]){
        box(cream,(front+back)/2,bridgeY+height/2,v,back-front,height,.15)
      }
    }
    const span=labEdge(hall)-right,mid=right+span/2
    // Recess just the lower wall ends behind the glass. The upper
    // gallery and the join at the laboratory floor stay in place.
    const inset=.04
    for(const side of [-1,1]){
      const v=z+side*westLobbyHalf
      if(hall!==third)out(cream,mid+inset/2,bridgeY+height/2,v,span-inset,height,.15)
      out(cream,mid,galleryY+1.9,v,span,3.8,.15)
    }
    // Keep the upper directory on the side wall, clear of the view
    // from the bridge all the way into the central gallery.
    box(0x293e43,mid,galleryY+2.1,z-westLobbyClear+.022,5.64,.8,.044)
    sign(mid,galleryY+2.1,z-westLobbyClear+.047,5.6,.76,0,title+' · 3F','实验室回廊','#293e43')
  }
}
