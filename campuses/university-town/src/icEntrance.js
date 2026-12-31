import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {sharedPaint,randomSource,grain} from './materials.js'

const title='集成电路创新研究院',english='Institute of Innovative IC Research'
function seal(c){
  c.save();c.translate(58,226)
  function disc(r,color){
    c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.fillStyle=color;c.fill()
  }
  disc(54,'#53a4c4');disc(52,'#eff9fc')
  function arc(text,dir,step,font){
    c.font=font;c.fillStyle='#256e98'
    for(const [i,ch] of [...text].entries()){
      c.save();c.rotate((i-(text.length-1)/2)*dir*step)
      c.fillText(ch,0,-45*dir);c.restore()
    }
  }
  arc('广工大集成电路创新研究院',1,.21,'bold 9px sans-serif')
  arc('Institute of Innovative IC Research',-1,.082,'bold 7.4px serif')
  c.lineJoin='round';c.lineCap='round'
  for(const color of ['#358fc1','#58b58e']){
    c.strokeStyle=color;c.lineWidth=5
    c.stroke(new Path2D('M11 -16L1 -26L-27 0L-17 10H0'))
    c.lineWidth=1.35
    c.stroke(new Path2D('M-1 -18L-19 0L-13 5H2L6 9M-14 0L-10 2H3L9 8'))
    c.beginPath();c.arc(0,10,3.6,0,2*Math.PI);c.fillStyle='#edf9ff';c.fill();c.stroke()
    c.rotate(Math.PI)
  }
  c.restore()
}
function inscription(c){
  c.font='900 65px "PingFang SC","Microsoft YaHei",sans-serif'
  const blue=c.createLinearGradient(157,0,865,0)
  blue.addColorStop(0,'#12a8eb');blue.addColorStop(.62,'#0080bd');blue.addColorStop(1,'#006397')
  c.fillStyle=blue
  for(const [i,ch] of [...title].entries())c.fillText(ch,195+i*79,216)
  c.font='bold 33px Georgia,"Times New Roman",serif'
  c.fillText(english,513,275,535)
}
function artwork(c,w,h){
  c.scale(w/884,h/640)
  const bg=c.createLinearGradient(360,0,255,467)
  for(const [p,color] of [[0,'#575338'],[.33,'#928a65'],[.78,'#d7cc93'],[1,'#e5dba4']])bg.addColorStop(p,color)
  c.fillStyle=bg;c.fillRect(0,0,884,460)
  const light=c.createLinearGradient(0,0,884,0)
  light.addColorStop(0,'#ffffd449');light.addColorStop(.5,'#ffffdd06');light.addColorStop(1,'#30271666')
  c.fillStyle=light;c.fillRect(0,0,884,460)
  grain(c,w,Math.floor(h*460/640),randomSource(384),17)
  c.fillStyle='#fffce38f';c.fillRect(432,0,1.5,460);c.fillRect(0,366,884,1.6)
  c.textAlign='center';c.textBaseline='middle'
  c.save();c.translate(0,-320)
  c.shadowOffsetY=320*h/640+4;c.shadowOffsetX=12;c.shadowBlur=14;c.shadowColor='#150f04cc'
  inscription(c);seal(c);c.restore()
  c.translate(0,310);inscription(c);seal(c)
}

// The metal backs and raised lettering share a single texture atlas.
export function buildIcEntrance(parent,wall,base){
  const group=new T.Group()
  group.name='理学馆 · '+title
  group.position.set(wall.x,base,wall.z)
  group.rotation.y=-Math.PI/2
  parent.add(group)
  const unit=3.6/480,width=884*unit
  group.scale.setScalar(wall.width/width)
  const pieces=[]
  function add(g,tint){
    const rgb=new T.Color(tint),color=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
    for(let i=0;i<color.count;i++)color.setXYZ(i,rgb.r,rgb.g,rgb.b)
    pieces.push(g.setAttribute('color',color))
  }
  add(new T.BoxGeometry(width,3.6,.2).translate(0,1.8,-.1),0x968f66)
  add(new T.BoxGeometry(width,.15,.04).translate(0,.075,.021),0x544f56)
  for(const y of [3.46,3.505])add(new T.CylinderGeometry(.014,.014,width,8).rotateZ(Math.PI/2).translate(0,y,.036),0xeae8d8)
  add(new T.CylinderGeometry(54*unit,54*unit,.073,64).rotateX(Math.PI/2).translate(-384*unit,254*unit,.037),0x4a8192)
  const backing=new T.Mesh(mergeGeometries(pieces),new T.MeshLambertMaterial({vertexColors:true}))
  backing.castShadow=true;group.add(backing)
  const map=sharedPaint('ic-research',2652,1920,artwork)
  if(!map)return
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping
  const faces=[]
  function layer(x,y,w,h,d,offset,tint){
    const g=new T.PlaneGeometry(w*unit,h*unit),uv=g.attributes.uv
    const color=new T.BufferAttribute(new Float32Array(12),3),rgb=new T.Color(tint)
    for(let i=0;i<4;i++){
      uv.setXY(i,(x+w*uv.getX(i))/884,1-(offset+y+h*(1-uv.getY(i)))/640)
      color.setXYZ(i,rgb.r,rgb.g,rgb.b)
    }
    faces.push(g.setAttribute('color',color).translate((x+w/2-442)*unit,(480-y-h/2)*unit,d))
  }
  layer(0,0,884,460,.003,0,0xffffff)
  layer(1,169,114,114,.076,310,0xffffff)
  for(let i=1;i<=7;i++)layer(140,163,740,145,i*.009,310,i===7?0xffffff:0x547086)
  group.add(new T.Mesh(mergeGeometries(faces),new T.MeshBasicMaterial({map,alphaTest:.5,vertexColors:true})))
}
