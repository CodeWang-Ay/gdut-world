import * as T from 'three'
import {segments,ponds,paths,blocks,specials} from './campusPlan.js'
import {engineTone} from './engineSound.js'

const {PI,cos,sin,round}=Math
const ice='#a2dbff',white='#f6faff',ink='#020813',paper='#f5f6fb'

function canvas(w,h){
  const image=document.createElement('canvas')
  image.width=w;image.height=h
  return image
}
function label(c,text,x,y,size,color=white,limit=800){
  c.font='500 '+size+'px Arial, "PingFang SC", sans-serif'
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color
  c.fillText(text,x,y,limit)
}
function line(c,col,w,...pts){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath()
  for(const p of pts)c.lineTo(...p)
  c.stroke()
}
function tile(c,x,y,w,h,r,color){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function ring(c,x,y,r,width,color,a=0,b=2*PI){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath()
  c.arc(x,y,r,a,b);c.stroke()
}
function stops(fill,colors){
  for(const [t,color] of colors)fill.addColorStop(t,color)
  return fill
}
const gradient=(c,y,h,...colors)=>stops(c.createLinearGradient(0,y,0,y+h),colors)
function glow(c,x,y,w,h,color){
  c.save();c.translate(x,y);c.scale(w,h)
  c.fillStyle=stops(c.createRadialGradient(0,0,0,0,0,1),[[0,color],[1,color.slice(0,7)+'00']])
  c.fillRect(-1,-1,2,2);c.restore()
}
function symbol(c,x,y,d,path,color=white,width=0){
  c.save();c.translate(x,y);c.scale(d/24,d/24)
  const g=new Path2D(path)
  if(width){
    c.lineWidth=width;c.lineJoin=c.lineCap='round';c.strokeStyle=color;c.stroke(g)
  }else{c.fillStyle=color;c.fill(g)}
  c.restore()
}

// Small, white shortcuts share the blue edge of the glass below both screens.
const home='M-10 -1L0 -10 10 -1V10H3V2H-3V10H-10Z'
const back='M-9 -3H4Q10 -3 10 3T4 9H-3M-4 -8L-9 -3 -4 2'
const note='M-6 4V-7L9 -10V3A4 4 0 1 1 7 0V-5L-4 -3V6A4 4 0 1 1 -6 4'
const phone='M-11 -6Q-12 -9 -7 -11L-4 -11 -1 -4 -4 -2Q-3 2 2 4L5 1 11 4Q12 8 8 11C0 11 -9 2 -11 -6Z'
function dock(c,y,width){
  c.save();c.translate(width/2,y)
  glow(c,0,-1,width*.53,9,'#4acaffc9')
  glow(c,0,1,width*.43,28,'#087af370')
  line(c,'#b5eaffb0',1,[-width*.4,0],[width*.4,0])
  symbol(c,-60,23,21,back,white,2.3)
  symbol(c,0,23,24,home)
  symbol(c,60,23,19,'M-8 -8L0 0 -8 8M1 -8L9 0 1 8',white,2.4)
  for(const x of [-286,-226,226,286]){
    const up=x===-226||x===286
    line(c,up?'#ff7b7b':ice,2,[x-5,23],[x+5,23])
    if(up)line(c,'#ff7b7b',2,[x,18],[x,28])
  }
  for(const x of [-256,256])label(c,'22°',x,23,17)
  label(c,'AUTO',-164,24,13,white)
  label(c,'A/C',161,24,14,white)
  c.restore()
}
function status(c,x,y,time){
  for(let i=0;i<4;i++)tile(c,x+5*i,y+4-i*3,3,3+i*3,1,white)
  label(c,'5G',x+35,y,13)
  label(c,time,x+80,y,18)
}

// The blue pool of light falls away before the edges of the piano-black panel.
function applications(c,time){
  tile(c,0,0,824,418,18,ink)
  glow(c,412,210,408,225,'#164e9c')
  glow(c,433,260,364,114,'#0c8cf4ae')
  for(let i=0;i<18;i++){
    const t=i/18
    c.beginPath();c.moveTo(23,325-i)
    c.bezierCurveTo(344,315-68*t,558,242+30*t,808,304+28*t)
    c.strokeStyle='#49b9ff16';c.lineWidth=1;c.stroke()
  }
  const apps=[
    ['收音机','#ffea7f','#ee8b0d','M-9 -4V9H9V-4H-9L8 -10M-6 0H6M-5 5H-4M0 5H6',1.9],
    ['多媒体','#ff72e0','#7812f1',note],
    ['Apps','#375074','#020912','M-9 -9H-2V-2H-9ZM2 -9H9V-2H2ZM-9 2H-2V9H-9ZM2 2H9V9H2Z'],
    ['电话','#ffad4a','#f22816',phone],
    ['舒适','#5beeff','#007494','M-9 -4V6M-4 -10V10M1 -7V5M6 -3V8M10 -2V3',2.5]
  ]
  for(const [i,[name,light,base,path,weight]] of apps.entries()){
    const x=132+i*140,y=179
    glow(c,x,y,72,72,base+'77')
    tile(c,x-31,y-29,62,64,14,'#000823aa')
    tile(c,x-30,y-31,60,61,13,gradient(c,y-31,61,[0,light],[.8,base],[1,light]))
    tile(c,x-27,y-29,54,24,11,gradient(c,y-29,24,[0,'#ffffff63'],[1,'#ffffff00']))
    symbol(c,x,y,41,path,white,weight)
    label(c,name,x,249,21)
    ring(c,x,291,7,1.8,'#bcddff')
    line(c,'#bcddff',1.8,[x-3,291],[x+3,291])
    if(i!==2)line(c,'#bcddff',1.8,[x,288],[x,294])
  }
  for(let i=-2;i<=2;i++)tile(c,409+i*15,67,i===0?10:5,5,2,i===0?white:'#7088a8')
  symbol(c,94,42,19,home)
  status(c,623,42,time)
  dock(c,341,824)
  // Fade back into the piano-black glass at the edges of the passenger panel.
  tile(c,0,0,824,418,18,stops(c.createLinearGradient(0,0,824,0),
    [[0,'#020309'],[.13,'#02030900'],[.87,'#02030900'],[1,'#020309']]))
}

// Cache a north-up map in campus metres. Both screens sample the same roads,
// building outlines and names at different scales as the car moves.
function campus(){
  const map=canvas(1930,1320),c=map.getContext('2d')
  c.fillStyle=paper;c.fillRect(0,0,map.width,map.height)
  for(const [x,z,w,h] of [...blocks,...specials]){
    tile(c,x-w/2,z-h/2,w,h,2,'#e6e9f2')
    tile(c,x-w/2+1,z-h/2+1,w-2,h-2,2,'#edf0f6')
  }
  c.fillStyle='#d6ebfb'
  for(const pts of ponds){
    c.beginPath()
    for(const [x,z] of pts)c.lineTo(x,z)
    c.closePath();c.fill()
  }
  c.lineCap=c.lineJoin='round'
  for(const path of paths)line(c,'#abbacf',1.4,...path)
  for(const edge of [true,false]){
    for(const {x,z,u,v,width,ring} of segments){
      const w=Math.max(2.4,width*.57)
      line(c,edge?'#94a6c9':ring?'#b0c4dd':'#c8d5ea',edge?w+1.4:w,[x,z],[u,v])
    }
  }
  const names=new Map()
  for(const {x,z,u,v,name,length} of segments){
    if(!name||length<Math.max(82,name.length*16))continue
    const previous=names.get(name)
    if(previous&&Math.hypot((x+u)/2-previous[0],(z+v)/2-previous[1])<245)continue
    names.set(name,[(x+u)/2,(z+v)/2])
    c.save();c.translate((x+u)/2,(z+v)/2);c.rotate(Math.atan((v-z)/(u-x)))
    label(c,name,0,-10,10,'#5c76a1');c.restore()
  }
  for(const [x,z,w,h,name] of specials)label(c,name,x,z-h*.31,12,'#687ba0',w-4)
  label(c,'工大创谷',1127,554,12,'#687ba0')
  for(const [x,z,w,h,,name] of blocks)
    if(name&&w>42&&h>14)label(c,name,x,z,10,'#7284a2',w-3)
  return map
}
function mapView(c,map,x,z,yaw,cx,cy,scale){
  c.fillStyle=paper;c.fillRect(0,0,c.canvas.width,c.canvas.height)
  c.save();c.translate(cx,cy)
  c.drawImage(map,-x*scale,-z*scale,map.width*scale,map.height*scale)
  c.rotate(-yaw)
  const arrow='M0 -12L9 10 0 6 -9 10Z'
  symbol(c,0,0,33,arrow,white,3)
  symbol(c,0,0,33,arrow,'#f32e43')
  symbol(c,0,0,33,'M0 -12V6L9 10Z','#ac1733')
  c.restore()
}

const start=.748*PI,sweep=1.504*PI
function dial(c,x,tach){
  c.save();c.translate(x,211)
  const halo=stops(c.createRadialGradient(0,0,2,0,0,159),
    [[0,'#081127'],[.62,'#081831'],[.88,'#09162e'],[.958,'#172c49'],[1,'#070b13']])
  tile(c,-158,-158,316,316,158,halo)
  c.save();c.clip()
  // The inner half of each dial catches the blue band that crosses the map.
  const s=tach?-1:1
  glow(c,118*s,-43,174,120,'#0588fb')
  glow(c,137*s,0,157,92,'#16c2ff')
  tile(c,-159,-6,318,152,0,gradient(c,-6,152,[0,'#030a19f4'],[.47,'#09193788'],[1,'#000717']))
  glow(c,72*s,-7,184,3,'#90eeff')
  c.restore()
  const metal=gradient(c,-157,314,[0,'#fff'],[.27,'#7699ba'],[.57,'#e4fbff'],[.92,'#6a8bab'],[1,'#fff'])
  ring(c,0,0,156,3.5,metal)
  ring(c,0,0,151,1,'#5abadc')
  ring(c,0,0,147,3,'#1679e6',start,start+sweep)
  if(tach)ring(c,0,0,147,5,'#fa2649',start+.79*sweep,start+sweep)
  const count=tach?8:13,n=count*5
  for(let i=0;i<=n;i++){
    const a=start+sweep*i/n
    const at=r=>[cos(a)*r,sin(a)*r]
    const red=tach&&i/n>.8
    line(c,red?'#ff5067':white,i%5?1.4:3,at(i%5?137:128),at(144))
    if(i%5===0)label(c,i/5*(tach?1:20),...at(111),tach?22:18,red?'#ff4f6b':white)
  }
  label(c,tach?'x 1000/min':'km/h',0,-58,14)
  label(c,tach?'50      °C      120':'0      ½      1',0,118,13,ice)
  ring(c,0,0,134,4,'#546d8d',.38*PI,.62*PI)
  ring(c,0,0,134,4,white,(tach?.51:.43)*PI,.62*PI)
  c.restore()
}
function clusterFace(){
  const face=canvas(960,400),c=face.getContext('2d')
  tile(c,0,0,960,400,12,gradient(c,0,400,[0,'#070917'],[.58,'#101f40'],[1,'#02050c']))
  c.clearRect(184,94,592,254)
  for(const y of [91,350]){
    line(c,'#409eff',2,[190,y],[770,y])
    glow(c,480,y,268,13,'#2063d897')
  }
  dial(c,184,false);dial(c,776,true)
  // The steering column hides the lower edge of the cluster in the driving view.
  tile(c,430,242,100,34,9,gradient(c,242,34,[0,'#2496f9'],[1,'#0051c5']))
  symbol(c,453,259,19,'M-10 10L-6 -10M10 10L6 -10M0 10V4M0 0V-6',white,2.5)
  line(c,'#c5eaffab',1,[470,248],[470,270])
  label(c,'25.5°C',60,24,17)
  label(c,'COMFORT',480,375,16,ice)
  return face
}
function needle(c,x,value){
  c.save();c.translate(x,211);c.rotate(start+sweep*Math.min(1,value))
  c.beginPath();c.moveTo(-10,-4);c.lineTo(147,-.7);c.lineTo(147,.7);c.lineTo(-10,4)
  c.fillStyle='#fd1d54';c.fill()
  line(c,'#ffb6b1',1,[23,0],[143,0])
  tile(c,-6,-6,12,12,6,'#b3c7d6')
  tile(c,-4,-4,8,8,4,'#1a2233')
  c.restore()
}
function drive(c,face,map,x,z,yaw,speed,gear,revs,braking,time){
  c.save();c.beginPath();c.roundRect(184,94,592,254,2);c.clip()
  mapView(c,map,x,z,yaw,480,211,.83)
  c.restore()
  c.drawImage(face,0,0)
  needle(c,184,speed/260)
  needle(c,776,revs/8000)
  label(c,speed,480,60,68)
  label(c,'km/h',568,66,15,ice)
  label(c,time,909,24,18)
  label(c,gear,498,260,24)
  if(braking||gear==='P'){
    ring(c,386,60,13,2.5,'#ff4352')
    label(c,gear==='P'?'P':'!',386,61,19,'#ff4352')
  }
}

function navigation(c,map,x,z,yaw,music,time){
  c.save();c.beginPath();c.roundRect(0,0,840,446,14);c.clip()
  mapView(c,map,x,z,yaw,420,244,1.28)
  tile(c,0,0,840,90,0,gradient(c,0,90,[0,'#00081af5'],[.35,'#07163493'],[1,'#141c3500']))
  status(c,697,17,time)
  tile(c,331,31,178,34,17,'#0b2850e6')
  ring(c,354,47,7,2,ice);line(c,ice,2,[359,52],[364,57])
  label(c,'搜索目的地',430,49,16)
  tile(c,40,49,164,51,6,'#061b35ed')
  label(c,'100 m',122,67,15)
  line(c,'#8bc7ff',2,[58,83],[58,89],[186,89],[186,83])
  for(const [y,sign] of [[60,'N'],[266,'+'],[315,'−']]){
    tile(c,767,y-18,36,36,18,'#0b2850ce')
    label(c,sign,785,y,sign==='N'?17:27)
  }
  const card=gradient(c,338,88,[0,'#224871'],[.55,'#092143'],[1,'#061229'])
  for(const [x,w] of [[126,438],[568,133]]){
    tile(c,x-2,337,w+4,94,12,'#5876997f')
    tile(c,x,339,w,87,10,card)
  }
  line(c,ice,1,[143,340],[543,340])
  tile(c,137,349,67,67,6,'#020819')
  symbol(c,170,383,37,music?note:home,white,music?0:1.5)
  label(c,music||'广东工业大学',377,365,21,white,291)
  label(c,music?'车载音乐':'广州大学城',377,399,16,ice)
  label(c,'导航',622,370,18)
  symbol(c,666,389,22,'M-8 -2H8L0 7Z',ice)
  c.restore()
  tile(c,0,444,840,44,5,ink)
  dock(c,445,840)
}

function surface(mesh,w,h){
  const face=canvas(w,h),ctx=face.getContext('2d'),texture=new T.CanvasTexture(face)
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  mesh.material.dispose()
  mesh.material=new T.MeshBasicMaterial({map:texture,toneMapped:false,fog:false,alphaTest:.4})
  return (draw,...args)=>{draw(ctx,...args);texture.needsUpdate=true}
}

export function e300Displays(driver,center,passenger){
  if(typeof document==='undefined')return ()=>{}
  const gauges=surface(driver,960,400),screen=surface(center,840,488),apps=surface(passenger,824,418)
  const map=campus(),face=clusterFace()
  let ratio=0,lastGauge,lastNav,time,minute
  return ({speed=0,thrust=0,reversing,braking,music},p={})=>{
    const gear=reversing?'R':speed<.01?'P':'D'
    const tone=engineTone({car:'e300',gear,speed,thrust,braking},thrust>0?1:0,ratio)
    ratio=tone.ratio
    const m=Math.floor(Date.now()/60000)
    if(minute!==m){
      minute=m;time=new Date().toTimeString().slice(0,5)
      apps(applications,time)
    }
    const kmh=round(speed*3.6),rpm=round(tone.rpm/100)*100
    const x=round((p.x??1100)/3)*3,z=round((p.z??720)/3)*3,yaw=round((p.yaw??0)*25)/25
    const key=[gear,kmh,rpm,ratio,braking,time,x,z,yaw].join()
    if(lastGauge!==key){
      gauges(drive,face,map,x,z,yaw,kmh,gear==='D'?gear+(ratio+1):gear,rpm,braking,time)
      lastGauge=key
    }
    const nav=[x,z,yaw,music,time].join()
    if(lastNav!==nav){screen(navigation,map,x,z,yaw,music,time);lastNav=nav}
  }
}
