import {shot} from './filmShot.js'
import {lab620} from './complexSixth.js'
import {spineAxis} from './academicPlan.js'
import {hillCourt,OFFSET} from './hoopsCourt.js'

// Keep one seek point for each location. A reverse angle can then show
// the other side of a building without flying through the walls.
function pair(title,zone,first,second){
  const a=shot(title,zone,first)
  const b=shot(title,zone,second)
  const cut=a.camera.length
  return {scenes:a.scenes,camera:{
    length:cut+b.camera.length,
    at(t,aspect){
      return t<cut?a.camera.at(t,aspect):b.camera.at(t-cut,aspect)
    }
  }}
}

const hoop=hillCourt.matchX,rim=hillCourt.z-OFFSET
const {x:door,y:floor,z:wall}=lab620
export const activities=[
  // 36–44. Start on the white characters facing east, then cut to the
  // open-air theatre behind the hall, looking towards the running track.
  pair('文化活动中心','culture',[
    [0,980,4.2,535, 960.65,3.5,531,41],
    [3,977,5.3,529, 960.65,3.8,531,41]
  ],[
    [0,850,30,550, 824,2,531,55],
    [3,846,33,534, 825,2,531,55]
  ]),
  shot('北田径场 · 跑道','courts',[
    [0,719,1.5,558, 719,2,495,59],
    [4,719,2.1,538, 719,2,477,59]
  ]),
  shot('西看台 · 广工校徽','courts',[
    [0,715,8,532, 698,5,532,39],
    [2.4,735,14,532, 698,6,532,46],
    [5,769,23,532, 698,6,532,51]
  ]),
  shot('游泳池','poolView',[
    [0,592.5,1.2,596, 592.5,.25,578,54],
    [4,592.5,3.4,582, 592.5,1,565,54]
  ]),
  shot('体育馆与网球场','gym',[
    [0,492,68,616, 532,7,514,48],
    [5,457,57,592, 515,6,511,48]
  ]),
  pair('板球场与南亭门','cricket',[
    [0,437,95,682, 297,5,601,49],
    [3.5,457,84,638, 297,4,601,49]
  ],[
    [0,475,3.5,688, 480,2,706,44],
    [2.5,478,2.8,694, 480,2,706,44]
  ]),
  shot('南田径场 · 红棚与林荫坡道','sports',[
    [0,909,34,854, 868,5,797,50],
    [5,894,22,827, 867,6,794,50]
  ]),
  pair('篮球场 · A、B、C 区','courts',[
    [0,658,94,751, 672,1,666,53],
    [2.5,688,90,745, 682,1,666,53]
  ],[
    [0,868,49,794, 893,4,743,51],
    [2.5,877,32,776, 893,4,739,51]
  ]),
  shot('A 区篮球场 · 篮下','sports',[
    [0,hoop+6.8,5.6,rim+7.8, hoop,5.9,rim+3.9,47],
    [2.5,hoop+5.6,5.5,rim+4.8, hoop,6.35,rim+1.7,47],
    [5,hoop+4.7,5.35,rim+2.8, hoop,6.56,rim+.45,47]
  ]),

  // 45–53. Approach the research buildings from across the east bridge.
  shot('结构实验中心与科研院所','avenue',[
    [0,1531,89,757, 1672,11,824,50],
    [3,1533,86,825, 1672,11,848,50],
    [6,1537,79,896, 1672,11,880,50]
  ]),
  shot('实验四号楼 · 物理与光电工程学院','academicSpine',[
    [0,1480.6,6.25,693, 1486.9,6.71,693,53],
    [2.5,1484.5,6.28,693, 1489,6,692.6,58],
    [5,1487.6,6.26,693, 1488.9,5.93,691.25,63]
  ]),
  shot('实验区中央天桥','academicSpine',[
    [0,spineAxis,11.1,732, spineAxis,8.7,808,57],
    [3,spineAxis,9.15,777, spineAxis,9,850,57],
    [6,spineAxis,9.8,825, spineAxis,8.8,904,57]
  ]),
  shot('工学一至四号馆','engineering',[
    [0,1244,55,1015, 1352,15,908,50],
    [4,1246,61,960, 1355,16,862,50]
  ]),
  shot('理学馆 · 集成电路创新研究院','academicSpine',[
    [0,1473,6.46,1000, 1483,6.8,1002,53],
    [4,1475.8,6.41,1003, 1483,6.8,1002.8,51]
  ]),
  pair('计算机学院 · 工一西厅与内天井','engineering',[
    [0,1324.8,6.19,999.6, 1333.44,6.85,1003.2,51],
    [3,1327.4,6.25,999.8, 1333.44,6.98,1004.4,51]
  ],[
    [0,1359,6.38,991.4, 1370,8,997,61],
    [3,1365,6.56,991.4, 1375,10.5,997,61]
  ]),
  pair('工三 · 环境学院与材料学院','engineering',[
    [0,1334.8,6.26,846, 1339.82,6.49,842,57],
    [3,1335.85,6.26,844, 1339.82,6.49,842,57]
  ],[
    [0,1335.8,6.22,848.5, 1336.75,6.48,852.38,58],
    [3,1337.5,6.22,848.93, 1336.75,6.48,852.38,58]
  ]),
  shot('综合楼 · 自动化学院','complex',[
    [0,1269.5,6.38,1001.4, 1250.6,6.94,999.73,47],
    [4,1262.1,6.26,999.35, 1250.6,6.94,999.73,47]
  ]),
  shot('综合楼 · 620 门前','complex',[
    [0,door+4.35,floor+1.86,wall+1.65, door,floor+2.72,wall+.21,55],
    [2,door+1.72,floor+2.22,wall+1.98, door,floor+2.94,wall+.21,53],
    [4,door,floor+2.65,wall+1.93, door,floor+3.1,wall+.21,51]
  ],{ground:floor})
]
