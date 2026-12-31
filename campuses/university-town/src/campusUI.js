import {createSpeedMeter} from '../../../packages/vehicles/speedMeter.js'
import {drivingButtons} from '../../../packages/vehicles/driving.js'
import {guanggongSecond} from './eastRoads.js'
import {driveAxis,techLawn} from './techPlan.js'
import {poolLevel} from './trackAccess.js'
import {elevenCourt,splitRows,splitPlans,splitLinks,splitSpots} from './splitDormPlan.js'
import {crossingView,atCrossing} from './crossingPlan.js'
import {setupLabs,directoryMapTags,mapPlaces} from './labDirectory.js'
import {schoolDensity,schoolLayout,panoramaLayout} from './schoolLabels.js'
import {landmarkShots} from './landmarkPreview.js'
import {lectureHall,drawLectureHall} from './lectureHall.js'
import {teachingCourts} from './teachingArcade.js'
import {onLecturePlaza} from './lecturePlaza.js'
import {groveBasket,groveVolley,stadium,villageRoute} from './westRoads.js'
import {paintGroveCrowns} from './pinkGrovePlan.js'
import {practice,pitches} from './groveCourts.js'
import {academicBlocks,academicBuildingAt,academicGaps,academicLabel,academicPinHeight,academicStop,scienceHall} from './academicPlan.js'
import {westSites} from './westDirectory.js'
import {canalLinks} from './canalBridges.js'
import {allWestRows,allWestLinks,westFences,westPiers} from './westDormPlan.js'
import {teachingShift} from './teachingShift.js'
import {twinAt} from './twinPlan.js'
import {teachingSites,teachingSiteAt} from './teachingDirectory.js'
import {collegeDrive,crossStreetZ,passages,techPass} from './teachingRoads.js'
import {bands,plazaAxis,stepEast,stepHead} from './southPlazaGrid.js'
import {coveredRoadZ} from './southPlazaPlan.js'
import {blocks,inside,junctions,lanes,techRoadAt,middleRoute,tennisRows,tennisWidth,terraceTennis,paintedCourt} from './campusPlan.js'
import {ringLoop,ringSpine,ringWest} from './ringRoads.js'
import {regions,regionForPlace} from './campusRegions.js'
import {hallStops,bridgeY,bridgeOutline,bridgeStairs,galleryY,galleryOutline,galleryStairs,onEngineeringBridge} from './engineeringBridge.js'
import {districtLink} from './districtLinks.js'
import {lakeLink,lakeLevels,innerLink,thirdFloor} from './thirdGallery.js'
import {bridgeFountainSite,fountainSite} from './lakeFountain.js'
import {valleyBridge,onValleyBridge} from './valleyBridge.js'
import {spineX,spineOutline,spineWells,spineStairs,spineBalconies,spineStart,atSpineAccess,onSpine} from './academicSpine.js'
import {labOutline,labStairs,onLabBridge} from './labBridge.js'
import {parkOutline,parkName,parkBridge} from './parkPlan.js'
import {nearCampusGate} from './campusGates.js'
import {aRows,hillGates,SPORTS_Y,westGateSpot} from './sportsPlan.js'
import {brickCourt,brickDecks,brickDorms} from './brickDorms.js'
import {eastCourt,westCourt,linkDecks,residences} from './eastBridges.js'
import {northCourt,northRows,northLink,northBridgeSpot,northStair} from './northDormPlan.js'
import {eastBuildings,eastStop,marketSite,facultyHomes,facultyStep,clinic,northSites} from './eastDirectory.js'
import {diningDoors,diningViews,diningX,diningZ,atSecondDining,outline as diningOutline,stairs as diningStairs} from './secondDiningPlan.js'
import {DEPTH,EAST,MIDDLE} from './galleries.js'
import {WEST} from './westPaths.js'
import {MathUtils,Vector3} from 'three'
const $=s=>document.querySelector(s)
const put=(el,v)=>{if(el.textContent!==v)el.textContent=v}
export function schoolOrbit(){
  // Leave room above the west residences for both rows of atlas controls.
  return {yaw:0,pitch:-.925,d:1360,x:912,z:592}
}
export function regionOrbit(region){
  // Frame the footprint in its own north-up coordinates. Keep the target
  // independent of yaw and zoom, so rotating never moves the point of interest.
  const xs=region.outline.map(p=>p[0]),zs=region.outline.map(p=>p[1])
  const west=Math.min(...xs),east=Math.max(...xs),north=Math.min(...zs),south=Math.max(...zs)
  const depth=south-north,d=depth*1.46
  return {region,x:(west+east)/2,z:(north+south)/2,yaw:0,pitch:-1.38,
    d,frame:(east-west)*1.16/d}
}
export function gateOrbit(){
  return {...schoolOrbit(),gates:true,d:1450}
}
export function ringOrbit(){
  return {yaw:0,pitch:-1.27,d:1570,x:944,z:592,ring:true}
}

// In portrait the atlas rotates, so two nearby gates can share a screen
// row. Keep the dot on the entrance and move only the label and leader.
export function gateLayout(points,width,height,ring=false){
  const small=width<=820||height<=600,h=small?24:30
  const boxes=points.map(({x,z})=>({left:x,top:z-6,w:12,h:12}))
  const compact=width<=990||height<=660
  boxes.push({left:0,top:0,w:compact?440:1420,h:compact?115:135})
  if(ring)boxes.push({left:0,top:0,w:460,h:compact?155:186})
  return points.map(({x,z,label})=>{
    const w=label.length*(small?11.5:14.6)+(small?16:24)
    const stem=small?10:16
    if(x<0||x>width||z<50||z>height-24)return
    for(const extra of [0,h+6,2*h+12])for(const below of [false,true]){
      const top=below?z+stem+extra:z-stem-extra-h
      if(top<(small?62:76)||top+h>height-67)continue
      for(const dx of [0,w/2-9,9-w/2]){
        const left=MathUtils.clamp(x+dx,8+w/2,width-8-w/2)
        if(boxes.some(b=>Math.abs(b.left-left)<(b.w+w)/2+4&&b.top<top+h+4&&b.top+b.h+4>top))continue
        const box={left,top,w,h,below,offset:x-left,stem:stem+extra}
        boxes.push(box)
        return box
      }
    }
  })
}
export function southOrbit(front=false){
  // Centre the front view on the flagpole and the middle flight.
  const east=bands.at(-1)
  return front?{south:true,front:true,x:plazaAxis,z:stepHead,d:(east-driveAxis)*.84,pitch:-.21,yaw:0}
    :{south:true,x:plazaAxis,z:1084,d:205,pitch:-.478,yaw:.694}
}
export function cultureOrbit(track=false){
  return track?{culture:true,x:733,z:530,d:122,pitch:-.58,yaw:1.34}
    :{culture:true,x:893,z:532,d:112,pitch:-.312,yaw:1.032}
}
function fountainView(){
  // Face the pavilion from the east side of the new arch.
  const shore={x:1133,z:1132.9,ground:.108}
  const {x,z}=bridgeFountainSite,dx=shore.x-x,dz=shore.z-z
  return {zone:'zhixing',title:'知行亭 · 栈桥喷泉',x,z,shore,targetY:5.55,
    radius:Math.hypot(dx,dz,3),d:20.75,pitch:Math.atan2(3,Math.hypot(dx,dz)),maxPitch:.12,yaw:Math.atan2(dx,dz)}
}
const districtViews={
  worldCrossing:crossingView,
  pinkGrove:{title:'教六 · 粉花林',x:1069,z:436,d:46,pitch:-.54,yaw:.64},
  park:{title:parkName+' · 环湖步道',x:654,z:44,d:242,pitch:-1.21,yaw:0},
  parkWoods:{title:parkName+' · 南侧林地',x:628,z:248,d:278,pitch:-1.36,yaw:0},
  lakeWing:{title:'南门广场 · 临湖花廊',x:1214.9,z:1072,d:55.5,pitch:-.216,yaw:.677},
  adminGallery:{title:'行政楼 · 三楼阳台',x:1251,z:1072,d:30,pitch:-.32,yaw:.23},
  complexGallery:{title:'综合楼 · 三楼阳台',x:1251,z:999,d:30,pitch:-.32,yaw:.23},
  southAccess:{title:'南门 · 岗亭与人行雨棚',x:driveAxis,z:1180,d:140,pitch:-.87,yaw:.48},
  gatePlan:{title:'双楼连廊 · 正北俯视',x:1266,z:1014,d:230,pitch:-Math.PI/2,yaw:0},
  deckPlan:{title:'二楼平台 · 镂空俯视',x:1291,z:1033,d:182,pitch:-Math.PI/2,yaw:0},
  lakeBridges:{title:'综合楼与行政楼 · 二至四楼跨湖天桥',x:lakeLink.x,z:1032.6,targetY:11.2,d:30,pitch:-.28,yaw:Math.PI/2},
  waterCourts:{title:'综合楼与行政楼 · 水天井',x:1207,z:1033.5,d:151,pitch:-1.569,yaw:0},
  courtView:{title:'南门 · 棕榈庭院',x:1310,z:1064,targetY:8,d:59,pitch:-.317,yaw:-2.257},
  zhixing:{title:'知行亭 · 湖畔花径',x:1095,z:1075.13,d:24.4,pitch:-.395,yaw:Math.atan2(11,3.87)},
  bridgeFountain:fountainView(),
  flowerBridge:{title:'行政楼 · 花桥',x:1198,z:1117,d:99,pitch:-.7,yaw:-.32},
  southBend:{title:'南田径场 · 环湖弯道',x:1037,z:988,d:405,pitch:-1.56,yaw:0},
  // Leave space below the lake's southern pier for the walking control.
  west:{title:'西区宿舍与饭堂',x:254,z:243,d:505,pitch:-Math.PI/2,yaw:0},
  complexCourt:{title:'综合楼 · 庭院柱廊',x:1267,z:1028,d:52,pitch:-.3,yaw:.98},
  complexLake:{title:'综合楼 · 临湖柱廊',x:1181,z:982,d:65,pitch:.111,yaw:2.53,frame:1.12},
  // Include the lakeside fan in the foreground and both façades beyond.
  lakeFacades:{zone:'complexLake',title:'综合楼与行政楼 · 湖畔喷泉',x:fountainSite.x,z:fountainSite.z,
    targetY:10.6,radius:51,d:53,pitch:-.266,yaw:-1.22,frame:1.46},
  complex:{title:'综合楼 · 自动化学院',x:1207,z:997,d:112,pitch:-.59,yaw:1.07},
  academic:{title:'工学馆与实验楼',x:1495,z:834,d:510,pitch:-Math.PI/2,yaw:0},
  academicSpine:{title:'实验区中央天桥',x:spineX,z:817,d:288,pitch:-.55,yaw:2.79},
  labBridge:{title:'实验楼东侧天桥',x:1648,z:858,d:148,pitch:-.44,yaw:-.49},
  engineering:{title:'工一至工四 · 双层天桥',x:junctions.qFirst[0]+4.5,z:861,d:136,pitch:-.557,yaw:-2.06,targetY:10},
  teachingRoads:{title:'教学区与南门路网',x:1295,z:785,d:1024,pitch:-Math.PI/2,yaw:0},
  teaching:{title:'教学区',x:1470,z:761,d:623,pitch:-1.14,yaw:.11},
  lectureHall:{title:'1号大教室 · 庭院鸟瞰',x:lectureHall.x,z:572,d:65,pitch:-.76,yaw:.105},
  lecture:{title:'大教室 · 双廊与圆环广场',x:1287,z:696,d:122,pitch:-.46,yaw:-.083},
  lecturePlan:{title:'大教室 · 教一至教四连廊',x:1273,z:564,d:217,pitch:-.608,yaw:-2.44},
  twin:{title:'教一、教二 · 五层中庭',x:1372+teachingShift,z:550,d:144,pitch:-.414,yaw:-Math.PI/2},
  teachingArea:{title:'教学楼与工大创谷',x:1260+teachingShift/2,z:535,d:390,pitch:-.95,yaw:0},
  splitDorms:{title:'东九至东十一 · 双翼天桥',x:980,z:293,d:108,pitch:-.63,yaw:.015},
  eastLink:{title:'东四至东八 · 三楼双侧天桥',x:1103,z:260,d:220,pitch:-Math.PI/2,yaw:0},
  eastMap:{title:'东区楼栋导览',x:1030,z:151,d:488,pitch:-Math.PI/2,yaw:0},
  faculty:{title:'教师公寓与校医院',x:885,z:140,d:205,pitch:-.44,yaw:-1.075},
  erfan:{title:'二饭 · 三个入口',x:882,z:291,d:68,pitch:-.45,yaw:1.11},
  erfanNorth:{title:'二饭 · 北侧外梯',x:882,z:263,d:39,pitch:-.69,yaw:2.17},
  erfanRoof:{title:'二饭 · 西侧鸟瞰',x:848,z:286,d:81,pitch:-.612,yaw:-1.113},
  canteenPlan:{title:'一饭与东区超市',x:1072,z:130,d:86,pitch:-Math.PI/2,yaw:0},
  market:{title:'东区商业中心',x:marketSite[0],z:marketSite[1]+6,d:54,pitch:-.75,yaw:.52},
  dorm:{title:'东区生活区',x:1106,z:168,d:119,pitch:-.81,yaw:-.48},
  gym:{title:'体育馆',x:562,z:504,d:156,pitch:-.64,yaw:.52},
  grove:{title:'南亭门 · 篮球场与排球场',x:486,z:629,d:163,pitch:-Math.PI/2,yaw:0},
  gymCourts:{title:'体育馆 · 下沉球场',x:522,z:508,d:94,pitch:-.385,yaw:-.83},
  tennis:{title:'体育馆西侧 · 网球场',x:504,z:509,d:164,pitch:-Math.PI/2,yaw:0},
  poolView:{title:'游泳池与体育馆',x:614,z:585,d:86,pitch:-.53,yaw:-.56},
  courtWall:{title:'篮球场 · 泳池与北田径场南廊',x:673,z:622,d:123,pitch:-.57,yaw:-.665},
  gallery:{title:'北田径场 · 南侧连廊',x:731,z:606,d:66,pitch:-.23,yaw:.43},
  westRoads:{title:'环教西路与南亭门',x:582,z:564,d:565,pitch:-Math.PI/2,yaw:0},
  gymBridge:{title:'体育馆 · 公园天桥',x:626,z:401,d:126,pitch:-.97,yaw:.56},
  gymWide:{title:'体育馆与北田径场',x:649,z:541,d:219,pitch:-.53,yaw:.19},
  cricket:{title:'板球场 · 环场鸟瞰',x:stadium.x+37,z:stadium.z,d:163,pitch:-.46,yaw:1.64},
  courts:{title:'体育区林荫路',x:796,z:682,d:326,pitch:-1.556,yaw:0},
  aLayout:{title:'A 区篮球场',x:908,z:742,d:135,pitch:-1.564,yaw:0},
  sportsMap:{title:'体育区场门',x:935,z:810,d:370,pitch:-1.564,yaw:0},
  pitchSteps:{title:'小足球场 · 临湖台阶',x:999,z:740,d:34,pitch:-.81,yaw:2.52},
  sports:{title:'A 区与南田径场',x:929,z:825,d:183,pitch:-.555,yaw:-1.855},
  tech:{title:'科技楼 · 连廊与天井',x:1216,z:443,d:210,pitch:-.505,yaw:-1.23},
  valleyBridge:{title:'教六 · 北侧天桥',x:1102,z:439.5,targetY:11,d:52,pitch:-.51,yaw:-1.245},
  valley:{title:'工大创谷',x:1127,z:547,d:172,pitch:-.426,yaw:0},
  crossing:{title:'东区通道',x:1051,z:388,d:144,pitch:-.405,yaw:.08},
  garden:{title:'图书馆花园',x:1100,z:757,d:243,pitch:-1.564,yaw:0},
  library:{title:'图书馆广场',x:1115,z:726.2,d:154,pitch:-.405,yaw:1.2},
  avenue:{title:'创新大道',x:driveAxis,z:698,d:184,pitch:-.456,yaw:Math.PI}
}
export function districtOrbit(zone){
  return {zone,...districtViews[zone]}
}
export function districtAt(x,z,ground=0){
  if(atCrossing(x,z))return 'worldCrossing'
  const gate=nearCampusGate(x,z)
  if(gate)return {east:'eastMap',west:'west',culture:'westRoads',teaching:'teachingRoads',leisure:'southAccess'}[gate.region]
  if(x>=1030&&x<=1092&&z>417&&z<449)return 'pinkGrove'
  if(inside(x,z,parkOutline))return z<165?'park':'parkWoods'
  if(ground?onSpine(x,z,ground):atSpineAccess(x,z))return 'academicSpine'
  if(x>1603&&x<1644&&z>labStairs[0].foot-6&&z<labStairs[1].foot+3)return 'labBridge'
  if(Math.abs(x-lakeLink.x)<lakeLink.half&&z>1011&&z<1055)return 'lakeBridges'
  if(ground===thirdFloor&&x>innerLink.west&&x<innerLink.east&&z>innerLink.north&&z<innerLink.south)return 'lakeBridges'
  if(x>1156&&x<1234&&z>1105&&z<1138)return 'flowerBridge'
  if(Math.hypot(x-stadium.x,z-stadium.z)<96)return 'cricket'
  if(x>=170&&x<405&&z>=480&&z<739||x>=405&&x<762&&z>695&&z<790&&z>695+(x-405)*.2)return 'westRoads'
  if(x<550&&z<387)return 'west'
  if(x>405&&x<566&&z>566&&z<686)return 'grove'
  if(x>405&&x<=522&&z>456&&z<566)return 'tennis'
  if(x>510&&x<=678&&z>440&&z<615)return 'gym'
  if(x>1155&&x<1260&&z>962&&z<=1018)return 'complex'
  if(onLecturePlaza(x,z))return 'lecture'
  if(academicBuildingAt(x,z))return 'academic'
  if(twinAt(x,z))return 'twin'
  if(techLawn(x,z)||techRoadAt(x,z))return 'tech'
  if(teachingSiteAt(x,z))return 'teachingArea'
  if(x>1101&&x<1401+teachingShift&&z>370&&z<448||x>1207&&x<1239&&z>=448&&z<467)return 'tech'
  if(z>=junctions.qCross[1]&&z<970&&Math.abs(x-junctions.qCross[0])<4)return 'teaching'
  if(x>1310&&z>=449&&z<970)return 'teaching'
  if(Math.abs(x-marketSite[0])<20&&z>marketSite[1]-16&&z<marketSite[1]+34)return 'market'
  if(x>=1041&&x<1175&&z>101&&z<231)return 'dorm'
  if(x>791&&x<1046&&z>28&&(z<101||x<910&&z<235))return 'faculty'
  if(atSecondDining(x,z))return 'erfan'
  if(x>=767&&x<=1295&&z>28&&z<352)return 'eastMap'
  if(Math.abs(x-626)<18&&z>=347&&z<=440)return 'gym'
  if(x>546&&x<822&&z>=615&&z<775)return 'courts'
  if(x>=822&&x<=995&&z>=648&&z<=998)return 'sports'
  if(x<955||x>1482||z<338||z>970)return
  if(z<449&&x<1310)return 'crossing'
  if(x>995&&x<1238&&z>=773&&z<866)return 'garden'
  if(x>1237||z>835)return 'avenue'
  if(z>649)return 'library'
  if(x>=1000)return 'valley'
}
export const viewpoints=[
  ['school','全校'],['eastMap','东区'],['west','西区'],['library','图书馆'],
  ['complex','综合楼'],['gym','体育馆'],['sports','运动场'],['culture','文化活动中心'],
  ['valley','工大创谷'],['teaching','教学区'],['south','南门']
]
export function viewpoint(id){
  if(id==='school')return schoolOrbit()
  if(id==='south')return southOrbit()
  if(id==='culture')return cultureOrbit()
  return districtOrbit(id)
}
export function atlasRegion(o){
  if(o.region)return o.region
  if(o.zone==='courts')return regionForPlace('gym')
  if(o.zone==='teaching')return regionForPlace('teachingArea')
  if(o.zone==='avenue')return regionForPlace('library')
  return regionForPlace(o.zone)||regionForPlace(viewpointId(o))
}
export function viewpointId(o){
  if(o.south)return 'south'
  if(o.culture)return 'culture'
  return {pinkGrove:'teaching',worldCrossing:'teaching',twin:'teaching',lectureHall:'teaching',lecture:'teaching',lecturePlan:'teaching',academic:'teaching',teachingRoads:'teaching',engineering:'teaching',faculty:'eastMap',erfan:'eastMap',erfanRoof:'erfan',erfanNorth:'erfan',eastLink:'eastMap',canteenPlan:'eastMap',lakeWing:'complex',adminGallery:'south',complexGallery:'complex',complexCourt:'complex',complexLake:'complex',southAccess:'south',gatePlan:'complex',deckPlan:'complex',waterCourts:'complex',courtView:'complex',zhixing:'south',flowerBridge:'south',southBend:'south',grove:'gym',gymCourts:'gym',tennis:'gym',poolView:'gym',courtWall:'gym',gallery:'gym',westRoads:'gym',gymWide:'gym',gymBridge:'gym',cricket:'gym',dorm:'eastMap',market:'eastMap',garden:'library',sportsMap:'sports',pitchSteps:'sports',valleyBridge:'valley',aLayout:'sports',courts:'sports'}[o.zone]??o.zone??'school'
}
export function orbitFrame(o,aspect,height=globalThis.innerHeight??960){
  if(o.region){
    // Leave the second row of controls clear on smaller laptop screens.
    // Reserve equal space below so the pivot stays at screen centre.
    const margin=Math.min(.24,(height<=660?147:175)/height)
    const fit=1/(1.46*(1-2*margin))
    return {span:o.d*Math.max(1,fit,o.frame/aspect),yaw:o.yaw}
  }
  const frame={tech:.92,pinkGrove:1.38,worldCrossing:1.16,twin:1.55,lectureHall:1.08,lecture:1.28,lecturePlan:1.42,cricket:1.68,valleyBridge:1.08,gymBridge:1.14,complexCourt:.66,complexLake:.74,lakeWing:1.78,park:1.27,parkWoods:1.28,academic:1.03,academicSpine:1.24,teachingRoads:1.14,westRoads:1.68,west:1.16,engineering:2.1,labBridge:1.54,faculty:1.39,erfan:1.65,erfanRoof:1.44,erfanNorth:1.42,eastLink:.76,splitDorms:1.36,canteenPlan:1.78,gatePlan:1.14,deckPlan:.63,lakeBridges:1.29,eastMap:1.21,garden:1.32,sportsMap:.66,aLayout:1.24}[o.zone]
  if(frame)return {span:o.d*Math.max(1,(o.frame??frame)/aspect),yaw:o.yaw}
  const portrait=aspect<.82&&!o.zone&&!o.south&&!o.culture
  if(o.ring){
    // Keep the river bend above the fixed back button on landscape phones.
    const margin=Math.min(.23,80/height)
    const fit=portrait?Math.max(1.76,.99/aspect):Math.max(1.16,.86/(1-2*margin),1.37/aspect)
    return {span:o.d*fit,yaw:o.yaw-(portrait?Math.PI/2:0)}
  }
  const span=o.d*(portrait?Math.max(1.76,1.11/aspect):Math.max(1,1.56/aspect))
  return {span,yaw:o.yaw-(portrait?Math.PI/2:0)}
}
export function above(o,aspect){
  const {span,yaw}=orbitFrame(o,aspect)
  // A normal perspective lens preserves depth between both rows of columns.
  // The campus atlas keeps its much longer lens and north-up framing.
  // Keep the courtyard camera beneath the roof beams.
  const plan=['academic','teaching','gatePlan','deckPlan','teachingRoads'].includes(o.zone)
  const lake=o.zone==='lakeBridges'
  const waterfront=o.zone==='complexLake'
  const d=o.radius??(o.zone==='lakeWing'?o.d*5.6:o.zone==='complexCourt'?54:waterfront?77:lake?o.d:o.zone==='engineering'?o.d*1.62:o.zone==='erfan'?o.d*1.08:o.zone==='lecture'?o.d*2.5:o.zone==='labBridge'||o.zone==='academicSpine'?span*1.87:o.zone==='westRoads'?o.d*1.12:plan?1800:o.zone==='courtView'?o.d*.77:o.zone==='poolView'?o.d*1.38:o.zone?o.d*1.87:o.culture?o.d*1.91:o.south?o.d*(o.front?1.74:2.01):3800+span*.45),r=d*Math.cos(o.pitch)
  const y=o.zone==='pinkGrove'?4.5:o.zone==='lakeWing'?17.3:o.zone==='lecture'?5:o.zone==='lecturePlan'?6:o.zone==='cricket'?0:o.zone==='valleyBridge'?5:o.zone==='pitchSteps'?1:o.zone==='zhixing'?2.64:o.zone==='complexCourt'?10:waterfront?17:lake?12.9:o.zone?9:o.culture?5:o.south?(o.front?8.15:9.5):0
  return {area:'campus',aerial:true,region:o.region,culture:o.culture,zone:o.zone,local:o.south||o.culture||!!o.zone&&!plan,fov:2*Math.atan(span/(2*d))*180/Math.PI,
    northTrack:!!o.culture&&o.x<808,
    x:o.x+Math.sin(yaw)*r,z:o.z+Math.cos(yaw)*r,y:(o.targetY??y)-Math.sin(o.pitch)*d,yaw,pitch:o.pitch}
}
const gateLabels={
  a:['A 区北门',hillGates.a,7],mini:['小足球场北门',hillGates.mini,4],
  trackEast:['南田径场东门',hillGates.east],
  west:['A 区西南门',hillGates.west],southTrack:['通往南田径场',hillGates.south,7]
}
// Both overlays follow the same camera as the 3D road surface. Only the
// north-up teaching plan reveals the continuation underneath a roof.
function coveredRoads(){
  const lines=blocks.flatMap(block=>{
    const [,z,,depth]=block
    return passages(block).map(x=>[[x,z-depth/2],[x,z+depth/2]])
  })
  for(const z of crossStreetZ){
    lines.push([[spineX-6,z],[spineX+6,z]])
    if(z<junctions.eng10[1])lines.push([[1603,z],[junctions.road4[0],z]])
  }
  const driveway=lanes.find(l=>l.name===techPass).points
  lines.push(driveway,[[junctions.qFirst[0],979],junctions.qEnd],
    [junctions.drive,junctions.ringCourt,[stepEast,coveredRoadZ(stepEast)]],
    Object.values(collegeDrive).filter(([,z])=>z>=collegeDrive.collegeNorth[1]),
    [[junctions.underHall[0],1049],junctions.outlet])
  const ns='http://www.w3.org/2000/svg'
  const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path')
  svg.setAttribute('aria-hidden','true')
  svg.classList.add('coveredRoads')
  const network=[ringLoop.map(k=>junctions[k]),ringSpine.map(k=>junctions[k]),guanggongSecond.map(k=>junctions[k]),
    [...ringWest.slice(0,-1).map(k=>junctions[k]),...middleRoute],villageRoute.split(' ').map(k=>junctions[k])]
  const point=new Vector3(),cross=document.createElementNS(ns,'path')
  svg.append(cross,path)
  $('#campusPins').append(svg)
  return (orbit,camera)=>{
    const visible=orbit.ring||(orbit.zone==='teachingRoads'||orbit.techRoad)&&orbit.pitch< -1.35
    svg.style.display=visible?'block':'none'
    if(!visible)return
    svg.classList.toggle('techPass',!!orbit.techRoad)
    const trace=line=>'M'+line.map(([x,z,y=0])=>{
      point.set(x,y,z).project(camera)
      return [(point.x+1)*innerWidth/2,(1-point.y)*innerHeight/2].join(',')
    }).join('L')
    path.setAttribute('d',orbit.ring?trace(network[0]):orbit.techRoad?trace(driveway):lines.map(trace).join(''))
    cross.setAttribute('d',orbit.ring?network.slice(1).map(trace).join(''):'')
  }
}
// Pin the playing surface, but land on an approach outside the nets or stands.
const fieldPins=[
  ['tennis',tennisRows[1],tennisRows[1][0],568,0],
  ['grove-basket',groveBasket,groveBasket[0],635,0],
  ['volleyball',groveVolley,groveVolley[0],677,0],
  ['pool',[614,583,0,0,'游泳池'],609,605,0,poolLevel,-.21],
  ['sunken',[509,504.5,0,0,'下沉球场'],509,543,0,3.6,-.25],
  ['cricket',[stadium.x,stadium.z,0,0,'板球场'],stadium.x+90,stadium.z,Math.PI/2]
].map(([key,[cx,cz,,,name],x,z,yaw,ground=0,pitch=-.08])=>({
  spot:{key,name,label:name,x,z,yaw,pitch,area:'campus',ground,field:true},
  xyz:new Vector3(cx,ground+2,cz)
}))

export function schoolUI(world,jump,showDistrict,collegeEntrances,placeEntries=[],preview,selectSpeedGear){
  const drawCovered=coveredRoads()
  const c=world.campus,districtButton=$('#districtMap')
  // Project into reusable vectors. The original anchors stay in world space.
  const point=new Vector3(),streetEnd=new Vector3()
  let showGates=false,overview=false
  function openPin(key,xyz,spot){
    const shot=landmarkShots[key]
    if(overview&&shot&&preview)return preview(shot,xyz,spot)
    jump(spot)
  }
  const westPin={spot:{...westGateSpot,key:'west'},xyz:new Vector3()}
  const eastPin={spot:{area:'campus',key:'trackEast',label:gateLabels.trackEast[0],
    x:hillGates.east[0]-8,z:hillGates.east[1],ground:SPORTS_Y,yaw:-Math.PI/2,pitch:.07},xyz:new Vector3()}
  // Indoor stops share entrances. Add one map pin per distinct walking endpoint,
  // keeping the complete list of rooms and camera views in the search panel.
  const extra=[]
  for(const {route} of placeEntries){
    if(!route.trail||route.dockRegion||extra.some(({spot})=>spot.x===route.x&&spot.z===route.z&&spot.ground===route.ground))continue
    extra.push({spot:route,xyz:new Vector3(route.x,route.ground+3,route.z),routeOnly:true})
  }
  const pins=[...c.places,westPin,eastPin,...fieldPins,...extra].map(({spot,xyz,routeOnly},i)=>{
    const pin=document.createElement('button')
    pin.className='entrance poi '+(i>=7?'secondary':'')
    pin.textContent=spot.name
    const gate=gateLabels[spot.key]
    pin.onclick=()=>{
      if(!gate||!showGates||gate.length===2)return openPin(spot.key,xyz,spot)
      const [,[x,z],distance]=gate
      jump({...spot,x,z:z-distance,yaw:Math.PI,pitch:.08,ground:SPORTS_Y})
    }
    $('#campusPins').append(pin)
    // Fence markers can fall on either side of the region outline.
    const region=spot.gateRegion||spot.dockRegion||(spot.key==='art'?'teaching':spot.key==='under'?'east':
      regions.find(r=>inside(xyz.x,xyz.z,r.outline))?.id)
    if(spot.gateRegion){
      pin.classList.add('campusGate')
      pin.title=spot.label
      pin.dataset.gate=spot.key
    }
    if(spot.ringRoad){
      pin.classList.add('roadPin')
      pin.title=spot.name
      pin.dataset.road=spot.key
    }
    return {pin,xyz,spot,routeOnly,station:c.spots.includes(spot),key:spot.key,gate,region,schoolGate:!!spot.gateRegion,road:!!spot.ringRoad}
  })
  // Place the long 南亭 label after its neighbour, clear of the 西北门 leader.
  const gatePins=pins.filter(p=>p.schoolGate).sort((a,b)=>Number(a.key==='nanting')-Number(b.key==='nanting'))
  const roadPins=pins.filter(p=>p.road)
  function drawMarkers(markers,picking=false){
    for(const {pin} of pins)pin.hidden=true
    const points=markers.map(({pin,xyz,spot})=>{
      const v=point.copy(xyz).project(world.camera)
      return {x:(1+v.x)*innerWidth/2,z:(1-v.y)*innerHeight/2,label:picking&&!spot.gateRegion?spot.name:pin.title}
    })
    const layout=gateLayout(points,innerWidth,innerHeight,markers===roadPins)
    for(const [i,{pin}] of markers.entries()){
      const b=layout[i]
      pin.hidden=!b
      if(!b)continue
      put(pin,points[i].label)
      pin.classList.toggle('below',b.below)
      pin.style.left=b.left+'px';pin.style.top=b.top+'px'
      pin.style.setProperty('--offset',b.offset+'px')
      pin.style.setProperty('--stem',b.stem+'px')
    }
  }
  // Project both ends so street names rotate with the atlas and disappear
  // when the street is too short on screen to hold the text.
  const streets=[
    ['东苑四横路','clinicNorth','clinicNE'],['东苑三横路','n6','market'],
    ['东苑二横路','n1','n5'],['东苑三路','midWest','n6'],['东苑四路','westMid','n0'],
    ['大学城广工二路','n2','westJunction'],
    ['国医东路','parkNW','parkHill','park'],['国医东路','parkBend','w2','parkWoods'],
    ['大学城广工二路','n2','westJunction','parkWoods'],
    ['大学城中环西路','cricketExit','outerBend','westRoads'],
    ['大学城广美路','outerWest','w10','westRoads'],
    ['环教西路','w7','w8','westRoads'],['环教北路','gymNorth','nTrack','westRoads'],
    ['环教南路','w9','southC','westRoads'],['南亭村大街','villageLane','villageEast','westRoads'],
    ['南亭村大街','villageSlope','villageApproach','westRoads'],['大学城外环西路','outerPool','outerArc','westRoads'],
    ['知行大道','rise','canopy','westRoads'],
    ['环教北路','art','qNorth','teachingRoads'],['挑战路','art','libWest','teachingRoads'],
    ['知行大道','libWest','valley','teachingRoads'],['知行大道','road3','road4','teachingRoads'],
    ['创新大道','road1','cross','teachingRoads'],['创新大道','lane2','lane4','teachingRoads'],
    ['求是路','qCross','qHall','teachingRoads'],['明德路','northArc','road3','teachingRoads'],
    ['博雅路','road4','eng10','teachingRoads'],['研学一路','qEng2','eng10','teachingRoads'],
    ['工二工三间通道','qEng3','eng9','teachingRoads'],['研学二路','qEng4','eng8','teachingRoads'],['环教东路','eastTop','eastSide','teachingRoads'],
    ['环教东路','eng11','eng6','teachingRoads'],['环教南路','shoreTurn','lakeEnd','teachingRoads']
  ].map(([name,a,b,zone='eastMap'])=>{
    const label=document.createElement('span')
    label.textContent=name;label.className='streetName';label.hidden=true
    $('#campusPins').append(label)
    return {label,a:junctions[a],b:junctions[b],zone}
  })
  const residents=eastBuildings.map(block=>{
    const [x,z,,,,name]=block
    const pin=document.createElement('button')
    pin.className='residence';pin.textContent=name;pin.hidden=true
    pin.title='前往'+name+'楼下'
    pin.onclick=()=>jump(eastStop(block,c.walk))
    $('#campusPins').append(pin)
    const home=facultyHomes.find(h=>h.site===block)
    const height=home?home.floors*facultyStep+2:block===clinic?13:24
    if(home)pin.setAttribute('aria-label',name)
    return {pin,name,xyz:new Vector3(x,height,z),home,north:northSites.includes(block)}
  })
  const stairs=[
    ['西楼梯',(WEST.flight+WEST.end)/2],
    ['中楼梯',(MIDDLE.flight+MIDDLE.end)/2],
    ['东楼梯',(EAST.flight+EAST.end)/2]
  ].map(([name,dx])=>{
    const spot=c.dorm.spots.find(s=>s.label===name)
    const {x,z}=c.dorm.global({x:dx,z:DEPTH/2})
    const pin=document.createElement('button')
    pin.hidden=true;pin.className='residence stairPin'
    pin.textContent=name[0]+'梯';pin.title='前往东八五楼 · '+name
    pin.onclick=()=>jump(spot)
    $('#campusPins').append(pin)
    return {pin,xyz:new Vector3(x,24,z)}
  })
  const roofNames=new Map(mapPlaces.filter(row=>row.length===3).map(([key,,name])=>[key,name]))
  const academicPins=academicBlocks.map(block=>{
    const [x,z,,,kind,title]=block
    const label=academicLabel(block),hall=hallStops.find(h=>h.label===label)
    const spot=label==='工三'?collegeEntrances.工三门:hall||academicStop(block)
    const family=hall?'engineer':block===scienceHall?'science':kind==='office'?'institute':'lab'
    const pin=document.createElement('button')
    pin.className='residence academicPin '+family;pin.hidden=true
    pin.textContent=roofNames.get(label)??label;pin.title='前往'+title+(hall?'二楼天桥':'入口')
    pin.onclick=()=>jump(spot)
    $('#campusPins').append(pin)
    const y=academicPinHeight(block)
    return {pin,label,title,spot,xyz:new Vector3(x,y,z),bridge:hall&&new Vector3(hall.west+26,y,z)}
  })
  function sitePin({label,x,z,height,spot,row},style){
    const pin=document.createElement('button')
    pin.className='residence '+style
    pin.textContent=label;pin.title='前往'+label+'附近';pin.hidden=true
    const xyz=new Vector3(x,height,z)
    pin.onclick=()=>openPin(row,xyz,spot)
    $('#campusPins').append(pin)
    return {pin,label,spot,xyz}
  }
  const teachingPins=teachingSites.map(site=>sitePin(site,'teachingPin '+site.row))
  const buildings=new Map([...academicPins,...teachingPins].map(site=>[site.label,site]))
  buildings.set('综合楼',pins.find(p=>p.key==='auto'))
  const layer=$('#campusPins')
  buildings.set('东门',pins.find(p=>p.key==='academicGate'))
  buildings.set('行政楼',pins.find(p=>p.key==='admin'))
  setupLabs(buildings,jump,collegeEntrances)
  const directoryTags=directoryMapTags.map(([key,name,label,x,z])=>{
    const site=buildings.get(key),nearby=x!==undefined
    const pin=document.createElement('button')
    pin.className='residence directoryTag'+(nearby?' nearby':'')
    pin.hidden=true
    pin.textContent=label
    pin.title=(nearby?'前往附近入口 · ':'研究生实验室 · ')+name
    pin.onclick=()=>jump(site.spot)
    layer.append(pin)
    const region=key==='综合楼'||key==='行政楼'?'leisure':key==='教一'||key==='大教室'?'teaching':'research'
    return {pin,region,nearby,xyz:nearby?new Vector3(x,24,z):site.xyz,w:label.length*12+16}
  })
  // Place secondary labels only after all roof names and entrances are fixed.
  function drawDirectoryTags(used,region){
    for(const el of hud){
      const {left,top,width:w,height:h}=el.getBoundingClientRect()
      if(w&&h)used.push({left:left+w/2,top,w,h})
    }
    for(const {pin,xyz,w,nearby,region:area} of directoryTags){
      if(region&&area!==region)continue
      const v=point.copy(xyz).project(world.camera)
      const x=(1+v.x)*innerWidth/2,y=(1-v.y)*innerHeight/2
      if(Math.abs(v.z)>1||x<w/2+6||x>innerWidth-w/2-6)continue
      for(const dy of nearby?[0,28,-28,53,-53]:[28,-28]){
        const top=y+dy-11
        if(top<112||top>innerHeight-82)continue
        if(used.some(b=>Math.abs(b.left-x)<(b.w+w)/2+5&&b.top<top+25&&b.top+(b.h??30)>top-3))continue
        pin.style.left=x+'px';pin.style.top=top+11+'px'
        pin.hidden=false
        used.push({left:x,top,w,h:22})
        break
      }
    }
  }
  const westPins=westSites.map(site=>sitePin(site,'westPin '+site.block[4]))
  const parkPins=[
    ['湖上木桥',parkBridge.x,parkBridge.south+1,'park'],
    ['林间步道',648,235,'parkWoods']
  ].map(([label,x,z,park])=>{
    const spot={area:'campus',label,x,z,yaw:0,pitch:-.07,ground:0}
    return {...sitePin({label,x,z,height:1.3,spot},'parkPin'),park}
  })
  // Centre the existing valley marker between the four courtyards in the
  // teaching directory. Its normal campus pin still leads to the same plaza.
  const valley=pins.find(p=>p.key==='valley')
  const valleyClass=valley.pin.className
  const valleyRoof={pin:valley.pin,xyz:new Vector3(1127,22,550),teaching:true}
  academicPins.push(sitePin({label:'中央天桥',x:spineX,z:academicGaps[2].mid,height:7,spot:spineStart},'academicPin engineer'))
  const buildingPins=[...westPins.map(p=>({...p,west:true})),...teachingPins.map(p=>({...p,teaching:true})),valleyRoof,...academicPins,...parkPins]
  const entrances=diningDoors.map(({number,spot,point})=>{
    const [x,z]=point(0,5)
    const pin=document.createElement('button')
    pin.className='residence'
    pin.textContent=number+'号门';pin.hidden=true
    pin.title='前往'+spot.label
    pin.onclick=()=>jump({area:'campus',...spot})
    $('#campusPins').append(pin)
    return {pin,xyz:new Vector3(x+diningX,1.5,z+diningZ),dining:true}
  })
  // A single roof marker stays in view from the entrance, west and stair cameras.
  const upperDining=sitePin({label:'二楼餐厅',x:diningX+17,z:diningZ-13,height:12.5,
    spot:{area:'campus',...diningViews['erfan-upstairs']}},'stairPin')
  upperDining.pin.title='进入二饭二楼餐厅'
  const bridgePin=sitePin({label:'天桥',x:northBridgeSpot.x,z:(northLink.north+northLink.south)/2,
    height:northBridgeSpot.ground+1.2,spot:northBridgeSpot},'stairPin')
  bridgePin.pin.title=northBridgeSpot.label
  const splitPins=splitSpots.map(spot=>({...sitePin({label:spot.label.split(' ')[0]+'天桥',
    x:spot.x,z:spot.z,height:7,spot},'stairPin'),split:true}))
  const labels=[...splitPins,...residents,...stairs,...entrances,upperDining,{...bridgePin,north:true}]
  // Reuse the directory buttons and their tested landing points. On small
  // screens a cluster opens its own district before choosing a building.
  const groups=[
    ['eastMap','东区生活区',1060,210],['west','西区生活区',251,211],
    ['teachingArea','教学区',1330,520],['sportsMap','运动区',691,713]
  ].map(([id,name,x,z])=>{
    const pin=document.createElement('button')
    pin.className='residence regionLink';pin.hidden=true
    pin.textContent=name;pin.title='展开'+name
    pin.onclick=()=>showDistrict(id)
    layer.append(pin)
    return {pin,name,xyz:new Vector3(x,22,z),kind:'region'}
  })
  const roofs=[...teachingPins,...academicPins,...westPins,...residents].map(site=>{
    const {pin,home}=site
    const name=site.name??pin.textContent
    const dorm=/^[东西][一二三四五六七八九十]+$/.test(name)
    const kind=dorm||home?'dorm':'building'
    return {...site,kind,name,hall:pin.classList.contains('hall')}
  })
  const landmarks=pins.filter(p=>!p.routeOnly&&!p.road&&!['w1','trackEast','west'].includes(p.key)).map(p=>{
    const {key,spot}=p
    const name=key==='auto'?'综合楼':spot.name
    return {...p,name,kind:key==='dorm'?'dorm':'place',xyz:p===valley?valleyRoof.xyz:p.xyz}
  })
  const overviewPins=[...groups,...landmarks,...roofs]
  const allPins=[...new Set([...pins,...labels,...buildingPins,...groups,...streets].map(p=>p.pin||p.label))]
  const hud=['#atlasTools','header','#compass','.spot','#transport','#act','#orbitGuide'].map($)
  function drawOverview(orbit){
    const width=innerWidth,height=innerHeight
    const scale=height/orbitFrame(orbit,world.camera.aspect).span
    const {compact}=schoolDensity(scale)
    const panorama=orbit.d>=950
    const points=[]
    for(const p of overviewPins){
      const {key,kind,schoolGate,home}=p
      if(!panorama&&kind==='region')continue
      if(!panorama&&(schoolGate&&!['nanting','southGate'].includes(key)||key==='under'||key==='rail')&&scale<.86)continue
      point.copy(p.xyz).project(world.camera)
      if(Math.abs(point.z)>1)continue
      let name=p.name
      if(home&&scale<1)name=name.replace('教师公寓',compact?'教':'教工')
      if(panorama&&key==='art')name='十字路口'
      if(panorama&&key==='nanting')name='南亭门'
      points.push({pin:p.pin,kind,name,x:(1+point.x)*width/2,y:(1-point.y)*height/2})
    }
    const controls=hud.map(el=>el.getBoundingClientRect()).filter(r=>r.width)
    const visible=panorama?panoramaLayout(points,width,height,controls):schoolLayout(points,width,height,scale,controls)
    const shown=new Set(visible.map(item=>item.pin))
    for(const pin of allPins)flag(pin,shown.has(pin))
    layer.classList.toggle('panorama',panorama)
    for(const {pin,name,cx,cy,w,h,size,kind,gap} of visible){
      if(panorama&&kind!=='region')pin.style.setProperty('--leader',gap+'px')
      put(pin,name)
      if(pin.dataset.kind!==kind)pin.dataset.kind=kind
      pin.style.setProperty('--label-width',w+'px')
      pin.style.setProperty('--label-height',h+'px')
      pin.style.setProperty('--label-size',size+'px')
      pin.style.left=cx+'px';pin.style.top=cy+'px'
    }
    if(!panorama&&scale>=1.1)drawDirectoryTags(visible.map(({cx,cy,w,h})=>({left:cx,top:cy-h/2,w,h})))
  }
  const speed=$('#speed'),task=$('#task'),ride=c.rides
  const flag=(el,v)=>{if(el.hidden===v)el.hidden=!v}
  const offroad=$('#offroadToggle'),recover=$('#recoverCar')
  const headlights=$('#headlights'),popupSwitch=$('#popupSwitch'),highBeam=$('#highBeam')
  const drawMeter=createSpeedMeter(speed,selectSpeedGear)
  let wasAir=true,mode,hintTimer
  function draw(p,orbit){
    const campus=p.area==='campus',air=campus&&!!orbit
    const driving=campus&&!!ride.kind&&!orbit
    const rowing=ride.kind==='boat',rideLabel=ride.kind==='bike'?'单车':'汽车'
    document.body.classList.toggle('all-campus',campus)
    document.body.classList.toggle('driving',driving)
    flag($('#transport'),!orbit||air)
    flag($('#lens'),!orbit);flag($('#brake'),driving)
    const car=driving&&ride.kind==='car',popup=ride.car==='mx5'||ride.car==='ae86'
    flag(headlights,car&&!popup)
    flag(popupSwitch,car&&popup)
    flag(highBeam,car)
    drivingButtons(c.driving,car,offroad,recover)
    if(car&&highBeam.getAttribute('aria-pressed')!==String(ride.highBeam)){
      highBeam.setAttribute('aria-pressed',String(ride.highBeam))
      highBeam.dataset.tip=ride.highBeam?'切回近光 · I':'打开远光 · I'
    }
    const lamp=popup?popupSwitch:headlights
    if(car&&lamp.getAttribute('aria-pressed')!==String(ride.headlights)){
      lamp.setAttribute('aria-pressed',String(ride.headlights))
      lamp.dataset.tip=popup?(ride.headlights?'熄灯并收起 · L':'翻起并亮灯 · L'):
        (ride.headlights?'关闭车灯 · L':'打开车灯 · L')
    }
    flag($('#route'),!rowing)
    flag($('#bike'),!driving)
    flag($('#car'),!driving)
    $('#route').classList.toggle('navigating',!!c.goal)
    const routeLabel=c.goal?'结束导航':air?'地图选点':'选择目的地'
    if($('#route').ariaLabel!==routeLabel){
      $('#route').ariaLabel=routeLabel
      $('#route').dataset.tip=routeLabel+' · R'
    }
    const next=orbit?'orbit':ride.kind||'walk'
    if(mode!==next){
      mode=next;clearTimeout(hintTimer)
      const boost=$('#rideBoost')
      boost.textContent=rowing?'快划':'加速'
      boost.title=boost.ariaLabel='按住'+boost.textContent
      $('#brake').ariaLabel=rowing?'停船':'刹车'
      $('#brake').dataset.tip=(rowing?'按住停船':'按住刹车')+' · 空格'
      document.body.classList.remove('hintsExpired')
      hintTimer=setTimeout(()=>document.body.classList.add('hintsExpired'),5000)
    }
    speed.dataset.vehicle=rowing?'boat':ride.kind==='bike'?'bike':ride.car
    put($('#movementLabel'),rowing?'划桨 / 转向':driving?'驾驶'+rideLabel:'按住移动')
    put($('#shiftLabel'),rowing?'快划':driving?'加速':'奔跑')
    put($('#route span'),c.goal?'结束导航':'带路')
    flag(speed,driving)
    if(driving)drawMeter(ride)
    const label=campus&&!air?c.status(p):''
    flag(task,!!label);put(task,label)
    // Map pins only need clearing once on the way back to street level.
    if(!air&&!wasAir)return
    wasAir=air
    const directory=air&&orbit.zone==='eastMap'
    const facultyView=air&&orbit.zone==='faculty',splitView=air&&orbit.zone==='splitDorms'
    const erfan=air&&orbit.zone==='erfan'
    const diningView=erfan||air&&(orbit.zone==='erfanRoof'||orbit.zone==='erfanNorth')
    const neighbourhood=directory||facultyView||air&&['dorm','market','eastLink'].includes(orbit.zone)
    showGates=air&&orbit.zone==='sportsMap'
    const link=air&&districtLink(orbit,p)
    const hidePins=link?.hidePins
    flag(districtButton,!!link)
    if(link)put(districtButton,link.label)
    document.body.classList.toggle('directory',directory)
    document.body.classList.toggle('gateAtlas',!!orbit?.gates)
    document.body.classList.toggle('ringAtlas',!!orbit?.ring)
    document.body.classList.toggle('westDirectory',orbit?.zone==='west')
    const selected=orbit?.region?.id
    document.body.classList.toggle('researchMap',air&&(orbit.zone==='academic'||selected==='research'))
    document.body.classList.toggle('regionOverview',!!selected)
    overview=air&&!orbit.zone&&!orbit.gates&&!orbit.ring&&!orbit.picking&&!orbit.south&&!orbit.culture&&!selected
    layer.classList.toggle('schoolOverview',overview)
    if(air){
      drawCovered(orbit,world.camera)
      put($('#orbitGuide span'),orbit.pan?'拖动平移　滚轮缩放　Shift + 拖动旋转':'拖动旋转　滚轮缩放　右键拖动平移')
    }
    for(const {pin} of directoryTags)pin.hidden=true
    if(overview){
      if(valley.pin.classList.contains('teachingPin'))valley.pin.className=valleyClass
      return drawOverview(orbit)
    }
    for(const {pin} of groups)pin.hidden=true
    const compact=selected&&orbit.d>840&&(innerWidth<760||innerHeight<600)
    const showDorms=air&&!orbit.gates&&!orbit.ring&&(!selected||selected==='east')&&(neighbourhood||!orbit.zone&&orbit.d<620&&(!selected||innerHeight/orbitFrame(orbit,world.camera.aspect).span>.93))
    const showStairs=air&&orbit.zone==='dorm'&&orbit.d<188
    const phone=innerWidth<650
    const used=[]
    const bridgeView=air&&orbit.zone==='engineering'
    // Use the district pin until there is room for the individual rows.
    const westView=air&&!orbit.gates&&!orbit.ring&&(orbit.zone==='west'||!orbit.zone&&!orbit.south&&!orbit.culture&&
      (selected?selected==='west':orbit.d<620))
    const westScale=westView?innerHeight/orbitFrame(orbit,world.camera.aspect).span:0
    const showWest=westView&&(orbit.zone==='west'||westScale>=.74)
    const showTeaching=air&&!orbit.gates&&!orbit.ring&&(selected?selected==='teaching'&&!compact:
      ['teachingArea','twin','teaching','valley'].includes(orbit.zone)||!orbit.zone&&!orbit.south&&!orbit.culture&&orbit.d<620)
    const showAcademic=air&&!orbit.gates&&!orbit.ring&&!hidePins&&orbit.zone!=='teachingArea'&&orbit.zone!=='complexLake'&&orbit.zone!=='zhixing'&&
      (selected?selected==='research'&&!compact:orbit.d<840||orbit.zone==='teachingRoads')
    if(valley.pin.classList.contains('teachingPin')!==showTeaching)
      valley.pin.className=showTeaching?'residence teachingPin valley':valleyClass
    const smallTeaching=showTeaching&&!!selected&&orbit.d>innerHeight*1.35
    const smallWest=showWest&&westScale<1.12
    for(const {pin,xyz,bridge,teaching,west,park} of buildingPins){
      if(pin===valley.pin&&!showTeaching)continue
      if(orbit?.zone==='twin'&&(!teaching||!twinAt(xyz.x,xyz.z))){pin.hidden=true;continue}
      pin.hidden=park?selected!=='park'&&orbit?.zone!==park:
        west?!showWest:teaching?!showTeaching:!showAcademic||bridgeView&&!bridge
      if(pin.hidden)continue
      const v=point.copy(bridgeView?bridge:xyz).project(world.camera)
      const y=(1-v.y)*innerHeight/2
      // At campus scale let the long institute names extend to the east,
      // clear of the shorter lab labels in the neighbouring column.
      const offset=selected&&pin.classList.contains('institute')?12:0
      const x=(1+v.x)*innerWidth/2+offset
      const small=teaching&&smallTeaching||west&&smallWest
      if(teaching||west)pin.classList.toggle('small',small)
      const [font,padding,h]=small?(west?[10,6,16]:[11,10,18]):
        selected?[12,15,22]:phone?[11,13,20]:[14,22,26]
      const w=pin.textContent.length*font+padding
      pin.hidden=Math.abs(v.z)>1||x<w/2||x>innerWidth-w/2||y<75||y>innerHeight-40||
        used.some(b=>Math.abs(b.left-x)<(w+b.w)/2+4&&Math.abs(b.top+h/2-y)<h+3)
      if(pin.hidden)continue
      pin.style.left=x+'px';pin.style.top=y+'px'
      used.push({left:x,top:y-h/2,w,h})
    }
    for(const {pin,xyz,home,north,dining,split} of labels){
      const stair=pin.classList.contains('stairPin')
      const visible=pin===upperDining.pin?diningView:split?splitView:dining?erfan:stair?(north?facultyView:showStairs):showDorms
      if(!visible||facultyView&&!north){pin.hidden=true;continue}
      if(home){
        const short=phone?'教':directory&&innerHeight<orbit.d*1.78?'教工':'教师公寓'
        put(pin,home.site[5].replace('教师公寓',short))
      }
      const v=point.copy(xyz).project(world.camera)
      const x=(1+v.x)*innerWidth/2,y=(1-v.y)*innerHeight/2
      pin.hidden=Math.abs(v.z)>1||x<19||x>innerWidth-19||y<48||y>innerHeight-32
      if(stair&&!pin.hidden){
        const w=phone?35:48,top=y-(phone?10:13)
        pin.hidden=used.some(b=>Math.abs(b.left-x)<w+2&&Math.abs(b.top-top)<(phone?22:28))
        if(!pin.hidden)used.push({left:x,top,w})
      }
      if(!pin.hidden){pin.style.left=x+'px';pin.style.top=y+'px'}
    }
    if(!air)return
    if(orbit.picking){
      for(const {label} of streets)label.hidden=true
      // Reveal secondary stops on zoom or inside the selected district.
      const targets=pins.filter(({spot,region,road,schoolGate,routeOnly,station},i)=>{
        if(routeOnly)return !orbit.ring&&!orbit.gates&&(selected?region===selected:orbit.d<620)
        if(!station)return false
        if(orbit.ring)return road
        if(orbit.gates)return schoolGate
        if(road)return false
        if(selected)return region===selected||spot.key==='academicGate'&&selected==='research'
        return orbit.d<920||i<10||['art','valley','a','nanting','park','art2','southTrack'].includes(spot.key)
      })
      return drawMarkers(targets,true)
    }
    for(const {label,a,b,zone} of streets){
      label.hidden=true
      if(orbit.zone!==zone||orbit.pitch>-.95)continue
      const u=point.set(a[0],0,a[1]).project(world.camera)
      const v=streetEnd.set(b[0],0,b[1]).project(world.camera)
      const dx=(v.x-u.x)*innerWidth/2,dy=(u.y-v.y)*innerHeight/2
      const x=(2+u.x+v.x)*innerWidth/4,y=(2-u.y-v.y)*innerHeight/4
      if(Math.hypot(dx,dy)<label.textContent.length*14+24||x<48||x>innerWidth-48||y<110||y>innerHeight-90)continue
      const angle=Math.atan2(dy,dx)
      label.style.left=x+'px';label.style.top=y+'px'
      label.style.transform='translate(-50%,-50%) rotate('+(Math.abs(angle)>Math.PI/2?angle+Math.PI:angle)+'rad)'
      label.hidden=false
    }
    if(orbit.gates||orbit.ring)return drawMarkers(orbit.ring?roadPins:gatePins)
    for(const [i,{pin,xyz,spot,key,gate:entry,region,schoolGate}] of pins.entries()){
      if(orbit.noon||pins[i].routeOnly||pins[i].road||orbit.zone==='worldCrossing'&&key!=='art'){pin.hidden=true;continue}
      if(showTeaching&&key==='valley')continue
      if(orbit.zone==='west'&&(!schoolGate&&!spot.dockRegion||region!=='west')||showWest&&key==='w1'){pin.hidden=true;continue}
      if((orbit.zone==='park'||orbit.zone==='parkWoods')&&key!=='park'){pin.hidden=true;continue}
      if(splitView||orbit.zone==='lakeWing'||orbit.zone==='cricket'||orbit.zone==='courtWall'||orbit.zone==='pitchSteps'||orbit.zone==='zhixing'||orbit.zone==='gymBridge'||hidePins||facultyView||diningView){pin.hidden=true;continue}
      if(selected&&selected!==region&&!(key==='academicGate'&&selected==='research')){pin.hidden=true;continue}
      if(compact&&!spot.field&&!schoolGate&&!spot.dockRegion&&!['art','dorm','canteen','n4','w1','gym','art2','nanting','valley','lib','south','southTrack'].includes(key)){pin.hidden=true;continue}
      if(orbit.zone==='twin'||orbit.zone==='teachingArea'&&key!=='valley'){pin.hidden=true;continue}
      if(orbit.zone==='teachingRoads'&&!['art','lib','valley','auto','admin','south','a','southTrack','southGate','academicGate'].includes(key)){pin.hidden=true;continue}
      if(orbit.zone==='westRoads'&&!['art','gym','nanting','art2','b','c','northwestGate','westEastGate'].includes(key)&&!spot.field){pin.hidden=true;continue}
      if(directory&&!(schoolGate&&region==='east')&&!['dorm','canteen','n4','market'].includes(key)){pin.hidden=true;continue}
      const gate=showGates&&entry
      if(orbit.zone==='poolView'||orbit.zone==='eastLink'&&key!=='dorm'||orbit.zone==='canteenPlan'||entry?.length===2&&!showGates||showGates&&!gate||orbit.zone==='adminGallery'||orbit.zone==='complexGallery'||orbit.zone==='gatePlan'||orbit.zone==='deckPlan'||orbit.zone==='courtView'||orbit.zone==='complexCourt'||orbit.zone==='complexLake'||orbit.zone==='waterCourts'||orbit.zone==='aLayout'||orbit.zone==='garden'&&key!=='lib'){pin.hidden=true;continue}
      const east=orbit.zone==='dorm'&&i<2
      point.copy(xyz)
      if(east){
        const {x,z}=c.dorm.spots[i===0?7:5]
        point.set(x+(i===0?2.4:0),i===0?6.64:5.91,z+(i===0?0:7.4))
      }
      if(gate)point.set(gate[1][0],SPORTS_Y+4.2,gate[1][1])
      const gateName=schoolGate&&!selected&&!orbit.zone?spot.label:null
      put(pin,gateName??(gate?gate[0]:directory&&key==='market'?'超市':east?(i===0?'东八东侧通道':'一饭入口'):key==='auto'?'综合楼':spot.name))
      point.project(world.camera)
      let x=(point.x+1)*innerWidth/2,y=(1-point.y)*innerHeight/2
      if(directory||orbit.zone==='west'){
        pin.hidden=Math.abs(point.z)>1||x<24||x>innerWidth-24||y<48||y>innerHeight-32
        // On small phones the East West Gate label would touch 东十二.
        if(directory&&key==='eastWestGate'&&innerWidth<420)x=Math.max(20,x-9)
        if(orbit.zone==='west'&&phone)x+=key==='westWestGate'?-5:5
        pin.style.left=x+'px';pin.style.top=y+'px'
        continue
      }
      const w=(phone?11:14)*pin.textContent.length+(phone?12:18)
      const distant=i>=10&&!['valley','a','nanting','park'].includes(key)&&orbit.d>540&&!['westRoads','teachingRoads'].includes(orbit.zone)||phone&&i>6&&orbit.d>800
      if(orbit.front||!selected&&distant||Math.abs(point.z)>1||x<0||x>innerWidth||y<50||y>innerHeight-49){pin.hidden=true;continue}
      const side=i===1||i===4?-1:i===0||i===3?1:0
      const offset=key==='nanting'&&selected==='culture'&&!orbit.zone?-w*.24:key==='nanting'&&orbit.zone==='westRoads'?-w*.86:gate?(['southTrack','mini'].includes(key)?1:-1)*(w/2-5):phone&&east&&i===0?w*.46:side*Math.min(w*.46,orbit.d/37)
      // At overview scale the adjacent C courts can push the volleyball
      // label two rows up. Use the space to the left of its pin first.
      const shift=key==='volleyball'&&selected==='culture'&&!orbit.zone?-w*.39:offset
      const left=MathUtils.clamp(x+shift,w/2+8,innerWidth-w/2-8)
      const height=phone?24:30
      let top=y-height-(phone?11:16)
      if(key==='nanting'&&orbit.zone==='westRoads')top-=phone?12:25
      for(let n=0;n<8;n++){
        const clash=used.find(b=>Math.abs(b.left-left)<(b.w+w)/2+5&&Math.abs(top-b.top)<height+5)
        if(!clash)break
        top=clash.top-height-6
      }
      if(top<(gate?8:phone?54:58)){pin.hidden=true;continue}
      used.push({left,top,w})
      pin.hidden=false
      pin.style.left=left+'px';pin.style.top=top+'px'
      pin.style.setProperty('--stem',(y-top-height)+'px')
      pin.style.setProperty('--offset',(x-left)+'px')
    }
    if((selected&&!compact)||['academic','teaching','teachingArea','twin','complex','lecturePlan'].includes(orbit.zone))
      drawDirectoryTags(used,selected)
  }
  return draw
}
function drawGroundFloor(c,{cx,cz,east,south,flights,depth,groundObstacles,turn=0}){
  c.save();c.translate(cx,cz);c.rotate(-turn)
  c.fillStyle='#d4e1d4'
  c.fillRect(-east,-south,2*east,2*south)
  for(const {nx,nz,u,w,extent,depth,shift} of flights){
    c.save()
    c.translate(nx?nx*extent:u,nz?nz*extent:u)
    c.rotate(Math.atan2(-nx,nz))
    c.fillStyle='#c7b298'
    c.beginPath()
    for(const sign of [-1,1])for(let i=0;i<=16;i++){
      const d=depth*(sign<0?i:16-i)/16
      c.lineTo(sign*w/2+nz*shift(d),d)
    }
    c.closePath();c.fill()
    c.fillStyle='#806f5c'
    for(let i=1;i<6;i++)c.fillRect(nz*shift(i*depth/6)-w/2,i*depth/6,w,.47)
    c.restore()
  }
  c.fillStyle='#305957'
  for(const [l,r,t,b] of groundObstacles){
    if(r-l>.5&&b-t>.5)c.fillRect(l-.31,t-.31,r-l+.62,b-t+.62)
  }
  c.restore()
}
function dormLinks(c,s,links){
  c.fillStyle='#f5cf83';c.strokeStyle='#745839';c.lineWidth=1.05/s
  for(const {left,right,north,south} of links){
    c.fillRect(left,north,right-left,south-north)
    c.strokeRect(left,north,right-left,south-north)
  }
}
export function campusRadar(canvas,world){
  const c=canvas.getContext('2d'),a=world.campus,diningShape=diningOutline(26)
  const radarPlaces=[...a.places,...fieldPins]
  return (p,o)=>{
    const under=!o&&a.library.under(p.x,p.z,p.ground)
    const s=o?.d?Math.min(1,160/o.d):(under?3.25:a.rides.kind==='car'?.87:1.56)*Number(canvas.dataset?.zoom||1)
    const cx=o?.x??p.x,cz=o?.z??p.z
    c.resetTransform();c.fillStyle='#82a38c';c.fillRect(0,0,320,320)
    c.translate(160,160);c.scale(s,s);c.translate(-cx,-cz)
    c.drawImage(a.terrain,-120,-120,2048,1536)
    if(Math.abs(cx-1070)<25+160/s&&Math.abs(cz-423)<23+160/s)paintGroveCrowns(c)
    c.lineJoin=c.lineCap='round'
    for(const [x,z,w,d,name] of world.campus.footprints){
      if(name==='A 区'||name==='网球场')continue
      if(name==='圆形体育场'){
        c.fillStyle='#a0b87a';c.strokeStyle='#e6dec8';c.lineWidth=10
        c.beginPath();c.arc(x,z,w/2-5,0,Math.PI*2);c.fill();c.stroke()
        continue
      }
      c.fillStyle='#f1ebd6';c.strokeStyle='#456c6e';c.lineWidth=1.45/s
      if(name==='二饭'){
        c.save();c.translate(x,z)
        c.beginPath()
        for(const [u,v] of diningShape)c.lineTo(u,v)
        c.closePath();c.fill();c.stroke()
        const {top,foot,width,z:axis}=diningStairs
        c.fillStyle='#e3a227';c.fillRect(top,axis-width/2,foot-top,width)
        for(const door of diningDoors){
          const [u,v]=door.point(0,0)
          c.save();c.translate(u,v);c.rotate(-door.angle)
          c.fillStyle='#137e75';c.fillRect(-3,-1.5,6,3)
          c.restore()
        }
        c.restore()
        continue
      }
      c.fillRect(x-w/2,z-d/2,w,d);c.strokeRect(x-w/2,z-d/2,w,d)
    }
    // One continuous outline on the radar, with the same openings
    // as the collision mesh. Do not outline the joints between rows.
    const [[top,east,north,rowStart],[middle,,,rowEnd],[bottom,,,south]]=aRows
    c.beginPath()
    for(const [x,z] of [[top,north],[east,north],[east,south],[bottom,south],
      [bottom,rowEnd],[middle,rowEnd],[middle,rowStart],[top,rowStart]])c.lineTo(x,z)
    c.closePath();c.fill();c.stroke()
    for(const [key,[x,z]] of Object.entries(hillGates)){
      c.save();c.translate(x,z)
      if(key==='west'||key==='east')c.rotate(Math.PI/2)
      c.fillRect(-3,-1.7/s,6,3.4/s)
      c.fillStyle='#c77c27';c.fillRect(-3,-.65/s,6,1.3/s)
      c.restore()
    }
    for(const [x,z,w,d] of [groveBasket,groveVolley]){
      c.fillStyle='#465da3';c.fillRect(x-w/2,z-d/2,w,d)
      const volley=x===groveVolley[0]
      c.fillStyle=volley?'#e6be89':'#97b7d3'
      const width=volley?9:15
      for(const [u,v,length=18,horizontal] of volley?pitches:practice){
        const [a,b]=horizontal?[length,width]:[width,length]
        c.fillRect(x+u-a/2,z+v-b/2,a,b)
      }
    }
    if(Math.abs(cx-465)*s<235&&Math.abs(cz-512)*s<235){
      for(const [x,z,w,d] of [...tennisRows,terraceTennis]){
        c.fillStyle='#346958';c.fillRect(x-w/2,z-d/2,w,d)
        c.fillStyle=x===terraceTennis[0]?'#087fd5':'#6794b3'
        for(let left=x-w/2;left<x+w/2;left+=tennisWidth)c.fillRect(left+3.5,z-12,11,24)
      }
      const [x,z,w,d]=paintedCourt
      c.fillStyle='#c54d56';c.fillRect(x-w/2,z-d/2,w,d)
      c.fillStyle='#339879';c.fillRect(x-7.5,z-14,15,28)
    }
    if(s>.5&&Math.abs(cx-980)<49+160/s&&Math.abs(cz-294)<45+160/s){
      for(const b of splitRows)for(const wing of splitPlans){
        c.fillStyle='#dfc799'
        for(const z of b.galleries)c.fillRect(b.X(wing.left),z-1.4*b.sz,(wing.right-wing.left)*b.sx,2.8*b.sz)
        c.fillStyle='#b67942'
        for(const a of wing.stairs)c.fillRect(b.X(a.flight),b.z-2.8*b.sz,(a.end-a.flight)*b.sx,5.6*b.sz)
      }
      dormLinks(c,s,[...splitLinks,...splitRows.map(b=>b.bridge)])
    }
    const nearRow=b=>cx>=b.l-160/s&&cx<=b.r+160/s&&cz>=b.n-160/s&&cz<=b.s+160/s
    if(s>.5&&northRows.some(nearRow)){
      const {inner,flight,end}=northStair
      for(const b of northRows){
        c.fillStyle='#dfc799'
        for(const z of b.galleries)c.fillRect(b.l,z-1.4*b.sz,b.r-b.l,2.8*b.sz)
        for(const side of [-1,1]){
          const edge=b.X(side*b.roomEdge)
          c.fillStyle='#dfc799'
          c.fillRect(edge,b.n,(side<0?b.l:b.r)-edge,b.s-b.n)
          c.fillRect(b.X(side*inner),b.z-2.8*b.sz,side*(flight-inner)*b.sx,5.6*b.sz)
          c.fillStyle='#b67942'
          c.fillRect(b.X(side*flight),b.z-2.8*b.sz,side*(end-flight)*b.sx,5.6*b.sz)
        }
      }
      dormLinks(c,s,[northLink])
    }
    if(s>.5&&allWestRows.some(nearRow)){
      for(const b of allWestRows){
        const z=b.z-2.8*b.sz,depth=5.6*b.sz
        c.fillStyle='#dfc799'
        for(const v of b.galleries)c.fillRect(b.l,v-1.4*b.sz,b.r-b.l,2.8*b.sz)
        for(const {left,right,north,south} of b.terraces)
          c.fillRect(left,north,right-left,south-north)
        if(b.passage)c.fillRect(b.X((b.passage-.5)*4.7),b.galleries[1],4.7*b.sx,b.s-b.galleries[1])
        c.fillStyle='#9dc699'
        for(const [l,r] of b.wells)c.fillRect(b.X(l),z,(r-l)*b.sx,depth)
        for(const a of b.stairs){
          c.fillStyle='#dfc799'
          c.fillRect(b.X(a.edge),z,(a.flight-a.edge)*b.sx,depth)
          c.fillStyle='#b67942'
          c.fillRect(b.X(a.flight),z,(a.end-a.flight)*b.sx,depth)
        }
      }
      dormLinks(c,s,allWestLinks)
      dormLinks(c,s,canalLinks)
      c.fillStyle='#295750'
      if(!p.ground)for(const {x,z,w,d} of westPiers)c.fillRect(x-w/2,z-d/2,w,d)
      for(const {x,z,w,d} of westFences)c.fillRect(x-w/2-.25,z-d/2-.25,w+.5,d+.5)
    }
    if(o?.zone==='eastLink'||!o&&cx>1020&&cx<1260&&cz>145&&cz<365){
      c.fillStyle='#dfc799'
      for(const b of brickDorms)for(const z of b.galleries)
        c.fillRect(brickDecks[0].right,z-1.25*b.sz,b.X(35.25)-brickDecks[0].right,2.5*b.sz)
      for(const {left,right,north,south} of [...linkDecks,...brickDecks])c.fillRect(left,north,right-left,south-north)
      for(const {galleries,sz} of residences)for(const z of galleries)
        c.fillRect(linkDecks[0].right,z-1.25*sz,linkDecks[1].left-linkDecks[0].right,2.5*sz)
    }
    if(s>.5&&cx>790-160/s&&cx<1250+160/s&&cz<345+160/s){
      c.fillStyle='#295750'
      for(const court of [northCourt,elevenCourt,eastCourt,westCourt,brickCourt])for(const {x,z,length,alongZ} of court.walls){
        const w=alongZ?.7:length,d=alongZ?length:.7
        c.fillRect(x-w/2,z-d/2,w,d)
      }
    }
    const lakeDeck=lakeLevels.find(l=>l.y===p.ground)??lakeLevels.at(-1)
    for(const bridge of [innerLink,{...lakeLink,south:lakeDeck.south}]){
      // Keep the lower plaza visible when travelling beneath the third-floor link.
      if(bridge===innerLink&&(o?.zone==='deckPlan'||!o&&p.ground!==thirdFloor))continue
      const {x,half,north,south}=bridge
      if(Math.abs(cx-x)*s>=163||Math.abs(cz-1033)*s>=190)continue
      c.fillStyle='#f5cf83';c.strokeStyle='#745839';c.lineWidth=1.05/s
      c.fillRect(x-half,north,half*2,south-north)
      c.strokeRect(x-half,north,half*2,south-north)
    }
    if(o?.zone==='valleyBridge'||!o&&onValleyBridge(p.x,p.z,p.ground)){
      c.fillStyle='#f5cf83'
      for(const [l,r,n,s] of valleyBridge.parts)c.fillRect(l,n,r-l,s-n)
      const {edge,bend,head,north,wall,upperX,flightWidth,door}=valleyBridge
      c.strokeStyle='#745839';c.lineWidth=1.05/s
      c.beginPath();c.moveTo(upperX+flightWidth/2,bend);c.lineTo(upperX+flightWidth/2,head)
      c.lineTo(edge,head);c.lineTo(edge,north);c.stroke()
      c.fillStyle='#305358';c.fillRect(wall-.35,door.z-door.width/2,.35+door.depth,door.width)
    }
    const spine=o?.zone==='academicSpine'||o?.zone==='academic'||!o&&onSpine(p.x,p.z,p.ground)
    const labs=o?.zone==='labBridge'||!o&&onLabBridge(p.x,p.z,p.ground)
    const engineering=o?.zone==='engineering'||!o&&onEngineeringBridge(p.x,p.z,p.ground)
    if(spine||labs||o?.zone==='lectureHall'||o?.zone==='lecture'||o?.zone==='lecturePlan'||engineering){
      const upper=engineering&&p.z>=galleryOutline[0][1]&&p.ground>(bridgeY+galleryY)/2&&onEngineeringBridge(p.x,p.z,p.ground)
      const loops=spine?[spineOutline,...spineWells]:labs?[labOutline]:upper?[galleryOutline]:[bridgeOutline,...teachingCourts]
      c.fillStyle='#f5cf83';c.strokeStyle='#745839';c.lineWidth=1.05/s
      c.beginPath()
      for(const loop of loops){
        c.moveTo(...loop[0])
        for(const [x,z] of loop)c.lineTo(x,z)
        c.closePath()
      }
      c.fill('evenodd');c.stroke()
      if(!upper)for(const {x,z,w,foot} of spine?spineStairs:labs?labStairs:bridgeStairs)c.fillRect(x-w/2,z,w,foot-z)
      if(engineering){
        c.fillStyle='#b67942'
        for(const {x,z,w,foot} of galleryStairs)c.fillRect(x-w/2,z,w,foot-z)
      }
      if(spine&&(o?.southStair||!o&&p.z>974)){
        c.fillStyle='#fbe8bc'
        for(const {outline,stair} of spineBalconies){
          c.beginPath()
          for(const [x,z] of outline)c.lineTo(x,z)
          c.closePath();c.fill();c.stroke()
          c.fillRect(stair.x-stair.w/2,stair.z,stair.w,stair.foot-stair.z)
        }
      }
    }
    if(Math.abs(cx-lectureHall.x)*s<180&&Math.abs(cz-573)*s<190)drawLectureHall(c,s,!o&&!p.ground)
    if(under)drawGroundFloor(c,a.library.groundPlan)
    if(a.goal){
      c.beginPath();c.moveTo(p.x,p.z)
      for(const [x,z,y] of a.path){
        // At street level the next turn is the foot of the stairs. The
        // route on the floor above would point back through the columns.
        if(under&&a.goal.key==='lib'&&!a.rides.kind&&y!==0)break
        c.lineTo(x,z)
      }
      // Mark both ways to class until the two streets meet again.
      for(const branch of a.goal.fork??[]){
        c.moveTo(...branch[0])
        for(const [x,z] of branch.slice(1))c.lineTo(x,z)
      }
      for(const [col,v] of [['#fff9df',13],['#de7137',7]]){
        c.lineWidth=v/s;c.strokeStyle=col;c.stroke()
      }
    }
    if(!o&&cx>1190&&cz>555){
      c.font='bold '+(18/s)+'px "PingFang SC",sans-serif'
      c.textAlign='center';c.fillStyle='#174953'
      for(const block of academicBlocks){
        const [x,z,w]=block
        if(Math.hypot(cx-x,cz-z)*s<142)c.fillText(academicLabel(block),x,z+6/s,(w-4))
      }
    }
    const west=!o&&cx<510&&cz<400
    if(west){
      c.font='bold '+(18/s)+'px "PingFang SC",sans-serif'
      c.textAlign='center';c.fillStyle='#174953'
      for(const {x,z,label,block} of westSites){
        if(Math.hypot(cx-x,cz-z)*s<142)c.fillText(label,x,z+6/s,block[2]-4)
      }
    }
    for(const {spot,xyz} of radarPlaces){
      if(under&&spot.key==='lib'||west&&spot.key==='w1'&&spot!==a.goal)continue
      if(Math.hypot(cx-xyz.x,cz-xyz.z)*s>145)continue
      c.fillStyle=spot===a.goal?'#cc5528':'#174953'
      if(o){c.beginPath();c.arc(xyz.x,xyz.z,5/s,0,Math.PI*2);c.fill();continue}
      c.font='bold '+(21/s)+'px "PingFang SC",sans-serif';c.textAlign='center'
      if(spot.field){c.lineWidth=4/s;c.strokeStyle='#fff9df';c.strokeText(spot.name,xyz.x,xyz.z+6/s)}
      c.fillText(spot.name,xyz.x,xyz.z+6/s)
    }
    c.translate(p.x,p.z);c.scale(1/s,1/s);c.rotate(-p.yaw)
    c.beginPath();c.moveTo(0,-22);c.lineTo(15,15);c.lineTo(0,8);c.lineTo(-15,15);c.closePath()
    c.lineWidth=6;c.strokeStyle='white';c.stroke();c.fillStyle='#087ca4';c.fill()
  }
}
