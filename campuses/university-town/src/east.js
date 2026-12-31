import {buildParking,east8Parking} from './bikeParking.js'
import {MIDDLE,EAST,EAST_END,isEastTerrace,isCore,inCourt} from './galleries.js'
import * as T from 'three'
import {createEastRooms} from './eastRooms.js'
import {buildRoom532} from './room532.js'
import {second,onStair,onFlight,onLanding,beltDirection} from './canteenPlan.js'
import {buildCanteen} from './canteen.js'
import {buildEast8} from './east8.js'
import {buildDoor} from './staircase.js'
import {buildDormStairs} from './westStair.js'
import {buildStreet} from './eastStreet.js'
import {buildEastLink} from './eastLink.js'
import {buildMeal} from './meal.js'
import {dormRoomAt,createEastPaths,FIFTH,CANTEEN_Z,floorNumber,LINK_X,EXIT_Z,ROAD_Z,LANE_X,inLink,onLane,isEastStair} from './eastPaths.js'
import {edgeX} from './eastBoundary.js'
import {buildWestWing} from './westWing.js'
import {WEST,isWestStair,isTerrace,restroomSide} from './westPaths.js'

// Standalone East 8 exports need their own balconies on every storey.
export function dormitory({sharedDeck=false,night}={}){
  const dorm=new T.Group(),quarters=new T.Group()
  dorm.name='东区八栋';quarters.name='532 四人宿舍'
  const bindShell=buildEast8(dorm)
  const eastStair=buildDormStairs(dorm)
  buildEastLink(dorm,sharedDeck)
  const door=buildDoor(dorm)
  door.set(true)
  const room=buildRoom532(quarters)
  quarters.position.y=FIFTH
  dorm.add(quarters)
  const west=buildWestWing(dorm,sharedDeck)
  const rooms=createEastRooms(dorm,quarters,bindShell(dorm),room.colliders,night)
  return {dorm,room,rooms,quarters,door,west,eastStair}
}
export function buildEast(scene,camera,night){
  const {dorm,room,rooms,quarters,door,west,eastStair}=dormitory({sharedDeck:true,night})
  const parking=east8Parking.map(plan=>buildParking(dorm,plan))
  const block=new T.Group(),outside=new T.Group()
  block.name='东区第一饭堂';block.position.z=CANTEEN_Z
  const canteen=buildCanteen(block)
  const street=buildStreet(outside,true)
  const tray=buildMeal(camera)
  const frontage=new T.Group()
  frontage.name='东八与一饭之间'
  frontage.add(block,outside)
  scene.add(frontage,camera)
  const groundAt=createEastPaths({room,rooms,canteen,street,door,west})
  const roomSpot={...room.spawn,label:'东八 · 532',ground:FIFTH}
  const hallway={label:'五楼走廊',x:0,z:10.39,ground:FIFTH,yaw:0,pitch:.13}
  const lobby={label:'东八一楼走廊',x:MIDDLE.center,z:9.54,yaw:-Math.PI/2,pitch:-.02,ground:0}
  const gate={label:'东八东侧通道路口',x:LANE_X+2.3,z:EXIT_Z-3.58,yaw:1.98,pitch:.183,ground:0}
  const diningSpot=spot=>({...spot,routeKey:'canteen',z:spot.z+CANTEEN_Z,ground:canteen.heightAt(spot.x,spot.z,spot.ground)})
  const link={label:'东八 · 桥下通道',viewId:'east8-exit',x:LINK_X,z:EXIT_Z,yaw:-Math.PI/2,pitch:.055,ground:0}
  const avenue={label:'东八与一饭之间',x:16.5,z:ROAD_Z-1.90,yaw:Math.PI/2-.05,pitch:.021,ground:0}
  const galleries=[
    {label:'五楼东阳台',x:37.79,z:25.86,yaw:-.063,pitch:-.067,ground:FIFTH},
    {label:'一楼内廊',x:-21.4,z:13.55,yaw:-1.405,pitch:-.04,ground:0},
    {label:'五楼单号走廊',x:12.16,z:17.87,yaw:1.51,pitch:-.062,ground:FIFTH},
    {label:'东楼梯',x:EAST.center+1.6,z:14.05,yaw:1.55,pitch:.062,ground:FIFTH},
    {label:'中楼梯',viewId:'middle-stair',x:.56,z:MIDDLE.mid,yaw:-Math.PI/2,pitch:-.04,ground:FIFTH},
    {label:'天井仰视',viewId:'east-court',x:24,z:MIDDLE.mid,yaw:Math.PI/2,pitch:.5,ground:0},
    {label:'东八 · 一饭侧',viewId:'east8-front',x:5.5,z:-7.3,yaw:2.35,pitch:.09,ground:0},
    {label:'东八 · 东七侧',viewId:'east8-inner',x:27.7,z:31,yaw:1.21,pitch:.015,ground:0}
  ]
  const diningViews=[
    {x:24.25,z:-7.25,yaw:2.14,pitch:-.075,viewId:'kfc-inside',label:'一饭 · 肯德基窗边'},
    {x:1,z:-7.4,yaw:-1.22,pitch:-.06,viewId:'canteen-hall',label:'一饭二楼 · 就餐区',ground:second},
    canteen.upstairs
  ]
  const spots=[roomSpot,hallway,lobby,gate,...canteen.spots.map(diningSpot),link,avenue,...west.spots,...galleries,...diningViews.map(diningSpot)].map(o=>({...o,area:'east'}))
  const translate=o=>({...o,z:o.z+CANTEEN_Z})
  const counters=canteen.counters.map(translate),chairs=canteen.seats.map(translate)
  const state={shower:false,food:null,night:false}
  const warm=new T.PointLight('#fff3e3',0,10,1.65)
  warm.position.set(-39.44,FIFTH+2.91,12.8)
  frontage.add(warm)
  function setNight(on){
    state.night=on
    rooms.setNight(on)
    street.garden.setNight(on)
    warm.intensity=on?12:0
  }
  function location(p){
    const {x,z,ground}=p
    const bay=dormRoomAt(x,z,ground)
    if(bay&&bay.z<8.36){
      if(bay.z<2.13)return bay.number+(bay.x>.85?' · 淋浴间':' · 阳台')
      return '东八 · '+bay.number
    }
    if(onLane(x,z))return Math.abs(z-EXIT_Z)<5?'东八 · 东侧通道路口':'东区宿舍路'
    if(isEastTerrace(x,z,ground))return '东八 · 东阳台'
    if(inLink(x,z)&&ground===0)return Math.abs(z-EXIT_Z)<3?'东八 · 桥下通道':'东八 · 连廊'
    if(x>edgeX(ROAD_Z)-13&&Math.abs(z-ROAD_Z)<6)return '东区侧门'
    const side=restroomSide(x,z)
    if(side)return (side==='even'?'双号侧':'单号侧')+' · 公共卫生间'
    if(isTerrace(x,z))return '东八 · 西阳台'
    if(isWestStair(x,z))return '东八 · 西楼梯'
    if(isEastStair(x,z))return '东八 · 东楼梯'
    if(x>=EAST.flight&&x<=EAST_END&&z>10.65&&z<16.75)return '东八 · 东梯平台'
    if(x<=WEST.flight&&z>8){
      if(Math.abs(x-WEST.center)<1.13){
        if(z<11.2&&Math.cos(p.yaw)>.68)return '双号侧 · 公厕门前'
        if(z>16.2&&Math.cos(p.yaw)<-.68)return '单号侧 · 公厕门前'
      }
      return '东八 · 西梯平台'
    }
    if(isCore(x,z))return x<MIDDLE.flight?'东八 · 中梯平台':'东八 · 中楼梯'
    if(inCourt(x,z))return ground===0?'东八 · 一楼内廊':'东八 · 楼层连廊'
    if(ground===0&&z>=0&&z<=27.4)return z<8.1||z>19.3?'东八 · 自行车停放区':'东八 · 一楼车棚通道'
    if(z>=8.25){
      if(bay&&Math.abs(bay.x)<1.1&&Math.cos(p.yaw)*bay.sign>.64){
        return '东八 · '+bay.number+' 门前'
      }
      return '东八 · '+floorNumber(ground)+' 楼走廊'
    }
    const local=z-CANTEEN_Z
    if(onFlight(x,local)){
      const dir=beltDirection(x,local)
      return dir?'一饭 · '+(dir<0?'上行扶梯':'下行扶梯'):'一饭 · 室外楼梯'
    }
    if(onLanding(x,local)&&ground===second)return '一饭二楼 · 西侧入口'
    if(onStair(x,z-CANTEEN_Z))return '一饭 · 楼梯'
    if(ground<second&&x>16&&local<0&&local> -12&&canteen.inside(x,local))return '一饭 · 肯德基'
    if(canteen.inside(x,z-CANTEEN_Z))return ground===second?'一饭二楼 · 风味餐厅':'一饭一楼 · 就餐区'
    if(x>14&&x<30&&local>=0&&local<17)return '一饭 · KFC'
    if(z<=CANTEEN_Z+7&&Math.abs(x)>30)return '一饭外围'
    if(z<=CANTEEN_Z+9 || (Math.abs(x)<6 && Math.cos(p.yaw)>.55))return '一饭门前'
    if(z>ROAD_Z+4.5)return '东八楼前'
    return '东区林荫道'
  }
  function prepare(view){
    quarters.visible=!view.caption||view.orbitName==='东八'
    // The camera and the tray stay in world space, even when seated.
    for(const update of parking)update(view.x-dorm.position.x,(view.z-dorm.position.z)/dorm.scale.z,view.aerial||view.y>12)
    tray(state.food,view.eating,view.aerial||view.freeFlight||view.flight,view)
    const near=Math.hypot(view.x-frontage.position.x,view.z-frontage.position.z)<(view.flight?440:185)
    outside.visible=near||view.aerial&&(view.zone==='dorm'||view.fov<5)
    for(const part of block.children){
      if(part.userData.diningRoom)part.visible=near&&!view.aerial
    }
  }
  return {dorm,quarters,door,room,rooms,west,eastStair,frontage,setNight,canteen,street,groundAt,spots,counters,chairs,state,location,prepare}
}
