import {westWestGate,westEastGate} from './campusGates.js'

// North up, in campus metres. The middle cross street stops on either
// side of the square. The other two pass along its north and south edges.
export const westGatePosts=[[365,90.71],[375,87.31]]
export const westDormNodes={
  w0:[10.5,252],w1:[267,248],w2:[481,244],
  westWestGate:westWestGate.center,westEastGate:westEastGate.center,
  // Curved lane along the canal, turning below 西十六.
  canalSouth:[42,252],canalMid:[44,213],canalNorth:[52,174],
  canalBend:[67,141],canalTurn:[73,132],canalTop:[79,129],
  west16:[137,127],west15:[137,173],west14:[136,212],west13:[135,251],
  courtNW:[227,171],courtW:[228,211],courtSW:[228,249],
  courtNE:[267,170],courtE:[267,210],
  // The long lane between 西五–西九 and the eastern row continues to
  // the north gate. The outer lane follows the narrowing eastern edge.
  westTop:[370,95],west4:[370,127],west3:[370,169],west2:[370,207],
  west1:[370,246],west6:[371,287],west5:[372,329],
  thirdTop:[465,129],thirdNE:[472,131],thirdTurn:[475,135],thirdBend:[476,142],
  third3:[471,168],third2:[461,206],third1:[454,245],
  thirdSide:[444,308],thirdSE:[441,319],thirdArc:[435,328],
  thirdSouth:[426,335],thirdBase:[414,340],thirdSW:[403,341],thirdReturn:[393,338],
  // Two separate spurs end at the canal and the southern annexes.
  fourthNorth:[97,251],fourthSide:[93,313],fourthTurn:[91,318],
  fourthSW:[86,321],fourthEnd:[54,318],
  sixthWest:[266,290],fifthWest:[265,332],annexSide:[265,380],
  annexTurn:[263,386],annexBend:[258,389],annexEnd:[209,391]
}

export const westDormLanes=[
  [8.4,'w0 westWestGate canalSouth fourthNorth west13 courtSW w1 west1 third1 westEastGate w2'],
  [5.6,'canalSouth canalMid canalNorth canalBend canalTurn canalTop west16 west15 west14 west13'],
  [6.4,'canalNorth west15 courtNW courtNE west3 third3'],
  [5.6,'canalMid west14 courtW'],[5.6,'courtE west2 third2'],
  [5.6,'courtNW courtW courtSW'],
  [6.4,'courtNE courtE w1 sixthWest fifthWest annexSide annexTurn annexBend annexEnd'],
  [6.4,'westTop west4 west3 west2 west1 west6 west5'],
  [5.6,'west4 thirdTop thirdNE thirdTurn thirdBend third3 third2 third1 thirdSide thirdSE thirdArc thirdSouth thirdBase thirdSW thirdReturn west5'],
  [5.6,'sixthWest west6'],[5.6,'fifthWest west5'],
  [5.6,'fourthNorth fourthSide fourthTurn fourthSW fourthEnd']
]

// Both the map button and the short walk to the nearest cross street use
// the centre of the signed façade. The end buildings face into their courtyards.
function site(label,x,z,w,a,b,depth=20,title=label,front=8,pitch){
  const [l,n]=westDormNodes[a],[r,s]=westDormNodes[b]
  const streetAt=u=>n+(s-n)*(u-l)/(r-l),street=streetAt(x)
  const side=Math.sign(street-z),door=z+side*depth/2
  const hall=title!==label
  const block=[x,z,w,depth,hall?'hall':'dorm',title]
  const spot={area:'campus',label:title,x,z:door+side*(side<0?front:5),ground:0,yaw:side>0?0:Math.PI,pitch:pitch??(side<0?.22:.34)}
  return {block,label,x,z,spot,streetAt,height:hall?13:24,walk:[[x,door],[x,street]]}
}
export const westSites=[
  site('西一',411,225,62,'west2','third2',20,'西一',5),
  site('西二',417,187,74,'west2','third2'),
  site('西三',423,148,86,'west3','third3'),
  site('西四',434,107,108,'west4','thirdTop'),
  site('西五',318,309,88,'sixthWest','west6',20,'西五',5),
  site('西六',318,267,88,'sixthWest','west6'),
  site('西七',318,227,88,'w1','west1'),
  site('西八',318,189,88,'courtE','west2'),
  site('西九',318,149,88,'courtNE','west3'),
  site('西十',182,230,74,'west14','courtW',20,'西十',5),
  site('西十一',182,191,74,'west14','courtW'),
  site('西十二',182,151,74,'west15','courtNW'),
  site('西十三',88,231,78,'canalSouth','fourthNorth'),
  site('西十四',92,193,70,'canalMid','west14'),
  site('西十五',101,153,54,'canalNorth','west15'),
  site('西十六',106,109,42,'canalTop','west16'),
  site('西十七',203,280,64,'west13','courtSW',25),
  site('西十八',137,280,64,'west13','courtSW',25),
  site('三饭',407,291,52,'west1','third1',60,'第三饭堂',10.25,.24),
  site('四饭',69,289,36,'canalSouth','fourthNorth',46,'第四饭堂',9.35,.21)
]

// Number of room bays on either side of the centre door. At the
// stepped east edge, one 3F bay opens south onto the next bridge.
export const westLayouts=new Map([
  ['西一',{limit:5}],['西二',{limit:7,passage:5}],
  ['西三',{limit:8,passage:6}],['西四',{limit:10,passage:6,twin:true}],
  ...['西五','西六','西七','西八','西九'].map(name=>[name,{limit:8,twin:true}]),
  ...['西十','西十一','西十二'].map(name=>[name,{limit:6}])
])
export const isWestDorm=name=>westLayouts.has(name)

// The map gives letters only for the small buildings by the southern bend.
export const westBlocks=[
  ...westSites.map(s=>s.block),
  [248,311,15,21,'office','F栋'],[249,349,14,20,'office','E栋'],[233,373,18,20,'office','D栋']
]
export const westPlaza=[247,210,27,61]
export const westWalks=[
  ...westSites.map(s=>s.walk),
  [[247,170],[247,180]],[[247,240],[247,248]],
  [[255,311],[266,311]],[[256,349],[265,349]],
  [[247,363],[247,389.5]],[[256,363],[256,389]],[[233,383],[233,390]]
]

export function westSiteAt(x,z){
  if(x>500||z>325)return
  return westSites.find(({block:[u,v,w],spot})=>Math.abs(x-u)<w/2+1&&Math.abs(z-v)<Math.abs(spot.z-v)+1)
}

// Survey image, north up. Measure each half from the outer end towards
// the centre so the two light wells and the short connecting neck mirror.
export function westPairParts(block){
  const [x,z,w,d,kind,title]=block
  if(title!=='西十七'&&title!=='西十八')return
  const inward=title==='西十八'?1:-1
  const part=(a,b,n,s)=>[x+inward*((a+b-w)/2),z-d/2+(n+s)/2,b-a,s-n,kind,title]
  return [
    part(0,30,0,9.5),part(0,30,16.5,d),
    part(0,9,9.5,16.5),part(27,30,9.5,16.5),
    part(30,w,0,17.5),part(w,w+1,6,15)
  ]
}
