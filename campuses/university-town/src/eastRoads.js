import {parkT,ringPoint} from './ringDeck.js'
import {clinicApron,marketSite,eastCourts} from './eastDirectory.js'
import {northGate,northeastGate,northeastWidth,eastWestGate} from './eastGatePlan.js'

const [lotX,lotZ,lotWidth]=clinicApron
const [entry,garden,cross,south]=eastCourts
export const northGatePosts=northGate.posts

// North-up trace anchored to the two dining entrances, East 8 gate and
// the underpass. Fit the cross streets to the gaps between real meshes.
export const eastNodes={
  // 东苑四路 around the west edge and 东苑四横路 north of the hospital.
  parkEntrance:ringPoint(parkT.x).slice(0,2),n2:[773,346],westJunction:[777,232],eastWestGate:eastWestGate.center,westFence:[782,154],westSlope:[788,128],westEnd:[816,17],
  n1:[794,233],westMid:[794,201],n0:[797,164.2],
  westUpper:[801,122],northBend:[809,84],northTurn:[812,76],northCorner:[818,70],
  northRise:[827,66],northCrest:[851,62],northFall:[878,66],n16:[910,77],
  clinicWest:[943,68],clinicTurn:[950,63],clinicRise:[961,50],clinicCorner:[968,45],
  clinicNorth:[980,43],clinicNE:[1037,48],n15:[1047,49],northGate:northGate.center,northApron:northGate.world(0,-northGate.depth),
  // Aisle between the two rows of parked cars, opposite the short link
  // across the base of the triangle north of the dining hall.
  clinicParking:[lotX-lotWidth/2+3,lotZ],clinicCross:[1049,lotZ],clinicLink:[1065,lotZ],
  clinicDiagonal:[1063,58],clinicFork:[1081,70],
  // 东苑三路, the hospital approach, and the three transverse streets.
  faculty:[912,128],n6:[912,164.2],midWest:[913,201],n5:[912,239],n4:[910,cross],
  westLower:[909,south],southWest:[911,335],southTurn:[914,342],n3:[922,346],
  n10:[1000,346],southReturn:[1036,348],southCorner:[1044,346],n9:[1049,340],
  market:[marketSite[0],164.2],n7:[1050,164.2],eightWest:[1050,entry],
  n8:[1050,cross],east45:[1050,south],
  // East 8 entrance faces the cross street above East 3. The eastern
  // spine ends at East 4/5, not at the ring road.
  canteen:[1106,164.2],bend:[1160,164.2],dorm:[1158,entry],
  gardenWest:[1050,garden],gardenBay:[1068.5,garden],
  westBay:[1068.5,entry],eastBay:[1149,entry],walk:[1156,cross],eastLink45:[1154,south],
  // Diagonal service lane inside 大学城广工一路, curving back below East 1.
  kitchenNorth:[1109,90],kitchenNE:[1134,110],serviceBend:[1156,130],eastFork:[1180,154],eastEntry:northeastGate.center,
  northeastApron:northeastGate.world(0,-northeastGate.depth),
  eastBranch:[1176,cross],eastTip:[1255,cross],n14:[1233,entry],n13:[1273,252],loopNE:[1280,264],loopEast:[1284,276],
  loopJunction:[1283,286],loopSE:[1277,296],loopTurn:[1266,306],
  n12:[1255,south-2],loopSouth:[1190,south]
}

export const guanggongSecond='parkEntrance n2 westJunction westFence westSlope westEnd'.split(' ')
export const eastLanes=[
  [7.6,guanggongSecond.join(' '),'大学城广工二路'],
  [6,'westJunction eastWestGate n1'],[6,'n1 westMid n0 westUpper northBend northTurn northCorner northRise northCrest northFall n16'],
  [6,'n16 clinicWest clinicTurn clinicRise clinicCorner clinicNorth clinicNE n15'],
  [6,'northApron northGate n15 clinicCross n7'],
  [5.4,'clinicParking clinicCross clinicLink clinicFork'],
  [6,'westUpper faculty'],[5.4,'westMid midWest'],[6,'n1 n5'],
  [6,'n16 faculty n6 midWest n5 n4 westLower southWest southTurn n3 n10'],
  [6,'n10 southReturn southCorner n9 east45 n8 gardenWest eightWest n7'],
  [7.6,'n0 n6 market n7'],[9,'n7 canteen bend'],
  [6,'bend eastFork'],[northeastWidth,'eastFork eastEntry northeastApron'],
  [6,'bend dorm walk eastLink45'],
  // Short pull-ins either side of the pedestrian passage at East 8.
  [5.4,'gardenWest gardenBay'],[5.4,'eightWest westBay'],[5.4,'eastBay dorm'],[6,'dorm n14'],
  [6,'n4 n8'],[5.4,'n8 walk'],[6,'walk eastBranch eastTip loopJunction'],
  [5.4,'westLower east45 eastLink45'],
  [6,'n15 clinicDiagonal clinicFork kitchenNorth kitchenNE serviceBend eastFork n14 n13 loopNE loopEast loopJunction loopSE loopTurn n12 loopSouth eastLink45'],
  [9,'n10 under']
]

// Pavement destinations follow the slight westward drift of the lane.
export function eastApproach(z){
  const {dorm,walk,eastLink45}=eastNodes
  const [a,b]=z<=walk[1]?[dorm,walk]:[walk,eastLink45]
  if(z>eastLink45[1])return [[eastLink45[0],z],eastLink45]
  return [[a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]),z]]
}
