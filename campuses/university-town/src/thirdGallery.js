import {complexRoof,northWing,southWing,eastBay,bayEdge,lowerNorthCourt,upperNorthCourt,waterEdge,wallDepth,galleryDepth} from './complexPlan.js'
import {axes,bridgeBay,flowerCorner,flowerRoom,frontPiers,lakeDoor,loggiaDepth,plazaWing,rearBay,rearPiers,rearVoid} from './administrationPlan.js'
import {stairEastPier as eastPier,stairWestPier as westPier} from './southPlazaGrid.js'
import {waterfront} from './administrationWaterfront.js'

// The west wing is narrower than the east wing beside the connecting deck.
export const complexWell={center:-8,half:17,depth:5.9}
export const wellOutline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>
  [complexWell.center+x*complexWell.half,z*complexWell.depth])
// Both east galleries and the west stair landing share one datum in metres.
// Each facade has a short guard return beyond the attached part of the slab.
export const thirdFloor=9.2
// North elevation of the complex, measured from (1207,997). The three
// cutouts end at different depths behind the outer row of piers.
export const northVoids={
  0:{left:waterEdge[0][0],right:bayEdge(3),back:waterEdge[0][1]},
  3:lowerNorthCourt,
  // The upper walk wraps the 5F terrace. Leave a passage on both
  // sides of the cut, inside the columns of the single open bay.
  5:{left:upperNorthCourt.left+1.72,right:upperNorthCourt.right-1.72,back:upperNorthCourt.back},
  6:{left:-37.8,right:-28.72,back:-12.35}
}
const southWalk=1070+lakeDoor.z
export const administrationEnd={
  edge:1243.85,wall:1240.32,north:1054,south:southWalk,
  railX:1243.58,center:1070,half:18.54,columnX:1242.52,diameter:1.046,offsets:[5.51,10.9]
}
export const complexEnd={
  edge:1207+complexRoof.east,wall:1240.4,north:982,south:1012,
  railX:1244.26,center:997,half:17.4,columnX:1243.45,diameter:.88,offsets:[5.48,10.96]
}
// Both halls are centred at X=1207. The lake-facing administration
// columns also set the window and room widths facing the bridges.
export const complexPierAxes=frontPiers
export const westCornerPier={x:complexPierAxes[0],z:17,diameter:1.29}
// The 4F bridge passes under the 5F balcony in bay 7. The 6F
// opening spans both bays, leaving the middle column clear.
export const southVoids={
  4:{left:axes[5],right:axes[6],back:12.12},
  5:{left:axes[5],right:axes[7],back:12.12}
}
// The sixth floor forms the terrace in bay 10. A narrow gallery
// returns around the two reading rooms above and looks down onto it.
export const southeastCorner={
  wallX:axes[9],wallZ:southWing.turn,deckX:axes[9]+2.08,deckZ:eastBay.south,
  pierX:axes[8],pierZ:16.48,diameter:1.56,upperTrimLeft:10.1
}
export function southNotch(f,front,inset=0){
  const {left,right,back}=southVoids[f]
  // The 5F railing turns at the deck edge. The 6F returns meet the jambs.
  const margin=f===5?0:inset,z=back-inset
  return [[left-margin,front],[left-margin,z],[right+margin,z],[right+margin,front]]
}
// Shared by the east opening, interior window frames and external glazing.
export const galleryDoorHalf=1.25
const turnX=southeastCorner.deckX-.22,turnZ=southeastCorner.deckZ-.22
const stepX=northVoids[6].right+.22
export function insideSeventhRail(x,z,r){
  const margin=r+.05
  if(x< -37.8+margin||x>eastBay.rail-margin||Math.abs(z)>17.85-margin)return false
  if(x>northWing.rail-margin&&z<eastBay.north+.22+margin)return false
  if(x<stepX+margin&&(z<northVoids[6].back+.22+margin||z>complexReturns[6].z-margin))return false
  return x<=turnX-margin||z<=turnZ-margin
}
// Walk in bay 11, climb in bay 12. Clear both round piers by 15 cm.
export const adminApproachX=(1207+plazaWing.edge+westPier)/2
export const plazaStair={
  westPier,eastPier,landingEast:eastPier+.55,x:(westPier+eastPier)/2,
  half:(eastPier-westPier-waterfront.diameter)/2-.15
}
export const adminGalleryEast=plazaStair.x-plazaStair.half-.06
// Align the full complex balcony with the outer stair columns.
export const galleryEast=plazaStair.landingEast
export const courtLanding={
  lip:complexEnd.north-.65,
  stairWest:plazaStair.x-plazaStair.half,stairEast:plazaStair.x+plazaStair.half
}
export const galleryEnds=[administrationEnd,complexEnd]
// The 3F span follows the walk between piers 11 and 12, beside the stair.
const linkHalf=2.6
export const innerLink={x:adminApproachX,half:linkHalf,
  west:adminApproachX-linkHalf,east:adminApproachX+linkHalf,
  north:complexEnd.south,south:administrationEnd.north}

// The second-floor balconies are wider than the ones above them. Their
// outer guards meet the plaza at slightly different setbacks and heights.
export const secondFloor=4.6
const facadeBars=[.379,.637,.895,1.153],collegeBars=[.39,.657,.924,1.191]
export const secondLandings=[
  {end:complexEnd,edge:complexEnd.edge,wall:1241.94,north:979,south:1015,
    inset:.15,railX:complexEnd.railX,tips:[979.15,1014.4],rails:[facadeBars,collegeBars]},
  {end:administrationEnd,edge:1245,wall:1240.35,north:1049,south:southWalk+.1,
    inset:.1,railX:1244.73,tips:[1049.37,southWalk-.27],rails:[facadeBars,facadeBars]}
]
// The lakeside checks stop at the facades, independent of the bridge
// position. The plaza owns the 2F walk beneath the bridge.
const waterGalleryEast=Math.max(...secondLandings.map(l=>l.edge))
// Resolve only the outside passage. The lift and the rooms behind the
// complex's glazing still use their own floor and collision state.
export function secondLanding(x,z,y=0){
  if(Math.abs(y-secondFloor)>.1||x<1239.9||x>1246.5)return
  return secondLandings.find(l=>x>l.wall-.39&&z>l.north-.5&&z<l.south+.5)
}

// Resolve third-floor motion before the lake, lobby and ground-floor walls.
// Include a margin outside the rail so an attempted step off the slab stops.
export function nearThirdGallery(x,z,y=0){
  const edge=z>=administrationEnd.north?adminGalleryEast:galleryEast
  return Math.abs(y-thirdFloor)<.1&&x>1238&&x<=edge&&z>978&&z<1090
}
export function galleryEnd(x,z){
  return galleryEnds.find(o=>x>=o.wall&&((z>=o.north&&z<=o.south)||
    (x<=o.railX&&Math.abs(z-o.center)<=o.half&&(o!==administrationEnd||z<=o.south))))
}
export function onThirdGallery(x,z,y){
  return nearThirdGallery(x,z,y)&&(!!galleryEnd(x,z)||
    (x>=innerLink.west&&x<=innerLink.east&&z>innerLink.north&&z<innerLink.south))
}

// Three stacked spans share the same piers. The north balconies of the
// administration building end at different depths on each floor.
export const fourthFloor=13.8
// Local to 行政楼. The north walk turns behind the lake pier above
// the broad 3F terrace. Its west rail is 27 cm inside the slab.
export const administrationReturn=flowerCorner
// The lower two galleries turn behind the fourth pier. The full fourth
// floor spans the water again. The northwest gallery projects farther than the southwest one.
const lowReturn={x:-30.6,z:9.45}
export const complexReturns={
  1:lowReturn,2:lowReturn,
  6:{x:northVoids[6].right,z:7.2}
}
export const lakeLink={x:1207+bridgeBay.center,half:2.6,north:1014.85,piers:[1024,1033,1042]}
export const lakeLevels=[
  {y:secondFloor,south:1049.1,edge:1244.73,name:'二楼'},
  {y:thirdFloor,south:1051.19,edge:administrationEnd.railX,name:'三楼'},
  {y:fourthFloor,south:1049.98,edge:1244.33,name:'四楼'}
]
export const lakeStarts=lakeLevels.map(({y,name})=>({
  area:'campus',x:lakeLink.x,z:1013.32,yaw:Math.PI,pitch:-.035,ground:y,label:'走上'+name+'天桥'
}))

// Test the landing ribbons before the older east-side gallery. The
// guard returns stop at the corner, leaving a passage around each column.
export function waterGalleryHeight(x,z,y,r=.235){
  if(x<1167||x>waterGalleryEast||z<1010||z>1056)return
  const level=lakeLevels.find(l=>Math.abs(y-l.y)<.1)
  if(!level)return
  const second=level.y===secondFloor,third=level.y===thirdFloor
  if(third&&z>1050&&z<1070-loggiaDepth+.32+r){
    const [a,b]=rearVoid(3)
    if(x>1207+a-.32-r&&x<1207+b+.32+r)return null
  }
  const clearance=lakeLink.half-Math.abs(x-lakeLink.x)
  const cEdge=complexEnd.center+complexEnd.half,aEdge=level.south+.27
  if(clearance>r+.05&&z>=cEdge-.5&&z<=aEdge+.5){
    if(level.y<fourthFloor&&clearance<r+.225&&lakeLink.piers.some(v=>Math.hypot(clearance,z-v)<r+.225))return null
    return level.y
  }
  if(second){
    const joint=secondLanding(x,z,y)
    if(joint&&x>=joint.wall+r)return
  }
  const facade=complexEnd.center+(second?wallDepth:galleryDepth)
  if(z>facade+.18+r&&z<cEdge-r-.05&&x>1169.74+r&&x<complexEnd.railX-r){
    const corner=complexReturns[second?1:third?2:3]
    if(corner&&x<1207+corner.x+.36+r)return null
    const {x:west,z:offset,diameter}=westCornerPier
    if(Math.hypot(x-1207-west,z-997-offset)<diameter/2+r)return null
    if(complexPierAxes.some((u,i)=>i>0&&Math.hypot(x-1207-u,z-1013.48)<.41+r))return null
    return level.y
  }
  // At the 3F corner the plaza guard turns back to the facade. Let the
  // plaza check both legs of that guard before admitting a step east.
  if(third&&z>=aEdge&&x>=level.edge-r-.05)return
  if(z>aEdge+r+.05&&z<1054.63-r&&x>1207-(level.edge-1207)+r&&x<level.edge-r){
    if(level.y===fourthFloor&&x<1207+administrationReturn.edge+administrationReturn.rail+r+.05)return null
    // Keep the outside gallery out of the north rooms on both sides of the loggia.
    const u=x-1207,gap=rearVoid(2)
    if(u>flowerRoom.west-.15-r&&u<rearBay(4).left+r&&z>=1070+flowerRoom.back-.17-r&&
      (!second||u<=gap[0]+.12+r||u>=gap[1]-.12-r))return null
    if(rearPiers.some(pier=>Math.hypot(x-1207-pier,z-1052.28)<.57+r))return null
    return level.y
  }
  // The separate east gallery is still available on 3F.
  if(third&&x>1238&&(z<=facade+.18+r||z>=1054.63-r))return
  return null
}
export const onWaterGallery=(x,z,y)=>waterGalleryHeight(x,z,y,0)>0

// Cycle through the lake decks without diverting to the east gallery.
export function lakeAccess(p){
  const i=lakeStarts.findIndex(s=>s.ground===p.ground)
  return lakeStarts[(i+1)%lakeStarts.length]
}

export function buildLakeLinks(k){
  const {out,box,column,line}=k
  const {x,half,north,piers}=lakeLink
  const stone=0xddd1bd,edge=0xf6ead9,metal=0xf8f6e9,shadow=0x928476
  for(const {y,south} of lakeLevels){
    const z=(north+south)/2,len=south-north
    const start=north-.45,end=south+.27
    out(stone,x,y-.25,z,5.68,.5,len)
    out(0xbfb6a6,x,y-.59,z,5.4,.18,len)
    for(let i=1;i<14;i++)box(0xb2a694,x,y+.003,north+i*len/14,5.24,.01,.033)
    for(const side of [-1,1]){
      const u=x+side*half
      out(shadow,u,y-.6,z,.43,.35,len)
      out(edge,x+side*2.82,y-.12,z,.1,.2,len)
      out(stone,u,y+.065,z,.24,.13,len)
      for(const h of [.36,.63,.9,1.16])line(metal,[u,y+h,start],[u,y+h,end],h>1?.049:.03)
      for(let j=0;j<=16;j++)box(metal,u,y+.6,start+(end-start)*j/16,.084,1.2,.084)
    }
    for(const v of piers){
      out(stone,x,y-.68,v,5.53,.42,.58)
      box(0xfff1c6,x,y-.95,v,1.84,.075,.24)
      for(const s of [-1,1])column(edge,x+s*half,y-.9,v,.65,.36,.65)
    }
  }
  for(const side of [-1,1])for(const v of piers){
    const u=x+side*half
    column(stone,u,6.05,v,.45,14.1,.45)
  }
}
