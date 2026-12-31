import {axes} from './administrationPlan.js'
import {northWing,southWing,eastBay,upperNorthCourt} from './complexPlan.js'
import {shaft,bayWidth,center620,buildRooms,eastGlass,eastFront,eastWindowBack,eastEntry,southWingStart,northBack,officeLine as partition,southBack,southAisle} from './sixthRooms.js'
import {wellOutline,southeastCorner,westCornerPier,northVoids,southVoids,southNotch} from './thirdGallery.js'

// The north wing faces the lake. Local x increases towards the gate,
// z towards the administration building. The seventh floor sits below the open roof terrace.
export const storey=4.6,sixth=5*storey
export const terraceLevel=7,terraceY=terraceLevel*storey,pergolaY=terraceY+3.08
export {southWingStart}
export const lab620={x:1207+center620,z:988.35,y:sixth}
export const lab620Start={area:'campus',x:lab620.x,z:lab620.z+1.46,ground:sixth,
  yaw:0,pitch:.2,label:'620'}

// Keep a continuous path outside the north piers. The two wider ends
// of the west terrace still turn at the same pair of shoulders.
const {x:cornerX,z:cornerZ,diameter}=westCornerPier
export const lakeBalcony={west:-40.26,returnX:-36.36,half:9.35,north:-19.24,lakeEdge:-18.45,step:-22,inset:.29,
  piers:[[cornerX,-cornerZ],[-39.12,-8.25],[-39.12,0],[-39.12,8.25],[cornerX,cornerZ]],diameter}
const {west,returnX,half,north,lakeEdge,step,inset}=lakeBalcony
const northRail=north+inset,lakeRail=lakeEdge+.35,turn=step-inset
// Only the two middle bays project past the pier line. Follow the same
// two returns when setting out the guard, paving, fascia and walking edge.
export function sixthWestEdge(z,offset=0){
  return (Math.abs(z)<=half-offset?west:returnX)+offset
}
function westProfile(edge,offset){
  const shoulder=step-offset,lip=north+offset,end=returnX+offset
  const back=[[shoulder,edge],[shoulder,lip],[end,lip],[end,-half+offset],[west+offset,-half+offset]]
  const profile=[...back,...back.map(([x,z])=>[x,-z]).reverse()]
  profile[0][1]=offset?lakeRail:lakeEdge
  return profile
}
const westSlab=westProfile(-17.85,0)
// Facade faces use their own local axis. Keep the endpoints in increasing
// order even where the outside normal reverses at the two steps.
export const sixthWestFascias=westSlab.slice(1).map(([x,z],i)=>{
  const [a,b]=westSlab[i]
  if(x===a)return z>b?['west',b,z,-x]:['east',-b,-z,x]
  return x>a?['south',a,x,z]:['north',-a,-x,-z]
})
const court=northVoids[5]
const notchRail={left:court.left-.22,right:court.right+.22,back:court.back+.22}
const bayRailNorth=eastBay.north+.22,bayRailSouth=eastBay.south-.22
function outline(profile,edge){
  const margin=17.85+edge,outer=margin?southWing.rail:southWing.edge
  const east=margin?northWing.rail:northWing.edge
  const bay=margin?eastBay.rail:eastBay.edge
  const from=margin?bayRailNorth:eastBay.north,to=margin?bayRailSouth:eastBay.south
  const {left:l,right:r,back}=margin?notchRail:court,front=profile[0][1]
  return [[east,front],[r,front],[r,back],[l,back],[l,front],...profile,...southNotch(5,-edge,margin),
    [outer,-edge],[outer,to],[bay,to],[bay,from],[east,from]]
}
const slab=outline(westSlab,-17.85)
const rail=outline(westProfile(-17.4,inset),-17.4)
export const sixthRails=[...rail,rail[0]]
export function insideSixthRail(x,z){
  const {left,right,back}=southVoids[5]
  if(x>=left&&x<=right&&z>=back-.45)return false
  if(x>=notchRail.left&&x<=notchRail.right&&z<=notchRail.back)return false
  const east=z<bayRailNorth?northWing.rail:z>bayRailSouth?southWing.rail:eastBay.rail
  return x>=sixthWestEdge(z,inset)&&x<=east&&
    (x<=turn?Math.abs(z)<=-northRail:z>=lakeRail&&z<=17.4)
}
export const balconyStart={area:'campus',ground:sixth,x:1179.25,z:988.1,
  yaw:1.205,pitch:-.11,label:'综合楼 · 六楼临湖阳台'}
export const frontBalconyStart={...balconyStart,x:1180.25,z:997+southAisle,
  yaw:Math.PI-balconyStart.yaw,label:'综合楼 · 六楼正面阳台'}
export function onSixthBalcony(p){
  const x=p.x-1207,z=p.z-997
  return p.ground===sixth&&insideSixthRail(x,z)&&x<(z<0?axes[1]:southWingStart)&&Math.abs(z)>3
}
export const cornerStart={area:'campus',ground:sixth,x:1207+(southeastCorner.wallX+southWing.east)/2,z:997+southAisle,
  yaw:-1.93,pitch:-.075,label:'综合楼 · 六楼东南角'}
export function onCornerDeck(p){
  const x=p.x-1207,z=p.z-997
  return p.ground===sixth&&x>southeastCorner.wallX&&z>southeastCorner.wallZ&&insideSixthRail(x,z)
}

export function buildSixth(k){
  const {box:b,out,sign}=k
  const stone=0xf3ebda,trim=0xa6c1bc,teal=0x16545c,slate=0x354851,
    glass=0x435968,steel=0x899698,white=0xfffcf5
  const y=sixth,x=lab620.x-1207,z=lab620.z-997
  const solid=(u,v,w,d)=>k.solid(u,v,w,d,5)
  const block=(col,u,h,v,w,t,d)=>b(col,u,y+h,v,w,t,d)
  const wall=(u,v,w,d)=>{
    block(stone,u,2.1,v,w,4.2,d)
    block(trim,u,.51,v,w+.016,1.02,d+.016)
    block(slate,u,.07,v,w+.024,.14,d+.024)
    solid(u,v,w,d)
  }
  // The structural ring supports the main floor. Add the outer strip and
  // both projecting lips, with a single tiled finish over the joints.
  function extend(x1,x2,z1,z2){
    out(0xd7c3aa,(x1+x2)/2,y-.204,(z1+z2)/2,x2-x1,.407,z2-z1)
  }
  extend(west,returnX,-half,half)
  extend(returnX,step,north,-17.85)
  extend(step,court.left,lakeEdge,-17.85)
  extend(court.right,northWing.edge,lakeEdge,-17.85)
  extend(returnX,step,17.85,-north)
  const {wallX,pierX,pierZ,diameter}=southeastCorner
  solid(pierX,pierZ,diameter,diameter)
  k.solid(pierX,pierZ,diameter,diameter,6)
  k.floor(slab,y+.013,'#dfddd2',[wellOutline,shaft])
  for(let i=1;i<sixthRails.length;i++){
    const [a,c]=sixthRails[i-1],[u,v]=sixthRails[i]
    solid((a+u)/2,(c+v)/2,Math.abs(u-a)+.12,Math.abs(v-c)+.12)
  }
  const back=northBack
  const halfBay=bayWidth/2
  for(const side of [-1,1]){
    const rear=side<0?northBack:southBack
    // Preserve the desks against the rear walls. Only the occupied bays
    // have sills and mullions. 620 has its own see-through sash below.
    const end=side<0?northWing.east:wallX
    const {left,right}=side<0?upperNorthCourt:southVoids[5]
    for(const [a,c] of [[side<0?x+halfBay:southWingStart,left],[right,end]]){
      const mid=(a+c)/2
      out(glass,mid,y+2.1,rear,c-a,4.2,.3)
      out(0xd7c3aa,mid,y+.56,rear+side*.12,c-a,1.12,.36)
      solid(mid,rear,c-a,.34)
      for(const h of [1.21,2.46,3.43])block(slate,mid,h,rear+side*.26,c-a,.084,.1)
      for(let i=Math.ceil(a/2.13);i*2.13<c;i++)block(slate,i*2.13,2.64,rear+side*.18,.09,3.1,.1)
    }
    for(const u of [-27,-18,-9,0,9,18,27,36,43,52]){
      if(side>0&&u>eastEntry)continue
      const v=side<0?-7.8:southAisle
      block(steel,u,4,v,2.3,.22,.44)
      block(white,u,3.86,v,2.22,.065,.38)
    }
    for(const u of [-29,13])block(white,u,4.08,side*3.65,.49,.08,2.26)
  }
  // Turn the north glazing at the pier to leave the full east gallery open.
  for(const [u,a,c] of [[northWing.east,northBack,-8.65],[eastGlass,eastFront,eastWindowBack]]){
    const v=(a+c)/2
    out(glass,u,y+2.1,v,.32,4.2,c-a)
    out(0xd7c3aa,u+(u===eastGlass?0:.17),y+.59,v,.35,1.18,c-a)
    solid(u,v,.32,c-a)
    // The east rooms share the exterior frames with the other four floors.
    if(u===eastGlass)continue
    for(let i=a;i<c;i+=1.9)block(slate,u+.2,2.67,i,.1,3.1,.12)
    for(const h of [1.21,2.46,3.43])block(slate,u+.2,h,v,.095,.08,c-a)
  }
  // Main entrance on the south side. Pocket doors leave the aisle open.
  for(const dir of [-1,1]){
    const span=halfBay-1,mid=x+dir*(1+span/2)
    wall(mid,z,span,.16)
    block(slate,mid,2.05,z+.095,span-.55,1.38,.052)
    block(0x93adb3,mid,2.05,z+.13,span-.71,1.22,.03)
    block(stone,mid,2.05,z+.16,.075,1.24,.035)
    block(stone,mid,1.77,z+.16,span-.7,.056,.035)
    wall(x+dir*halfBay,(z+back)/2,.16,z-back)
    block(teal,x+dir,1.43,z,.13,2.86,.31)
    block(steel,x+dir*.95,1.07,z,.052,.41,.09)
  }
  block(stone,x,3.49,z,2,1.44,.2)
  block(teal,x,2.78,z,2.17,.12,.36)
  block(slate,x,3.22,z+.13,2.14,.8,.15)
  sign(x,y+3.22,z+.212,2.06,.72,0,'620','','#10565d','#fff7dd')
  sign(x,y+3.21,z-.115,2.06,.65,Math.PI,'620')
  sign(upperNorthCourt.left-1.83,y+3.26,-8.53,2.78,.52,0,'← 620　　电梯 →')
  sign(7.4,y+3.91,southAisle+.885,2.56,.51,Math.PI,'院长办公室　会议室 →')
  sign(-23.4,y+3.25,southAisle-.885,2.62,.51,0,'← 620　　电梯 →')

  // Looking in from the corridor, both office doors are on the left
  // of their respective bays. The east door lines up with the open sash.
  const wood=0xe2bb85,graphite=0x253943
  block(0xe8e4da,x,4.16,(back+z)/2,bayWidth-.16,.05,z-back)
  block(stone,x,.56,back,bayWidth,1.12,.23)
  solid(x,back-.15,bayWidth,.54)
  block(white,x,1.14,back,bayWidth,.1,.44)
  for(const dx of [-4.12,-2.08,0,2.04,4.12])block(slate,x+dx,2.65,back,.074,3.1,.14)
  for(const h of [1.23,3.54])block(slate,x,h,back,bayWidth,.086,.15)
  block(0x91aaad,x,3.86,back,bayWidth-.04,.59,.1)
  function northLab(center,half,personal=false){
    // The two window offices together occupy half of each north bay.
    wall(center,(back+partition)/2,.14,partition-back)
    for(const side of [-1,1]){
      const name=personal?(side<0?'张老师办公室':'黄老师办公室'):'教师办公室'+(side<0?'一':'二')
      const left=center+(side<0?-half+.09:.14),door=left+.9,right=center+(side<0?0:half-.08)
      wall(left+.014,partition,.188,.14)
      wall((left+1.7+right)/2,partition,right-left-1.7,.14)
      for(const s of [-1,1]){
        block(teal,door+s*.787,1.25,partition,.084,2.5,.22)
        block(steel,door+s*.787,1.04,partition+.119,.054,.38,.047)
      }
      block(stone,door,3.34,partition,1.59,1.72,.14)
      block(teal,door,2.48,partition,1.67,.088,.24)
      sign(door+.05,y+2.82,partition+.111,2.04,.46,0,name)
      // Wood-framed glazed panels beside each office doorway.
      const u=left+2.89
      block(steel,u,2.08,partition+.084,2.07,1.83,.048)
      for(const s of [-1,1]){
        block(0x8fa9af,u+s*.49,2.08,partition+.114,.93,1.7,.032)
        block(0xc2d5d2,u+s*.49,1.59,partition+.134,.93,.71,.01)
      }
      block(0xc29264,u,1.15,partition+.12,2.17,.085,.21)

      block(white,u,4.05,-14.12,2.13,.078,.38)
      const cabinet=right-.42
      block(0xbc9974,cabinet,1.1,-14.24,.71,2.18,1.68)
      solid(cabinet,-14.24,.71,1.68)
      for(let i=0;i<3;i++){
        block(slate,cabinet-.36,1.02+.44*i,-14.24,.06,.38,1.55)
        for(let j=0;j<10;j++)block([teal,stone,steel,0xb75f49][(j+i)%4],cabinet-.405,1.02+.44*i,-14.92+j*.15,.14,.33,.13)
      }
      desk(left+2.28,-14.55,1.73,.77)
      workstation(left+2.28,-14.55,1,1)
    }
    // Leave a continuous cross aisle behind the student chairs to both doors.
    const v=-9.91,w=half-1.09
    for(const side of [-1,1]){
      const u=center+side*(.92+w/2)
      desk(u,v,w,1.24)
      block(wood,u,.994,v,w-.036,.4,.046)
      for(const row of [-1,1])for(let i=0;i<3;i++){
        const cx=u+w*(i-1)/3
        workstation(cx,v+row*.31,row,i+1,personal&&side<0&&row<0&&i===0)
      }
    }
  }
  for(const dx of [-3.3,-1.4,1.4,3.3])block(white,x+dx,4.02,-10.91,.28,.1,2.11)
  // A noticeboard on the end wall above the west desks.
  const board=(col,h,v,t,d,depth=.045)=>block(col,x-halfBay+.08+depth,h,v,.036,t,d)
  board(wood,2.29,-10.29,1.24,2.46)
  board(0x657e7d,2.29,-10.29,1.14,2.36,.07)
  for(let i=0;i<5;i++){
    const h=2.26+.074*(i%3),v=-11.15+i*.43
    board(i===2?0xf8d285:0xf4efe1,h,v,.56,.37,.092)
    for(let j=0;j<4;j++)board(j===0?teal:trim,h+.12-j*.079,v,.023,.24,.114)
    board(0xcb7040,h+.231,v,.05,.05,.125)
  }

  // Desks and chairs share their dimensions with the walk blockers.
  function desk(u,v,w,d){
    k.shadow(u,y+.022,v,w+.45,d+.65)
    block(0xa77b56,u,.727,v,w,.076,d)
    block(0xe8c697,u,.775,v,w+.023,.04,d+.018)
    for(const side of [-1,1])block(steel,u+side*(w/2-.11),.37,v,.075,.72,d-.11)
    solid(u,v,w,d)
  }
  function workstation(u,v,dir,index,personal=false){
    // dir points from the screen to the chair.
    const at=(col,dx,h,d,w,t,l)=>block(col,u+dx,h,v+dir*d,w,t,l)
    const accent=personal?0xffb848:[0x81cbc8,0x659eaf,0x85afbb][index%3]
    at(graphite,0,.82,-.18,.34,.035,.21)
    at(steel,0,.965,-.18,.075,.29,.083)
    at(graphite,0,1.22,-.18,.77,.49,.065)
    at(0x244758,0,1.225,-.143,.71,.424,.018)
    at(accent,0,1.405,-.13,.704,.039,.012)
    for(let i=0;i<4;i++)at(i===1?accent:0xa6c5c7,-dir*.127,1.32-i*.071,-.129,.34-.045*((i+index)%3),.019,.013)
    at(0x367082,dir*.193,1.215,-.131,.218,.259,.012)
    at(graphite,0,.815,.14,.51,.031,.158)
    at(steel,0,.832,.14,.43,.005,.1)
    k.ell(graphite,u+.34*dir,y+.824,v+.14*dir,.09,.055,.135)
    const seat=v+dir*.55
    k.cyl(steel,u,y+.223,seat,.074,.405,.074)
    k.cyl(graphite,u,y+.08,seat,.4,.063,.4)
    at(graphite,0,.46,.55,.49,.1,.44)
    at(personal?0xb27846:0x4c686f,0,.758,.748,.488,.56,.08)
    solid(u,seat,.49,.47)
    if(personal){
      // A small reading lamp and a blue notebook mark the northwest seat.
      at(0x3f80a3,.551,.822,.113,.254,.05,.295)
      at(white,.54,.853,.112,.21,.014,.262)
      at(teal,.56,.883,.115,.016,.018,.23)
      k.cyl(steel,u-.395,y+.829,v,.214,.066,.214)
      k.line(teal,[u-.395,y+.85,v],[u-.395,y+1.41,v+.16],.021)
      k.line(teal,[u-.395,y+1.41,v+.16],[u-.36,y+1.59,v+.13],.021)
      k.cyl(0xf4aa42,u-.36,y+1.563,v+.13,.26,.161,.12)
      k.cyl(white,u-.36,y+1.482,v+.13,.23,.013,.23)
    }else if(index%2){
      k.cyl(index%3?teal:0xc47853,u-.435*dir,y+.89,v,.136,.19,.139)
    }else{
      at(index%3?0x668898:0xd99752,-.407*dir,.831,.05,.198,.063,.285)
    }
  }
  northLab(x,halfBay,true)
  buildRooms({k,y,wall,block,solid,desk,workstation,northLab})
}
