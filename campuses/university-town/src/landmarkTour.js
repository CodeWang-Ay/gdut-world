import {makeTour,rail} from './cameraRail.js'
import {libraryToCampus} from './campusLibrary.js'

const [libraryX,libraryZ]=libraryToCampus(0,0)
const rad=Math.PI/180

// Mark the sight lines as well as the drone path. In between subjects the
// gimbal leads the next landmark, even when flying across or away from it.
function pan(t,x,y,z,bearing,down){
  return [t,x,y,z,x+100*Math.sin(bearing*rad),y-100*Math.tan(down*rad),z-100*Math.cos(bearing*rad)]
}
const path=[
  // North stadium, looking at the seats across the track.
  [0,862,89,587, 712,5,530],
  [3,818,62,553, 707,6,527],
  pan(5,830,66,459,-59,29),
  // East dining hall 2, then along the lane between hall 1 and dorm 8.
  [8,898,29,351, 878,6,318],
  [9.5,890,17,339, 880,6,318],
  pan(12,918,45,287,12,27),
  pan(14,968,49,215,45,23),
  [16,1016,33,169, 1106,6,152],
  [18,1039,17.5,174, 1062,8,184],
  [20,1040,27,162, 1066,9,192],
  pan(22,1013,50,184,168,25),
  // Follow the avenue south across both pedestrian bridges.
  [25,1000,49,281, 1000,8,386],
  [27,1000,31,341, 1000,7,395],
  pan(29,1000,37,401,167,32),
  pan(31,1011,62,497,134,31),
  // Follow the galleries down to the inscribed stone at the south entrance.
  pan(33,1057,63,603,100,33),
  [34.5,1087,34,648, 1127,7,636],
  [36,1106,16,650, 1127,2,636],
  pan(37,1118,26,654,63,26),
  pan(39,1201,74,666,95,31),
  pan(40,1263,85,679,111,35),
  pan(42,1382,76,685,144,30),
  // Frame the academic spine between the two rows of teaching blocks.
  [44.5,1474.5,49,753, 1474.5,10,876],
  pan(46,1483,62,819,191,25),
  pan(49,1481,85,971,236,33),
  pan(52,1432,70,1109,282,30),
  // See the inscription from the south before lifting up to the flag.
  [55,1368,28,1166, 1350,3,1137],
  [57,1353,13.5,1156, 1350,3,1137],
  pan(58,1346,18,1160,-2,25),
  [60,1305,35,1179, 1298,11,1098],
  pan(61.5,1258,45,1173,14,18),
  // Administration building, fountain and the east-facing library entrance.
  [63,1209,52,1151, 1213,17,1071],
  pan(65,1149,37,1101,-6,28),
  [66.5,1127,25,1074, 1130,6,1040],
  pan(68,1155,49,1035,6,24),
  pan(71,1246,78,917,-35,24),
  [73,1265,63,807, libraryX,13,libraryZ],
  [75,1227,37,735, libraryX+29,13,libraryZ],
  [76,1214,30,libraryZ, libraryX+29,13,libraryZ]
]
const track=rail(path.map(m=>[...m,46]),{stop:true})
function ease(v){
  const u=Math.max(0,Math.min(1,v))
  return u*u*u*(10+u*(6*u-15))
}
const camera={length:track.length,at(t,aspect){
  const p=track.at(t,aspect)
  p.roll=0
  // Widen the two bookend views on phones by retreating along the optical
  // axis. Keep the same fixed lens and preserve all the close approaches.
  const portrait=Math.max(0,Math.min(1,(.78-aspect)/.32))
  const back=portrait*(44*ease((6.8-t)/4.6)+56*ease((t-70)/6))
  p.x+=back*Math.cos(p.pitch)*Math.sin(p.yaw)
  p.z+=back*Math.cos(p.pitch)*Math.cos(p.yaw)
  p.y-=back*Math.sin(p.pitch)
  return p
}}

const scenes=[
  [0,'北田径场 · GDUT 看台','courts'],[6,'东区第二饭堂','dorm'],
  [14,'东一饭堂与东八宿舍','dorm'],[23,'广工天桥','crossing'],
  [28,'世界的十字路口','worldCrossing'],[31,'工大创谷','valley'],
  [38,'教学区 · 工学馆与实验楼','avenue'],[53,'南门校名石','south'],
  [58,'南门广场','south'],[62,'行政楼 · 湖心喷泉','south'],
  [70,'图书馆 · 正门广场','library']
]
export const landmark={...makeTour([{camera,scenes}]),defaultRate:1,exportNames:false}
