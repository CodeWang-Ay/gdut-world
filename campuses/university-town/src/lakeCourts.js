import {parkCar} from './parkedCars.js'
import {plazaAxis,courtEast} from './southPlazaGrid.js'
import {administrationEnd,complexWell,courtLanding} from './thirdGallery.js'
import {courtLaneX,passageHalf,teachingNodes} from './teachingRoads.js'
import * as T from 'three'
import {inside} from './campusPlan.js'
import {palms} from './palms.js'
import {waterfront} from './administrationWaterfront.js'
import {axes,flowerPierOffsets,lakeDoor,rearPiers,recessPier} from './administrationPlan.js'
import {apron,waterEdge,westBank,westStair,bay} from './complexPlan.js'
import {dockHeight,landings} from './rowingDock.js'
import {fountainSite} from './lakeFountain.js'

const cream=0xe1d4bf,metal=0xf2f3ed
const curve=(points,segments=55)=>new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
  .getSpacedPoints(segments).map(p=>[p.x,p.z])
// The bridge landing rounds the southwest corner into the window arcade.
// Draw the deck and test walking clearance against the same outline.
const left=1207+waterfront.west,corner=1207+waterfront.east,right=1207+waterfront.walkEnd
const back=1070+waterfront.back,wall=1070+waterfront.wall,lip=1070+waterfront.lip
const [westJamb,eastJamb]=waterfront.passage.map(x=>1207+x)
const firstRoom=1207+axes[2],doorX=1207+lakeDoor.x,doorZ=1070+lakeDoor.z
const wellGuard=1070+waterfront.well+.19
// Continue the flower-bridge landing around the whole north colonnade.
// The outer rim meets the canal kerb. The inner edge butts up against
// the ground slab without carrying the old handrail across the new walk.
const rearZ=1070-14.88,rearWest=1207-28.94,rearEast=1207+32.75
const canalX=1240.16,canalZ=1049
const quarter=(n,point)=>Array.from({length:n+1},(_,i)=>point(i/n*Math.PI/2))
const westEdge=[
  ...curve([[1165,1077],[1164,1073],[1160,1066],[1160,1062]],17),
  ...quarter(24,t=>[1174-14*Math.cos(t),canalZ+12*(1-Math.sin(t))]),
  ...quarter(6,t=>[canalX+(right-canalX)*Math.sin(t),canalZ+(right-canalX)*(1-Math.cos(t))]),
  [right,rearZ],[rearEast,rearZ]
]
const westReturn=[[rearWest,rearZ],[rearWest,1078.18],[left,1078.18]]
// The kerb turns away from the west traffic lane towards the short flight
// up from the pavement. Bollards follow that bend, not the lake rail.
const stairLeft=doorX-2.68,stairRight=doorX+.88,top=lip+9.6,run=.4,rises=5,foot=top+run*(rises-1)
const bendZ=lip+1.24
function kerb(t,inset=0){
  return [stairRight+(right-stairRight-inset)*Math.cos(t*Math.PI/2),
    bendZ+(top-bendZ-inset)*Math.sin(t*Math.PI/2)]
}
const streetEdge=[[right,doorZ],...Array.from({length:25},(_,i)=>kerb(i/24))]
const bumperWidth=.66,bumperDepth=.34,bumperHeight=.38
const bumpers=[
  ...Array.from({length:6},(_,i)=>[right-.67,bendZ-(i+.5)*1.68,Math.PI/2]),
  ...Array.from({length:7},(_,i)=>{
    const t=(i+.5)/7,[a,b]=kerb(t-.001,.67),[u,v]=kerb(t+.001,.67)
    return [...kerb(t,.67),Math.atan2(v-b,a-u)]
  })
].map(([x,z,yaw])=>({x,z,yaw,c:Math.cos(yaw),s:Math.sin(yaw)}))
const treeX=corner+1.7,treeZ=lip+4.53,bedHalf=1.08
const potsWidth=.48,stepSides=[stairLeft-potsWidth/2,stairRight+potsWidth/2]
function landingObstacle(x,z,r){
  if(x<corner-r||z<doorZ-r)return false
  if(Math.abs(x-treeX)<bedHalf+r&&Math.abs(z-treeZ)<bedHalf+r)return true
  if(z>top-run-r&&stepSides.some(u=>Math.abs(x-u)<potsWidth/2+r))return true
  return x>stairRight-r&&bumpers.some(({x:u,z:v,c,s})=>{
    const dx=x-u,dz=z-v
    return Math.abs(dx*c-dz*s)<bumperWidth/2+r&&Math.abs(dx*s+dz*c)<bumperDepth/2+r
  })
}
const southEdge=[[stairLeft,top],[corner,top],[corner,lip],
  ...curve([[left,lip],[1176,lip],[1172,1089.36],[1168.54,1087.78],[1165.8,1084.65],[1165,1081]],22)]
const terrace=[...westEdge,...westReturn,[left,back],[firstRoom,back],[firstRoom,wall],
  [westJamb,wall],[westJamb,back],[eastJamb,back],[eastJamb,wall],
  [corner,wall],[corner,doorZ],...streetEdge,...southEdge]
const join=997+apron.back,stairFoot=997+apron.foot
const apronWest=1207+waterEdge.at(-1)[0],apronEast=1207+apron.east
const front=curve([[apronWest,join],[1174,1019.6],[1183,1021.1],
  [1223,1021.1],[1234,1019.3],[apronEast,join]])
// The spline can overshoot by a fraction of a millimetre. Keep the shared
// edge inclusive at both the last tread and the west gallery.
front[front.length-1]=[apronEast,join]
export function onApron(x,z,r=0){
  if(x<apronWest||x>apronEast||z<join||z>1023)return false
  return inside(x,z,front)&&inside(x-r,z,front)&&inside(x+r,z,front)&&inside(x,z+r,front)
}
export function apronHeight(x,z,r=0){
  if(z<997+westStair.foot||z>1023||x<1168||x>apronEast)return
  if(z<997+westStair.top){
    if(x<=1207+westStair.outer+r||x>=1207+westStair.inner-r)return
    const tread=1+Math.floor((z-(997+westStair.foot))/apron.run+1e-9)
    return apron.level*tread/apron.rises
  }
  if(z>=join)return onApron(x,z,r+.14)?apron.level:null
  if(x<1207+apron.corner&&x>=1207+westBank(z-997))return apron.level
  if(z<stairFoot)return
  if(x<=1207+apron.left+r||x>=1207+apron.right-r)return
  return apron.level*(1+Math.floor((z-stairFoot)/apron.run))/apron.rises
}
export function onTerrace(x,z,r=0){
  if(x<1159||x>right-r||z<1048||z>foot)return false
  if(z<rearZ){
    if(x>rearWest-r&&z>rearZ-.2-r)return false
    if(rearPiers.some(u=>Math.hypot(x-1207-u,z-1070+waterfront.pierZ)<.56+r))return false
    return withinTerrace(x,z,r+.08)
  }
  if(Math.hypot(x-1207-recessPier.x,z-1070-recessPier.z)<recessPier.diameter/2+r)return false
  if(z>=top-r&&x>stairLeft+r&&x<stairRight-r)return true
  if(z>lip&&x<corner+.56+r)return false
  // The interior paving extends to the open west door and through bay 5.
  if(z<=back+r&&x>westJamb+.25+r&&x<eastJamb-.25-r)return z>wellGuard+r
  if(Math.abs(x-left)<.38+r&&Math.abs(z-1080.05)<1.12-r)return true
  if(x>left-.26-r&&x<firstRoom&&z<back+.1+r)return false
  if(z<wall+.3+r&&(x>firstRoom-.25-r&&x<westJamb+.25+r||x>eastJamb-.25-r&&x<corner+.25+r))return false
  if(z<doorZ+.2+r&&Math.abs(x-doorX)<lakeDoor.half-r)return z>=doorZ
  if(z<doorZ+.2+r&&x>corner)return false
  if(!withinTerrace(x,z,r))return false
  if(landingObstacle(x,z,r))return false
  if(Math.hypot(Math.abs(x-doorX)-2.54,z-doorZ-1.05)<.41+r)return false
  return !waterfront.pierX.some(d=>Math.hypot(x-1207-d,z-1070-waterfront.pierZ)<waterfront.diameter/2+.02+r)&&
    !(x<1207?flowerPierOffsets:administrationEnd.offsets).some(d=>Math.hypot(Math.abs(x-1207)-35.52,Math.abs(z-1070)-d)<.56+r)
}
function withinTerrace(x,z,r){
  return inside(x,z,terrace)&&(!r||[-1,1].every(s=>inside(x+s*r,z,terrace)&&inside(x,z+s*r,terrace)))
}
export function terraceHeight(x,z,r=0){
  if(!onTerrace(x,z,r))return
  if(z<=top)return waterfront.level
  return waterfront.level*(1+Math.floor((foot-z)/run))/rises
}
export function waterCourt(x,z,r=0){
  return Math.abs(x-1207-complexWell.center)<complexWell.half+.43+r&&Math.abs(z-997)<6.22+r||
    Math.abs(x-1202.55)<16.12+r&&Math.abs(z-1070)<6.93+r
}
const deckBars=[.33,.56,.79,1.02]
export const lowBars=[.39,.67,.95,1.18]

// Continuous stone stringers and four metal rails turn into the curved
// apron at the top. Keep the landing open between the two end posts.
export function buildWestStair(k,bankX){
  const {outer,inner,foot,start,top}=westStair
  const {level,rises,run}=apron
  const rise=level/rises,mid=(outer+inner)/2,width=inner-outer
  const sand=0xd7c3aa,lip=0xf1eade
  // The inclined slab stops under the landing. The top riser closes its edge.
  k.out(cream,mid,(level-rise)/2-.14,(foot+top)/2,width,.28,top-foot,0,0,0,level-rise)
  for(let i=1;i<rises;i++){
    const z=foot+(i-1)*run,y=rise*i
    k.out(0xdacdbb,mid,y-rise/2,z+run/2,width-.02,rise,run)
    k.box(lip,mid,y-.017,z+.026,width-.03,.036,.051)
    k.box(0x958671,mid,y+.003,z+.058,width-.16,.006,.032)
  }
  k.out(cream,mid,level-.196,top,width,.39,.034)
  k.box(0x958671,mid,level+.003,top+.058,width-.16,.006,.032)
  for(const x of [outer,inner]){
    const end=x===outer?bankX:-5*bay
    const runLength=top-start
    k.out(sand,x,level/2-.076,(start+top)/2,.156,.34,runLength,0,0,0,level)
    k.out(lip,x,level/2+.101,(start+top)/2,.17,.04,runLength,0,0,0,level)
    k.solid(x,(start+top)/2,.17,runLength,0)
    for(let i=0;i<deckBars.length;i++){
      const h=level+deckBars[i]
      k.line(metal,[x,lowBars[i],start],[x,h,top],.035)
      k.line(metal,[x,h,top],[end,h,top],.034)
    }
    k.ell(metal,x,lowBars[3],start,.082,.082,.082)
    k.ell(metal,x,level+deckBars[3],top,.082,.082,.082)
    for(let i=0;i<=rises;i+=2){
      const h=lowBars[3]+(deckBars[3]-lowBars[3])*i/rises
      k.cyl(metal,x,i*rise+h/2,start+i*run,.081,h,.081)
    }
    const length=Math.abs(x-end),cx=(x+end)/2
    k.out(cream,cx,level-.216,top,length+.03,.407,.23)
    k.out(lip,cx,level-.03,top,length+.03,.09,.28)
    k.solid(cx,top,length,.23,0)
  }
}

function edge(k,points,y,stoneBand=false,piles=true,postStride=1){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],len=Math.hypot(x-u,z-v)
    if(stoneBand){
      const yaw=Math.atan2(z-v,u-x)
      k.out(cream,(x+u)/2,y-.216,(z+v)/2,len+.036,.407,.23,yaw)
      k.out(0xf1eade,(x+u)/2,y-.03,(z+v)/2,len+.04,.09,.28,yaw)
    }else for(const h of [-.06,-.21,-.36])k.line(cream,[x,y+h,z],[u,y+h,v],.105)
    for(const h of deckBars)k.line(metal,[x,y+h,z],[u,y+h,v],.034)
    if((i-1)%postStride)continue
    const count=Math.ceil(len/1.75)
    for(let j=0;j<count;j++)k.cyl(metal,x+(u-x)*j/count,y+.51,z+(v-z)*j/count,.075,1.02,.075)
    if(piles&&i%6===0&&y<2)k.column(cream,x,y/2,z,.43,y,.43)
  }
}
function landingFlowers(k,x,y,z,i){
  k.ell(i%2?0x466625:0x598038,x,y,z,.38,.22,.36)
  for(let j=0;j<4;j++){
    const a=i+j*Math.PI/2
    k.ell([0xd91d35,0xff4548,0xb61938][(i+j)%3],x+.091*Math.sin(a),
      y+.089+.026*Math.cos(a*3),z+.09*Math.cos(a),.175,.134,.164)
  }
}
function streetLanding(k){
  const y=waterfront.level
  // Match the west kerb as the street bends back towards the south gate.
  const [x,z]=teachingNodes.adminExit,[u,v]=teachingNodes.drive,road=x-4.5
  const joinZ=1106.46,joinX=road+(u-x)*(joinZ-z)/(v-z)
  const turn=curve([[1239.5,1110.96],[1241.6,1110.31],[joinX-.7,1108.72],[joinX,joinZ]],10)
  k.floor([...streetEdge,[stairLeft,top],[stairLeft,foot+1.2],[1232.86,1106.85],
    [1231.45,1108.2],[1228.99,1108.2],[1229.54,1110.96],...turn,[road,z],[road,doorZ]],.026,'#d2c8b9')
  k.out(cream,(corner+right)/2,y-.203,(lip+doorZ)/2,right-corner,.38,lip-doorZ)
  k.out(cream,(corner+stairRight)/2,y-.203,(top+lip)/2,stairRight-corner,.38,top-lip)
  for(let i=1;i<streetEdge.length;i++){
    const [a,b]=streetEdge[i-1],[u,v]=streetEdge[i],len=Math.hypot(u-a,v-b),yaw=Math.atan2(b-v,u-a)
    k.out(0xb4a897,(a+u)/2,y/2,(b+v)/2,len+.045,y,.17,yaw)
    k.out(cream,(a+u)/2,y,(b+v)/2,len+.054,.095,.23,yaw)
    k.solid((a+u)/2,(b+v)/2,Math.abs(u-a)+.17,Math.abs(v-b)+.17,0)
  }
  const width=stairRight-stairLeft,center=(stairRight+stairLeft)/2
  for(let i=0;i<rises;i++){
    const h=y*(rises-i)/rises,z=top+i*run
    // The top tread is part of the landing.
    if(i)k.out(0xd9cbb6,center,h/2,z-run/2,width,h,run)
    k.box(0x938b7c,center,h+.002,z-.062,width-.06,.006,.045)
    // Narrow stone cheeks support the pots outside the clear stair width.
    for(const x of stepSides){
      const v=z-run/2
      if(i)k.out(cream,x,h/2,v,potsWidth,h,run)
      k.cyl(0xb2a69b,x,h+.072,v,.26,.144,.26)
      k.column(0xe7ded0,x,h+.173,v,.306,.151,.306)
      k.cyl(0xfff9f1,x,h+.241,v,.346,.05,.346)
      landingFlowers(k,x,h+.307,v,i)
    }
  }
  for(const u of stepSides){
    const x=u+Math.sign(center-u)*(potsWidth/2-.043)
    k.solid(u,(top-run+foot)/2,potsWidth,foot-top+run,0)
    for(const i of [0,2,4]){
      const h=y*(rises-i)/rises,z=top+(i-.5)*run
      k.cyl(metal,x,h+.41,z,.064,.82,.064)
    }
    for(const h of [.57,.82]){
      const a=top-run/2,b=foot-run/2
      k.line(metal,[x,y+h,a],[x,y/rises+h,b],.036)
      k.line(metal,[x,y+h,a-.2],[x,y+h,a],.036)
      k.line(metal,[x,y/rises+h,b],[x,y/rises+h,b+.2],.036)
    }
  }
  // Low black blocks follow the kerb tangent, with reflective diagonal
  // strips on all four faces.
  for(const {x,z,yaw,c,s} of bumpers){
    const mid=y+bumperHeight/2
    k.box(0x252629,x,mid-.013,z,bumperWidth,bumperHeight-.026,bumperDepth,yaw)
    k.box(0x49494a,x,y+bumperHeight-.013,z,bumperWidth+.004,.026,bumperDepth+.004,yaw)
    for(const side of [-1,1]){
      const v=side*bumperDepth/2,u=side*bumperWidth/2
      for(const t of [-.161,.161])
        k.box(0xffc62c,x+t*c+v*s,mid,z-t*s+v*c,.014,.332,.147,yaw+Math.PI/2,-.394)
      k.box(0xeab630,x+u*c,mid,z-u*s,.014,.332,.147,yaw,-.394)
    }
    k.shadow(x,y+.007,z,1.02,.94)
  }
  // Square two-tone stone tree well, with a border of red flowers.
  k.out(0x8b8580,treeX,y+.148,treeZ,bedHalf*2-.104,.296,bedHalf*2-.104)
  k.out(0xd8d3c7,treeX,y+.337,treeZ,bedHalf*2,.082,bedHalf*2)
  k.box(0x594831,treeX,y+.386,treeZ,bedHalf*2-.27,.024,bedHalf*2-.27)
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const d=(i-2.5)*.304
    landingFlowers(k,treeX+s*d,y+.463,treeZ+s*.76,i)
    landingFlowers(k,treeX+s*.76,y+.463,treeZ-s*d,i+2)
  }
  k.column(0x644632,treeX,y+2.32,treeZ,.434,4,.434)
  for(let i=0;i<5;i++){
    const a=i*2.4
    k.line(0x6a5036,[treeX,y+2.2+i*.24,treeZ],
      [treeX+1.46*Math.sin(a),y+4.46,treeZ+1.46*Math.cos(a)],.115)
  }
  k.shadow(treeX,y+.008,treeZ,6.74,6.74)
  for(let j=0;j<37;j++){
    const a=j*2.4,r=2.34*Math.sqrt(j/37),w=2.08+.48*Math.sin(j*5)
    k.ell([0x38653b,0x668840,0x80a14a,0x517c41][j%4],treeX+r*Math.sin(a),
      y+5.73-.82*r+.28*Math.cos(a*4),treeZ+r*Math.cos(a),w,w*1.08,w)
  }
  for(let i=0;i<16;i++)k.ell([0x457139,0x5c813d,0x738f40][i%3],corner+.15,y+.48+.06*Math.sin(i*4),
    lip+.52+i*.54,.91,.86,.83)
  for(const z of [lip+3.5,top-.6])k.column(cream,corner+.49,.02,z,.65,1.12,.65)
}
// Match the curved stone soffit to the paving above. Extruded slabs also
// give the flight camera the actual outline instead of a rectangular hull.
function stoneDeck(k,outline,y,name){
  const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  const deck=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.37,bevelEnabled:false}).rotateX(-Math.PI/2),
    new T.MeshLambertMaterial({color:cream}))
  deck.name=name
  deck.position.y=y-.39
  deck.castShadow=deck.receiveShadow=true
  k.group.add(deck)
}
export function buildApronSection(k,outline,rim,name){
  k.floor(outline,apron.level,'#d6cab7')
  stoneDeck(k,outline,apron.level,name)
  edge(k,rim,apron.level,true,false)
}
function complexApron(k){
  const y=apron.level,water=fountainSite.y,top=y-.39
  buildApronSection(k,front,front,'综合楼 · 南侧架空平台')
  // Inset the piles along the inward normal so the curved corners overhang
  // their supports. A short capital and a darker waterline frame each shaft.
  for(let i=3;i<front.length-1;i+=4){
    const [a,b]=front[i-1],[u,v]=front[i+1],scale=.85/Math.hypot(u-a,v-b)
    const x=front[i][0]+(v-b)*scale,z=front[i][1]-(u-a)*scale
    k.column(0xd0c2ac,x,top/2,z,.72,top,.72)
    k.column(0x998e76,x,water,z,.76,.24,.76)
    k.column(0xb3a591,x,y-.46,z,.94,.18,.94)
  }
}
export function lakeDecks(k){
  k.floor(terrace,waterfront.level,'#d6cab7')
  // The stone deck runs beneath the curved paving to the column bases.
  stoneDeck(k,[...westEdge,[rearWest,rearZ],[rearWest,1077]],waterfront.level,'行政楼 · 花桥至北廊沿水平台')
  streetLanding(k)
  // Keep both the bridge and the recessed west doors free of railing.
  edge(k,westEdge,waterfront.level,true)
  edge(k,westReturn,waterfront.level,true)
  edge(k,southEdge,waterfront.level,true)
  for(const [x,u] of [[corner,doorX-3.35],[doorX+3.35,right]])edge(k,[[x,doorZ],[u,doorZ]],waterfront.level,true)
  for(const x of [1166,1175])for(const z of [1056,1066,1085])k.column(cream,x,.37,z,.68,.77,.68)
  complexApron(k)
  // The narrow stone lip runs along the lake-facing edge between the halls.
  k.out(cream,canalX,.095,1035,.32,.21,28)
  edge(k,[[canalX,1021],[canalX,canalZ]],.2)
  k.solid(canalX,1035,.32,28,0)
  // Flowering vines below the handrail of the pedestrian bridge.
  for(const {side,west,east} of landings)for(let j=0;j<174;j++){
    const x=1112+j*.3
    if(x>west-.3&&x<east+.3)continue
    const z=1079+side*2.13,y=dockHeight
    k.ell(j%3?0x4e6635:0x30482c,x,y+.03,z,.62,.42,.48)
    for(let i=0;i<3;i++)k.ell([0xa92b58,0xd55165,0x883843,0x5d7133][(i+j)%4],
      x+.12*Math.sin(j+i),y+.01+.18*Math.cos(j*3+i),z+.19*side,.35,.24+.13*Math.sin(i+j),.21)
  }
}

// Each opening shares its outline with the slab cutout and the rail.
// Periodic splines follow the visible edges in the north-up aerial.
function opening(points,spacing=.68){
  const path=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),true)
  return path.getSpacedPoints(Math.ceil(path.getLength()/spacing)).slice(0,-1).map(p=>[p.x,p.z])
}
// Independent light well at the auditorium. Its back edge clears the
// end pier of the canopy and its two front lobes curve around the footpath.
const wellOffset=courtEast-1321.95
const flagOffset=plazaAxis-1294
export const eastWell=opening([
  [1322.32,1094.86],[1323.46,1093.12],[1323.77,1091.2],[1325.2,1090.18],
  [1327.54,1089.92],[1330.38,1090.56],[1331.71,1092.04],[1331.95,1094.15],
  [1332.3,1096.06],[1331.5,1097.16],[1329.7,1097.4],[1326.96,1096.51],
  [1324.11,1096.52],[1322.74,1095.94]
].map(([x,z])=>[x+wellOffset,z]))
// The east rim follows the 工一 colonnade, staying south of the bridge joint at z=952.5.
// The flights project over the parking level. Close the slab in a
// straight line at the first riser, but leave that edge free of rail.
const {stairWest,stairEast,lip:stairLip}=courtLanding
const northRim=[
  [stairEast,stairLip],[1275.32,983.82],[1277.42,985.54],[1282.25,986.62],
  [1285.5,991.2],[1288.6,993.88],[1293.68,994.18],[1297.51,991.35],
  [1299.04,986.34],[1303.3,983.83],[1310.7,984.2],[1316.5,985.2],
  // Round the guard past the foot of the 工一 stair pier at (1320.5, 978.845).
  [1319.85,982.9],[1319.48,979],[1318.5,973],[1318.3,969.5],[1320.6,963.1],
  [1320.6,958],[1317,954.5],[1312,953.8],[1300,954.6],
  [1292.4,953.9],[1286,953.35],
  [1280.1,950.4],[1276.26,949.95],[1272.2,951.3],[1268.4,954.95],
  [1267.16,960.2],[1268.7,966.4],[1269.17,969.36],[1268.11,971.81],
  [1265.9,974.06],
  [1264.81,977.5],[1265.05,980.86],[1266.29,982.17],[stairWest,stairLip]
]
const northCourt=curve(northRim,308)
// A short west hook curls back towards the parking lane. Two shallow
// scallops follow the south parapet, leaving paving across the lobby axis.
const hallCourt=opening([
  [1305.8,1013],[1304.5,1009.57],[1300.15,1008.61],[1296.7,1007.9],
  [1288.65,1006.97],[1282.7,1005.92],[1276.8,1004.03],[1273.2,1005.38],
  [1271.72,1008.48],[1271.16,1012.7],[1265.41,1016.56],[1263.96,1020.02],
  [1265.23,1023.43],[1269.44,1024.31],[1272.9,1022.88],[1275.41,1018.24],
  [1278.56,1016.92],[1284.55,1018.57],[1288.19,1018.65],[1294.02,1016.89],
  [1300.13,1017.57],[1303.96,1016.37]
],.43)
// South portico. The small slot runs along the foot of the west stair.
// At the flags the broad shoulder curls into a narrower, off-centre tail.
const flagCourt=opening([
  [1281.1,1079.2],[1282.6,1076.6],[1287.1,1075.1],[1290.6,1073.2],
  [1293.2,1069.3],[1296.3,1068.55],[1301.1,1070.5],[1305.9,1074.8],
  [1307,1079.1],[1305.1,1082.9],[1300.3,1085.6],[1297.2,1089.5],
  [1294.0,1091.2],[1290.7,1090.4],[1288.1,1085.7],[1285.9,1083.9],
  [1282.3,1082.2]
].map(([x,z])=>[x+flagOffset,z]),.43)
const westCourt=opening([
  [1267.1,1044.6],[1267.9,1042.85],[1269.8,1042.4],[1273.6,1042.98],
  [1278.2,1042.14],[1280.84,1042.91],[1281.83,1045.55],[1280.65,1048.07],
  [1277.67,1048.7],[1273.6,1047.67],[1269.6,1047.55],[1267.74,1046.63]
],.43)
// The long north edge passes two banks of parking. The east rim wraps
// the exposed corner pier and then meets the foot of the switchback.
const stairCourt=opening([
  [1280.65,1034.4],[1282.6,1030.4],[1287.45,1028.35],[1296.1,1029.1],
  [1304.4,1028.75],[1310.65,1027.3],[1316.1,1028.41],[1318.82,1032.36],
  [1318.58,1037.4],[1317.84,1041.2],[1319.45,1045.8],[1320.53,1049.24],
  [1320.1,1051.28],[1318.61,1052.48],[1317.82,1054.91],[1316.38,1056.9],[1312.4,1058.62],
  [1307.98,1057.5],[1304.64,1053.4],[1302.07,1051.38],[1295,1051.3],
  [1291.05,1049.6],[1288.36,1044.43],[1284.55,1041.21],[1281.3,1038.05]
],.43)
export const courts=[flagCourt,westCourt,stairCourt,hallCourt,northCourt,eastWell]

const openings=courts.map(loop=>{
  const xs=loop.map(([x])=>x),zs=loop.map(([,z])=>z)
  return {loop,west:Math.min(...xs),east:Math.max(...xs),north:Math.min(...zs),south:Math.max(...zs)}
})
export function inOpening(x,z,r=0){
  const gap=r+.105
  for(const {loop,west,east,north,south} of openings){
    if(x<west-gap||x>east+gap||z<north-gap||z>south+gap)continue
    if(inside(x,z,loop))return true
    for(let i=0;i<loop.length;i++){
      const [a,b]=loop[i],[u,v]=loop[(i+1)%loop.length],dx=u-a,dz=v-b
      const t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1)
      if((x-a-t*dx)**2+(z-b-t*dz)**2<=gap*gap)return true
    }
  }
  return false
}
export function palmCourt(k){
  const {box,solid,column}=k
  for(const loop of courts){
    // Keep the handrail smooth without putting a post at every spline sample.
    const rim=loop===northCourt?loop:[...loop,loop[0]]
    edge(k,rim,4.6,false,false,loop===eastWell?1:4)
  }
  courtyardParking(k)
  for(const x of [1278,1285,1313])for(const z of [x===1313?1060.45:1058,1085]){
    column(cream,x,1.91,z,.71,3.82,.71)
    solid(x,z,.75,.75,0)
    box(0xfff4ce,x,3.58,z+(z<1070?1.7:-1.7),1.7,.09,.33)
  }
  for(const x of [1274,1313])for(const z of [1065,1075,1080]){
    column(cream,x,1.93,z,.65,3.86,.65)
    solid(x,z,.7,.7,0)
  }
  for(const x of [1283,1297,courtLaneX-passageHalf,courtLaneX+passageHalf]){
    column(cream,x,1.91,1020,.71,3.82,.71)
    solid(x,1020,.71,.71,0)
  }
  const lights=new T.Group()
  lights.name='棕榈天井 · 夜间照明'
  for(const x of [1287,1306])for(const z of [1067,1086]){
    const lamp=new T.PointLight(0xfff2ce,79,21,1.8)
    lamp.position.set(x,3.4,z);lights.add(lamp)
  }
  lights.visible=false
  k.group.add(lights)
  return lights
}

function parkingPalms(k,name,beds,crownScale){
  for(const [x,z] of beds){
    k.out(0x999487,x,.15,z,1.94,.18,1.94)
    k.box(0x586d39,x,.25,z,1.7,.04,1.7)
    k.shadow(x,.27,z,2.1,2.1)
    k.solid(x,z,1.94,1.94,0)
  }
  palms(k.group,name,beds.map(([x,z],i)=>[x,z,[.88,.84,.93][i%3]]),{fine:true,crownScale})
}

// Only the ground-level spaces beneath the elevated walk hold vehicles.
function courtyardParking(k){
  const {box}=k
  const edge=courtLaneX-4
  k.floor([[1263,1000],[edge,1000],[edge,1039],[1263,1039]],.081,'#bcb7ac')
  // Continuous paving beneath all three south openings, right up to
  // the kerb of 求是路. The alley and the parking bays share this level.
  const kerb=courtLaneX-passageHalf
  k.floor([[1266,1039],[kerb,1039],[kerb,1092],[1266,1092]],.081,'#bcb7ac')
  // The north court extends under the curved return at the lakeside stair.
  k.floor([[1263,930],[1289,930],[1289,951.75],[kerb,951.75],
    [kerb,1000],[1263,1000]],.081,'#b9b7b1')
  // Six pairs flank the parking aisle. The gap at the north-east end
  // of the parking row keeps the turn onto 求是路 clear.
  const bay=i=>1269.8+i*2.72
  const beds=[964.3,970.85].flatMap(z=>[1,3,5,7,9,11].map(i=>[bay(i),z]))
  beds.push([bay(0),1020.8],[bay(3),1011.5],[bay(6),1013.5],[bay(11),1012.2])
  parkingPalms(k,'综合楼 · 北庭停车场棕榈',beds,.68)
  const paint=[0xecebe7,0x34404a,0xc3c7ca,0x193349,0xeeeeec,0xd8dae0,0x51565b]
  // A few spaces back onto piers. Face those cars and their bay markings
  // the other way so every driver can pull forward into an open aisle.
  function row(start,z,n,dir,empty=[],colors={},reverse=[]){
    for(let i=0;i<=n;i++){
      const x=start+i*2.72
      box(0xe2b44d,x-1.36,.105,z,.094,.025,5.28)
      if(i===n)break
      const facing=reverse.includes(i)?-dir:dir
      box(0xe2b44d,x,.105,z-facing*2.59,2.72,.025,.1)
      if(empty.includes(i))continue
      const color=colors[i]??paint[(i+Math.floor(z))%paint.length]
      parkCar(k.group,{x,y:.081,z,yaw:facing>0?Math.PI:0,color})
      k.parkedSolid('car',x,z,1.94,4.4,0)
    }
  }
  row(1267.1,945.4,8,1,[2])
  // The first row stops short of the turn into 求是路. Keep the planted bays clear.
  row(bay(0),960.6,7,-1,[0,3,5])
  row(bay(2),974.7,17,1,[2,8,10,14],{1:0x922e32,5:0x232930,6:0x313638},[0])
  row(bay(0),989.4,14,1,[1,3,6,12],{7:0x31373e,9:0x545c63})
  // Leave a walking gap between the bumpers and the thirteenth column.
  row(bay(0),1009.4,6,-1,[3])
  row(bay(6),1014,8,-1,[0,5])

  // The stair well looks down onto two facing rows. Reserve full bays
  // for the trees and leave an east-west drive between the bumpers.
  row(1270.4,1033.5,18,-1,[6,11,13,16],{3:0x922e32,14:0xf2eee7},[3,4])
  const south=i=>1289+i*2.72
  row(south(-2),1046.5,12,1,[2,5,7,10],{3:0xba3934,8:0xe36b17},[11])
  row(south(0),1061.4,12,-1,[1,4,8,9],{0:0x99352f,3:0xe36b17,6:0x30383d,7:0x344047,11:0x292e32})
  // Dark cars at the small well; a single light car by the flags.
  row(1268.8,1045.5,5,1,[2],{0:0x30383d,1:0x1d262b,3:0x292e32,4:0x1d262b})
  row(1277.7,1064.9,2,1,[0])
  row(1277.7,1075.6,2,-1,[0],{1:0x344047})
  row(south(0)+flagOffset,1086.3,5,-1,[0,1,2,4],{3:0xeeeeea})
  parkingPalms(k,'南门 · 停车庭棕榈',[
    [1285.9,1037.4],[1296,1037.3],[1308.4,1037.3],
    [south(3),1048.1],[1313.6,1050.5],
    [1287.2+flagOffset,1079.25],[south(2)+flagOffset,1085.35],[1300.3+flagOffset,1074.9]
  ],.66)
}
