import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {grain,randomSource,sharedPaint} from './materials.js'

const title='土木与交通工程学院',motto='土敦木华　交行志远'
const width=6.66,height=3.6,unit=width/888
// The lettering stands in front of the wall on its own tapered red plinth.
// Dimensions here are shared by the meshes and the second-floor walking mask.
const stand={x:.23,width:3.58,front:1.04,back:.39}
export function atCivilDisplay(wall,x,z,r,dir=1){
  const scale=wall.width/width
  const u=dir*(z-wall.z)/scale,d=dir*(wall.x-x)/scale
  r/=scale
  return d>=-.3-r&&(d<=.08+r&&Math.abs(u)<=width/2+r||
    d<=stand.front+r&&d>=stand.back-r&&Math.abs(u-stand.x)<=stand.width/2+r)
}

function inscription(c,text,x,y,spacing,style,ink){
  c.textAlign='center'
  c.textBaseline='middle'
  c.font=style
  c.fillStyle=ink
  for(const [i,ch] of [...text].entries())c.fillText(ch,x+i*spacing,y)
}
function emblem(c){
  c.save()
  c.translate(91,137)
  function disk(r,fill){
    c.fillStyle=fill
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
  }
  const green='#073f30',ivory='#f5f5e8'
  disk(46,green);disk(44,ivory);disk(33,green);disk(31.5,ivory);disk(30,green)
  function arc(text,step,dir,size){
    for(const [i,ch] of [...text].entries()){
      c.save()
      c.rotate((i-(text.length-1)/2)*step*dir)
      inscription(c,ch,0,-38*dir,0,'bold '+size+'px serif',green)
      c.restore()
    }
  }
  arc(title,.332,1,6.6)
  arc('School of Civil and Transportation Engineering',.069,-1,4.2)
  c.fillStyle=ivory
  for(const [x,y,w,h] of [[-18,9,36,1.5],[-14,5,28,1.6],[-11,-18,2,24],[-6,-10,2,16],[4,-10,2,16],[9,-18,2,24]])
    c.fillRect(x,y,w,h)
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    for(const y of [-18,-13]){
      c.beginPath();c.moveTo(11,y);c.lineTo(11,y+3);c.lineTo(2,y+6);c.lineTo(2,y+3);c.fill()
    }
    c.restore()
  }
  inscription(c,'广东工业大学',-11,18,4.4,'4.4px serif',ivory)
  c.restore()
}

// White architectural cutout along the bottom of the green panel.
function skyline(c){
  const outline=new Path2D('M4 327L32 309L50 327V417L70 414V325L81 323V306Q87 298 94 305V317H99V302Q106 296 113 302V325L123 336V420L143 431L278 384Q289 328 320 381L454 448L586 433Q670 371 719 363C777 352 808 381 892 390V483H4Z')
  c.save()
  c.shadowColor='#18160fa6';c.shadowBlur=10;c.shadowOffsetY=5
  c.fillStyle='#e6e4ed';c.fill(outline);c.restore()
  c.save();c.clip(outline)
  c.strokeStyle='#847e8d';c.lineWidth=.7
  const draw=d=>c.stroke(new Path2D(d))
  draw('M10 442V333L31 319L42 332V439M31 319V440M69 443V329H84V309H91V328L107 323L117 332V445M99 325V306H108V431M83 329V434M91 328V434M98 326V440')
  for(let i=0;i<8;i++)draw('M'+(10+i*4)+' 333v107')
  for(let i=0;i<11;i++){
    const y=334+i*10
    draw('M10 '+(y+11)+'l21 -14l11 11M83 '+y+'l15 -5l10 5')
  }
  draw('M4 447H120L208 450H426M4 453H213M4 471H120M4 476H420M141 441L293 385L449 451M141 445L293 389L449 455M263 476Q286 240 334 476M272 476Q289 283 328 476')
  for(let i=0;i<13;i++){
    const x=144+i*11
    draw('M'+x+' 451V'+(443-4*i)+'M'+x+' 456v12h8v-12z')
  }
  for(const x of [72,104,131,154,386,460,691]){
    c.save();c.translate(x,479)
    const tree=new Path2D('M-3 0L-3 -9Q-23 -13 -13 -23Q-9 -41 5 -30Q16 -31 13 -21Q22 -10 2 -8L4 0Z')
    c.fill(tree);c.stroke(tree);c.restore()
  }
  for(let j=0;j<4;j++)draw('M532 '+(477+j*3)+'Q660 '+(344+j*7)+' 751 '+(368+j*3)+'L892 '+(395+j*3))
  draw('M612 475L650 426L745 382L881 413V438L758 423L612 475M747 382L758 423M663 461L753 432L892 448M753 432V477')
  for(let j=0;j<3;j++)draw('M753 '+(440+j*14)+'L892 '+(453+j*9))
  c.restore()
}

const atlasW=888,atlasH=784
function artwork(c,w,h){
  c.scale(w/atlasW,h/atlasH)
  c.translate(-4,-23)
  const green=c.createLinearGradient(0,23,0,483)
  for(const [y,color] of [[0,'#424807'],[.28,'#545c07'],[.49,'#788509'],[.85,'#67730a'],[1,'#535903']])
    green.addColorStop(y,color)
  c.fillStyle=green;c.fillRect(4,23,888,460)
  for(const x of [135,400,660]){
    const light=c.createRadialGradient(x,234,6,x,234,186)
    light.addColorStop(0,'#e0ea5328');light.addColorStop(1,'#dbeb4800')
    c.fillStyle=light;c.fillRect(4,23,888,460)
  }
  grain(c,w,Math.round(460*h/atlasH),randomSource(208),27)
  skyline(c)
  const sans='bold 64px "PingFang SC","Microsoft YaHei",sans-serif'
  const brush='bold 37px "STKaiti",KaiTi,"Kaiti SC",serif'
  function heading(){
    emblem(c)
    inscription(c,title,198,139,80,sans,'#303136')
    inscription(c,motto,291,209,42,brush,'#414043')
  }
  // Bake the contact shade onto the felt. The raised faces use a second
  // region of this same atlas, as do both inscriptions on the sculpture.
  c.save()
  c.translate(0,-300)
  c.shadowColor='#171502d0';c.shadowBlur=15;c.shadowOffsetY=300*h/atlasH+9;c.shadowOffsetX=-4
  heading();c.restore()
  c.save();c.translate(0,415);heading();c.restore()
  inscription(c,title,40,704,38,'bold 36px sans-serif','#a20a0e')
  const gloss=c.createLinearGradient(4,768,616,732)
  for(const [x,color] of [[0,'#980005'],[.65,'#b10514'],[.88,'#d62836'],[1,'#b20d1b']])gloss.addColorStop(x,color)
  c.fillStyle=gloss;c.fillRect(4,734,612,69)
  inscription(c,motto,166,769,36,'italic 900 27px sans-serif','#ffd154')
  c.fillStyle='#ffca55'
  for(const x of [72,486])c.fillRect(x,768,63,1.2)
}

function footShade(c){
  // A tight contact shadow under the base, then a soft red bounce on the tile.
  c.fillStyle='#3714078a'
  c.shadowColor='#301d17a8';c.shadowBlur=10
  c.fillRect(27,18,330,60)
  c.fillStyle='#a008113a';c.filter='blur(10px)'
  c.fillRect(28,76,328,20)
}

// Serif faces in sign coordinates, measured from the top of the plinth.
// Four values give a quadratic corner, six a cubic curve.
function outline(points){
  const s=new T.Shape()
  s.moveTo(...points[0])
  for(const p of points.slice(1)){
    if(p.length===2)s.lineTo(...p)
    else if(p.length===4)s.quadraticCurveTo(...p)
    else s.bezierCurveTo(...p)
  }
  s.closePath()
  return s
}
function sculpture(part){
  const scale=stand.width/612
  const I=outline([[227,4],[227,11],[235,11],[245,11,245,23],[245,106],[245,117,235,117],[227,117],[227,124],[287,124],[287,117],[279,117],[269,117,269,106],[269,23],[269,11,279,11],[287,11],[287,4]])
  const heart=outline([[343,16],[326,34,296,55,296,76],[296,105,329,113,343,91],[361,115,391,101,391,77],[391,55,361,33,343,16]])
  const S=outline([[417,6],[417,34],[423,34],[428,10,447,9,456,10],[477,11,477,28,461,33],[442,39],[404,48,414,85,447,85],[462,85,467,76,472,84],[478,84],[478,58],[472,58],[464,84,431,82,431,68],[431,60,441,59,458,54],[501,45,488,3,453,4],[435,4,429,14,423,6]])
  const C=outline([[575,32],[571,9,554,4,537,4],[509,4,496,22,496,44],[496,73,516,85,538,85],[552,85,559,75,565,84],[571,84],[571,56],[564,56],[561,71,552,79,540,78],[509,78,509,11,540,11],[556,11,563,19,568,32]])
  const Tbar=outline([[588,84],[662,84],[663,58],[657,58],[654,77,645,77,635,77],[635,21],[635,11,642,11],[648,11],[648,5],[602,5],[602,11],[609,11],[615,11,615,21],[615,77],[605,77,596,77,593,58],[587,58]])
  const E=outline([[677,5],[677,11],[682,11],[690,11,690,20],[690,69],[690,78,682,78],[677,78],[677,84],[756,84],[756,60],[750,60],[747,77,736,77,720,77],[710,77],[710,49],[718,49],[728,49,729,62],[735,62],[735,29],[729,29],[728,42,718,42],[710,42],[710,19],[710,11,718,11],[725,11],[743,11,752,16,755,32],[761,32],[759,5]])
  const line=[I,S,C,Tbar,E]
  function cast(shapes,depth,bevel,z,color){
    const g=new T.ExtrudeGeometry(shapes,{depth,bevelSize:bevel,bevelThickness:1,bevelSegments:1,curveSegments:10})
    g.translate(-494,0,0).scale(scale,scale,scale).translate(stand.x,.36,z)
    part(g,color)
  }
  cast(line,22,5,.67,0xfff9eb)
  cast(line,1,0,.808,0x96050e)
  cast(heart,23,1,.675,0xd20c0b)
}

export function buildCivilEntrance(parent,wall,y){
  const group=new T.Group()
  group.name='实二 · 土木与交通工程学院形象墙'
  group.position.set(wall.x,y,wall.z)
  group.rotation.y=-Math.PI/2
  group.scale.setScalar(wall.width/width)
  parent.add(group)

  const pieces=[]
  function part(geometry,tint){
    const g=geometry.index?geometry.toNonIndexed():geometry
    const n=g.attributes.normal,color=new T.Color(tint)
    const shades=new T.BufferAttribute(new Float32Array(n.count*3),3)
    for(let i=0;i<n.count;i++){
      const light=.74+.16*n.getY(i)+.26*n.getZ(i)-.11*n.getX(i)
      shades.setXYZ(i,color.r*light,color.g*light,color.b*light)
    }
    g.setAttribute('color',shades)
    pieces.push(g)
  }
  function box(x,y,z,w,h,d,tint){
    part(new T.BoxGeometry(w,h,d).translate(x,y,z),tint)
  }
  box(0,height/2,-.124,width,height,.24,0x515832)
  box(0,.074,.018,width,.148,.05,0x968978)
  box(0,height-.04,.68,width+.12,.08,1.89,0xd8d3c7)
  box(0,height-.025,.27,width,.05,.047,0x878477)
  for(const x of [-2.28,-.38,1.54]){
    const tilt=Math.atan(x*.21)
    part(new T.CylinderGeometry(.046,.046,.16,16).rotateZ(tilt).translate(x,height-.12,.27),0xfffbf0)
    part(new T.CylinderGeometry(.036,.036,.006,16).rotateZ(tilt).translate(x+.081*Math.sin(tilt),height-.12-.081*Math.cos(tilt),.27),0xffefbc)
  }
  part(new T.CylinderGeometry(.345,.345,.075,64).rotateX(Math.PI/2).translate(-357*unit,366*unit,.04),0x244032)

  const half=stand.width/2,depth=stand.front-stand.back
  const base=outline([[-half,0],[half,0],[half-.08,.36],[-half+.08,.36]])
  part(new T.ExtrudeGeometry(base,{depth,bevelEnabled:false}).translate(stand.x,0,stand.back),0xad0912)
  box(stand.x,.36,.733,3.19,.015,.23,0x6b1016)
  sculpture(part)
  const solid=new T.Mesh(mergeGeometries(pieces),new T.MeshBasicMaterial({vertexColors:true}))
  solid.name='土木与交通 · 院徽、射灯与 I ♥ SCTE 立体字'
  solid.castShadow=true
  group.add(solid)
  const acrylic=new T.Mesh(new T.BoxGeometry(3.17,.83,.024),new T.MeshBasicMaterial({
    color:0xe0e9e6,transparent:true,opacity:.17,depthWrite:false
  }))
  acrylic.position.set(stand.x,.78,.659)
  group.add(acrylic)

  const map=sharedPaint('civil-entrance',atlasW*3,atlasH*3,artwork)
  if(!map)return group
  const shade=new T.Mesh(new T.PlaneGeometry(4.16,1.39),new T.MeshBasicMaterial({
    map:sharedPaint('civil-plinth-shadow',384,128,footShade),transparent:true,depthWrite:false
  }))
  shade.rotation.x=-Math.PI/2
  shade.position.set(stand.x,.012,.89)
  group.add(shade)
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping
  const panels=[]
  function panel(a,b,w,h,x,y,z,scale=unit){
    const g=new T.PlaneGeometry(w*scale,h*scale)
    const uv=g.attributes.uv
    for(let i=0;i<4;i++)uv.setXY(i,(a-4+uv.getX(i)*w)/atlasW,1-(b-23+h-uv.getY(i)*h)/atlasH)
    panels.push(g.translate(x,y,z))
  }
  panel(4,23,888,460,0,250*unit,0)
  panel(41,502,100,100,-357*unit,366*unit,.08)
  panel(151,502,740,154,73*unit,339*unit,.043)
  const scale=stand.width/612
  panel(16,680,352,48,stand.x+94*scale,.36+108*scale,.694,scale)
  panel(5,737,610,61,stand.x,.18,stand.front+.004,scale)
  const top=panels.at(-1).attributes.position
  for(const i of [0,1])top.setX(i,stand.x+(i?1:-1)*(half-.08))
  const writing=new T.Mesh(mergeGeometries(panels),new T.MeshBasicMaterial({map,alphaTest:.45}))
  writing.name=title+' · '+motto
  group.add(writing)
  return group
}
