import {archHalfWidth,stoneArch} from './stoneArchPlan.js'

// North-up survey of 图书馆周围.png. The western inlet, planted spit and
// eastern cove are one continuous shoreline. The paths meet the bridges
// at their abutments so render, collision, radar and routing can agree.
export const libraryShore=[
  [1008,717],[1027,717],[1027,738],[1029,749],[1034,762],[1040,771],
  [1045,779],[1052,786],[1061,791],[1073,795],[1085,799],[1096,802],
  [1104,807],[1111,814],[1121,823],[1131,831],[1138,840],[1145,848],
  [1151,852],[1158,854],[1165,853],[1170,850],[1172,846],[1172,840],
  [1169,830],[1165,819],[1161,808],[1158,797],[1157,790],[1158,785],
  [1161,782],[1165,781],[1170,781.5],[1176,784.5],[1183,793],[1189,803],
  [1194,813],[1203,820],[1214,826],[1224,833],[1228,853],[1230,884],[1230,957]
]
export const forestShore=[
  [1109,881],[1114,860],[1113,850],[1110,839],[1102,831],[1090,826],
  [1072,821],[1055,814],[1039,806],[1027,797],[1017,785],[1011,772],
  [1008,758],[1007,739]
]
// The stone apron in front of the two south stairs splits into two
// approaches. Each one has a flush upper end and a short flight at the lake.
export const lakeSteps=[
  {x:1094.55,z:783.5,endX:1092.15,end:794.2,width:5.85,level:790,count:4,tread:.43,rise:.135,pad:3.2},
  {x:1114.85,z:786,endX:1115,end:805.2,width:10.25,level:797.6,count:6,tread:.45,rise:.14,pad:5}
]
const [short,long]=lakeSteps
const westLanding=[short.x,780.6],southLanding=[long.x,780.6],shoreJunction=[long.endX,808.4]
export function lakeStepCentre(s,z){
  return s.x+(s.endX-s.x)*Math.max(0,Math.min(1,(z-s.z)/(s.level-s.z)))
}
export function atLakeSteps(x,z){
  return lakeSteps.some(s=>z>=s.z&&z<=s.end+s.pad&&Math.abs(x-lakeStepCentre(s,z))<=s.width/2+.35)
}
// The broad break between the two groves meets the bank southeast of the
// bridge. The narrower walk along the bridge axis reaches the west plaza.
export const grovePath=[[1072,767],[1054,782]]
export const groveWidth=5.8
const [[px,pz],[bx,bz]]=grovePath
const length=Math.hypot(bx-px,bz-pz),dx=(bx-px)/length,dz=(bz-pz)/length
export const groveFrame={length,yaw:Math.atan2(dx,dz)}
export function groveLocal(x,z){
  return [(x-px)*dz-(z-pz)*dx,(x-px)*dx+(z-pz)*dz]
}
export function onGrovePath(x,z,pad=0){
  const gap=groveWidth/2+pad
  if(x<bx-gap-1||x>px+gap||z<pz-gap||z>bz+gap+1)return false
  const [side,along]=groveLocal(x,z)
  return Math.abs(side)<=gap&&along>=-pad&&along<=length+1.22+pad
}
export const westTurn=[1062.85,758.4]
const bridgeExit=[1046.5,767.594]
// Both crossings are footpaths. No stretch here forms a vehicle lane.
export const gardenTrails=[
  [[1000,792],[1012,787],[1044,769],bridgeExit,westTurn,grovePath[0],[1078,776],westLanding,southLanding],
  [southLanding,shoreJunction,[1129,817.4],[1132,824],[1107,849],[1084,837],[1045,819],[1012,802],[1000,792]]
]
// The two bottom landings also connect around the outside of the lawn.
export const shoreLink=[westLanding,[short.endX,796.3],[1099,799.8],[1105,804.1],[1109,807.7],shoreJunction]
export const groveBank=[bridgeExit,[1046.75,771.3],[1049.25,776.45],grovePath[1],
  [1060.7,786.4],[1072,791.1],[1083.6,794.8],shoreLink[1]]
export const gardenBridges=[gardenTrails[0].slice(1,3),gardenTrails[1].slice(3,5)]
export const bridgeHalf=archHalfWidth
// The trail anchors include the level approaches. End the raised decks
// and their rails at the water so walkers can pass across all four ends.
const approaches=[
  [5,4,'图书馆西侧石拱桥',4.08],
  [5.6,5.55,'图书馆湖畔花园石拱桥',3.92]
]
export const bridgeFrame=gardenBridges.map(([[x,z],[u,v]],i)=>{
  const span=Math.hypot(u-x,v-z),dx=(u-x)/span,dz=(v-z)/span
  const [start,end,name,rise]=approaches[i]
  const a=x+dx*start,b=z+dz*start
  const arch=stoneArch(name,[a,b,.064],[u-dx*end,v-dz*end,.064],rise)
  return {x:a,z:b,length:2*arch.half,dx,dz,arch}
})
export const gardenArches=bridgeFrame.map(b=>b.arch)
export function gardenBridge(x,z,pad=0,apron=0){
  if(x<1009||x>1136||z<766||z>853)return
  for(const arch of gardenArches){
    const t=arch.along(x,z),side=arch.side(x,z)
    if(Math.abs(t)>arch.half+apron||Math.abs(side)>bridgeHalf+pad)continue
    return {side,height:arch.deck(Math.max(-arch.half,Math.min(arch.half,t)))}
  }
}

// The projecting landing ends at the square head of the western inlet.
// The apron narrows behind the west stair and widens in front of the south.
export const libraryPlaza=[
  [1002,679],[1096,679],[1103,672],[1137,672],[1144,679],[1239,679],[1239,754],
  [1191,754],[1177,756],[1166,766],[1152,774],[1136,780],[1120,786],[1109.7,786],
  [1097.5,783.5],[1091.6,783.5],[1080,781],[1072,774],[1063,760],
  [1054,744],[1030,744],[1030,714],[1002,714]
]
// The field-side walk widens into a landing above the western inlet.
// The stair runs east towards the lake, across the line of the footpath.
export const shoreSteps={west:995,crest:1001,foot:1004,north:728,south:752,base:.14,count:8,rise:.155}
const {crest,foot,north,south,base,count,rise}=shoreSteps
export const palmWalk=[[1000,654],[1000,709],[999,north],[999,south],[1000.8,774],[1000,792]]
// The two shore segments on either side of the bend at the water's edge.
export function shoreEdge(z){
  const [x0,z0]=forestShore.at(-1)
  const [x1,z1]=z<z0?libraryShore[0]:forestShore.at(-2)
  return x0+(x1-x0)*(z-z0)/(z1-z0)
}
export function shoreLevel(x,z){
  // Ease the path up at both ends. A continuous incline under the stone
  // treads lets a walker cross the entire flight without camera jolts.
  if(x<shoreSteps.west-2||x>=1007.5)return 0
  const t=Math.min(1,(z-north+11)/11,(south+11-z)/11)
  if(t<=0)return 0
  const run=Math.max(0,Math.min(1,(foot-x)/(foot-crest)))
  // Sink the last metre of the grass mesh under the granite curb.
  const rim=Math.min(1,1007.5-x)
  return (base+count*rise*run)*t*t*(3-2*t)*rim
}
export const lakeWalk=[shoreJunction,[1124,812.5],[1136,819],[1144,831],[1152,841],[1160,846],
  [1166,843],[1164,832],[1159,821],[1155,808],[1152,797],[1148,785],[1148,774]]
