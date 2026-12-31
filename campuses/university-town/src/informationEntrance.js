import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {hallKit} from './campusHallKit.js'
import {buildCollegeFacade} from './computerEntrance.js'
import {lobbyTiles} from './lobbyTiles.js'
import {paint,randomSource} from './materials.js'

// The two schools share this wall. The left bank starts one row lower and
// steps out by one plate at the bottom. Glare obscures some of the fine print.
const left=[
  '广东省重点学科/计算机科学与技术一级学科',
  '广东省设计思维与/产品技术创新联盟',
  '广东工业大学/国家地方联合工程研究中心',
  '广东省/知识工程与协同计算/工程技术研究中心',
  '广东省/大数据安全与服务/工程技术研究中心',
  '广东省信息物理融合系统/重点实验室',
  '广东省物联网与控制专用芯片/及系统智能化工程技术研究中心',
  '中国计算机学会/理 事 单 位',
  '广东省/面向行业服务的大数据挖掘/与应用工程技术研究中心',
  '广东省/人机交互与视频分析/工程技术研究中心',
  '广东工业大学/广东粤港澳大湾区/大数据研究院'
]
const right=[
  '信息与通信工程/一级学科博士授权点',
  '广东省重点学科/信号与信息处理',
  '广东省/信息光子技术重点实验室',
  '通感融合光子技术/教育部重点实验室',
  '广东工业大学/移动通信技术研究中心',
  '广东工业大学/信息技术实验中心',
  '广东工业大学/信息存储与编码/工程研究中心',
  '广东省/类脑计算与深度学习/工程研究开发中心',
  '广东省/通信技术与专用核心芯片/工程技术研究中心',
  '广东省/仿生嗅觉工程技术研究中心',
  '广东省/智能互联与融合/工程技术研究中心',
  '广东省/精准医疗知识产权大数据/工程技术研究中心'
]
// Positions in an 880 × 420 elevation, shared by the cast shadows and relief.
const plates=[...left.map((label,i)=>({label,x:42+(i<5?i:i-5)*75,y:i<5?178:231,w:72})),
  ...right.map((label,i)=>({label,x:587+i%4*80,y:124+Math.floor(i/4)*54,w:75}))]
const tau=Math.PI*2,atlasW=2048,atlasH=1600
const song='"Songti SC","SimSun","Noto Serif CJK SC",serif'
function disc(c,x,y,r,fill){
  c.beginPath();c.arc(x,y,r,0,tau)
  c.fillStyle=fill;c.fill()
}

function crest(c){
  const blue='#002c50',enamel='#f2f2e9'
  c.save()
  c.translate(1792,256)
  for(const [r,fill] of [[222,blue],[217,enamel],[211,blue],[209,enamel],[164,blue],[160,enamel]])
    disc(c,0,0,r,fill)
  c.fillStyle=blue
  for(const [word,dir,step] of [['FACULTY OF INFORMATION ENGINEERING',1,.123],['广东工业大学',-1,.278]]){
    c.font=dir>0?'bold 28px Georgia,serif':'bold 35px '+song
    for(let i=0;i<word.length;i++){
      c.save()
      c.rotate(dir*(i-(word.length-1)/2)*step)
      c.fillText(word[i],0,-dir*187)
      c.restore()
    }
  }
  disc(c,0,-114,29,blue)
  for(let i=0;i<3;i++){
    const w=134-19*i,y=-75+i*35
    c.beginPath();c.moveTo(-w,y);c.lineTo(w,y);c.lineTo(w-16,y+29);c.lineTo(16-w,y+29);c.fill()
  }
  c.save();c.translate(0,87);c.rotate(Math.PI/4)
  c.fillRect(-40,-42,19,85);c.fillRect(-40,23,80,20)
  c.fillRect(-10,-42,19,56);c.fillRect(20,-42,20,66)
  c.restore();c.restore()
}

function plaque(c,label,i){
  const gold=i===12,blue=i===7
  const light=[.99,.93,.88,.56,.91,1,.73,.87,.81,.96,.92,.83,.76,.65,.57,1,.96,.83,.67,.99,1,.87,.64][i]
  const rnd=randomSource(81+i),shine=.15+rnd()*.69
  const metal=c.createLinearGradient(0,0,328,55-rnd()*114)
  for(const [t,k] of [[0,.8],[.06,.98],[shine-.08,.97],[shine,1.18],[shine+.1,1.01],[.97,.84],[1,1.08]]){
    const rgb=(gold?[255,184,90]:i<11?[247,225,201]:[248,239,220]).map(v=>Math.round(v*k*light))
    metal.addColorStop(t,'rgb('+rgb+')')
  }
  c.fillStyle=metal;c.fillRect(0,0,336,216)
  for(let y=0;y<216;y++){
    c.fillStyle=rnd()<.5?'#ffffee0b':'#36180d09'
    c.fillRect(0,y,336,1)
  }
  c.strokeStyle='#fff8ddbd';c.lineWidth=3;c.strokeRect(3,3,330,210)
  c.strokeStyle='#513e30a6';c.lineWidth=1.5;c.strokeRect(10,10,316,196)
  for(const x of [16,320])for(const y of [16,200]){
    disc(c,x,y,3,'#514030');disc(c,x-.8,y-1,2,'#fff3cb')
  }
  const lines=label.split('/')
  if(blue){
    disc(c,168,105,37,'#364472');disc(c,168,105,32,'#e6e2d7');disc(c,168,105,27,'#364472')
    c.font='bold 17px Arial';c.fillStyle='#fff';c.fillText('CCF',168,106)
  }
  for(const [j,text] of lines.entries()){
    const red=i===11?j===1:i===7?j===1:[1,8,9,10,13,18,19,20,21,22].includes(i)
    c.fillStyle=red?'#801c1d':'#291916'
    c.font='bold '+(text.length>9?23:28)+'px '+song
    const y=blue?48+119*j:lines.length===3?49+j*39:79+j*44
    c.fillText(text,168,y,289)
  }
  if(!blue){
    c.fillStyle='#392922';c.font='bold 15px '+song
    const footer=lines[0]==='广东工业大学'?(i<left.length?'计算机学院':'信息工程学院'):'广东工业大学'
    c.fillText(footer,i<5||gold?249:168,176)
  }
}

function artwork(c){
  c.textAlign='center';c.textBaseline='middle'
  c.save();c.scale(1536/880,720/420)
  const wall=c.createLinearGradient(0,0,0,420)
  for(const [t,color] of [[0,'#36464b'],[.14,'#526063'],[.47,'#606d72'],[.72,'#77868e'],[1,'#9cafb9']])
    wall.addColorStop(t,color)
  c.fillStyle=wall;c.fillRect(0,0,880,420)
  const rnd=randomSource(209)
  for(let i=0;i<2700;i++){
    c.fillStyle=i%2?'#e1edf604':'#14243804'
    c.fillRect(rnd()*880,rnd()*420,3+rnd()*18,1+rnd()*10)
  }
  const shade=c.createLinearGradient(0,0,880,0)
  shade.addColorStop(0,'#21383c66');shade.addColorStop(.15,'#ffebc717')
  shade.addColorStop(.63,'#a9c5ee08');shade.addColorStop(1,'#07172240')
  c.fillStyle=shade;c.fillRect(0,0,880,420)
  // Faint hairline joints and rain marks above the tiled skirting.
  c.lineWidth=.75;c.strokeStyle='#243e5024'
  for(const [x,y] of [[82,402],[214,372],[392,397],[704,364],[786,384]]){
    c.beginPath();c.moveTo(x,y)
    for(let j=1;j<19;j++)c.lineTo(x+j*5,y-j*.8+rnd()*3)
    c.stroke()
  }
  c.shadowOffsetX=3;c.shadowOffsetY=4;c.shadowBlur=8;c.shadowColor='#091418db'
  c.fillStyle='#283338'
  for(const {x,y,w} of plates)c.fillRect(x-w/2,y-24,w,48)
  disc(c,585,55,32,'#223342')
  c.restore()
  crest(c)
  plates.forEach(({label},i)=>{
    c.save();c.translate(i%6*336,728+Math.floor(i/6)*216)
    plaque(c,label,i)
    c.restore()
  })
}

function display(parent,{x,wall,top},base){
  const k=hallKit(parent,'工一 · 信息工程学院荣誉墙',x+.06,wall.z)
  // Preserve the artwork aspect ratio as the lobby grows taller.
  const {box,group,line}=k,w=wall.width,h=w*420/880
  const band=top-base-h
  box(0x354549,0,h+band/2,0,w,band,.08)
  box(0xc1b398,0,h+.035,.052,w,.07,.11)
  group.position.y=base
  group.rotation.y=Math.PI/2
  const X=u=>w*(u/880-.5),Y=v=>h*(1-v/420)
  // One atlas for the blue-grey cladding, enamel and 23 individual faces.
  const layers=[]
  function panel(g,u,v,d,a,b,width,height){
    const uv=g.attributes.uv
    for(let i=0;i<uv.count;i++)
      uv.setXY(i,(a+uv.getX(i)*width)/atlasW,1-(b+(1-uv.getY(i))*height)/atlasH)
    layers.push(g.translate(X(u),Y(v),d))
  }
  box(0x536569,0,h/2,0,w,h,.08)
  panel(new T.PlaneGeometry(w,h),440,210,.042,1,1,1534,718)
  box(0xf5f5ef,X(550),h/2,.048,.015,h,.01)
  box(0xf9f8ee,0,Y(310),.048,w,.016,.01)
  box(0xfff1d7,0,.056,.054,w,.112,.035)
  for(let i=1;i<15;i++)box(0x958877,w*(i/15-.5),.056,.072,.005,.112,.003)
  const radius=h*32/420
  const mount=new T.Mesh(new T.CylinderGeometry(radius,radius,.086,72).rotateX(Math.PI/2),
    new T.MeshBasicMaterial({color:0x21384e}))
  mount.position.set(X(585),Y(55),.084)
  mount.name='信息工程学院 · 圆形院徽'
  group.add(mount)
  panel(new T.CircleGeometry(radius*.994,72),585,55,.129,1570,34,444,444)
  for(const [i,{x:u,y:v,w:span}] of plates.entries()){
    const width=w*span/880,height=h*48/420
    box(0x3d342c,X(u),Y(v),.074,width,height,.058)
    panel(new T.PlaneGeometry(width-.014,height-.014),u,v,.105,i%6*336+1,729+Math.floor(i/6)*216,334,214)
  }
  const map=typeof document==='undefined'?null:paint(atlasW,atlasH,artwork)
  const face=new T.Mesh(mergeGeometries(layers),new T.MeshBasicMaterial({map}))
  face.name='信息工程学院 · 背板、珐琅院徽与金属铭牌'
  group.add(face)
  // A short pendant camera hangs from the beam above the left bank.
  const a=X(86)
  line(0xd9d2bf,[a,h+.06,.24],[a,h-.21,.24],.058)
  line(0xede7d3,[a,h-.17,.24],[a-.02,h-.26,.37],.074)
  line(0x222a2b,[a-.02,h-.26,.37],[a-.022,h-.27,.384],.053)
  line(0x8e9996,[a-.022,h-.27,.384],[a-.023,h-.275,.391],.031)
  k.finish()
}

export function buildInformationEntrance(parent,portal,base){
  const {x,z,top,half,depth,extent,wall}=portal
  const k=hallKit(parent,'工一 · 信息工程学院东门',x,z)
  k.group.rotation.y=Math.PI
  // Mirror the west portal as a whole. The plaques face the bridge and
  // the glass leaves open inwards, towards the level lab corridor.
  buildCollegeFacade(k,{x:0,z:0,north:-9.9,half,
    hall:{short:'工一',title:'信息工程学院',english:['School of','Information Engineering'],side:'东厅',south:extent},
    wall:{north:z-wall.south,z:z-wall.z,width:wall.width}},base,top)
  k.box(0xc1b398,-depth/2,top-.044,0,depth,.088,extent*2)
  k.box(0xe2d5b9,-.35,top-.105,0,.7,.096,extent*2)
  k.finish()
  const tiles=new T.Group()
  tiles.position.set(x,base+.006,z)
  tiles.rotation.y=Math.PI/2
  parent.add(tiles)
  lobbyTiles(tiles,0,0,extent*2,depth,.72)
  display(parent,portal,base)
}
