import {heights} from './complexLift.js'
import {shaft} from './sixthRooms.js'
import {wellOutline,southeastCorner,galleryDoorHalf,southNotch} from './thirdGallery.js'
import {wings,lakeDoor} from './complexWalls.js'
import {office214,northRoomFront,northWing,southWing,northBays,southBays,pingRoom} from './complexPlan.js'
import {axes,bridgeBay,pierSpacing} from './administrationPlan.js'

const white=0xfff9ef,ink=0x233d47,wood=0xdab17c
const styles={
  0:['临湖办公区',0x317870,'教师办公室'],
  1:['学生工作区',0x317870,'教师办公室','资料室'],
  2:['教学研讨区',0x416a8d,'研讨室','教室'],
  3:['交流休息区',0x21736e,'活动室','研讨室'],
  4:['实验办公区',0x485889,'实验室','教师办公室'],
  6:['自习阅览区',0x85593c,'自习室','阅览室']
}
const liftSide=18.65,passageHalf=1.9
const sideName=(i,z)=>(z<0?'北侧':'南侧')+styles[i][2]
export function eastRoomLabel(i,x,z){
  if(i>=2&&wings[i]&&x>liftSide&&x<wings[i].east&&Math.abs(z)>passageHalf&&z> -wings[i].eastTurn&&z<southWing.turn)
    return '综合楼 '+(i+1)+'F · '+sideName(i,z)
}
export function upperLabel(i,x,z){
  if(!styles[i])return
  if(i===0&&(x<northWing.west||x>northWing.east||z>northWing.groundFront||z< -northWing.groundDepth))return
  const east=eastRoomLabel(i,x,z)
  if(east)return east
  if(i===3&&x>bridgeBay.right&&x<axes[8]&&z>southWing.front)return '四楼 · 乒乓球休息区'
  if(i===1&&x>office214.west&&x<office214.east&&z<office214.front)return '自动化学院 · 214'
  return '综合楼 '+(i+1)+'F · '+styles[i][0]
}

function pingPong(k,y){
  const x=pingRoom.center,z=10.95
  const box=(c,u,h,v,w,t,d)=>k.box(c,x+u,y+h,z+v,w,t,d)
  box(0x508580,0,.016,0,6.68,.008,4.65)
  for(const s of [-1,1]){
    box(0xdbeade,0,.023,s*2.26,6.56,.005,.04)
    box(0xdbeade,s*3.26,.023,0,.04,.005,4.54)
  }
  k.shadow(x,y+.032,z,3.65,2.34)
  k.solid(x,z,2.74,1.65,3)
  box(ink,0,.686,0,2.7,.1,1.5)
  box(0x1866a2,0,.745,0,2.74,.03,1.525)
  for(const s of [-1,1]){
    box(white,1.36*s,.762,0,.02,.005,1.52)
    box(white,0,.762,.75*s,2.74,.005,.02)
    box(ink,0,.816,s*.81,.033,.23,.034)
    for(const t of [-1,1]){
      box(ink,s*1.06,.35,t*.59,.058,.7,.058)
      box(ink,s*1.06,.13,t*.59,.16,.05,.12)
    }
    box(wood,s*1.08,.778,s*.32,.19,.022,.042)
    k.cyl(s>0?0xba3932:ink,x+s*.96,y+.781,z+s*.32,.18,.024,.15)
  }
  box(white,0,.762,0,2.73,.005,.012)
  for(let i=0;i<6;i++)box(ink,0,.77+i*.025,0,.012,.009,1.62)
  for(let i=-22;i<=22;i++)box(ink,0,.834,i*.036,.009,.15,.008)
  box(white,0,.914,0,.023,.018,1.64)
  k.ell(0xffa431,x+.77,y+.785,z+.28,.045,.045,.045)
  for(const v of [-1,1])box(ink,v*1.32,.21,2.79,.1,.42,.52)
  for(let j=0;j<4;j++)box(wood,0,.46,2.56+j*.15,3.62,.08,.136)
  for(let j=0;j<3;j++)box(wood,0,.61+j*.16,3.06,3.62,.128,.07)
  k.solid(x,z+2.79,3.62,.66,3)
  k.sign(x,y+2.55,14.52,3.25,.68,Math.PI,'乒乓球休息区','TABLE TENNIS')
}

export function buildComplexFloors(k){
  for(const i of [0,1,2,3,4,6]){
    const y=heights[i],corner=i===6?southeastCorner:null
    const wing=wings[i]??{depth:northWing.groundDepth}
    const {west:left,east,nw,sw,ne,se,turn,eastTurn,southTurn,northCourt,southCourt}=wing
    const northDepth=wing.depth-.14,southDepth=(wing.southDepth??wing.depth)-.14
    const [title,color,north,south]=styles[i]
    const box=(c,x,h,z,w,t,d)=>k.box(c,x,y+h,z,w,t,d)
    const solid=(x,z,w,d)=>k.solid(x,z,w,d,i)
    function wall(x,z,w,d){
      box(0xeee7d7,x,2.1,z,w,4.2,d)
      box(0x9cb7b0,x,.49,z,w+.01,.98,d+.01)
      box(ink,x,.06,z,w+.02,.12,d+.02)
      solid(x,z,w,d)
    }
    if(i>1){
      // Follow the return walls at the terraces and the open bays.
      // The exterior builder supplies both finishes and wall collisions.
      const floor=[[nw,-northDepth]]
      if(northCourt){
        const {left:a,right:b,back}=northCourt
        // Only the fourth floor steps back. The lower decks reach the lake rail.
        const edge=i===3?back:-17.85
        floor.push([a,-northDepth],[a,edge],[b,edge],[b,-northDepth])
      }
      floor.push([ne,-northDepth])
      if(ne!==east)floor.push([ne,-eastTurn],[east,-eastTurn])
      if(se!==east)floor.push([east,southWing.turn],[se,southWing.turn])
      floor.push([se,southDepth])
      if(southCourt){
        floor.push([bridgeBay.right,southDepth],[bridgeBay.right,17.4])
        if(i===4)floor.push(...southNotch(i,17.4).reverse().slice(0,-1))
        else floor.push([axes[5],17.4])
        floor.push([axes[5],southDepth])
      }
      floor.push([sw,southDepth])
      if(!corner)floor.push([sw,southTurn],[left,southTurn],[left,-turn],[nw,-turn])
      k.floor(floor,y+.012,'#dfddd4',[wellOutline,shaft])
      for(const s of [-1,1]){
        const lights=s<0||southCourt?axes.slice(1).map(x=>x-pierSpacing/2):[-24,-16,-8,0,8,16,24,30]
        for(const u of lights){
          if(s<0&&(u<nw||u>ne))continue
          if(corner&&s>0&&u>corner.wallX)continue
          box(white,u,4.09,s*7.33,2.15,.08,.37)
        }
      }
      if(corner){
        const gap=galleryDoorHalf
        for(const s of [-1,1])box(ink,east,1.48,s*gap,.72,2.96,.13)
        box(ink,east,3.55,0,.72,1.3,2*gap+.13)
        k.sign(east-.38,y+3.47,0,2.37,.5,-Math.PI/2,'东南角外廊')
        k.sign(east+.38,y+3.47,0,2.37,.5,Math.PI/2,'7F　自习阅览区')
      }
      for(const v of [-4,0,4])for(const u of [17,24,30,36,42,49]){
        box(ink,u,4.12,v,2.43,.09,.46)
        box(white,u,4.06,v,2.35,.05,.41)
      }
      // Span the entire bay from the lift aisle to the shared window line.
      // The central passage still leads to the bridge and the upper gallery.
      const span=east-liftSide,door=liftSide+span/2
      for(const side of [-1,1]){
        const inner=side*passageHalf,outer=side*(side<0?eastTurn:southWing.turn)
        const centre=(inner+outer)/2
        wall(liftSide,centre,.16,Math.abs(outer-inner))
        wall(door,outer,span,.16)
        const wingWidth=span/2-.98
        for(const dir of [-1,1]){
          const mid=door+dir*(.98+wingWidth/2)
          wall(mid,inner,wingWidth,.16)
          box(color,door+dir*.98,1.37,inner,.1,2.74,.24)
          box(ink,mid,2.03,inner-side*.09,wingWidth-.6,1.36,.04)
          box(0x93b4bd,mid,2.03,inner-side*.12,wingWidth-.7,1.23,.03)
          for(let distance=2.05;distance<span/2-1;distance+=2){
            const u=door+dir*distance,v=outer-side*.76
            box(wood,u,.76,v,1.78,.09,.84)
            solid(u,v,1.78,.84)
            for(const dx of [-.78,.78])box(ink,u+dx,.36,v,.07,.72,.74)
            box(color,u,.45,v-side*.85,.5,.11,.49)
            box(ink,u,.22,v-side*.85,.11,.44,.11)
            box(color,u,.74,v-side*1.06,.5,.52,.08)
            solid(u,v-side*.85,.52,.52)
          }
        }
        box(white,door,3.46,inner,1.96,1.48,.18)
        box(color,door,2.74,inner,2.06,.12,.24)
        k.sign(door,y+3.18,inner-side*.12,2.4,.5,side<0?0:Math.PI,
          sideName(i,side))
      }
    }
    if(i>0&&i<=3){
      const route=i===1?'←　214　　东廊　↑　　跨湖天桥　→':i===2?'东廊天桥　↑　　　跨湖天桥　→':'乒乓球桌　→　　　跨湖天桥　→'
      for(const v of [-1.91,1.91])box(ink,19,3.94,v,.05,.67,.05)
      box(ink,19,3.19,0,.1,.92,4.53)
      k.sign(18.93,y+3.19,0,4.46,.86,-Math.PI/2,route,'综合楼　·　'+(i+1)+'F')
    }
    for(const s of i===0?[-1]:[-1,1]){
      const depth=s>0?southDepth:northDepth
      const z=i===0?northWing.groundFront:s<0?northRoomFront:southWing.front,label=s<0?north:south
      const bays=s<0?northBays(i):southBays(i)
      for(const [a,b] of bays){
        const x=(a+b)/2,w=b-a,mid=(z+s*depth)/2,roomDepth=depth-Math.abs(z)
        // The return walls already close each end at the facade and voids.
        if(s<0&&((a===axes[1]&&a>nw)||(i===1&&a===office214.east)))wall(a,mid,.15,roomDepth)
        if(s<0&&northCourt){
          const {left,right,back}=northCourt
          // Close the short length between the recessed facade and the door wall.
          if(b===left||a===right)wall(b===left?b:a,(z+back)/2,.15,z-back)
        }
        if(i===1&&s<0&&b===axes[8]){
          // Reach the corner office from its neighbour, clear of both desk rows.
          const entry=z-1.4,half=.94
          for(const [start,end] of [[-depth,entry-half],[entry+half,z]])
            wall(b,(start+end)/2,.15,end-start)
          for(const side of [-1,1])box(color,b,1.38,entry+side*half,.24,2.76,.11)
          box(white,b,3.46,entry,.17,1.48,2*half)
          box(color,b,2.74,entry,.24,.12,2*half+.12)
        }else if(bays.some(pair=>pair[0]===b)||s<0&&i===1&&b===office214.west)
          wall(b,mid,.15,roomDepth)
        if(i===3&&s>0&&a===bridgeBay.right){
          const entry=pingRoom.door
          for(const [l,r] of [[a,entry-1],[entry+1,b]])wall((l+r)/2,z,r-l,.15)
          box(white,entry,3.46,z,2,1.48,.17)
          k.sign(entry,y+3.16,z-.12,2.28,.48,Math.PI,'乒乓球休息区')
          pingPong(k,y)
          continue
        }
        // The wide reading-room door also keeps the approach from the
        // east lift aisle clear of its jambs.
        const halfDoor=corner&&s>0&&b===bridgeBay.right?1.64:.94
        const closed=i===1&&s<0&&b===northWing.east
        for(const side of [-1,1]){
          const span=w/2-halfDoor,u=x+side*(halfDoor+span/2)
          wall(u,z,span,.16)
          if(!closed)box(color,x+side*halfDoor,1.38,z,.11,2.76,.24)
          box(ink,u,2.04,z-s*.09,span-.5,1.41,.035)
          box(0x93b4bd,u,2.04,z-s*.12,span-.62,1.28,.035)
          box(white,u,2.04,z-s*.15,.07,1.28,.03)
          box(white,u,4.07,mid,2.2,.08,.37)
        }
        if(closed)wall(x,z,2*halfDoor,.16)
        else{
          box(white,x,3.46,z,2*halfDoor,1.48,.17)
          box(color,x,2.74,z,2*halfDoor+.12,.12,.24)
          k.sign(x,y+3.16,z-s*.12,2.28,.48,s<0?0:Math.PI,label)
        }
        const shared=label==='研讨室'||label==='活动室'
        const pc=label==='实验室'||label==='教师办公室'
        for(const u of shared?[x]:[x-w*.24,x+w*.24]){
          const width=shared?w*.51:w*.33,v=shared?mid:s*(depth-1.45)
          box(wood,u,.75,v,width,.1,1)
          solid(u,v,width,1)
          for(const t of [-1,1]){
            box(ink,u+t*(width/2-.12),.35,v,.07,.7,.84)
            const seat=u+t*width*.24
            if(pc){
              box(ink,seat,1.13,v+s*.18,.77,.54,.12)
              box(0x497580,seat,1.15,v+s*.11,.7,.41,.032)
              box(ink,seat,.81,v-s*.23,.48,.03,.17)
            }
            for(const dir of shared?[-1,1]:[-s]){
              box(color,seat,.46,v+dir*.76,.51,.11,.48)
              box(color,seat,.75,v+dir*.96,.51,.52,.08)
              box(ink,seat,.21,v+dir*.76,.12,.42,.12)
              solid(seat,v+dir*.76,.51,.49)
            }
          }
        }
        if(!pc){
          box(ink,a+.13,1.94,mid,.09,1.54,2.88)
          box(0x20605b,a+.19,1.94,mid,.04,1.41,2.75)
        }
      }
    }
    if(i===0)continue
    k.sign(15.25,y+3.44,0,3.65,.62,Math.PI/2,(i+1)+'F　'+title)
    if(i<=3){
      // A suspended lintel keeps the entire seventh bay clear of posts.
      const {x,half,recess:z}=lakeDoor
      box(color,x,3.63,z,2*half+.07,1.16,.32)
      k.sign(x,y+3.62,z-.19,3.62,.7,Math.PI,'跨湖天桥　↑','行政楼')
      k.sign(x,y+3.62,z+.19,3.62,.7,0,'综合楼　'+(i+1)+'F','电梯厅　↑')
    }
  }
}
