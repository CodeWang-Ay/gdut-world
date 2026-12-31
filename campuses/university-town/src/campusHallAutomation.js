import {automationDoor,apron,northRoomFront,office214,westStair,waterEdge,westBank,northWing,southWing,eastBay,complexRoof} from './complexPlan.js'
import {axes,pierSpacing} from './administrationPlan.js'
import {buildComplexFloors,upperLabel,eastRoomLabel} from './complexFloors.js'
import {complexLift,heights,floorIndex} from './complexLift.js'
import {sixthRoomAt,southAisle,eastEntry,shaft,liftFace} from './sixthRooms.js'
import {wings,lakeDoor} from './complexWalls.js'
import {complexFacade} from './complexFacade.js'
import {buildAutomationEntrance} from './automationEntrance.js'
import {complexWell,wellOutline,complexEnd,complexPierAxes,complexReturns,northVoids,southVoids,southNotch,secondLandings,thirdFloor,lakeLink,southeastCorner,insideSeventhRail} from './thirdGallery.js'
import {buildSixth,sixth,lakeBalcony,insideSixthRail,onSixthBalcony,onCornerDeck,terraceLevel,terraceY,pergolaY,storey as H} from './complexSixth.js'
import * as T from 'three'
import {hallKit,PI} from './campusHallKit.js'
import {buildApronSection,buildWestStair,lowBars} from './lakeCourts.js'
import {randomSource} from './materials.js'

const X=1207,Z=997,east=PI/2
const sand=0xd7c3aa,cream=0xf0e3ce,gray=0x8c8780,ink=0x273a43
const white=0xfff9e9,teal=0x247f80,wood=0xd3a065,copper=0xb45c3b
const deskX=office214.west+3.65,deskZ=-13
const volunteerX=office214.door,volunteerZ=-10.71

function atEntrance(u,v,r){
  return u>=automationDoor.x-automationDoor.half-r&&u<=automationDoor.x+.55+r&&
    v>=automationDoor.north-r&&v<=automationDoor.south+r
}

export function nearCollege(x,z,ground){
  const u=x-X,v=z-Z
  if(u<=39)return u>=lakeBalcony.west-1&&Math.abs(v)<=1-lakeBalcony.north
  const f=floorIndex(ground)
  if(f===1&&atEntrance(u,v,.5))return true
  if(f>=2&&v>=eastBay.north-.5&&v<=eastBay.south+.5&&u<=eastBay.edge+.5)return true
  if(v<=-northWing.turn+.5&&v>=lakeBalcony.lakeEdge-.5&&f>=0)
    return u<=(f===2?northWing.thirdEdge:northWing.edge)+.5
  return f>=3&&u<=southWing.edge+.5&&v>=southWing.turn-.5&&v<=18.35
}

// The east rooms occupy part of the former 2F and 3F landings. Look
// them up before labelling the public galleries beneath and beside them.
export function thirdFloorRoomAt(p){
  if(p.ground===thirdFloor)return eastRoomLabel(2,p.x-X,p.z-Z)
}
export function northRoomAt(p){
  const x=p.x-X,z=p.z-Z
  if(x<northWing.west||x>northWing.thirdEast||z>northRoomFront)return
  const i=floorIndex(p.ground)
  if(i<0||x>(i===2?northWing.thirdEast:northWing.east))return
  if(i===5)return sixthRoomAt(p)
  if(i>0&&z< -wings[i].depth)return
  return upperLabel(i,x,z)
}

export function automation(parent){
  const k=hallKit(parent,'综合楼 · 自动化学院',X,Z)
  const {box:b,out,column,ell,cyl,line,sign,solid,person,group}=k
  const rnd=randomSource(214)
  const inlet=northVoids[0]
  const {center:cx,half:hw,depth:hz}=complexWell
  const stair=westStair
  const lowerEdge=waterEdge.filter(([,z])=>z<stair.start)
  lowerEdge.push([stair.outer-.28,stair.start])
  const raisedEdge=waterEdge.filter(([,z])=>z>=apron.window)
  // Stop the low paving at the first riser, leaving water under the flight.
  k.floor([...lowerEdge,[stair.outer-.08,stair.foot],[stair.inner,stair.foot],
    [stair.inner,stair.top],[apron.corner,apron.window],[apron.corner,apron.back],[36,18],
    [36,-18],[inlet.right,-18],[inlet.right,inlet.back]],.035,'#d1caba',[wellOutline])
  ring(38,18,hw,hz,-.587,1.176,gray,{x:apron.corner,z:stair.foot},{...inlet,left:-37},cx,{west:-37})
  // Extend the ground plinth just up to the pavement at the road bend.
  const curb=northWing.east+.47
  out(gray,(38+curb)/2,-.587,-11.5,curb-38,1.176,7.8)
  k.floor([[36,-15.4],[curb,-15.4],[curb,-7.6],[36,-7.6]],.035,'#d1caba')
  out(gray,(stair.inner+apron.corner)/2,-.587,(stair.foot+stair.top)/2,
    apron.corner-stair.inner,1.176,stair.top-stair.foot)
  out(gray,(stair.outer-37)/2,-.587,(stair.start+stair.foot)/2,
    -37-stair.outer,1.176,stair.foot-stair.start)
  const westDeck=[...raisedEdge,[apron.corner,apron.back],[apron.corner,apron.window]]
  buildApronSection(k,westDeck,raisedEdge,'综合楼 · 西南角架空平台')
  // The lake-facing building has a central sky well. Slabs, windows,
  // white horizontal balusters and the open roof all follow the ring.
  function ring(x,z,ix,iz,y,h,col,corner,northCut,offset=0,{west=-x,southCut}={}){
    for(const side of [-1,1]){
      const cut=side<0?northCut:southCut
      if(cut){
        const {left,right,back}=cut
        if(left>west)out(col,(left+west)/2,y,side*(z+iz)/2,left-west,h,z-iz)
        out(col,(right+x)/2,y,side*(z+iz)/2,x-right,h,z-iz)
        out(col,(left+right)/2,y,(back+side*iz)/2,right-left,h,side*back-iz)
      }else if(side===1&&corner){
        const {x:u,z:v}=corner
        out(col,(x+u)/2,y,(z+iz)/2,x-u,h,z-iz)
        out(col,(u+west)/2,y,(v+iz)/2,u-west,h,v-iz)
      }else out(col,(west+x)/2,y,side*(z+iz)/2,x-west,h,z-iz)
      if(side===1&&offset===cx&&y>0&&y<terraceLevel*H-.41){
        const a=offset+ix,l=shaft[0][0],r=shaft[1][0]
        out(col,(a+l)/2,y,0,l-a,h,2*iz)
        out(col,(r+x)/2,y,0,x-r,h,2*iz)
        for(const t of [-1,1])out(col,(l+r)/2,y,t*(iz+2)/2,r-l,h,iz-2)
      }else{
        const end=side<0?west:x,inside=offset+side*ix
        out(col,(end+inside)/2,y,0,Math.abs(end-inside),h,2*iz)
      }
    }
  }
  for(let f=1;f<=terraceLevel;f++){
    const y=f*H,corner=complexReturns[f]
    const railStart=corner?corner.x+.3:-37.8
    // On 5F the rail turns at the opening and continues along the deck.
    const gap=f===4?southNotch(f,17.4,.24):null
    // From 6F up the facade follows the stepped outline with its own guards.
    const southRail=f<=4
    const extended=f===3||f===4,railEnd=extended?southWing.rail:37.44
    ring(37.8,17.85,hw,hz,y-.204,.407,f===terraceLevel?gray:sand,corner,northVoids[f],cx,{
      west:f===5?lakeBalcony.returnX:-37.8,southCut:southVoids[f]
    })
    const {east}=complexRoof
    const strip=(a,b,c,d)=>out(f===terraceLevel?gray:sand,(a+b)/2,y-.204,(c+d)/2,b-a,.407,d-c)
    // The plaza supplies the 2F floor and the 3F slab south of Z=982.
    // Only bay 10 needs a projecting cap at the fourth-floor datum.
    if(f===1)k.floor([[37.6,-17.66],[northWing.east,-17.66],[northWing.east,-northWing.turn],[37.6,-northWing.turn]],y+.016,'#dfddd4')
    if(f===2)strip(east,northWing.thirdEdge,-17.85,complexEnd.north-Z)
    if(f>=3){
      strip(east,f===3?northWing.thirdEdge:northWing.edge,-17.85,eastBay.north)
      strip(east,eastBay.edge,eastBay.north,eastBay.south)
    }
    if(f>=2&&f<terraceLevel&&f!==5){
      const {wall,edge,north,south}=eastBay
      k.floor([[wall,north],[edge,north],[edge,south],[wall,south]],y+.018,'#dfddd4')
    }
    solid(northWing.east,-16.48,1.34,1.34,f)
    if(f===2)solid(northWing.thirdEast,-16.48,1.34,1.34,f)
    // The southern wing crosses above the third-floor gallery. The roof
    // closes bay 10, but the seventh floor leaves its centre open.
    if(f>=3){
      strip(east,f===6?southeastCorner.deckX:southWing.edge,eastBay.south,17.85)
      if(f<terraceLevel){
        solid(axes[9],16.48,1.27,1.27,f)
        if(f!==6)solid(axes[10],16,1.27,1.27,f)
      }
    }
    if(gap){
      const [[a,front],,[c,back]]=gap
      solid((a+c)/2,(front+back)/2,c-a+.12,front-back+.12,f)
      for(let i=1;i<gap.length;i++){
        const [u,v]=gap[i-1],[x,z]=gap[i]
        const count=Math.ceil(Math.hypot(x-u,z-v)/4.137)
        for(let j=0;j<4;j++)out(white,(u+x)/2,y+.39+j*.267,(v+z)/2,Math.abs(x-u)+.069,.066,Math.abs(z-v)+.069)
        for(let j=0;j<count;j++)out(cream,u+(x-u)*j/count,y+.628,v+(z-v)*j/count,.086,1.27,.094)
      }
      out(cream,c,y+.628,front,.086,1.27,.094)
    }
    if(f===1)ring(37.6,17.66,hw,hz+.01,y+.006,.021,cream,corner,null,cx)
    for(const side of [-1,1]){
      for(let j=0;j<4;j++){
        const h=y+.39+j*.267
        if(side===1&&f<=3){
          const mid=lakeDoor.x
          for(const [a,c] of [[railStart,mid-lakeLink.half],[mid+lakeLink.half,railEnd]])
            out(white,(a+c)/2,h,17.4,c-a,.066,.069)
        }else if(side===1&&gap){
          for(const [a,c] of [[railStart,gap[0][0]],[gap[3][0],railEnd]])
            out(white,(a+c)/2,h,17.4,c-a,.066,.069)
        }
        if(side===1&&y===thirdFloor){
          const a=complexEnd.south-Z
          out(white,37.26,h,(a+17.43)/2,.069,.066,17.43-a)
        }else if(side===1&&extended){
          out(white,railEnd,h,(17.4+wings[f].depth)/2,.069,.066,17.4-wings[f].depth)
        }
        if(f<terraceLevel){
          out(white,cx,h,side*6.09,2*hw+.93,.067,.069)
          out(white,cx+side*(hw+.36),h,0,.069,.067,12.18)
        }
      }
      if(side===1&&southRail)for(let j=0;j<=2*(axes.length-1);j++){
        const x=axes[0]+j*pierSpacing/2
        if(x<railStart||x>railEnd)continue
        if(gap&&x>gap[0][0]&&x<gap[3][0])continue
        if(f<=3&&Math.abs(x-lakeDoor.x)<lakeLink.half)continue
        out(cream,x,y+.628,17.4,.086,1.27,.094)
      }
      if(side===1&&extended)out(cream,railEnd,y+.628,17.4,.086,1.27,.094)
      if(side===1&&y===thirdFloor)for(let j=-4;j<=4;j++){
        const z=j*4.29
        if(Z+z<complexEnd.south)continue
        out(cream,37.26,y+.628,z,.099,1.27,.084)
      }
    }
  }
  // Open pergola above the top gallery, pale cylindrical pillars and
  // occasional planter strips just behind the guard rails.
  ring(37.83,17.9,35.46,15.73,pergolaY,.468,gray)
  ring(33.6,13.54,29.65,9.68,pergolaY-.06,.34,sand)
  // Open roof ribs, edge railings and recessed service caps.
  for(let j=-16;j<=16;j++)for(const s of [-1,1]){
    out(j%4?0xc5bbac:gray,2.18*j,pergolaY-.05,s*11.86,j%4?.28:.52,.42,11.76)
  }
  for(const s of [-1,1]){
    const edge=cx+s*hw,end=s*37.2,cap=edge+s*6.7
    for(let j=-3;j<=3;j++)out(gray,(edge+end)/2,pergolaY-.14,j*1.86,Math.abs(end-edge),.39,.27)
    out(sand,edge,pergolaY+.05,0,.48,.62,12.1)
    out(sand,cx,pergolaY+.05,s*hz,2*hw,.62,.48)
    for(const h of [pergolaY+.53,pergolaY+.83,pergolaY+1.13]){
      b(white,0,h,s*17.63,75.2,.06,.06)
      b(white,s*37.6,h,0,.06,.06,35.26)
    }
    for(let i=-12;i<=12;i++)b(white,3.12*i,pergolaY+.7,s*17.63,.06,.91,.06)
    for(let i=-6;i<=6;i++)b(white,s*37.6,pergolaY+.7,2.92*i,.06,.91,.06)
    out(0x88847d,cap,pergolaY+.09,0,8,.38,12)
    for(let j=-3;j<=3;j++)b(0x485761,cap,pergolaY+.31,j*1.49,6.81,.1,1.39)
  }
  function pier(x,z,d,h){
    // Recess the street-level supports beneath the overhanging 2F slab.
    if(x>36){
      if(h>H){
        column(cream,x,(H+h)/2,z,d,h-H,d)
        for(let i=1;i*H<h;i++)solid(x,z,d+.072,d+.072,i)
      }
      x=35.45
      h=H
    }
    column(cream,x,h/2,z,d,h,d)
    if(x<inlet.right&&z<inlet.back){
      for(let i=1;i*H<h;i++)solid(x,z,d+.072,d+.072,i)
      return
    }
    const base=z>=apron.window&&x<apron.corner?apron.level:0
    if(base)column(0x998e76,x,.11,z,d+.04,.22,d+.04)
    cyl(gray,x,base+.16,z,d+.11,.28,d+.11)
    cyl(sand,x,base+.313,z,d+.14,.041,d+.14)
    cyl(cream,x,3.96,z,d+.21,.46,d+.21)
    cyl(0xb3a796,x,3.737,z,d+.23,.063,d+.23)
    k.shadow(x,base+.046,z,3.47,3.47)
    if(h>sixth)solid(x,z,d+.072,d+.072)
    else for(let level=0;level*H<h;level++)solid(x,z,d+.072,d+.072,level)
  }
  for(const side of [-1,1]){
    // Continue both boundary piers and the centre post to the terrace.
    const {left,right}=southVoids[5]
    for(let i=1;i<complexPierAxes.length;i++){
      const x=complexPierAxes[i],wet=side<0&&x<inlet.right
      // One continuous north pier per axis, including the centre of the
      // double-height opening and the formerly short piers over the lake.
      const height=side<0?pergolaY-.04:x>=left&&x<=right?terraceLevel*H:sixth-.4
      pier(x,side*16.48,wet?1.02:.794,height)
      if(side>0&&i>=3)column(cream,x,(terraceLevel*H+pergolaY)/2,16.48,.73,pergolaY-terraceLevel*H,.73)
      out(sand,x,4.053,side*11.46,.39,.31,10.82)
      out(gray,x,pergolaY-.12,side*13.29,.34,.366,6.6)
    }
    for(let j=-2;j<=2;j++){
      if(j===0&&side===1||side<0&&j===2)continue
      if(side===1&&j===-2)continue // The north partitions now carry this return.
      if(side===1&&Math.abs(j)===1){
        // Stop the entrance supports at the underside of the filled rooms.
        const x=complexEnd.columnX-X,z=j*complexEnd.offsets[0],base=2*H-.43
        pier(x,z,.88,j<0?base:H)
        if(j<0)column(cream,x,(terraceY+pergolaY)/2,z,.88,pergolaY-terraceY,.88)
        else{
          b(0xf7f6f0,35.87,base-.14,z,3.91,.39,.67)
          b(0xbec3c5,35.87,base-.31,z,3.93,.038,.69)
        }
      }else pier(side*36.45,j*5.48,.88,side<0?H:j>0?3*H-.4:pergolaY-.04)
      out(gray,side*33.05,pergolaY-.09,j*5.48,7.53,.38,.34)
    }
    // Window walls, internal returns and their colliders are built together in complexFacade.
    out(sand,0,4.018,side*6.44,72.94,.374,.47)
    out(sand,0,4.018,side*16.48,72.94,.374,.47)
    for(const j of [-2,-1,1,2])pier(j*8,side*6.44,.573,8.821)
    out(sand,side*36.45,4.018,0,.47,.374,33.41)
    out(sand,cx+side*(hw+.36),4.018,0,.47,.374,12.46)
  }
  out(sand,36.47,4.15,0,2.76,.425,11.29)
  // Keep the directory below the joined deck, clear of the walking surface.
  out(0x684332,35.85,2.98,0,.1,1.2,10.44)
  for(const side of [-1,1])b(ink,35.79,3.77,side*4.48,.09,.44,.09)
  sign(35.91,2.98,0,10.36,1.16,east,'综合楼　·　自动化学院','GUANGDONG UNIVERSITY OF TECHNOLOGY','#684332','#ffe9b4')
  // The lateral doors are gone. Suspend the directory from the soffit,
  // keeping the north-south approach and the two lake views unobstructed.
  for(const side of [-1,1]){
    const z=side*5.48
    b(teal,34.35,3.264,z,.1,.72,3.21)
    for(const dz of [-1,1])b(ink,34.35,3.894,z+dz,.058,.572,.058)
    sign(34.406,3.264,z,3.18,.713,east,'自动化学院　214','前往东侧电梯上二楼')
    sign(34.294,3.264,z,3.18,.713,-east,'创新大道　↑','南门　·　行政楼')
    const stripStart=side<0?-37.115:stair.inner
    b(0xafa28c,(35.865+stripStart)/2,.04,side*8.06,35.865-stripStart,.012,.23)
    const inset=side<0?inlet.right:apron.corner
    b(0xafa28c,(35.865+inset)/2,.04,side*13.27,35.865-inset,.012,.23)
  }
  // Only the three water-facing edges have low rails. Both ends of
  // the east esplanade (x > 1238) remain open to the campus.
  function lakeRail(x,z,u,v,y=0){
    const w=Math.abs(x-u),d=Math.abs(z-v),cx=(x+u)/2,cz=(z+v)/2
    out(sand,cx,y+.092,cz,w+.32,.17,d+.32)
    for(const h of lowBars)b(white,cx,y+h,cz,w+.075,.068,d+.075)
    const n=Math.ceil((w+d)/2.5)
    for(let i=0;i<=n;i++)b(white,x+(u-x)*i/n,y+.628,z+(v-z)*i/n,.081,1.15,.081)
    solid(cx,cz,w+.32,d+.32,0)
  }
  const edge=inlet.right+.28,returnZ=inlet.back+.26
  // The first-floor west balustrade follows the water edge to the south apron.
  for(let i=1;i<lowerEdge.length;i++){
    const [x,z]=lowerEdge[i-1],[u,v]=lowerEdge[i]
    const yaw=Math.atan2(z-v,u-x),length=Math.hypot(v-z,u-x)
    out(gray,(x+u)/2+.18,-.54,(z+v)/2,length+.04,1.13,.42,yaw)
    out(sand,(x+u)/2+.27,.092,(z+v)/2,length+.04,.17,.32,yaw)
    for(const h of lowBars)line(white,[x+.28,h,z],[u+.28,h,v],.036)
    for(let j=0;j<Math.ceil(length/2.5);j++){
      const f=j/Math.ceil(length/2.5)
      if(i===1||i%3===0)b(white,x+.28+f*(u-x),.628,z+f*(v-z),.081,1.15,.081)
    }
  }
  lakeRail(-37.72,returnZ,edge,returnZ)
  lakeRail(edge,returnZ,edge,-17.74)
  lakeRail(edge,-17.74,31.05,-17.74)
  solid((-38+inlet.right)/2,(-18+inlet.back)/2,38+inlet.right,18+inlet.back,0)
  // Keep the lift lobby at street level. The flight fits between the same
  // two piers as the former passage out to the lake.
  const {level,back,left,right,east:tip,rises,run,foot,corner,window:recess}=apron
  const end=raisedEdge[0][0]
  // The pile meets the soffit below the tiled landing.
  const pileHeight=level-.39
  column(cream,-37.12,pileHeight/2,12.94,.8,pileHeight,.8)
  column(0x998e76,-37.12,.11,12.94,.84,.22,.84)
  buildWestStair(k,end)
  lakeRail(corner,recess,corner,back,level)
  out(0xbdb19e,corner,level/2,(recess+back)/2,.2,level,back-recess)
  for(const [a,c] of [[corner,left],[right,tip-.28]]){
    out(0xbdb19e,(a+c)/2,level/2,back-.09,c-a,level,.18)
    lakeRail(a,back-.09,c,back-.09,level)
  }
  const mid=(left+right)/2
  for(let i=1;i<rises;i++){
    const h=level*i/rises,z=foot+run*(i-.5)
    out(0xd6cbb8,mid,h/2,z,right-left,h,run)
    b(0x978e7e,mid,h+.002,z-run*.34,right-left-.12,.006,.042)
  }
  for(const x of [left,right]){
    solid(x,(foot+back)/2,.13,back-foot,0)
    for(let i=0;i<rises;i+=3){
      const h=level*(i+1)/rises
      column(white,x,h+.48,foot+i*run,.076,.96,.076)
    }
    for(const h of [.56,.96])line(white,[x,level/rises+h,foot],[x,level+h,back+.06],.035)
  }
  // Both levels overlook the same water court. Keep the two long
  // ground-floor aisles and the returns at either end clear.
  solid(cx,0,2*hw+.85,12.44)
  for(const s of [-1,1]){
    lakeRail(cx-hw-.35,s*6.08,cx+hw+.35,s*6.08)
    lakeRail(cx+s*(hw+.35),-6.08,cx+s*(hw+.35),6.08)
    for(let i=-4;i<=4;i++)b(gray,cx+hw*i/4,H+.652,s*6.1,.081,1.311,.084)
    for(let i=-1;i<=1;i++)b(gray,cx+s*(hw+.34),H+.652,3.61*i,.082,1.311,.085)
  }
  buildSixth(k)
  buildComplexFloors(k)
  const lift=complexLift(parent,X,Z)
  for(const y of [0,H,sixth]){
    if(y!==H)sign(liftFace+.22,y+3.53,0,3.8,.64,east,y?'6F　自动化学院':'综合楼　1–7F','2F　214　·　2–4F　天桥　·　6F　620')
    for(let i=-5;i<=5;i++)for(const side of [-1,1]){
      if(y===sixth&&(i*5.82-1.268<northVoids[6].right||(side>0&&i*5.82>eastEntry)))continue
      // Leave the 2F bridge's east return clear of ceiling lights.
      if(y===H&&side>0&&i===4)continue
      b(white,i*5.82,y+4.1,side*10.5,2.474,.087,.412)
      b(0xd4c2a6,i*5.82,y+4.26,side*10.5,2.536,.276,.47)
    }
    for(const x of [-30,10.2,18,31.65])if(y!==sixth||x<eastEntry)b(white,x,y+4.13,0,.46,.095,3.18)
  }

  // Room 214 shares its west wall and corridor with the other north offices.
  const {west,east:wallX,front,door}=office214
  const halfDoor=2.04,roomX=(west+wallX)/2,width=wallX-west
  for(const [a,c] of [[west,door-halfDoor],[door+halfDoor,wallX]]){
    const x=(a+c)/2,w=c-a
    b(0xeee9dc,x,H+2.11,front,w,4.21,.26)
    b(0x719899,x,H+.489,front,w+.026,.961,.289)
    solid(x,front,w,.26,1)
  }
  b(ink,door,H+3.643,front,2*halfDoor+.05,1.086,.24)
  for(const side of [-1,1])b(teal,door+side*halfDoor,H+1.562,front,.14,3.139,.315)
  sign(door,H+3.632,front+.154,2*halfDoor,.995,0,'214　自动化学院','学生工作办公室　·　控制体验台','#125b66')
  sign(door,H+3.636,front-.176,2*halfDoor,.978,PI,'出口　·　电梯在前方')
  b(0xebdfcd,roomX,H+2.076,-15.046,width,4.21,.27)
  b(teal,roomX,H+.442,-14.896,width,.882,.081)
  sign(door,H+2.971,-14.878,4.86,1.07,0,'自动化学院','欢迎新同学　/　控制体验台在左侧','#275068')
  sign(deskX,H+3.733,-14.878,5.327,.635,0,'直线定位挑战','','#11635f')
  person(volunteerX,H+.04,volunteerZ,0,0x2f9490)
  solid(volunteerX,volunteerZ,.56,.49,1)
  sign(door+1.27,H+1.332,-12.318,1.516,.337,0,'志愿者　小林','','#156273')
  b(ink,door+1.27,H+1.094,-12.347,.061,.49,.056)
  for(const side of [-1,1]){
    const x=door+side*1.27
    k.shadow(x,H+.023,-12.69,2.86,3.69)
    b(wood,x,H+.813,-13.03,2.26,.124,1.26)
    solid(x,-13.03,2.26,1.26,1)
    for(const dx of [-1,1])b(ink,x+dx*.87,H+.404,-13.03,.123,.781,1.024)
    b(ink,x,H+1.236,-13.224,.978,.567,.089)
    b(0x70aec5,x,H+1.238,-13.165,.898,.49,.041)
    for(let j=0;j<5;j++)b(j%2?white:teal,x-.25+Math.sin(j)*.07,H+1.37-j*.063,-13.137,.243,.026,.025)
    b(gray,x,H+.981,-13.244,.151,.254,.17)
    b(ink,x,H+.894,-12.779,.691,.041,.22)
    for(let j=0;j<5;j++)b(j%2?teal:wood,x+.89,H+.897+j*.061,-12.98,.476,.067,.545,rnd()*.29)
    cyl(ink,x,H+.324,-11.932,.109,.56,.109)
    b(teal,x,H+.56,-11.93,.509,.124,.56)
    b(teal,x,H+.816,-11.685,.5,.55,.095)
    solid(x,-11.93,.516,.581,1)
    const px=x+side*.74,pz=-14.24
    cyl(0xd7b584,px,H+.356,pz,.591,.669,.591)
    cyl(cream,px,H+.669,pz,.641,.083,.641)
    for(let n=0;n<7;n++){
      const a=n*2.398
      ell(n%2?0x6c923f:0x518267,px+.154*Math.sin(a),H+1.026,pz+.154*Math.cos(a),.239,.991,.152,a,.536)
    }
    solid(px,pz,.609,.609,1)
  }
  // A linear encoder, three status lamps and a moving gripper. One
  // controller drives the displayed position, hit testing and feedback.
  const y=H+1.514
  k.shadow(deskX,H+.028,deskZ,7.22,3.41)
  solid(deskX,deskZ,6.37,1.489,1)
  b(ink,deskX,H+.49,deskZ,6.37,.97,1.481)
  b(white,deskX,H+.982,deskZ,6.41,.083,1.51)
  b(0x25394a,deskX,y,deskZ-.36,5.979,.953,.19)
  b(0x4d6c7b,deskX,y,deskZ,5.476,.576,.12)
  for(const s of [-1,1]){
    b(copper,deskX+2.81*s,y,deskZ,.215,.72,.521)
    line(0xb3bebf,[deskX-2.8,y+s*.276,deskZ+.183],[deskX+2.8,y+s*.276,deskZ+.183],.041)
  }
  for(let i=-25;i<=25;i++)b(white,deskX+i*.1,y-.35,deskZ-.236,.014,i%5===0?.153:.079,.05)
  sign(deskX,H+.57,deskZ+.751,3.971,.74,0,'控制实验　/　定位台','E　开始　·　E　停机','#e9d3a2','#273843')
  sign(deskX,y+.838,deskZ-.269,4.659,.643,0,'滑块到达绿色区时按 E','','#153943')
  for(const dx of [-1,1])b(ink,deskX+dx*2.21,y+.552,deskZ-.372,.061,.484,.083)
  complexFacade(k,H)
  buildAutomationEntrance(k,H)
  k.finish()
  function indicator(name,x0,y0,z0,w,h,d,color){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color}))
    mesh.name=name;mesh.position.set(x0,y0,z0);group.add(mesh)
    return mesh
  }
  const marker=indicator('目标区',deskX,y,deskZ+.078,.92,.541,.033,0x37ff93)
  const slide=indicator('定位滑块',deskX,y,deskZ+.262,.173,.723,.189,0xffb934)
  const lamps=Array.from({length:3},(_,i)=>indicator('定位指示灯',deskX+2.783,y+.228*(1-i),deskZ+.274,.146,.117,.019,0x6e8089))
  const targets=[.89,-1.28,1.59]
  let running=false,score=0,time=0,error=0,talked=false
  function start(){
    time=score=error=0;running=true
    marker.position.x=deskX+targets[0]
    slide.position.x=deskX-2.49
    slide.material.color.setHex(0xffb934)
    for(const lamp of lamps)lamp.material.color.setHex(0x637482)
  }
  function reset(at){start();running=false;lift.reset(at);talked=false}
  reset()
  function update(p,dt,message){
    lift.update(p,dt,message)
    if(!running||lift.level!==1)return
    time+=dt
    error=Math.max(0,error-dt)
    slide.position.x=deskX-2.49*Math.cos(time*1.031)
    slide.material.color.setHex(error>0?0xff4836:0xffb934)
  }
  function stop(message){
    if(Math.abs(slide.position.x-marker.position.x)>.46){
      error=.4
      message('没对准，再等滑块进入绿色区。')
      return
    }
    lamps[score++].material.color.setHex(0x6affae)
    if(score===3){
      running=false
      slide.material.color.setHex(0xfdf5cc)
      message('三次定位成功！你完成了自动化学院的控制挑战。')
    }else{
      marker.position.x=deskX+targets[score]
      message('定位成功 '+score+'/3，注意绿色区的新位置。')
    }
  }
  function action(p,show,message,choose){
    const x=p.x-X,z=p.z-Z
    const level=lift.level
    if(lift.action(p,show,choose))return
    if(level!==1||x<=west||x>=wallX||z>=front)return
    if(Math.hypot(x-volunteerX,z-volunteerZ)<2.78){
      show('和志愿者小林聊天',()=>{
        talked=true
        message(score===3?'小林说「三次都对准了，恭喜完成挑战！」':'小林说「左手边的定位台，按 E 启动。滑块进入绿色区时再按 E 停机。」')
      })
    }else if(Math.abs(x-deskX)<3.54&&z>deskZ){
      show(running?'停机定位':score===3?'重新挑战':'启动定位台',()=>{
        if(running)stop(message)
        else{
          start()
          Object.assign(p,{x:X+deskX,z:Z+deskZ+3.921,yaw:0,pitch:-.048})
          message('橙色滑块进入绿色区时按 E，完成三次定位。')
        }
      })
    }
  }
  function hud(p){
    const level=lift.level
    if(lift.inside(p))return '综合楼客梯 · 按 E 选择楼层，向东走出轿厢'
    if(level===6&&(p.x-X<wings[6].west||p.z-Z>wings[6].southDepth||p.z-Z< -wings[6].depth||
      p.x-X>(p.z-Z< -northWing.turn||p.z-Z>southWing.turn?northWing.east:eastBay.wall)))
      return '七楼外廊　·　沿栏杆绕至东侧中门，进门直行到电梯'
    if(level>1&&level!==5)return upperLabel(level,p.x-X,p.z-Z)+([2,3].includes(level)?'　·　南侧天桥通往行政楼':'　·　天井东侧乘梯')
    if(level===5){
      const name=sixthRoomAt(p)
      if(name)return name+'　·　原门返回走廊'
      if(onCornerDeck(p))return '东南角阳台　·　沿南廊向西，经过研讨室可到电梯'
      if(onSixthBalcony(p))return p.z>Z?
        '正面阳台　·　沿南廊向东到院长办公室和电梯，向北到消防楼梯':
        '临湖阳台　·　沿北廊向东到 620 和电梯，向南到消防楼梯'
      if(p.z>Z+6)return Math.abs(p.z-Z-southAisle)<1.2?'南廊 · 西端院长办公室和会议室，东端通往电梯':'六楼 · 沿外廊绕至东侧电梯'
      if(p.z<Z-6)return '北廊 · 西端 620，东端消防楼梯和自习室'
      return '综合楼六楼 · 向东到大教室，向北到 620，向南到院长办公室和会议室'
    }
    if(!level)return '综合楼架空层　·　走入东侧电梯按 E 选层 · 2F 214，6F 620'
    if(p.z>Z+5&&Math.abs(p.x-lakeLink.x)<3)return '综合楼二楼　·　南侧天桥通往行政楼'
    if(running)return '滑块进入绿色区时按 E　·　已定位 '+score+' / 3'
    if(score===3)return '定位挑战完成　·　从办公室门口乘电梯下楼'
    return talked?'自动化学院　·　走近定位台按 E 启动':'自动化学院　·　进入 214 办公室找志愿者小林'
  }
  function blocked(x,z,r,i=lift.level){
    if(!i&&z>=Z+inlet.back&&z<=Z+apron.back){
      if(z>=Z+stair.start&&z<Z+stair.top&&x<X+stair.outer+r)return true
      const curb=z-Z<apron.window?.44:.14
      if(x-X<westBank(z-Z)+curb+r)return true
    }
    if(i===5&&!insideSixthRail(x-X,z-Z))return true
    if(i===6&&!insideSeventhRail(x-X,z-Z,r))return true
    return lift.blocked(x,z,r,i)||k.blocked(x-X,z-Z,r,i)
  }
  // Only claim the interior and thresholds. The adjoining decks own their rails.
  function height(x,z,ground,r=.235){
    const i=floorIndex(ground),u=x-X,v=z-Z
    if(i===0&&u>=northWing.west-r-.2&&u<=northWing.east+r+.2&&
       v>=-northWing.groundDepth-r-.2&&v<=northWing.groundFront+r+.2)
      return blocked(x,z,r,0)?null:0
    if((i===5||i===6)&&nearCollege(x,z,ground))return blocked(x,z,r,i)?null:heights[i]
    // The entrance projects past the original slab onto the plaza.
    if(i===1&&atEntrance(u,v,r))return blocked(x,z,r,i)?null:heights[i]
    if(i<1||u< -39||Math.abs(v)>19||u>39&&!nearCollege(x,z,ground))return
    const lake=i<=3
    const {east,west,depth:back,nw,sw,ne,se,turn,eastTurn,southTurn,northCourt,southCourt}=wings[i]
    if(i>=2&&u>northWing.west&&v>=eastBay.north&&v<=eastBay.south){
      // The plaza continues past the 3F portal. Upstairs the rail wraps
      // from the tenth bay to each of the two shorter wings.
      if(i===2&&u>eastBay.edge)return
      if(i>=3&&(u>eastBay.rail-r-.05||
        u>northWing.rail-r-.05&&v<eastBay.north+.27+r||
        u>southWing.rail-r-.05&&v>eastBay.south-.27-r))return null
      return blocked(x,z,r,i)?null:heights[i]
    }
    // The room doors open onto the same north aisle through the former
    // facade line. Past the jambs, transfer back to the plaza or outer rail.
    if(u>northWing.west&&v< -eastTurn&&v>=-17.85-r){
      if(i===1&&u>ne+r+.18)return
      if(i===2&&u>ne+r+.18&&v>complexEnd.north-Z+r)return
      const edge=i===2?northWing.thirdRail:northWing.rail
      if(u>edge-r||v< -17.85+r+.05)return null
      return blocked(x,z,r,i)?null:heights[i]
    }
    const end=v>southTurn&&i!==1?se:east
    if(southCourt&&u>axes[5]+r&&u<southWing.rail-r&&v>back-r){
      if(v>17.4-r){
        // The 4F platform only has a break in its rail at the bridge.
        if(lake&&Math.abs(u-lakeDoor.x)<lakeLink.half-r-.05)return
        return null
      }
      return blocked(x,z,r,i)?null:heights[i]
    }
    const left=v< -turn?nw:v>southTurn?sw:west
    // Keep the threshold until the player clears the cladding. Match
    // waterGalleryHeight's world-space limit, including its player radius.
    if(lake&&z>Z+back+.18+r)return
    // The entire apron in front of the 2F facade joins the plaza.
    // Hand off at the landing, independently of the wall setback.
    if(i===1&&u>end+r){
      const landing=secondLandings[0]
      if(x>=landing.wall+r)return
      if(z<landing.tips[0]+r+.05)return null
      return blocked(x,z,r,i)?null:heights[i]
    }
    if(i===2&&u>end+(end===east?.85:.17+r)){
      // The east gallery owns the deck, but the corner still blocks a
      // player approaching the new room from the side of the landing.
      if(blocked(x,z,r,i))return null
      return
    }
    let northLimit=-back
    if(northCourt){
      const {left,right,back:edge}=northCourt
      if(i===3&&u>left-r&&u<right+r)northLimit=edge
      if(i!==3&&u>left+r&&u<right-r)northLimit=-17.85
    }
    if(u<left+r||v<northLimit+r)return null
    if(i!==1&&u>end-r&&(i!==2||Math.abs(v)>1.8-r))return null
    if(v>back-r&&(!lake||Math.abs(u-lakeDoor.x)>lakeDoor.half-.1-r))return null
    return blocked(x,z,r,i)?null:heights[i]
  }
  return {reset,hud,action,update,lift,height,blocked,onLevel:()=>heights[lift.level]}
}
