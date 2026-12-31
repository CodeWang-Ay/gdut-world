import {dormX,campusDormZ,localDormZ} from './campusDorm.js'
import {FIFTH,STOREY,dormRoomAt} from './eastPaths.js'
import {classStart,roomAt,rooms} from './valleyPlan.js'
import {labBuildings,labSpot} from './labPlan.js'
import {libraryPoint} from './campusLibrary.js'

// Each cache uses the same local frame as the corresponding walkable interior.
// Test membership as well as radius: corridors, stairs and other floors are out.
export const indoorNames={dorm:'宿舍',classroom:'教室',library:'图书馆',lab:'实验室'}
const sites=[]
function cache(kind,place,point,hot,inside){
  const {x,z,ground,yaw}=point
  sites.push({kind,place,x,z,ground,yaw,hot,inside})
}
for(const ground of [FIFTH,STOREY])for(const bay of [0,-1,1]){
  const x=4.7*bay
  const {number}=dormRoomAt(x,5,ground)
  cache('dorm','东八 '+number,{x:dormX+x,z:campusDormZ(4.85),ground,yaw:0},bay===-1,p=>{
    const room=dormRoomAt(p.x-dormX,localDormZ(p.z),p.ground)
    return room?.number===number&&room.z<8.36
  })
}
for(const code of ['6-101','6-104','6-107','4-109','5-101','5-105']){
  const r=rooms.find(o=>o.code===code)
  const entry=classStart(code)
  cache('classroom',r.label,{...entry,x:entry.x-1.9},code==='4-109'||code==='5-105',
    p=>roomAt(p.x,p.z,p.ground)===r)
}
for(const side of [1,-1]){
  for(const [x,z,label,hot] of [[2.45,-23.3,'自习区',false],[23.9,-24,'书架区',true],[9,-53,'阅览区',false]]){
    cache('library','图书馆 2F '+(side===1?'北':'南')+label,libraryPoint({x:x*side,z,yaw:0}),hot,()=>true)
  }
}
for(const key of ['实四','实三','工四']){
  const b=labBuildings.find(o=>o.key===key)
  for(const code of ['201','202']){
    const r=b.rooms.find(o=>o.code===code)
    cache('lab',key+' '+code,{...labSpot(r),z:r.z+r.side*2.65},code==='202',
      p=>Math.abs(p.x-r.x)<r.width/2&&(p.z-r.z)*r.side>.23)
  }
}
export const indoorSites=sites
export const indoorStarts={
  dorm:{area:'campus',x:dormX,z:campusDormZ(7.25),ground:FIFTH,yaw:0,pitch:-.38},
  classroom:{...classStart('6-101'),pitch:-.34},
  library:libraryPoint({x:2.45,z:-20.8,yaw:0,pitch:-.34}),
  lab:{...labSpot(labBuildings.find(b=>b.key==='实四').rooms[0]),pitch:-.34}
}
export function inReach(site,p){
  return Math.abs((p.ground??0)-site.ground)<.35&&site.inside(p)
}
