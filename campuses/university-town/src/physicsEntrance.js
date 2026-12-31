import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {hallKit} from './campusHallKit.js'
import {sharedPaint} from './materials.js'
import {lobbyTiles} from './lobbyTiles.js'

// Local x runs left to right across the photographed west facade, d into the hall.
export function physicsBlocked(portal,x,z,r){
  const u=z-portal.z,a=Math.abs(u),d=x-portal.x
  if(a>4.45+r||d< -1.36-r||d>portal.depth+r)return false
  return Math.abs(d)<.19+r&&a>1.34-r||
    d<0&&Math.abs(a-1.34)<.1+r||
    d>0&&a>3.94-r||
    d>.41-r&&d<2.03+r&&(u< -1.96+r||u>1.91-r)||
    d>portal.depth-.64-r&&a>1.55-r||
    d>portal.depth-1.7-r&&u< -2.24+r
}

function lettering(c){
  c.textAlign='center';c.textBaseline='middle'
  const ink='#28373c'
  const steel=c.createLinearGradient(0,0,1600,30)
  for(const [t,color] of [[0,'#afa99e'],[.24,'#fff6e6'],[.64,'#e4d7c9'],[1,'#bfb9af']])steel.addColorStop(t,color)
  c.fillStyle=steel;c.fillRect(0,0,1600,120)
  c.fillStyle=ink;c.font='900 84px sans-serif'
  for(const [i,ch] of [...'实验四号楼'].entries())c.fillText(ch,486+88*i,64)
  c.fillRect(895,14,3,93)
  c.textAlign='left';c.font='bold 42px Arial'
  c.fillText('Laboratory',910,36);c.fillText('Building No. 4',910,87)
  for(const [i,cn,en] of [[0,'物理与光电工程学院','Faculty of Physics and Optoelectronic Engineering'],[1,'实验教学部','Department of Experiment Teaching']]){
    c.save();c.translate(i*144,140)
    c.fillStyle='#f5f8f7';c.fillRect(0,0,124,660)
    c.textAlign='center';c.fillStyle=ink
    const pitch=i?101:58
    c.font='bold '+(i?64:54)+'px "STSong",serif'
    for(const [j,ch] of [...cn].entries())c.fillText(ch,78,330+(j-(cn.length-1)/2)*pitch)
    c.translate(23,330);c.rotate(Math.PI/2);c.font='bold 23px Georgia'
    c.fillText(en,0,0,540);c.restore()
  }
  // The lower half of the atlas carries the internal notices and lift.
  for(let i=0;i<5;i++){
    c.save();c.translate(308+158*i,390)
    c.fillStyle=i?'#e9e9df':'#912828';c.fillRect(0,0,146,218)
    c.fillStyle=i?'#275e79':'#bb3326';c.fillRect(4,4,138,39)
    c.textAlign='center';c.font='bold 17px sans-serif';c.fillStyle='#fff'
    c.fillText(['关注消防','实验室安全','开放时间','实验教学','通知公告'][i],73,24)
    c.fillStyle=i?'#476979':'#fff6df'
    for(let j=0;j<3;j++){
      const y=55+j*48
      c.fillRect(12,y,24,28)
      for(let t=0;t<5;t++)c.fillRect(42,y+t*6,85-(t===4?24:0),2)
    }
    c.font='11px sans-serif';c.fillText(i?'实验四号楼':'珍爱生命',73,204)
    c.restore()
  }
  const brushed=c.createLinearGradient(1120,400,1460,765)
  for(const [t,shade] of [[0,'#5b5a55'],[.35,'#969793'],[.62,'#cac7bf'],[1,'#777571']])brushed.addColorStop(t,shade)
  c.fillStyle=brushed;c.fillRect(1120,390,300,400)
  c.fillStyle='#3b3531';c.fillRect(1269,390,2,400)
  c.fillRect(1234,448,72,40)
  c.fillStyle='#fffef8';c.fillRect(1236,450,68,36)
  c.font='bold 13px sans-serif';c.fillStyle='#952b26';c.textAlign='center';c.fillText('请勿倚靠',1270,468)
  c.translate(300,140)
  c.fillStyle='#86b6ba';c.fillRect(0,0,1280,224)
  c.fillStyle='#f6ffff';c.strokeStyle='#e1f6f6';c.lineWidth=2
  c.textAlign='center'
  for(const r of [45,53]){c.beginPath();c.arc(105,107,r,0,7);c.stroke()}
  c.font='bold 28px serif';c.fillText('广工',105,105)
  const pairs=[['工学四号馆','工学三号馆'],['工学二号馆','工学一号馆'],['实验四号楼','理学馆'],['实验三号楼','实验二号楼','实验一号楼']]
  pairs.forEach((list,i)=>{
    const x=180+265*i
    c.fillRect(x,15,1,194)
    for(const [j,label] of list.entries()){
      const y=(j+.5)*224/list.length
      c.font='28px sans-serif';c.fillText(label,x+110,y-9)
      c.font='14px Arial';c.fillText(i<2?'Engineering Building':label==='理学馆'?'Science Hall':'Laboratory Building',x+110,y+18)
      c.font='35px Arial';c.fillText(i<2?'↘':i===2&&j===0?'↑':'→',x+225,y)
    }
  })
}

function signs(group,D){
  const map=sharedPaint('physics-portal',1600,816,lettering)
  if(!map)return
  const signs=[]
  function panel(x,y,z,w,h,a,b,u,v,yaw=0){
    const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
    for(let i=0;i<4;i++)uv.setXY(i,(a+uv.getX(i)*u)/1600,1-(b+(1-uv.getY(i))*v)/816)
    signs.push(g.rotateY(yaw).translate(x,y,z))
  }
  panel(0,2.72,.181,6.12,.46,0,0,1600,120)
  for(const s of [-1,1])panel(s*3.45,1.45,.106,.45,2.39,s<0?0:144,140,124,660)
  panel(0,4.18,.469,2.98,.522,300,140,1280,224)
  panel(2.56,1.18,-D+.55,1.64,2.36,1120,390,300,400)
  panel(-3.91,1.66,-3.8,1.12,1.76,308,390,146,218,Math.PI/2)
  for(let i=0;i<4;i++)panel(3.91,1.75,-3.1-i*1.1,1,1.45,466+158*i,390,146,218,-Math.PI/2)
  const mesh=new T.Mesh(mergeGeometries(signs),new T.MeshBasicMaterial({map}))
  mesh.name='实验四号楼 · 双语门楣、竖牌与楼栋导视'
  group.add(mesh)
}

export function buildPhysicsEntrance(parent,portal,y){
  const {depth:D}=portal
  const k=hallKit(parent,'实四 · 物理与光电工程学院',portal.x,portal.z)
  const {box,cyl,ell,line,sign,group}=k
  group.rotation.y=-Math.PI/2;group.position.y=y
  const steel=0xd9d4cb,edge=0x252829,olive=0x989159,white=0xfffdf5
  const panes=[]
  function pane(x,h,z,w,d){
    panes.push(new T.BoxGeometry(w,h,d).translate(x,h/2+.015,z))
  }
  // Recessed transom, brushed steel portal and two glass leaves opening out.
  box(olive,0,3.96,-.08,8.86,1.04,.28)
  box(0xe9e6df,0,4.64,0,8.86,.36,1.12)
  box(edge,0,4.18,.4,3.01,.55,.12)
  box(0x343536,0,3.2,-.05,8.86,.54,.09)
  for(const x of [-3.06,-1.46,0,1.46,3.06])box(edge,x,3.2,.02,.054,.54,.09)
  for(const h of [2.95,3.45])box(edge,0,h,.02,8.86,.06,.1)
  box(steel,0,2.72,.01,6.12,.46,.33)
  for(const s of [-1,1]){
    box(steel,s*2.83,1.25,.01,.46,2.5,.33)
    box(0xa8a49e,s*2.62,1.25,.01,.05,2.5,.35)
    box(0x303839,s*3.74,1.47,-.07,1.36,2.94,.12)
    box(white,s*3.45,1.45,.056,.46,2.4,.09)
    for(const h of [.14,.91,1.83,2.76])box(edge,s*3.74,h,.01,1.36,.065,.055)
    for(const x of [3.08,3.8,4.35])box(edge,s*x,1.47,.015,.054,2.95,.09)
    box(edge,s*1.96,2.44,0,1.26,.09,.12)
    box(edge,s*1.96,.048,0,1.26,.06,.085)
    pane(s*1.96,2.4,0,1.26,.025)
    pane(s*1.34,2.44,.65,.024,1.3)
    for(const h of [.085,2.41])box(steel,s*1.34,h,.1,.045,.11,.2)
    for(const side of [-1,1])cyl(steel,s*1.34+side*.065,1.26,1.15,.036,.94,.036)
    for(const h of [.92,1.6])box(white,s*1.34,h,1.15,.19,.031,.036)
    box(white,s*3.52,4.41,.38,1.31,.045,.09)
    box(0xb3ac86,s*4.12,1.85,-D/2,.34,3.71,D)
    box(0x363537,s*3.935,.08,-D/2,.048,.16,D)
  }
  const glass=new T.Mesh(mergeGeometries(panes),new T.MeshBasicMaterial({
    color:0x1b3136,transparent:true,opacity:.21,depthWrite:false
  }))
  glass.name='双开玻璃门与固定侧窗';group.add(glass)
  signs(group,D)
  box(0xc6bfa7,0,3.62,-D/2,8.08,.16,D)
  for(const d of [1.6,4.1,6.7])for(const s of [-1,1]){
    box(0x85837c,s*1.98,3.51,-d,1.66,.08,.22)
    box(white,s*1.98,3.458,-d,1.58,.04,.17)
  }
  lobbyTiles(group,0,.023,7.92,D,.54,0x59545a)
  if(typeof document!=='undefined')group.children.at(-1).position.z=-D/2
  // Visitor station, monitor, noticeboard and the stainless entry gate.
  box(0xe5e2d8,2.91,.52,-1.2,1.91,1.04,1.35)
  box(0x302e2c,2.91,1.065,-1.2,1.97,.08,1.44)
  box(0x873837,2.88,.52,-.51,1.18,.68,.05)
  sign(2.88,.52,-.477,1.13,.6,0,'值 班 台','实验教学部','#883738','#ffe9c2')
  box(edge,2.66,1.21,-1.14,.07,.25,.09)
  box(edge,2.66,1.44,-1.14,.66,.42,.06)
  box(0x254c66,2.66,1.44,-1.1,.59,.35,.025)
  box(steel,-2.24,.55,-1.21,.48,1.1,1.51)
  box(edge,-2.24,1.11,-1.21,.45,.04,1.43)
  box(0x1cd8cd,-2.24,1.14,-.71,.19,.018,.18)
  cyl(0x484b49,-2.24,.53,-.45,.145,.03,.145,0,Math.PI/2)
  // The lift and planters flank the corridor. Put the welcome board on
  // the north wall so the route stays open right up to the ceiling.
  for(const s of [-1,1])box(olive,s*2.78,1.76,-D+.23,2.46,3.52,.35)
  box(edge,2.56,1.22,-D+.44,1.81,2.44,.1)
  for(const s of [-1,1])box(0xb3aaa0,2.56+s*.414,1.18,-D+.51,.81,2.36,.064)
  box(steel,3.59,1.24,-D+.48,.14,.42,.09)
  box(edge,3.59,1.24,-D+.54,.062,.062,.04)
  sign(2.56,2.6,-D+.48,1.05,.24,0,'▲  2 F','','#151b1d','#ef4641')
  sign(-3.91,2.97,-D/2,4.68,.3,Math.PI/2,'欢迎来到物理与光电工程学院','','#181614','#ff4242')
  for(const u of [-2.81,-3.49]){
    cyl(0x703329,u,.28,-D+1.1,.53,.56,.53)
    for(let j=0;j<8;j++){
      const x=u+Math.sin(j*2.4)*.29,h=1.1+.55*Math.cos(j*3)
      line(0x476831,[u,.48,-D+1.1],[x,h,-D+1.1],.02)
      ell(0x446933+j*0x040300,x,h,-D+1.1,.38,.46,.32)
    }
  }
  k.finish()
}
