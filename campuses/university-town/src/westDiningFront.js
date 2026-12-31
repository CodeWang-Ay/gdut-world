import {fourthDiningEntrance} from './fourthDiningEntrance.js'
import {fourthDiningArcade} from './fourthDiningArcade.js'
import * as T from 'three'
import {hallKit,PI} from './campusHallKit.js'
import {paint} from './materials.js'
import {buildProps} from './props.js'
import {perimeter} from './westDiningHall.js'

const white=0xf3f1e9,gray=0xd3d6d2,frame=0x273239,green=0x144b45,brass=0xd3ab6b
const sides=[-1,1]

function windowKit(group){
  const panes=[],shaded=[],tmp=new T.Object3D()
  function add(x,y,z,w,h,yaw,recessed=false){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,1);tmp.rotation.y=yaw;tmp.updateMatrix()
    const batch=recessed?shaded:panes
    batch.push(tmp.matrix.clone())
  }
  function finish(){
    const map=typeof document==='undefined'?null:paint(16,128,c=>{
      const g=c.createLinearGradient(0,0,0,128)
      g.addColorStop(0,'#a6d1dc');g.addColorStop(.48,'#528193');g.addColorStop(1,'#273d4a')
      c.fillStyle=g;c.fillRect(0,0,16,128)
    })
    for(const batch of [panes,shaded]){
      if(!batch.length)continue
      const shade=batch===shaded
      const mat=new T.MeshBasicMaterial({map,color:shade?0x39474d:0xffffff,
        transparent:true,opacity:shade?.81:.29,side:T.DoubleSide,depthWrite:false,userData:{campusWindows:'dining'}})
      const mesh=new T.InstancedMesh(new T.PlaneGeometry(),mat,batch.length)
      batch.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
      mesh.name=shade?'四饭 · 廊下玻璃':'沿街落地窗与门扇'
      group.add(mesh)
    }
  }
  return {add,finish}
}

// +d projects towards the street. The closing edge spans the entry and
// deliberately carries no sill, mullions or glazing below the transom.
function walls(k,p,windows){
  const loop=perimeter(p)
  for(let i=0;i<loop.length;i++){
    const [x,z]=loop[i],[u,v]=loop[(i+1)%loop.length]
    const width=Math.hypot(u-x,v-z),dx=(u-x)/width,dz=(v-z)/width
    const yaw=Math.atan2(-dz,dx),front=z===p.north&&v===z
    // The east kitchen wall on Four has punched windows in a solid façade.
    if(p.main&&x===p.w/2&&u===x)continue
    const door=i===loop.length-1
    const pos=(t,d)=>[x+t*dx+d*dz,z+t*dz-d*dx]
    function bar(c,y,w,h,thickness,d=0,t=width/2){
      const [a,b]=pos(t,d)
      k.out(c,a,y,b,w,h,thickness,yaw)
    }
    const n=Math.max(1,Math.round(width/2.1))
    for(let level=0;level<p.floors;level++){
      const bottom=level*p.floorHeight
      const open=door&&!level,lo=bottom+(open?(p.corner?3.03:2.47):level===2?1:level?.65:.26)
      const hi=bottom+3.74
      if(!open)bar(gray,(bottom+lo)/2,width+.012,lo-bottom,.29)
      const [a,b]=pos(width/2,0)
      if(level===2)k.windowWall(50+i,0,n/2,0x375564,a,(lo+hi)/2,b,width,hi-lo,.11,yaw)
      else windows.add(a,(lo+hi)/2,b,width,hi-lo,yaw,p.main&&front&&level===1)
      const tint=level&&p.corner?green:frame
      bar(tint,lo,width,.086,.18)
      bar(tint,hi-.038,width,.083,.18)
      if(!open)bar(tint,hi-.79,width,.066,.15)
      if(!open||p.corner)for(let j=0;j<n;j++){
        bar(tint,(lo+hi)/2,.078,hi-lo,.156,0,j*width/n)
        if(!door&&j%4===0&&width>3)bar(front&&!p.corner&&!level&&j===0&&x===2.3?frame:white,bottom+2.02,.31,4.04,.41,0,j*width/n)
      }
      if(p.main&&front){
        // Close the narrow joint between the glazing and the projecting slab.
        bar(gray,hi+.14,width,.28,.27)
        continue
      }
      const depth=front?(level?.86:2.5):.44
      bar(white,bottom+3.94,width+.024,.46,depth+.24,(depth-.24)/2)
      bar(gray,bottom+3.73,width+.023,.086,depth+.04,depth/2)
      if(level<p.floors-1){
        const d=front&&!level?depth-.1:.34
        for(let j=0;j<=n;j+=2)bar(green,bottom+4.57,.073,.9,.081,d,j*width/n)
        for(const y of [4.32,4.58,4.84,5.04])bar(green,bottom+y,width+.08,y===5.04?.09:.059,.083,d)
      }
    }
  }
}

function lettering(group,p){
  const map=typeof document==='undefined'?null:paint(1024,128,(c,w,h)=>{
    c.font='bold 104px "STKaiti","Kaiti SC","Songti SC",serif'
    c.textAlign='center';c.textBaseline='middle'
    c.shadowColor='#49280e';c.shadowBlur=6;c.shadowOffsetY=4
    c.fillStyle='#ffedb3'
    c.fillText(p.title.split('').join('  '),w/2,h*.52)
  })
  const name=new T.Mesh(new T.PlaneGeometry(6.46,.77),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  name.name=p.title
  name.position.set(0,3.92,p.north-2.59);name.rotation.y=PI;group.add(name)
}

function doorway(k,p,windows,lights){
  const {box,out,sign,cyl,shadow}=k,n=p.north
  const stone=p.corner?0x976458:0xb9b6ae
  const w=p.w/2
  k.floor([[-w,n],[w,n],[w,n-3.35],[5,n-3.35],[3,n-5.35],
    [-3,n-5.35],[-5,n-3.35],[-w,n-3.35]],.023,p.corner?'#cbbdb1':'#c3beb4')
  for(const d of sides){
    out(0x9d9c96,d*(w+5)/2,.016,n-3.35,w-5,.032,.14)
    out(frame,d*5.62,.026,n-3.03,.84,.008,.22)
    for(let i=-5;i<=5;i++)out(0xa8a59f,d*5.62+i*.075,.032,n-3.03,.038,.01,.215)
  }
  for(let i=0;i<3;i++){
    const height=.24-.08*i,d=2.4-(2-i)*.4
    out(stone,0,height/2,n-d/2,8.9,height,d)
    out(0xd7d4ce,0,height-.009,n-d+.026,8.93,.018,.058)
  }
  if(p.corner)box(0xc16a57,0,.247,n-.795,3.18,.013,1.58)
  const top=p.corner?2.978:2.47,mid=(top+.302)/2
  for(const d of sides){
    const x=d*2.164
    out(frame,d*2.276,p.corner?1.649:mid,n,.103,p.corner?2.81:top-.17,.14)
    windows.add(x,mid,n-.566,1.115,p.corner?2.75:top-.302,PI/2)
    for(const v of [n,n-1.125])out(frame,x,mid,v,.09,top-.2,.083)
    for(const h of [.302,top])out(frame,x,h,n-.566,.089,.085,1.13)
    if(p.corner)out(brass,x,1.51,n-.56,.034,.105,1.09)
    const span=p.corner?.671:1.12
    out(0xabb3b5,d*2.067,1.37,n-.984,.033,span+.05,.033)
    for(const h of [1.37-span/2,1.37+span/2])out(0xabb3b5,d*2.115,h,n-.984,.105,.034,.034)
  }
  if(p.corner){
    out(green,0,3.938,n-2.483,8.95,.846,.181)
    lettering(k.group,p)
  }else fourthDiningEntrance(k,n)
  sign(0,3.285,n+.104,2.8,.395,0,'北门　出 口　↑','','#195445','#fffde1')
  out(frame,0,3.281,n+.047,2.84,.432,.094)
  for(let i=-5;i<=5;i++){
    const x=i*3
    cyl(0xfff8df,x,3.667,n-1.27,.305,.048,.305)
    lights.head(p.x+x,3.617,p.z+n-1.27,.73,0xffd39b)
    const close=Math.abs(x)<4
    lights.pool(p.x+x,close?.262:.056,p.z+n-1.2,3.3,3.8,0xffbf85,close?.45:.24)
  }
  if(p.corner)lights.bar(0xffc382,p.x,3.54,p.z+n-2.59,8.78,.037,.05)
  for(const h of [.257,4.359]){
    for(let z=n+2.4;z<-p.stair.foot-1;z+=5)lights.pool(p.x,h,p.z+z,3.95,4.7,0xffdaa9,.085)
  }
  for(const d of sides)shadow(d*2.2,.25,n-.48,.78,1.93)
}

function thirdPorch(k,p){
  const {box:b,out,sign,column,line}=k,n=p.north
  // Maroon stone porch, freestanding washbasins and a poster on the column.
  out(0x9e6f63,5.43,.12,n-.799,1.96,.24,1.598)
  for(const side of sides){
    const x=4.22*side
    column(0xe9decf,x,1.85,n-1.98,.63,3.7,.63)
    column(0xb0aba0,x,.325,n-1.98,.675,.2,.675)
    b(0x173f40,x,1.973,n-2.29,.55,1.476,.081)
    sign(x,2.403,n-2.337,.535,.34,PI,'三 饭','','#1b494a','#ffeaba',.46)
    for(let i=-1;i<=1;i++){
      b(0xd4b076,x,1.818+i*.258,n-2.346,.41,.202,.013)
      b(i?0x995039:0x5b794b,x,1.818+i*.258,n-2.356,.36,.146,.013)
    }
  }
  b(white,4.75,.652,n-.325,3,.82,.576)
  b(0xc8d4d4,4.75,1.083,n-.333,3.04,.075,.67)
  b(white,4.75,1.295,n-.062,3.04,.48,.114)
  for(const x of [3.79,4.75,5.71]){
    b(0x8b9c9e,x,1.128,n-.382,.77,.02,.415)
    line(frame,[x,1.23,n-.112],[x,1.23,n-.29],.024)
    line(frame,[x,1.23,n-.29],[x,1.18,n-.29],.024)
  }
  out(0x9b2022,p.w/2+.18,3.13,12,.23,1.02,5.91)
  sign(p.w/2+.301,3.13,12,5.86,.98,PI/2,'Ｍ　麦当劳','','#ad2024','#ffdb51')
}

function fourthPorch(k,p,details){
  const {out,box,sign}=k,n=p.north
  const south=p.annex.z+p.annex.d/2
  out(0x69221c,-6,3.48,south+.215,4.42,1.01,.21)
  sign(-6,3.48,south+.33,4.27,.93,0,'鹿其林酒家','','#7b1e1c','#ffe2a3')
  for(const [x,width,name,en,color] of [
    [10.8,7.8,'蜜雪冰城','MIXUE',0xd3322a],
    [-12.8,6.5,'瑞幸咖啡','luckin coffee',0x153782],
    [-7.2,4.61,'必胜客','Pizza Hut',0x972123]
  ]){
    out(frame,x,3.054,n-.212,width+.14,1.122,.262)
    sign(x,3.054,n-.354,width,1.055,PI,name,en,'#'+color.toString(16),'#fffef7')
    for(const s of sides)box(frame,x+s*width/2,1.382,n-.136,.083,2.35,.195)
  }
  const bikes=[]
  for(const side of sides){
    box(0x767e7d,side*9.25,.027,n-1.54,4.86,.054,1.98)
    for(let j=0;j<=6;j++){
      const x=side*(6.85+j*.8)
      box(white,x,.058,n-1.54,.029,.008,1.964)
      if(j!==2&&j<6)bikes.push({x:x+side*.4,z:n-1.54+.038*j,y:.06,yaw:PI/2+.07*j,blue:j%3===1})
    }
  }
  buildProps(details,{bikes})
}

export function westDiningFront(parent,p,details,lights){
  const k=hallKit(parent,p.title+' · 外廊与入口',0,0),windows=windowKit(k.group)
  walls(k,p,windows)
  doorway(k,p,windows,lights)
  if(p.corner)thirdPorch(k,p)
  else{
    fourthDiningArcade(k,p,windows,lights)
    fourthPorch(k,p,details)
  }
  windows.finish()
  k.finish()
}
