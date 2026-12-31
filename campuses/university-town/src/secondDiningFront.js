import * as T from 'three'
import {randomSource} from './materials.js'
import {buildProps} from './props.js'
import {buildTrees} from './trees.js'
import {diningX,diningZ,diningDoors,north,southEnd,stairs as s,stairRise,plinth,balcony} from './secondDiningPlan.js'
import {upperOpening,upperWindow} from './secondDiningPortals.js'

const half=Math.PI/2,jade=0x20483e,bronze=0x805d41,black=0x21252a
const cream=0xe2cfb2,lamp=0xfff6cb,stone=0x857f75,metal=0xc1c3bd

// Each door has its own local axes: t goes to the visitor's right, d out
// from the facade. Keep the middle of the sliding doors open at all times.
function entrance(k,displays,door){
  const {box,line,sign}=k
  const {angle:a,number}=door,first=number===1,obstacles=[]
  const pos=(t,y,d)=>{
    const [x,z]=door.point(t,d)
    return [x,y,z]
  }
  const panel=(c,t,y,d,w,h,l,tilt=0)=>box(c,...pos(t,y,d),w,h,l,a,tilt)
  const block=(t,d,w,l)=>obstacles.push([t,d,w/2,l/2])
  const print=(id,t,y,d,w,h)=>displays.add(id,...pos(t,y,d),w,h,a)
  const mid=first?.225:0,width=first?8.25:9.2
  panel(stone,mid,-.25,1.88,width,.54,4.84)
  for(let i=1;i<9;i++)panel(0x6d675d,mid,.021,.474*i,width,.003,.015)
  for(let i=-4;i<5;i++)panel(0x6d675d,mid+i*.88,.021,2.13,.015,.003,4.27)
  for(let i=0;i<4;i++){
    const rise=plinth*(1-i/4),d=4.5+.4*i
    panel(0x706b64,mid,rise/2-plinth,d,width,rise,.4)
    panel(0xa7a39a,mid,rise-plinth+.009,d,width+.02,.025,.4)
    panel(0x46433e,mid,rise-plinth+.024,d+.158,width,.012,.028)
  }
  for(const side of [-1,1]){
    const t=side*3.02
    panel(black,t,1.75,0,.79,3.5,.66)
    panel(bronze,t,1.75,.35,.19,3.5,.081)
    panel(lamp,t-side*.064,1.75,.403,.027,3.5,.024)
    panel(0x38464a,side*2.72,1.69,-.13,.46,3.31,.074)
    panel(black,side*2.49,1.7,-.13,.065,3.38,.13)
    panel(0xebab41,side*2.72,1.34,-.13,.49,.082,.107)
    block(t-.21*side,0,.7,.8)
  }
  panel(black,0,3.42,.02,6.35,.18,.81)
  panel(lamp,0,3.333,.402,5.92,.038,.024)
  sign(...pos(0,4.17,-.44),3.2,.66,a+Math.PI,'出　口　'+'①②③'[number-1],'','#185146','#ffffff')
  function poster(t,d,id){
    panel(metal,t,.075,d,.98,.09,.56)
    panel(black,t,.928,d,.97,1.63,.068)
    print(id,t,.941,d+.04,.926,1.562)
    block(t,d,.97,.49)
  }
  if(first){
    panel(bronze,0,4.216,.11,10.53,1.666,.54)
    print('one',0,4.216,.395,10.42,1.592)
    panel(black,-4.69,2.012,.25,2.99,1.699,.403)
    print('notice',-4.69,2.012,.465,2.91,1.604)
    panel(0xf0b131,4.19,2.47,1.88,.29,4.93,3.78)
    panel(black,4.03,2.967,2.01,.137,1.85,3.69)
    displays.add('screen',...pos(3.951,2.967,2.01),3.56,1.723,a-half)
    displays.add('notice',...pos(4.34,2.45,1.94),3.05,1.69,a+half)
    displays.add('notice',...pos(4.022,1.546,2.01),2.83,.967,a-half)
    panel(cream,3.719,.94,2,.72,.104,3.5)
    for(const d of [.34,2,3.66])panel(cream,3.719,.48,d,.71,.92,.099)
    block(3.85,1.94,1,3.82)
    poster(3.676,3.96,'yellow')
    // Ramp and tubular handrails, alongside the four stone treads.
    panel(stone,-5.05,-.25,.73,2.3,.533,1.48)
    panel(stone,-5.05,-.316,4.2,2.3,.135,Math.hypot(5.6,plinth),Math.atan2(plinth,5.6))
    for(const t of [-6.2,-3.9]){
      for(const h of [.23,.56,.9])line(jade,pos(t,h,1.4),pos(t,h-plinth,7),h>.7?.056:.038)
      for(let i=0;i<=4;i++){
        const d=1.4+i*1.4,y=-plinth*i/4
        panel(jade,t,y+.45,d,.088,.9,.092)
        panel(black,t,y+.05,d,.153,.12,.16)
      }
      block(t,4.2,.09,5.64)
    }
    // Tray trolley parked beside the ramp.
    panel(0x3666ab,-3.05,.55,2.84,.82,.61,.833)
    for(const side of [-1,1]){
      panel(metal,-3.05+side*.437,.653,3.26,.04,.977,.04)
      for(const d of [2.52,3.16])k.ell(black,...pos(-3.05+side*.36,.139,d),.186,.212,.175)
    }
    for(const y of [.245,.647,1.13])panel(metal,-3.05,y,3.26,.907,.049,.046)
    block(-3.05,2.84,.94,.966)
    k.person(...pos(-1.93,.021,2.45),a+2.44,0xe3baaa)
    block(-1.93,2.45,.448,.437)
    k.shadow(...pos(-3.05,.032,2.84),1.48,1.44)
    fairyLights(k,pos)
  }else if(number===2){
    panel(bronze,0,4.227,.19,6.55,1.58,.829)
    print('two',0,4.585,.618,6.49,.774)
    panel(0xd5eafa,0,4.016,.631,6.46,.19,.027)
    for(const side of [-1,1]){
      panel(bronze,side*3.167,1.983,.225,.238,3.933,.77)
      panel(lamp,side*3.091,1.943,.628,.038,3.831,.023)
      poster(side*2.862,1.44,'red')
      poster(side*3.89,1.44,side>0?'yellow':'green')
    }
    panel(lamp,0,3.848,.628,6.22,.043,.031)
    panel(0x192c34,0,9.61,.312,10.47,2.17,.123)
    print('welcome',0,9.61,.39,10.41,2.115)
  }else{
    // Door 3 opens next to the stairs, clear of both flights.
    panel(cream,0,4.26,0,6.6,1.61,.52)
    sign(...pos(0,4.18,.28),6.34,1.12,a,'东二一楼食堂　③号门','','#fff0d4','#772927')
    panel(black,-4.86,2.38,.2,3.46,2.1,.25)
    print('screen',-4.86,2.38,.34,3.38,1.99)
    for(const t of [-3.24,3.24]){
      panel(cream,t,1.75,.06,.42,3.52,.77)
      panel(lamp,t,1.95,.48,.09,2.92,.06)
    }
    poster(-3.45,1.38,'green')
    panel(lamp,0,3.32,.52,5.6,.04,.18)
  }
  if(number!==3){
    const banner=first?'爱护消防设施　不破坏不私用':'东二食堂一楼盛大开业，8月28日起全新菜品恭候品鉴！'
    sign(...pos(0,6.688,3.055),first?10:14,.827,a,banner,'','#c8202c','#ffdf67')
  }
  return (x,z,r)=>{
    const [t,d]=door.local(x,z)
    return obstacles.some(([u,v,w,l])=>Math.abs(t-u)<w+r&&Math.abs(d-v)<l+r)
  }
}

function fairyLights(k,pos){
  const rand=randomSource(203),xyz=[],colors=[]
  for(let row=0;row<6;row++){
    const d=.62+row*.44
    for(let i=0;i<86;i++){
      const t=-5.33+i*.125+rand()*.04,length=.35+rand()*.537
      k.line(0xb48a49,pos(t,5.12,d),pos(t,5.12-length,d),.004)
      for(let j=1;j<=6;j++){
        xyz.push(...pos(t,5.12-length*(j-rand()*.61)/6,d))
        colors.push(1,.36+rand()*.5,.045+rand()*.34)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const lights=new T.Points(geo,new T.PointsMaterial({vertexColors:true,size:.049,transparent:true,
    depthWrite:false,opacity:.94,blending:T.AdditiveBlending}))
  lights.name='二饭 · 一号门灯帘'
  k.group.add(lights)
}

// Two flights with a level rest and an open turn into the first slab.
function stairway({box:b,line,solid,group}){
  const {z,width,foot,steps,tread,run,rest,top}=s
  const y=balcony-plinth,amber=0xffbb29,rise=(balcony-s.base)/2
  const height=x=>stairRise(x)-plinth
  for(const start of [foot,foot-run-rest]){
    for(let i=0;i<steps;i++){
      const x=start-(i+.5)*tread,h=height(x-tread/2)
      b(stone,x,h-.126,z,tread,.25,width)
      b(0xd4cdbd,x+tread*.44,h-.022,z,.043,.049,width)
    }
    const mid=start-run/2
    b(cream,mid,height(mid)-.27,z,width,.29,Math.hypot(run,rise),half,Math.atan2(rise,run))
  }
  b(cream,foot-run-rest/2,height(foot-run)-.15,z,rest,.3,width)
  // Continuous yellow side walls with black coping across both slopes.
  const breaks=[foot,foot-run,top+run,top]
  const edge=breaks.map(x=>new T.Vector2(x,height(x)))
  const profile=new T.Shape([...edge.map(p=>new T.Vector2(p.x,p.y-.254)),
    ...edge.slice().reverse().map(p=>new T.Vector2(p.x,p.y+1))])
  const wall=new T.ExtrudeGeometry(profile,{depth:.19,bevelEnabled:false})
  const finish=new T.MeshLambertMaterial({color:amber})
  for(const side of [-1,1]){
    const pz=z+side*(width/2-.094)
    const cheek=new T.Mesh(wall,finish)
    cheek.position.z=pz-.095
    cheek.name='二饭 · 黄色楼梯侧墙'
    cheek.castShadow=cheek.receiveShadow=true
    group.add(cheek)
    const support=foot-run-rest/2,h=stairRise(support)-.27
    b(cream,support,h/2-plinth,pz,.412,h,.356)
    for(let i=1;i<breaks.length;i++){
      const a=breaks[i-1],e=breaks[i],rise=height(e)-height(a)
      b(black,(a+e)/2,height((a+e)/2)+1,pz,.22,.092,Math.hypot(a-e,rise)+.042,half,Math.atan2(rise,a-e))
      line(metal,[a,height(a)+1.13,pz],[e,height(e)+1.13,pz],.041)
      for(const x of [a,(a+e)/2])b(metal,x,height(x)+1.055,pz,.046,.152,.046)
    }
  }
  for(const [a,e] of [[[top,z+width/2],[top,north.edge]],[[top,north.edge],[north.outer,north.edge]],[[southEnd,31],[southEnd,33.96]]]){
    const len=Math.hypot(e[0]-a[0],e[1]-a[1]),n=Math.ceil(len/1.52)
    for(let i=0;i<=n;i++)b(jade,a[0]+(e[0]-a[0])*i/n,y+.611,a[1]+(e[1]-a[1])*i/n,.07,1.22,.07)
    for(let i=1;i<=4;i++)line(jade,[a[0],y+.302*i,a[1]],[e[0],y+.302*i,e[1]],.036)
  }
  // Leave a pedestrian radius before the first tread so the pavement
  // collider cannot stop a walker just short of the height transition.
  const low=foot-.35,high=top+3.5
  solid((low+high)/2,z,low-high,width)
}

// At the top a short landing turns south onto the covered north gallery.
// Leave its east end open so it joins the curved balcony without a seam.
function northGallery(k,displays){
  const {box:b,out,line,solid,sign}=k
  const {back,corner,edge,glass,outer}=north
  const y=balcony-plinth,end=s.z-s.width/2,roof=11.73
  const span=(color,x1,x2,y,h,z1,z2)=>out(color,(x1+x2)/2,y,(z1+z2)/2,x2-x1,h,z2-z1)
  // Extend only the landing beyond the rear wall of the service wing.
  span(cream,back,corner,y-.225,.45,end,-30)
  span(cream,corner-.12,corner+.12,y-.22,.57,end,edge)
  span(cream,back,corner,y-.35,.7,end,end+.17)
  span(0xd6d1c1,back-.18,back+.12,y+2.8,5.7,end,glass)
  span(0xe1dace,back,corner,y+1.27,2.54,end,end+.18)
  span(0xeaaa32,back,corner,y+.5,1,end+.18,end+.23)
  span(0xeee8da,back,back+.15,y+.85,1.7,end,edge)
  sign(back+.17,y+1.76,s.z,3.25,.88,half,'东二食堂 · 二楼','','#ac3325','#ffead0')
  sign(back+.17,y+1.056,s.z,2.43,.462,half,'←　用餐区入口','','#254946','#fff4dd')
  // A stepped canopy wraps the corner. Its fascia and square end pier
  // sit beside the flight rather than crossing the turning space.
  span(cream,back,corner,roof-.225,.45,end,-30)
  span(cream,corner,corner+1.1,roof-.225,.45,end,edge)
  span(cream,corner+1.1,corner+1.38,roof-.29,.58,end,edge)
  for(const h of [.3,.61,.94]){
    line(jade,[back,roof+h,end],[corner+1.24,roof+h,end],.04)
    line(jade,[corner+1.24,roof+h,end],[corner+1.24,roof+h,edge],.04)
    line(jade,[corner+1.24,roof+h,edge],[outer,roof+h,edge],.04)
  }
  for(const [start,stop,v] of [[back,corner+1.24,end],[corner+1.24,outer,edge]]){
    const count=Math.ceil((stop-start)/1.52)
    for(let i=0;i<=count;i++)b(jade,start+i*(stop-start)/count,roof+.48,v,.065,.98,.065)
  }
  for(let i=0;i<3;i++)b(jade,corner+1.24,roof+.48,end+i*(edge-end)/3,.065,.98,.065)
  out(cream,corner+.61,(y+roof)/2,edge+.18,.67,roof-y,.68)
  b(0x474e55,corner+.61,y+3.14,edge+.18,.7,2.55,.71)
  for(const level of [y,roof]){
    span(cream,corner,outer,level-.22,.62,edge-.09,edge+.13)
    span(0xf6edd8,corner,outer,level-.46,.11,edge-.12,edge+.14)
  }
  const bay=(33-back)/10
  for(let i=0;i<10;i++){
    const x=back+(i+.5)*bay
    if(i%2===0)b(lamp,x,roof-.5,edge+2,.19,.06,2.65)
    if(upperOpening(x,glass))continue
    upperWindow(k,x,glass,bay,Math.PI)
    displays.add('pane'+(i%6),x,y+2.7,glass-.09,bay,5.4,Math.PI)
    b(black,x-bay/2,y+2.7,glass-.13,.085,5.4,.12)
    for(const h of [1.35,2.7,4.05])b(black,x,y+h,glass-.13,bay,.084,.13)
  }
  // The first turn faces a fixed pane. Point to the actual open bays
  // on the left, with the arrow visible at eye level from the landing.
  b(jade,back+bay,y+1.85,glass-.226,2.92,.61,.069)
  sign(back+bay,y+1.85,glass-.265,2.85,.56,Math.PI,'←　二楼北门','','#254946','#fff4dd')
  solid((corner+33)/2,edge-.17,33-corner,.36)
  // The stall shutters and condensers sit below the return, left of the foot.
  for(const x of [18,23,28]){
    out(0x464140,x,2.22,edge-.23,4.67,4.83,.12)
    for(let i=0;i<24;i++)b(0x685f54,x,.05+.18*i,edge-.32,4.59,.055,.1)
  }
  for(const x of [31.25,32.36]){
    for(let j=0;j<3;j++){
      const h=.22+j*1.08
      b(0xe7e3d8,x,h,edge-.62,1.06,.98,.74)
      b(0x6a7273,x,h,edge-1,.78,.73,.04)
      for(let i=-3;i<=3;i++)b(metal,x,h+i*.1,edge-1.04,.78,.034,.04)
    }
    solid(x,edge-.62,1.06,.82)
  }
}

function plaza(k,displays){
  const {box:b,solid,group}=k,rand=randomSource(317)
  const lot=new T.Group(),bikes=[],ground=.043-plinth
  lot.name='二饭 · 非机动车停放区'
  lot.position.y=ground;group.add(lot)
  k.floor([[southEnd,20],[20,20],[20,-35],[40.8,-35],[40.8,39],[34,44],[southEnd,44]],ground-.004,'#d9cdbb')
  function row(x,z,n,east=false){
    const pos=(i,d)=>east?[x+d,z+i]:[x+i,z+d]
    const mark=(i,d,w,l,color)=>{
      const [u,v]=pos(i,d)
      b(color,u,ground+.009,v,east?l:w,.016,east?w:l)
    }
    for(let i=0;i<=n;i++){
      mark(i-.5,0,.039,2.125,0xfbfbdf)
      if(i===n||rand()<.12)continue
      const [u,v]=pos(i+rand()*.16-.08,rand()*.32-.16)
      bikes.push({x:u,z:v,yaw:(east?0:half)+(rand()-.5)*.37+(rand()<.23?Math.PI:0),blue:rand()<.27})
    }
    const [u,v]=pos((n-1)/2,0)
    k.parkedSolid('bike',u,v,east?1.93:n-.18,east?n-.18:1.93)
    mark((n-1)/2,1.06,n,.061,0xf6cc71)
    mark((n-1)/2,-1.06,n,.061,0xf6cc71)
  }
  row(37.6,-10,13,true);row(37.6,16,11,true)
  for(const z of [37.47,41.08]){
    row(-8,z,19)
  }
  const trees=[[-27,22,10],[-34,27,11],[-20,30,9],[-10,39,9],[32,41,11],[37.6,30,9]]
  for(const [x,z] of trees){
    b(0xa99d8e,x,ground+.15,z,3.5,.305,3.5)
    b(0x698042,x,ground+.312,z,3.2,.018,3.2)
    solid(x,z,3.5,3.5)
  }
  for(const x of [14.5,17.1]){
    b(0x914d3a,x,ground+1.15,40.57,2.61,1.89,.137)
    b(0x914d3a,x,ground+1,40.57,.14,2,.132)
    displays.add('notice',x,ground+1.3,40.65,2.39,1.34)
  }
  solid(15.8,40.57,5.22,.17)
  if(typeof document!=='undefined'){
    buildTrees(group,trees.map(([x,z,h],i)=>({x,z,h,y:ground,seed:289+i})))
  }
  buildProps(lot,{bikes})
  for(const mesh of lot.children)mesh.castShadow=false
  return p=>{lot.visible=p.zone==='erfan'||(!p.aerial||p.y<72)&&Math.abs(p.x-diningX)<99&&Math.abs(p.z-diningZ)<99}
}

export function buildDiningFront(k,displays){
  const entrances=diningDoors.map(door=>entrance(k,displays,door))
  stairway(k)
  northGallery(k,displays)
  // Exterior louvres and air conditioners flanking the east lobby.
  for(const z of [-23.4,-3.8]){
    for(let i=0;i<35;i++)k.box(black,33.3,2.69+i*.07,z,.152,.041,3.5)
    for(const y of [.078,1.188]){
      k.box(0xe3e0d2,33.72,y,z,1.18,1.093,1.17)
      k.cyl(0x646963,34.32,y,z,.81,.06,.81,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),half))
      for(let i=-4;i<=4;i++)k.box(metal,34.37,y+i*.088,z,.049,.022,.866)
    }
    k.solid(33.72,z,1.32,1.21)
  }
  return {prepare:plaza(k,displays),blocked:(x,z,r)=>entrances.some(test=>test(x,z,r))}
}
