import {pi,cos,sin,easePath} from './mesh.mjs'
import {map,at} from './plan.mjs'
import {library} from './library.mjs'
import {academic} from './academic.mjs'
import {water} from './water.mjs'
import {grounds,promenade,libraryWalk} from './grounds.mjs'
import {buildings} from './buildings.mjs'
import {sports} from './sports.mjs'
import {buildDock,docks} from './rowingDock.mjs'
export {waters} from './water.mjs'

export const boundary=map([[193,-5],[910,31],[1015,38],[1155,66],[1275,68],[1789,106],[1706,352],[1667,693],[1526,715],[1404,692],[1302,704],[1210,742],[1106,864],[1048,902],[1000,921],[938,928],[880,922],[817,897],[700,793],[606,738],[448,700],[279,620],[263,695],[43,695],[45,562],[77,401],[168,143]])
export const groves=[
  [[381,58],[705,77],[604,214],[381,213]],[[362,495],[558,494],[638,450],[662,523],[502,566],[344,524]],
  [[691,753],[828,701],[860,720],[850,881]],[[1033,687],[1191,598],[1140,747],[1040,851]],
  [[1294,446],[1414,563],[1410,643],[1191,692]],[[1549,421],[1667,456],[1655,599],[1541,564]]
].map(map)
const [x,z]=at(982,114.5)
export const entry={x,z,a:pi+.064}
const [lx,lz]=at(937,796),la=pi+.055
const gate=(u,v)=>[x+u*cos(entry.a)-v*sin(entry.a),z+u*sin(entry.a)+v*cos(entry.a)]
const lib=(u,v)=>[lx+u*cos(la)-v*sin(la),lz+u*sin(la)+v*cos(la)]
export const route=[
  gate(0,21.8),gate(14.5,8.7),gate(14.5,-9.5),gate(17.7,-14.8),gate(17.7,-86),
  ...map([[949,247],[923,246],[915,365],[909,449],[904,480],[889,497],[867,501],[746,496],[669,487]]),
  ...easePath(map(promenade),.12,2).slice(1),...easePath(map(libraryWalk),.12,2).slice(1),
  lib(0,56),[...lib(0,49),.55],[...lib(4.65,44),.55],[...lib(4.65,32),4.15],[...lib(4.65,20),7.75],[...lib(0,19.25),7.75],[...lib(0,12),7.75]
]
// Repeated flights share their plan coordinates. Carry the floor level along
// the entire path so that a visitor who pauses can resume on the right level.
function galleryPath(){
  const path=[]
  let h=7.75
  const add=(...points)=>points.forEach(p=>path.push([...lib(...p),h]))
  add([0,12],[12,12],[12,25.5],[21.5,25.5],[21.5,22])
  for(const landing of [13.15,18.55,23.95,29.35]){
    h=landing
    add([21.5,10],[21.5,7])
    if(h===29.35)add([17.5,7],[17.5,26],[0,26],[0,39.4])
    else{
      const [x,z]=h===23.95?[15,26]:[17.5,24]
      add([x,7],[x,z],[21.5,z],[21.5,22])
    }
  }
  return path
}
export const gallery=galleryPath()
function place(id,name,u,v,y,a,b,pitch,text,span=85,short){
  const [tx,tz]=at(u,v),[X,Z]=at(a,b)
  return {id,name,target:[tx,y,tz],stop:[X,Z,Math.atan2(X-tx,Z-tz),pitch],text,span,short}
}
function pier(id,dock,text,name=dock.name){
  return {id,name,short:'划船',target:dock.dockTarget,stop:dock.dockStop,span:25,el:.53,yaw:dock.yaw-.56,text}
}
export const spots=[
 {id:'gate',name:'大学路北门',short:'北门',target:[x,3,z],stop:[...route[0],-entry.a,.148],span:65,el:.28,yaw:-entry.a+.19,text:'门廊顶上开有椭圆天窗。站在题字墙前，可以看到旗杆与远处的环形图书馆。沿西侧人行口进入校园。'},
 {id:'library',name:'图书馆',target:[lx,15,lz],stop:[...lib(0,71),-la,.405],span:121,el:.455,yaw:-la-.76,text:'锡坑洋南岸，层层退台的白色基座托起玻璃环廊。沿北侧大台阶向上走，可进入二层中庭。'},
 place('teaching','教学1号楼',1075,341,10,1076,365,.33,'教学区位于中轴东侧。穿过首层的架空廊道，可以看到内院。楼的西北侧设有露天折返楼梯。',84,'教学楼'),
 {...place('lake','锡坑洋',910,605,2,954,505,.063,'从北岸的弧形桥上眺望南岸图书馆，东侧是白色景观塔。水面与校园中轴的溪沟相接。',270),yaw:-pi+.15,el:.69},
 pier('rowing',docks[0],'从图书馆旁的南岸码头出发，可以划到景观塔或会议中心，在任一码头靠岸下船。','锡坑洋划船码头'),
 pier('rowingTower',docks[1],'在白色景观塔附近上下船。沿步道可到教学2号楼，也可以划向图书馆或会议中心。'),
 pier('rowingConference',docks[2],'沿步道可到会议中心。上船后，可以向南划到图书馆，或沿北岸划到景观塔。'),
 {...place('stadium','东区体育场',1502,275,2,1499,189,.055,'跑道环绕条纹足球场。西侧是看台，越过球场可以看到东区学生宿舍和教师公寓。',181,'体育场'),el:.98},
 place('lawn','中轴草坪',966,242,3,973,147,.064,'大学路北门内侧为中央草坪，两旁步道通向东西向主校道。旗台后方是顺坡通向湖面的溪沟。',109),
 {...place('office','行政综合楼',821,179,13,834,254,.318,'八层主楼和沿大学路的低层楼翼围合出内院。院中设有白色环廊，主楼南面与实验区相望。',146),yaw:-pi+.14,el:.7},
 place('hall','礼堂',1133,183,9,1129,258,.218,'北门东侧的礼堂以五排方孔的赭红上层和两侧白色柱廊为标志，旁边是体育馆与训练馆。',88),
 {...place('gym','体育馆与训练馆',1265,186,10,1183,241,.215,'体育馆西面有红框长窗，外梯连到二层平台。东侧训练馆沿田径场布置，北端有四条天窗。',167),yaw:-2.31,el:.63},
 place('teach2','教学2号楼',1070,441,9,1062,468,.3,'教学区南端紧邻湖滨绿地。向西走是景观塔和通往实验区的弧形桥。'),
 place('public','公共实验楼',1180,418,8,1155,449,.27,'公共实验楼与两栋教学楼以步道相连，东侧靠近东区食堂。'),
 place('steps','阶梯讲堂',1168,315,5,1130,328,.15,'讲堂位于教学1号楼东侧，沿步道向南可达公共实验楼。',59),
 place('lab','实验1号楼',895,322,9,929,329,.30,'实验区靠近中轴的一栋，面向溪沟的立面以白色竖向构件分隔。'),
 place('lab2','实验2号楼',762,315,9,783,359,.21,'从两栋实验楼之间的校道进入，院落向上敞开，楼层以走廊相连。'),
 place('lab3','实验3号楼',709,460,8,694,484,.23,'西南侧实验楼面向湖畔绿地，沿南侧的步道可以绕到图书馆。'),
 place('conference','会议中心',846,461,6,837,489,.24,'低层会议中心位于实验1号楼以南，东面紧邻中轴溪沟。',68),
 place('tower','湖畔景观塔',1006,490,11,1045,479,.31,'白色塔架立在湖口东侧的圆形广场。沿桥向西可到达会议中心。',58),
 {id:'atrium',name:'图书馆中庭',target:[lx,17,lz],stop:[...lib(0,12),-la,.54,7.75],span:75,el:1.32,text:'从二层入口抬头看，圆形天井贯穿各层，玻璃电梯和环廊沿内院布置。'},
 {id:'skylight',name:'六层环廊',target:[lx,28,lz],stop:[...lib(0,39.4),pi-la,-.16,29.35],span:81,el:.91,text:'从六层临湖一侧回望北门，教学区、实验区和中轴水系在眼前展开。'},
 place('dorm','西区学生宿舍',543,271,10,617,278,.284,'西区五组宿舍围合成庭院。蓝色楼梯在西1，沿校道往南还能看到黄绿色与草绿色的楼梯。',134),
 place('food','西区食堂',202,344,6,199,406,.237,'西门北侧的食堂由几翼白色建筑围合，室外台阶连接入口与庭院。',87),
 place('innovation','创新中心',252,243,5,234,286,.14,'创新中心的院子里有一条红褐色连廊，沿草坪边的台阶可以走上连廊。',121),
 place('west','西区体育场',310,92,2,396,109,.041,'靠近大学路和科教西路交汇处，成排的球场分布在创新中心北侧。',114),
 {...place('westgate','科教西路西门',124,455,1.42,109,450,.008,'科教西路一侧的校名刻在黄褐色石头上。绕到石后，可以看到水塘与隔岸的西区宿舍。',33,'西门'),el:.34},
 place('exchange','学术交流中心',174,606,12,238,553,.195,'西门南侧的学术交流中心面向水塘。东端逐层退台，玻璃裙楼向北伸出，西端有架空柱廊。',131),
 place('east','东区学生宿舍',1410,437,10,1390,395,.305,'从运动场南侧穿过校道，东区宿舍沿路排列。西侧是东区食堂，东面是教师公寓。',117),
 place('eastfood','东区食堂',1318,419,6,1355,461,.211,'东区食堂位于公共实验楼与东区宿舍之间，南面步道通向湖边。',75),
 place('staff','教师公寓',1591,461,12,1578,418,.369,'两栋教师公寓分布在东区宿舍以东，北面是室外球场。',112)
]
export function layout(api){
  grounds(api,entry)
  water(api)
  buildDock(api)
  sports(api)
  buildings(api)
  academic(api)
  api.frame(lx,lz,la,()=>library(api))
}
