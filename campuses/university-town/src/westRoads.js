import {northwestGate} from './campusGates.js'

// North-up plan. The west road runs between the tennis fence (482) and
// the gym deck (492) on a single axis up to the south junction.
export const stadium={x:297,z:601,radius:83}
// East forecourt, in campus coordinates. Keep the two parked coaches
// clear of the drivable centre lines and use their actual footprints.
export const cricketCoaches=[[393,618,2.5,10.9],[398.35,631,2.5,10.9]]
export const cricketShed=[382,653,6.4,10]
export const cricketPalms=[
  [395,594,.68],[397,596,.87],[394,599,.82],[394,605,.71],
  [395.6,612,.66],[388,629,.93],[391,632,.7],[386,635,.83],
  [385,636,.65],[393,649,.83],[393.6,654,.7]
]
const oval=Array.from({length:40},(_,i)=>{
  const t=i*Math.PI/20
  return [stadium.x+90*Math.sin(t),stadium.z-90*Math.cos(t)]
})
const x=487
export const nantingGate={x:476,z:706,half:4}
const {x:gateX,z,half}=nantingGate
const gateEast=[gateX+half,z],gateWest=[gateX-half,z],streetEast=[212,712],streetWest=[193,716]
export const southFence=[
  [779,765],[672,743],[570,721],gateEast,gateWest,[398,693],[365,692],[324,701],[272,701],streetEast,streetWest
]
// Follow the outside of the sports fence. Match the tangent of the
// existing eastbound street, then run south just west of the wall.
const villageEnd=[760,778],villageEast=[672,759]
const heading=Math.atan2(villageEnd[1]-villageEast[1],villageEnd[0]-villageEast[0])
const villageTurn=Object.fromEntries(Array.from({length:14},(_,i)=>{
  const a=heading+(Math.PI/2+.065-heading)*(i+1)/14
  return ['villageTurn'+i,[villageEnd[0]+58*(Math.sin(a)-Math.sin(heading)),
    villageEnd[1]+58*(Math.cos(heading)-Math.cos(a))]]
}))
export const villageRoute='villageWest villageCurve villageBend villageTop village villageLane villageEast villageEnd '+
  Object.keys(villageTurn).join(' ')+' villageWall villageEase villageSlope villageApproach ringNanting'
// One third of the way from outerGrove to outerPool. The last straight
// meets both carriageways at right angles (the ring rises 3 m per 11 m).
export const nantingJunction=[729+2/3,1216]
const villageApproach=z=>[nantingJunction[0]+(nantingJunction[1]-z)*3/11,z]
export const westNodes={
  ...Object.fromEntries(oval.map((p,i)=>['oval'+i,p])),
  // Two separate spurs from the oval road flank the palm island. The
  // parallel drives loop back south of the two long lawns.
  cricketBend:[404,576],cricketTurn:[407,573],
  cricketCross:[404,oval[9][1]],cricketNE:[421,oval[9][1]],
  cricketFork:[404,oval[13][1]],cricketSW:[404,658],cricketSE:[421,658],
  // The western part of the divided city road meets the existing viaduct.
  outerWest:[163,501],cricketExit:[266,449],outerRise:[310,424],
  outerBend:[352,402],outerCurve:[397,384],outerEast:[440,372],outerJoin:[480,366],
  northwestTurn:[460,369],northwestGate:northwestGate.center,
  canalRoad:[19,321],westSide:[42,378],westGate:[104,463],w10:[198,695],
  // 环教北路 bends into 环教西路, ending at 环教南路.
  west:[504,409],north:[626,405],ring:[755,422],northBendWest:[922,446],
  // A short arc turns southwest and becomes tangent to the straight.
  westTurn:[498,412],westArc:[493,415.5],westKnee:[489.5,420],
  westEase:[487.6,425],w7:[x,431],w8:[x,573],groveMid:[x,616],
  w9:[x,691.2],groveWest:[513,695.3],
  // Swing southwest at the junction and straighten between the open leaves.
  gateEntry:[483.5,694],gateBend:[480.2,696.8],gateShoulder:[478,699],
  gateAlign:[476.6,701.1],gateStraight:[gateX,703.4],
  nanting:[gateX,z],gateRun:[gateX,709],gateArc:[476.2,712],
  gateEase:[476.9,715.5],village:[478,719.5],villageTop:[365,704],villageBend:[325,712],
  villageCurve:[273,713],villageWest:[202,728],villageLane:[513,726],
  villageEast,villageEnd,...villageTurn,
  villageWall:[798,952],villageEase:[795,976],villageSlope:villageApproach(1000),villageApproach:villageApproach(1162),
  gymNorth:[658,409],gym2:[658,558],gym:[629,558],gym3:[570,558],pool:[570,612],poolEast:[672,612],
  nTrack:[796,429],stand:[796,532],track:[796,587]
}
const ringRoute=oval.map((_,i)=>'oval'+i).join(' ')+' oval0'
export const outerRoute='outerWest cricketExit outerRise outerBend outerCurve outerEast northwestTurn outerJoin'
export const westRoute='west westTurn westArc westKnee westEase w7 w8 groveMid w9'
export const gateApproach='gateEntry gateBend gateShoulder gateAlign gateStraight'
export const gateRoute='nanting gateRun gateArc gateEase village'
export const westLanes=[
  [7.6,'northwestTurn northwestGate west'],
  [5.8,ringRoute],[5.8,'cricketExit oval39'],
  [5.2,'oval9 cricketCross cricketNE cricketSE cricketSW cricketFork oval13'],
  [5.2,'cricketFork cricketCross cricketBend cricketTurn w8'],
  [5.8,westRoute,'环教西路'],
  [7.6,'west north gymNorth ring nTrack northBendWest art'],
  [5.2,'w9 '+gateApproach+' '+gateRoute],[7.6,villageRoute,'南亭村大街'],
  // Retain access to the covered drive and the track, with a narrower
  // profile than the through roads.
  [5.8,'gymNorth gym2 gym gym3'],[5.8,'pool southC'],[5.8,'nTrack stand track']
]
// Footpath from the branch east of the road to the volleyball courts.
export const grovePath=[westNodes.w8,[499,576],[511,587],[513,598],[513,616],[507,639],[507,671],[513,684],westNodes.groveWest]

// The southern fence ends at the kerb of 广美路. Farther east its
// only opening is the pair of posts at the end of 环教西路.
export function openFence(a,b){
  return a===gateEast&&b===gateWest||a===streetEast&&b===streetWest
}
export function gateObstacle(px,pz,r){
  const offset=Math.abs(px-gateX),dz=pz-z
  if(Math.abs(dz)<.78+r&&Math.abs(offset-half)<.61+r)return true
  if(dz> -3.5-r&&dz<0&&Math.abs(offset-(half-.4))<.12+r)return true
  if(offset<half||offset>half+7.3+r)return false
  const slope=px>gateX?1/6:-11/62
  return Math.abs(dz-(offset-half)*slope)<.38+r
}

// The two blue pads sit on opposite sides of the wooded walk.
export const groveBasket=[454,604,34,54,'南亭门篮球场']
export const groveVolley=[536,658,48,44,'排球场']
// Ring walk in the trees, reached by the short spur opposite the baskets.
const loop=Array.from({length:24},(_,i)=>{
  const a=i*Math.PI/12
  return [537-17*Math.cos(a),612+17*Math.sin(a)]
})
export const groveWalks=[
  [...loop,loop[0]],
  [[x,549],[494,549]],[[x,637],[464,637]],
  [[513,590],[560,590],[564,598]],[[513,684],[570,684]],
  [westNodes.cricketNE,[434,oval[9][1]],[434,658],westNodes.cricketSE],
  [[434,612],[437,612]],
  [[434,658],[444,658],[444,637],[464,637],[464,672],[444,672],[444,658]],
  [[444,654],[464,654]],[[454,631],[454,637]],
  [[464,672],[x,672],[504,684],[513,684]],
  [westNodes.groveMid,[513,616],loop[0]],
  [[507,658],[512,658]],[[560,658],[570,660]]
]
