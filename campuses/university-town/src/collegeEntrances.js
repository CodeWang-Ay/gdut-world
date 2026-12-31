import {labEastPortals} from './labBridge.js'
import {labBuildings} from './labPlan.js'
import {automationDoor} from './complexPlan.js'
import {bridgeY,lobbyDisplays,computerPortal,thirdPortal} from './hallGalleries.js'
import {secondFloor,complexEnd} from './thirdGallery.js'
import {informationPortal as east,spinePortals,physicsPortal,spineY} from './academicSpine.js'

// Eye-level views of the entrance walls, separate from the general
// building stops used for navigation and the campus map.
const automationX=1207+automationDoor.x
function lobbyView(key,viewId,name){
  const {x,z,yaw}=lobbyDisplays.find(w=>w.short===key)
  const view={area:'campus',viewId,label:key+' · '+name,ground:bridgeY}
  if(key==='工一'){
    // Keep the way into the open door clear and look along the whole wall.
    return {...view,x:x-6.83,z:computerPortal.z+3.57,yaw:yaw-.515,pitch:.139}
  }
  if(key==='工二'||key==='工四')return {...view,x:x-7.08,z,yaw,pitch:.165}
  return {...view,x,z:z-3.19,yaw,pitch:.061}
}
// Look squarely down the approach. Frame the open doors and the right
// bay together, keeping the same eye line on both sides of the bridge.
const fronts=[...spinePortals,...labEastPortals]
function spineView(key,viewId,label){
  const {x,z,dir}=fronts.find(p=>p.key===key)
  return {area:'campus',viewId,label,x:x-dir*8.85,z:z+dir*5.38,ground:spineY,yaw:-dir*Math.PI/2,pitch:Math.atan(.76/8.85)}
}
// The research buildings meet the east bridge on the west only.
// At the other end, look back into the building from its guarded landing.
export const recessedEntries=labBuildings.filter(b=>b.science||b.office).flatMap(b=>{
  const name=b.science?'理学馆':b.key
  const view=(side,x,yaw,pitch)=>({doorKey:b.key+side,area:'campus',viewId:'lab-'+(b.index+1)+'-'+(side==='东'?'east':'west')+'-entrance',
    label:name+side+'门',aliases:[b.key+side+'门'],ground:spineY,x,z:b.z,yaw,pitch,
    approachX:side==='西'?x:b.west-2})
  const east=view('东',b.x+b.w/2-.8,Math.PI/2,b.science?.11:.205)
  return b.science?[east]:[view('西',b.west-8,-Math.PI/2,.05),east]
})
export const collegeEntrances={
  工一:lobbyView('工一','computer-entrance','计算机学院'),
  工一东:{area:'campus',viewId:'information-entrance',label:'工一 · 信息工程学院',
    x:east.x+4.8,z:east.wall.z-.16,ground:spineY,yaw:Math.PI/2,pitch:.05},
  工二:{...lobbyView('工二','mechanical-entrance','机电工程学院'),
    aliases:['工二西门','工二西厅','工二 · 机电工程学院大门','机电工程学院西门']},
  工二东:{...spineView('工二东','mechanical-east-entrance','工二东门 · 机电工程学院'),
    aliases:['工二东厅','机电工程学院东门','工二 · 机电工程学院东门']},
  实一:{...spineView('实一','mechanical-lab-entrance','实一 · 机电工程学院'),aliases:['实一西门','实一机电工程学院大门']},
  工三:{...lobbyView('工三','materials-entrance','材料与能源学院荣誉墙'),aliases:['工三荣誉墙']},
  工三门:{area:'campus',viewId:'engineering-3-entrance',label:'工三 · 工学三号馆大门',
    aliases:['工三西门','工三大门','工三材料与能源学院大门','工三环境科学与工程学院大门','工三环境学院大门'],
    x:thirdPortal.x-4.33,z:thirdPortal.z,ground:bridgeY,yaw:-Math.PI/2,pitch:.071},
  工三东:{...spineView('工三东','engineering-3-east-entrance','工三东门 · 材料与能源学院、环境科学与工程学院'),
    aliases:['工三东厅','工学三号馆东门']},
  工三厅:{area:'campus',viewId:'engineering-3-lobby',label:'工三 · 内厅',aliases:['工三大厅','工三门厅','工学三号馆内厅'],
    x:thirdPortal.x+.4,z:thirdPortal.z+.4,ground:bridgeY,yaw:-1.357,pitch:.036},
  工四:{...lobbyView('工四','chemical-entrance','轻工化工学院'),
    aliases:['工四西门','工四西厅','工四 · 轻工化工学院大门','轻工化工学院西门']},
  工四东:{...spineView('工四东','chemical-east-entrance','工四东门 · 轻工化工学院'),
    aliases:['工四东厅','轻工化工学院东门','工四 · 轻工化工学院东门']},
  实二:{...spineView('实二','civil-entrance','实二 · 土木与交通工程学院'),aliases:['实二西门','实二土木与交通工程学院大门']},
  实三:{...spineView('实三','lab-3-west-entrance','实三西门 · 工程技术与公共实验'),aliases:['实验三号楼西门']},
  理学院:{...spineView('理学院','ic-entrance','理学馆 · 集成电路创新研究院'),
    aliases:['理学馆西门','理学院西门','理学馆集成电路学院','理学院集成电路创新研究院','集成电路学院大门']},
  实四:{area:'campus',viewId:'physics-entrance',label:'实四 · 物理与光电工程学院',
    aliases:['实四西门','实验四号楼','实验教学部','物理学院','物理与光电工程学院大门'],
    x:physicsPortal.x-4.78,z:physicsPortal.z,ground:spineY,yaw:-Math.PI/2,pitch:.143},
  ...Object.fromEntries(labEastPortals.map(p=>{
    const {short,title}=p.hall
    const label={实一:'机电工程学院',实二:'土木与交通工程学院',实三:'工程技术与公共实验',实四:'物理与光电工程学院'}[short]
    const view=spineView(p.key,'lab-'+p.number+'-east-entrance',short+'东门 · '+label)
    return [p.key,{...view,aliases:[title+'东门',short+'东厅']}]
  })),
  ...Object.fromEntries(recessedEntries.map(view=>[view.doorKey,view])),
  综合楼:{area:'campus',viewId:'automation-entrance',label:'综合楼 · 自动化学院',
    x:automationX+13.5,z:complexEnd.center+automationDoor.half+.18,ground:secondFloor,yaw:Math.PI/2,pitch:.052}
}

// Stand farther back on narrow screens, stopping short of the balcony stair.
// Keep the route and its last turn fixed when the display rotates.
export function collegeArrival(spot,aspect,viewportHeight=Infinity){
  if(spot===collegeEntrances.综合楼&&aspect<1.5)
    return {...spot,x:automationX+Math.min(21,20.25/aspect)}
  if(spot===collegeEntrances.工三厅&&aspect<1)return {...spot,yaw:-.975}
  if(spot===collegeEntrances.工三门&&aspect<1.3){
    const distance=Math.min(9.5,(thirdPortal.x-spot.x)/Math.min(1,aspect))
    return {...spot,x:thirdPortal.x-distance,pitch:0}
  }
  if(spot===collegeEntrances.工四&&aspect<1){
    // On phones, look along the plaques from the door end of the wall.
    // Keep the camera in front of the columns along the outside edge.
    const {x,portal:{wall}}=lobbyDisplays.find(w=>w.short==='工四')
    const distance=Math.min(9,(x-spot.x)/aspect)
    const z=aspect<.7?wall.north-.55:wall.z
    const yaw=spot.yaw-(Math.atan2(wall.north+1-z,distance)+Math.atan2(wall.south-1-z,distance))/2
    return {...spot,x:x-distance,z,yaw,pitch:Math.atan(1.04/distance)}
  }
  if(spot===collegeEntrances.实四&&aspect<1){
    const distance=Math.min(7.83,4.78/aspect)
    return {...spot,x:physicsPortal.x-distance,pitch:Math.atan(.69/distance)}
  }
  const portal=fronts.find(p=>spot===collegeEntrances[p.key])
  if(portal){
    const scale=Math.min(1,aspect/1.7,viewportHeight/690)
    if(scale===1)return spot
    const distance=Math.min(11.5,Math.abs(portal.x-spot.x)/scale)
    // Keep the last characters clear of the toolbar as the width shrinks.
    const z=portal.wall.z-portal.dir*Math.min(Math.abs(spot.z-portal.wall.z),5*Math.max(0,aspect-.7))
    return {...spot,x:portal.x-portal.dir*distance,z,pitch:Math.atan(.76/distance)}
  }
  if(spot!==collegeEntrances.工一东||aspect>=1)return spot
  const distance=Math.min(east.viewDepth-.55,(spot.x-east.x)/aspect)
  // On phones use the north end of the landing and look along the wall.
  const {north,south,z:centre}=east.wall
  const z=aspect<.55?north+.44:centre
  const yaw=spot.yaw+(Math.atan2(south-z,distance)+Math.atan2(north-z,distance))/2
  return {...spot,x:east.x+distance,z,yaw,pitch:Math.atan(.2/distance)}
}

export function entranceLabel({x,z,ground,yaw}){
  if(ground===spineY&&x>=east.x-east.half&&x<east.x+east.viewDepth&&z>=east.wall.north&&z<=east.z+east.half)
    return collegeEntrances.工一东.label
  if(ground===spineY){
    for(const view of recessedEntries){
      if(Math.abs(z-view.z)<4.8&&Math.abs(x-view.x)<(view.yaw>0?3.1:7.5))return view.label
    }
    // For opposite halls prefer the door in view, then the nearer wall.
    let best,score=Infinity
    for(const p of fronts){
      const dx=(x-p.x)*p.dir,dz=(z-p.z)*p.dir
      if(dx< -12||dx>=12||dz<p.north-p.z||dz>p.hall.south-p.z)continue
      const distance=Math.abs(z-p.wall.z)+(Math.sin(yaw)*p.dir>0?20:0)
      if(distance<score){best=p;score=distance}
    }
    if(best)return collegeEntrances[best.key].label
  }
  if(ground===spineY&&Math.abs(z-physicsPortal.z)<4.45&&x>physicsPortal.x-8&&x<physicsPortal.x+physicsPortal.depth)return collegeEntrances.实四.label
  if(ground===bridgeY){
    if(x>=thirdPortal.hall.west&&x<=thirdPortal.hall.end&&z<thirdPortal.z+4.5&&
        z>(x>thirdPortal.x?thirdPortal.north:thirdPortal.z-4.5)){
      if(x>thirdPortal.x&&z>thirdPortal.z+.76)return collegeEntrances.工三.label
      return x>thirdPortal.x?collegeEntrances.工三厅.label:collegeEntrances.工三门.label
    }
    for(const wall of lobbyDisplays){
      if(wall.portal){
        const {north,south}=wall.portal.wall
        const start=wall.short==='工四'?wall.portal.hall.west:wall.x-7.8
        if(x>=start&&x<wall.portal.x&&z>=north-.6&&z<=south)return collegeEntrances[wall.short].label
      }
    }
  }
  if(ground===secondFloor&&x>=automationX&&x<automationX+22&&z>=complexEnd.center-automationDoor.half&&z<=complexEnd.center+automationDoor.south)
    return collegeEntrances.综合楼.label
}
