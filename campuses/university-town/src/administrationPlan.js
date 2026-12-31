// 临湖正面从花桥端到旗杆端共十跨。第九、十跨之间的柱轴也是穿楼车道的中线。
export const pierSpacing=8.72
export const axes=Array.from({length:11},(_,i)=>(i-4)*pierSpacing)
// 主楼前后各九根外柱，东侧车道和楼梯的四根柱由广场接续。
export const frontPiers=axes.slice(0,9)
export const rearPiers=frontPiers.toReversed()
export const adminDriveAxis=1207+axes[9]
export const lakeDoor={x:(axes[7]+axes[8])/2,z:10.26,half:1.54}
export const frontRooms=[
  [[3,4],[6,7]], [[1,5],[7,7]], [[1,5],[7,7]], [[1,9]],
  [[5,9]], [[7,10]], [[7,10]], []
]
// 四、五楼第九跨的端墙退到栏杆内侧，从旗杆端侧窗接到临湖窗。
export const lakeEndWall={x:axes[9]-.69,north:9.94,south:17.39,thickness:.24}
export const lakeAxis=(level,i)=>(level===4||level===5)&&i===9?lakeEndWall.x:axes[i]

export function lakeSuites(level){
  return frontRooms[level-1].map(([first,last])=>
    Array.from({length:last-first+2},(_,i)=>lakeAxis(level,first-1+i)))
}

// 图 03、05. The east end turns over the drive behind the free-standing
// piers. Its rear corner stops one bay short at the median. The middle
// opening on 2F/3F must clear both the lobby and the bridge to the north.
export const plazaWing={
  wall:axes[10]-.97,edge:axes[10],rearWall:axes[9]-1.46,
  back:-8.68,backEdge:-8.94,front:6.93,lowerFront:6.42,
  portal:[-4.33,2.05],door:axes[9]+.96
}

// 花桥端外柱间总长 35.44 m，按 1:1:2:1:1 分六等份。
export const flowerRoom={west:axes[0],back:-17.72,north:-13.9}
const pitch=-flowerRoom.back/3
export const flowerPierOffsets=[pitch,2*pitch]
const flowerPier=-2*pitch
// 一至八楼共用第二跨的折返梯，北侧留出东西向直廊。
const stairNorth=-8.68,stairSouth=-5.96
export const westStair={west:-32.6,east:-23.6,north:stairNorth,south:stairSouth,door:(stairNorth+stairSouth)/2,lane:.62}
// 六至八楼沿北侧窗墙接通楼梯和电梯厅，天井侧板边与西梯平台平齐。
export const upperCourt={west:-20.57,east:11.67,glass:-7.2,landing:stairSouth+1.31}
export const gardenEdges=[[-17,20.57],[-8,21.68],[11,20.68],[19.5,19.45],[27.8,20.94],[axes[9],20.54]]
// 五楼临湖房间上方的露台，在电梯厅一侧平接六楼外廊。
export const lakeTerrace={west:axes[4]-.42,east:axes[9],join:10.48,back:12.5,rim:gardenEdges.slice(2)}
// 按临湖外沿分段。东段整块铺到外廊内侧，西段止于五楼房间背面。
export function lakeTerraceSlabs(draw){
  const {west,east,back,join,rim}=lakeTerrace
  let start=west
  for(const [end,depth] of rim){
    if(start<upperCourt.east)draw(start,Math.min(end,upperCourt.east),back,depth)
    if(end>upperCourt.east)draw(Math.max(start,upperCourt.east),end,6.93,depth)
    start=end
  }
  draw(east,plazaWing.edge,6.93,join)
}
// 从花桥端看，第一跨右边就是第二根柱轴。入口、北廊与广场端共用同一条直线。
export const northHall={north:flowerRoom.north,south:flowerPier,axis:(flowerRoom.north+flowerPier)/2}
export const flowerEntry={axis:northHall.axis,pier:northHall.south,west:-34.6,east:westStair.west}
// 三楼梯厅只接到北廊，北廊另一侧是完整的第十跨。
export const westExit={left:-28.43,right:axes[1]-.14,front:-9.94}
export const flowerPassage={west:axes[1],back:-16.14}
export const annexWest=34.85
export const flowerCorner={edge:flowerRoom.west-.64,z:flowerRoom.north+.12,rail:.27}
export const flowerEdge=level=>level>=6?-37.15:-37.95

// 花桥端实拍，从综合楼往临湖端读。每段依次为起止 Z 和板边（或墙面）的 X。
// 二楼只收进中跨，三楼通廊，四楼在临湖侧倒数第二根柱后转折。
const endBay=[9.94,17.39,axes[0]]
const sideOffice=[westStair.north,-pitch,-33.3]
const rearInfill=[flowerRoom.back,flowerRoom.north,flowerRoom.west]
// Keep a turning space before the recessed 2F walk meets the south pier.
const turn2=pitch-2.12,turn4=2*pitch+1.58
const middleBay=[-pitch,pitch,-34.94]
export const recessPier={x:-31.1,z:0,diameter:.72}
function flowerGallery(runs,walls){
  return {back:runs[0][0],front:runs.at(-1)[1],runs,walls}
}
export const flowerGalleries={
  2:flowerGallery([[-20.9,-pitch,-37.95],[-pitch,turn2,-34.72],[turn2,18.9,-37.95]],
    [rearInfill,sideOffice,[-pitch,pitch,-28.56],[pitch,9.94,-34.94],[9.94,16.86,axes[0]]]),
  3:flowerGallery([[-18.81,21.25,-37.95]],
    [rearInfill,sideOffice,middleBay,[pitch,6.94,-33.24],endBay]),
  4:flowerGallery([[-20.02,flowerCorner.z,flowerCorner.edge],[flowerCorner.z,turn4,flowerEdge(4)],[turn4,21.42,-36.96]],
    [rearInfill,sideOffice,middleBay,[pitch,9.94,-34.94],endBay])
}

// 临湖三楼第六跨。按实拍在两根柱轴内各留一段挑板，中段退到柱后。
export const lakeRecess={west:axes[5]+1.64,east:axes[6]-1.64,back:flowerGalleries[3].front-5.5}

// The shaft straddles the rear slab and both parts of the west gallery.
// Use the same opening for the structural floor and the ceiling below it.
export function outsideWestStair(draw,x1,x2,z1,z2){
  const {west,east,north,south}=westStair
  const a=Math.max(x1,west),b=Math.min(x2,east),c=Math.max(z1,north),d=Math.min(z2,south)
  if(a>=b||c>=d)return draw(x1,x2,z1,z2)
  if(x1<a)draw(x1,a,z1,z2)
  if(b<x2)draw(b,x2,z1,z2)
  if(z1<c)draw(a,b,z1,c)
  if(d<z2)draw(a,b,d,z2)
}

// 从综合楼朝南看，照片从左往右编号。1 号跨在车道上，由广场已有的两排柱支撑。
// 北面沿用临湖柱网，窗墙、房间隔墙和挑空共用同一组边界。
export const rearAxes=axes.toReversed()
export function rearBay(number){
  const left=rearAxes[number],right=rearAxes[number-1]
  return {left,right,center:(left+right)/2}
}
// 从花桥端往旗杆端数，二至四层天桥共用第 7、8 根柱之间的中线。
export const bridgeBay=rearBay(4)
// 北门与桥面同轴，进门接北廊，东西两侧保留窗墙。
export const northDoor={left:bridgeBay.center-2.1,right:bridgeBay.center+2.1,back:-14.82}
// 挑空层的护栏在通道北缘，避免横穿北廊。
export const loggiaDepth=-northHall.north+.32
export const loggiaEdge=20.72
export const upperLoggia=level=>level===5||level===6
export function rearVoid(level){
  if(level===2||level===3)return [rearBay(8).left,rearBay(8).right]
  if(upperLoggia(level))return [rearBay(7).left,rearBay(6).right]
}

// 男女卫生间各占一跨，五、六楼同时向花桥端移两跨，避开挑空。
export const washroomOffset=level=>upperLoggia(level)?axes[2]:axes[4]
