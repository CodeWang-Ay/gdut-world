import {createDock,combineDocks,fitsHull} from '../../../packages/vehicles/rowingDock.mjs'
import {at} from './plan.mjs'
import {close,howFar,inside} from './mesh.mjs'
import {boardwalks,isles,waters,waterLevel} from './water.mjs'

// The library pier faces north. The opposite two landings face the open
// lake, clear of the low bridge and the island off the eastern shore.
function landing(u,v,name,firstNumber,options){
  const [x,z]=at(u,v)
  return createDock({x,z,name,sign:name,firstNumber,waterLevel,...options})
}
const northBank={yaw:Math.PI,length:16}
export const docks=[
  landing(865,683,'图书馆码头',1,{sign:'锡坑洋划船码头'}),
  landing(1001,575,'景观塔码头',4,northBank),
  landing(830,540,'会议中心码头',7,northBank)
]
const lakeDocks=combineDocks(docks)
export const {buildDock,berths,stations,dockHeight,dockStop,dockTarget,boardingPlace}=lakeDocks

const shore=close(waters[0]),island=close(isles[0])
const channel=at(0,510)[1] // The low bridge spans the stream at 489–505.
function clear(point,radius){
  const [x,z]=point
  if(z<channel+radius||lakeDocks.blocksDock(x,z,radius))return false
  if(howFar(point,shore)<radius+.6||howFar(point,island)<radius+.68)return false
  return !boardwalks.some(([line,w])=>howFar(point,line)<radius+w/2+.16)
}

export function fitsLake(x,z,yaw){
  return inside([x,z],shore)&&!inside([x,z],island)&&fitsHull(x,z,yaw,clear)
}
