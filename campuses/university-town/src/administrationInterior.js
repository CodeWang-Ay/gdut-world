import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {administrationFloors as floors,administrationRoofHeight,gardenEdges,gardenTrees,gardenPiers,gardenBay,terraceBeds,upperFront} from './administration.js'
import {waterfront} from './administrationWaterfront.js'
import {axes,bridgeBay,lakeEndWall,lakeRecess,lakeTerrace,flowerPierOffsets,flowerCorner,flowerEntry,flowerRoom,flowerEdge,flowerGalleries,westExit,northHall,lakeDoor,loggiaDepth,loggiaEdge,northDoor,pierSpacing,plazaWing,rearPiers,rearVoid,recessPier,upperCourt,westStair,outsideWestStair,washroomOffset} from './administrationPlan.js'
import {floorBays,roomAt,bayPassage} from './administrationBays.js'
import {furnishBays,furnishEndRoom} from './administrationSuites.js'
import {buildAdministrationOffice,officeTitles} from './administrationOffices.js'
import {buildAdministrationWashrooms,washroomZ} from './administrationWashrooms.js'
import {buildAdministrationStairs} from './administrationStairs.js'
import {buildAdministrationLift} from './administrationLift.js'

const X=1207,Z=1070,half=Math.PI/2,pi=Math.PI
const teal=0x1b5052,stone=0xe6decd,trim=0xb78d52,oak=0xa6744e
const names=['一','二','三','四','五','六','七','八']
const number=y=>floors.findIndex(base=>Math.abs(base-y)<.015)
const format=i=>names[i]+'楼'
const levelAt=y=>floors.reduce((a,b,i)=>Math.abs(b-y)<Math.abs(floors[a]-y)?i:a,0)
function inStair(x,z,y){
  if(!(y>=floors[0]&&y<=floors.at(-1)))return false
  const {west,east,north,south}=westStair
  return x>=west&&x<=east&&z>=north&&z<=south
}
const inOffice=(i,x,z)=>x>18.5&&x<32.5&&z< -3.35&&z>(i===0?-14.58:northHall.south)
const atLift=(x,z)=>x>16.14&&x<21.33&&Math.abs(z)<2.42
const lakeEntry=i=>i>=1&&i<=3
const atNorthDoor=(x,r=0)=>x>northDoor.left+r&&x<northDoor.right-r
const [loggiaWest,loggiaEast]=rearVoid(5)
const onRearTerrace=(x,z)=>x>loggiaWest&&x<loggiaEast&&z>=-loggiaEdge&&z< -loggiaDepth
// The outer rail runs from the stair landing to the east wing, then turns south.
const overGarden=(x,z,margin=0)=>x<upperCourt.east+margin&&
  z>upperCourt.landing-margin
const inFlowerPassage=(level,x,z)=>level>=2&&x>=flowerEdge(level)&&x<westStair.east&&
  z>=northHall.north&&z<=northHall.south

const seventh=code=>floorBays(7).find(r=>r.code===code)
export const administrationStarts={
  'admin-sign':[0,axes[9]-6,33,-.12,.395,'临湖题字',true],
  'admin-entry':[1,lakeDoor.x,19.1,0,.015,'一楼临湖入口'],
  'admin-bays':[2,floorBays(2)[0].x,7.88,pi,.204,'二楼临湖房间',true],
  'admin-inside':[2,20.9,0,half,-.038,'二楼电梯厅'],
  'admin-reimburse':[4,25.5,-5.38,.36,-.045,'四楼财务报销大厅'],
  'admin-president':[6,24.5,-5.4,.61,-.065,'六楼校长办公室'],
  'admin-702':[7,seventh('702').x-3.265,seventh('702').z+1.42,-1.783,-.072,'702 会议室',true],
  'admin-707':[7,seventh('707').x-2.875,seventh('707').z-seventh('707').depth/2,-half,-.121,'707 接待室',true],
  'admin-monitor':[8,24.5,-5.4,.61,-.065,'八楼监控室'],
  'admin-stairs':[2,-24.6,westStair.door-westStair.lane,half,.19,'西侧消防楼梯',true],
  'admin-transfer':[5,-22.1,westStair.door,half,-.075,'五楼西梯入口',true],
  'admin-upper-stairs':[5,-24.6,westStair.door-westStair.lane,half,.29,'五楼北侧消防楼梯',true],
  'admin-wc':[4,8.23,northHall.axis,1.18,-.053,'四楼卫生间'],
  'admin-garden':[5,-4,14.45,-1.82,-.055,'五楼露台花园'],
  'admin-loggia':[5,1.5,-16.15,pi,.21,'五楼北侧挑空露台',true],
  'admin-west-passage':[5,-33.2,flowerEntry.axis,-half,-.04,'五楼花桥端过道',true],
  'admin-north-walk':[1,-36,-18.91,-half,-.04,'一楼临水弧形平台',true],
  'admin-atrium':[2,-18.85,8.34,-1.46,-.045,'二楼中庭回廊']
}
export function administrationStart(key){
  const [level,x,z,yaw,pitch,title,firstPerson=false]=administrationStarts[key]
  return {area:'campus',ground:level===0?0:floors[level-1],x:X+x,z:Z+z,yaw,pitch,firstPerson,label:'行政楼 · '+title}
}

function passageFinish(k,level,y,h){
  const {axis,north,south}=northHall
  const start=flowerEntry.west,end=32.55
  // Carry the entrance reveal past the stairwell. The 3F landing has a
  // side opening opposite the north exit, without a step in the wall line.
  const {west,east}=westStair
  k.box(0x8a7a67,(start+west)/2,y+.094,south-.008,west-start,.15,.025)
  const spans=level===3?[[west,westExit.left],[westExit.right,east]]:[[west,east]]
  for(const [a,b] of spans){
    const mid=(a+b)/2
    k.box(0xe5dac8,mid,y+h/2,south+.07,b-a,h,.14)
    k.solid(mid,south+.07,b-a,.14,level)
    k.box(0x8a7a67,mid,y+.094,south-.008,b-a,.15,.025)
    const n=Math.ceil((b-a)/1.5)
    for(let j=1;j<n;j++)k.box(0xc8bda9,a+j*(b-a)/n,y+h/2,south,.016,h,.008)
  }
  // On 3F the old landing is still reached from the east, behind this wall.
  const depth=(level===3?westExit.front:westStair.north)-south-.14
  k.box(stone,east-.07,y+h/2,south+.14+depth/2,.14,h,depth)
  k.solid(east-.07,south+.14+depth/2,.14,depth,level)
  // The soffit, lights and brass strips continue without a lateral step.
  k.box(0xada393,(start+end)/2,y+h-.09,axis,end-start,.05,south-north)
  for(const z of [north+.18,south-.18])
    k.box(trim,(start+end)/2,y+.019,z,end-start,.008,.036)
  for(let x=start+1.65;x<end-.7;x+=3.95){
    k.box(0xaaa297,x,y+h-.13,axis,1.42,.04,.28)
    k.box(0xfff5da,x,y+h-.16,axis,1.34,.02,.22)
  }
}

// The court is open all the way down to the lake. The soffits are split
// at the stairwell, lift and court, just like the structural slabs.
function structure(k,i,y,h){
  const {box:b,sign}=k
  const entry=i===1||i===2
  const wall=(x,z,w,d,c=stone)=>b(c,x,y+h/2,z,w,h,d)
  const cap=(x1,x2,z1,z2)=>{
    b(0xf9f4e8,(x1+x2)/2,y+h-.034,(z1+z2)/2,x2-x1,.066,z2-z1)
  }
  const ceiling=(a,b,z)=>outsideWestStair(cap,a,b,z,-6.93)
  if(i===1||i===4){
    const [a,b]=rearVoid(i+1)
    ceiling(-28.5,a,-14.7)
    ceiling(a,b,-loggiaDepth)
    ceiling(b,32.66,-14.7)
  }else ceiling(-28.5,32.66,-14.7)
  outsideWestStair(cap,-28.5,i===7?westStair.east:upperCourt.west,-6.93,i>=4?upperCourt.landing:6.93)
  cap(11.67,32.65,-6.93,-2.15)
  cap(16.1,32.65,-2.15,2.15)
  cap(11.67,32.65,2.15,6.93)
  if(i<4)cap(-26.99,i===0?32.7:17.2,6.93,9.86)
  // Limestone piers and dark glass set in brass channels. Glazing is
  // double faced so the mullions and blinds are visible from the rooms.
  function glass(a,v,length,alongX,n=Math.ceil(length/1.43),joined=false){
    const step=length/n
    const piece=(u,t,w,height,d,c)=>{
      if(alongX)b(c,u,y+t,v,w,height,d)
      else b(c,v,y+t,u,d,height,w)
    }
    const mid=a+length/2
    piece(mid,.29,length,.58,.16,stone)
    piece(mid,.6,length,.054,.19,trim)
    piece(mid,h-.18,length,.36,.134,stone)
    piece(mid,1.89,length,.047,.093,0x25414a)
    for(let j=0;j<=n;j++){
      const u=a+j*step
      if(j||!joined)piece(u,h/2,.062,h,.109,0x263d43)
      if(j<n)piece(u+step/2,(h+.2)/2,step-.03,h-.82,.055,j%3?0x83a6b1:0xa6bdc1)
    }
  }
  // Use one shared mullion between the bridge bay and the east return.
  if(lakeEntry(i)){
    glass(bridgeBay.left,-14.659,northDoor.left-bridgeBay.left,true,2)
    glass(northDoor.right,-14.659,bridgeBay.right-northDoor.right,true,2)
  }else glass(bridgeBay.left,-14.659,pierSpacing,true,8)
  glass(bridgeBay.right,-14.659,32.62-bridgeBay.right,true,6,true)
  if(i<3)glass(-14.65,32.636,i===0?21.47:12.6,false)
  else{
    glass(-14.65,32.636,northHall.north+14.65,false)
    glass(northHall.south,32.636,-2.05-northHall.south,false)
  }
  if(i>0&&i<5)glass(2.05,32.636,4.77,false)
  if(i===7)glass(1.34,32.636,5.48,false)
  const wcX=washroomOffset(i+1),wcBack=washroomZ(i+1,-14.64)
  wall(wcX,wcBack,pierSpacing*2,.15)
  if(i>0)cap(wcX-pierSpacing,wcX+pierSpacing,wcBack,-14.7)
  if(i<4){
    wall(-23.94,6.4,1.03,2)
    wall(-25.24,7.34,3.65,.18)
  }
  if(i>=1)passageFinish(k,i+1,y,h)
  if(i===0){
    // Mount the direction sign on the wall at the turn into the lobby.
    b(0x244646,lakeDoor.x,y+1.76,6.924,2.52,.49,.065)
    sign(lakeDoor.x,y+1.76,6.964,2.46,.46,0,'←　电梯厅','LIFT LOBBY')
    wall(32.64,8.52,.16,3.48)
    wall(27,10.26,1.67,.18)
    sign(-27.04,y+2.65,10.05,2.28,.43,-half,'行政楼　1F','LAKESIDE ENTRY')
  }
  if(lakeEntry(i)){
    const {left,right}=northDoor,x=(left+right)/2,w=right-left
    // Stop the jambs at the north hall, clear of the office opposite.
    const z=(northHall.north+northDoor.back)/2,depth=northHall.north-northDoor.back
    for(const u of [left-.07,right+.07]){
      wall(u,z,.14,depth)
      k.solid(u,z,.14,depth,i+1)
    }
    b(stone,x,y+(h+2.36)/2,-14.64,w,h-2.36,.32)
    sign(x,y+2.6,-14.396,w-.15,.446,0,'跨湖天桥 ↑','综合楼　·　'+(i+1)+'F')
    b(teal,x,y+2.62,-14.46,w,.54,.07)
    b(teal,x,y+2.64,-14.84,w,.53,.11)
    sign(x,y+2.64,-14.909,w-.15,.5,pi,'行政楼　'+(i+1)+'F','电梯厅　→','#164d50')
  }
  // Side light and door between the outside gallery and the main hall.
  if(entry){
    for(const s of [-1,1]){
      wall(32.58,1.91*s,.28,.22,teal)
      if(i===1)wall(33.62,1.798*s,1.95,.124,0x8d694e)
    }
    b(teal,32.53,y+h/2+1.21,0,.31,h-2.42,3.74)
    sign(32.35,y+2.685,0,3.19,.441,-half,i===1?'东门　↑　南门广场':'东廊　↑　综合楼','EXIT','#215a50')
    sign(32.715,y+2.685,0,3.19,.441,half,'行政楼　'+(i+1)+'F','ADMINISTRATION')
  }
  if(i<5)wall(25.2,6.81,14.62,.16,0xdecfba)
  // Atrium parapets on the water level. On the other levels the rail
  // sets already belong to the exterior.
  if(i===0){
    for(const s of [-1,1]){
      for(const lift of [.31,.6,.89,1.15]){
        b(0xe9e1ce,-4.45,y+lift,7.19*s,32.68,.055,.063)
        b(0xe9e1ce,-4.45+16.33*s,y+lift,0,.062,.055,14.39)
      }
      for(let j=0;j<=16;j++)b(teal,-20.78+j*2.04,y+.56,7.19*s,.065,1.13,.065)
      for(let j=0;j<=7;j++)b(teal,-4.45+16.33*s,y+.56,-7.19+j*2.05,.065,1.13,.065)
    }
  }
  if(i===3||i===4){
    // Include the side window adjoining the end wall.
    const {x,south,thickness}=lakeEndWall
    k.solid(x,(plazaWing.front+south)/2,thickness,south-plazaWing.front,i+1)
  }
  if(i===4){
    const left=18.4,right=gardenBay.right
    for(const h of [.36,.62,.88,1.15])b(stone,(left+right)/2,y+h,9.55,right-left,.063,.063)
    for(let x=left;x<=right;x+=1.52)b(teal,x,y+.57,9.55,.068,1.14,.068)
  }
}

function furnish(k,i,y,h){
  const {box:b,cyl,ell,sign,solid,shadow}=k
  const shade=i===5?0x74452e:teal,bg=i===5?'#69402b':'#164d50'
  // Warm stone flooring, brass guide lines and flush perimeter lighting.
  function tiles(x1,x2,z1,z2){
    const w=x2-x1,d=z2-z1,x=(x1+x2)/2,z=(z1+z2)/2
    b(0xe2daca,x,y+.007,z,w,.014,d)
    for(let j=1;j<Math.ceil(w/1.26);j++)b(0xb2aa9b,x1+j*1.26,y+.015,z,.014,.002,d)
    for(let j=1;j<Math.ceil(d/1.26);j++)b(0xb2aa9b,x,y+.015,z1+j*1.26,w,.002,.014)
  }
  if(i>0){
    tiles(flowerEntry.west,32.55,northHall.north,northHall.south)
    tiles(westStair.east,18.4,northHall.south,-7.25)
  }else tiles(westStair.east,18.51,-9.69,-7.25)
  tiles(-23.38,-20.83,-7.25,i>=5?upperCourt.landing:7.25)
  if(i<5)tiles(-23.38,12.01,7.25,9.48)
  tiles(12.01,16.1,2.16,9.48)
  tiles(12.01,16.1,-7.25,-2.16)
  tiles(16.11,18.5,-7.25,9.48)
  tiles(18.5,32.55,-3.35,6.72)
  if(i===0)tiles(18.5,32.55,7.25,10.18)
  b(trim,24.33,y+.019,1.59,16.3,.007,.048)
  b(trim,24.33,y+.019,-1.59,16.3,.007,.048)
  for(const x of [17.64,21.55,25.48,29.43,31.92]){
    b(0xb6aa98,x,y+h-.09,0,.58,.078,5.92)
    b(0xfff6cf,x,y+h-.137,0,.41,.022,5.7)
  }
  for(const x of [-21.9,17.4])for(const z of [-6.6,-3.3,0,3.3,6.6]){
    if(i>=4&&x<0&&(i===7||z>upperCourt.landing))continue
    b(trim,x,y+h-.106,z,1.28,.083,.32)
    b(0xfff7d6,x,y+h-.15,z,1.15,.024,.23)
  }
  for(let j=0;j<10;j++){
    const x=-20.8+j*3.95
    if(i===0)b(0xfff6d5,x,y+h-.091,-9.22,1.64,.043,.33)
    if(i<4)b(0xfff6d5,x,y+h-.091,8.44,1.64,.043,.33)
  }
  // A recessed seating bay on the south side keeps the path to the
  // lift, the office entrance and both return corridors unobstructed.
  function plant(x,z){
    shadow(x,y+.024,z,1.3,1.3)
    cyl(0xb69c7b,x,y+.33,z,.63,.66,.63)
    cyl(0xf3ecd9,x,y+.44,z,.65,.49,.65)
    cyl(0x513828,x,y+.684,z,.58,.026,.58)
    for(let j=0;j<16;j++){
      const a=j*2.4,d=.08+j*.019
      ell([0x356144,0x4e8054,0x83a054][j%3],x+d*Math.sin(a),y+1.04+.4*(j%4)/3,z+d*Math.cos(a),.18,.92,.25,a,.68)
    }
    solid(x,z,.81,.81)
  }
  if(i<5){
    for(const x of [19.6,31.46])plant(x,5.75)
    for(const x of [22.34,28.52]){
      shadow(x,y+.024,5.56,4.6,1.52)
      b(oak,x,y+.265,5.56,3.8,.37,1)
      b(shade,x,y+.753,5.94,3.77,.727,.24)
      for(let j=-1;j<=1;j++)b(0x5a8580,x+1.24*j,y+.5,5.42,1.19,.19,.8)
      solid(x,5.56,3.82,1.03)
      b(oak,x,y+.41,4.025,2.18,.092,.68)
      for(const d of [-.88,.88])b(0x424a46,x+d,y+.21,4.025,.07,.42,.57)
      b(0xf1e8ce,x,y+.48,4.025,.54,.06,.39,.1)
      solid(x,4.025,2.2,.71)
    }
    for(let j=0;j<65;j++)b(j%2?0xa97c53:0xb98f6a,18.88+.205*j,y+h/2,6.65,.156,h-.12,.124)
    b(shade,25.5,y+1.87,6.48,6.1,1.23,.18)
    sign(25.5,y+1.87,6.373,5.95,1.085,pi,'广东工业大学','GUANGDONG UNIVERSITY OF TECHNOLOGY',bg)
    b(trim,25.5,y+1.221,6.45,6.09,.046,.161)
  }
  // Keep wayfinding above the passage, clear of the new office doors.
  const directions=[[-3.17,'卫生间 · 消防楼梯 ↑','北廊向西'],i>=5?[3.17,'临湖阳台  ↑','原路返回电梯厅']:[3.17,'临湖走廊 ↑','沿中庭向南']]
  for(const [z,label,caption] of directions){
    const a=z<0?0:pi
    b(shade,17.76,y+h-.37,z,2.91,.51,.11)
    sign(17.76,y+h-.37,z+(z<0?.066:-.066),2.85,.465,a,label,caption,bg)
  }
  // Directions visible from the approach to the elevator.
  for(const s of [-1,1]){
    b(shade,20.8,y+h-.356,s*1.462,.19,.55,2.866)
    sign(20.903,y+h-.356,s*1.462,2.822,.51,half,s<0?'卫生间　→':'消防楼梯　→','',bg)
  }
  sign(20.695,y+h-.356,0,3.35,.45,-half,officeTitles[i]+'　↖','',bg)
}

const atPlazaPier=(x,z,r)=>Math.hypot(x-35.52,z-10.9)<.55+r||Math.hypot(x-axes[9],z-9.55)<.64+r

// The sixth bay opens off the 3F corridor. The two short arms end at the
// piers, where the rail turns across the narrow gaps beside the planters.
const inBalconyBay=(level,x,z)=>level===3&&z>9.94&&x>axes[5]&&x<axes[6]
function balconyWalk(x,z,r=0){
  const {west,east,back}=lakeRecess
  const rail=flowerCorner.rail+.05+r
  const side=Math.min(x-axes[5],axes[6]-x)
  if(side<=.13+r||z>=waterfront.pierZ-.05-r)return false
  if(Math.hypot(side,z-waterfront.pierZ)<=waterfront.diameter/2+r)return false
  return z<back-rail||x<west-rail||x>east+rail
}

// The 6F gallery and the roof of the 5F rooms meet without an inner rail.
// Check the stepped outline on both sides of the player at each turn.
function onLakeTerrace(x,z,margin=0){
  const {west,east,join,back,rim}=lakeTerrace
  if(x<west+margin||x>plazaWing.edge-margin)return false
  if(x<upperCourt.east+margin&&z<back+margin)return false
  if(x>east-margin)return z<=join-margin
  return [x-margin,x+margin].every(u=>z<=rim.find(([end])=>u<=end)[1]-margin)
}
function terraceWalk(x,z,r){
  if(!onLakeTerrace(x,z,.34+r))return false
  if(atPlazaPier(x,z,r))return false
  const pier=Math.min(axes[9],pierSpacing*Math.round(x/pierSpacing))
  if(Math.hypot(x-pier,z-waterfront.pierZ)<.72+r)return false
  return !terraceBeds.some(([a,b,length])=>Math.abs(x-a)<length/2+r&&Math.abs(z-b-.28)<.28+r)
}

// 花桥端的柱间与花园连通，通行范围接到南廊北缘。
const onGardenDeck=(x,z)=>z>(x< -22?7.25:9)

// Walkable terrace shares its stepped edge, trees and piers with the facade.
function gardenWalk(x,z,r){
  if(x<=-37.6+r||x>=gardenBay.right-r)return false
  if(z<9.63+r&&x>18.36-r)return false
  if(atPlazaPier(x,z,r))return false
  for(const u of [x-r,x+r]){
    if(z+r>=gardenEdges.find(([edge])=>u<=edge)[1]-.36)return false
  }
  if(gardenTrees.some(([a,b])=>Math.abs(x-a)<.98+r&&Math.abs(z-b)<.83+r))return false
  if(gardenPiers.some(([a,b])=>Math.hypot(x-a,z-b)<.635+r))return false
  const pier=pierSpacing*Math.round(x/pierSpacing)
  if(Math.hypot(x-pier,z-waterfront.pierZ)<.72+r||Math.hypot(x+35.52,z-flowerPierOffsets[1])<.55+r)return false
  if(x>gardenBay.left-.18-r){
    if(z>=gardenBay.wall-.15-r)return false
    if(z>gardenBay.back-.1-r&&Math.min(Math.abs(x-gardenBay.left),Math.abs(x-gardenBay.right))<.17+r)return false
  }
  return true
}

// Keep the landing shared with the north gallery. Check every run that
// overlaps the player so the short returns block diagonal shortcuts too.
function flowerWalk(level,x,z,r=0){
  const rail=.32+r
  if(x>=flowerEntry.west-r&&x<=flowerEntry.east+r&&z>=flowerEntry.pier-r&&z<=westStair.north+r)return false
  if(level>=5){
    // The stepped railing returns beside the passage. The pier is on
    // the landing, and the stair shaft forms the passage's south wall.
    if(!inFlowerPassage(level,x,z)||x<=flowerEdge(level)+rail)return false
    if(x<=flowerCorner.edge+rail&&z<=flowerCorner.z+rail)return false
    if(x>=flowerEntry.west-r&&z>=westStair.north-r)return false
    return Math.hypot(x+35.52,z+flowerPierOffsets[1])>=.54+r
  }
  const g=flowerGalleries[level]
  if(!g||x>westStair.east||z<g.back||z>g.front)return false
  if(z<g.back+rail||z>g.front-rail)return false
  if(g.runs.some(([a,b,edge])=>z>=a-rail&&z<=b+rail&&x<=edge+rail))return false
  // Only the 3F landing opens into the hall from the stair side.
  if(level===3&&z>=northHall.south-.07-r&&z<=westExit.front+.07+r&&x>=westExit.left-.14-r)return false
  if(g.walls.some(([a,b,wall])=>z>=a-.07-r&&z<=b+.07+r&&x>=wall-.15-r))return false
  if(level===3&&z>=g.walls[3][1]&&z<=g.walls[4][0]&&x>g.walls[3][2])return false
  if(z>g.walls.at(-1)[1]&&x>axes[0])return false
  if(Math.hypot(x-axes[0],z-waterfront.pierZ)<waterfront.diameter/2+r)return false
  if(Math.hypot(x-axes[0],z+waterfront.pierZ)<.57+r)return false
  if(flowerPierOffsets.some(v=>Math.hypot(x+35.52,Math.abs(z)-v)<.54+r))return false
  if(level===2&&Math.hypot(x-recessPier.x,z-recessPier.z)<recessPier.diameter/2+r)return false
  return true
}

// Return undefined at outdoor hand-offs so the existing plaza, bridges
// and lake path keep their own slope, railing and pillar collision rules.
export function buildAdministrationInterior(parent){
  const k=hallKit(parent,'行政楼 · 中庭回廊',X,Z)
  const stairs=buildAdministrationStairs(k,floors)
  const lift=buildAdministrationLift(parent,floors)
  const items=floors.map((y,i)=>{
    const h=(floors[i+1]??administrationRoofHeight+.4)-y-.75
    structure(k,i,y,h)
    furnishEndRoom(k,i+1,y,h)
    const layer=new T.Group()
    layer.name='行政楼 · '+format(i)
    layer.userData.flightLazy=true
    parent.add(layer)
    return {layer,y,h}
  })
  k.finish()
  function room(i){
    const entry=items[i]
    if(!entry.office){
      const {layer,y,h}=entry
      const kit=hallKit(layer,layer.name,X,Z)
      furnish(kit,i,y,h)
      // More than 50 labels on a busy floor. Keep the room sheets small
      // and independent of the original lift, WC and office signage.
      const bays=hallKit(layer,layer.name+' · 分室',X,Z,.5)
      furnishBays(bays,i+1,y,h)
      bays.finish()
      entry.office=buildAdministrationOffice(kit,i+1,y,h)
      const offset=washroomOffset(i+1)
      if(offset){
        const core=hallKit(layer,layer.name+' · 西侧卫生间',X+offset,Z)
        const wc=buildAdministrationWashrooms(core,i+1,y,h)
        core.finish()
        entry.wc={
          location:(x,z)=>wc.location(x-offset,z),
          action:(x,z,show,message)=>wc.action(x-offset,z,show,message),
          blocked:(x,z,r)=>core.blocked(x-offset,z,r)||wc.blocked(x-offset,z,r),
          update:wc.update
        }
      }else entry.wc=buildAdministrationWashrooms(kit,i+1,y,h)
      entry.blocked=(x,z,r)=>kit.blocked(x,z,r)||bays.blocked(x,z,r)||k.blocked(x,z,r,i+1)
      kit.finish()
    }
    return entry
  }
  function inside(p){
    const x=p.x-X,z=p.z-Z
    const level=number(p.ground)+1
    if(inStair(x,z,p.ground))return true
    if(inBalconyBay(level,x,z))return balconyWalk(x,z)
    if(level===6&&z>upperFront.wall+.26)return onLakeTerrace(x,z)
    if(level>=6&&overGarden(x,z))return false
    if(level>=2&&z<=northHall.north&&z>=washroomZ(level,-14.58)&&Math.abs(x-washroomOffset(level))<pierSpacing)return true
    if(level&&(roomAt(level,x,z)||bayPassage(level,x,z)||flowerWalk(level,x,z)))return true
    if(p.ground===floors[4]&&onGardenDeck(x,z)&&z<21.68&&x> -38&&x<gardenBay.right)return true
    if(level===5&&onRearTerrace(x,z))return true
    if(level===1&&z< -14.88)return false
    if(!(p.ground>.6)||x< -28.5||x>34.6||z< -15.25||z>11.55)return false
    if(lift.moving)return true
    if(number(p.ground)<0)return false
    if(x>32.63)return Math.abs(z)<1.82
    return x>=-23.46&&z<9.74||p.ground===floors[0]&&x>=-27.15&&z>=7.42
  }
  function height(px,pz,prev,r=.235){
    const x=px-X,z=pz-Z
    if(x< -39||x>plazaWing.edge+.01||z< -21.4||z>23||prev<.6||prev>30.55)return
    const step=stairs.height(x,z,prev,r)
    if(step!==undefined)return step
    const i=number(prev)
    if(inBalconyBay(i+1,x,z)){
      return balconyWalk(x,z,r)&&!room(i).blocked(x,z,r)?prev:null
    }
    if(i===5&&z>upperFront.wall+.26+r)return terraceWalk(x,z,r)?prev:null
    if(i>=5&&overGarden(x,z,.33+r))return null
    if(i===0&&z< -14.88)return
    if(i>=0){
      // Apply pier collision at the edges of rooms and through the upper loggia.
      const dz=z+waterfront.pierZ
      if(i>0&&Math.abs(dz)<.57+r&&rearPiers.some(u=>Math.hypot(x-u,dz)<.57+r))return null
      const gap=rearVoid(i+1)
      if(gap&&x>gap[0]-.32-r&&x<gap[1]+.32+r&&z< -loggiaDepth+.32+r){
        // No invisible floor over either loggia. The outer sill of the
        // lower one joins the 2F gallery, which handles its own piers.
        if(i===2||i===5)return null
        if(i===1&&z<flowerRoom.back-.2-r)return
        if(x<=gap[0]+.12+r||x>=gap[1]-.12-r)return null
        if(i===4&&z< -loggiaEdge+.32+r)return null
        return prev
      }
      if(i>0&&z<=northHall.north+r&&z>=washroomZ(i+1,-14.65)-r&&Math.abs(x-washroomOffset(i+1))<pierSpacing+r){
        const level=room(i)
        return level.blocked(x,z,r)||level.wc.blocked(x,z,r)?null:prev
      }
      if(roomAt(i+1,x,z)||bayPassage(i+1,x,z,r)){
        return room(i).blocked(x,z,r)?null:prev
      }
      if(i>=4&&x>=flowerEntry.west-r&&x<flowerEntry.east&&z>=westStair.north-r&&z<=westStair.south+r)return null
      if(i>=4&&x<westStair.east&&z<=westStair.north){
        return flowerWalk(i+1,x,z,r)&&!room(i).blocked(x,z,r)?prev:null
      }
      if(lakeEntry(i)&&x<westStair.east){
        // Keep the rear walk with the bridge except for the west
        // corner, which is wider than the regular 3F landing.
        if(z< -15.88&&x>=-29)return
        return flowerWalk(i+1,x,z,r)&&!room(i).blocked(x,z,r)?prev:null
      }
      // On the shared plaza slab, keep the glass solid even when
      // approaching the wing from outside the hall's walking area.
      if((i===1||i===2)&&x>=32.7-r&&x<=plazaWing.wall+r&&
        z>=plazaWing.back-r&&z<=plazaWing.lowerFront+r&&room(i).blocked(x,z,r))return null
      if(i===4&&onGardenDeck(x,z)&&x<axes[9]+1){
        return gardenWalk(x,z,r)&&!room(i).blocked(x,z,r)?prev:null
      }
    }
    if(x< -28.8||x>35.95||z< -16.12||z>11.95)return
    // Bay 8 enters a transverse corridor behind bays 6–7, then turns
    // north beside the lift. Outside the threshold the lake deck takes over.
    if(prev===floors[0]&&x>axes[7]&&z>lakeDoor.z+.34)return
    if(i<0)return
    if(lakeEntry(i)&&z< -15.88)return
    // The east lobby on 2F opens onto the raised forecourt. 3F meets
    // the elevated arcade directly above it, through a second doorway.
    if(x>=32.53-r){
      if(i!==1&&i!==2)return null
      const wall=i===1?34.6:32.76
      if(x>wall+r+.04&&Math.abs(z)>=1.69-r)return
      if(Math.abs(z)>=1.69-r)return null
      if(x>(i===1?35.88:34.55))return
      return prev
    }
    if(z< -14.52+r){
      if(lakeEntry(i)){
        if(atNorthDoor(x,r))return prev
        // At the recessed loggia the outside walk narrows to a strip
        // immediately behind the north wall. Let its own guards decide.
        if(z< -15.75)return
      }
      return null
    }
    if(i===0){
      if(z>9.4&&x>axes[7]-r){
        if(z>lakeDoor.z-.14-r)return Math.abs(x-lakeDoor.x)<lakeDoor.half-r?prev:null
        if(x>32.52-r||x<axes[7]+r&&z>10-r)return null
      }
      if(z>waterfront.back-.25-r){
        if(x< -27.12-r||z>waterfront.back+.05)return
        return x>waterfront.passage[0]+.25+r&&x<waterfront.passage[1]-.25-r?prev:null
      }
      if(x< -26.87+r&&z>7){
        if(x< -27.54)return
        return Math.abs(z-10.05)<1.085-r?prev:null
      }
      if(x< -28.49)return
    }
    if(x< -23.38+r){
      if(i===0&&x< -27.16&&z<7.5)return
      if(i!==0||z<7.53+r||x< -27.15)return null
    }
    if(z>9.5-r&&i!==0)return null
    if(x> -20.82-r&&x<11.94+r){
      if(i<5&&Math.abs(z)<7.24+r)return null
      if(i>=5&&z>upperCourt.glass-.04-r&&z< -waterfront.well+r)return null
    }
    if(x<16.29+r&&x>11.9-r&&Math.abs(z)<2.19+r)return null
    if(x>18.39-r&&z>6.7-r&&(i!==0||z<6.93+r))return null
    if(z<(i===0?-9.7:northHall.north)+r){
      const u=x-washroomOffset(i+1)
      if(Math.abs(u)>pierSpacing+r&&x<(i===0?18.5:bridgeBay.left)-r)return null
    }
    // The top four levels have a glazed return beside the lift. Walk
    // through the east jamb to get out onto the south gallery.
    if(i>=4&&z>upperFront.liftWall-.14-r&&z<upperFront.wall+.26+r){
      if(Math.abs(x-upperFront.door)<.22+r)return null
      if(x>11.67-r&&x<upperFront.door&&z<upperFront.liftWall+.26+r)return null
    }
    if(i>=4&&Math.hypot(x+17.44,z-7.52)<.455+r)return null
    if(i>=6&&[-17.44,0,8.72].some(u=>Math.hypot(x-u,z+7.52)<.455+r))return null
    const level=room(i)
    return level.blocked(x,z,r)||level.wc.blocked(x,z,r)?null:prev
  }
  function location(p){
    if(!inside(p))return ''
    const i=levelAt(p.ground),x=p.x-X,z=p.z-Z
    const bay=roomAt(i+1,x,z)
    if(bay)return '行政楼 · '+(i+1)+'F '+bay.code+' '+bay.title
    const label=inStair(x,z,p.ground)?'消防楼梯':inFlowerPassage(i+1,x,z)?'花桥端过道':
      flowerWalk(i+1,x,z)?'花桥外廊':
      lift.moving?'客梯　→ '+(lift.target+1)+'F':i===4&&z>9.6?'露台花园':
      i===4&&onRearTerrace(x,z)?'北侧挑空露台':
      inBalconyBay(i+1,x,z)?'临湖阳台':
      i===5&&z>upperFront.wall?'临湖露台':
      room(i).wc.location(x,z)||(inOffice(i,x,z)?officeTitles[i]:atLift(x,z)?'电梯厅':'中庭回廊')
    return '行政楼 · '+(i+1)+'F '+label
  }
  function hint(p){
    if(lift.moving)return '电梯运行中　·　前往'+format(lift.target)+officeTitles[lift.target]
    if(!inside(p)){
      if(p.ground===floors[1]&&Math.abs(p.z-Z)<2.4&&p.x>1241&&p.x<X+plazaWing.edge+3)return '沿东门直走到电梯厅，按 E 选楼层'
      return ''
    }
    const x=p.x-X,z=p.z-Z,i=levelAt(p.ground)
    const bay=roomAt(i+1,x,z)
    if(bay)return (bay.source?'位置示意':'游戏示意')+'　·　'+(bay.code==='702'?'靠近会议桌':'靠近室内中央')+'，按 E '+bay.hint
    if(inStair(x,z,p.ground)){
      if(p.ground===floors[7])return '南侧梯段下七楼，向东出楼梯间'
      return '面朝西，右侧上楼，左侧下楼，半层平台折返'
    }
    if(inFlowerPassage(i+1,x,z))return '花桥端过道　·　沿北廊向东直行，通往广场端'
    if(i>0&&z>=northHall.north&&z<=northHall.south&&x>=18.5)return '北廊　·　向西直行到花桥端，过办公室拐角向南到电梯厅'
    if(flowerWalk(i+1,x,z))return i===2?'花桥外廊　·　从临湖侧开口向东进入内廊':'花桥外廊　·　由北廊向东直行，至北门上天桥'
    if(i>0&&i<4&&z>7.4)return '临湖走廊　·　沿门牌找房间，向中庭东侧走可乘电梯'
    if(i===5&&z>upperFront.wall)return '临湖露台　·　沿花箱走到电梯厅门口，向北进楼'
    if(i>=3&&x>32.6)return '东翼　·　沿走廊回到大厅，向西可乘电梯'
    if(i===0&&x>axes[7]&&z>7)return '往西沿南廊走到中庭，右转可到电梯厅'
    if(i===4&&z>9.6)return '沿湖可看花廊和南门广场，往北回到中庭'
    if(i===4&&onRearTerrace(x,z))return '向南进入北廊，向东可到电梯厅'
    if(inOffice(i,x,z))return room(i).office.hint
    if(room(i).wc.location(x,z))return '靠近隔间门或洗手台，按 E 互动'
    if(lakeEntry(i)&&z< -7&&atNorthDoor(x))return '沿北门直行，过跨湖天桥到综合楼'
    if(z<westStair.north&&x<16.8)return '北廊　·　男女卫生间在北侧，向西到消防楼梯，向东到电梯'
    if(x< -20&&z<westStair.south)return '向西进入消防楼梯，向北接北廊，再向东去电梯厅'
    if(i>=5&&z>upperFront.wall)return '临湖阳台　·　从电梯厅向北，沿北廊向西到消防楼梯'
    if(x< -20)return '消防楼梯在西廊北端，沿中庭走到东侧可乘电梯'
    if(x<12)return '沿南廊向西再向北到消防楼梯，向东到电梯'
    return atLift(x,z)?'按 E 乘电梯　·　4F 财务报销　·　6F 校长办公室':
      '北侧是'+officeTitles[i]+'，向西到电梯，沿中庭可到楼梯间'
  }
  function action(p,show,message,choose){
    if(!inside(p)||lift.moving)return false
    const x=p.x-X,z=p.z-Z,i=number(p.ground)
    if(i<0)return false
    if(atLift(x,z)){
      show('乘电梯 · 选择楼层',()=>choose(i,to=>lift.ride(p,i,to)))
      return true
    }
    const bay=roomAt(i+1,x,z)
    if(bay){
      const distance=bay.dir*bay.stop
      const dx=x-bay.x-(bay.side?distance:0),dz=z-bay.z-(bay.side?0:distance)
      if(Math.hypot(dx,dz)>1.4)return false
      show(bay.hint,()=>message(bay.message))
      return true
    }
    const {wc,office}=room(i)
    return wc.action(x,z,show,message)||inOffice(i,x,z)&&office.action(x,z,show,message)
  }
  function prepare(p){
    const near=!p.aerial&&Math.abs(p.x-X)<plazaWing.edge+1&&Math.abs(p.z-Z)<23&&p.y<36
    const current=near?levelAt(p.ground??p.y-1.5):-1
    if(lift.moving&&number(p.ground)<0)return
    if(current!==-1)room(current)
    for(const [i,entry] of items.entries())entry.layer.visible=current===i
  }
  function update(p,dt,message){
    lift.update(p,dt,message)
    for(const entry of items)entry.wc?.update(dt)
  }
  return {height,inside,location,hint,action,prepare,update,lift,reset:lift.reset,
    level:p=>levelAt(p.ground)+1}
}
