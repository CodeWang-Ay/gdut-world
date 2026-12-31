import * as T from 'three'
import {engineTone} from './engineSound.js'
import {blocks,specials,segments,ponds,junctions} from './campusPlan.js'
import {plazaAxis} from './southPlazaGrid.js'

const {PI,cos,sin,round}=Math
const ink='#1a1223',white='#fff8ff',silver='#e0d3e9',red='#fe3446'
function label(c,text,x,y,size,color=white,align='center',maxWidth=1024){
  c.fillStyle=color;c.font='500 '+size+'px Arial, "PingFang SC", sans-serif'
  c.textBaseline='middle';c.textAlign=align
  c.fillText(text,x,y,maxWidth)
}
function fade(c,x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
function rect(c,x,y,w,h,color,r=0){
  c.fillStyle=color
  if(!r){c.fillRect(x,y,w,h);return}
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function path(c,points,color,width){
  c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  else{c.fillStyle=color;c.fill()}
}
function arc(c,x,y,r,start,end,color,width){
  c.beginPath();c.arc(x,y,r,start,end)
  if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
  else{c.fillStyle=color;c.fill()}
}
const dot=(c,x,y,r,color,w)=>arc(c,x,y,r,0,PI*2,color,w)

// The crest of the tachometer remains visible through the top of the wheel.
const start=.82*PI,sweep=1.36*PI
function dial(c){
  rect(c,0,0,960,396,fade(c,0,0,950,330,'#16151d','#211d30','#3b3049','#11121b'))
  rect(c,0,0,960,396,fade(c,0,0,0,265,'#07040c1c','#08061109','#07051090'))
  for(const side of [-1,1]){
    const x=480+side*381
    path(c,[[x+61*side,184],[x-21*side,184],[x-53*side,204]],
      fade(c,x+61*side,184,x-53*side,204,'#aa9ab522','#f9d4bdb0','#dbb48900'),4)
  }
  const glow=c.createRadialGradient(480,167,19,480,167,154)
  for(const [t,col] of [[0,'#30283b'],[.57,'#100e16'],[.69,'#322838'],[.92,'#090912'],[1,'#09091200']])
    glow.addColorStop(t,col)
  dot(c,480,167,154,glow)
  arc(c,480,167,95,start,start+sweep,'#72677a',2)
  arc(c,480,167,84,start,start+sweep*.8,fade(c,480,69,480,221,'#fff7ec','#c9a5c9','#674e75'),3)
  arc(c,480,167,84,start+sweep*.8,start+sweep,red,3)
  for(let i=0;i<=40;i++){
    const a=start+i*sweep/40,color=i>=33?red:white
    arc(c,480,167,i%5?91:89,a-.006,a+.006,color,i%5?3:8)
    if(i%5===0)label(c,i/5,480+116*cos(a),167+116*sin(a),22,color)
  }
  label(c,'1/min × 1000',480,138,13,silver)
  rect(c,0,274,960,122,'#05050a')
  rect(c,0,273,960,1,fade(c,0,0,960,0,'#decde009','#dfd5ee','#decde009'))
  label(c,'+21.5 °C',917,26,16,silver,'right')
  label(c,'BALANCED',306,293,13)
  label(c,'ON',660,293,15,'#8eeab1')
  label(c,'0              1/2             1',846,293,13,silver)
  dot(c,663,325,18,red,5);dot(c,663,325,16,white);label(c,'30',663,325,18,ink)
  for(let i=0;i<12;i++)rect(c,782+11*i,312,8,6,i<9?'#e4d9f7':'#4d4256')
  label(c,'420 km',143,347,17,silver,'left')
  label(c,'quattro',480,312,18,silver)
  for(const s of [-1,1])path(c,[[480+s*78,345],[480+s*132,393]],'#ada1bf',3)
}
function drive(c,kmh,gear,brake,rpm,time){
  const a=start+sweep*rpm/8000
  arc(c,480,167,128,start,a,fade(c,343,234,486,37,'#7c627f','#e7dae3','#fbf7fd'),15)
  arc(c,480,167,116,a-.014,a+.014,white,44)
  label(c,kmh,480,208,64)
  label(c,'km/h',480,252,17,silver)
  label(c,gear,553,248,36,gear==='R'?red:white)
  label(c,time,48,30,17,silver,'left')
  if(brake||gear==='P'){
    dot(c,743,330,15,red,3)
    label(c,gear==='P'?'P':'!',743,330,19,red)
    for(const angle of [-.72,PI-.72])arc(c,743,330,21,angle,angle+1.44,red,2)
  }
}

function sidebar(c,x){
  const color='#f6ebff'
  for(let i=-1;i<=1;i++)rect(c,x-4+14*i,23,8,8,i===1?'#9774aa':color,2)
  path(c,[[x-13,83],[x-13,68],[x,58],[x+13,68],[x+13,83],[x-13,83]],color,2)
  rect(c,x-16,94,32,2,silver)
  path(c,[[x,114],[x+11,141],[x,136],[x-11,141],[x,114]],color,2)
  for(const [i,h] of [12,27,17,21,10].entries())rect(c,x-13+6*i,180-h/2,3,h,color)
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)rect(c,x+i*9-3,230+j*9,6,6,color,1)
  dot(c,x,284,13,color,2)
  path(c,[[x-7,285],[x-2,290],[x+8,279]],color,2)
  label(c,'♬',x,339,26)
}
function lengthLimit(title){
  const letters=Array.from(title)
  return letters.length>12?letters.slice(0,11).join('')+'…':title
}
function radio(c,x,y,w,h,music,portrait=false){
  c.save();c.translate(x,y)
  rect(c,0,0,w,h,fade(c,0,0,w*.65,h,'#524460','#9c84a3','#d8bddb'),10)
  for(let i=0;i<4;i++)rect(c,21+i*6,34-i*4,4,6+i*4,ink)
  label(c,music?'媒体':'FM',w-22,29,15,ink,'right')
  const ox=portrait?w/2:73,oy=portrait?112:105,r=portrait?62:48
  rect(c,ox-r,oy-r,r*2,r*2,fade(c,ox-r,oy-r,ox+r,oy+r,'#18101d','#0a090f'),10)
  if(music)label(c,'♫',ox,oy,46)
  else{
    dot(c,ox,oy-6,5,white)
    path(c,[[ox-7,oy+19],[ox,oy-6],[ox+7,oy+19]],silver,3)
    for(const a of [-.74,PI-.74])for(const r of [14,22,30])
      arc(c,ox,oy-6,r,a,a+1.48,silver,2)
  }
  const title=music?lengthLimit(music):'88.3 MHz'
  label(c,title,portrait?w/2:142,portrait?214:oy,music?19:22,ink,portrait?'center':'left',portrait?w-16:w-152)
  label(c,music?'正在播放':'Live',w-21,h-80,15,ink,'right')
  rect(c,2,h-58,w-4,56,'#ead2eecc',9)
  for(const [i,s] of ['|◀',music?'Ⅱ':'▶','▶|','☆'].entries())label(c,s,w*(i+.5)/4,h-29,18,ink)
  c.restore()
}
function clock(c,now,time){
  rect(c,417,8,307,180,fade(c,417,8,661,188,'#20192b','#090910','#18141d'),10)
  for(let i=0;i<60;i++){
    const a=i*PI/30
    arc(c,570,91,74,a-.006,a+.006,i%5?'#64586d':'#beacbe',i%5?2:6)
  }
  const minute=now.getMinutes()
  for(const [value,r,w] of [[now.getHours()+minute/60,43,4],[minute/5,67,2]]){
    const a=value*PI/6
    path(c,[[570,91],[570+r*sin(a),91-r*cos(a)]],silver,w)
  }
  dot(c,570,91,4,white)
  rect(c,524,138,92,39,'#0a0910',6)
  label(c,time,570,158,29)
}
function home(c,now,time,music){
  rect(c,0,0,1050,459,fade(c,0,0,1050,400,'#09080e','#433450','#271c36','#09080e'))
  rect(c,0,0,90,393,'#09080fd4')
  sidebar(c,45)
  rect(c,99,8,307,117,fade(c,99,8,406,125,'#806b8e','#b89cc2'),10)
  dot(c,129,40,10,ink,2);dot(c,129,38,4,ink)
  label(c,'欢迎使用奥迪',158,33,19,ink,'left')
  label(c,'请登录您的账号',158,55,14,ink,'left')
  rect(c,111,72,282,1,'#21112a66')
  label(c,'▦',129,99,21,ink)
  label(c,'开启智能推荐',158,99,17,ink,'left')
  radio(c,99,136,307,247,music)
  clock(c,now,time)
  rect(c,417,198,307,185,fade(c,417,200,717,382,'#896f95','#d2b6d9'),10)
  rect(c,419,325,303,56,'#dfc8e6',8)
  for(const [i,s] of ['⌕','⌂','◇'].entries())label(c,s,468+i*102,352,25,ink)
  rect(c,733,8,307,375,fade(c,768,8,890,383,'#211832','#634d73','#ae93ba','#e9c9e8'),10)
  const date=(now.getMonth()+1)+' 月 '+now.getDate()+' 日    星期'+'日一二三四五六'[now.getDay()]
  label(c,date,757,47,16,white,'left')
  label(c,'-- °C',757,90,33,white,'left')
  label(c,'广州',757,123,17,white,'left')
  dot(c,994,67,13,'#ffd181',3)
  for(let i=0;i<8;i++)arc(c,994,67,22,i*PI/4-.052,i*PI/4+.052,'#ffd181',7)
  rect(c,754,151,263,1,'#d6c6dd73')
  for(const [x,title] of [[802,'空气质量'],[968,'今日天气']]){
    label(c,title,x,185,15)
    label(c,'--',x,216,25)
  }
  rect(c,0,391,1050,68,'#050407')
  for(const x of [154,935]){
    label(c,'−',x-66,425,26,'#60a0ff');label(c,'+',x+66,425,26,red)
    label(c,'16.0 °C',x,425,23)
  }
  for(const [i,t] of ['AUTO','A/C','风量','前窗','后窗'].entries())label(c,t,317+i*109,424,17)
  rect(c,294,442,46,3,white)
}

// Keep the map north up and rotate only the vehicle heading as on the campus radar.
const landmarks=[[1115,727,'图书馆'],[1106,194,'东八'],[1105,127,'一饭'],[858,288,'二饭'],
  [...junctions.nanting,'南亭门'],[1210,997,'综合楼'],[plazaAxis,1110,'南门'],[910,540,'文化活动中心'],
  [698,666,'篮球场'],[1115,540,'工大创谷']]
function map(c,p){
  c.save()
  c.beginPath();c.roundRect(417,198,307,127,9);c.clip()
  c.translate(570,261);c.scale(.79,.79);c.translate(-p.x,-p.z)
  for(const list of [blocks,specials])for(const [x,z,w,h] of list)
    if(Math.abs(x-p.x)<260&&Math.abs(z-p.z)<170)rect(c,x-w/2,z-h/2,w,h,'#5b476d55')
  for(const lake of ponds)path(c,lake,'#868ac5')
  c.beginPath();c.lineCap='round'
  for(const {x,z,u,v} of segments){c.moveTo(x,z);c.lineTo(u,v)}
  c.strokeStyle='#e9d4ee';c.lineWidth=5;c.stroke()
  for(const [x,z,name] of landmarks)label(c,name,x,z,18,ink)
  c.translate(p.x,p.z);c.rotate(-p.yaw)
  const arrow=[[0,-20],[14,14],[0,9],[-14,14],[0,-20]]
  path(c,arrow,'#4b235f');path(c,arrow,white,3)
  c.restore()
}
function entertainment(c,music){
  rect(c,0,0,760,352,'#08070d')
  c.save();c.translate(24,0);c.scale(.8,.98);sidebar(c,0);c.restore()
  radio(c,49,4,231,344,music,true)
  rect(c,290,4,466,344,fade(c,290,18,747,318,'#765f8a','#b89ebe','#8c7096'),10)
  label(c,'我的媒体',523,41,20,ink)
  label(c,music?lengthLimit(music):'暂无内容，请连接您的设备',523,174,19,ink,'center',392)
  for(let i=0;i<5;i++)dot(c,736,151+i*14,3,i?ink:white)
}

function canvas(w,h){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  return el.getContext('2d')
}
function panel(mesh,w,h){
  const c=canvas(w,h),map=new T.CanvasTexture(c.canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  mesh.material=new T.MeshBasicMaterial({map,toneMapped:false,fog:false})
  let last
  return (key,draw)=>{
    if(last===key)return
    last=key;draw(c);map.needsUpdate=true
  }
}
export function a5Displays(cluster,center,passenger){
  if(typeof document==='undefined')return ()=>{}
  const gauge=panel(cluster,960,396),mmi=panel(center,1050,459),media=panel(passenger,760,352)
  const face=canvas(960,396),cards=canvas(1050,459)
  dial(face)
  let ratio=0,lastMinute,lastSong,time
  function update({speed=0,reversing,thrust=0,braking=false,music=''},p={x:1100,z:720,yaw:0}){
    const gear=reversing?'R':speed<.01?'P':'D',kmh=round(speed*3.6)
    const tone=engineTone({car:'a5',speed,gear,thrust,braking},thrust>0?1:0,ratio)
    ratio=tone.ratio
    const rpm=round(tone.rpm/100)*100,minute=Math.floor(Date.now()/60000)
    if(minute!==lastMinute||music!==lastSong){
      const now=new Date()
      time=now.toTimeString().slice(0,5)
      home(cards,now,time,music)
      lastMinute=minute;lastSong=music
    }
    gauge([kmh,gear,rpm,braking,time].join('|'),c=>{
      c.drawImage(face.canvas,0,0)
      drive(c,kmh,gear,braking,rpm,time)
    })
    mmi([minute,round(p.x/3),round(p.z/3),round(p.yaw*24),music].join('|'),c=>{
      c.drawImage(cards.canvas,0,0)
      map(c,p)
    })
    media(music,c=>entertainment(c,music))
  }
  update({})
  return update
}
