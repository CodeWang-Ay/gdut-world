import {junctions as road} from './campusPlan.js'
import {parkOutline,parkWest,parkSouth,parkEast,parkName} from './parkPlan.js'
import {southFence} from './westRoads.js'

// All boundaries use campus metres (x east, z south). Follow the shared
// streets between neighbourhoods.
const westRing=[road.outerWest,road.cricketExit,road.outerRise,road.outerBend,
  road.outerCurve,road.outerEast,road.outerJoin]
const dormFront=[parkEast.at(-1),[855,386]]
const eastRing=[[1000,386],[1093,385],[1176,376],[1264,362],[1305,343],[1346,308]]
const hill=[road.tree,road.fork,road.lawn,road.shoulder,road.rise,road.canopy,road.mini,road.libTurn,road.libWest]
const libraryEdge=[1292,647],eastEdge=[1705,647]
const southernCourt=[libraryEdge,[1292,1030],[1380,1030],[1380,1108],[1398,1154]]
const reverse=points=>points.slice().reverse()

export const regions=[
  {id:'east',label:'东区',title:'东区生活区',
    outline:[parkEast[1],parkEast[0],[1068,28],[1338,300],...reverse(eastRing),...reverse(dormFront)],
    places:[['eastMap','楼栋导览'],['faculty','教师公寓'],['erfan','二饭'],['dorm','东八'],['eastLink','三楼天桥'],['splitDorms','东九至东十一'],['canteenPlan','一饭与超市'],['crossing','东区通道']]},
  {id:'west',label:'西区',title:'西区生活区',
    outline:[[12,198],[42,122],[89,71],[229,114],[323,105],[420,72],...reverse(parkWest.slice(1)),...reverse(westRing),road.westGate,road.westSide,[21,352]],
    places:[['west','宿舍与饭堂']]},
  {id:'culture',label:'文体区',
    outline:[...westRing,...parkSouth.slice(1,-1),...dormFront,eastRing[0],...reverse(hill),...southFence,[161,567]],
    places:[['gym','体育馆'],['gymCourts','下沉球场'],['poolView','游泳池'],['grove','南亭门球场'],['cricket','板球场'],['gymWide','北田径场'],['culture','文化活动中心'],['westRoads','西北门与南1门']]},
  {id:'teaching',label:'教学区',
    outline:[...eastRing,[1361,320],[1409,326],eastEdge,road.libWest],
    places:[['teachingArea','教学楼'],['tech','科技楼'],['twin','教一与教二'],['lectureHall','1号大教室'],['lecture','大教室连廊'],['valley','工大创谷'],['worldCrossing','世界的十字路口'],['teachingRoads','路网俯视']]},
  {id:'research',label:'实验科研区',
    outline:[...southernCourt,[1522,1104],[1810,914],[1811,758],eastEdge],
    places:[['academic','工学馆与实验楼'],['academicSpine','中央天桥'],['engineering','工学馆天桥'],['labBridge','实验楼天桥']]},
  {id:'leisure',label:'休闲行政区',
    outline:[...hill,...southernCourt,[1375,1163],[1209,1210],[1005,1227],[894,1223],
      [771,1200],[790,1086],[824,873],[822,822],[818,804],[810,786],[796,772],southFence[0]],
    places:[['library','图书馆'],['sports','运动场'],['complex','综合楼'],['lakeBridges','双楼天桥'],['adminGallery','行政楼'],['south','南门广场'],['southAccess','南门']]},
  {id:'park',label:'南二路公园',title:parkName,outline:parkOutline,
    places:[['park','环湖步道'],['parkWoods','南侧林地']]}
]
export const regionById=id=>regions.find(region=>region.id===id)
export function regionForPlace(id){
  return regions.find(region=>region.places.some(([place])=>place===id))
}
