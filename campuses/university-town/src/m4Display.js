import * as T from 'three'
import {engineTone} from './engineSound.js'

const white='#f8fdff',ice='#95d9ff',red='#ff3647'
function label(c,text,x,y,size,color=white,align='center',weight=600,maxWidth=1050){
  c.textAlign=align;c.textBaseline='middle'
  c.font=weight+' '+size+'px Arial, "PingFang SC", sans-serif'
  c.fillStyle=color;c.fillText(text,x,y,maxWidth)
}
function path(c,points,color,width){
  c.beginPath()
  for(const p of points)c.lineTo(...p)
  if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
  else{c.fillStyle=color;c.fill()}
}
function gradient(c,x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((ink,i)=>g.addColorStop(i/(colors.length-1),ink))
  return g
}
function rect(c,x,y,w,h,color,r=0){
  c.fillStyle=color
  if(!r){c.fillRect(x,y,w,h);return}
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function dot(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
}

// Both scales bend at the same height. Use the same points for the markings
// and for the advancing illuminated segments, including at the corner.
function tick(side,t,d=0){
  return [530+side*(342-60*Math.abs(2*t-1)+d),328-218*t]
}
function scale(c,side,count,color){
  const end=side<0?395:665
  path(c,[[end,110],tick(side,1),tick(side,.5),tick(side,0),[530,328]],color,3)
  path(c,[tick(side,1,-27),tick(side,.5,-27),tick(side,0,-27)],color+'a0',2)
  for(let i=0;i<=count*4;i++){
    const t=i/(count*4)
    path(c,[tick(side,t,5),tick(side,t,i%4?9:15)],i%4?color+'85':white,1.5)
    if(i%4===0){
      const [x,y]=tick(side,t,24)
      label(c,i/4*(side===1?1:30),x,y,16,color,side<0?'right':'left')
    }
  }
  for(const [i,text] of (side<0?['0','½','1']:['50','100','150']).entries()){
    label(c,text,...tick(side,.08+i*.12,-49),11,'#e6e8f2')
  }
  path(c,[tick(side,.06,-35),tick(side,.34,-35)],'#d6e8ef',2)
}
function needle(c,side,value,color){
  const t=Math.min(1,value),points=[tick(side,0,-7)]
  if(t>.5)points.push(tick(side,.5,-7))
  points.push(tick(side,t,-7))
  path(c,points,color,8)
  path(c,[tick(side,t,-18),tick(side,t,10)],white,3)
}
function instruments(c){
  rect(c,0,0,1060,400,'#010204')
  // Faceted M bands behind the four chassis settings.
  c.save()
  path(c,[[245,215],[302,128],[756,128],[815,215],[753,313],[305,313]],
    gradient(c,560,128,560,313,'#091945','#03071a','#070f30'))
  c.clip()
  for(let x=225;x<920;x+=138){
    path(c,[[x,315],[x+106,128],[x+180,128],[x+76,315]],'#01030f85')
    path(c,[[x,128],[x+106,315]],'#1f3260',1.3)
  }
  for(const [i,color] of ['#268cff','#1331ac','#c71930'].entries()){
    const x=523+i*34
    path(c,[[x,128],[x+34,128],[x-62,300],[x-96,300]],
      gradient(c,x,128,x-60,300,color+'ce',color+'00'))
  }
  rect(c,212,192,620,42,'#00000eac')
  c.restore()
  scale(c,-1,11,ice);scale(c,1,8,red)
  label(c,'km/h',265,97,13,ice)
  label(c,'1/min × 1000',773,97,13,'#efa8a5')
  for(const [i,title] of ['EFFICIENT','COMFORT','COMFORT','COMFORT'].entries()){
    const y=183+27*i
    label(c,['◉','◈','◎','▣'][i],455,y,16)
    label(c,title,478,y,12,white,'left',700)
    rect(c,476,y+10,135-i*14,2,gradient(c,476,0,610,0,red,white,'#d8deff25'))
  }
  label(c,'km/h',333,242,15)
  label(c,'AUTO',177,320,11)
  label(c,'37 km',310,351,15,'#ffd87d')
  label(c,'4WD',530,351,13)
  label(c,'+21.5 °C',881,351,16)
  rect(c,275,332,510,5,gradient(c,275,0,785,0,'#2788fc','#152242','#e21022'))
  for(const y of [206,236]){
    path(c,[[134,y-8],[146,y-6],[146,y+6],[134,y+8],[134,y-8]],'#acfa8a',2)
    for(let i=-1;i<=1;i++)path(c,[[118,y+5*i+2],[130,y+5*i]],'#acfa8a',2)
  }
}
function drive(c,speed,gear,braking,revs,time){
  needle(c,-1,speed/330,'#2788ff')
  needle(c,1,revs/8000,red)
  c.save()
  c.translate(530,214);c.scale(1.26,1)
  label(c,speed,-156,0,41,white,'center',800)
  label(c,gear,156,0,41,gear==='R'?'#ff826e':white,'center',800)
  c.restore()
  label(c,time,180,351,16)
  if(braking||gear==='P'){
    dot(c,640,350,11,red);dot(c,640,350,9,'#090d15')
    label(c,gear==='P'?'P':'!',640,351,14,red)
  }
}

function album(c){
  rect(c,148,75,151,146,gradient(c,148,75,299,221,'#0157b0','#149ad2','#012554'),4)
  path(c,[[150,208],[252,75],[295,75],[184,220],[150,220]],'#f6ffff22')
  for(const [x,y] of [[205,176],[248,166]]){
    c.beginPath();c.ellipse(x,y,14,9,-.4,0,Math.PI*2);c.fillStyle=white;c.fill()
    rect(c,x+10,y-61,4,60,white)
  }
  path(c,[[215,115],[262,105],[262,116],[215,126]],white)
  rect(c,148,219,151,2,'#9bceff')
}
function pressure(c){
  // Small overhead coupe with a glazed roof and shaded flanks.
  c.save();c.translate(754,153)
  rect(c,-33,-69,66,146,'#020a1d9c',18)
  rect(c,-30,-72,60,139,gradient(c,-30,0,30,0,'#278dc7','#86eaff','#46b6f0'),14)
  rect(c,-24,-29,48,82,'#061745',6)
  rect(c,-18,-9,36,41,gradient(c,0,-9,0,32,'#4da1db','#74c7ea'),5)
  rect(c,-4,-63,8,12,'#2485b8',3)
  for(const side of [-1,1]){
    path(c,[[side*18,-9],[side*23,-26],[side*22,43],[side*18,32]],'#225697')
    path(c,[[side*29,-19],[side*38,-14],[side*29,-13]],ice)
    rect(c,side*18-6,60,12,2,'#d1eeff')
    for(const y of [-60,49]){
      const x=side*86
      label(c,side===1&&y<0?'3.0':'2.9',x,y,21)
      label(c,'bar',x+side*31,y,12,ice)
      rect(c,x-22,y+12,44,2,'#a7e2ff')
      label(c,'20 °C',x,y+24,14,'#c7ffa6')
    }
  }
  c.restore()
}
function climate(c){
  for(const [x,temp] of [[207,'21.5°'],[893,'22.0°']]){
    label(c,temp,x,344,19)
    label(c,'−',x-61,344,21);label(c,'+',x+61,344,21)
    rect(c,x-78,359,156,3,gradient(c,x-78,0,x+78,0,'#249afd','#e7f4ff','#ff3924'))
  }
  for(const [i,icon] of ['♫','◉','✳','','▦','⌕'].entries())label(c,icon,378+46*i,344,21)
  path(c,[[504,343],[516,333],[528,343],[525,343],[525,352],[518,352],[518,345],[514,345],[514,352],[507,352],[507,343]],white)
  rect(c,354,359,278,2,gradient(c,354,0,632,0,'#193049',white,'#193049'))
}
function dashboard(c,music,time){
  rect(c,0,0,1084,400,'#010204')
  // Slanted iDrive cards share a common baseline above the climate row.
  c.save()
  c.beginPath();c.rect(58,27,1007,297);c.clip()
  const card=(x,w,fill)=>path(c,[[x,27],[x+w,27],[x+w-130,325],[x-130,325]],fill)
  card(162,187,gradient(c,200,48,200,270,'#041130','#0055a5','#000820'))
  card(458,198,gradient(c,391,54,554,320,'#68b7ff','#477ddd','#0c5089'))
  card(663,12,gradient(c,530,281,640,40,white,'#85f0ff'))
  card(682,272,gradient(c,671,65,803,303,'#031234','#0756a1','#051442'))
  card(685,105,gradient(c,607,96,723,228,'#00051b','#0b285a30'))
  card(905,36,gradient(c,904,45,897,199,'#ab1d4e','#16163300'))
  card(1007,195,gradient(c,922,94,1058,281,'#04071b','#045595'))
  rect(c,58,23,1010,36,'#010305b2')
  album(c)
  const title=Array.from(music||'媒体 / 收音机')
  label(c,title.length>11?title.slice(0,10).join('')+'…':title.join(''),221,258,21,white,'center',600,224)
  label(c,music?'正在播放':'个人设定',221,283,15,ice)
  for(const [i,text] of ['驾驶体验','车辆状态','系统设置'].entries())
    label(c,text,466-i*17,91+37*i,16,'#0c2552')
  path(c,[[364,195],[547,195],[528,237],[345,237]],'#061634cc')
  label(c,'♪    我的座驾',443,216,17)
  for(const [x,y,r] of [[333,317,23],[367,289,9],[391,311,17],[431,286,6],[414,263,5]])
    dot(c,x,y,r,'#b6e7ff9c')
  rect(c,509,213,590,113,gradient(c,0,213,0,326,'#02000c00','#010415b8'))
  pressure(c)
  for(const [x,name] of [[648,'轮胎'],[948,'发动机']]){
    label(c,name,x,263,22)
    label(c,'设置',x,290,14,ice)
  }
  for(const [i,text] of ['3.0','70°'].entries()){
    label(c,text,1029,148+44*i,15)
    rect(c,1004,160+44*i,49,2,i?'#ffc368':white)
  }
  c.restore()
  for(let i=0;i<4;i++)rect(c,873+i*6,46-i*4,4,4+i*4,white)
  label(c,'♫   ◀   ✧',944,41,16)
  label(c,time,1049,42,19,white,'right')
  climate(c)
}

function canvas(width){
  const face=document.createElement('canvas')
  face.width=width;face.height=400
  return face.getContext('2d')
}
function panel(mesh,width){
  const c=canvas(width),map=new T.CanvasTexture(c.canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  mesh.material=new T.MeshBasicMaterial({map,toneMapped:false,fog:false})
  let last
  return (key,paint)=>{
    if(key===last)return
    last=key;paint(c);map.needsUpdate=true
  }
}
export function m4Displays(cluster,screen){
  if(typeof document==='undefined')return ()=>{}
  const gauge=panel(cluster,1060),touch=panel(screen,1084)
  const dial=canvas(1060)
  instruments(dial)
  let ratio=0,minute,time
  function update({speed=0,reversing,thrust=0,braking=false,music}){
    const gear=reversing?'R':speed<.01?'P':'D',kmh=Math.round(speed*3.6)
    // Use the same shift points and downshift hysteresis as the car audio.
    const tone=engineTone({car:'m4',gear,speed,thrust,braking},thrust>0?1:0,ratio)
    ratio=tone.ratio
    const revs=Math.round(tone.rpm/100)*100
    const now=Math.floor(Date.now()/60000)
    if(now!==minute){minute=now;time=new Date().toTimeString().slice(0,5)}
    gauge([gear,kmh,revs,braking,time].join('|'),c=>{
      c.drawImage(dial.canvas,0,0)
      drive(c,kmh,gear,braking,revs,time)
    })
    touch(time+music,c=>dashboard(c,music,time))
  }
  update({})
  return update
}
