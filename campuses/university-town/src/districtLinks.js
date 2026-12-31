import {lectureDoor} from './lectureHall.js'
import {lakeAccess} from './thirdGallery.js'
import {bridgeY} from './engineeringBridge.js'
import {techStart} from './techPlan.js'
import {valleyBridgeStart} from './valleyBridge.js'
import {scienceBalconyStart,spineStart} from './academicSpine.js'
import {labStart} from './labBridge.js'

export const lectureStart={area:'campus',x:1258,z:666,ground:bridgeY,yaw:0,pitch:-.05,label:'大教室 · 教学区连廊'}

// The atlas button and its click handler read the same destination. A zone
// keeps the player on the map, while a spot returns them to the walk.
const links={
  eastMap:{label:'东八近景',zone:'dorm'},
  dorm:{label:'三楼天桥',zone:'eastLink'},
  market:{label:'三楼天桥',zone:'eastLink'},
  eastLink:{label:'东区楼栋导览',zone:'eastMap'},
  faculty:{label:'东区楼栋导览',zone:'eastMap'},
  splitDorms:{label:'东区楼栋导览',zone:'eastMap'},
  erfan:{label:'西侧鸟瞰',zone:'erfanRoof'},
  erfanRoof:{label:'北侧外梯',zone:'erfanNorth'},
  erfanNorth:{label:'查看三个入口',zone:'erfan'},

  adminGallery:{label:'临湖花廊',zone:'lakeWing'},
  lakeWing:{label:'三楼阳台',zone:'adminGallery'},
  complex:{label:'双楼连廊俯视',zone:'gatePlan'},
  gatePlan:{label:'二楼镂空俯视',zone:'deckPlan'},
  deckPlan:{label:'双楼水天井',zone:'waterCourts'},
  waterCourts:{label:'棕榈庭院',zone:'courtView'},
  courtView:{label:'庭院柱廊',zone:'complexCourt'},
  complexCourt:{label:'临湖柱廊',zone:'complexLake'},
  complexLake:{label:'综合楼近景',zone:'complex'},
  library:{label:'花园俯视',zone:'garden'},
  garden:{label:'图书馆近景',zone:'library'},

  valley:{label:'教六北侧天桥',zone:'valleyBridge'},
  teaching:{label:'工学馆与实验楼',zone:'academic'},
  academic:{label:'工学馆天桥',zone:'engineering'},
  engineering:{label:'教学区路网',zone:'teachingRoads'},
  teachingRoads:{label:'教学区全景',zone:'teaching'},

  sports:{label:'场门俯视',zone:'sportsMap'},
  sportsMap:{label:'A 区九块球场',zone:'aLayout'},
  aLayout:{label:'体育区近景',zone:'sports'},
  gym:{label:'网球场俯视',zone:'tennis'},
  gymCourts:{label:'网球场俯视',zone:'tennis'},
  tennis:{label:'泳池看体育馆',zone:'poolView'},
  poolView:{label:'北田径场全景',zone:'gymWide'},
  gymWide:{label:'公园天桥',zone:'gymBridge'},
  gymBridge:{label:'南侧连廊',zone:'gallery'},
  gallery:{label:'篮球场围墙',zone:'courtWall'},
  courtWall:{label:'环教路网',zone:'westRoads'},
  cricket:{label:'环教路网',zone:'westRoads'},
  west:{label:'环教路网',zone:'westRoads'},
  westRoads:{label:'体育馆近景',zone:'gym'},

  // Keep nearby markers out of close-up views of the bridges and corridors.
  lectureHall:{label:'走到门前',spot:lectureDoor,hidePins:true},
  lecture:{label:'反向鸟瞰',zone:'lecturePlan',hidePins:true},
  lecturePlan:{label:'走上连廊',spot:lectureStart,hidePins:true},
  tech:{label:'前往棕榈树下',spot:techStart,hidePins:true},
  valleyBridge:{label:'前往桥下楼梯',spot:valleyBridgeStart,hidePins:true},
  academicSpine:{label:'走上中央天桥',spot:spineStart,hidePins:true},
  labBridge:{label:'走上天桥',spot:labStart,hidePins:true}
}

export function districtLink(orbit,player){
  if(!orbit)return
  if(orbit.cornerView||orbit.nextBalcony||orbit.westView)return {label:orbit.action}
  if(orbit.techRoad)return {label:'前往楼后道路',hidePins:true}
  if(orbit.southStair)return {label:'前往三楼阳台',spot:scienceBalconyStart,hidePins:true}
  if(orbit.zone==='lakeBridges'){
    const spot=lakeAccess(player)
    return {label:spot.label,spot,hidePins:true}
  }
  return links[orbit.zone]
}
