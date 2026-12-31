import * as T from 'three'
import {formulaLiveries} from '../../../packages/vehicles/finishes.js'
import {onEmblemLoad} from './gdutEmblem.js'
import {drawSilverPod,drawSilverVane} from './fsaeSidepod.js'
import {drawSilverTail} from './fsaeTail.js'
import {drawJerseyEdition} from './fsaeJersey.js'
import {drawChampion} from './fsaeChampion.js'
import {drawInspection} from './fsaeInspection.js'
import {drawSpeedster,drawTeamMark,drawYato} from './fsaeDecals.js'

// Atlas rectangles are in design pixels. Each side has its own lettering so
// the team name reads correctly on both sides of the car.
export const panels={
  hull:[[8,8,2032,378],[8,404,2032,378]],
  fin:[[8,802,604,570],[630,802,604,570]],
  front:[[1252,802,386,192],[1652,802,386,192]],
  vane:[[1252,1012,386,360],[1652,1012,386,360]],
  pod:[[8,1390,1004,298],[1032,1390,1004,298]],
  wing:[8,1708,1056,322],hood:[1082,1708,956,322]
}
const ink='#101016',white='#fafbff',silver='#bdc0c7'
const alloy='#99a1a4',cyan='#45c6e7',red='#b00e29'
// Use the calligraphy from the school's own seal on both wing endplates.
// The visible title is the red ink along the lower arc of the roundel.
function schoolName(image){
  const canvas=document.createElement('canvas')
  canvas.width=631;canvas.height=148
  const c=canvas.getContext('2d')
  c.drawImage(image,225,807,631,148,0,0,631,148)
  const pixels=c.getImageData(0,0,631,148)
  for(let i=0;i<pixels.data.length;i+=4){
    pixels.data[i+3]=255-pixels.data[i+1]
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=255
  }
  c.putImageData(pixels,0,0)
  const title=document.createElement('canvas')
  title.width=canvas.width;title.height=canvas.height
  const brush=title.getContext('2d')
  brush.drawImage(canvas,0,0)
  brush.globalCompositeOperation='source-in'
  brush.fillStyle=red;brush.fillRect(0,0,title.width,title.height)
  return {white:canvas,red:title}
}
function artwork(c,{number,design},seal,signature,wingVisible){
  function area(rect,render){
    const [x,y,w,h]=rect
    c.save();c.translate(x,y);c.beginPath();c.rect(-4,-4,w+8,h+8);c.clip()
    render(w,h);c.restore()
  }
  if(design==='redGold')return drawChampion(c,panels,area,seal,signature?.white)
  if(number==='989')return drawJerseyEdition(c,panels,area,design,wingVisible)
  const blue=number==='E59',paint=blue?alloy:'#17181c'
  const stripe=blue?cyan:white
  const tile=document.createElement('canvas')
  tile.width=tile.height=20
  const weave=tile.getContext('2d')
  weave.fillStyle='#0b0b0e';weave.fillRect(0,0,20,20)
  weave.fillStyle='#262629'
  weave.fillRect(0,0,10,10);weave.fillRect(10,10,10,10)
  if(blue){
    // Alternate the thread direction on each square of the carbon cloth.
    weave.fillStyle='#0004'
    for(let i=0;i<10;i+=2){
      weave.fillRect(i,0,1,10);weave.fillRect(i+10,10,1,10)
      weave.fillRect(10,i,10,1);weave.fillRect(0,i+10,10,1)
    }
  }
  const carbon=c.createPattern(tile,'repeat')
  c.fillStyle=carbon;c.fillRect(0,0,2048,2048)
  let reverse=false
  function fill(color,d){c.fillStyle=color;c.fill(new Path2D(d))}
  function bar(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function label(text,x,y,w,h,color=white,style='bold',font='Arial, sans-serif',angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.font=style+' '+h+'px '+font
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color
    c.scale((reverse?-1:1)*w/c.measureText(text).width,1)
    c.fillText(text,0,0);c.restore()
  }
  const slant=(text,x,y,w,h,col)=>label(text,x,y,w,h,col,'italic 900')
  const kai='STKaiti, KaiTi, "Kaiti SC", serif'
  function school(x,y,w,h,color=white){
    if(!signature)return label('广东工业大学',x,y,w,h,color,'bold',kai)
    c.save();c.translate(x,y);c.scale(reverse?-1:1,1)
    c.drawImage(color===red?signature.red:signature.white,-w/2,-h/2,w,h);c.restore()
  }
  function silverFlank(){
    // The top and shoulders are one silver surface. The pinstripe follows
    // the shoulder down to the bare carbon and tapers past the cockpit.
    fill(alloy,'M-5 -5 H2040 V38 Q1500 22 1220 31 T655 68 L518 96 Q307 96 -5 94Z')
    fill('#134061','M-5 87 Q210 92 423 91 C741 81 924 294 1140 272 L1157 321 C932 330 718 112 410 124 Q198 120 -5 116Z')
    fill(cyan,'M-5 87 Q210 92 423 91 C741 81 924 294 1140 272 L1157 294 C918 316 718 102 412 109 Q196 110 -5 112Z')
    school(339,41,162,55,red)
    label('GUANGDONG UNIVERSITY OF TECHNOLOGY',339,77,158,13,red)
    drawYato(c,329,162,reverse)
    drawSpeedster(c,165,169,reverse)
    label('Cusco',166,230,112,36,white,'italic 900','Arial',.25)
    label('MathWorks',185,276,151,31,white,'normal','Georgia, serif',.26)
    label('Chrono',327,218,113,30,white,'italic 900','Arial',.23)
    label('◉  道普安',877,91,136,30)
    label('S T O P A R T',886,113,98,12)
    slant('TB',1048,101,96,58)
    slant('FUZECH',1422,87,176,38)
    label('未来能源',1390,176,123,27)
    label('FUTURE ENERGY',1390,198,124,13)
  }
  function flank(){
    if(blue)return silverFlank()
    bar(paint,-5,-5,2042,390)
    fill('#28282d','M0 95 L830 65 1220 132 850 158 368 342 0 250Z')
    fill('#0d0e13','M438 378 L839 83 973 60 718 281 1650 222 2040 118 2040 385Z')
    fill(silver,'M-5 128 Q189 111 535 128 Q704 137 915 102 Q764 149 547 148 Q258 135 -5 159Z')
    fill('#62646b','M312 294 L844 66 885 69 602 178Z')
    fill(silver,'M525 169 L859 65 819 97Z M0 168 Q184 142 330 152 L0 187Z')
    fill(stripe,'M-5 -5H1660 L1608 79 Q1284 80 973 74 Q824 67 719 89 Q381 139 -5 117Z')
    for(let i=0;i<5;i++)bar(ink,1488+26*i,-3,8+i*2,84)
    label('TU  GUANGDONG',406,60,590,70,ink,'900','Arial, sans-serif',-.033)
    slant('CMST',241,211,175,43)
    label('T U N I N G',244,240,104,14)
    label('◆ MathWorks',557,222,143,28,white,'normal','Georgia, serif')
    label('极限教育',557,258,110,22)
    slant('Chrono',557,293,96,26)
    label('◉  道普安',896,112,122,30)
    label('S T O P A R T',896,133,85,11)
    slant('TB',1027,112,82,54)
    label('IC VALLEY',1198,126,166,30,white,'italic bold')
    fill(white,'M1103 125 Q1108 95 1137 103 Q1190 58 1252 99 Q1281 100 1286 119 Q1274 105 1248 104 Q1193 70 1141 110 Q1118 102 1103 125Z')
    slant('KYOWA',1381,109,120,28);slant('TOSUN 同星',1531,107,159,24)
    fill('#36373d','M1610 58 Q1733 78 1694 147 L1441 231 1944 179 2004 76 1990 263 1331 279 1434 174 1660 137Z')
    slant('◉ Ebusbar',1462,163,169,31)
    label('ELECTRIC',1474,186,80,13)
  }
  function tail(){
    if(blue)return drawSilverTail(c,reverse)
    // Number box and the two halves of the NIO mark on the carbon endplate.
    bar('#101117',1,1,301,199)
    c.lineWidth=2;c.strokeStyle='#8c8c91';c.strokeRect(6,6,293,190)
    fill(white,'M19 91 A53 53 0 0 1 125 91 H96 A24 24 0 0 0 48 91Z M20 125 L49 98 H96 L124 125 104 146 72 116 40 146Z')
    label(number,215,110,135,207,white,'bold')
    school(453,49,260,74)
    label('GUANGDONG UNIVERSITY OF TECHNOLOGY',453,100,270,15)
    slant('ONE 酷赛特',455,148,216,31)
    c.save();c.translate(298,265);c.rotate(-.26)
    label('TF Antenna    iGUS    YATO',0,-4,422,30)
    label('OVERDRIVE    ◇  GiDi     TEAMWORK',0,42,488,28)
    slant('Cusco',-165,89,166,40)
    c.restore()
    fill(white,'M-10 503 Q278 415 614 251 L614 385 Q481 507 29 542Z')
    fill(silver,'M55 542 Q424 502 567 360 Q487 525 55 542Z')
    fill(ink,'M76 520 Q393 472 520 367 Q416 495 76 528Z')
    label('XBT RACING',317,526,187,25,white,'italic bold','Arial',-.18)
  }
  function front(){
    if(blue){
      fill('#103751','M-5 -5 H224 L-5 128Z')
      fill(alloy,'M-5 116 L233 -5 H271 L42 126 H-5Z')
      fill('#0c1c2b','M-5 154 L300 140 292 175 -5 198Z')
      label('SAE   中国汽车工程学会',109,26,202,25)
      label('China Society of Automotive Engineers',115,49,178,11,white,'italic bold')
      slant('AMK',53,174,92,33)
      slant('Drive your comfort',161,167,115,13)
      return
    }
    fill(silver,'M0 126 C185 127 266 129 312 -5 H338 Q294 156 0 148Z')
    fill(white,'M0 119 Q283 134 315 -5 H326 Q281 142 0 134Z')
    fill(white,'M385 -4 C375 55 343 111 258 112 Q347 101 351 -4Z')
    label('SAE   中国汽车工程学会',112,27,200,23)
    label('CHINA SOCIETY OF AUTOMOTIVE ENGINEERS',113,46,190,9)
    slant('AMK',79,168,107,32)
  }
  function vane(){
    if(blue)return drawSilverVane(c,reverse)
    fill(stripe,'M50 218 L365 35 L392 77 58 252Z')
    slant('AMK',215,235,145,45);label('Drive technology',215,265,138,17)
    slant('◈  ZTL RACING',258,311,196,27)
  }
  function pod(){
    if(blue)return drawSilverPod(c,reverse)
    fill('#202124','M-5 67 Q387 250 1010 3 L1010 -4H-5Z')
    fill('#0c0c0e','M0 96 L258 130 1008 11 1009 85 456 163 52 223Z')
    fill(silver,'M417 -4 Q580 77 815 36 L995 -6 Q788 84 612 51Z')
    fill(white,'M698 43 Q892 26 1004 5 L1004 23 683 60Z')
    slant('EFL',218,108,213,78)
    slant('E  TECH',235,150,151,27)
    slant('NTN',523,89,132,46)
    slant('Ebusbar',744,106,175,30)
    label('ARROW    Super鹿跑     智慧能源    金城集团',409,183,640,28)
    bar('#08080a',0,204,1004,96)
    slant('CAMMUS',460,226,349,46)
  }
  for(let i=0;i<2;i++){
    reverse=!!i
    area(panels.hull[i],flank);area(panels.fin[i],tail)
    area(panels.front[i],front);area(panels.vane[i],vane);area(panels.pod[i],pod)
  }
  reverse=false
  area(panels.wing,()=>{
    fill(stripe,'M-4 338 V279 L1011 284 1066 212 V260 L1020 333Z')
    school(458,92,756,160)
    label('G U A N G D O N G     U N I V E R S I T Y     O F     T E C H N O L O G Y',458,202,756,35)
    label(number,957,121,131,182)
  })
  // Local Y runs from the cockpit to the nose tip. The UV strip narrows
  // with the car, so widen the front edge of the plate and the circular seals.
  function silverNose(){
    c.translate(956,161);c.rotate(Math.PI/2)
    if(seal){
      c.save();c.translate(0,108);c.scale(.95,.78)
      c.beginPath();c.arc(0,0,64,0,Math.PI*2);c.clip()
      c.drawImage(seal,-65,-65,130,130);c.restore()
    }
    // Compensate for the length of the nose in the shared UV strip.
    c.save();c.translate(0,90);c.scale(1,.78)
    const navy='#164985',teal='#167e9e'
    fill('#f7f8f6','M-117 162 H117 L150 406 H-150Z')
    for(const x of [-77,6]){
      slant('2025',x,182,35,12,teal)
      label('蔚来杯',x+31,178,21,6,teal)
      label('中国大学生方程式大赛',x+41,185,42,5,ink)
    }
    fill(ink,'M78 180 A7 7 0 0 1 92 180 H88 A3 3 0 0 0 82 180Z M78 183 L82 180 H88 L92 183 90 186 85 183 80 186Z')
    label('NIO',102,181,16,9,ink)
    bar(navy,-122,196,244,1.5)
    label('广东工业大学',0,216,117,16,ink)
    label(number,0,309,235,165,'#08090a','900')
    c.strokeStyle=navy;c.lineWidth=1.4;c.strokeRect(-102,374,29,21)
    bar(navy,-102,382,29,13)
    label('CHINA',-87,379,23,6,navy)
    label('SAE',-87,389,24,11)
    label('中国汽车工程学会',17,380,165,14,ink)
    label('China Society of Automotive Engineers',17,392,165,7,ink,'normal')

    c.restore()
    c.save();c.translate(0,514);c.scale(1.61,.75)
    drawInspection(c,0,0,180)
    c.restore()
    c.save();c.translate(0,183);c.scale(1,.71)
    const flag=c.createLinearGradient(-111,609,-64,670)
    flag.addColorStop(0,'#b5051b');flag.addColorStop(.46,'#f68514');flag.addColorStop(1,'#c00d1e')
    bar('#e7e8e9',-121,615,73,54)
    bar(flag,-119,617,69,50)
    slant('CMST',0,636,223,54,ink)
    label('T U N I N G',31,663,111,14,ink)
    // Angular AION lettering.
    fill(ink,'M-118 747 L-85 710 H-70 L-37 747 H-58 L-78 724 L-98 747Z M-86 741 L-78 732 L-69 741 L-78 749Z M-30 710 H-15 V747 H-30Z M60 747 V710 H77 L105 734 V710 H119 V747 H101 L74 724 V747Z')
    c.lineWidth=10;c.strokeStyle=ink;c.beginPath();c.ellipse(22,728,24,14,0,0,Math.PI*2);c.stroke()
    c.restore()
    drawTeamMark(c,0,788,172,30)
  }
  area(panels.hood,()=>{
    bar(paint,-5,-5,966,332)
    if(blue)return silverNose()
    c.save();c.translate(475,161);c.rotate(Math.PI/2)
    label(number,0,-257,191,202,white,'bold')
    label('GDUT   FSAE',0,-135,194,28)
    if(seal){
      c.save();c.scale(1,.7);c.beginPath();c.arc(0,0,78,0,Math.PI*2);c.clip()
      c.drawImage(seal,-79,-79,158,158);c.restore()
    }
    label('AMK',0,163,177,43,white,'italic bold')
    fill('#ffd04d','M0 230 L-46 317 H46Z')
    fill(ink,'M6 248 L-14 282 H0 L-6 303 15 273 H1Z')
    c.restore()
  })
}

const finishesByColor=new Map(formulaLiveries.map(v=>[parseInt(v.color,16),v]))
const surface={
  '07':{metalness:.12,roughness:.34,envMapIntensity:.65},
  E59:{metalness:.27,roughness:.43,envMapIntensity:.65},
  '989':{metalness:.07,roughness:.6,envMapIntensity:.24}
}

// Repaint a single atlas in place, including when the emblem finishes loading.
export function livery(material,studio,ready,fitWing){
  let c,map,seal,signature,color,wingVisible=true
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=studio?2048:1024
    c=canvas.getContext('2d')
    c.scale(canvas.width/2048,canvas.height/2048)
    map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
    material.map=map
    onEmblemLoad(img=>{seal=img;signature=schoolName(img);draw();ready?.()})
  }
  function draw(){
    const finish=finishesByColor.get(color)
    const {number,name}=finish
    material.name=number+' · '+(number==='07'?'碳黑银白':name)
    Object.assign(material,surface[number])
    if(!c){material.color.setHex(color);return}
    artwork(c,finish,seal,signature,wingVisible)
    map.needsUpdate=true
  }
  function repaint(hex){
    const next=finishesByColor.has(hex)?hex:0x17181c
    const {number}=finishesByColor.get(next)
    if(color!==next){
      color=next
      fitWing(number==='E59'?'E59':'07')
      draw()
    }
    return number==='989'
  }
  function setWingVisible(visible){
    if(wingVisible===visible)return
    wingVisible=visible
    const {number,design}=finishesByColor.get(color)
    if(number==='989'&&design!=='redGold')draw()
  }
  repaint(0x17181c)
  return {repaint,setWingVisible}
}
