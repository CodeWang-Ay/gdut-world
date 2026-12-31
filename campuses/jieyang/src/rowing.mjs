import {buildLakeRowing} from '../../../packages/vehicles/lakeRowing.mjs'
import {docks,berths,stations,boardingPlace,dockHeight,fitsLake} from './rowingDock.mjs'
import {waterLevel} from './water.mjs'
import {map} from './plan.mjs'

// Take the wide channel south of the headland, clear of the island.
const library=[865,664],tower=[1001,590],conference=[830,560]
export const routes=[
  [0,1,map([library,[895,629],[937,603],[969,595],tower])],
  [0,2,map([library,[830,609],conference])],
  [1,2,map([tower,[970,597],[924,605],[850,595],conference])]
]

export function buildRowing(scene,night){
  return buildLakeRowing(scene,night,{
    lake:'锡坑洋',docks,routes,berths,stations,boardingPlace,dockHeight,fitsLake,water:waterLevel
  })
}
