import {buildLakeRowing} from '../../../packages/vehicles/lakeRowing.mjs'
import {docks,berths,stations,boardingPlace,dockHeight,fitsLake,waterLevel} from './rowingDock.mjs'

// Keep the first and last few metres perpendicular to the landing.
const south=[-82.5,44],north=[-102,-54],canteen=[-19,26]
export const routes=[
  [0,1,[south,[-91,-3],north]],
  [0,2,[south,[-73,32],[-48,24],[-32,22],canteen]],
  [1,2,[north,[-87,-32],[-63,-8],[-37,12],[-27,22],canteen]]
]

export function buildRowing(scene,night){
  return buildLakeRowing(scene,night,{
    lake:'洞平湖',docks,routes,berths,stations,boardingPlace,dockHeight,fitsLake,water:waterLevel
  })
}
