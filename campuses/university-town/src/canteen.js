import {canteenRoof,cornerShop,entryPortico} from './canteenExterior.js'
import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'

import {buildKfcSteps} from './firstDiningSteps.js'
import {firstDiningKfc} from './firstDiningKfc.js'
import {diningFloor,diningCeiling,diningFitOut,diningFurniture,upstairsEntry} from './firstDiningHall.js'
import {hallKit} from './campusHallKit.js'
import {stalls,specialties,serviceLine} from './canteenCounters.js'
import {kitchenBays,kfcSteps,first as level,second,arcade,stairLane,boarding,belts,beltSpeed,flightHeight,stair,rise,heightAt,inside,canteenExit,tables,furniture} from './canteenPlan.js'

const left=-30, right=27, middle=15, R=12, back=-33
const upstairs={x:0,z:-14.45,yaw:0,pitch:.136,ground:second,label:'一饭二楼'}
const spots=[
  {x:-.75,z:17.5,yaw:-.3,pitch:.211,label:'一饭门前'},
  {x:0,z:-3.4,yaw:-.57,pitch:-.025,viewId:'canteen1',label:'一饭大厅'},
  {x:0,z:-15.35,yaw:0,pitch:.245,viewId:'canteen-order',label:'点餐窗口'},
]

// Use vertex-colour lighting on interior batches. This keeps the baked warm
// ambience separate from the bright outdoor sun and portable to glTF.
function kitchenKit(group){
  const palette=new T.MeshBasicMaterial({vertexColors:true})
  const exterior=new T.MeshLambertMaterial()
  const baked=g=>{
    const n=g.attributes.normal,colors=[]
    for(let i=0;i<n.count;i++){
      const a=.76+.24*n.getY(i)+.11*n.getZ(i)-.13*n.getX(i)
      colors.push(a,a*.99,a*.96)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    return g
  }
  const cube=new T.BoxGeometry(), post=new T.CylinderGeometry(.5,.5,1,14)
  const block=baked(cube.clone()), cylinder=baked(post.clone())
  const plane=new T.PlaneGeometry(),parts=new Map(),tmp=new T.Object3D()
  function add(geo,mat,col,x,y,z,w,h,d,yaw=0,rx=0,rz=0){
    tmp.position.set(x,y,z);tmp.rotation.set(rx,yaw,rz,'YXZ');tmp.scale.set(w,h,d)
    tmp.updateMatrix()
    if(!parts.has(mat))parts.set(mat,new Map())
    const byGeo=parts.get(mat)
    if(!byGeo.has(geo))byGeo.set(geo,[])
    byGeo.get(geo).push([tmp.matrix.clone(),col])
  }
  const box=(...args)=>add(block,palette,...args)
  const out=(...args)=>add(cube,exterior,...args)
  const tube=(...args)=>add(cylinder,palette,...args)
  const pole=(...args)=>add(post,exterior,...args)
  const card=(mat,x,y,z,w,h,angle=0,tilt=0)=>add(plane,mat,0xffffff,x,y,z,w,h,1,angle,tilt)
  // Wrap the seat back around the diner, tapering the shoulder corners.
  let shell
  function backrest(tint,x,y,z,angle){
    if(!shell){
      const shape=new T.BoxGeometry(.46,.45,.035,8,5,1)
      const p=shape.attributes.position
      for(let i=0;i<p.count;i++){
        const u=p.getX(i),v=p.getY(i),edge=(u/.23)**2
        p.setXYZ(i,u*(1-.18*edge**3*(v>.18?1:.08)),v-.048*edge**3*(v>.18?1:0),p.getZ(i)-.079*edge+v*.136)
      }
      shape.computeVertexNormals()
      shell=baked(shape)
    }
    add(shell,palette,tint,x,y,z,1,1,1,angle)
  }
  function finish(){
    const tint=new T.Color()
    for(const [mat,batch] of parts)for(const [geo,list] of batch){
      const obj=new T.InstancedMesh(geo,mat,list.length)
      list.forEach(([m,col],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,tint.set(col))})
      obj.receiveShadow=obj.castShadow=mat===exterior
      obj.name=mat===exterior?'一饭 · 外廊与围护':mat===palette?'一饭 · 内装与家具':'一饭 · '+(mat.name||'装饰')
      group.add(obj)
    }
  }
  return {box,out,tube,pole,card,backrest,finish}
}

function ink(name,w,h,draw,props={}){
  const material=new T.MeshBasicMaterial({map:paint(w,h,draw),...props})
  material.name=name
  return material
}
function text(c,str,x,y,size,color,weight=700){
  c.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle=color;c.fillText(str,x,y)
}
function heading(name,bg,fg,size=118){
  return ink(name,1024,192,(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.fillStyle=fg+'54';c.fillRect(0,8,w,3);c.fillRect(0,h-12,w,3)
    text(c,name,w/2,h/2+4,size,fg)
  })
}

function entranceSign(){
  return ink('东一食堂门楣',2048,208,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [t,col] of [[0,'#aa7853'],[.08,'#e2c997'],[.55,'#c39e73'],[1,'#99704e']])g.addColorStop(t,col)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<w;i+=10){
      c.fillStyle='#fff4cc66';c.fillRect(i,0,2,h)
      c.fillStyle='#693e2d50';c.fillRect(i+3,0,2,h)
    }
    const label='广 工 东 一（1）楼 食 堂'
    c.shadowColor='#602c1b';c.shadowBlur=7;c.shadowOffsetY=6
    text(c,label,w/2+3,112,153,'#842c1b',900)
    c.shadowColor='transparent'
    text(c,label,w/2,103,153,'#fff0c5',900)
    text(c,label,w/2,106,153,'#d85839',900)
  })
}

function diningStair({box,tube,card}){
  const {x,start,end,width,landing,steps,run}=stair
  const brass=0xb28759,stone=0xddd7c9,teal=0x2e6865,steel=0xb4c4be
  const mid=level+rise,d=run/steps
  // The two flights and the landing use the exact same rise/run as walking.
  for(const flight of [0,1]){
    for(let i=0;i<steps;i++){
      const z=start-(i+.5)*d-flight*(run+landing)
      const height=rise*((i+1)/steps+flight)
      box(0xadada2,x,level+height*.5,z,width,height,d)
      box(stone,x,level+height-.025,z,width,.05,d)
      box(0x604d34,x,level+height+.003,z+d*.32,width-.04,.008,.035)
      for(const s of [-1,1])box(0xffebbd,x+s*(width/2-.24),level+height-.094,z+d*.5,.18,.035,.012)
    }
  }
  box(stone,x,(level+mid)/2,(start+end)/2,width,rise,landing)
  for(const s of [-1,1]){
    const px=x+s*(width/2-.035)
    for(const [a,b,y,h] of [[start,start-run,level,rise],[start-run,end+run,mid,0],[end+run,end,mid,rise]]){
      const length=Math.hypot(a-b,h),tilt=Math.atan2(h,a-b)
      for(const [dy,t,color] of [[.21,.14,teal],[.62,.045,steel],[1.06,.085,brass]]){
        box(color,px,y+h/2+dy,(a+b)/2,.102,t,length,0,tilt)
      }
      const n=Math.round((a-b)/.3)
      for(let i=0;i<=n;i++)tube(teal,px,y+i*h/n+.56,a+(b-a)*i/n,.045,1.03,.045)
    }
    // A second guard follows the lip of the opening on the dining floor.
    for(const [dy,t,color] of [[.09,.18,teal],[.55,.055,steel],[1.08,.084,brass]]){
      box(color,px,second+dy,(start+end)/2,.104,t,start-end)
      if(s===1)box(color,x,second+dy,start,width,t,.097)
    }
    for(let i=0;i<=35;i++)tube(teal,px,second+.54,start-i*.3,.05,1.08,.05)
  }
  for(let i=-5;i<=5;i++)tube(teal,x+i*.3,second+.54,start,.047,1.08,.047)
  box(0x46736c,x,level+1.86,end-.043,width,3.72,.08)
  for(let i=-9;i<=9;i++)box(0x759589,x+i*.166,level+1.86,end-.089,.026,3.7,.023)
  card(heading('东一食堂　·　1F','#195450','#fff7ce',94),x,level+2,end-.112,2.57,.51,Math.PI)
  const sign=(z,y,reverse,text)=>{
    box(teal,x,y,z,3.17,.62,.117)
    card(heading(text,'#175651','#fff0b7',95),x,y,z+(reverse?-.064:.064),3.14,.59,reverse?Math.PI:0)
    const back=reverse?'2F  ·  风味餐厅':'1F  ·  出口向左'
    card(heading(back,'#175651','#fff0b7',94),x,y,z+(reverse?.064:-.064),3.14,.59,reverse?0:Math.PI)
    for(const s of [-1,1])tube(steel,x+s*1.17,y+.71,z,.03,.91,.03)
  }
  sign(start+.32,4.52,false,'↑   二楼风味餐厅')
  sign(end-.19,9.43,true,'↓   一楼出口')
}

function streetStair(group,{box,out,pole,card}){
  const {west,divider,split,east,start,landing,foot,top}=arcade
  const run=foot-top,rise=second-boarding,steps=32
  const steel=0xbec7c4,red=0xb24a36,black=0x202527
  const center=(west+east)/2,w=east-west
  const angle=Math.atan2(rise,run),length=Math.hypot(run,rise)
  // Local +Z points to the street, so a positive X rotation raises the north end.
  const along=(col,x,dy,width,height)=>out(col,x,(boarding+second)/2+dy,
    (foot+top)/2,width,height,length,0,angle)
  // Approach from the pavement. The short flight ends on a shared flat landing.
  for(let i=0;i<3;i++){
    const tread=(start-landing)/3,z=start-(i+.5)*tread,h=boarding*(i+1)/3
    out(0xb4a89a,center,(h-.04)/2,z,w,h-.04,tread)
    out(0xe1ddd3,center,h-.02,z,w,.04,tread+.01)
    out(0x887869,center,h+.003,z+tread*.37,w,.006,.029)
  }
  out(0xc5b4a2,center,boarding/2,(landing+foot)/2,w,boarding,landing-foot)
  const panes=[]
  function panel(x,z1,y1,z2,y2,height){
    const a=[x,y1,z1],b=[x,y2,z2],c=[x,y2+height,z2],d=[x,y1+height,z1]
    panes.push(...a,...b,...c,...a,...c,...d)
  }
  for(const x of [west,east]){
    // Outside cheek walls meet the inner stairwell at the glazing line.
    out(red,x,.72,foot/2,.16,1.44,foot)
    out(0xe4d4c0,x,1.46,foot/2,.2,.055,foot)
    out(0xb9977c,x,3.48,top/2,.16,4.62,-top)
    out(0xd0bb9b,x,second-.22,top/2,.19,.44,-top)
    for(const dy of [.28,.53,.78,1.02])out(0x70b6ab,x,second+dy,top/2,.064,.055,-top)
    for(let i=0;i<=4;i++)pole(0x70b6ab,x,second+.52,top*i/4,.066,1.05,.066)
    for(const [z,y] of [[start,0],[landing,boarding],[foot,boarding]]){
      pole(steel,x,y+.5,z,.068,1,.068)
      pole(0x747b79,x,y+.052,z,.126,.104,.126)
    }
    panel(x,start,.08,landing,boarding+.08,.88)
    panel(x,landing,boarding+.08,foot,boarding+.08,.88)
    out(steel,x,boarding/2+1,(start+landing)/2,.07,.07,Math.hypot(start-landing,boarding),0,Math.atan2(boarding,start-landing))
    out(steel,x,boarding+1,(landing+foot)/2,.07,.07,landing-foot)
  }
  out(0xbcad96,center,(level+second)/2,top,w,second-level,.15)
  // The red pier sits between the escalators and the fixed stone flight.
  pole(red,split,3.09,1.91,.72,5.22,.72)
  pole(0x973527,split,5.59,1.91,.87,.27,.87)
  pole(0x955039,split,8.42,1.91,.7,4.39,.7)
  pole(0xb4683d,split,10.34,1.91,1.17,.43,1.17)
  pole(0xdaa358,split,10.48,1.91,1.3,.13,1.3)
  for(let i=0;i<9;i++)out(0xd8c6af,west+i*w/8,5.62,1.43,.053,.08,2.86)
  for(let i=0;i<5;i++)out(0xd8c6af,center,5.62,i*.7,w,.08,.05)
  for(const x of belts)box(0xfff4d1,x,5.61,1.1,.51,.044,.54)
  // The escalator on the supermarket side carries riders into the building.
  for(const x of [west,divider,split]){
    along(0x727b80,x,-.14,.165,.65)
    along(steel,x,.185,.183,.115)
    panel(x,foot,boarding+.21,top,second+.21,.77)
    along(steel,x,.935,.106,.069)
    along(black,x,1,.154,.086)
    for(const [z,y] of [[foot,boarding],[top,second]]){
      const sign=z===foot?1:-1
      out(black,x,y+1,z,.154,.086,.37)
      for(let i=0;i<8;i++){
        const a=(i+.5)*Math.PI/8
        out(black,x,y+.84+.16*Math.cos(a),z+sign*(.18+.16*Math.sin(a)),.154,.086,.081,0,sign*a)
      }
      out(steel,x,y+.345,z,.165,.71,.58)
      panel(x,z-sign*.01,y+.67,z+sign*.25,y+.67,.29)
    }
  }
  const glass=new T.BufferGeometry()
  glass.setAttribute('position',new T.Float32BufferAttribute(panes,3))
  const balustrades=new T.Mesh(glass,new T.MeshBasicMaterial({
    color:0x72999f,side:T.DoubleSide,transparent:true,opacity:.38,depthWrite:false
  }))
  balustrades.name='一饭 · 扶梯玻璃栏板'
  group.add(balustrades)
  const breadth=divider-west-.2
  const indicators=[false,true].map(enter=>ink('扶梯方向',96,96,(c,w,h)=>{
    c.fillStyle='#202425';c.fillRect(0,0,w,h)
    c.fillStyle=enter?'#11895f':'#c3322a'
    c.beginPath();c.arc(48,48,42,0,Math.PI*2);c.fill()
    c.strokeStyle='#fff';c.lineWidth=10
    c.beginPath()
    if(enter){
      c.moveTo(24,51);c.lineTo(48,27);c.lineTo(72,51)
      c.moveTo(48,27);c.lineTo(48,75)
    }else{c.moveTo(21,48);c.lineTo(75,48)}
    c.stroke()
  }))
  for(const [i,x] of belts.entries()){
    along(0x353839,x,-.33,breadth+.1,.42)
    for(const [z,y,dir] of [[foot+.2,boarding,1],[top-.2,second,-1]]){
      out(0x798583,x,y,z,breadth,.028,.4)
      out(0xf3c44d,x,y+.017,z-dir*.16,breadth,.01,.052)
      const enter=i===(dir>0?0:1)
      card(indicators[+enter],x+(divider-west)/2,y+.46,z+dir*.085,.156,.156,dir===1?0:Math.PI)
    }
  }
  const treads=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),steps*4)
  const matrix=new T.Matrix4()
  treads.name='一饭 · 双向自动扶梯'
  for(let i=0;i<treads.count;i++)treads.setColorAt(i,new T.Color(i%2?0xdcb34b:0x474e51))
  group.add(treads)
  let offset=0
  const dz=run/steps
  function advance(dt){
    offset=(offset+dt*beltSpeed)%dz
    for(const [i,x] of belts.entries())for(let j=0;j<steps;j++){
      const z=foot-j*dz-(i?dz-offset:offset),y=flightHeight(z),n=(i*steps+j)*2
      treads.setMatrixAt(n,matrix.makeScale(breadth,.238,dz).setPosition(x,y-.06,z))
      treads.setMatrixAt(n+1,matrix.makeScale(breadth,.009,.024).setPosition(x,y+.061,z+dz*.44))
    }
    treads.instanceMatrix.needsUpdate=true
  }
  advance(0)
  // Fixed stairs on the east (main entrance) side.
  for(let j=0;j<steps;j++){
    const z=foot-(j+.5)*dz,y=boarding+(j+1)*rise/steps
    out(0x998f87,stairLane,y-.159,z,east-split,.312,dz)
    out(0xded7c9,stairLane,y-.022,z,east-split,.046,dz+.016)
    out(0x615d54,stairLane,y+.002,z+dz*.39,east-split-.14,.006,.028)
  }
  along(0xab6951,stairLane,-.33,east-split,.3)
  for(const x of [east,split+.16]){
    along(0x873f2a,x,.42,.16,.96)
    along(0xe3a454,x,1.01,.21,.113)
    for(let i=0;i<steps*2;i++)
      out(0xb3683d,x,boarding+(i+.5)*rise/(2*steps)+.52,foot-(i+.5)*dz/2,.177,.86,.081)
    for(const [z,y] of [[foot,boarding],[top,second]])out(0xd39248,x,y+.52,z,.206,1.05,.129)
  }
  return advance
}

export function buildCanteen(group) {
  const kit=kitchenKit(group)
  const {box,out,tube,pole,card,finish}=kit
  const seats=[],colliders=[...furniture],rnd=randomSource(1890)
  const block=(x,z,w,d)=>colliders.push([x-w*.5,x+w*.5,z-d*.5,z+d*.5])
  const ivory=0xeadcc0,black=0x21323a,red=0x9c4235,teal=0x49b7b2
  // The north kitchen and service wing follow the stepped outline in the plan.
  out(ivory,-15,5.6,-38.5,30,11.2,11)
  block(-15,-38.5,30,11)
  out(0xc4bead,-15,11.25,-38.5,30.4,.26,11.4)
  for(const y of [3.2,7.8])for(let x=-28;x<-1;x+=3)out(0x435760,x,y,-44.02,2.64,2.3,.1)
  for(const [a,b,n] of kitchenBays){
    const z=(n-19.2)/2,d=-19.2-n
    block((a+b)/2,z,b-a,d)
    out(ivory,(a+b)/2,5.5,z-.01,b-a,10.99,d-.02)
    for(let x=Math.max(a,0)+1.25;x<b-.98;x+=2.4)
      for(const y of [3,7.8])out(0x3c5363,x,y,n-.03,1.98,2.4,.14)
  }
  // Rounded south-east corner. Each quarter-disc shares the rectangular edge.
  const quadrant=(radius,y,h,col)=>{
    const shape=new T.CylinderGeometry(radius,radius,h,22,1,false,0,Math.PI/2)
    const m=new T.Mesh(shape,new T.MeshLambertMaterial({color:col}))
    m.name='一饭 · 弧形楼板';m.position.set(middle,y,-R)
    m.castShadow=m.receiveShadow=true;group.add(m)
  }
  function slab(y,h,overhang,col,opening=false){
    const l=left-overhang,r=right+overhang,k=-19.2
    const panel=(a,b,c,d)=>out(col,(a+b)/2,y,(c+d)/2,b-a,h,d-c)
    for(const [a,b,n] of kitchenBays)
      panel(a===left?l:a+.2*overhang,b+.2*overhang,n-.2*overhang,k)
    if(opening){
      const {x,width,start,end}=stair
      const a=x-width/2,b=x+width/2
      panel(l,arcade.west,k,overhang);panel(arcade.west,arcade.east,k,arcade.top)
      panel(arcade.west,arcade.east,0,overhang);panel(arcade.east,a,k,overhang);panel(b,middle,k,overhang)
      panel(a,b,k,end);panel(a,b,start,overhang)
    }else panel(l,middle,k,overhang)
    out(col,(middle+r)/2,y,(k-R)/2,r-middle,h,-R-k)
    quadrant(R+overhang,y,h,col)
  }
  slab(.59,1.18,.015,0xc2b9aa)
  slab(5.97,.46,2.88,ivory,true)
  slab(10.82,.48,3.18,ivory)
  canteenRoof(kit)
  cornerShop(group,kit,ink,text)
  function floorDeck(upper){
    const shape=new T.Shape()
    shape.moveTo(left,-back);shape.lineTo(left,0)
    if(upper){
      // The outside flight cuts into the perimeter. Only the indoor stair
      // is a fully enclosed hole in the upper floor and downstairs ceiling.
      shape.lineTo(arcade.west,0);shape.lineTo(arcade.west,-arcade.top)
      shape.lineTo(arcade.east,-arcade.top);shape.lineTo(arcade.east,0)
      const cut=new T.Path()
      cut.moveTo(lo,-stair.start);cut.lineTo(hi,-stair.start)
      cut.lineTo(hi,-stair.end);cut.lineTo(lo,-stair.end);cut.closePath()
      shape.holes.push(cut)
    }
    shape.lineTo(middle,0)
    for(let i=1;i<=22;i++){
      const a=i*Math.PI/44
      shape.lineTo(middle+R*Math.sin(a),R-R*Math.cos(a))
    }
    shape.lineTo(right,19.2)
    let edge=19.2
    for(const [,b,n] of [...kitchenBays].reverse()){
      shape.lineTo(b,edge);shape.lineTo(b,-n);edge=-n
    }
    shape.closePath()
    const geometry=new T.ShapeGeometry(shape)
    const uv=geometry.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+30)/57,uv.getY(i)/33)
    return geometry.rotateX(-Math.PI/2)
  }
  const lo=stair.x-stair.width/2,hi=stair.x+stair.width/2
  const deck=floorDeck(false),openDeck=floorDeck(true)
  diningStair(kit)

  const advance=streetStair(group,kit)
  // Broad granite apron. Three independent flights reach the covered arcade.
  const stone=0xbdb8b1
  block(arcade.split,1.91,.72,.72)
  function terrace(x,z,w,d){
    out(0x8f8980,x,.57,z,w,1.14,d)
    out(stone,x,1.17,z,w,.06,d)
    for(let i=.75;i<w;i+=.75)out(0x9b9791,x-w/2+i,1.201,z,.01,.003,d)
    for(let i=.75;i<d;i+=.75)out(0x9b9791,x,1.201,z-d/2+i,w,.003,.01)
  }
  terrace((arcade.west-27)/2,3.25,arcade.west+27,6.5)
  terrace((arcade.east-12)/2,3.25,-12-arcade.east,6.5)
  terrace(0,1.65,24,3.3)
  terrace(10.5,4.9,3,3.2)
  for(let i=0;i<8;i++){
    const h=(i+1)*.15,z=6.3-i*.4
    out(0x96938d,-1.5,h/2,z,21,h,.4)
    out(0xd3d1c9,-1.5,h-.018,z+.009,21,.039,.421)
    out(0x756f65,-1.5,h+.003,z+.152,21,.004,.022)
    const x=-30+(i+.5)*.375
    out(0x96938d,x,h/2,3.25,.375,h,6.5)
    out(0xd3d1c9,x-.009,h-.018,3.25,.394,.039,6.5)
    out(0x756f65,x-.1515,h+.003,3.25,.021,.004,6.5)
  }
  const steel=0xb1bdc2
  function railing(x,z,length,sideways=false){
    const dx=sideways?0:1,dz=1-dx
    const w=dx*length+.05,d=dz*length+.05
    block(x,z,w,d)
    for(const y of [1.42,2.04,2.21]){
      out(steel,x,y,z,w,.051,d)
      box(0xf2f4ee,x,y+.026,z,w,.009,d)
    }
    const count=Math.round(length/1.5)*8
    for(let i=0;i<=count;i++){
      const pos=length*(i/count-.5),main=i%8===0,diam=main?.063:.024
      pole(main?steel:0x737f83,x+dx*pos,main?1.708:1.73,z+dz*pos,diam,main?1.02:.62,diam)
    }
  }
  railing((arcade.west-27)/2,6.42,arcade.west+27-.12)
  railing((arcade.east-12)/2,6.42,-12-arcade.east-.12)
  railing(10.5,6.42,2.88)
  for(const edge of [-12.06,9.06])railing(edge,4.89,3.06,true)
  // The west stairs have an open steel railing. KFC has tiled cheek walls.
  block(-28.5,6.42,3,.06)
  for(let j=0;j<9;j++){
    const u=j*.375
    pole(steel,-27-u,1.71-u*.4,6.42,.046,1.01,.046)
  }
  for(const y of [1.48,1.61])out(steel,-28.5,y,6.42,3.234,.052,.052,0,0,Math.atan(.4))
  const tiles=ink('外墙方砖',256,192,(c,w,h)=>{
    c.fillStyle='#8f806e';c.fillRect(0,0,w,h)
    for(let i=0;i<8;i++)for(let j=0;j<6;j++){
      c.fillStyle=['#d3c8b2','#d5cbb7','#e2d5c2'][Math.floor(rnd()*3)]
      c.fillRect(i*32+1,j*32+1,30.5,30.5)
    }
    grain(c,w,h,rnd,14)
  })
  const sheer=ink('一饭 · 幕墙玻璃',128,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#16202c');g.addColorStop(.34,'#61728d')
    g.addColorStop(.49,'#9cb3ce');g.addColorStop(.67,'#455858');g.addColorStop(1,'#1b2d36')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.fillStyle='#ffffff24';c.fillRect(4,0,2,h);c.fillRect(w-3,0,1,h)
    c.fillStyle='#14233470';c.fillRect(0,0,w,7);c.fillRect(0,h-9,w,9)
  },{transparent:true,opacity:.48,side:T.DoubleSide,depthWrite:false,userData:{campusWindows:'canteen'}})
  function bay(x,z,w,a,flare=0,door=false,fascia=0xc74027){
    const sin=Math.sin(a),cos=Math.cos(a)
    const b=(col,y,h,depth,offset=0,dx=0)=>out(col,x+offset*sin+dx*cos,y,z+offset*cos-dx*sin,w+offset*flare,h,depth,a)
    for(const y of [5.99,10.82]) {
      const offset=y<7?2.88:3.18
      b(y<7?fascia:ivory,y,y<7?.7:.61,.14,offset)
      for(let h=0;h<4;h++)b(y<7?teal:0x584750,y+.5+h*.216,.083,.083,offset)
      out(y<7?teal:0x584750,x+sin*offset, y+.88,z+cos*offset,.053,.91,.053)
    }
    if(z===0&&x>arcade.west&&x<arcade.east)return
    if(!door){
      card(tiles,x+.118*sin,.58,z+.118*cos,w+.118*flare,1.178,a)
      card(sheer,x,3.47,z,w,4.41,a)
      b(0xcabea6,1.37,.35,.21)
      for(const h of [1.66,2.8,4.16,5.51])b(black,h,.055,.136)
      out(black,x+w*.5*cos,3.48,z-w*.5*sin,.055,4.48,.134,a)
    }
    card(sheer,x,8.4,z,w+.004,4.19,a)
    for(const y of [6.35,7.23,8.42,9.62,10.33])b(black,y,.06,.127)
    out(black,x+w*.5*cos,8.44,z-w*.5*sin,.065,4.13,.121,a)
  }
  block((left+arcade.west)/2,0,arcade.west-left,.25)
  block((arcade.east-3)/2,0,-3-arcade.east,.25)
  block(9,0,12,.25)
  block(left,-9.6,.2,19.2);block(right,-15.6,.2,7.2)
  for(let i=0;i<30;i++){
    const x=-29.25+i*1.5
    bay(x,0,1.5,0,0,Math.abs(x)<3)
  }
  entryPortico({kit,ink,text,block,sheer})
  buildKfcSteps(group,kit,tiles,sheer,block)
  for(let i=0;i<16;i++){
    const da=Math.PI/32,a=(i+.5)*da
    const x=middle+R*Math.sin(a),z=-R+R*Math.cos(a)
    const door=i>=kfcSteps.bays
    bay(x,z,2*R*Math.tan(da/2),a,2*Math.tan(da/2),door)
    if(!door)block(x,z,R*da*Math.cos(a)+.12,R*da*Math.sin(a)+.12)
  }
  for(const s of [-1,1]){
    const n=s>0?5:22
    for(let i=0;i<n;i++){
      const z=(s>0?-18.75:-32.25)+i*1.5
      bay(s>0?right:left,z,1.5,s*Math.PI/2)
    }
    for(let i=0;i<2;i++) {
      const x=s>0?27:left
      out(ivory,x+s*.72,i===0?5.98:10.75,-R,1.44,.38,.13)
    }
  }
  // Two storeys of columns frame the open gallery. Painted sleeves on
  // the entrance pair recall the white landscape motifs in the street view.
  const sleeve=ink('山水柱饰',512,512,(c,w,h)=>{
    c.fillStyle='#f1ece0';c.fillRect(0,0,w,h)
    for(let j=0;j<4;j++){
      c.fillStyle=['#abc5d6','#6f91b1','#476788','#c2794d'][j]
      c.beginPath();c.moveTo(0,h)
      for(let i=0;i<=w;i+=2){
        const a=i*Math.PI*2/w
        c.lineTo(i,330+j*44+(38-j*10)*Math.sin(3*a+2*j)+12*Math.sin(7*a+3*j)+4*Math.sin(22*a))
      }
      c.lineTo(w,h);c.fill()
    }
    grain(c,w,h,randomSource(54),10)
  })
  const wrap=new T.CylinderGeometry(.444,.444,2.88,32,1,true)
  for(const x of [-25,-17,-13,-8.5,-4.2,4.2,10.5]){
    const z=1.89
    pole(0xb0493f,x,3.47,z,.88,4.54,.88)
    pole(red,x,1.31,z,.96,.22,.96)
    pole(0xe29b64,x,8.39,z,.82,4.38,.82)
    for(const y of [5.7,10.54]){
      pole(0x9e4835,x,y-.39,z,.99,.14,.99)
      pole(0xd78345,x,y-.24,z,1.27,.19,1.27)
      pole(0xe7a558,x,y-.08,z,1.41,.15,1.41)
      pole(0x884034,x,y-.132,z,1.43,.034,1.43)
      for(let k=0;k<24;k++){
        const a=k*Math.PI/12
        out(0xa9593c,x+.64*Math.sin(a),y-.24,z+.64*Math.cos(a),.046,.18,.057,a)
      }
    }
    if(Math.abs(x)===4.2){
      const motif=new T.Mesh(wrap,sleeve)
      motif.position.set(x,3.54,z);group.add(motif)
      for(const y of [2.1,4.98])pole(0xc9a263,x,y,z,.918,.055,.918)
    }
    block(x,z,.91,.91)
  }
  for(let x=-27.75;x<15;x+=3){
    if(x>arcade.west&&x<arcade.east)continue
    out(ivory,x,5.63,1.38,.2,.24,2.75)
    box(0xfff1c3,x+1.5,5.727,1.29,1.14,.038,.24)
  }
  out(0xc49a68,0,5.99,3.19,10.62,1.14,.51)
  card(entranceSign(),0,6,3.457,10.54,1.04)
  for(const y of [5.446,6.54])out(0xf1db9d,0,y,3.459,10.68,.067,.055)
  for(const side of [-1,1]){
    const x=side*5.36
    out(0xc49a68,x,6,3.09,.14,1.15,.79)
    for(let i=0;i<6;i++)out(0xffdfa1,x+side*i*.057,6,3.494,.027,1.09,.052)
  }
  card(heading('出门左转　←　东八','#18665f','#fff8d9',115),0,5.29,-.195,3.35,.55,Math.PI)
  const pierAngle=1.435,px=middle+14.32*Math.sin(pierAngle),pz=-R+14.32*Math.cos(pierAngle)
  pole(0xad3527,px,2.84,pz,.86,5.68,.86)
  pole(0xd37d37,px,8.39,pz,.8,4.38,.8)
  block(px,pz,.9,.9)
  // The small shade on the upper landing sits clear of the stair run.
  const canopy=new T.Mesh(new T.ConeGeometry(1.31,.56,8),new T.MeshLambertMaterial({color:0x8e344c,side:T.DoubleSide}))
  canopy.position.set(10.58,3.83,4.85)
  canopy.castShadow=canopy.receiveShadow=true
  group.add(canopy)
  pole(0x543236,10.58,2.69,4.85,.065,3.01,.065)
  pole(0x674f44,10.58,1.27,4.85,.66,.14,.66)
  block(10.58,4.85,.64,.64)
  // Tiled curved planter and clipped foliage at the base of the panoramic bay.
  for(let j=0;j<kfcSteps.bays;j++){
    const angle=(j+.5)*Math.PI/32
    const sin=Math.sin(angle),cos=Math.cos(angle)
    const base=kfcSteps.landing,h=base+1.38
    out(0xc6b99d,15+12.41*sin,h/2,-12+12.41*cos,1.242,h,.61,angle)
    card(tiles,15+12.72*sin,base+.69,-12+12.72*cos,1.256,1.38,angle)
    out(0x6f5940,15+12.412*sin,h+.01,-12+12.412*cos,1.244,.066,.58,angle)
    out(0xd6cdb7,15+12.691*sin,h+.04,-12+12.691*cos,1.256,.069,.097,angle)
    out(0x4c6939,15+12.408*sin,h+.12,-12+12.408*cos,1.23,.201,.368,angle)
    for(let k=0;k<16;k++){
      const a=(j+rnd())*Math.PI/32,r=12.26+rnd()*.28
      const leaf=.18+rnd()*.36
      out([0x67842f,0x81923c,0x96ac45,0x55702a][k%4],15+r*Math.sin(a),h+leaf*.45,-12+r*Math.cos(a),.169,leaf,.131,a,(rnd()-.5)*1.31,(rnd()-.5)*1.1)
    }
    block(15+12.43*sin,-12+12.43*cos,cos*1.23+sin*.65,sin*1.23+cos*.65)
  }
  function diningRoom(upper){
    // Model both dining rooms in the original ground-floor frame. Their
    // furniture footprints align, so a single collider set serves both.
    const y=upper?second:level
    const room=new T.Group()
    room.position.y=y-level
    room.name=upper?'一饭 · 二楼风味餐厅':'一饭 · 一楼就餐区'
    room.userData.diningRoom=true
    group.add(room)
    const fittings=kitchenKit(room)
    const people=hallKit(room,'一饭',0,0)
    const {material,contact}=diningFloor(ink,upper)
    const floor=new T.Mesh(upper?openDeck:deck,material)
    floor.position.y=level;floor.name=material.name
    const ceiling=diningCeiling(ink,upper)
    ceiling.side=T.BackSide
    const soffit=new T.Mesh(upper?deck:openDeck,ceiling)
    soffit.position.y=upper?10.53-room.position.y:5.66
    soffit.name=ceiling.name
    room.add(floor,soffit)
    const interior={...fittings,upper,people,ink,text,contact}
    diningFitOut(interior)
    if(upper)upstairsEntry({...interior,heading,glazing:sheer})
    serviceLine(upper,interior)
    const kfc=!upper&&firstDiningKfc({...interior,seats})
    diningFurniture({...interior,seats,tables,ground:y,kfc})
    people.finish()
    fittings.finish()
  }
  diningRoom(false)
  diningRoom(true)
  seats.sort((a,b)=>Math.hypot(a.x-3.3,a.z+14)-Math.hypot(b.x-3.3,b.z+14))
  finish()
  const counters=[...stalls.map(s=>({...s,ground:level})),...specialties.map(s=>({...s,ground:second}))]
  return {advance,colliders,inside,heightAt,spots,upstairs,counters,seats,path:canteenExit(colliders)}
}
