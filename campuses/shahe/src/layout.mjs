import {sports} from "./sh-sports.mjs"
import {neighbourhood} from "./sh-blocks.mjs"
import {grounds} from "./sh-grounds.mjs"
import {mainBuilding} from "./sh-park.mjs"
// Derived from GDUT's 390 × 278 schematic. The south gate lies near (254,236).
// Drawn metre scale, with the Xianlie East Road frontage included in the base.
export const boundary=[[-154,148],[-146,113],[-128,28],[-108,-66],[-77,-74],[-74,-86],[32,-86],[35,-63],[85,-63],[85,-109],[64,-109],[64,-135],[168,-135],[180,-94],[180,96],[149,110],[65,128],[-40,146],[-86,151]]
export const entry={x:69,z:101,a:-.235}
const gateStop=[73.66,120.45,.205,.077]
export const route=[gateStop.slice(0,2),[69,101],[66.1,88.9],[65,70],[62,55],[57,49],[28,43],[-28,33],[-34,28],[-34,14],[-29,-9],[-24,-16],[21,-14],[46,-12],[81,-6],[92,-8],[96,-17],[96,-74],[96,-91]]
export const groves=[[[-56,59],[16,59],[39,78],[39,106],[-70,123]]]
function site(id,name,target,point,text,span,pitch=.23){
  const [x,z]=point
  return {id,name,target,stop:id==='gate'?gateStop:[x,z,Math.atan2(x-target[0],z-target[2]),pitch],text,span}
}
export const spots=[
  site('gate','先烈东路正门',[69,6,101],[72,116],'先烈东路 131 号。由此进入原华南建设学院东院旧址，向北可见弧形主楼。',35),
  site('lab','科技园主楼',[82,23,19],[61,60],'弧形立面由西向东逐级升高。原教学主楼现在是沙河科技园 A 栋。',102,.29),
  site('sport','篮球场',[-16,3,7],[-26.5,16],'校方平面图标示的露天球场，东侧紧邻原室内运动场地。',54,.085),
  site('garden','前庭花园',[105,4,72],[81,80],'先烈东路和先烈东横街转角处的绿地，沿小径可回到主楼前场。',53,.048),
  site('court','北区双楼',[62,22,-38],[101,-33],'两列长楼合围成狭长的庭院，校方旧图标为 16、17 号学生宿舍。',87,.47),
  site('office','西区办公楼',[-75,19,19],[-70,44],'位于原篮球场西侧，南面是通向家属区的校道。用途依照校方旧图。',73,.32),
  site('west','西区住宅',[-65,21,-6],[-44,8],'住宅沿校区西边界错落排列。两排成组的楼房之间靠楼梯间相连。',93,.33),
  site('north','北端长楼',[95,24,-122],[96,-91],'北端横向布置的长楼，校方旧图标为 18 号学生宿舍。',84,.32),
  site('east','东侧楼群',[120,18,-48],[96,-31],'沿先烈东横街分布的几座旧楼，近年沙河科技园分期进行了改造。',86,.29),
  site('hall','运动馆',[19,10,12],[12,40],'在弧形主楼西端。依校方平面图保留原场馆轮廓，内部布置为示意。',82,.148),
  site('tower','主楼东塔',[119,26,47],[100,65],'主楼东端的橙红色墙面上，竖写着校名和“科技园”三字。',48,.49),
  site('lane','林荫校道',[-33,3,31],[26,43],'从主楼前场向西，经过篮球场后沿树荫下的校道折向北区。',85,.048)
]
export function layout(api){
  grounds(api)
  mainBuilding(api)
  neighbourhood(api)
  sports(api)
  // Keep front steps, sightlines and the access path clear of random shrubs.
  api.group('前庭与楼前铺地')
  for(const [x,z,w,d,a] of [[94,-35,15,32,0],[71,34,16,18,.47],[109,60,18,14,.73],[20,30,15,12,.18],[-27,15,7,8,.18],[-50,2,18,18,.16]]){
    api.block(x,z,w,d,a)
  }
  api.path([[13,41],[17,19]],5.52,.071,'#c8b59e')
  api.path([[95,-15],[96,-47]],9.8,.069,'#bdb9b1')
  api.path([[89,-17],[88.8,-48]],3.72,.075,'#c9c6be')
}
