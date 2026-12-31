import {junctions} from './campusPlan.js'
import {westSites} from './westDirectory.js'
import {westDiningExit,westDiningFloors} from './westDiningPlan.js'

export const fourthStreetSpot={viewId:'sifan-street',area:'campus',firstPerson:true,
  label:'四饭 · 路口街景',x:105.7,z:254.55,ground:0,yaw:1.94,pitch:.232}

const diningSites=[
  {label:'三饭',id:'sanfan',key:'third1',views:[[-18.35,1.085,.05],[1.76,-1.25,-.055]]},
  {label:'四饭',id:'sifan',key:'fourthNorth',views:[[-10.2,-1.11,-.045],[-4.25,-1.12,.012]]}
].map(hall=>({...hall,site:westSites.find(s=>s.label===hall.label)}))

export const westDiningStarts=diningSites.flatMap(({label,id,views,site:{x,z,spot}})=>{
  return westDiningFloors.map((ground,i)=>{
    const floor=i?'二楼':'一楼'
    const [offset,angle,pitch]=views[i]
    return {viewId:i?id+'-2f':id,area:'campus',firstPerson:true,
      label:label+' · '+floor+'餐厅',name:spot.label+floor,x,z:z+offset,ground,
      yaw:Math.PI+angle,pitch}
  })
})

// Reverse the actual walking route so both directions share the same
// landings, steps and door, including where the two flights overlap.
export function westDiningDestination(spot){
  const start=westDiningStarts.find(s=>s.viewId===spot?.viewId)
  if(!start)return
  const {x,z,ground}=start
  const {key,site}=diningSites.find(s=>s.site.x===x)
  const trail=[junctions[key],site.walk[1],...westDiningExit(start).reverse(),[x,z,ground]]
  return {key,x,z,ground,trail,via:''}
}

export function westDiningLevel(ground){
  return ground<=westDiningFloors[0]+.01?'一楼餐厅':ground>=westDiningFloors[1]-.01?'二楼餐厅':'室内楼梯'
}
export function westDiningHint(ground){
  if(ground<=westDiningFloors[0]+.01)return '向北出门，沿中间过道向南走右侧楼梯上二楼'
  if(ground>=westDiningFloors[1]-.01)return '沿中间过道向南走左侧楼梯下楼'
  return '在半层平台折返，沿另一侧楼梯继续走'
}
