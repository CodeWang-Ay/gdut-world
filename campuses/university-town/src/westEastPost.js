import {gateCanopy,portableRail} from './gateShelter.js'

// Gate-local coordinates. From the street the north (negative t) side is on the right.
const booth={x:-6.95,z:1.36,w:4.4,d:3.52}
const tents=[[-8.02,0x538ec1],[-5.42,0x9996bf]]
const tentZ=-1.85,leg=1.19
const solids=[booth,{x:5,z:0,w:.65,d:.68}]
for(const [x] of tents){
  solids.push({x,z:tentZ-leg,w:2.39,d:.32})
  for(const s of [-1,1])solids.push({x:x+s*leg,z:tentZ+leg,w:.09,d:.09})
}
export function westEastPostBlocked(x,z,r){
  return solids.some(a=>Math.abs(x-a.x)<a.w/2+r&&Math.abs(z-a.z)<a.d/2+r)
}

const white=0xf0efe8,steel=0xaab6bc,trim=0x666f7b,red=0xbf6044
export function buildWestEastPost(k){
  const {out,box,sign,shadow,line}=k
  const {x,z,w,d}=booth,front=z-d/2,side=x+w/2
  // A low end post finishes the existing fence across the road.
  out(white,5,1.02,0,.65,2.04,.68)
  out(trim,5,.2,0,.7,.4,.73)
  out(white,5,2.07,0,.79,.1,.82)
  // Extend the paved shoulder under the booth and both shelters.
  out(0xc9bead,-6.89,.022,-.03,5.42,.044,6.98)
  shadow(x,.061,z,6.8,5.8)
  out(white,x,1.56,z,w,3.12,d)
  out(trim,x,.24,z,w+.04,.48,d+.04)
  for(const s of [-1,1]){
    const face=z+s*(d/2+.025)
    box(0x384e60,x,1.79,face,3.74,1.58,.055)
    for(let i=-2;i<=2;i++)box(steel,x+i*.93,1.8,face+s*.045,.064,1.66,.068)
    for(const y of [1,2.26,2.59])box(steel,x,y,face+s*.043,3.81,.065,.065)
    out(white,x,.96,face,3.92,.09,.24)
    if(s>0)sign(x,.708,face+.04,1.88,.4,0,'西区东门 · 保卫岗','','#eaece9','#255578')
  }
  box(0x485d69,side+.025,1.75,z,.055,1.68,2.92)
  for(const t of [-1.46,-.51,.51,1.46])box(steel,side+.064,1.79,z+t,.065,1.67,.067)
  for(const y of [.94,2.24,2.58])box(steel,side+.065,y,z,.07,.06,3)
  out(white,side,.91,z,.24,.09,3.08)
  sign(side+.035,.68,z,1.98,.39,Math.PI/2,'西区东门 · 保卫岗','','#eaece9','#255578')
  for(const t of [-1.86,-.93])box(steel,x+t,1.31,front-.15,.064,2.57,.06)
  box(trim,x-1.395,.51,front-.14,.87,1,.06)
  box(steel,x-1.395,.54,front-.18,.77,.81,.04)
  box(steel,x-1.395,1.59,front-.135,.88,1.19,.04)
  box(0x3d5664,x-1.395,1.59,front-.16,.78,1.08,.035)
  box(white,x-1.07,1.12,front-.206,.038,.26,.07)
  out(white,x,3.1,z,w+.51,.16,d+.48)
  out(red,x,3.36,z,w+.46,.38,d+.43)
  for(const y of [3.22,3.31,3.4,3.49])out(0xd78260,x,y,z,w+.49,.022,d+.46)
  for(const s of [-1,1]){
    for(let i=-2;i<=2;i++)line(steel,[x+i*1.06,3.54,z+s*1.73],[x+i*1.06,3.73,z+s*1.73],.015)
    line(steel,[x-2.12,3.73,z+s*1.73],[x+2.12,3.73,z+s*1.73],.018)
    line(steel,[x+s*2.12,3.73,z-1.73],[x+s*2.12,3.73,z+1.73],.018)
  }
  for(const [t,color] of tents){
    gateCanopy(k,t,tentZ,color)
    portableRail(k,t,tentZ-leg)
  }
  sign(tents[0][0],.61,tentZ-leg-.027,1.56,.51,Math.PI,'校 园 安 保','','#eeeede','#246396')
  sign(tents[1][0],.61,tentZ-leg-.027,1.56,.51,Math.PI,'广 东 工 业 大 学','','#eeeede','#a53836')
}
