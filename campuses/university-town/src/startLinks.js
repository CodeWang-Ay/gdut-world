import {classStart} from './valleyPlan.js'
import {sixthStart} from './sixthRooms.js'
import {balconyStart,frontBalconyStart,cornerStart,sixth} from './complexSixth.js'
import {labStartAt} from './labPlan.js'
import {diningViews} from './secondDiningPlan.js'
import {thirdCourtStart} from './thirdCourt.js'
import {trackKiosk} from './trackShelter.js'
import {eastCourts} from './eastDirectory.js'
import {eastNodes} from './eastRoads.js'
import {westGates} from './westDormPlan.js'
import {crossingHeight} from './eastGrade.js'
import {selectedTrack} from './raceTracks.js'

// Use the road level on the approach, including both north dorm slopes.
const garden=eastCourts[1],drive=eastCourts[3]
export const dormGateStarts=new Map([
  ...westGates.map(({viewId,label,x,z,side})=>
    [viewId,label,x+side*10,z,side*Math.PI/2,.04]),
  ['east910-gate','东九东十 · 国防生公寓东门',1044,drive,Math.PI/2,.105],
  ['east910-west','东九东十 · 国防生公寓西门',916,drive,-Math.PI/2,.06],
  ['east4-gate','东四西门',1047,drive,-Math.PI/2,.1],
  ['east3-gate','东三西门',1153.5,garden,-Math.PI/2,.14],
  ['east1-west','东一东二 · 西门',1154,eastCourts[2],-Math.PI/2,.075],
  ['east1-east','东一东二 · 东门',1262,eastCourts[2],Math.PI/2,.07],
  ['east4-east','东四东五 · 东门',1157,drive,Math.PI/2,.075],
  ['east6-west','东六东七 · 西门',1050,garden,-Math.PI/2,-.04],
  ['east6-east','东六东七 · 东门',1157,garden,Math.PI/2,.075],
  ['east7-west','东七东八 · 西门',1050,eastCourts[0],-Math.PI/2,.04],
  ['east7-east','东七东八 · 东门',1158,eastCourts[0],Math.PI/2,.075],
  ['east12-west','东十二东十三 · 西门',792.5,eastNodes.westMid[1],-Math.PI/2,.065],
  ['east12-east','东十二东十三 · 东门',914,eastNodes.midWest[1],Math.PI/2,-.1],
  ['east14-west','东十三东十四 · 西门',793,eastNodes.n0[1],-Math.PI/2,.015],
  ['east14-east','东十三东十四 · 东门',915,eastNodes.n6[1],Math.PI/2,.015]
].map(([id,label,x,z,yaw,pitch])=>[id,{area:'campus',label,x,z,yaw,pitch,ground:crossingHeight(x,z)}]))

// Fallback names for links without a dedicated entry in the start menu.
const labels={
  'ring-race':'广工竞速俱乐部 · 好友挑战',
  'east9-11':'东九至东十一 · 天桥鸟瞰',
  'erfan-north':'二饭 · 北侧外梯',
  'erfan-view':'二饭 · 三个入口',
  'erfan-roof':'二饭 · 西侧鸟瞰',
  'faculty-view':'教师公寓与校医院 · 鸟瞰',
  'drone':'无人机 · 湖上栈桥',
  'skydive':'高空跳伞 · 北田径场',
  'academic-south-view':'工一与理学院 · 南侧大阶梯鸟瞰',
  'academic-spine-view':'实验区中央天桥 · 鸟瞰',
  'academic-spine':'实验区中央天桥',
  'lab-bridge-view':'实验楼东侧天桥 · 鸟瞰',
  'lab-bridge':'实验楼东侧天桥',
  'academic-map':'工学馆与实验楼 · 楼栋导览',
  'eng-bridge-view':'工一至工四 · 双层天桥鸟瞰',
  'east-gallery':'东四至东八 · 沿街看连廊',
  'east-link-view':'东四至东八 · 三楼天桥',
  'east123':'东一至东三 · 三楼天桥',
  'east1':'东一与东二共用东门',
  'east2':'东二与东一共用东门',
  'east3':'东三东楼梯',
  'east4':'东四与东五共用东门',
  'east5':'东五与东四共用东门',
  'east678':'东六、东七、东八 · 天井俯视',
  'east6':'东六与东七共用东门',
  'east7':'东七与东八共用东门',
  'kfc':'一饭 · KFC',
  'canteen-plan':'一饭与东区超市',
  'canteen-street':'东八 · 一饭街景',
  'canteen-west':'一饭 · 西侧扶梯',
  'gate-plan':'双楼连廊俯视',
  'deck-plan':'二楼镂空俯视',
  'third-balcony':'南门 · 三楼阳台',
  'complex-court':'综合楼 · 庭院柱廊',
  'lake-wing':'南门广场 · 临湖花廊',
  'complex-lake':'综合楼 · 临湖柱廊',
  'water-courts':'双楼水天井',
  'court-view':'南门 · 棕榈庭院',
  'south-stone':'南门 · 校名石',
  'valley-bridge-view':'教六 · 北侧天桥鸟瞰',
  'valley-bridge':'教六 · 北侧天桥',
  'complex-landing':'综合楼 · 二楼连廊',
  'admin-landing':'行政楼 · 二楼连廊',
  'admin-transfer':'行政楼 · 五楼西梯入口',
  'admin-upper-stairs':'行政楼 · 五楼北侧消防楼梯',
  'court-wall':'北田径场 · 球雕门架',
  'court-wall-view':'篮球场 · 泳池与北田径场南廊',
  'pitch-steps-view':'小足球场 · 临湖台阶鸟瞰',
  'pitch-steps':'小足球场 · 临湖台阶',
  'football-view':'小足球场与南田径场',
  'track-access':'北田径场 · G 区外梯',
  'track-access-view':'北田径场 · 西南连桥',
  'track-bend':'北田径场 · 弯道楼梯',
  'track-bend-view':'北田径场 · 弯道楼梯俯视',
  'track-gallery':'北田径场 · 二楼过道',
  'track-gallery-view':'北田径场 · 南侧连廊',
  'park-landing':'公园天桥 · 坡顶广场',
  'park-landing-view':'公园天桥 · 林坡鸟瞰',
  'gym-bridge':'体育馆 · 公园天桥',
  'gym-bridge-view':'公园天桥鸟瞰',
  'gym-view':'体育馆与北田径场',
  'tennis-view':'体育馆西侧 · 网球场',
  'gym-courts':'体育馆 · 下沉球场',
  'gym-pool':'游泳池与体育馆',
  'academic-roads-view':'工学馆与实验楼 · 三条横路',
  'academic-roads':'工二工三间通道 · 向东看',
  'campus-roads':'教学区与南门路网',
  'lecture-hall':'1号大教室 · 庭院鸟瞰',
  'lecture-door':'1号大教室 · 南门',
  'lecture-view':'大教室 · 双廊与圆环广场',
  'lecture-plan':'大教室 · 教一至教四连廊',
  'lecture-walk':'大教室 · 教学区连廊',
  'cricket-view':'板球场 · 环场鸟瞰',
  'grove-view':'南亭门球场俯视',
  'volleyball':'排球场',
  'grove-basket':'南亭门篮球场',
  'campus-fence':'校园围墙 · 南亭门',
  'nanting-curve':'南亭门弯道',
  'nanting-road':'环教西路 · 南亭门沿线',
  'nanting-view':'环教西路与南亭门',
  'library-garden':'图书馆花园俯视',
  'sports-map':'体育区场门俯视',
  'flowers':'行政楼 · 花桥',
  'flowers-view':'花桥鸟瞰',
  'zhixing-view':'知行亭 · 湖畔花径',
  'zhixing':'知行亭',
  'lake-road':'南田径场 · 环湖弯道',
  'stand-press-view':'北田径场 · 主席台与雨篷',
  'stand-stairs':'北田径场 · 看台双梯',
  'track-drinks':trackKiosk.label,
  'a-west':'A 区西南门',
  'a-layout':'A 区九块篮球场',
  'library-ground':'图书馆架空层',
  'flight':'全校航拍',
  'lobby':'东八一楼',
  'atrium':'图书馆中庭',
  'east-view':'东区鸟瞰',
  'market-view':'超市鸟瞰',
  'market-inside':'超市 · 二楼货架'
}

export function balconyLanding(params){
  const side=params.get('side')
  return side==='corner'?cornerStart:side==='front'?frontBalconyStart:balconyStart
}

// A room or a specific entrance takes precedence over the building label.
export function linkedStartLabel(id,params,{campus,collegeStart,westStartById}){
  if(id==='ring-race'&&!params.has('room'))return selectedTrack(params.get('track'))?.name??'广工竞速俱乐部'
  if(id==='library-gate')return campus.library.gateSpot.label
  if(id==='lab-atlas')return '实验室导览'
  const entrance=labStartAt(id)??collegeStart(id)
  if(entrance?.label)return entrance.label
  if(id==='third-court')return thirdCourtStart.label
  if(id==='620')return sixthStart(params.get('room'),sixth)?.label||'620'
  if(id==='classroom')return classStart(params.get('room'))?.label||'教四 101'
  if(id==='garage')return '我的车库'
  const level=/^library-([1-7])f$/.exec(id)?.[1]
  if(level)return '图书馆 · '+level+'F'
  if(id==='flight'&&params.get('tour')==='promo')return '广工宣传片'
  if(id==='flight'&&params.get('tour')==='scenic')return '舒缓航拍'
  if(id==='flight'&&params.get('tour')==='landmark')return '地标航拍'
  const label=dormGateStarts.get(id)?.label||diningViews[id]?.label||campus.spotByKey.get(id)?.label||westStartById.get(id)?.label||
    campus.dorm.spots.find(spot=>spot.viewId===id)?.label
  if(label)return label
  if(id==='sixth-balcony'||id==='sixth-balcony-view')return balconyLanding(params).label
  return Object.hasOwn(labels,id)?labels[id]:'链接指定地点'
}
