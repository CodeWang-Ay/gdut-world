import {combineDocks,createDock,fitsHull} from '../../../packages/vehicles/rowingDock.mjs'
import {close,howFar,inside} from './mesh.mjs'
import {lakes,lakeWalks,northDock,viewingPlatform,waterLevel} from './grounds.mjs'

// The south-bank walk meets the road between the benches at x=-89 and -79.
// A 37 cm deck clears the water collision threshold in pedestrian navigation.
export const docks=[
  createDock({x:-82.5,z:55,length:11.5,name:'南岸码头',sign:'洞平湖划船码头',dockHeight:.37,waterLevel}),
  createDock({...northDock,name:'北岸栈道码头',sign:'北岸栈道码头',yaw:Math.PI,firstNumber:4,waterLevel}),
  createDock({x:-19,z:37,length:10.5,name:'水上餐厅码头',sign:'水上餐厅码头',dockHeight:.37,firstNumber:7,waterLevel})
]
const dock=combineDocks(docks)
export const {buildDock,berths,stations,dockHeight,dockStop,dockTarget,boardingPlace}=dock
export {waterLevel}

const shore=close(lakes[0])
const [px,pz,angle]=viewingPlatform,C=Math.cos(angle),S=Math.sin(angle)
function allowsPoint(point,radius){
  const [x,z]=point
  // The stone edging extends 1.19 m over the water.
  if(dock.blocksDock(x,z,radius)||howFar(point,shore)<radius+1.19)return false
  for(const [line,width] of lakeWalks)if(howFar(point,line)<radius+width/2+.2)return false
  // The west viewing terrace and its steps project past the shoreline.
  const u=Math.abs((x-px)*C+(z-pz)*S),v=(z-pz)*C-(x-px)*S
  if(u<23+radius&&v> -2.5-radius&&v<14.5+radius)return false
  if(u<17.5+radius&&v> -6.55-radius&&v< -2.5)return false
  return true
}
export function fitsLake(x,z,yaw){
  return inside([x,z],shore)&&fitsHull(x,z,yaw,allowsPoint)
}
