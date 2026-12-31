import {driveAxis} from './techPlan.js'
import {atSecondDining,diningFloor,upstairsAt,inUpperDining,balcony,diningDoors} from './secondDiningPlan.js'
import {secondFloor,thirdFloor,secondLanding,onThirdGallery,onWaterGallery} from './thirdGallery.js'
import {dining} from './campusHallDining.js'
import {automation,nearCollege,northRoomAt,thirdFloorRoomAt} from './campusHallAutomation.js'
import {apron,office214} from './complexPlan.js'
import {apronHeight} from './lakeCourts.js'

export function buildCampusHalls(group){
  const diningHall=dining(group),college=automation(group)
  const spots=[
    {...diningDoors[1].spot,label:'第二饭堂'},
    {label:'综合楼 · 自动化学院',x:1243,z:997,yaw:Math.PI/2,pitch:.082}
  ]
  function hallAt(x,z,ground){
    if(atSecondDining(x,z))return diningHall
    if(nearCollege(x,z,ground??college.onLevel()))return college
  }
  return {
    spots,complexHeight:college.height,complexLift:college.lift,prepare:diningHall.prepare,seated:diningHall.seated,
    blocked(x,z,radius=.23,ground){
      const hall=hallAt(x,z,ground)
      // The landing and every tread still use the ground-floor colliders.
      const level=hall===college&&ground<=apron.level?0:ground
      return hall?.blocked(x,z,radius,level)??false
    },
    action(p,showAct,message,choose){
      const {x,z,ground}=p
      if(onThirdGallery(x,z,ground)||onWaterGallery(x,z,ground))return
      if(upstairsAt(x,z,ground)&&!inUpperDining(x,z,ground))return
      hallAt(x,z,ground)?.action(p,showAct,message,choose)
    },
    update(p,dt,message){if(hallAt(p.x,p.z,p.ground)===college)college.update(p,dt,message)},
    reset(at){diningHall.reset();college.reset(at&&(at.viewId==='automation-entrance'||hallAt(at.x,at.z,at.ground)===college)?at:undefined)},
    onLevel(p){
      if(atSecondDining(p.x,p.z))return upstairsAt(p.x,p.z,p.ground)?p.ground:diningFloor(p.x,p.z)
      if(p.ground<=apron.level){
        const y=apronHeight(p.x,p.z)
        if(y!=null)return y
        // Street height is independent of the lift even where the new
        // north rooms extend east onto the old driveway.
        if(p.x>=driveAxis-4.5||northRoomAt(p))return 0
      }
      return hallAt(p.x,p.z,p.ground)===college?college.onLevel():0
    },
    hud(p){
      if(p.ground===0||p.ground===thirdFloor||p.ground===secondFloor&&p.x>1207+office214.east){
        const east=thirdFloorRoomAt(p)
        if(east)return east+'　·　出门沿中廊向西到电梯'
        const room=northRoomAt(p)
        if(room)return room+'　·　向南出门到北廊'
      }
      if(secondLanding(p.x,p.z,p.ground)||onThirdGallery(p.x,p.z,p.ground)||onWaterGallery(p.x,p.z,p.ground))return ''
      if(upstairsAt(p.x,p.z,p.ground)){
        if(inUpperDining(p.x,p.z,p.ground))return diningHall.hud(p)
        if(p.ground===balcony)return '从北门、东门或南门进餐厅，北侧黄梯下楼'
        return diningFloor(p.x,p.z)?'走到平台折返，可往返一楼和二楼':'黄梯上楼左转，沿外廊进北门'
      }
      if(atSecondDining(p.x,p.z)&&!diningFloor(p.x,p.z))return '3 号门右侧绕到北墙，沿黄梯上二楼'
      return hallAt(p.x,p.z,p.ground)?.hud(p)||''
    }
  }
}
