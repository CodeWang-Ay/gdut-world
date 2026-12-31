import {northGate,northeastGate,northeastWidth} from './eastGatePlan.js'
import {academicGate,southGate} from './campusGates.js'
import {parkLanes} from './parkPlan.js'
import {nantingJunction,outerRoute} from './westRoads.js'
import {ringWidth,medianHalf,laneWidth} from './ringSection.js'

// Trace the red loop in 外环路.png, anchored at the existing gate axes.
// Junctions on the avenues are distinct from the ends of the gate aprons.
export const ringNodes={
  // 广美路 follows the canal and rounds the corner north of 西十六.
  canalHead:[9,211],canalArc:[11,185],canalFork:[21,152],canalRise:[34,118],
  canalNW:[55,85],kangling:[73,62],kanglingTurn:[87,51],kanglingWest:[105,52],
  kanglingArc:[159,72],kanglingLow:[200,82],kanglingBend:[234,85],
  kanglingMid:[270,82],kanglingHill:[327,69],kanglingGate:[370,61],
  kanglingEast:[425,54],kanglingEnd:[465,52],kanglingFork:[485,57],kanglingToe:[499,67],
  // North of the hospital the inner ring turns into 广工一路.
  innerFork:[843,-7],innerBend:[886,-14],innerWest:[975,-10],
  ringNorth:northGate.world(0,-33.5),innerTurn:[1071,-1],innerArc:[1092,10],
  guanggongNorth:[1110,26],guanggongBend:[1153,73],
  ringNE:northeastGate.world(0,-26),guanggongSlope:[1278,207],guanggongTurn:[1323,264],
  ringEast:[1358,301],eastCurve:[1382,307],ringEastTip:[1406,311],eastShoulderRoad:[1424,321],
  eastAvenue:[1444,341],eastAvenueNorth:[1542,448],eastAvenueSouth:[1663,574],
  ringAcademic:academicGate.world(0,-40),ringBank:[1802,712],ringBendEast:[1848,765],
  ringSE:[1865,792],ringSETurn:[1873,818],ringSEArc:[1873,854],ringSELow:[1865,881],
  ringEstuary:[1847,907],ringShore:[1816,931],ringRiver:[1727,991],
  // The southern carriageway stays between the river and the fence.
  outerSE:[1588,1086],outerBank:[1526,1126],outerRiver:[1440,1168],
  outerGateBend:[1356,1202],ringSouthGate:southGate.world(0,-30),
  outerBay:[1153,1251],outerSouth:[1054,1262],outerLow:[979,1263],
  outerArc:[902,1255],outerPool:[803,1236],ringNanting:nantingJunction,outerGrove:[693,1206],
  outerVillage:[539,1153],outerBankWest:[361,1099],outerSWBend:[244,1059],
  outerSW:[213,1044],outerSWTurn:[191,1024],outerSWArc:[180,1002],
  riverside:[176,973],villageSouth:[176,902],villageBank:[185,836],villageFork:[197,774]
}

const [parkWidth,parkRoute]=parkLanes[0]
const [parkSide,parkCrown]=parkRoute.split('parkBend')
const streets=[
  [ringWidth,'w0 canalHead canalArc canalFork canalRise canalNW kangling','大学城广美路'],
  [ringWidth,'kangling kanglingTurn kanglingWest kanglingArc kanglingLow kanglingBend kanglingMid kanglingHill kanglingGate kanglingEast kanglingEnd kanglingFork kanglingToe parkBend','康陵路'],
  [ringWidth,'parkBend'+parkCrown,'国医东路'],
  [ringWidth,'westEnd innerFork innerBend innerWest ringNorth innerTurn innerArc','大学城内环西路'],
  [ringWidth,'innerArc guanggongNorth guanggongBend ringNE guanggongSlope guanggongTurn ringEast eastCurve ringEastTip eastShoulderRoad eastAvenue eastAvenueNorth eastAvenueSouth ringAcademic ringBank ringBendEast ringSE ringSETurn','大学城广工一路'],
  [ringWidth,'ringSETurn ringSEArc ringSELow ringEstuary ringShore ringRiver outerSE outerBank outerRiver outerGateBend ringSouthGate outerBay outerSouth outerLow outerArc outerPool ringNanting outerGrove outerVillage outerBankWest outerSWBend outerSW','大学城外环西路'],
  [ringWidth,'outerSW outerSWTurn outerSWArc riverside villageSouth villageBank villageFork villageWest','大学城广美路'],
  [ringWidth,'villageWest w10 outerWest westGate westSide canalRoad w0','大学城广美路']
]
export const perimeterRoutes=new Set(streets.map(([,route])=>route))
export const ringLoop=['w0',...streets.flatMap(([,line])=>line.split(' ').slice(1))]
export const ringSpine=[...(parkSide+'parkBend').split(' ').reverse(),'outerJoin']
export const ringWest=outerRoute.split(' ')
export const ringLanes=[
  ...streets,
  [parkWidth,parkSide+'parkBend','国医东路'],
  [13,'w2 outerJoin','国医东路'],
  [22,outerRoute,'大学城中环西路'],
  [6.4,'westTop kanglingGate','康陵路'],
  [6,'northApron ringNorth','大学城内环西路'],
  [northeastWidth,'northeastApron ringNE','大学城广工一路'],
  [8.4,'academicApron ringAcademic','知行大道'],
  [13,'southApron ringSouthGate','创新大道']
]
export const ringRoutes=new Set(ringLanes.map(([,route])=>route))

// Each marker is also a real starting point and a navigation destination.
export const ringStops=[
  ['ringSouthGate','outerBay','外环西路'],['villageBank','villageFork','广美路'],
  ['kanglingMid','kanglingHill','康陵路'],['parkWest','parkBend','国医东路'],
  ['innerWest','ringNorth','内环西路'],['westFence','westJunction','广工二路'],['eastAvenueNorth','eastAvenueSouth','广工一路'],
  ['outerJoin','ringEast','中环西路'],['villageApproach','ringNanting','南亭村大街']
]

// Intersect the two offset lane axes at each bend, including where the
// median itself is interrupted for a junction.
export const travelOffset=medianHalf+1.5*laneWidth
export function ringLaneNode(nodes,key,side=1){
  const i=ringLoop.indexOf(key)
  if(i<0)return nodes[key]
  const [x,z]=nodes[key],[a,b]=nodes[ringLoop.at(i?i-1:-2)],[u,v]=nodes[ringLoop[i+1]]
  const before=Math.atan2(z-b,x-a),after=Math.atan2(v-z,u-x)
  const angle=(before+after)/2,d=side*travelOffset/Math.cos((after-before)/2)
  return [x-Math.sin(angle)*d,z+Math.cos(angle)*d]
}

// Follow the right-hand lane clockwise. The first and last point coincide,
// so a shortest-path search would immediately report arrival.
export function ringCourse(nodes){
  const start=ringLoop.indexOf('ringSouthGate')
  const keys=[...ringLoop.slice(start,-1),...ringLoop.slice(0,start)]
  // The Nanting mouth splits a straight road for navigation only. Preserve
  // the existing 86 race checkpoints and previously recorded laps.
  const points=keys.filter(key=>key!=='ringNanting').map(key=>ringLaneNode(nodes,key))
  // Start beyond the crosswalk, clear of cars turning out of 南门.
  const [x,z]=points[0],[u,v]=points[1],t=19/Math.hypot(u-x,v-z)
  const launch=[x+(u-x)*t,z+(v-z)*t]
  return [launch,...points.slice(1),points[0],launch]
}
