import {twinWalks,twinRoads} from './twinPlan.js'
import {academicBlocks,academicDoorX,academicGaps,academicRows,academicStop,firstHall,hallLobbyDepth,hallWest,hallEast,spineAxis as spineX} from './academicPlan.js'
import {academicGate,southGate} from './campusGates.js'
import {ringPoint} from './ringDeck.js'
import {driveAxis} from './techPlan.js'
import {adminDriveAxis} from './administrationPlan.js'
import {gateRoadWidth} from './southPlazaGrid.js'
// North-up, anchored to the existing library, engineering halls and south
// stairs. The two north-south streets pass under the first occupied floor.
const [teachingX,mingde]=twinRoads,m=1458,b=1620
const [platform,northGap,walkGap,southGap]=academicGaps
export const crossStreetZ=academicGaps.slice(1).map(g=>g.mid)
export const courtLaneX=hallWest+9,ringLaneZ=1108
const q=courtLaneX

// A separate ground road follows the inside of the viaduct. Measure the
// offset normal to the bend so the two pavements fit beside the north wing.
export const techRoad='科技楼北侧通道'
const besideRing=x=>ringPoint(x,18.95).slice(0,2)
const techBends={
  east:[1158,400],techWest:[1178,396.65],techApproach:besideRing(1210),
  techCourt:besideRing(1231),techRear:besideRing(1243),techRise:besideRing(1250),
  techCurve:besideRing(1262),techTurn:besideRing(1273),techNorth:besideRing(1284),
  techCorner:besideRing(1293),techRamp:besideRing(1303),
  techVerge:[1336,347.8],techCrest:[1348,343.6],techTop:[1356,342.6],
  techReturn:[1364,343.9],techGrove:[1373,348.1],techSlope:[1396,363.8],
  techElbow:[1408,369.2],techShoulder:[1415,374.1],techEast:[1420.5,381.5],
  techBank:[1430,401.5],techBend:[1445,424],techApproachEast:[1453,434],
  techMouth:[1457,442]
}
// Turn off the north lane and straighten before the covered driveway.
export const techPass='科技楼穿楼通道'
const entranceBend={
  techPortal:[1242.6,394.9],techInside:[1245.5,398.45],
  techArc:[1247.4,402.95],techStraight:[driveAxis,408.5]
}
// Turn after the north stair, then pass the ground-floor rooms on a
// straight section. The east door still joins the drive at z=997.
export const collegeDrive={
  collegeStair:[driveAxis,954],collegeApproach:[1249,960],collegeBendIn:[1254.75,973],
  collegeNorth:[1255.75,979],collegeSouth:[1255.75,990],
  auto:[1254.37,997],collegeBendOut:[1249,1009],collegeExit:[driveAxis,1015]
}
// The driveway shifts to the ninth grid line under 行政楼. Ease out of
// 综合楼 and return to the original axis before the wide 南门 approach.
const approach=(z,f)=>[driveAxis+(adminDriveAxis-driveAxis)*f,z]
export const teachingNodes={
  ...entranceBend,
  ...techBends,
  art:[1000,451],art2:[1000,532],mid:[1000,603],libWest:[1000,647],
  // The lakeside road runs under both buildings and out through 南门.
  road1:[driveAxis,451],road7:[driveAxis,568],cross:[driveAxis,647],rail:[driveAxis,727],
  lib:[driveAxis,751],libEast:[driveAxis,778],lane2:[driveAxis,819],lane3:[driveAxis,walkGap.mid],
  lane4:[driveAxis,academicRows[3][0][1]],hallEntry:[driveAxis,940],...collegeDrive,
  collegeBend:approach(1021,.16),adminBend:approach(1032,.84),
  lane5:[adminDriveAxis,1038],underHall:[adminDriveAxis,1073],outlet:[adminDriveAxis,1091],
  adminExit:[adminDriveAxis,1096],drive:approach(ringLaneZ,.3),admin:[driveAxis,1144],
  gate:[driveAxis,1153],south:[driveAxis,1165],southExit:[driveAxis,1183],
  southGate:southGate.center,southApron:southGate.world(0,-southGate.depth),
  academicGate:academicGate.center,academicApron:academicGate.world(0,-academicGate.depth),
  // The two runs of 求是路 meet via the short stretch of 知行大道.
  qNorth:[teachingX,451],qApproach:[teachingX,632],qTeaching:[teachingX,647],
  qCross:[q,647],qHall:[q,740],qEng4:[q,northGap.mid],qEng3:[q,walkGap.mid],qEng2:[q,southGap.mid],qFirst:[q,997],
  qSouth:[q,1019],qCourt:[q,1048],qEnd:[q,ringLaneZ],
  road2:[m,451],road3:[mingde,647],eng2:[m,northGap.mid],eng3:[m,walkGap.mid],eng4:[m,southGap.mid],eng6:[m,1094],
  boya:[b,594],road4:[b,647],eng8:[b,northGap.mid],eng9:[b,walkGap.mid],eng10:[b,southGap.mid],eng11:[b,1029],
  northArc:[mingde,453],northElbow:[1489,460],eastCross:[1670,647],eastEdge:[1699,647],
  eastBend:[1740,724],eastShoulder:[1754,747],eastTop:[1760,776],
  eastSide:[1760,884],eastToe:[1753,916],eastTurn:[1736,942],
  southEast:[1699,973],ringBend:[1540,1069],ringTurn:[1500,1083],
  ringSouth:[1413,1104],ringCourt:[1370,ringLaneZ]
}
// Each intersection has one shared node, even where the roadway disappears
// under a building. Keep the internal cross streets separate from the ring.
export const teachingLanes=[
  [6.2,['fireNorth',...Object.keys(techBends),'road2'].join(' '),techRoad],
  [5.8,['techCourt',...Object.keys(entranceBend),'road1'].join(' '),techPass],
  [7.6,'art pinkGrove road1 qNorth road2 northArc northElbow boya','环教北路'],
  [13,'art art2 mid libWest','挑战路'],
  [8.4,'libWest valley cross qCross qTeaching road3 road4 eastCross eastEdge academicGate academicApron','知行大道'],
  [9,['road1 road7 cross rail lib libEast lane2 lane3 lane4 hallEntry',...Object.keys(collegeDrive),
    'collegeBend adminBend lane5 underHall outlet adminExit drive lakeEnd'].join(' '),'创新大道'],
  // Two lanes flank the security island on the wider entrance apron.
  [gateRoadWidth,'lakeEnd admin gate south southExit southGate southApron','创新大道'],
  [7.6,'qNorth qApproach qTeaching','求是路'],
  [7.6,'qCross qHall qEng4 qEng3 qEng2 qFirst qSouth qCourt qEnd','求是路'],
  // 明德路 ends at 知行大道. All three cross streets meet both avenues.
  [7.6,'northArc road3','明德路'],
  [7.6,'boya road4 eng8 eng9 eng10 eng11','博雅路'],
  [7.2,'qEng4 eng2 eng8','研学二路'],
  [7.2,'qEng3 eng3 eng9','工二工三间通道'],
  [7.2,'qEng2 eng4 eng10','研学一路'],
  [7.6,'boya eastCross eastBend eastShoulder eastTop eastSide eastToe eastTurn southEast eng11 ringBend ringTurn eng6 ringSouth ringCourt qEnd','环教东路'],
  [7.6,'qEnd drive','环教南路']
]
// The stairs meet the public roads on foot only. Keep the paths out of
// teachingLanes so neither the asphalt nor the vehicle graph spans the quad.
// Leave a three-metre landing between each bridge edge and the end doors.
export const spineHalfWidth=spineX-hallEast-3
const hallDoor=academicDoorX(firstHall)
export const academicApproaches=[
  [[spineX,701],teachingNodes.road3],
  [[spineX,1033],teachingNodes.eng6]
]
export const teachingWalks=[
  ...twinWalks.map(x=>[[x,521.5],[x,578.5]]),
  ...academicApproaches,
  [[m,platform.mid],[b,platform.mid]],[[1514,platform.mid],[1514,platform.south]],
  // The short approaches also reserve sight lines to the entrance signs.
  ...academicBlocks.filter(([x])=>x>m).map(block=>{
    const {x,z}=academicStop(block),side=Math.sign(z-block[1])
    return [[x,z-side*7.5],[x,z+side*2]]
  }),
  [[hallDoor,northGap.north],[hallDoor,northGap.south]],[[1544,northGap.north],[1544,northGap.mid]],
  [[driveAxis,walkGap.mid],teachingNodes.qEng3],[[hallDoor,walkGap.north],[hallDoor,walkGap.south]],
  [[hallDoor,southGap.north],[hallDoor,southGap.south]],[[1520,southGap.north],[1520,southGap.south]],
  [[1292,southGap.mid],teachingNodes.qEng2],
  // Cross the south landing in front of the two flights.
  [[q,1026],[spineX-27,1026],[spineX-12,1036],[spineX+12,1036],[spineX+27,1029],[b,1029]],[[1400,1026],[1400,1105]]
]

// Both the collision footprints and the rendered ground floors are split
// at these jambs. Upper storeys and the separate skywalk stay intact.
export const passageHalf=6
export function passages([x,z,w,,kind]){
  if(kind!=='teaching'&&kind!=='class')return []
  // 明德路 stops at 知行大道, north of the engineering buildings.
  return (kind==='teaching'?twinRoads:[q]).filter(u=>Math.abs(x-u)+passageHalf<w/2)
}
export function groundWings(block){
  const [x,z,w,d,...info]=block,axes=passages(block)
  if(block===firstHall)return [[x+hallLobbyDepth/2,z,w-hallLobbyDepth,d,...info]]
  if(!axes.length)return [block]
  const wings=[]
  let left=x-w/2
  for(const u of axes){
    const right=u-passageHalf
    wings.push([(left+right)/2,z,right-left,d,...info])
    left=u+passageHalf
  }
  const right=x+w/2
  wings.push([(left+right)/2,z,right-left,d,...info])
  return wings
}
