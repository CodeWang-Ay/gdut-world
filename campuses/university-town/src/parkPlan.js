import {parkT,ringPoint} from './ringDeck.js'
import {landing} from './gymPark.js'
import {westDormNodes} from './westDirectory.js'
import {eastNodes} from './eastRoads.js'
import {westNodes} from './westRoads.js'

// Fit the two park references to the existing dormitory gates and ring
// road. The northern bend extends beyond the old edge of the campus.
export const parkName='大学城南二路公园'
export const parkRim=[[511,79],[536,42],[587,-8],[649,-56],[690,-76],
  [715,-79],[736,-70],[762,-38],[811,23]]
export const parkWest=[westNodes.outerJoin,westDormNodes.w2,[495,180],parkRim[0]]
export const parkEast=[parkRim.at(-1),[774,151],[751,380.5]]
export const parkSouth=[westNodes.outerJoin,[610,371],[723,379],parkEast.at(-1)]
export const parkOutline=[...parkWest,...parkRim.slice(1),parkEast[1],...parkSouth.slice(1).reverse()]

// The approach from 国医东路 meets 大学城广工二路 near the faculty
// residences. Only the perimeter streets belong to the vehicle network.
export const parkNodes={
  parkWest:[498,176],parkBend:[518,86],parkFork:[544,49],parkNW:[585,10],
  parkHill:[645,-39],parkTurn:[682,-60],parkTop:[706,-66],parkNE:[728,-59],
  parkSlope:[760,-29],parkCorner:[789,8],parkEnd:[800,17]
}
export const parkLanes=[
  [11,'w2 parkWest parkBend parkFork parkNW parkHill parkTurn parkTop parkNE parkSlope parkCorner parkEnd westEnd','国医东路']
]

// Long western inlet, a recessed south bank and the narrow arm under
// the footbridge. All shoreline points are shared by radar and collision.
export const parkLake=[
  [539,117],[543,98],[539,88],[542,81],[550,74],[567,70],[580,61],
  [586,52],[587,38],[596,27],[611,18],[628,12],[645,10],[653,14],
  [658,19],[675,22],[687,27],[711,30],[724,28],[744,23],[750,17],
  [752,10],[750,-1],[753,-4],[757,0],[759,7],[761,14],[765,22],
  [770,30],[766,34],[755,34],[747,31],[739,32],[726,37],[719,43],
  [716,54],[717,63],[712,66],[706,63],[694,65],[679,62],[655,54],
  [631,45],[621,47],[615,55],[614,64],[619,77],[618,84],[608,91],
  [585,100],[569,110],[559,124],[550,129],[542,128],[538,124]
]
export const parkBridge={x:730,north:15,south:43,half:2.1}
export function onParkBridge(x,z,r=0){
  const {x:axis,north,south,half}=parkBridge
  if(z<north-r||z>south+r||Math.abs(x-axis)>half+r)return
  return Math.abs(x-axis)<half-.15-r
}

// Shared vertices are also the turns in pedestrian directions.
export const parkStop=[630,92]
const {w2}=westDormNodes,{westJunction,westFence,n2}=eastNodes
const {parkBend,parkHill,parkSlope}=parkNodes
const hillEntrance=[655,-23.5],slopeEntrance=[745,-14.5]
const fork=[645,-14],north=[714,-16],ridge=[677,-1],east=[688,80]
const shore=[574,138],west=[526,146],wood=[650,223],lawn=[558,244],turn=[581,301]
const south=[622,296],trail=[688,285],pathEnd=[722,348]
// Broad russet walk bends through the conifers towards the lakeside paths.
const eastFork=[667,328]
export const crestWalk=[landing,[634,343],[640,342],[646,340.6],[652,338.4],
  [658,335.2],[663,331.6],eastFork,[671,323],[675,317],[679,310],[683,302],trail]
export const parkPaths=[
  [parkBend,[537,85],[540,79],[546.5,73.6],[572,48],[608,13],fork,ridge,north,slopeEntrance,parkSlope],
  [fork,hillEntrance,[677,-36],[705,-45],slopeEntrance],
  [parkHill,hillEntrance],
  [north,[724,0],[parkBridge.x,parkBridge.north],[parkBridge.x,parkBridge.south],[723,62],[709,70],east,[678,93],[665,96],[652,96],parkStop],
  [east,[734,91],[764,111],westFence],
  [parkStop,[590,112],[578,123],shore,[541,135],west,[513,126],parkBend],
  [shore,[575,160],[588,172],[636,194],[646,205],wood,[648,235],
    [638,248],[620,253],[601,250],[579,243],lawn,[540,248],[507,240],w2],
  [wood,[693,227],[738,230],westJunction],
  [west,[551,151],[561,174],[547,206],[524,218],[509,219],[515,196],west],
  [[509,219],[507,240]],
  [lawn,[550,261],[558,286],turn,south,[647,300],trail,[721,271],[746,268],n2],
  [turn,[562,323],[530,336],[520,350],[582,347],landing,[623,334],[621,319],south],
  crestWalk,[eastFork,[690,338],pathEnd,[759,360],
    ringPoint(parkT.cross,15.8).slice(0,2),ringPoint(parkT.east-5,15.8).slice(0,2),
    ringPoint(parkT.east-5,13.5).slice(0,2)],
  [trail,pathEnd],
  [lawn,[577,266],[618,267],[646,267],[648,235]],
  [[577,266],turn],[[618,267],south],[[646,267],trail]
]
