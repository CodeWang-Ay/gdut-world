import {plazaAxis} from './southPlazaGrid.js'
import {Vector3} from 'three'
import {junctions} from './campusPlan.js'
import {campusGates} from './campusGates.js'
import {northeastGate} from './eastGatePlan.js'
import {northeastLane} from './northeastAccess.js'
import {eastEightSite,marketSite} from './eastDirectory.js'
import {marketEntrance} from './eastMarket.js'
import {terraceY} from './complexSixth.js'
import {valleyStop} from './valleyEntrance.js'
import {crossingHeight} from './eastGrade.js'
import {SPORTS_Y} from './sportsPlan.js'
import {nantingGate} from './westRoads.js'
import {parkName,parkStop} from './parkPlan.js'
import {crossingName,crossingStart} from './crossingPlan.js'
import {groveStart} from './pinkGrovePlan.js'
import {ringCourse,ringStops,ringLaneNode} from './ringRoads.js'
import {westDocks} from './westLake.js'
import {libraryDock} from './libraryDock.js'

const station=(label,x,z,yaw=0,pitch=.058,ground=0)=>({label,x,z,yaw,pitch,ground})

export function buildCampusPlaces([dining,automation],[courtB,courtC,courtA]){
  const spots=[],places=[]
  // Preserve numbered shortcuts. A jump faces its destination, while the
  // map pin sits over it. Both interfaces must reference the same spot.
  function add(key,name,view,x,z,height){
    const spot={ground:0,...view,area:'campus',key,name}
    spots.push(spot)
    places.push({spot,xyz:new Vector3(x,height,z)})
  }
  add('dorm','东八',station('东八东侧通道',1155,207,Math.PI/2,.068),1106,eastEightSite[1],24)
  add('canteen','一饭',station('第一饭堂',1106,158),1104,130,13)
  add('n4','二饭',dining,858,290,14)
  add('b','B 区篮球场',courtB,727,677,5)
  add('c','C 区篮球场',courtC,627,660,5)
  add('auto','自动化学院',automation,1207,997,terraceY)
  add('lib','图书馆',station('图书馆正门',1157.8,726.2,Math.PI/2,.25),1115,728,34)
  add('w1','西区生活区',station('西区生活区',...junctions.w1,1.57),...junctions.w1,5)
  add('south','南门广场',station('南门广场',plazaAxis,1164,0,.151,.044),plazaAxis,1117,6)
  add('gym','体育馆',station('体育馆',629,549,Math.PI/2,.18),562,504,20)
  add('admin','行政楼',station('行政楼东门',1253,1070,Math.PI/2,.19,4.6),1207,1070,35.31)
  add('bridge','湖上栈桥',station('湖上栈桥 · 划船',1132,1074.42,-.13,-.32,.79),1132,1075,1.5)
  add('art2','文化活动中心',station('文化活动中心',990,546,1.306,.069,.04),880,531,22)
  add('stand','北田径场',station('北田径场 · 西看台',780,532,Math.PI/2,.053,.057),704,532,15)
  add('valley','工大创谷',station('工大创谷 · 创新广场',...valleyStop,0,.123),1127,589,24)
  add('under','东区通道',station('东区高架下',1000,409,0,-.055,crossingHeight(1000,409)),1000,386,9)
  add('rail','创新大道',station('创新大道',1248,727,Math.PI,.045),1248,727,2)
  add('a','A 区篮球场',courtA,courtA.x,742,7)
  add('mini','小足球场',station('小足球场',939,743,-1.18,.015,SPORTS_Y),954,739,7)
  add('southTrack','南田径场',station('南田径场',899,888,-1.23,.013,SPORTS_Y),931,881,7)
  add('market','东区超市',marketEntrance,marketSite[0],marketSite[1],11)
  const [x,z]=junctions.gateEntry
  const nanting=station('南1门（南亭门）',x,z,Math.atan2(x-nantingGate.x,z-nantingGate.z),.015)
  add('nanting',nanting.label,{...nanting,gateRegion:'culture'},nantingGate.x,nantingGate.z,4)
  add('park',parkName,station(parkName,...parkStop,0,-.04),...parkStop,3)

  // Jump a few steps back to face the sign, but guide to the opening itself.
  for(const gate of campusGates){
    const ne=gate===northeastGate
    const view=ne?station(gate.label,...gate.world(-northeastLane,-gate.depth),gate.yaw+Math.PI,-.055):
      station(gate.label,...gate.world(0,13),gate.yaw,.117)
    add(gate.key,gate.name,{...view,gateRegion:gate.region},...gate.center,5.85)
  }
  // Map label priority puts the grove first, unlike the shortcut list.
  const landmark={...crossingStart,key:'art',name:crossingName}
  spots.push(landmark,groveStart)
  places.push({spot:groveStart,xyz:new Vector3(1062,9,433)})
  places.push({spot:landmark,xyz:new Vector3(junctions.art[0],.12,junctions.art[1])})
  for(const [key,next,name] of ringStops){
    const [x,z]=ringLaneNode(junctions,key),[u,v]=junctions[next],[a,b]=junctions[key]
    const view=station(name,x,z,Math.atan2(a-u,b-v))
    add(key,name,{...view,ringRoad:true},x,z,.1)
  }
  for(const [dock,dockRoad,dockRegion] of [
    [westDocks[0],'annexEnd','west'],[westDocks[1],'fourthEnd','west'],[libraryDock,'rail','leisure']
  ]){
    const {id,name,landX,landZ,yaw,ground,path}=dock
    const view=station(name+' · 划船',landX,landZ,yaw,-.32,ground)
    add(id,name,{...view,dockRoad,dockRegion,trail:path},landX,landZ,ground+1.5)
  }
  const spotByKey=new Map(spots.map(spot=>[spot.key,spot]))
  const departure={...station('东八出发',1158,207,Math.PI,-.023),area:'campus'}
  const course=ringCourse(junctions)
  const lapStart={...spotByKey.get('ringSouthGate'),x:course[0][0],z:course[0][1],lap:true,name:'环校一圈'}
  return {spots,places,spotByKey,departure,course,lapStart}
}
