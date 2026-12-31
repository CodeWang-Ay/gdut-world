import {junctions as j,lanes} from './campusPlan.js'
import {ringCourse,ringLaneNode,ringLoop} from './ringRoads.js'
import {ringPoint} from './ringDeck.js'
import {northeastGate} from './eastGatePlan.js'
import {northeastLane} from './northeastAccess.js'
import {adminDriveAxis} from './administrationPlan.js'

// Keep the race line tied to the same junctions as the road meshes. Only the
// flyover carries a third coordinate, to separate its arrows from the underpass.
const road=keys=>keys.split(' ').map(key=>j[key])
const distance=points=>points.slice(1).reduce((d,[x,z],i)=>
  d+Math.hypot(x-points[i][0],z-points[i][1]),0)

// Keep timing gates stable. The preview and arrows follow the intervening
// road vertices, including turns inside covered passages. Hand-placed lane
// offsets have no matching road node and stay on the chosen side of the road.
const rampApproach=ringPoint(773,8)
function drivingLine(points){
  const line=[points[0]]
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    // The ascent begins halfway between two timed flyover checkpoints.
    if(a===rampApproach)line.push(ringPoint(798,8))
    const lane=lanes.find(l=>l.points.includes(a)&&l.points.includes(b))
    if(lane){
      const start=lane.points.indexOf(a),end=lane.points.indexOf(b)
      const step=Math.sign(end-start)
      for(let k=start+step;k!==end;k+=step)line.push(lane.points[k])
    }
    line.push(b)
  }
  return line
}

// Both circuits take the outbound lane between the columns under 行政楼.
const outbound=[[adminDriveAxis-2.25,j.lane5[1]],[adminDriveAxis-2.25,j.adminExit[1]]]
const campusRoute=[
  // 挑战路 → 图书馆 → 综合楼 → 行政楼 → 湖岸连弯
  ...road('art2 libWest valley cross lib lane3 collegeStair collegeBendIn collegeSouth collegeExit'),
  ...outbound,...road('drive lakeEnd shoreTurn lake grove bridge field southTrack woods afield turn tree'),
  // Follow the south edge of the courts, then sweep clockwise around the stadium.
  ...road('bSouth c southC w9 w8 cricketTurn cricketCross cricketNE cricketSE cricketFork oval13 oval17 oval21 oval25 '+
    'oval29 oval33 oval36 oval39'),
  // Eastbound lanes are south of the median on 中环西路.
  ...road('cricketExit outerRise outerCurve outerJoin').map(([x,z])=>[x,z+6]),
  // Enter 西区 at 三饭, weave through the residences and head out past the canal.
  ...road('w2 third1 thirdSE thirdBase west5 fifthWest w1 courtSW west13 canalSouth canalNorth canalTurn '+
    'west16 west15 courtNW courtNE west3 westTop'),
  ...ringLoop.slice(ringLoop.indexOf('kanglingGate'),ringLoop.indexOf('westEnd')+1).map(key=>ringLaneNode(j,key)),
  // 东区西门 → 一饭 → 东八 → 东侧回头弯 → 广工天桥下
  ...road('westSlope westJunction n1 n5 n4 n8 eightWest n7 canteen bend dorm walk eastTip loopJunction '+
    'n12 eastLink45 east45 southCorner n10 under art art2')
]
// The two junctions at the lakeside turn are only seven metres apart.
const campusGates=campusRoute.filter(point=>point!==j.drive)
const nanting=road('art art2 mid libWest libTurn canopy rise shoulder fork tree bSouth bc c southC groveWest '+
  'w9 gateShoulder gateRun village villageLane villageEast villageEnd villageTurn3 villageTurn7 villageTurn10 '+
  'villageTurn13 villageWall villageEase villageSlope villageApproach ringNanting')

// Eastbound traffic crosses the wide span on the south side of the slot.
// Switch to the northbound lane of 广工一路 and line up to the right of
// the island when entering 东北门.
const eight=[
  // Round the acute right turn inside the junction, clear of the far lane.
  j.northwestGate,[466,374],[475,367],
  ...[493,553,623,693].map(x=>ringPoint(x,8)),rampApproach,
  ...[823,883,943,1000,1053,1113,1173,1223,1263,1303,1343].map(x=>ringPoint(x,8)),
  ...['ringEast','guanggongTurn','guanggongSlope','ringNE'].map(key=>ringLaneNode(j,key,-1)),
  northeastGate.world(-northeastLane,-9),northeastGate.world(-northeastLane,6),
  ...road('bend canteen n7 eightWest n8 east45 southCorner n10 under art northBendWest nTrack ring gymNorth north west northwestGate')
]

// Launch halfway down 环教南路. The final straight passes two columns
// beneath 行政楼, so stay in the outbound lane until the south exit.
const snakeStart=[(j.drive[0]+j.qEnd[0])/2,j.drive[1]]
const snake=[
  snakeStart,...road('qEnd qCourt qEng2 eng4 eng10 eng9 eng3 qEng3 qEng4 eng2 eng8 road4 road3 qCross '+
    'cross rail libEast lane3 collegeStair collegeBendIn collegeSouth collegeExit'),
  ...outbound,j.drive,snakeStart
]

// Both choices use exactly the same checkpoints, even when the rider changes
// their mind. Each preview reuses the shared arrays so navigation can find
// the current gate by identity rather than by comparing projected positions.
const morning=road('dorm walk east45 southCorner n10 under art pinkGrove')
const paths=[j.n8,j.eastLink45].map(corner=>[
  j.dorm,j.walk,corner,j.east45,j.n9,j.southCorner,j.southReturn,...morning.slice(4)
])

// Only the five landmarks are gates. Cache the four shortest driving legs as
// junction names so the shared rules need neither a route search on every
// worker startup nor the scene modules for the gate booth and hall columns.
const stops=['south','libWest','w8','canteen','dorm']
const labels=['南门内侧','图书馆西门','体育馆西南路口','一饭','东八东侧通道']
const preview=[
  j.south,j.gate,
  ...road('admin lakeEnd drive').map(([,z])=>[j.south[0]+4,z]),
  ...road('adminExit outlet underHall lane5').map(([,z])=>[adminDriveAxis+2.25,z]),
  ...road('adminBend collegeBend collegeExit collegeBendOut auto collegeSouth collegeNorth collegeBendIn '+
    'collegeApproach collegeStair hallEntry lane4 lane3 lane2 libEast lib rail cross valley libWest '+
    'libTurn mini canopy rise shoulder lawn fork tree bSouth bc c southC groveWest w9 groveMid w8 '+
    'w7 westEase westKnee westArc westTurn west north gymNorth ring nTrack northBendWest art under n10 '+
    'southReturn southCorner n9 east45 n8 gardenWest eightWest n7 canteen bend dorm')
]

export const limitMs=30*60*1000
export const tracks=[
  {id:'ring',name:'经典外环',points:ringCourse(j),radius:10,start:'南门',finish:'南门',difficulty:2,
    description:'从南门顺时针环校一周，沿江冲线。',targets:[360,270],title:'外环车神'},
  {id:'campus',name:'东西区拉力赛',points:campusGates,preview:drivingLine(campusRoute),radius:7,start:'挑战路',finish:'挑战路',difficulty:5,
    landmarks:[[j.lib,'图书馆'],[j.oval29,'板球场'],[j.canalSouth,'西区'],[j.canteen,'一饭'],[j.dorm,'东八']],
    description:'过图书馆，穿行政楼，沿湖绕板球场。穿行西区宿舍，进东区经一饭和东八，钻桥底冲线。',targets:[660,510],title:'广工拉力王'},
  {id:'nanting',name:'南亭夜奔',points:nanting,radius:7,start:'世界的十字路口',finish:'外环西路口',difficulty:3,
    description:'沿挑战路驶过图书馆和球场，出南亭门左转，沿南亭村大街冲线。',targets:[160,120],title:'南亭夜行侠'},
  {id:'eight',name:'高架八字环',points:eight,radius:8,start:'西北门',finish:'西北门',difficulty:4,
    description:'先上中环西路高架，转入广工一路，从东北门经一饭穿桥底返回。',targets:[210,150],title:'高架飞车手'},
  {id:'snake',name:'工学馆蛇形赛',points:snake,radius:7,start:'环教南路',finish:'环教南路',difficulty:5,
    description:'从求是路入弯，蛇形穿梭工学馆，再沿知行大道和创新大道返回。',targets:[240,180],title:'弯道学霸'},
  {id:'morning',name:'生死早八',points:morning,paths,radius:6,start:'东八东侧通道',finish:'教六粉花林',difficulty:1,
    description:'从东八骑车出发，两条支路任选，穿过桥底赶在上课前抵达教六。',targets:[60,45],title:'早八全勤王',limitMs:90000},
  {id:'free',name:'地标自由赛',points:stops.map(key=>j[key]),stops,labels,preview,radius:12,
    start:labels[0],finish:labels.at(-1),difficulty:4,
    description:'从南门出发，依次经过图书馆、体育馆和一饭，到东八冲线，路线自选。',targets:[270,195],title:'广工活地图'}
].map(track=>{
  const {points,paths,preview}=track
  // Use the shortest road distance between shared gates, including the fork
  // outside East 8. Extra preview vertices never become mandatory gates.
  const routes=paths??(preview&&[preview])
  const legDistances=routes&&points.slice(1).map((end,i)=>Math.min(...routes.map(path=>{
    const start=path.indexOf(points[i])
    return distance(path.slice(start,path.indexOf(end,start+1)+1))
  })))
  // Extra guidance vertices do not change race distances or server checks.
  return {limitMs,...track,preview:routes?preview:drivingLine(points),
    distance:routes?Math.min(...routes.map(distance)):distance(points),legDistances}
})

export function getTrack(id){
  return tracks.find(track=>track.id===id)
}

// Redirect bookmarks and the last selection only. Scores and rooms keep their original IDs.
export function selectedTrack(id){
  return getTrack(id==='tech'?'campus':id)
}
