import {plazaAxis} from './southPlazaGrid.js'
import {campusDormZ} from './campusDorm.js'
import {libraryToCampus} from './campusLibrary.js'
import {makeTour,rail} from './cameraRail.js'
import {spineX,spineStart} from './academicSpine.js'
import {academicGaps,academicRows} from './academicPlan.js'
import {valleyStone} from './valleyEntrance.js'
import {teachingNodes} from './teachingRoads.js'
import {crossingName} from './crossingPlan.js'

// Scrubber seconds. The open arcs leave on a tangent rather than
// doubling back towards the approach. Bearings run from south to east.
const dining={name:'二饭',start:160,end:174,centre:[858,7,290],bearing:105,
  keys:[[67,39,58],[67,29,61],[65,26,61],[64,34,59],[64,44,56],
    [63,40,57],[65,32,59],[65,29,61],[67,31,61]]}
const [libraryX,libraryZ]=libraryToCampus(0,0)
export const promoOrbits=[
  {name:'图书馆',start:26,end:50,centre:[libraryX,16,libraryZ]},
  dining
]
function diningArc({centre,bearing,start,end,keys}){
  const [x,,z]=centre
  return keys.map(([radius,y,fov],i)=>{
    const u=i/(keys.length-1),angle=(bearing+270*u)*Math.PI/180
    return [start+(end-start)*u,x+radius*Math.sin(angle),y,z+radius*Math.cos(angle),...centre,fov]
  })
}
const [crossX,crossZ]=teachingNodes.art
const locks=[
  [54,55.5,57.5,59,valleyStone.x,valleyStone.y,valleyStone.z],
  [dining.start-2,dining.start,dining.end,dining.end+1,...dining.centre],
  [179,180.5,182.2,183.2,crossX,0,crossZ]
]

const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*t*(10+t*(6*t-15))}
const mix=(a,b,t)=>a+(b-a)*t

// Ease the bank in over the dive and level the horizon on the way out.
// Also keep the portrait framing dolly out of the narrow clearances.
const passes=[[10,13,58,61],[61,64,72,76],[131,135,156,159],[174,176,184,187],[187,191,203,207],[217,222,239,246]]
function fpvAmount(time){
  for(const [a,b,c,d] of passes){
    if(time>a&&time<d)return ease((time-a)/(b-a))*ease((d-time)/(d-c))
  }
  return 0
}

const [,labThree,labTwo,labOne,science]=academicRows.map(([,block])=>block[1])
const [court,northRoad,walk,southRoad]=academicGaps.map(gap=>gap.mid)
// Menu labels can distinguish return visits without changing the on-screen title.
const itinerary=[
  [0,'云端广工 · 全景','campus'],
  [9,'大学城南门','south','SOUTH GATE',{label:'大学城南门 · 飞入',hold:4}],
  [14,'620','complex','',{label:'综合楼 · 620 门前'}],
  [22,'图书馆 · 穿柱环绕','library','UNIVERSITY LIBRARY'],
  [53,'工大创谷','valley','INNOVATION VALLEY',{label:'工大创谷 · 题名石'}],
  [61,'工大创谷 · 中庭穿廊','valley','COURTYARD GALLERIES'],
  [72,'文化活动中心','culture','CULTURAL CENTRE'],
  [75,'北田径场','courts','NORTH ATHLETICS FIELD'],
  [79,'篮球场与游泳池','courts','COURTS  /  AQUATICS'],
  [85,'体育馆与网球场','courts','GYMNASIUM  /  TENNIS'],
  [90,'板球场','courts','CRICKET GROUND'],
  [96,'西区 · 宿舍与四饭','west','WEST RESIDENCES'],
  [108,'西区 · 三饭与东门','west','WEST CAMPUS  /  EAST GATE'],
  [114,'南二路公园','park','SOUTH SECOND ROAD PARK'],
  [122,'教师公寓与校医院','eastMap','FACULTY HOUSING  /  CLINIC'],
  [129,'东区超市与一饭','market','EAST CAMPUS  /  CANTEEN I'],
  [132,'东区 · 东一至东八','dorm','EAST RESIDENCES  01 – 08'],
  [146,'东八 · 五楼 532','dorm','EAST 08  /  ROOM 532'],
  [158,'二饭 · 环绕','eastMap','EAST CAMPUS  /  CANTEEN II'],
  [176.5,'广工天桥','crossing','CAMPUS OVERPASS'],
  [179.5,crossingName,'worldCrossing','CROSSROADS OF THE WORLD',{hold:4.5}],
  [187.5,'科研院所','avenue','RESEARCH INSTITUTES'],
  [192,'实验楼群 · 中央天桥','avenue','LABORATORY SKYWALK'],
  [203,'工学馆与理学院','avenue','ENGINEERING  /  SCIENCE'],
  [211,'行政楼与综合楼','south','LAKESIDE  /  ADMINISTRATION'],
  [215,'南田径场','courts','SOUTH ATHLETICS FIELD'],
  [218.5,'A 区篮球场','courts','BASKETBALL COURTS  /  A'],
  [222.4,'湖上回望','library','OVER THE LAKE'],
  [226,'620','complex','',{label:'综合楼 · 进入 620'}],
  [242,'大学城南门','south','SOUTH GATE',{label:'大学城南门 · 回望'}],
  [252,'广工 · 尾声','campus']
]
const approach=10,returnTime=itinerary.at(-1)[0]

// Both the lens and its target follow the library's own column grid.
function libraryMark(time,u,y,v,tu,ty,tv,fov){
  const [x,z]=libraryToCampus(u,v),[tx,tz]=libraryToCampus(tu,tv)
  return [time,x,y,z,tx,ty,tz,fov]
}

// Place the camera on the scaled corridor. Keep the sight vector in metres
// so the turn towards the 532 door plate stays smooth at close range.
const corridor=(time,x,y,v,tx,ty,tv,fov)=>{
  const z=campusDormZ(v)
  return [time,x,y,z,tx,ty,z+(tv-v),fov]
}
// One continuous rail. Enter each circuit on a tangent, carry the
// sideways motion out of it and aim down the next street as we leave.
const route=rail([
  [0,1277,23,1430, plazaAxis,13,1090,52],
  [7,1282,22,1365, plazaAxis,13,1081,52],
  [9,1285,23,1248, 1291,3,1070,51.7],
  [10,1286,24,1216, 1291,14,1060,53],
  // Bank under the second grid towards the north corridor of 6F.
  [11.6,1288,20.5,1112, 1285,16,990,62],
  [13,1285.4,22.3,1018, 1255,23,981,72],
  // Pass north of the pier and line up with the aisle before bay 10.
  [13.7,1272,24.2,991.9, 1231,25,984,77],
  [14.1,1256,25,989.1, 1219,25,989.5,79],
  [14.6,1239,25,989.25, 1208,24.9,989.7,80],
  [15.5,1211,24.92,989.75, 1184,24.9,989.75,80],
  [16.35,1195.65,24.9,989.8, 1183.65,25,989,78],
  [16.95,1188.90,24.87,990.23, 1185.10,25.3,987.53,73],
  [17.75,1185.53,24.95,992.2, 1184.98,25.74,988.35,67],
  [18.35,1183.90,25,991.91, 1183.67,25.69,988.35,67],
  [19.15,1182.05,25,990.66, 1176.65,25.4,986.45,73],
  [19.7,1176.85,25.1,990.08, 1159.65,25.6,982.8,77],
  [20.3,1160,26,982.85, 1142,27,961,75],
  [21,1149,29,959, 1145,27,902,69],
  [22,1146,32,894, 1147,13,767,61],
  [23,1155,28,824, 1141,9,732,65],
  [24,1172,18,754, 1146,7,710,72],
  [25,1169,11,703, 1151,7,691,77],
  // Sweep along the east entrance, then pass through the north and
  // south corners on either side of the 270° orbit.
  libraryMark(26,35,8.2,35, 36,8,18.8,79),
  libraryMark(26.55,36.2,7.6,27.4, 38,8.1,14.8,79),
  libraryMark(27.3,37.9,7.9,20.7, 44,9,8.8,78),
  libraryMark(28.1,43,9.4,14.3, 50,11,-1.2,76),
  libraryMark(29.6,57,14,-1.2, 35,13,-36.2,70),
  libraryMark(32,62,24,-33.2, 10,16,-10.2,63),
  libraryMark(35,40,37,-61.2, 0,16,0,60),
  libraryMark(38,0,44,-75.2, 0,16,0,59),
  libraryMark(41,-42,35,-61.2, 0,16,0,60),
  libraryMark(44,-62,19,-33.2, -11,15,-5.2,66),
  libraryMark(46.4,-57,11,-1.2, -39,10,18.8,73),
  libraryMark(47.9,-43,8.6,14.3, -34,8,24.8,77),
  libraryMark(48.7,-37.9,7.9,20.7, -34,8,33.8,80),
  libraryMark(49.45,-36.2,7.6,27.4, -36,9,42.8,80),
  libraryMark(50,-35,8.4,35, -38,10,52.8,78),
  [51.5,1179,17,763, 1200,15,728,73],
  [53,1159,25,701, 1127,6,634,62],
  // Approach the inscription below the palms, with the college entrance
  // above it. Pull back over the plaza to reveal both classroom rows.
  [54,1135,16,668, 1127,3,634,57],
  [55,1132,5.1,650, 1127,1.6,635,53],
  [56,1129,3.3,645, 1127,1.2,635.6,50],
  [57,1126,3.05,644, 1127,1.2,635.6,49],
  [58,1122,4.9,647, 1127,3,631,52],
  [59,1119,16,657, 1127,6,622,55],
  [60,1132,54,674, 1127,9,588,57],
  [61,1177,100,681, 1137,11,552,57],
  [62.4,1252,122,648, 1231,13,524,60],
  // The four central galleries have a deck at 8 m and a roof at 12 m.
  // Follow the open strip above the east-west walk, south of the trees.
  [63.6,1283,85,602, 1226,13,540,66],
  [65,1253,21,570, 1221,10,567,77],
  [65.45,1240,11.8,568, 1207,9.6,567,80],
  [65.8,1228.5,10.28,567, 1186,10.1,566,81],
  [66.25,1212.5,10.2,567.8, 1173,10.1,565,80],
  [67,1186,10.25,567.5, 1144,10.3,560,79],
  [68.15,1144.5,10.28,562, 1109,10.3,565,81],
  [69.1,1109.5,10.3,565, 1062,10.5,566,80],
  [70.6,1053.6,15.8,570, 1027,10,565,80],
  [71.3,1027.5,10.32,561.5, 990,11.4,559,81],
  [71.7,1012,12.7,557.8, 950,19,560,78],
  [73,958,32,571, 860,19,519,65],
  [75,855,38,588, 705,8,528,53],
  [78,766,91,689, 680,9,560,56],
  [81,718,127,778, 680,6,629,55],
  [84,635,102,724, 598,9,560,52],
  [87,566,75,662, 501,11,515,52],
  [90,496,108,792, 424,8,648,58],
  [93,342,96,750, 294,8,594,55],
  [96,264,69,602, 224,10,401,53],
  [99,199,146,444, 156,13,247,56],
  [102,128,181,366, 138,13,206,56],
  [105,196,177,353, 252,13,203,57],
  [109,341,164,382, 351,13,213,55],
  [112,430,143,355, 430,13,204,54],
  [115,501,95,292, 610,9,124,54],
  [118,573,56,169, 669,7,53,53],
  [121,620,70,65, 755,11,45,54],
  [124,729,130,-29, 862,12,100,56],
  [127,862,155,-65, 904,12,96,56],
  [130,975,117,-38, 1030,12,109,56],
  // Skim the tree-lined gap from west to east. Pull up beyond the
  // bridge and bank back towards the open east terrace of East 8.
  [132,1008,98,62, 1117,14,189,57],
  [134,1024,59,178, 1103,10,230,66],
  [135,1035,29,205.45, 1090,11,214,76],
  // Level out before the west bridge and hold below both third-floor decks.
  [135.5,1047,12.9,210.2, 1099,6,211,79],
  [135.75,1055,6.85,211, 1100,5.5,211,80],
  [135.95,1061.32,5.26,211.22, 1105,5.4,211,81],
  [136.3,1072.5,5.42,211.25, 1114,5.4,211,81],
  [137.2,1100,5.5,211.1, 1140,5.5,211,82],
  [138.45,1138,5.34,210.95, 1176,9,209,81],
  [139,1155,6.36,209.8, 1186,15,213,80],
  [139.65,1175,20,210.1, 1205,19,232,75],
  [141,1219,82,247, 1181,16,319,67],
  [143,1242,121,276, 1120,14,292,62],
  [145,1225,87,234, 1133,12,190,65],
  [146.7,1187,36,194, 1145,14.8,181,73],
  // The fifth floor is at 13.23 m. Fly below the hanging signs
  // on the even side, glance at the real door plate and keep moving.
  corridor(147.6,1161,18,10.15, 1143,14.6,9.45,79),
  corridor(148,1150,15.42,10.2, 1130,14.8,9.5,80),
  corridor(148.16,1145.65,15.21,10.21, 1126,14.8,9.5,80),
  corridor(148.35,1141.5,14.86,10.2, 1116,14.8,9.5,79),
  corridor(149.5,1121,14.83,9.5, 1104,14.9,9.5,76),
  corridor(150.55,1110,15.03,9.8, 1105.18,15.64,8.2,72),
  corridor(151.35,1106.95,15.38,10.21, 1105.54,15.91,8.2,68),
  corridor(151.85,1105.96,15.32,10.23, 1105.6,15.89,8.18,67),
  corridor(152.55,1103.7,14.64,9.81, 1101,14.96,6.45,72),
  corridor(153.5,1094,14.8,9.5, 1075,15,7.85,76),
  corridor(154.7,1073,14.7,9.38, 1058,14.9,9.3,79),
  corridor(154.94,1067.9,14.74,9.32, 1052,15.7,9.25,79),
  corridor(155.2,1062,15.39,9.32, 1045,16.5,9.25,79),
  corridor(155.8,1048,19,9.15, 1010,24,9.15,77),
  [157,1020,43,191, 925,23,221,67],
  [158.4,962,59,248, 859,8,286,60],
  ...diningArc(dining),
  [175.7,920,32,358, 975,10,292,62],
  [177,954,19,378, 1034,11,387,62],
  [178.5,984,14,387, 1060,10,407,64],
  // Peel off the flyover and follow 挑战路 to the blue cycle lanes.
  // Hold the junction through the turn east along 环教北路.
  [179.5,998,19,392, 1024,4,448,66],
  [180.5,997,32,409, crossX,0,crossZ,65],
  [181.5,987,38,430, crossX,0,crossZ,64],
  [182.5,978,31,447, crossX,0,crossZ,66],
  [183.5,993,24,454, 1024,9,455,68],
  [184.5,1041,37,462, 1144,12,482,65],
  [186,1135,79,495, 1378,17,614,59],
  [188,1264,124,547, 1610,18,794,59],
  [190,1396,149,599, 1610,18,794,62],
  [191,1450,132,625, 1570,14,826,64],
  // Line up with the north stairs at 实四. Skim the continuous deck
  // beneath all four roof lattices before climbing out past 理学院.
  [193,spineX,24.6,649, spineX,6.8,spineStart.z,74],
  [194,spineX,10.5,688, spineX,7.45,741,80],
  [194.65,spineX,9.85,court, spineX,7.2,labThree+6,81],
  [195.35,spineX,8.8,labThree, spineX,7.6,northRoad+8,82],
  [196,spineX,9.45,northRoad-8, spineX,8.4,labTwo-3,80],
  [197,spineX,11.1,labTwo, spineX,8.4,walk+4,79],
  [197.8,spineX,9.7,walk, spineX,7.4,labOne+3,82],
  [198.65,spineX,8.7,labOne, spineX,7.6,southRoad,82],
  [199.5,spineX,9.9,southRoad, spineX,10,science,80],
  [200.45,spineX,14,science, spineX,19.3,1042,78],
  [201,spineX,21.6,1020, spineX-9.25,24,1070,75],
  [201.36,spineX,31.3,1036, spineX-32.25,26,1087,72.7],
  [202,spineX-4,58,1065, 1387,32,1084,69],
  // Finish the turn with a slow lateral reveal of the whole quad.
  [204.5,1420,161,1135, 1465,14,909,64],
  [207,1406,193,1148, 1469,15,951,61],
  [209.5,1388,184,1148, 1446,15,944,60],
  [213,1303,137,1132, 1176,13,1027,56],
  // Ease over the A courts before banking back across the lake.
  [216,1160,103,1044, 959,13,883,54],
  [218,1084,121,947, 907,8,815,55],
  [219.5,1036,113,885, 888,7,746,53],
  [221,1010,96,840, 886,7,742,51],
  [222,1007,92,839, 908,8,751,52],
  [223.35,1037,94,892, 1086,12,764,56],
  [224.48,1082,76,940, 1184,19,906,60],
  [225.5,1123,42,978, 1171,23,990,67],
  [226.5,1154,27,990.55, 1176,25,990,75],
  [227.2,1176.25,25.15,989.79, 1190.65,25.2,990,79],
  [227.8,1180.80,24.84,990.74, 1186.00,25.31,988.7,75],
  [228.6,1183.90,24.86,992.25, 1185.20,25.65,988.35,68],
  [229.3,1185.08,24.92,992.05, 1185.20,25.44,988.35,65],
  // Cross the entrance, glance at the northwest desk, then line up
  // with the second office doorway and the open lake-facing sash.
  [230.5,1185.16,24.92,988.36, 1184.55,24.75,983.85,73],
  [231.25,1184.80,25.39,986.93, 1182.36,24.46,984.51,78],
  [232.23,1184.07,26.08,987.43, 1180.64,24.04,986.31,79],
  [232.92,1184.08,25.96,987.25, 1180.64,24.08,985.69,78],
  [233.86,1186.02,24.75,985.68, 1185.18,24.55,982.57,76],
  [234.55,1186.23,24.66,983.83, 1186.52,24.62,977,76],
  [235.17,1186.21,24.92,981.46, 1185.41,25.24,971,75],
  [235.6,1186.19,25.23,978.8, 1181.60,25.8,961,74],
  // Curve west of both halls and sweep across the main entrance.
  [236.6,1174,30,958, 1131,29,935,68],
  [238,1136,42,958, 1106,30,1014,61],
  [239.7,1118,49,1029, 1161,24,1117,59],
  [241.5,1149,42,1125, 1240,12,1180,56],
  [243.3,1210,26,1208, 1264,9,1151,54],
  [244.7,plazaAxis-34,18,1213, plazaAxis-8,9,1112,51],
  [246.4,plazaAxis-7,16,1196, plazaAxis-1,11,1094,49],
  // Keep the red school stone, stairs and flag on the central axis.
  [248,plazaAxis-2,16,1190, plazaAxis,11,1090,49],
  [250,plazaAxis,17,1189, plazaAxis,11,1090,49],
  [251,plazaAxis,18,1191, plazaAxis,11,1090,49],
  [252,plazaAxis,23,1197, plazaAxis,11,1090,49],
  [255,plazaAxis,66,1224, plazaAxis,11,1090,48],
  [259,plazaAxis,132,1251, plazaAxis,11,1090,48],
  [262,plazaAxis,169,1271, plazaAxis,11,1090,48]
],{locks,bank:fpvAmount})

// Swing the same camera out to show the whole model. Interpolate in log
// distance so that the last metres of the dive do not rush through the gate.
function panorama(p,aspect,wide,end){
  const stacked=aspect<1.2
  const span=Math.max((stacked?2250:3570)/aspect,stacked?2220:1740)
  const fov=mix(p.fov,stacked?48:34,wide)
  const far=(span/2)/Math.tan(fov*Math.PI/360)
  const near=end?Math.hypot(p.x-plazaAxis,p.y-11,p.z-1090):165
  const r=near*Math.pow(far/near,wide)
  const targetYaw=end?.18:-.29+.16*p.filmTime/approach
  const yaw=p.yaw+wide*Math.atan2(Math.sin(targetYaw-p.yaw),Math.cos(targetYaw-p.yaw))
  const pitch=mix(p.pitch,end?-1.3:-1.18,wide)
  const fx=p.x-near*Math.cos(p.pitch)*Math.sin(p.yaw)
  const fy=p.y+near*Math.sin(p.pitch)
  const fz=p.z-near*Math.cos(p.pitch)*Math.cos(p.yaw)
  return {...p,
    x:mix(fx,905,wide)+r*Math.cos(pitch)*Math.sin(yaw),
    y:mix(fy,8,wide)-r*Math.sin(pitch),
    z:mix(fz,594,wide)+r*Math.cos(pitch)*Math.cos(yaw),
    yaw,pitch,roll:p.roll*(1-wide),fov,
    model:{spread:stacked?0:.185*wide,drop:stacked?.114*wide:0,opacity:ease((wide-.31)/.48)}
  }
}

const edit=makeTour([{camera:route,scenes:itinerary}])
for(const [i,chapter] of edit.chapters.entries())chapter.label=itinerary[i][4]?.label??chapter.title
export const promo={...edit,defaultRate:2,flightView(seconds,aspect=16/9){
  let p=edit.flightView(seconds,aspect)
  // On portrait phones, move back along the sight line to keep both
  // wings of a courtyard in frame without a fisheye lens.
  if(aspect<1){
    const retreat=p.y*.68*ease((1-aspect)/.52)*(1-fpvAmount(p.filmTime))
    p.x+=retreat*Math.cos(p.pitch)*Math.sin(p.yaw)
    p.z+=retreat*Math.cos(p.pitch)*Math.cos(p.yaw)
    p.y-=retreat*Math.sin(p.pitch)
  }
  const time=p.filmTime,i=edit.chapterAt(time),[start,title,,english,options]=itinerary[i]
  // Keep the detailed facade and the furnished 532 bay loaded during
  // the approach, including when the user seeks straight into the hall.
  p.orbitName=p.zone==='dorm'?'东八':promoOrbits.find(o=>time>=o.start-5&&time<=o.end+5)?.name
  const end=time>=returnTime,t=time-start
  if(end||time<approach){
    p=panorama(p,aspect,end?ease(t/6.4):ease((approach-time)/6.4),end)
  }
  const hold=options?.hold??7
  const opacity=end?ease((t-5)/1.4):i===0?ease(t/.85)*ease((4.8-t)/1.2):
    ease((t-.14)/.56)*ease((Math.min(start+hold,itinerary[i+1][0])-time-.16)/.58)
  p.caption={key:i,title,english,end,opacity,stacked:aspect<1.2}
  return p
}}
