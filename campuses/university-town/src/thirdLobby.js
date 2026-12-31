import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {grain,randomSource,sharedPaint} from './materials.js'
import {buildThirdPortal} from './thirdPortal.js'
import {buildLobbyDesk,deskBounds} from './thirdLobbyDesk.js'
import {buildLobbyFloor} from './thirdLobbyFloor.js'

// Local X runs left to right as seen from the bridge. Negative Z leads
// through the sliding door to the central stair down to the first floor.
const rear=6.5
const visitor={x:1.88,z:-5.48}
export function inThirdFixture(portal,x,z,r){
  const u=z-portal.z,d=x-portal.x
  if(d<-.1-r||d>rear+r||u>4.5+r||z<portal.north-r)return false
  if(d<=.109+r&&Math.abs(u)>=portal.half-r)return true
  if(Math.abs(u-visitor.x)<.23+r&&Math.abs(d+visitor.z)<.21+r)return true
  if(d>rear-.26-r&&u< -1.7+r)return true
  return deskBounds.some(([a,b,l,h])=>u>=a-r&&u<=b+r&&-d>=l-r&&-d<=h+r)
}

// Approach the centreline on the clear side of the chair or stair rail.
export function thirdLobbyTurn(portal,x,z){
  const u=z-portal.z,d=x-portal.x
  const [,chair]=deskBounds
  if(u<chair[1]&&d< -chair[2]+.74)return portal.x-chair[2]+.74
  if(u>visitor.x&&d> -visitor.z-.9)return portal.x-visitor.z-.9
}

function panel(group,name,x,y,z,w,h,map,yaw=0,tilt=0){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  m.name='工三 · '+name
  m.position.set(x,y,z)
  m.rotation.set(tilt,yaw,0,'YXZ')
  group.add(m)
}

function greenery(c,w,h){
  const rnd=randomSource(47)
  const g=c.createLinearGradient(0,0,0,h)
  for(const [p,col] of [[0,'#806438'],[.16,'#ffe995'],[.34,'#c2b569'],[.72,'#77851f'],[1,'#394003']])g.addColorStop(p,col)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<6;i++){
    c.fillStyle=i%2?'#483f1710':'#fff3c610';c.fillRect(i*w/6,0,w/6,h)
    c.fillStyle='#695c2945';c.fillRect(i*w/6,0,2,h)
  }
  // A fine botanical pattern fades into the green lower panels.
  for(let i=0;i<72;i++){
    c.save();c.translate(w*rnd(),h);c.rotate((rnd()-.5)*.49)
    const len=140+rnd()*336
    c.fillStyle=i%2?'#334c1529':'#d2db6736';c.fillRect(0,-len,3,len)
    for(let j=1;j<7;j++){
      const s=j%2?1:-1
      c.beginPath();c.ellipse(s*24,-len*j/7,39,9,-s*.73,0,Math.PI*2);c.fill()
    }
    c.restore()
  }
  c.textAlign='center';c.textBaseline='middle'
  c.translate(0,-21)
  c.strokeStyle=c.fillStyle='#3b321e'
  for(const r of [69,64,48]){c.lineWidth=3;c.beginPath();c.arc(122,248,r,0,Math.PI*2);c.stroke()}
  c.lineWidth=5
  c.beginPath();c.moveTo(86,251);c.quadraticCurveTo(125,276,158,238);c.quadraticCurveTo(144,303,86,251);c.stroke()
  c.beginPath();c.arc(114,227,13,0,Math.PI*2);c.fill()
  c.font='bold 61px "STKaiti","KaiTi","Songti SC",serif'
  c.fillText('环境科学与工程学院',529,227,595)
  c.font='bold 26px Georgia,serif'
  c.fillText('School of Environmental Science and Engineering',525,287,601)
  c.font='bold 79px "STKaiti","KaiTi","Songti SC",serif'
  c.fillStyle='#292918'
  c.fillText('致 远　草 木 荣 华',499,408,821)
  grain(c,w,h,rnd,10)
}

function liftFinish(c,w,h){
  const rnd=randomSource(748)
  const g=c.createLinearGradient(0,0,w,0)
  for(const [p,color] of [[0,'#776751'],[.075,'#d5c6a9'],[.31,'#a69a7f'],[.5,'#cabc9e'],
    [.64,'#b6a78d'],[.9,'#8d7e62'],[1,'#cfc1a3']])g.addColorStop(p,color)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  const light=c.createLinearGradient(0,0,0,h)
  for(const [p,col] of [[0,'#30261440'],[.19,'#fdf1ce66'],[.58,'#32270f29'],[.76,'#41341971'],[1,'#fff3cb22']])light.addColorStop(p,col)
  c.fillStyle=light;c.fillRect(0,0,w,h)
  c.fillStyle='#523e26';c.fillRect(w/2-1,0,2,h)
  c.fillStyle='#fff2d7';c.fillRect(w/2+1,0,1,h)
  c.fillStyle='#dbd2bb';c.fillRect(288,149,91,103)
  c.fillStyle='#982d25';c.fillRect(288,219,91,20)
  c.beginPath();c.arc(333,184,24,0,Math.PI*2);c.lineWidth=5;c.strokeStyle='#9e2c1b';c.stroke()
  c.beginPath();c.moveTo(317,166);c.lineTo(349,201);c.stroke()
  grain(c,w,h,rnd,12)
}

function liftWall(k,left){
  const {box,group,cyl,sign}=k
  // The school panel, lift doors and call station form one straight
  // elevation facing the entrance, with the lift between the two greens.
  const face=-rear+.182,mid=-3.455,trim=.673
  const len=mid-trim-left,centre=left+len/2
  box(0x8b8a45,centre,1.895,face-.094,len,3.79,.181)
  panel(group,'环境科学与工程学院形象墙',centre,1.9,face,len,3.78,
    sharedPaint('工三环境学院',960,960,greenery))
  box(0x464337,centre,.06,face+.012,len,.12,.03)
  box(0x635538,left+.02,.07,-rear/2,.04,.14,rear)
  // A closed pair of brushed doors, landing indicator and call station.
  box(0x9b8e75,mid,1.89,-rear+.043,1.385,3.78,.127)
  box(0x615844,mid,1.194,face-.039,1.313,2.386,.062)
  panel(group,'电梯厅 · 不锈钢层门',mid,1.172,face,1.208,2.316,
    sharedPaint('工三电梯',512,896,liftFinish))
  for(const s of [-1,1]){
    box(0xc6b99d,mid+s*.643,1.205,face+.021,.068,2.41,.092)
    box(0xe4d3a9,mid+s*.669,1.205,face+.071,.012,2.41,.011)
  }
  box(0xc4b699,mid,2.394,face+.031,1.346,.081,.093)
  box(0xe5d7b3,mid,2.883,face-.032,1.346,.887,.05)
  box(0xb6a478,mid,2.754,face,.225,.26,.015)
  sign(mid,2.755,face+.013,.156,.183,0,'2','','#382c20','#ffeeac',.17)
  const d=-1.7-mid-trim
  box(0x92983a,-1.7-d/2,1.9,face-.074,d,3.8,.14)
  panel(group,'电梯呼梯板背墙',-1.7-d/2,1.9,face,d,3.78,sharedPaint('工三绿墙',160,576,(c,w,h)=>{
    const light=c.createLinearGradient(0,0,0,h)
    for(const [y,v] of [[0,'#9b8852'],[.2,'#d2bf79'],[.32,'#b39f50'],[.33,'#adac4f'],[.71,'#74801f'],[1,'#404d0a']])
      light.addColorStop(y,v)
    c.fillStyle=light;c.fillRect(0,0,w,h)
    grain(c,w,h,randomSource(63),10)
  }))
  box(0x383819,-1.7-d/2,.052,face+.018,d,.104,.03)
  box(0xefe6cb,-2.592,1.343,face+.024,.104,.506,.048)
  box(0x3d2c15,-2.592,1.474,face+.052,.068,.12,.012)
  for(const y of [1.198,1.291])cyl(0x645640,-2.592,y,face+.055,.054,.023,.054,0,Math.PI/2)
  box(0xf7e6c6,-2.104,1.834,face+.013,.407,.568,.02)
  box(0x334a70,-2.008,2.044,face+.027,.194,.117,.01)
  for(let i=0;i<6;i++)box(i===4?0x9d4026:0xab9874,-2.104,1.935-.053*i,face+.027,.315,.014,.01)
}

function stairHall(k){
  const {box,line,person}=k
  // The right passage continues level through the lab doorway.
  box(0x665840,4.407,2.51,-7.86,.092,5.02,2.99)
  box(0x1d1d18,3.022,3.79,-7.89,2.72,.14,2.77)
  box(0xfff9d5,2.55,3.71,-7.89,.23,.04,1.36)
  box(0x665840,3.881,1.88,-7.89,1.023,3.76,2.8)
  for(const s of [-1,1]){
    box(0x30251d,s*1.695,1.923,-7.877,.105,3.846,2.825)
    box(0x251f19,s*1.675,1.536,-6.476,.11,3.072,.136)
    box(0x817461,s*1.659,.069,-7.879,.081,.138,2.8)
    box(0x182123,s*1.626,1.738,-7.92,.019,2.321,2.56)
    for(const h of [.61,1.38,2.76])box(0x0b0806,s*1.588,h,-7.926,.081,.068,2.638)
    for(const z of [-6.674,-7.922,-9.18])box(0x15120d,s*1.583,1.684,z,.072,2.793,.075)
  }
  box(0x382617,0,3.604,-7.852,3.42,.49,2.93)
  box(0x241c14,0,3.316,-6.452,3.45,.083,.135)
  // Steel stringer and balusters above head height at the stair return.
  const incline=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-.53)
  box(0x2b1a0c,.812,2.855,-7.14,1.86,.209,1.143,incline)
  for(const h of [.27,.55,.84])line(0x181510,[0,3.32+h,-6.591],[1.6,2.382+h,-6.591],.027)
  for(let i=0;i<4;i++)box(0x1c1915,.06+i*.495,3.71-i*.29,-6.595,.043,.935,.046)
  box(0xaa2420,-1.706,.588,-6.338,.249,1.175,.19)
  box(0x641810,-1.706,.65,-6.233,.208,.768,.023)
  box(0xeee0c2,-1.706,.932,-6.215,.156,.091,.018)
  person(visitor.x,.017,visitor.z,-1.84,0xe0c793)
}

function ceilingLight(c,w,h){
  c.fillStyle='#a48d6b';c.fillRect(0,0,w,h)
  for(let j=0;j<6;j++){
    const x=(j%3+.5)*w/3,y=(j<3?.287:.763)*h
    const g=c.createRadialGradient(x,y,1,x,y,w*.206)
    g.addColorStop(0,'#fff7cc');g.addColorStop(.35,'#eed9aa');g.addColorStop(1,'#eddbb600')
    c.fillStyle=g;c.fillRect(0,0,w,h)
  }
  for(const [step,dir] of [[w/9,0],[h/8,1]]){
    for(let i=0;i<=9;i++){
      c.fillStyle='#695539a2'
      c.fillRect(dir?0:i*step,dir?i*step:0,dir?w:1.4,dir?1.4:h)
    }
  }
  grain(c,w,h,randomSource(412),9)
}

function ceiling(k,top,left){
  const {group,box,cyl,ell}=k
  const map=sharedPaint('工三吊顶',1152,640,ceilingLight)
  for(const [start,end,y] of [[0,1.58,4.99],[1.58,6.5,3.79]]){
    const depth=end-start
    panel(group,'吊顶与灯槽',0,y,-(start+end)/2,8.79,depth,map,0,Math.PI/2)
    for(const x of [-3,0,3])for(const t of start?[.26,.72]:[.175]){
      const z=-start-t*depth
      box(0x99805c,x,y-.013,z,1.35,.029,.13)
      box(0xfffad7,x,y-.034,z,1.25,.029,.066)
      box(0xffffff,x,y-.036,z+.031,1.23,.024,.016)
    }
  }
  panel(group,'高窗后吊顶',0,4.414,-1.563,8.79,1.197,map)
  const span=-4.38-left
  panel(group,'电梯厅吊顶',left+span/2,3.79,-rear/2,span,rear,map,0,Math.PI/2)
  box(0x867456,left+span/2,(top+3.82)/2,-rear/2,span,top-3.82,rear)
  for(const z of [-1.2,-3.65,-5.72])box(0xfff9d5,left+span/2,3.756,z,1.28,.044,.101)
  for(const x of [-3.79,0,3.79])box(0xfffee2,x,4.637,-1.507,1.565,.033,.043)
  box(0xefe0ac,0,3.817,-1.54,8.79,.061,.061)
  box(0x735f48,0,(top+3.826)/2,-4.051,8.79,top-3.826,4.876)
  box(0x4a4039,0,3.573,-6.335,.041,.431,.047)
  cyl(0xb1a089,0,3.338,-6.333,.131,.1,.134)
  ell(0x302c24,0,3.28,-6.333,.12,.102,.12)
}

export function buildThirdLobby(parent,portal,base,soffit){
  const k=hallKit(parent,'工三 · 工学三号馆门厅',portal.x,portal.z)
  k.group.position.y=base
  k.group.rotation.y=-Math.PI/2
  const left=portal.north-portal.z+.115
  buildThirdPortal(k,portal.half,soffit-base,left)
  buildLobbyDesk(k)
  liftWall(k,left)
  stairHall(k)
  ceiling(k,soffit-base,left)
  k.finish()
  buildLobbyFloor(k.group,left)
}
