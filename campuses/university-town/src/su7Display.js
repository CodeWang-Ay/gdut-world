import {carSpeedLimits} from '../../../packages/vehicles/speed.js'
import {plazaAxis} from './southPlazaGrid.js'
import * as T from 'three'
import {blocks,junctions,ponds,segments,specials} from './campusPlan.js'

// Decode the same little studio render for the showroom and the road car.
const car=typeof Image==='undefined'?null:new Image()
if(car)car.src=new URL('./su7-desktop.webp',import.meta.url).href

function panel(group,name,w,h,width,height){
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false,fog:false}))
  face.name=name;group.add(face)
  let last
  return (key,paint)=>{
    if(key===last)return
    last=key
    c.save();paint(c);c.restore()
    map.needsUpdate=true
  }
}
function label(c,s,x,y,size,color='#fff',align='center',weight=500){
  c.textBaseline='middle';c.textAlign=align
  c.font=weight+' '+size+'px system-ui, sans-serif'
  c.fillStyle=color;c.fillText(s,x,y)
}
function stripe(c,x,y,w,h,color,r=0){
  c.fillStyle=color
  if(!r){c.fillRect(x,y,w,h);return}
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function path(c,points,color,width=0){
  c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
  else{c.fillStyle=color;c.fill()}
}
function fade(c,y,h,stops){
  const g=c.createLinearGradient(0,y,0,y+h)
  for(const [at,color] of stops)g.addColorStop(at,color)
  return g
}
function glow(c,x,y,w,h,color){
  c.save();c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  stripe(c,-1,-1,2,2,g);c.restore()
}
function clusterFace(c,gear,speed,brake,limit){
  stripe(c,0,0,816,192,'#040509')
  const parked=gear==='P',accent=brake&&!parked?'#ff5b52':'#7aefe2'
  glow(c,408,199,292,97,'#11665e99')
  for(let i=-10;i<=10;i++)path(c,[[408+i*15,125],[408+i*38,193]],'#65dfe51a',1.5)
  for(const x of [28,555])stripe(c,x,91,233,1.5,'#677587')
  label(c,parked?gear:speed,408,90,parked?103:99,'#f8fcff')
  label(c,'19°C',27,44,27,'#e7eef8','left')
  label(c,parked?'0 km/h':gear==='R'?'倒车':'行驶',27,132,29,'#e7eef8','left')
  label(c,'386 km',788,44,28,accent,'right')
  const mode=limit===carSpeedLimits[2]?'高速':limit===carSpeedLimits[1]?'加速':'标准'
  label(c,brake&&!parked?'制动':gear==='R'?'倒车':mode+' '+limit,788,132,26,accent,'right')
  if(!parked){
    label(c,gear,272,86,39,accent)
    label(c,'km/h',410,158,24,'#b7d5dd')
  }
}

function desktop(c,now,time){
  stripe(c,0,0,1024,640,fade(c,0,640,[[0,'#091747'],[.23,'#3c5a92'],[.52,'#cebbbd'],
    [.53,'#252941'],[.72,'#181d34'],[1,'#090a12']]))
  glow(c,810,336,479,174,'#ffd8b499')
  glow(c,266,247,375,178,'#98bfff38')
  path(c,[[0,312],[80,321],[190,322],[376,337],[674,344],[890,325],[1024,309],[1024,388],[0,388]],
    fade(c,310,76,[[0,'#272c40'],[1,'#1c2238']]))
  stripe(c,0,367,1024,210,fade(c,367,210,[[0,'#1c2238'],[1,'#111322']]))
  glow(c,474,455,521,120,'#698cd08c')
  glow(c,527,445,415,63,'#060822f5')
  glow(c,512,441,326,28,'#000007fe')
  if(car?.naturalWidth){
    c.save();c.translate(0,451);c.scale(1,-.31);c.globalAlpha=.11
    c.drawImage(car,222,0,580,237);c.restore()
    c.drawImage(car,222,210,580,237)
  }
  const day=['SUN','MON','TUE','WED','THU','FRI','SAT'][now.getDay()]
  for(const [i,s] of [time,day,(now.getMonth()+1)+'/'+now.getDate()].entries())
    label(c,s,34,110+48*i,50,'#f1f5ff','left',300)
  // Small unlocked-car marker above the panoramic glass.
  stripe(c,500,176,16,12,'#eef3ffcc',3)
  c.strokeStyle='#eef3ffcc';c.lineWidth=2;c.beginPath();c.arc(502,176,6,Math.PI,2*Math.PI);c.stroke()
}

function navigation(c,p){
  stripe(c,0,0,1024,640,'#132038')
  c.save();c.translate(512,324);c.scale(1.55,1.55);c.translate(-p.x,-p.z)
  for(const list of [blocks,specials])for(const [x,z,w,h] of list)
    if(Math.abs(x-p.x)<340+w/2&&Math.abs(z-p.z)<220+h/2)stripe(c,x-w/2,z-h/2,w,h,'#263c54')
  for(const lake of ponds)path(c,lake,'#0e558c')
  c.lineJoin='round';c.lineCap='round'
  for(const [ink,width] of [['#101829',9],['#69809e',5]]){
    c.beginPath()
    for(const {x,z,u,v} of segments){c.moveTo(x,z);c.lineTo(u,v)}
    c.strokeStyle=ink;c.lineWidth=width;c.stroke()
  }
  for(const [x,z,name] of [[1115,727,'图书馆'],[1106,194,'东八'],[1105,127,'一饭'],[858,288,'二饭'],
    [...junctions.nanting,'南亭门'],[1210,997,'综合楼'],[plazaAxis,1110,'南门'],[910,540,'文化活动中心'],
    [698,666,'篮球场'],[1115,540,'工大创谷']])label(c,name,x,z,17,'#e3edff')
  c.restore()
  c.save();c.translate(512,324);c.rotate(-p.yaw)
  glow(c,0,2,79,79,'#2589ffae')
  const pin=[[0,-35],[27,24],[0,12],[-27,24],[0,-35]]
  path(c,pin,'#237df6');path(c,pin,'#fff',4);c.restore()
  stripe(c,0,0,1024,100,fade(c,0,100,[[0,'#0b1436'],[1,'#0b143600']]))
  stripe(c,25,67,223,53,'#0a1024e6',22)
  label(c,'广工 · 大学城校区',136,94,23)
  label(c,'北 ↑',953,94,24)
}

function status(c,time,gear){
  stripe(c,23,13,29,29,'#09172b',15)
  path(c,[[28,31],[36,22],[42,29],[47,24]],'#6ae6ce',2)
  stripe(c,64,13,106,29,'#ffffff19',14)
  for(const [i,g] of [...'PRND'].entries())label(c,g,84+i*22,28,17,g===gear?'#fff':'#b4c1df')
  label(c,'386 km',219,24,16,'#f2f7ff')
  stripe(c,189,37,58,3,'#52618a');stripe(c,189,37,46,3,'#67ecc6')
  stripe(c,656,14,45,27,'#3456b4',13)
  c.strokeStyle='#fff';c.lineWidth=2
  c.beginPath();c.arc(679,27,7,0,Math.PI*2);c.stroke()
  path(c,[[672,26],[679,28],[686,26]],'#fff',2);stripe(c,678,27,2,7,'#fff')
  stripe(c,724,18,7,13,'#e8f1fd',3)
  c.beginPath();c.arc(727.5,26,7,0,Math.PI);c.stroke();stripe(c,726,33,3,4,'#fff')
  for(const r of [5,10,15]){c.beginPath();c.arc(771,37,r,-2.38,-.76);c.stroke()}
  for(let i=0;i<4;i++)stripe(c,803+5*i,31-4*i,3,5+4*i,'#fff')
  label(c,'19°',874,28,20);label(c,time,947,28,22)
  stripe(c,997,24,6,6,'#6deaac',3)
}
function dock(c,music){
  stripe(c,0,511,1024,129,fade(c,511,129,[[0,'#05061000'],[.67,'#070811de'],[1,'#080910']]))
  for(const [x,t] of [[83,'21.5°'],[943,'19.0°']]){
    label(c,t,x,594,24)
    for(const s of [-1,1])path(c,[[x+s*47,588],[x+s*53,594],[x+s*47,600]],'#cbd5ed',2)
  }
  for(const [i,color] of ['#747795','#41c396','#316fee','#24a0e9','#303750'].entries())
    stripe(c,198+i*54,579,31,31,color,8)
  c.strokeStyle='#fff';c.lineWidth=3
  c.beginPath();c.arc(214,594,8,0,Math.PI*2);c.stroke()
  for(let i=0;i<8;i++)stripe(c,212+10*Math.sin(i*Math.PI/4),592+10*Math.cos(i*Math.PI/4),4,4,'#fff')
  path(c,[[259,602],[268,583],[276,602],[268,598]],'#fff')
  stripe(c,313,586,17,14,'#fff',4);path(c,[[316,597],[316,604],[322,598]],'#fff')
  path(c,[[369,586],[366,592],[377,603],[383,599]],'#fff',4)
  for(const [i,ink] of ['#75dceb','#f29387','#72e8a6','#8b93ff'].entries())
    stripe(c,420+10*(i%2),585+10*Math.floor(i/2),8,8,ink,2)
  stripe(c,526,579,31,31,'#e0e3f8',7);label(c,'♫',541,594,23,'#353557')
  const title=Array.from(music||'车载音乐')
  label(c,title.length>8?title.slice(0,7).join('')+'…':title.join(''),568,594,19,'#fff','left')
  for(const s of [-1,1]){
    const x=781+s*38
    path(c,[[x+6*s,594],[x-6*s,587],[x-6*s,601]],'#fff')
    stripe(c,x+6*s,587,2,14,'#fff')
  }
  if(music){stripe(c,776,586,4,16,'#fff');stripe(c,784,586,4,16,'#fff')}
  else path(c,[[790,594],[776,585],[776,603]],'#fff')
}

export function su7Displays(cluster,screen){
  if(typeof document==='undefined')return ()=>{}
  const gauge=panel(cluster,'速度表',.204,.048,816,192)
  const touch=panel(screen,'SU7 · 中控导航',.35,.21875,1024,640)
  let state={speed:0},pose
  const update=(a,p)=>{
    state=a;pose=p
    const gear=a.reversing?'R':a.speed<.01?'P':'D',speed=Math.round(a.speed*3.6)
    const limit=a.speedLimit??carSpeedLimits[0]
    gauge([gear,speed,a.braking,limit].join('|'),c=>clusterFace(c,gear,speed,a.braking,limit))
    const now=new Date(),time=now.toTimeString().slice(0,5)
    const view=gear==='P'?car?.naturalWidth:[Math.round(p.x/3),Math.round(p.z/3),Math.round(p.yaw*24)]
    touch([gear,view,time,a.music].join('|'),c=>{
      if(gear==='P')desktop(c,now,time)
      else navigation(c,p)
      status(c,time,gear);dock(c,a.music)
    })
  }
  // A model may be opened before its image has decoded. Only repaint
  // the current view, even if the driver already left the parking screen.
  if(car&&!car.complete)car.addEventListener('load',()=>update(state,pose),{once:true})
  update(state,pose)
  return update
}
