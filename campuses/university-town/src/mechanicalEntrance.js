import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {sharedPaint} from './materials.js'

const title='机电工程学院',english='School of Electromechanical Engineering'
const motto=['求真','求实','向新','向上']
// Coordinates in the photographed panel, with the door reveal and ceiling
// excluded. The same outlines define the castings and clip the inlaid pattern.
const circuit=[[23,238],[111,85],[180,85],[92,238],[145,329],[233,178],[267,237],[178,390],[111,390]]
const wheel=[[113,239],[202,86],[268,86],[355,236],[268,388],[202,389],[289,237],[236,147],[147,296]]
const tau=2*Math.PI
function gradient(c,y,h,colors){
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
  return g
}
function polygon(c,points){
  c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  c.closePath()
}
function disc(c,x,y,r,fill){
  c.beginPath();c.arc(x,y,r,0,tau)
  if(fill){c.fillStyle=fill;c.fill()}
  else c.stroke()
}
function casting(c,points,colors,details){
  c.save()
  polygon(c,points)
  c.clip()
  c.fillStyle=gradient(c,85,305,colors)
  c.fillRect(20,83,340,310)
  details(c)
  polygon(c,points)
  c.lineWidth=1.4;c.strokeStyle='#f1ece464';c.stroke()
  c.restore()
}
function gears(c){
  c.fillStyle=gradient(c,84,310,['#aba9a7','#ede9dd','#c5bfb8','#e6dfcd','#aaa398'])
  c.shadowColor='#151218b0';c.shadowBlur=6;c.shadowOffsetY=3
  for(const [x,y,r,n] of [[199,120,41,11],[296,127,61,12],[108,224,53,11],[200,199,40,11],
    [178,288,41,11],[293,226,39,10],[298,318,48,12],[232,374,39,10],[365,260,42,10]]){
    c.beginPath()
    for(let i=0;i<n;i++){
      for(const [f,k] of [[-.5,.81],[-.24,.81],[-.19,1],[.19,1],[.24,.81]]){
        const a=(i+f)*tau/n+.27
        c.lineTo(x+r*k*Math.cos(a),y+r*k*Math.sin(a))
      }
    }
    c.closePath()
    c.moveTo(x+r*.6,y);c.arc(x,y,r*.6,0,tau)
    c.fill('evenodd')
  }
}
function traces(c){
  c.lineCap='round';c.lineJoin='round'
  const tracks=[
    [1.4,68,151,82,149,114,94],[2.9,19,246,55,190,71,188,101,135],
    [3.4,24,276,86,170,138,84],[1.4,31,262,86,172,100,168,125,121],
    [1.7,34,278,104,158,101,148,113,127],
    [1.6,116,207,112,171,154,90],[2.3,136,155,134,145,157,106],
    [4,108,399,185,269,211,263,239,215],[1.5,123,400,215,241,242,235,268,193],
    [2.7,132,400,189,301,219,294,240,258],[1.5,141,400,215,271,239,265,268,220],
    [2,151,400,204,308,226,304,256,252],[1.5,162,400,217,305,228,301,248,270],
    [1.5,172,400,206,342],[1.4,171,382,196,339,189,327]
  ]
  for(let x=46;x<=122;x+=10){
    const y=237+(x-23)*1.78
    tracks.push([x%30===6?3:1.5,x,y,x+55,y-95])
  }
  for(const [weight,x,y,...points] of tracks){
    c.strokeStyle=weight>2?'#fffbeb':'#d7e0ef';c.lineWidth=weight
    c.beginPath();c.moveTo(x,y)
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.stroke()
  }
  for(const [x,y,r] of [[114,94,4.6],[154,90,4.7],[240,215,8],[103,199,2.5],[145,138,2.3],[185,342,2.2]]){
    disc(c,x,y,r,'#eee9dc')
    if(r>3)disc(c,x,y,r*.62,'#162138')
  }
}
function badge(c){
  c.save();c.translate(435,171)
  disc(c,0,0,35,gradient(c,-35,70,['#cac6bb','#fffef7','#ccc7c4','#f5efe5']))
  c.strokeStyle='#39373c';c.lineWidth=.65
  for(const r of [32,25.6])disc(c,0,0,r)
  function arcLabel(text,size,span,side){
    c.font='bold '+size+'px sans-serif';c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='#2c2e3b'
    for(let i=0;i<text.length;i++){
      c.save();c.rotate(side*span*(i/(text.length-1)-.5))
      c.fillText(text[i],0,-side*28.6);c.restore()
    }
  }
  arcLabel('广东工业大学机电工程学院',4.8,2.89,1)
  arcLabel(english.toUpperCase(),2.65,3,-1)
  c.scale(.104,.104);c.translate(-189,-238)
  for(const shape of [circuit,wheel]){
    polygon(c,shape);c.fillStyle='#172037';c.fill()
  }
  c.restore()
}
function letters(c){
  c.textBaseline='middle';c.textAlign='center'
  function row(text,size,x,y,w,weight,spaced=false){
    c.save()
    c.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei",Arial,sans-serif'
    c.fillStyle=gradient(c,y-size/2,size,['#182d58','#0c2150','#081938'])
    c.strokeStyle='#0d2045';c.lineWidth=size*.024
    if(spaced){
      const advance=(w-size)/(text.length-1)
      for(let i=0;i<text.length;i++){
        const u=x+size/2+advance*i
        c.strokeText(text[i],u,y);c.fillText(text[i],u,y)
      }
    }else{
      c.translate(x+w/2,y);c.scale(w/c.measureText(text).width,1)
      c.fillText(text,0,0)
    }
    c.restore()
  }
  row(title,44,486,158,314,900,true)
  row(english,16.4,488,198,310,700)
  for(const [i,word] of motto.entries()){
    row(word,21,488+86.5*i,231,52,800,true)
    if(i<3){c.fillStyle='#112346';c.fillRect(555+86.5*i,219.5,2.2,20)}
  }
}
function artwork(c,w,h){
  c.scale(w/812,h/344);c.translate(-7,-47)
  casting(c,wheel,['#545055','#696265','#4c484c'],gears)
  casting(c,circuit,['#071128','#071934','#26314b','#0c142c'],traces)
  badge(c)
  letters(c)
}

// The two interlocking reliefs have solid returns. Their silver inlays,
// the enamel seal and the raised lettering share a single texture.
export function buildMechanicalEntrance(parent,{width,height},lab=false){
  const group=new T.Group()
  group.name=(lab?'实一':'工二')+' · 机电工程学院形象墙'
  const sx=width/812,sy=height/344
  const X=x=>(x-413)*sx,Y=y=>(391-y)*sy
  const pieces=[]
  function part(g,color){
    const geometry=g.index?g.toNonIndexed():g
    const rgb=new T.Color(color),n=geometry.attributes.position.count
    const colors=new T.BufferAttribute(new Float32Array(n*3),3)
    for(let i=0;i<n;i++)colors.setXYZ(i,rgb.r,rgb.g,rgb.b)
    geometry.setAttribute('color',colors)
    pieces.push(geometry)
  }
  function box(x,y,z,w,h,d,color){
    part(new T.BoxGeometry(w,h,d).translate(x,y,z),color)
  }
  box(0,height/2,-.014,width,height,.04,0x474246)
  const bay=width/7
  for(let i=0;i<7;i++)box((i-3)*bay,height/2,.018,bay-.017,height-.08,.032,0x746e70)
  box(0,.039,.029,width,.078,.072,0x4a403a)
  if(!lab)for(const x of [-width*.424,0,width*.424]){
    box(x,height-.045,.135,2.44,.09,.29,0xbebcba)
    box(x,height-.096,.146,2.29,.022,.206,0xfff8e2)
  }
  for(const points of [wheel,circuit]){
    const outline=new T.Shape(points.map(([x,y])=>new T.Vector2(X(x),Y(y))))
    const g=new T.ExtrudeGeometry(outline,{depth:.13,bevelSize:.012,bevelThickness:.008,bevelSegments:1})
    part(g.translate(0,0,.027),points===wheel?0x403a3e:0x0a1026)
  }
  const radius=35*sy
  part(new T.CylinderGeometry(radius,radius,.119,80).rotateX(Math.PI/2).translate(X(435),Y(171),.102),0xb9b4a8)
  const base=new T.Mesh(mergeGeometries(pieces),new T.MeshLambertMaterial({vertexColors:true}))
  base.name='机电 · 金属分缝墙、齿轮与电路浮雕'
  base.receiveShadow=base.castShadow=true
  group.add(base)
  if(typeof document!=='undefined'){
    const map=sharedPaint('mechanical-mark',2842,1204,artwork)
    map.wrapS=map.wrapT=T.ClampToEdgeWrapping
    const layers=[]
    function panel(a,b,u,v,z,tint=0xffffff,dx=0,dy=0){
      const g=new T.PlaneGeometry((u-a)*sx,(v-b)*sy)
      const uv=g.attributes.uv,rgb=new T.Color(tint)
      const color=new T.BufferAttribute(new Float32Array(12),3)
      for(let i=0;i<uv.count;i++){
        uv.setXY(i,(a-7+uv.getX(i)*(u-a))/812,(391-v+uv.getY(i)*(v-b))/344)
        color.setXYZ(i,rgb.r,rgb.g,rgb.b)
      }
      g.setAttribute('color',color)
      layers.push(g.translate(X((a+u)/2+dx),Y((b+v)/2+dy),z))
    }
    // Shadow, edge, then the front of the letters.
    panel(14,74,476,391,.036,0x393438,-1.7,2.2)
    panel(14,74,476,391,.167)
    panel(479,124,811,251,.037,0x787379,-.75,1.32)
    panel(479,124,811,251,.063,0xa4a2a7,-.44,.66)
    panel(479,124,811,251,.091)
    const face=new T.Mesh(mergeGeometries(layers),new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.44}))
    face.name=title+' · '+english+' · '+motto.join(' | ')
    group.add(face)
  }
  parent.add(group)
  return group
}
