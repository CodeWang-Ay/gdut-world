import * as T from 'three'
import {northeastGate as gate,northeastBooth as booth,northeastWidth} from './eastGatePlan.js'
import {northeastIsland as island,northeastLane as lane,northeastLaneWidth as laneWidth,sheds,wall,desk,board,endPost,cone} from './northeastAccess.js'
import {gateArm} from './gateArm.js'
import {gateCanopy,portableRail} from './gateShelter.js'
import {driveArrow} from './administrationDrive.js'
import {sharedPaint} from './materials.js'

const white=0xf2f1eb,aluminium=0xb0bcc3,slate=0x596674,ink=0x222b35,yellow=0xffc31b
// Looking in from 广工一路, positive x is on the viewer's left.
function guardroom(k){
  const {out,box,cyl,line,sign,shadow}=k
  const {x,z,w,d}=booth,front=z-d/2,side=x-w/2
  out(0xc8c1b3,x,.046,.1,6.1,.092,7.63)
  shadow(x,.105,z,7.7,5.92)
  out(slate,x,.205,z,w+.04,.41,d+.04)
  out(0xc3cbd3,x,.67,z,w,.55,d)
  out(white,x,.954,z,w+.18,.095,d+.18)
  out(0xd1d6d7,x,2.92,z,w,.52,d)
  // Silver corner posts, sliding windows and their narrow upper transoms.
  for(const s of [-1,1]){
    const face=z+s*d/2,end=x+s*w/2
    for(const v of [-1,1])out(0xaab5c0,x+v*(w/2-.15),1.82,face-s*.16,.3,1.73,.32)
    for(let i=-2;i<=2;i++)box(aluminium,x+i*1.16,1.82,face,.055,1.75,.082)
    for(const i of [-1,1])box(aluminium,end,1.82,z+i*.55,.083,1.75,.053)
    for(const y of [1.03,2.3,2.65]){
      box(white,x,y,face,w,.051,.083)
      box(white,end,y,z,.083,.051,d)
    }
    for(const y of [2.77,2.88,2.99,3.1]){
      box(0x99a5b0,x,y,face,w,.012,.016)
      box(0x99a5b0,end,y,z,.016,.012,d)
    }
    for(let i=-5;i<=5;i++)box(0xa7b5bf,x+i*.468,2.91,face,.012,.41,.02)
  }
  const glass=new T.Mesh(new T.BoxGeometry(w-.075,1.62,d-.075),
    new T.MeshPhongMaterial({color:0x3a6881,opacity:.33,transparent:true,shininess:80,depthWrite:false}))
  glass.position.set(x,1.835,z)
  glass.name='东区东北门 · 保安亭玻璃'
  k.group.add(glass)
  // Shaded interior, a duty officer, monitor and counter facing the lanes.
  box(0x364253,x+w/2-.13,1.8,z,.09,1.68,d-.16)
  box(0x495061,x+1.05,1.8,z+d/2-.15,2.77,1.68,.06)
  for(let i=0;i<12;i++)box(i%2?0x666677:0x555563,x+2.14-i*.082,1.83,front+.163,.091,1.62,.073,i%2?.37:-.37)
  box(0x9fa8af,x+.91,1.21,z+.64,1.32,.51,.52)
  for(let i=0;i<6;i++)box(i%2?0x294570:0x39648c,x+.45+i*.119,1.664,z+.64,.113,.398,.243)
  box(0xffefcf,x,2.63,z,1.39,.063,.21)
  box(0xd2ba95,side+.38,1.02,z,.72,.075,2.95)
  box(ink,side+.44,1.34,z+.49,.072,.44,.67,-.17)
  box(slate,side+.44,1.15,z+.49,.085,.24,.09)
  k.person(side+.99,.16,z+.015,-2.11,0x304b71)
  cyl(ink,side+.99,1.87,z+.015,.35,.096,.35)
  box(ink,side+.85,1.84,z-.065,.27,.042,.22,-2.11)
  sign(side-.014,.649,z,1.93,.39,-Math.PI/2,'东区东北门 · 保卫岗','','#e5ebed','#184e79')
  // Campus-side door and the narrow brick parapet above the flat roof.
  const back=z+d/2
  box(slate,x+1.59,1.29,back+.08,1.12,2.44,.12)
  box(0x38505f,x+1.59,1.64,back+.15,.98,1.52,.035)
  box(aluminium,x+1.59,.48,back+.15,.98,.69,.035)
  box(white,x+1.2,1.15,back+.206,.036,.25,.075)
  sign(x,2.9,back+.024,2.46,.405,0,'东区东北门 · 保卫岗','','#1b537c','#ffffff')
  out(white,x,3.18,z,w+.34,.11,d+.34)
  out(0xaa543e,x,3.41,z,w+.27,.37,d+.26)
  for(const y of [3.29,3.38,3.47,3.56])out(0xd28466,x,y,z,w+.29,.016,d+.28)
  out(0xddd7c8,x,3.62,z,w+.32,.06,d+.32)
  for(const s of [-1,1]){
    const a=x+s*w/2,b=z+s*d/2
    for(let i=-2;i<=2;i++)line(aluminium,[x+i*w/4,3.64,b],[x+i*w/4,3.85,b],.018)
    line(aluminium,[x-w/2,3.85,b],[x+w/2,3.85,b],.023)
    line(aluminium,[a,3.85,front],[a,3.85,back],.023)
  }
  line(white,[side+.24,3.41,front],[side+.24,3.41,front-.46],.036)
  box(white,side+.2,3.33,front-.49,.173,.16,.36,.55,-.25)
  box(ink,side+.115,3.29,front-.631,.144,.11,.035,.55,-.25)
  // The red name wall abuts the far edge of the guardroom.
  out(0xbc1d43,wall.x,1.95,wall.z,wall.w,3.9,wall.d)
  const map=sharedPaint('northeast-name',1536,1120,c=>{
    c.fillStyle='#c62348';c.fillRect(0,0,1536,1120)
    c.textAlign='center';c.fillStyle='#fffaf0'
    c.font='bold 218px "STKaiti","Kaiti SC",serif'
    c.fillText('广东工业大学',768,428,1370)
    c.font='bold 49px Georgia,serif'
    c.fillText('GUANGDONG UNIVERSITY OF TECHNOLOGY',768,542,1360)
    c.font='600 58px "PingFang SC",sans-serif'
    c.fillText('大学城校区  ·  东区东北门',768,823)
  })
  const panel=new T.Mesh(new T.PlaneGeometry(wall.w,3.9),new T.MeshBasicMaterial({map,color:map?0xffffff:0xc62348}))
  panel.rotation.y=Math.PI
  panel.position.set(wall.x,1.95,wall.z-wall.d/2-.008)
  panel.name='东区东北门 · 校名墙'
  k.group.add(panel)
}

function checkpointShelters(k){
  const {box,out,line,sign}=k
  for(const {x,z,half,color} of sheds){
    gateCanopy(k,x,z,color,half,x>0?.092:.096)
    const bg='#'+color.toString(16)
    for(const s of [-1,1]){
      sign(x,2.32,z+s*(half+.014),half*1.83,.213,s>0?0:Math.PI,'起点教育　公考培训','',bg,'#ffffff')
      sign(x+s*(half+.014),2.32,z,1.78,.213,s*Math.PI/2,'起 点 教 育','',bg,'#ffffff')
    }
    if(x>0)portableRail(k,x,z-half+.09,.092)
  }
  // Reflective delineator at the exposed foot of the rail.
  box(ink,cone.x,.138,cone.z,cone.w,.05,cone.d)
  for(let i=0;i<5;i++)k.cyl(i%2?0xd04b38:white,cone.x,.225+i*.127,cone.z,.26-i*.031,.129,.26-i*.031)
  out(0xbebcb5,desk.x+.13,.048,-6.18,4.14,.096,4.13)
  const {x,z,w,d}=desk
  box(0x684733,x,.87,z,w,.072,d)
  for(const s of [-1,1]){
    for(const v of [-1,1])box(ink,x+s*.69,.465,z+v*.29,.05,.81,.05)
    line(slate,[x+s*.69,.16,z-.29],[x-s*.69,.84,z-.29],.017)
    for(const v of [-1,1])box(slate,x+s*.205,.314,z+.72+v*.21,.038,.466,.038)
    box(slate,x+s*.205,.74,z+.93,.038,.45,.038)
  }
  box(0x684632,x,.55,z+.72,.51,.048,.48)
  box(0x684632,x,.89,z+.93,.49,.16,.047)
  box(white,x-.4,.925,z,.32,.024,.25,.12)
  for(const s of [-1,1]){
    box(slate,board.x,.748,board.z+s*.148,board.w,1.35,.05,0,-s*.207)
    for(const v of [-1,1])line(ink,[board.x+v*.399,.09,board.z+s*.298],[board.x+v*.399,1.4,board.z],.023)
  }
  // Short return post and the visitor registration sign on the inbound side.
  out(0xd7d4ca,endPost.x,1.1,0,endPost.w,2.2,endPost.d)
  out(slate,endPost.x,.19,0,.93,.38,.93)
  out(0xebe9dc,endPost.x,2.24,0,.94,.17,.94)
  const signX=endPost.x+.06
  box(aluminium,signX,2.98,0,.085,1.58,.085)
  box(aluminium,signX,3.18,0,.94,1.23,.085)
  for(const s of [-1,1]){
    const face=s>0?0:Math.PI
    sign(signX,3.423,s*.05,.865,.547,face,s>0?'出校慢行':'访客请在','','#1265a3','#ffffff',.59)
    sign(signX,2.865,s*.05,.865,.547,face,s>0?'注意行人':'岗亭登记','','#1265a3','#ffffff',.59)
  }
}

function laneMarkings({out,box,group,shadow},paving){
  // Paint one continuous surface so the stripes don't cast shadows on each other.
  const map=sharedPaint('northeast-crossing',1536,384,(c,w,h)=>{
    c.fillStyle='#c7807b';c.fillRect(0,0,w,h)
    c.fillStyle='#f7f4e4'
    const step=w/Math.round(northeastWidth/.71)
    for(let x=step/2;x<w;x+=step)c.fillRect(x-step*.27,0,step*.54,h)
    for(const y of [0,h-7])c.fillRect(0,y,w,7)
  })
  const crossing=new T.Mesh(new T.PlaneGeometry(northeastWidth-.04,2.92).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map}))
  crossing.name='东区东北门 · 红白斑马线'
  crossing.material.userData.campusRoad=true
  crossing.position.set(0,.008,-5.46)
  group.add(crossing)
  out(yellow,0,.005,-9.67,.128,.003,5.46)
  const shapes=[]
  const count=Math.round(laneWidth/.275),step=laneWidth/count
  for(const s of [-1,1]){
    out(white,s*lane,.006,s>0?3.77:-7.24,laneWidth,.003,.19)
    out(yellow,s*(lane-laneWidth/2),.006,0,.072,.003,6.99)
    // Segmented rubber speed bumps with embedded reflectors.
    const z=s*2.69
    paving?.add(...gate.world(s*lane,z),laneWidth,.28,.052,gate.yaw)
    shadow(s*lane,.009,z,laneWidth+1.79,1.08)
    for(let i=0;i<count;i++){
      const x=s*(lane-laneWidth/2+(i+.5)*step)
      out(i%2?yellow:ink,x,.026,z,step-.006,.052,.28)
      for(const v of [-1,1])out(i%2?yellow:ink,x,.025,z+v*.2,step-.006,.019,.137,0,v*.31)
      if(!(i%2))for(const v of [-1,1])box(white,x,.056,z+v*.085,.067,.008,.032)
    }
    for(const d of [-9.45,5.64]){
      const shape=driveArrow(0,0,s)
      shapes.push(new T.Shape(shape.getPoints().map(p=>p.set(s*lane+p.x*.79,-d+p.y*.61))))
    }
  }
  const arrows=new T.Mesh(new T.ShapeGeometry(shapes).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({color:0xf7f4e4}))
  arrows.name='东区东北门 · 进出车道箭头'
  arrows.position.y=.008
  group.add(arrows)
}

function controlIsland(k){
  const {out,box,cyl,shadow,sign}=k
  const {width:w,length:d}=island
  shadow(0,.011,0,2.55,d+3.8)
  out(yellow,0,.115,0,w,.23,d)
  // Black blocks wrap the kerb, leaving a continuous yellow top lip.
  for(const s of [-1,1]){
    for(let i=-5;i<=5;i++)box(ink,s*w/2,.106,i*.636,.022,.181,.318)
    for(const t of [-.25,.25])box(ink,t,.106,s*d/2,.22,.181,.022)
    cyl(ink,0,.28,s*3.18,.27,.1,.27)
    cyl(yellow,0,.59,s*3.18,.13,.61,.13)
    for(const y of [.5,.74])cyl(ink,0,y,s*3.18,.137,.114,.137)
    cyl(white,0,.901,s*3.18,.154,.058,.154)
  }
  return [-1,1].map(s=>{
    const hinge=.205,x=hinge*s,z=1.13*s
    out(white,x,.805,z,.447,1.15,.487)
    for(const y of [.252,1.158,1.375])box(aluminium,x,y,z,.464,.045,.507)
    box(slate,x,1.258,z+s*.25,.337,.165,.035)
    for(const y of [.47,.51,.55,.59])box(slate,x+s*.228,y,z,.017,.019,.226)
    // Separate vehicle reader, camera hood and direction plate.
    const reader=s*2.28
    out(slate,x,.275,reader,.35,.09,.32)
    out(white,x,.94,reader,.129,1.32,.115)
    box(ink,x,1.36,reader,.38,.426,.2)
    box(0x315262,x,1.42,reader+s*.112,.32,.236,.023)
    box(white,x,1.591,reader,.417,.065,.294)
    box(0x63dbab,x,1.233,reader+s*.113,.224,.03,.026)
    box(white,x,1.762,reader,.265,.18,.4,0,s*.13)
    box(ink,x,1.742,reader+s*.201,.204,.112,.034,0,s*.13)
    sign(x,.97,reader+s*.072,.401,.225,s>0?0:Math.PI,s>0?'出口':'入口','','#175d7a','#ffffff',.37)
    return gateArm(k,s,{name:'东区东北门 · '+(s>0?'出校':'进校')+'闸杆',
      hinge,z,reach:northeastWidth/2-.35-hinge,height:1.223,inner:.26,outer:northeastWidth/2+.05})
  })
}

export function buildNortheastPost(k,paving){
  guardroom(k)
  checkpointShelters(k)
  laneMarkings(k,paving)
  const arms=controlIsland(k)
  return {
    reset(){for(const arm of arms)arm.reset()},
    update(p,dt,speed=0){
      const [x,z]=gate.local(p.x,p.z)
      let moved=false
      for(const arm of arms)if(arm.update(x,z,speed,dt))moved=true
      return moved
    },
    blocked(x,z,r=.235){
      if(Math.abs(x-gate.center[0])>gate.half+r||Math.abs(z-gate.center[1])>gate.half+r)return false
      const [t,d]=gate.local(x,z)
      return arms.some(arm=>arm.blocked(t,d,r))
    }
  }
}
