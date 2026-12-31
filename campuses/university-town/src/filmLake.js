import {shot} from './filmShot.js'
import {promo} from './promoTour.js'
import {pavilion} from './zhixingPlan.js'
import {rockX,plazaAxis} from './southPlazaGrid.js'

// Revisit the same doorway that appeared before the cut to the south gate.
// The original rail has measured clearances through both doors and the sash.
const office={scenes:[[0,'综合楼 · 进入 620','complex']],camera:{length:10,at(t,aspect){
  const {x,y,z,yaw,pitch,fov}=promo.flightView(228.56+t*.71,aspect)
  return {x,y,z,yaw,pitch,fov,roll:0,freeFlight:true,ground:23.3}
}}}
const {x,z}=pavilion
export const lakeside=[
  shot('南门 · 校名石','south',[
    [0,rockX+3,2.6,1149,rockX,2.8,1137,47],
    [2.5,rockX,4.6,1151,rockX,3,1137,45]
  ]),
  shot('南门广场 · 旗杆','south',[
    [0,plazaAxis,10,1170,plazaAxis,13,1093,49],
    [3.5,plazaAxis,34,1190,plazaAxis,10,1093,47]
  ]),
  shot('行政楼与综合楼 · 双楼连廊','south',[
    [0,1174,33,1042,1233,13,1035,51],[4,1205,28,1037,1253,14,1035,53]
  ]),
  office,
  shot('湖上回望','south',[
    [0,1145,18,1020,1202,14,1033,57],[4,1101,35,1030,1202,14,1033,55]
  ]),
  shot('行政楼 · 临湖花廊','south',[
    [0,1148,5.5,1101,1176,11,1078,52],[4,1140,10,1076,1176,13,1074,51]
  ]),
  shot('湖上栈桥 · 手划船','south',[
    [0,1143,7.5,1095,1132,1.4,1088,49],[4,1140,3.5,1100,1132,1.4,1098,47]
  ]),
  shot('知行亭 · 题匾','south',[
    [0,1117,5.8,1078.8,x,5,z,41],[3,1107.2,4.9,1077.2,x,5.2,z,43]
  ]),
  shot('知行亭 · 湖畔花园','south',[
    [0,1112,11.8,1087,x,4.5,z,45],[1.5,1115,11,1077,x,4.5,z,45],
    [3,1112,10.2,1068,x,4.5,z,45]
  ]),
  shot('栈桥喷泉','south',[
    [0,1118,3.1,1134,1113,3.2,1109,45],[3,1109,3.7,1134,1113,3.2,1109,44]
  ]),
  shot('图书馆 · 隔湖相望','library',[
    [0,1156,13,931,1115,15,726,37],[4,1181,52,852,1115,15,726,41]
  ])
]
