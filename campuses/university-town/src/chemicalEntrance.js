import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {grain,randomSource,sharedPaint} from './materials.js'

// Keep the round seal and the proportions of the plaques on the wider
// entrance bay. The extra space goes into the margins and stone joints.
const title='轻工化工学院',artWidth=1040,artHeight=420
const titleScale=1.15
const seal={x:artWidth/2+(183-368)*titleScale,y:56+(61-56)*titleScale,r:28*titleScale}
const gold=new Set([0,4,5,9,12,17,26,30,36,37,38,42])
const topics=[
  '研究中心','精细化工','轻工化工学院','ISALR','联合研究中心','化学工程与技术','应用化学','化工与制药','合格实验室','工业分析','化学工程',
  '化学工程与技术','轻工技术与工程','中国包装联合会','高分子材料','药物研究','精细化学品','化学与化工','化学工程与技术','现代精细化工','轻工材料','工业催化',
  '材料化学','化学工程','分析检测','应用化学','化工新材料','基础化学','教学与研究','化学工程与工艺','化学工艺','生物化学工程','高分子材料',
  '轻工化工学院','精细化工','化学工程','应用化学','轻工技术','功能材料','化工与制药','微反应平台','联合实验室','化学工程与技术','化学化工'
]
const plates=topics.map((text,i)=>({text,x:artWidth/2-35.5+(i%11-5)*81,y:110+Math.floor(i/11)*52}))
function artwork(c,w,h){
  c.scale(w/artWidth,h/artHeight)
  const rand=randomSource(377)
  const stone=c.createLinearGradient(0,0,0,420)
  for(const [t,color] of [[0,'#603e34'],[.27,'#906250'],[1,'#b38365']])stone.addColorStop(t,color)
  c.fillStyle=stone;c.fillRect(0,0,artWidth,artHeight)
  grain(c,w,h,rand,16)
  for(const x of [74.5,317.5,560.5,803.5,965.5]){
    c.fillStyle='#3e231c48';c.fillRect(x,0,.85,artHeight)
    c.fillStyle='#ffe4cd4f';c.fillRect(x+.85,0,.65,artHeight)
  }
  c.fillStyle='#ddc1aa87';c.fillRect(0,318,artWidth,1)
  c.fillStyle='#52382d78';c.fillRect(0,319,artWidth,.8)
  c.textAlign='center';c.textBaseline='middle'
  c.save();c.translate(artWidth/2,56);c.scale(titleScale,titleScale);c.translate(-368,-56)
  c.save()
  c.shadowColor='#24170cd0';c.shadowBlur=7;c.shadowOffsetY=5
  c.fillStyle='#091744';c.font='900 36px sans-serif'
  for(const [i,ch] of [...title].entries())c.fillText(ch,255+61*i,51)
  c.font='bold 16px Arial'
  c.fillText('School of Chemical Engineering and Light Industry',409,81,344)
  c.restore()
  function disc(r,color){
    c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
  }
  c.save();c.translate(183,61)
  c.save();c.shadowColor='#24170cba';c.shadowBlur=9;c.shadowOffsetY=7
  disc(28,'#362b22');c.restore()
  disc(28,'#d9ddda');disc(26,'#29483b');disc(25,'#dadbd4');disc(18,'#144531');disc(16,'#c2d4c7')
  for(let i=0;i<6;i++){
    c.rotate(Math.PI/3);c.fillStyle='#11472c';c.fillRect(-6,-12,12,2)
    c.save();c.translate(6,-11);disc(2.6,'#123e26');c.restore()
  }
  c.fillStyle='#0b3824';c.font='bold 6px sans-serif';c.fillText('轻化',0,0)
  for(const [i,ch] of [...'广东工业大学轻工化工学院'].entries()){
    c.save();c.rotate((i-5.5)*.29);c.font='4.5px serif';c.fillText(ch,0,-21);c.restore()
  }
  c.font='bold 4px serif';c.fillText('GDUT',0,21);c.restore()
  c.restore()

  // Keep the reflective inscriptions illustrative where glare hides the text.
  for(const [i,{text,x,y}] of plates.entries()){
    c.save();c.translate(x,y)
    c.save();c.shadowColor='#23140e9a';c.shadowBlur=6;c.shadowOffsetY=4
    c.fillStyle='#583829';c.fillRect(-1,-1,73,49);c.restore()
    const metal=c.createLinearGradient(0,0,64,rand()*52-12)
    const colors=gold.has(i)?['#76572c','#c7a164','#fff1b6']:['#777278','#ccc9c6','#fafaff']
    const glint=.16+rand()*.64
    for(const [t,k] of [[0,0],[glint-.12,1],[glint,2],[glint+.16,1],[1,0]])metal.addColorStop(t,colors[k])
    c.fillStyle=metal;c.fillRect(0,0,71,47)
    c.strokeStyle='#ffffff96';c.lineWidth=.55;c.strokeRect(1,1,69,45)
    c.strokeStyle='#482f2b95';c.strokeRect(2,2,67,43)
    if(i%4===2){
      c.save();c.translate(35,10);disc(4,'#3a3837');disc(3.4,'#dfd6ca');disc(2,'#635347');c.restore()
    }else{
      c.font='bold 4.5px serif';c.fillStyle='#41322b'
      for(const [j,ch] of [...'广东工业大学'].entries()){
        const a=(j-2.5)*.22
        c.save();c.translate(35+30*Math.sin(a),39-30*Math.cos(a));c.rotate(a);c.fillText(ch,0,0);c.restore()
      }
    }
    c.fillStyle=[10,19,23,31,43].includes(i)?'#781b29':'#322625'
    c.font='bold '+(5.6+rand()*1.7)+'px serif';c.fillText(text,35.5,23,61)
    c.font='3.6px serif';c.fillText(i%4===2?'广东工业大学':title,35.5,36)
    c.restore()
  }
}

export function buildChemicalEntrance(parent,{width,height}){
  const group=new T.Group()
  group.name='工四 · 轻工化工学院荣誉墙'
  parent.add(group)
  const plinth=.14,sx=width/artWidth,sy=(height-plinth)/artHeight
  const X=x=>(x-artWidth/2)*sx,Y=y=>height-y*sy
  const parts=[],faces=[]
  function part(g,tint){
    const color=new T.Color(tint)
    const rgb=new T.BufferAttribute(new Float32Array(3*g.attributes.position.count),3)
    for(let i=0;i<rgb.count;i++)rgb.setXYZ(i,color.r,color.g,color.b)
    g.setAttribute('color',rgb);parts.push(g)
  }
  function box(x,y,z,w,h,d,tint){
    part(new T.BoxGeometry(w,h,d).translate(x,y,z),tint)
  }
  function panel(x,y,w,h,z,g=new T.PlaneGeometry(w*sx,h*sy)){
    const uv=g.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,(x+w*uv.getX(i))/artWidth,1-(y+h*(1-uv.getY(i)))/artHeight)
    faces.push(g.translate(X(x+w/2),Y(y+h/2),z))
  }
  box(0,(height+plinth)/2,.018,width,height-plinth,.036,0x805542)
  panel(0,0,artWidth,artHeight,.038)
  box(0,plinth/2,.04,width,plinth,.08,0x323033)
  const {x,y,r}=seal,radius=r*sx
  part(new T.CylinderGeometry(radius,radius,.076,64).rotateX(Math.PI/2).translate(X(x),Y(y),.075),0xc2c8bc)
  panel(x-r,y-r,2*r,2*r,.115,new T.CircleGeometry(radius,64))
  for(const {x,y} of plates){
    box(X(x+35.5),Y(y+23.5),.06,73*sx,49*sy,.048,0x543428)
    panel(x,y,71,47,.086)
  }
  box(0,height-.028,.045,width,.056,.094,0x95816a)
  const body=new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true}))
  body.name='轻工化工学院 · 石材墙与四排铭牌'
  group.add(body)
  const map=sharedPaint('chemical-entrance',artWidth*3,artHeight*3,artwork)
  if(map){
    map.wrapS=map.wrapT=T.ClampToEdgeWrapping
    const front=new T.Mesh(mergeGeometries(faces),new T.MeshBasicMaterial({map}))
    front.name='轻工化工学院 · 44 块金银铭牌'
    group.add(front)
  }
  return group
}
