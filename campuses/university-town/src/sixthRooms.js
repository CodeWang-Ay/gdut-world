// Local coordinates relative to the atrium. Room names describe their
// position on the supplied plan, not unverified room numbers.
import {axes,pierSpacing} from './administrationPlan.js'
import {eastBay,northWing,upperNorthCourt} from './complexPlan.js'
import {complexPierAxes,complexWell,southeastCorner,southVoids} from './thirdGallery.js'

// The north labs occupy bays 2–4. Bay 6 overlooks the terrace. The two south rows start at the stair
// aisle, then follow the same axes up to the opening.
export const southWingStart=complexWell.center-complexWell.half
export const bayWidth=pierSpacing
const northEdges=axes.slice(1,5)
const southEdges=[southWingStart,...complexPierAxes.slice(2,6)]
export const center620=northEdges[0]+bayWidth/2
// Extend the window side only. The seat banks and both cross doors
// stay on their original axes inside the wider classrooms.
const classroomSplit=.54,seatBayEnd=35.55
export const eastGlass=eastBay.wall,eastFront=-7,eastEntry=17.5,eastBack=8.4
export const eastWindowBack=southeastCorner.wallZ
export const classroomAxis=(eastEntry+seatBayEnd)/2
export const liftAisle=eastEntry-1.25,liftFace=liftAisle-1.25
export const shaft=[[liftFace-3.9,-2],[liftFace-.08,-2],[liftFace-.08,2],[liftFace-3.9,2]]
export const northBack=-15.38,southBack=15.72
const north=-8.65,inner=10.03,outer=southVoids[5].back
export const officeLine=(north+northBack)/2
export const southAisle=(inner+outer)/2
function room(id,name,left,right,front,back,kind='lab'){
  return {id,name,left,right,front,back,kind,door:(left+right)/2}
}
const pairedPartitions=[southEdges[1],southEdges[3]]
const southNames=['院长办公室','会议室','南侧外排实验室 · 西','南侧外排实验室 · 东']
export const sixthRooms=[
  ...['west','middle'].map((id,i)=>room('north-'+id,'北廊实验室 · '+'西中'[i],
    northEdges[i+1],northEdges[i+2],north,northBack)),
  room('wc','卫生间',northEdges[3],upperNorthCourt.left,north,northBack,'wc'),
  room('north-stairs','东北消防楼梯',upperNorthCourt.right,axes[7],north,northBack,'stairs'),
  ...[...'一二三四'].map((n,i)=>room('inner-'+(i+1),'南侧内排实验室 · '+n,southEdges[i],southEdges[i+1],inner,6.43)),
  ...southNames.map((name,i)=>room(['dean','meeting','outer-west','outer-east'][i],name,
    southEdges[i],southEdges[i+1],outer,southBack,['dean','meeting'][i])),
  {id:'east',name:'东侧大教室 · 48座',kind:'classroom',left:eastEntry,right:eastGlass,front:eastFront,back:eastBack,door:0},
  room('southeast-west','东南研讨室 · 西',axes[7],axes[8],outer,southBack,'seminar'),
  room('southeast-east','东南研讨室 · 东',axes[8],axes[9],outer,southBack,'seminar'),
  room('west-stairs','西侧消防楼梯',-31.55,-25.85,2.55,-2.55,'stairs'),
  room('northeast-west','东北自习室 · 西',axes[7],axes[8],north,northBack,'study'),
  room('northeast-east','东北自习室 · 东',axes[8],northWing.east,north,northBack,'study')
]
export function sixthRoomAt(p){
  const x=p.x-1207,z=p.z-997
  if(x>southeastCorner.wallX&&z>southeastCorner.wallZ)return
  if(x>northEdges[0]&&x<northEdges[1]&&z<north&&z>northBack)
    return z<officeLine?'620 · '+(x<center620?'张老师办公室':'黄老师办公室'):'620'
  if(x>eastEntry&&x<eastGlass&&z>eastFront&&z<eastBack&&Math.abs(z)>.6)
    return '东侧大教室 · '+(z<classroomSplit?'北':'南')+'教室 24座'
  if(z<officeLine&&z>northBack){
    const lab=sixthRooms.find(r=>r.front===north&&r.kind==='lab'&&x>r.left&&x<r.right)
    if(lab)return lab.name+' · 教师办公室'+(x<lab.door?'一':'二')
  }
  return sixthRooms.find(r=>x>r.left&&x<r.right&&z>Math.min(r.front,r.back)&&z<Math.max(r.front,r.back))?.name
}
export function sixthStart(id,y){
  const r=sixthRooms.find(room=>room.id===id)
  if(!r)return
  const east=id==='east',dir=Math.sign(r.back-r.front)
  return {area:'campus',ground:y,label:r.name,x:1207+(east?liftAisle:r.door),
    z:997+(east?0:r.front-dir*1.04),yaw:east?-Math.PI/2:dir>0?Math.PI:0,pitch:.13}
}

export function buildRooms({k,y,wall,block,solid,desk,workstation,northLab}){
  const cream=0xf4efe2,steel=0x52626b,teal=0x195965,wood=0xa36a43,ink=0x243845
  const colors=[teal,0x345378,0x287068,0x55527c]
  const sign=(x,h,z,w,yaw,label,color='#17575e')=>k.sign(x,y+h,z,w,.48,yaw,label,'',color,'#fffaf0')
  function seat(x,z,dir){
    block(steel,x,.23,z,.12,.44,.12)
    block(ink,x,.05,z,.45,.06,.4)
    block(0x426464,x,.48,z,.52,.1,.45)
    block(0x426464,x,.77,z+dir*.2,.52,.56,.07)
    solid(x,z,.52,.48)
  }
  function classroomLight(x,z){
    block(steel,x,4.11,z,2.66,.08,.42)
    block(0xfffbe8,x,4.05,z,2.59,.06,.37)
  }
  function classroom(cx,front){
    // Six rows, eight seats per row. Keep the central and transverse
    // aisles clear from the lift to the door into the south corridor.
    for(const side of [-1,1]){
      const u=cx+side*4.4
      for(const row of [-4.55,-2.9,-1.25,1.3,3,4.7]){
        // Compact writing desks leave at least 55 cm between rows.
        desk(u,row,6.4,.6)
        block(0xbd925f,u,.49,row-.27,6.23,.42,.05)
        for(const offset of [-1.6,0,1.6]){
          block(steel,u+offset,.37,row,.065,.72,.48)
          block(wood,u+offset,.797,row,.018,.005,.6)
        }
        for(const offset of [-2.4,-.8,.8,2.4])seat(u+offset,row+.56,1)
      }
      for(const v of [-5,-1.5,2,5.5])for(const dx of [2.2,6.5])classroomLight(cx+side*dx,v)
      block(ink,cx+side*7.4,2.96,front+.27,.46,.86,.34)
    }
    // Teaching wall, retractable screen and a lectern off the central aisle.
    block(steel,cx,1.99,front+.13,12.8,1.99,.09)
    block(0x23554c,cx,1.99,front+.19,12.68,1.86,.04)
    block(cream,cx,1,front+.24,12.8,.06,.2)
    block(ink,cx,3.46,front+.32,5.34,.15,.2)
    block(0xf3f6ee,cx,2.53,front+.32,5.21,1.72,.04)
    block(ink,cx,1.66,front+.32,5.28,.06,.08)
    sign(cx,2.69,front+.35,2.42,0,'自动化学院')
    block(teal,cx,2.27,front+.35,1.42,.025,.02)
    const x=cx-3.6,z=front+1.4
    block(wood,x,.5,z,1.12,1,.64)
    block(0xe8c697,x,1.02,z,1.25,.09,.76)
    block(ink,x,1.19,z,.62,.3,.06)
    solid(x,z,1.25,.76)
    block(steel,cx,3.84,-2.6,.07,.62,.07)
    block(cream,cx,3.46,-2.6,.52,.19,.4)
    block(ink,cx+.13,3.46,-2.81,.12,.12,.04)
  }
  function bookcase(x,z,width,dir){
    block(wood,x,1.04,z,width,2.08,.43)
    solid(x,z,width,.43)
    for(let j=0;j<3;j++){
      block(0x503a32,x,.95+j*.42,z-dir*.22,width-.12,.36,.035)
      for(let i=0;i<6;i++)block([0xc08355,teal,cream,steel][(i+j)%4],x+(i-2.5)*width/7,
        .93+j*.42,z-dir*.27,width/8,.28-.03*(i%3),.13)
    }
  }
  function stairs(x,z){
    // Landing and the visible first run only. The exit stays on 6F.
    wall(x,z-.94,4.7,.18)
    for(let j=0;j<9;j++){
      block(0xbdb8ab,x-1.8+j*.41,.09+j*.175,z, .414,.18,1.65)
      block(0xefe2b3,x-1.98+j*.41,.18+j*.175,z,.055,.02,1.64)
    }
    solid(x-.16,z,3.74,1.65)
    for(const dx of [-1.99,-.35,1.29])block(steel,x+dx,1.36+dx*.427,z+.82,.055,1,.055)
    k.line(steel,[x-2,y+1,z+.82],[x+1.64,y+2.55,z+.82],.044)
  }
  for(const [i,r] of sixthRooms.entries()){
    const {left,right,door:x,front:z,back,kind,id}=r
    const dir=Math.sign(back-z),east=id==='east',center=(back+z)/2
    const yaw=east?-Math.PI/2:dir>0?Math.PI:0
    const accent=kind==='dean'||kind==='meeting'?wood:kind==='stairs'?0x347344:east?colors[1]:colors[i%4]
    // All corridor walls have a real gap; the frame, sill and plaque share its axis.
    const piece=(color,t,h,d,w,height,depth)=>east?
      block(color,left+d,h,t,depth,height,w):block(color,t,h,z+dir*d,w,height,depth)
    const ends=east?[z,back]:[left,right]
    for(const side of [-1,1]){
      const edge=ends[side<0?0:1],post=x+side*.94,mid=(edge+post)/2,length=Math.abs(edge-post)
      if(east)wall(left,mid,.16,length)
      else wall(mid,z,length,.16)
      piece(accent,post,1.41,0,.11,2.82,.24)
      if(kind==='lab'||kind==='study'||east){
        piece(steel,mid,2.05,-.095,length-.55,1.38,.052)
        piece(0x93adb3,mid,2.05,-.13,length-.71,1.22,.03)
        piece(cream,mid,2.05,-.16,.075,1.24,.035)
        piece(cream,mid,1.77,-.16,length-.7,.056,.035)
      }
    }
    piece(cream,x,3.45,0,1.88,1.5,.16)
    piece(accent,x,2.72,0,2,.12,.26)
    piece(steel,x,3.17,-.11,2.56,.56,.09)
    sign(east?left-.17:x,3.17,east?0:z-dir*.17,2.48,yaw,
      kind==='lab'?r.name.split(' · ')[0]:r.name,kind==='dean'||kind==='meeting'?'#794527':kind==='stairs'?'#276144':'#17575e')
    // Interior sill and divided lights follow each run of the facade.
    function windows(start,end,edge,count,eastFacing=false){
      const width=end-start-.24,mid=(start+end)/2
      const pane=(color,u,h,w,height,d)=>eastFacing?
        block(color,edge-d,h,mid+u,.052,height,w):block(color,mid+u,h,edge-dir*d,w,height,.052)
      pane(cream,0,.59,width,1.18,.19)
      pane(0xa8c6cf,0,2.62,width,2.88,.19)
      for(let j=0;j<=count;j++)pane(steel,(j/count-.5)*width,2.62,.07,2.92,.224)
      for(const h of [1.18,3.32,4.05])pane(steel,0,h,width,.069,.23)
      pane(cream,0,1.14,width,.105,.27)
    }
    if(east){
      const cx=classroomAxis,turn=southeastCorner.wallX
      wall((left+right)/2,z,right-left,.16)
      windows(z,eastWindowBack,right,7,true)
      // Return the last bay at the terrace, keeping the original rear door.
      wall((turn+right)/2,eastWindowBack,right-turn,.16)
      wall(turn,(eastWindowBack+back)/2,.16,back-eastWindowBack)
      for(const side of [-1,1]){
        const w=(side<0?cx-left:turn-cx)-1.08
        wall(cx+side*(1.08+w/2),back,w,.16)
        block(teal,cx+side*1.08,1.4,back,.1,2.8,.22)
      }
      block(cream,cx,3.5,back,2.16,1.4,.17)
      sign(cx,3.26,back-.12,2.01,Math.PI,'南廊 · 东南阳台')
      sign(cx,3.26,back+.12,2.01,0,'大教室')
      // Split the two banks of 24 seats while keeping both existing aisles.
      const split=classroomSplit
      for(const [a,b] of [[left,cx-1],[cx+1,seatBayEnd-1.9]]){
        wall((a+b)/2,split,b-a,.13)
        block(steel,(a+b)/2,2.08,split+.09,b-a-.54,1.65,.05)
        block(0x23554c,(a+b)/2,2.08,split+.13,b-a-.68,1.51,.04)
      }
      block(cream,cx,3.5,split,2,1.4,.16)
      block(cream,seatBayEnd-.95,3.5,split,1.9,1.4,.16)
      wall((seatBayEnd+right)/2,split,right-seatBayEnd,.13)
      // Shared worktables and storage in both window bays, without seats.
      for(const [a,b,rear] of [[seatBayEnd,turn,back],[turn,right,eastWindowBack]]){
        const u=(a+b)/2
        for(const end of [z,rear]){
          const v=(end+split)/2,side=Math.sign(end-split)
          desk(u,v,3.6,1.2)
          bookcase(u,end-side*.35,3.6,side)
          classroomLight(u,v)
        }
      }
      sign(cx,3.17,split-.1,1.92,Math.PI,'南教室 · 24座')
      sign(cx,3.17,split+.1,1.92,0,'北教室 · 24座')
      classroom(cx,z)
      continue
    }
    if(kind!=='stairs'&&kind!=='wc'&&z!==inner)windows(left,right,back,6)
    // Shared partitions are built once. 620 already has its east wall.
    if(id!=='north-west'&&!sixthRooms.some(other=>other.right===left&&other.front===z))
      wall(left,center,.16,Math.abs(back-z))
    if(z===inner&&pairedPartitions.includes(right)){
      // Connect each pair behind the chairs, just inside the corridor wall.
      const near=z-.36,far=near-1.4,mid=(near+far)/2
      wall(right,(back+far)/2,.16,far-back)
      wall(right,(near+z)/2,.16,z-near)
      block(cream,right,3.45,mid,.16,1.5,near-far)
      for(const edge of [far,near])block(teal,right,1.35,edge,.23,2.7,.08)
      block(teal,right,2.7,mid,.23,.1,near-far+.08)
    }else if(z===north&&right===northWing.east)windows(back,z,right,4,true)
    else wall(right,center,.16,Math.abs(back-z))
    if(z===inner||id==='west-stairs')wall(x,back,right-left,.16)
    for(const dx of [-.25,.25])block(cream,x+dx*(right-left),4.08,center,1.9,.08,.34)
    if(kind==='stairs'){
      stairs((left+right)/2,back+1.35)
    }else if(kind==='wc'){
      for(const dx of [-2.4,-.9,.6]){
        block(0x8ca4a2,x+dx,1.12,back+1.05,1.43,2.15,1.8)
        block(steel,x+dx,1.18,back+1.98,1.26,1.96,.046)
        block(cream,x+dx+.46,1.04,back+2.03,.1,.1,.06)
        solid(x+dx,back+1.05,1.43,1.8)
      }
      block(cream,right-.51,.86,center,.81,.18,3)
      block(0xb8d4d6,right-.12,1.64,center,.07,1.14,2.82)
      solid(right-.51,center,.81,3)
    }else if(kind==='dean'){
      bookcase(left+.57,back-.43,.87,dir)
      desk(x-1.75,back-1.17,2.57,.88)
      workstation(x-1.75,back-1.17,1,0)
      block(wood,x-1.75,.4,back-1.55,2.42,.71,.09)
      block(0x553825,x-1.75,.94,back-1.56,.82,.25,.08)
      k.sign(x-1.75,y+.94,back-1.61,.79,.23,Math.PI,'院长','','#593722','#ffdb88')
      block(0x486166,x+1.94,.38,back-.65,2.9,.53,.77)
      block(0x354b54,x+1.94,.75,back-.32,2.92,.64,.18)
      for(const side of [-1,1])block(0x354b54,x+1.94+side*1.4,.6,back-.67,.16,.45,.77)
      for(const dx of [-.86,0,.86])block(0x678a86,x+1.94+dx,.66,back-.7,.83,.1,.65)
      solid(x+1.94,back-.65,2.92,.77)
      block(wood,x+1.94,.25,z+.81,1.7,.47,.63)
      block(0xf0e6cf,x+1.77,.5,z+.81,.55,.04,.36)
      k.cyl(cream,x+2.46,y+.56,z+.81,.14,.16,.14)
      solid(x+1.94,z+.81,1.7,.63)
      k.cyl(cream,right-.49,y+.35,center,.51,.7,.51)
      for(const dx of [-.21,0,.21])k.ell(0x427154,right-.49+dx,y+1.03,center,.36,.96,.42)
      solid(right-.49,center,.55,.55)
    }else if(kind==='meeting'){
      // Offset toward the windows to leave a continuous aisle inside the door.
      const tableZ=center+.22
      desk(x,tableZ,5.9,1.06)
      for(const side of [-1,1]){
        for(const dx of [-2.5,-1.64,-.78,.78,1.64,2.5])seat(x+dx,tableZ+side*.81,side)
        block(steel,x+side*1.42,.8,tableZ,.42,.01,.13)
      }
      // Wall-mounted 16:9 display facing the long axis of the table.
      block(0x101b24,right-.14,2.07,center,.12,1.72,2.98)
      block(0x14384f,right-.21,2.07,center,.024,1.62,2.88)
      sign(right-.23,2.14,center,2.05,-Math.PI/2,'自动化学院','#14384f')
      block(0x65cdd1,right-.23,1.79,center,.016,.025,1.12)
      block(0x74f1ae,right-.21,1.236,center+1.35,.025,.018,.04)
    }else{
      if(z===north&&kind==='lab'){
        northLab(x,(right-left)/2)
        continue
      }
      // The deeper northeast study rooms fit a second row facing the lake.
      const width=Math.min(3.19,(right-left)/2-1.06)
      for(const offset of kind==='study'?[.82,3.15]:[.68])for(const side of [-1,1]){
        const u=x+side*(.885+width/2),v=back-dir*offset
        desk(u,v,width,.79)
        for(const dx of [-width/3,0,width/3])workstation(u+dx,v,-dir,i+(dx>0?1:0))
      }
      if(z===inner&&pairedPartitions.includes(left))continue
      block(steel,left+.13,2.09,center,.08,1.29,2.17)
      block(cream,left+.18,2.09,center,.04,1.21,2.08)
      for(let n=0;n<4;n++)block(colors[i%4],left+.21,2.43-n*.16,center-.27,.014,.027,1.1-n*.14)
    }
  }
}
