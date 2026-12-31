import {fireNodes,fireLane,fireRoute} from './pinkGrovePlan.js'
import {parkRim,parkNodes,parkLake,parkPaths} from './parkPlan.js'
import {ringNodes,ringLanes,ringRoutes,perimeterRoutes,ringLaneNode} from './ringRoads.js'
import {fitRingSections,ringWidth,medianHalf,footCrossings} from './ringSection.js'
import {ringPoint,ringXs,onRing,parkT} from './ringDeck.js'
import {diningDoors,diningX,diningZ} from './secondDiningPlan.js'
import {academicBlocks,annexWest} from './academicPlan.js'
import {academicApproaches,spineHalfWidth,teachingNodes,teachingLanes,teachingWalks,techRoad,techPass} from './teachingRoads.js'
import {stadium,westNodes,westLanes,southFence,nantingGate,gateRoute,grovePath,groveWalks,groveBasket,groveVolley,villageRoute,outerRoute} from './westRoads.js'
import {bendNodes,bendRoute,forestWalk,southShore,headlandShore} from './southBend.js'
import {libraryShore,forestShore} from './libraryGardenPlan.js'
import {northeastGate} from './eastGatePlan.js'
import {southGate,academicGate} from './campusGates.js'
import {eastNodes,eastLanes,eastApproach,northGatePosts} from './eastRoads.js'
import {courtyardGardenZ,eastBuildings,eastEightSite,eastFootprints,splitAxis,splitSites,marketSite,clinic,clinicApron,facultyHomes,northDorms} from './eastDirectory.js'
import {sportRect,forestLane,westApproach,sportBounds,northField,bBank,cBank} from './sportsPlan.js'
import {valleyBlocks} from './innovationValley.js'
import {galleryAxis,teachingShift} from './teachingShift.js'
import {teachingBlocks} from './teachingDirectory.js'
import {westGatePosts,westDormNodes,westDormLanes,westBlocks,westPlaza,westWalks} from './westDirectory.js'

// Traced from GDUT_All, north at the top. Campus metres, 1100 x 752 reference
// grid at ~1.65 m per pixel. Detail scenes have their own local origins.
export const boundary=[
 [12,198],[42,122],[89,71],[229,114],[323,105],...westGatePosts,[420,72],...parkRim,
 ...northGatePosts,[1068,28],...northeastGate.posts,[1338,300],[1361,320],[1409,326],
 [1696,634],...academicGate.posts,[1720,660],[1811,758],[1810,914],[1522,1104],
 [1375,1163],...southGate.posts,[1209,1210],[1005,1227],
 [894,1223],[771,1200],[790,1086],[824,873],[822,822],[818,804],[810,786],
 [796,772],...southFence,[161,567],[21,352]
]
// Use a shared junction for every branch so the painted lanes, GPS and
// navigation tests all follow the same path. The crossings link the dorms.
export const junctions={
 ...westDormNodes,...parkNodes,...ringNodes,
 ...westNodes,...fireNodes,under:[1000,418],valley:[1127,647],
 ...eastNodes,
 // The boundary road descends gently past C and B. Three short branches
 // enclose a green triangle where the library shortcut leaves the road.
 southC:[570,704.5],c:[627,716.4],bc:[665,724.4],
 poolBend:[644,612],poolSteps:[654,615.7],poolFoot:[669,615.7],sharedLane:[672,704],bSouth:[727,737.4],tree:[766,745.6],fork:[806,718],
 b:[796,677],bTurn:[797,700],a:[802,727],inlet:[802,741],turn:[809,754.6],
 curve:[821,762],afield:[830,774],bank:[836,790],woods:[838,810],
 ...forestLane,...teachingNodes,...bendNodes
}
// Road widths in metres. The 5.4 m service lane fits between the two
// sets of court fences (10 metres apart), with a narrow verge each side.
export const lanes=[
 ...westDormLanes,[4.8,fireRoute,fireLane],...westLanes,
 ...eastLanes,
 ...teachingLanes,...ringLanes,'under art',
 [7.6,'w9 groveWest southC c bc bSouth tree turn curve afield bank woods southTrack'],
 [7.6,'tree fork lawn shoulder rise canopy mini libTurn libWest'],
 [7.6,bendRoute],
 [6.4,'fork a inlet turn'],[5.4,'pool poolBend'],[1.6,'poolBend poolSteps poolFoot poolEast'],[5.4,'poolEast sharedLane bc'],[5.8,'b bTurn fork']
].map(road=>{
  const [width,route,name]=Array.isArray(road)?road:[9,road]
  const nodes=route.split(' ')
  return {nodes,points:nodes.map(k=>junctions[k]),width,name,village:route===villageRoute,divided:route===outerRoute,ring:ringRoutes.has(route),perimeter:perimeterRoutes.has(route)}
})
export const lakesidePath=forestWalk
function entranceWalk([x,z,,d],a,b){
  const [l,n]=junctions[a],[r,s]=junctions[b]
  const street=n+(s-n)*(x-l)/(r-l)
  return [[x,z+Math.sign(street-z)*d/2],[x,street]]
}
export const paths=[
 lakesidePath,...teachingWalks,...westWalks,...parkPaths,
 [[626,405],[626,486],[626,558],[626,568]],[[658,558],[670,558],junctions.poolEast,[683,614],[794,614]],
 [[627,699],junctions.c],[[727,718],junctions.bSouth],[[777,677],junctions.b],[[587,660],[570,660]],
 [[576,614],[576,cBank.gates.westPool],[sportBounds.c[0],cBank.gates.westPool]],
 [[sportBounds.c[1],cBank.gates.east],[junctions.sharedLane[0],cBank.gates.east]],
 [[sportBounds.b[0],bBank.gates.west],[junctions.sharedLane[0],bBank.gates.west]],grovePath,...groveWalks,
 [[1000,568],[galleryAxis,568]],[[1127,451],[1127,647],[1126.4,669],[1126.4,688]],[[galleryAxis,446],[galleryAxis,666],[1292,666],[1292,junctions.eng4[1]]],[[1350+teachingShift,647],[1350+teachingShift,627]],
 [junctions.stand,[sportBounds.north[1],532]],[[1000,546],[905,546]],[[1000,516],[905,516]],
 [[992,479],[992,583]],[[856,586],[856,603]],[junctions.track,[798,597],[808,603],junctions.mid],[[sportBounds.north[1],602],[797,602],[794,618],[793,648],junctions.b],
 [[735,611],[735,614],[727,614],[727,621]],
 [[1106,143],[1106,164.2],[1106,171]],
 ...diningDoors.map(({point,spot})=>{
   const [x,z]=point(0,0)
   return [[910,spot.z],[spot.x,spot.z],[diningX+x,diningZ+z]]
 }),
 // Short entrance walks meet the transverse lanes beside the residences.
 entranceWalk(facultyHomes[0].site,'westUpper','faculty'),
 entranceWalk(facultyHomes[1].site,'northCrest','northFall'),
 entranceWalk(facultyHomes[2].site,'n16','clinicWest'),
 entranceWalk(northDorms[0],'n0','n6'),entranceWalk(northDorms[1],'westMid','midWest'),
 entranceWalk(northDorms[2],'westMid','midWest'),
 [[splitAxis,splitSites[0][1]-13],[splitAxis,junctions.n10[1]]],
 [[clinic[0],clinic[1]+clinic[3]/2],[clinic[0],92],[clinicApron[0],92],[clinicApron[0],82]],
 [junctions.westBay,[1140,207]],
 [[1143.45,courtyardGardenZ],...eastApproach(courtyardGardenZ)],
 [[1145.5,207],junctions.eastBay],[[1207,997],junctions.auto],
 [junctions.afield,...westApproach],
 [junctions.canopy,[922,664],[922,687]],[[915,696],[915,687],[929,687],[929,690]],
 [junctions.n3,[910,386],[1000,386]]
]
// River edge shared by the ground painting and the snowfall mask.
export const riverBank=[[-190,963],[112,1051],[332,1132],[507,1181],[768,1268],
  [914,1299],[1000,1307],[1160,1297],[1344,1250],[1483,1195],[1657,1088],[1950,897]]
export const ponds=[
 [...libraryShore,[1238,972],[1238,1018],[1240,1021],[1240,1049],[1238,1051],...southShore,...headlandShore,...forestShore],
 // Canal between the outer road and 四饭, widening below the wooded bank.
 [[69,104],[76,106],[61,130],[45,167],[37,206],[34,250],[39,284],[47,317],
  [72,344],[83,376],[104,408],[132,430],[150,434],[167,431],[181,421],
  [214,411],[223,404],[231,406],[236,414],[230,427],[211,447],[185,463],
  [161,475],[148,471],[117,441],[81,400],[57,364],[41,329],[33,286],
  [29,244],[27,205],[34,167],[48,134]],
 [[313,448],[357,420],[386,411],[378,431],[329,454]],parkLake
]
// The shore polygons are static. Only run the exact crossing test near water.
const pondBounds=ponds.map(poly=>{
  const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1])
  return {poly,left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...zs),bottom:Math.max(...zs)}
})
export function inPond(x,z){
  for(const lake of pondBounds){
    if(x>=lake.left&&x<=lake.right&&z>=lake.top&&z<=lake.bottom&&inside(x,z,lake.poly))return true
  }
  return false
}
// The three banks share the same east fence. The southern bank extends
// one court farther west, leaving the grove at the north-west corner.
export const tennisWidth=18,tennisDepth=35
// The two open wells on the gym's west side share a centre line. A
// five-metre cross gallery separates the baselines at z=502 and z=507.
export const terraceTennis=[509,484.5,tennisWidth,tennisDepth]
export const paintedCourt=[509,523.5,18,33]
export const tennisRows=[3,3,4].map((count,i)=>{
  const width=count*tennisWidth
  return [482-width/2,460+(i+.5)*tennisDepth,width,tennisDepth,'网球场']
})

// Footprints of the halls, entrances and parking aprons with detailed interiors.
export const specials=[
 [858,290,76,70,'二饭'],[1207,997,76,36,'综合楼'],sportRect('b','B 区'),
 sportRect('c','C 区'),[1104.5,127.85,57,44,'一饭'],eastEightSite,
 [1115,728,66,81,'图书馆'],[1207,1070,76,42,'行政楼'],[562,504,78,72,'体育馆'],
 [stadium.x,stadium.z,2*stadium.radius,2*stadium.radius,'圆形体育场'],northField,sportRect('south','南田径场'),
 sportRect('a','A 区'),...tennisRows,[618,586,74,38,'游泳池'],sportRect('mini','小足球场'),groveBasket,groveVolley
]
export const blocks=[]
function row(x,z,w,type='dorm',depth=22,title=''){blocks.push([x,z,w,depth,type,title])}
blocks.push(...westBlocks,...eastBuildings.flatMap(eastFootprints),marketSite)
// Teaching quad, labs, engineering wings and their shared walks.
blocks.push(...valleyBlocks,...teachingBlocks)
row(880,531,66,'culture',80,'文化活动中心')
blocks.push(...academicBlocks)
row(annexWest+20,1070,40,'auditorium',38,'大讲堂')
export const aprons=[
 clinicApron,westPlaza,
 [marketSite[0],marketSite[1]+5,39,44],[1102,163,103,19],[1104,eastEightSite[1]-3,93,eastEightSite[3]+10],[862,275,94,53],[876,317,65,35],[1260,1004,29,157],
 [(1256+annexWest)/2,1127,annexWest-1256,93],[(1245+annexWest)/2,1035,annexWest-1245,158],[572,509,170,94],[880,531,70,84],[698,532,28,124],
 [627,660,86,84],[727,669.5,106,103],[junctions.south[0],1174,15,35],[1016,550,13,180]
]
// Keep the bridge out of the ground-level street meshes, lamp placement,
// and pier tests. Share the ramp ends and the at-grade T with the street graph.
const deckKeys=ringXs.map(x=>x===parkT.x?'parkEntrance':'deck'+x)
const network={...Object.fromEntries(ringXs.map((x,i)=>[deckKeys[i],ringPoint(x)])),...junctions}
export const middleRoute=['outerJoin',...deckKeys,'ringEast'].map(k=>network[k])
const links=Object.fromEntries(Object.keys(network).map(k=>[k,[]]))
export const segments=[]
const elevated=[]
function connect({nodes,width,name,village,divided,ring,perimeter},list){
  for(let j=1;j<nodes.length;j++){
    const a=nodes[j-1],b=nodes[j]
    const [x,z]=network[a],[u,v]=network[b]
    const length=Math.hypot(u-x,v-z)
    links[a].push([b,length]);links[b].push([a,length])
    list.push({x,z,u,v,length,width,a,b,name,village,divided,ring,perimeter})
  }
}
for(const lane of lanes)connect(lane,segments)
connect({nodes:['outerJoin',...deckKeys,'ringEast'],width:26,ring:true,name:'大学城中环西路'},elevated)
// A bend is not a crossroads. Continue the kerb around the short pieces
// of a curve, and pull it back at the acute corners of the traffic island.
function setback(a,b){
  if(links[a].length!==2){
    if(a.startsWith('oval'))return 4.3
    if(a==='cricketCross'||a==='cricketFork')return 4.4
    if(a==='n15'&&(b==='clinicCross'||b==='clinicDiagonal'))return 9
    if(a==='clinicFork'&&b!=='kitchenNorth')return 13
    if(a==='tree')return b==='bSouth'?7:16.5
    if(a==='libWest')return 10.5
    return 7.6
  }
  if(['cricketNE','cricketSE','cricketSW'].includes(a))return 5.6
  return a==='poolEast'?5:0
}
function kerbEnd(s,a,b){
  // The wide gate and the apron are points along the same road.
  if(a===northeastGate.key||a==='northeastApron')return 0
  if(a==='eastFork'&&b===northeastGate.key)return 5
  // Wayfinding stops along the straight avenue are not cross streets.
  if(s.name==='创新大道'&&links[a].length===2)return 0
  if(a==='techCourt'&&b!=='techApproach')return 10
  if(a==='pinkGrove'&&b==='art')return 10
  if(s.ring&&links[a].length===2)return 0
  if(a==='parkEntrance')return 21
  if(a==='ringEast')return 15
  // At the northwest gate the 51° approach needs 20 m to clear both
  // its verge and the 22 m ring road. Its mouth reaches the next junction.
  if(s.a==='northwestTurn'&&s.b==='outerJoin')return s.length/2
  if(a==='northwestTurn'&&b==='northwestGate')return 20
  if(!s.divided&&['outerJoin','cricketExit','outerWest'].includes(a))return 13
  return s.width<9||s.divided?setback(a,b):8
}
for(const s of segments){
  s.start=kerbEnd(s,s.a,s.b)
  s.end=kerbEnd(s,s.b,s.a)
  // The two facing banks end at the kerbs of the 5.4 m shared lane.
  s.verge=s.a==='poolSteps'||s.a==='poolBend'||s.a==='poolFoot'?.2:s.a==='poolEast'||s.a==='sharedLane'?.48:s.width<7?1.8:3.15
  if(s.name==='创新大道'&&s.width===13&&s.z<junctions.southExit[1])s.verge=2 // 南门广场台阶
  s.frontage=s.name===fireLane||s.a==='n7'&&s.b==='canteen'||s.a==='canteen'&&s.b==='bend'
}
export const perimeter=segments.filter(s=>s.perimeter)
fitRingSections(perimeter,links)
const ringCorners=new Set(perimeter.map(s=>s.a))
for(const s of segments){
  if(s.perimeter)continue
  if(ringCorners.has(s.a))s.start=Math.min(s.length,ringWidth/2+.4)
  if(ringCorners.has(s.b))s.end=Math.min(s.length,s.b==='ringAcademic'?22:ringWidth/2+.4)
}
export function project(x,z,s){
  const dx=s.u-s.x,dz=s.v-s.z
  const t=Math.max(0,Math.min(1,((x-s.x)*dx+(z-s.z)*dz)/(s.length*s.length)))
  const u=s.x+t*dx,v=s.z+t*dz
  return {x:u,z:v,t,d:Math.hypot(u-x,v-z)}
}
// Index each segment in every 64 m cell touched by its expanded bounds.
// Keep source order for ties at junctions. Wider searches use the full list.
function segmentIndex(lines,padding){
  const columns=new Map(),empty=[]
  const cell=x=>Math.floor(x/64)
  for(const s of lines){
    const left=cell(Math.min(s.x,s.u)-padding),right=cell(Math.max(s.x,s.u)+padding)
    const top=cell(Math.min(s.z,s.v)-padding),bottom=cell(Math.max(s.z,s.v)+padding)
    for(let i=left;i<=right;i++){
      if(!columns.has(i))columns.set(i,new Map())
      const column=columns.get(i)
      for(let j=top;j<=bottom;j++){
        if(!column.has(j))column.set(j,[])
        column.get(j).push(s)
      }
    }
  }
  return (x,z,r=0)=>r>padding?lines:columns.get(cell(x))?.get(cell(z))??empty
}
const roadReach=Math.max(16,...segments.map(s=>s.width/2+1))
export const nearbyRoads=segmentIndex(segments,roadReach)
// Keep round joins at bends. At a T the wide stem ends at the cross street,
// so its cap should be no wider than the widest other approach.
const joinWidths=new Map()
for(const s of segments)for(const key of [s.a,s.b]){
  if(links[key].length<=2)continue
  if(!joinWidths.has(key))joinWidths.set(key,[])
  joinWidths.get(key).push(s.width)
}
const capWidth=new Map()
for(const [key,widths] of joinWidths)capWidth.set(key,widths.sort((a,b)=>b-a)[1])

// At a junction the closest centreline may belong to a narrower street.
export function onCampusRoad(x,z,r){
  return nearbyRoads(x,z).some(s=>{
    if(s.ring)return false // onRingRoad uses the mitred lane edges.
    const {d,t}=project(x,z,s)
    const cap=t===0?capWidth.get(s.a):t===1?capWidth.get(s.b):undefined
    return d<=Math.min(s.width,cap??s.width)/2+2-r
  })
}
const pathSegments=paths.flatMap(path=>path.slice(1).map(([u,v],i)=>{
  const [x,z]=path[i]
  return {x,z,u,v,length:Math.hypot(u-x,v-z)}
}))
export const nearbyPaths=segmentIndex(pathSegments,12)
// The village street is outside the campus polygon. Keep a strip of
// pavement on each side walkable, separated from campus by the wall.
const villageRoad=s=>s.village||s.a==='villageWest'&&s.b==='w10'
const villageSegments=segments.filter(villageRoad)
export const ringSegments=segments.filter(s=>s.ring)
// The perimeter strips use twice the half width at mitred corners.
const ringMargin=Math.max(...ringSegments.map(s=>s.width/2+Math.max(2,s.verge)))
const nearbyRing=segmentIndex(ringSegments,2*ringMargin)
const techSegments=segments.filter(s=>s.name===techRoad||s.name===techPass)
export function techRoadAt(x,z){
  if(x<junctions.fireNorth[0]-5||x>junctions.road2[0]+5||z<junctions.techTop[1]-5||z>=junctions.road2[1]-4)return
  return techSegments.find(s=>project(x,z,s).d<s.width/2+s.verge)?.name
}
const gateNodes=gateRoute.split(' ')
const exitSegments=segments.filter(s=>gateNodes.includes(s.a)&&gateNodes.includes(s.b))
const innerSegments=segments.filter(s=>!s.village&&!exitSegments.includes(s)&&(!s.ring||inside(s.x,s.z,boundary)||inside(s.u,s.v,boundary)))
export function onRingRoad(x,z,r=0,car=false){
  return nearbyRing(x,z,ringMargin-r).some(s=>{
    // Negative radii are landscaping exclusions relative to the two-metre
    // verge line, independent of the walkable width of the new pavement.
    if(s.perimeter&&r>=0){
      const m=s.width/2+(car?0:s.verge)-r
      if(inStrip(x,z,s,m,0,0))return true
      // The outward arc around an intersection joins the two flat ends.
      return s.start&&Math.hypot(x-s.x,z-s.z)<=m||s.end&&Math.hypot(x-s.u,z-s.v)<=m
    }
    const margin=s.width/2+2-r
    return x>=Math.min(s.x,s.u)-margin&&x<=Math.max(s.x,s.u)+margin&&
      z>=Math.min(s.z,s.v)-margin&&z<=Math.max(s.z,s.v)+margin&&project(x,z,s).d<=margin
  })
}
// Invert ringPointAt in the local road frame. Use the same mitred ends
// on both sides of each bend for the pavement, asphalt and planted strip.
function inStrip(x,z,s,m,start,end){
  if(x<Math.min(s.x,s.u)-2*m||x>Math.max(s.x,s.u)+2*m||
     z<Math.min(s.z,s.v)-2*m||z>Math.max(s.z,s.v)+2*m)return false
  const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length
  const d=(z-s.z)*dx-(x-s.x)*dz
  if(Math.abs(d)>m)return false
  const t=((x-s.x)*dx+(z-s.z)*dz-s.entry*d)/(1+d*(s.exit-s.entry)/s.length)
  return t>=start-1e-7&&t<=s.length-end+1e-7
}
export function onRingMedian(x,z,r=0){
  return perimeter.some(s=>inStrip(x,z,s,medianHalf+r,s.start?s.start-r:0,s.end?s.end-r:0))
}
export function onVillageStreet(x,z,r=0){
  return nearbyRoads(x,z).some(s=>villageRoad(s)&&project(x,z,s).d<s.width/2+2.8-r)
}
export function atNantingPassage(x,z,r=0){
  return z>=nantingGate.z&&z<=junctions.village[1]&&exitSegments.some(s=>project(x,z,s).d<nantingGate.half-.6-r)
}
function nearestOn(roads,x,z){
  let best={d:Infinity}
  for(const s of roads){
    // Reject distant bounds while preserving ties at shared endpoints.
    const margin=best.d+1e-7
    if(x<Math.min(s.x,s.u)-margin||x>Math.max(s.x,s.u)+margin||
       z<Math.min(s.z,s.v)-margin||z>Math.max(s.z,s.v)+margin)continue
    const r=project(x,z,s)
    if(r.d<best.d||r.d===best.d&&s.ring&&s.width>best.s.width)best={...r,s}
  }
  return best
}
export function nearestLane(x,z,ground=0){
  if(onRing(x,z,ground))return nearestOn(elevated,x,z)
  const best=nearestOn(nearbyRoads(x,z),x,z)
  // A distant road just outside this cell may be closer than any candidate.
  return best.d<roadReach?best:nearestOn(segments,x,z)
}
// Guidance runs on the two carriageways. Keep the original road names
// and centrelines for the atlas, and join the sides only at real openings.
// directions() searches back from the destination, so its links list
// incoming traffic. Walkers may travel either way on the same side.
const ringSectionsByKey=new Map(perimeter.map(s=>[s.a,s]))
for(const s of perimeter){
  links[s.a]=links[s.a].filter(([b])=>!ringCorners.has(b))
  for(const side of [1,-1]){
    const k=side+':'+s.a
    network[k]=ringLaneNode(junctions,s.a,side)
    links[k]=[]
    if(s.start){
      const crossing=[Math.hypot(network[k][0]-s.x,network[k][1]-s.z),footCrossings.has(s.a)]
      links[k].push([s.a,...crossing])
      links[s.a].push([k,...crossing])
    }
  }
}
const travelWays=new Map()
for(const s of perimeter){
  const ways=[1,-1].map(side=>{
    const a=side+':'+s.a,b=side+':'+s.b
    const [x,z]=network[a],[u,v]=network[b],length=Math.hypot(u-x,v-z)
    links[b].push([a,length,side<0])
    links[a].push([b,length,side>0])
    return {x,z,u,v,a,b,length,side}
  })
  travelWays.set(s,ways)
}
export function ringTravelAt(s,x,z){
  const side=(z-s.z)*(s.u-s.x)-(x-s.x)*(s.v-s.z)
  const way=travelWays.get(s)[side<0?1:0]
  return {...project(x,z,way),s:way}
}
// While guidance is active the destination is stable. Reuse the shortest
// paths from the previous frame and only project the moving origin again.
let cachedRoute
function directions(key,driving){
  if(cachedRoute?.key===key&&cachedRoute.driving===driving)return cachedRoute
  const dist={[key]:0},next={},todo=new Set(Object.keys(links))
  while(todo.size){
    let a
    for(const k of todo)if(a==null||(dist[k]??Infinity)<(dist[a]??Infinity))a=k
    if(dist[a]===undefined)break
    todo.delete(a)
    for(const [k,w,footOnly] of links[a])if(!(driving&&footOnly)&&(dist[k]??Infinity)>dist[a]+w){dist[k]=dist[a]+w;next[k]=a}
  }
  cachedRoute={key,driving,dist,next}
  return cachedRoute
}
export function routeTo(x,z,key,ground=0,driving=false){
  // Near the wall the geometrically closest asphalt can be on the
  // opposite side. Snap to the player's street before finding the route.
  const upper=onRing(x,z,ground)
  let closest=nearestLane(x,z,ground),join
  // The perpendicular to the curved ring road cuts across the trees.
  // Keep walkers on the stair approach until they reach the pavement.
  if(!ground&&closest.d>closest.s.width/2+2){
    for(const [[a,b],[u,v]] of academicApproaches){
      const t=(z-b)/(v-b)
      if(t<0||t>1)continue
      if(Math.abs(x-(a+t*(u-a)))>2.5){
        // Both flights share a five-metre apron. Merge there before
        // following the narrower path between the trees.
        if(Math.abs(z-b)>5||Math.abs(x-a)>spineHalfWidth)continue
        const f=Math.max(t,3/Math.abs(v-b))
        join=[a+f*(u-a),b+f*(v-b)]
      }
      closest=nearestLane(u,v)
      break
    }
  }
  if(!upper&&!atNantingPassage(x,z)&&!(closest.s.perimeter&&closest.d<=closest.s.width/2+closest.s.verge)){
    const within=inside(x,z,boundary)
    if(within&&(closest.s.village||closest.s.ring&&!inside(closest.x,closest.z,boundary)))
      closest=nearestOn(innerSegments,x,z)
    else if(!within&&!closest.s.ring&&onVillageStreet(x,z))closest=nearestOn(villageSegments,x,z)
  }
  if(ringSectionsByKey.get(key)?.start===0||driving&&footCrossings.has(key))key='1:'+key
  const {dist,next}=directions(key,driving)
  let crossing
  if(closest.s.perimeter){
    const {s}=closest
    if(s.start&&Math.hypot(x-s.x,z-s.z)<medianHalf)crossing=s.a
    else if(s.end&&Math.hypot(x-s.u,z-s.v)<medianHalf)crossing=s.b
    if(!crossing)closest=ringTravelAt(s,x,z)
  }
  const {s,t}=closest
  let k=dist[s.a]+t*s.length<dist[s.b]+(1-t)*s.length?s.a:s.b
  if(crossing)k=crossing
  else if(driving&&s.side){
    // Exactly at a lane node the vehicle can still take the turn there.
    k=t<1e-7?s.a:t>1-1e-7?s.b:s.side>0?s.b:s.a
  }
  const path=[[closest.x,closest.z]]
  if(upper)path[0].push(ground)
  if(join)path.unshift(join)
  // The village approach reaches the near carriageway before the median.
  // On a right turn, avoid an eight-metre trip to the centre and back.
  let previous=s.b===k?s.a:s.b
  for(;k;k=next[k]){
    const rightTurn=k==='ringNanting'&&(
      previous==='villageApproach'&&next[k]==='1:ringNanting'||
      previous==='1:ringNanting'&&next[k]==='villageApproach')
    if(!rightTurn||crossing===k)path.push(network[k])
    previous=k
  }
  return path
}
export function inside(x,z,poly){
  let hit=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [u,v]=poly[i],[l,r]=poly[j]
    if((v>z)!==(r>z)&&x<(l-u)*(z-v)/(r-v)+u)hit=!hit
  }
  return hit
}
export const hits=(x,z,[u,v,w,d],r=0)=>Math.abs(x-u)<w/2+r&&Math.abs(z-v)<d/2+r
