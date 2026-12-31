import {plazaWing,pierSpacing} from './administrationPlan.js'
import {complexWidth} from './complexPlan.js'
import {driveAxis} from './techPlan.js'

// Five paving bands span one 综合楼. Measure from the last column over
// 创新大道. The two inner columns frame the middle three bands.
export const plazaBay=complexWidth/5
const west=1207+plazaWing.edge
export const bands=Array.from({length:12},(_,i)=>west+i*plazaBay)
export const stepCuts=bands.slice(0,8),stepEast=stepCuts.at(-1)
export const stairEastPier=stepCuts[1],stairWestPier=stairEastPier-pierSpacing
export const eastInnerPier=stepCuts[4],plazaAxis=(stairEastPier+eastInnerPier)/2
export const stepWest=driveAxis+8.5,stepHead=1117,stepFoot=1134
export const gateRoadWidth=13
export const courtEast=stepCuts[5]
export const rockX=stepCuts[6]-2.8
export const underSouthDeck=(x,z)=>x>1240&&z>975&&z<stepHead&&x<(z>=1089?stepEast:courtEast)
