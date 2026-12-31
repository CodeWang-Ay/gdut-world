import {makeTour,rail} from './cameraRail.js'
import {libraryToCampus} from './campusLibrary.js'

const [libraryX,libraryZ]=libraryToCampus(0,0)
const rad=Math.PI/180

// A single camera rail. Bearings are clockwise from north. Turn the gimbal
// independently of the aircraft so it can lead a bend and settle on the facade.
// Seconds, XYZ, bearing, downward tilt. No zoom or banking.
const path=[
  [0,605,116,600, 62,39],
  [2,652,107,553, 56,35],
  [5,778,122,412, 47,30],
  [7.5,874,114,284, 65,32],
  [10,976,76,217, 96,28],
  [12.5,1052,68,242, 127,23],
  [15,1084,101,370, 151,27],
  [17,1102,116,491, 161,34],
  [19,1159,124,600, 150,34],
  [21,1249,113,694, 148,30],
  [23,1340,100,787, 167,25],
  [25,1403,98,889, 194,28],
  [27,1413,112,962, 220,33],
  [29,1373,128,994, 246,36],
  [31,1322,121,939, 273,33],
  [33,1284,99,849, 291,28],
  [35,1260,73,770, 285,23],
  [36.6,1240,55,735, 275,18],
  [38,libraryX+108,45,libraryZ, 270,17]
]
const track=rail(path.map(([t,x,y,z,bearing,tilt])=>[
  t,x,y,z,x+100*Math.sin(bearing*rad),y-100*Math.tan(tilt*rad),z-100*Math.cos(bearing*rad),48
]),{stop:true})

const camera={length:track.length,at(t,aspect){
  const p=track.at(t,aspect)
  p.roll=0
  // Ease back along the lens axis on phones to fit both library wings.
  const u=Math.min(1,Math.max(0,(t-31)/7))
  const back=57*Math.min(1,Math.max(0,(.78-aspect)/.32))*u*u*(3-2*u)
  p.x+=back*Math.cos(p.pitch)*Math.sin(p.yaw)
  p.z+=back*Math.cos(p.pitch)*Math.cos(p.yaw)
  p.y-=back*Math.sin(p.pitch)
  return p
}}

// Chapters are seek points only. They never restart the curve or the clock.
const scenes=[
  [0,'北田径场','courts'],[4,'北区 · 天桥与林荫道','courts'],[8,'东区 · 东八','dorm'],
  [13,'工大创谷','valley'],[18,'教学区 · 工学馆','avenue'],
  [24,'大学城南门','south'],[28,'综合楼与湖畔','avenue'],[32,'图书馆 · 正门广场','library']
]
export const scenic={...makeTour([{camera,scenes}]),defaultRate:1,exportNames:false}
