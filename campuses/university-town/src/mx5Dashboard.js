import * as T from 'three'
import {node,parts,patch,series,finish} from './vehicleParts.js'
import {spline,bead,finishTrim,interiorColors} from './cabinTrim.js'
import {engineTone} from './engineSound.js'

const {PI,cos,sin,abs}=Math
const {lerp,smoothstep}=T.MathUtils
const black=0x08090b,ink=0x181a1e,slate=0x262a30,steel=0x72767b,silver=0xc6cacf,cream=0xf4e9d7
const driver=-.342,tilt=-.28
function hoop(batch,c,x,y,z,r,t,rot=[0,0,0]){
  batch.add(new T.TorusGeometry(r,t,8,48),c,x,y,z,rot)
}
function text(c,str,x,y,h,col='#edeff3',max=512){
  c.textAlign='center';c.textBaseline='middle'
  c.font='500 '+h+'px Arial, "PingFang SC", sans-serif'
  c.fillStyle=col;c.fillText(str,x,y,max)
}
function circle(c,x,y,r,col,t){
  c.beginPath();c.arc(x,y,r,0,2*PI)
  if(t){c.lineWidth=t;c.strokeStyle=col;c.stroke()}
  else{c.fillStyle=col;c.fill()}
}
function segment(c,color,width,...points){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath()
  for(const point of points)c.lineTo(...point)
  c.stroke()
}

// All markings sit on their own physical faces, including in the exterior view.
function label(parent,name,pos,rot,w,h,draw,round=false){
  const geometry=round?new T.CircleGeometry(w/2,64):new T.PlaneGeometry(w,h)
  const mat=new T.MeshBasicMaterial({color:0x111318,toneMapped:false})
  const mesh=new T.Mesh(geometry,mat)
  mesh.name=name;mesh.position.set(...pos);mesh.rotation.set(...rot);parent.add(mesh)
  if(typeof document==='undefined')return ()=>{}
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=Math.round(512*h/w)
  const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  mat.map=map;mat.color.set(0xffffff)
  function update(...args){
    c.save();draw(c,canvas.height,...args);c.restore()
    map.needsUpdate=true
  }
  update()
  return update
}

function scale(c,rpm,start,sweep){
  const max=rpm?8:13
  c.fillStyle='#0c0e14';c.fillRect(0,0,512,512)
  c.translate(256,256)
  for(let i=0;i<=max*5;i++){
    const a=start+sweep*i/(max*5),major=i%5===0
    const red=rpm&&i>=34,col=red?'#ee4649':'#dee1de'
    const p=r=>[r*cos(a),r*sin(a)]
    segment(c,col,major?4:1.7,p(237),p(major?209:225))
    if(major)text(c,i/5*(rpm?1:20),...p(178),rpm?40:29,col)
  }
  if(rpm){
    c.strokeStyle='#b91f2b';c.lineWidth=13;c.beginPath()
    c.arc(0,0,244,start+sweep*.85,start+sweep);c.stroke()
    text(c,'×1000 r/min',103,45,18,'#d2d3d0')
  }else text(c,'km/h',0,105,24)
  const glow=c.createLinearGradient(-190,-210,130,200)
  glow.addColorStop(0,'#9fb2db30');glow.addColorStop(.55,'#211d2200');glow.addColorStop(1,'#5a19252a')
  c.fillStyle=glow;c.fillRect(-256,-256,512,512)
}

function dial(pod,casing,metal,x,y,r,rpm){
  const name=rpm?'转速表':'车速表'
  const mount=node(pod,name,x,y,rpm?.004:0)
  const h=mount.position.z,start=.63*PI,sweep=1.74*PI
  casing.line(black,[x,y,-.018],[x,y,h-.001],r+.009,r+.005,48)
  hoop(metal,silver,x,y,h+.001,r+.0015,.0018)
  hoop(casing,ink,x,y,h+.002,r-.0006,.0008)
  label(mount,'MX-5 · '+name+'盘',[0,0,0],[0,0,0],2*r,2*r,c=>scale(c,rpm,start,sweep),true)
  const hand=parts(mount,name+'指针')
  hand.line(0xfff6e8,[-.009,0,.002],[r*.94,0,.002],.0016,.00045,8)
  hand.line(black,[0,0,.003],[0,0,.007],.008,.006,20)
  hand.line(slate,[0,0,.007],[0,0,.0075],.005,.005,20)
  const needle=hand.finish()
  return value=>{needle.rotation.z=-start-sweep*Math.min(1,value/(rpm?8000:260))}
}

function cluster(cab,soft,studio){
  const pod=node(cab,'MX-5 · 三圆仪表',driver,.724,-.219)
  pod.rotation.x=tilt
  const d=parts(pod,'MX-5 · 仪表遮光罩'),m=parts(pod,'MX-5 · 镀铬表圈',.68)
  const edge=spline([[-.202,-.065,0],[-.198,.002,0],[-.144,.066,0],[-.072,.092,0],
    [0,.096,0],[.068,.086,0],[.142,.052,0],[.177,-.012,0],[.18,-.067,0]])
  const profile=[[.953,-.17],[1.045,-.095],[1.073,-.027],[1.053,.02],[1.037,.029],[1,.031],[.99,.022],[.99,-.016]]
  patch(d,ink,52,profile.length-1,(u,v)=>{
    const {x,y}=edge.getPoint(u),[k,z]=profile[Math.round(v*(profile.length-1))]
    return [x*k,(y+.064)*k-.064,z]
  })
  patch(d,black,52,1,(u,v)=>{
    const {x,y}=edge.getPoint(u)
    return [v?x:.83*x,v?y:-.083,-.011]
  })
  const shelf=spline([[0,-.063,-.025],[0,-.064,.014],[0,-.071,.033],
    [0,-.081,.035],[0,-.088,.022],[0,-.09,-.012]])
  patch(d,ink,44,12,(u,v)=>{
    const {y,z}=shelf.getPoint(v),side=smoothstep(abs(2*u-1),.76,1)
    return [lerp(-.2,.176,u),lerp(y,-.064,side),lerp(z,-.011,side)]
  })
  const tach=dial(pod,d,m,-.037,.011,.059,true),speedo=dial(pod,d,m,.068,-.003,.042,false)
  d.line(black,[-.141,-.01,-.017],[-.141,-.01,-.001],.048,.045,48)
  hoop(m,steel,-.141,-.01,0,.043,.0016)
  const info=label(pod,'MX-5 · 行车信息',[-.141,-.01,0],[0,0,0],.083,.083,(c,h,speed=0,gear='P')=>{
    c.fillStyle='#11151a';c.fillRect(0,0,512,h)
    text(c,gear,256,126,45)
    text(c,String(speed),237,237,87)
    text(c,'km/h',343,254,27)
    text(c,'28 °C',165,358,29,'#b3b9bd')
    text(c,'532 km',338,358,29,'#b3b9bd')
    for(let i=0;i<=14;i++){
      const a=PI*.98+PI*1.04*i/14
      segment(c,i===0?'#ee5b53':'#b9c8c6',4,[256+203*cos(a),256+203*sin(a)],[256+217*cos(a),256+217*sin(a)])
    }
    segment(c,'#485059',3,[88,312],[425,312])
    text(c,'E    ▰▰▰▰▰▰▰     F',251,406,21,'#c6c7c3')
  },true)
  label(pod,'MX-5 · 制动指示灯',[.001,.026,.006],[0,0,0],.012,.012,c=>{
    c.fillStyle='#101117';c.fillRect(0,0,512,512)
    circle(c,256,256,190,'#ff2347',35)
    text(c,'!',256,265,337,'#ff2347')
  },true)
  const lamp=pod.getObjectByName('MX-5 · 制动指示灯')
  finishTrim(d,.61,.23,'outgoingLight*=.49;')
  finish(m).material.roughness=.22
  soft.box(ink,driver,.642,-.244,.172,.065,.118,.026)
  let ratio=0,lastSpeed,lastGear
  return ({speed=0,thrust=0,braking,reversing})=>{
    const gear=reversing?'R':speed<.01?'P':'D',kmh=Math.round(speed*3.6)
    const tone=engineTone({car:'mx5',gear,braking,speed,thrust},thrust>0?1:0,ratio)
    ratio=tone.ratio
    tach(studio&&!speed?0:tone.rpm);speedo(speed*3.6)
    lamp.visible=!!braking||gear==='P'
    if(lastSpeed!==kmh||lastGear!==gear){
      info(kmh,gear);lastSpeed=kmh;lastGear=gear
    }
  }
}

// Wing-shaped pad with a stitched leather return beneath the vent rail.
function dashShell(soft,hide){
  patch(soft,ink,44,4,(u,v)=>{
    const x=2*u-1,foot=-.658+.099*x*x
    return [.678*x,.811-.006*x*x-.02*v**5,lerp(foot,-.552,v)]
  })
  const wrap=x=>.049*(x/.66)**2
  const shape=spline([[0,.784,-.59],[0,.801,-.58],[0,.792,-.559],[0,.793,-.449],
    [0,.785,-.343],[0,.77,-.266],[0,.752,-.224],[0,.715,-.207],[0,.688,-.219],[0,.677,-.273]])
  patch(soft,slate,82,32,(u,v)=>{
    const x=(2*u-1)*.683,{y,z}=shape.getPoint(v)
    const recess=.065*(1-smoothstep(abs(x-driver),.152,.214))*smoothstep(v,.39,.62)
    return [x,y-(.006+.012*smoothstep(v,.2,.5))*(x/.69)**4,z-wrap(x)*smoothstep(v,.24,.62)-recess]
  })
  const lower=spline([[0,.695,-.277],[0,.681,-.22],[0,.66,-.212],[0,.601,-.223],
    [0,.564,-.259],[0,.537,-.334],[0,.519,-.46],[0,.466,-.537]])
  const lowerAt=(x,v)=>{
    const {y,z}=lower.getPoint(v)
    const consoleRise=smoothstep(.228-abs(x),0,.115)
    const driverPad=.058*smoothstep(-x,.178,.274)*smoothstep(v,.215,.436)
    return [x,y-.019*(x/.69)**4-.08*consoleRise*smoothstep(v,.22,.84),z-wrap(x)+driverPad+.035*consoleRise*smoothstep(v,.15,.48)]
  }
  patch(hide,cream,86,28,(u,v)=>lowerAt(.672*(u*2-1),v))
  for(const s of [-1,1]){
    const seam=t=>{
      const [x,y,z]=lowerAt(s*lerp(.136,.64,t),.39)
      return [x,y,z+.001]
    }
    bead(hide,0xc3ae92,series(18,seam),.0014)
    for(const row of [-1,1])for(let i=0;i<60;i++)patch(hide,0xfff9e8,1,1,(u,v)=>{
      const [x,y,z]=seam((i+u*.62)/60)
      return [x,y+row*.0033+.0011*v,z+.0015*row+.001]
    })
    soft.box(black,s*.316,.794,-.478,.304,.003,.017,.0015)
    for(let i=-1;i<=1;i++)soft.box(0x383a3d,s*.316,.796,-.478+i*.005,.299,.001,.0014)
    // Triangular side demisters at the foot of each A pillar.
    for(let i=0;i<6;i++)soft.box(black,s*(.603+.002*i),.779,-.394+.009*i,.069-.009*i,.002,.006,0,[.06,s*.24,-s*.04])
  }
}

// Three chrome turbine outlets, with concentric sockets and radial vanes.
function vent(soft,metal,x,y,z){
  const p=(dx,dy,dz)=>[x+dx,y+dy*cos(tilt)-dz*sin(tilt),z+dy*sin(tilt)+dz*cos(tilt)]
  const axis=[tilt,0,0]
  soft.line(ink,p(0,0,-.068),p(0,0,0),.058,.054,44)
  metal.line(0xe7eaee,p(0,0,0),p(0,0,.007),.053,.05,44)
  hoop(metal,0xf1f3f6,...p(0,0,.007),.048,.0039,axis)
  soft.line(black,p(0,0,.007),p(0,0,.009),.046,.044,44)
  hoop(soft,0x22252a,...p(0,0,.01),.042,.002,axis)
  for(let j=0;j<5;j++){
    patch(soft,0x4a4d53,6,2,(u,v)=>{
      const r=.008+u*.033,a=2*PI*j/5+.5*u+.18*v
      return p(r*cos(a),r*sin(a),.01+.008*(1-u)+.004*v)
    })
  }
  soft.line(slate,p(0,0,.01),p(0,0,.026),.013,.011,32)
  hoop(metal,0xe3e6e9,...p(0,0,.026),.011,.0014,axis)
  soft.line(ink,p(0,0,.026),p(0,0,.027),.0088,.009,20)
}

function switchGear(cab,soft,metal){
  // Light and wiper stalks flank the column, fixed as the rim turns.
  for(const s of [-1,1]){
    const loc=(r,dy=0,dz=0)=>[driver+s*r,.687+r*.23+dy,-.107+.091*r+dz]
    soft.line(black,loc(.028),loc(.197),.014,.011,20)
    soft.line(ink,loc(.114),loc(.188),.016,.017,24)
    soft.line(0x121419,loc(.188),loc(.199),.017,.014,24)
    for(const d of [.127,.15,.183])soft.line(black,loc(d),loc(d+.002),.0167,.0168,24)
    label(cab,s<0?'灯光拨杆':'雨刷拨杆',loc(.148,.008,.014),[-.45,0,s*.224],.051,.012,(c,h)=>{
      c.fillStyle='#15171a';c.fillRect(0,0,512,h)
      text(c,s<0?'◀   AUTO    ☼':'OFF    AUTO    ▸',256,h/2,55)
    })
  }
  const switches=node(cab,'MX-5 · 驾驶辅助开关',-.558,.577,-.188)
  switches.rotation.x=-.26
  const row=parts(switches,'MX-5 · 按键组')
  row.box(0x928575,0,0,-.008,.122,.061,.024,.007)
  row.box(black,0,0,.003,.114,.056,.009,.004)
  for(let j=0;j<2;j++)for(let i=-1;i<=1;i++)row.box(ink,i*.036,.013-j*.026,.008,.034,.024,.004,.001)
  finish(row).material.roughness=.65
  label(switches,'MX-5 · 驾驶辅助按键',[0,0,.0102],[0,0,0],.106,.048,(c,h)=>{
    c.clearRect(0,0,512,h)
    for(const [x,y,s] of [[80,54,'DSC OFF'],[432,47,'i-stop'],[432,80,'OFF'],[80,174,'P   )))'],[432,172,'◿  ◺']])
      text(c,s,x,y,29,'#eff1ed')
  })
  switches.getObjectByName('MX-5 · 驾驶辅助按键').material.alphaTest=.31
  const x=-.139,y=.603,z=-.166
  soft.line(black,[x,y,z-.064],[x,y,z],.024,.023,32)
  hoop(metal,silver,x,y,z,.021,.002)
  label(cab,'启动按钮',[x,y,z+.001],[0,0,0],.039,.039,c=>{
    c.fillStyle='#141519';c.fillRect(0,0,512,512)
    segment(c,'#ff6827',25,[209,99],[303,99])
    for(const [s,y] of [['START',185],['STOP',263],['ENGINE',341]])text(c,s,256,y,67)
  },true)
  for(let i=0;i<3;i++)soft.box(black,x-.02,.554+i*.005,z-.034,.024,.002,.004)
}

export function mx5Dashboard(cab,soft,metal,studio){
  const hide=parts(cab,'MX-5 · 仪表台下沿',.02)
  dashShell(soft,hide)
  const vents=parts(cab,'MX-5 · 黑色涡轮风口',.12)
  for(const x of [-.603,.596,-.089])vent(vents,metal,x,.711,abs(x)>.5?-.217:-.186)
  finishTrim(vents,.47,.1,`
    float vane=smoothstep(.022,.053,vColor.r);
    outgoingLight*=.14+.36*vane;
  `)
  switchGear(cab,soft,metal)
  airRail(cab)
  const phone=phoneMount(cab),wood=climate(cab,hide)
  const gauges=cluster(cab,soft,studio),screen=display(cab,soft,metal)
  const leather=finishTrim(hide,.71,.27,`
    vec3 p=localTrim;
    float grain=fract(52.982*fract(dot(floor(p*1500.),vec3(.06711,.00584,.09552))));
    float shade=.34+.27*smoothstep(.5,.63,p.y);
    shade*=1.-.18*smoothstep(.64,.69,p.y)-.21*smoothstep(.53,.66,abs(p.x));
    shade*=.76+.24*smoothstep(.04,.23,abs(p.x));
    outgoingLight*=shade*(.94+.12*grain);
  `)
  const color=interiorColors(leather,[[cream,0x884b41],[0xc3ae92,0x65342c],[0xfff9e8,0xd5ad98]])
  let ivory=false,track
  function animate(state){
    gauges(state)
    track=state.music
    screen(track,ivory)
  }
  animate.setInterior=value=>{
    color(value)
    ivory=value==='ivory'
    phone.visible=wood.visible=ivory
    screen(track,ivory)
  }
  animate.setInterior('tan')
  return animate
}

function radio(c,h,title,time){
  const bg=c.createLinearGradient(0,0,0,h)
  bg.addColorStop(0,'#18181d');bg.addColorStop(.6,'#14151a');bg.addColorStop(1,'#0d0e13')
  c.fillStyle=bg;c.fillRect(0,0,512,h)
  const fg='#d0cfd2'
  segment(c,fg,2,[13,31],[22,21],[31,31],[29,31],[29,37],[15,37],[15,31],[13,31])
  text(c,title?'♫  USB':'♫  FM',78,30,21,fg)
  text(c,time,463,30,21,fg)
  if(title)text(c,title,256,105,27,'#e7e8ee',438)
  else text(c,'92.9',78,67,24,'#b9babe')
  segment(c,'#2d3038',1,[15,h-63],[497,h-63])
  const glow=c.createRadialGradient(39,h-22,0,39,h-22,36)
  glow.addColorStop(0,'#8e241d');glow.addColorStop(1,'#71181000')
  circle(c,39,h-22,36,glow)
  const icons=['♫','☆','≡','◀◀','▷','▶▶','FM','⌁']
  icons.forEach((s,i)=>text(c,s,39+62*i,h-34,18,i?'#aaacb0':'white'))
}

function menu(c,h,title='',time='',ivory){
  if(!ivory)return radio(c,h,title,time)
  const fill=c.createLinearGradient(0,0,0,h)
  fill.addColorStop(0,'#1b1924');fill.addColorStop(.56,'#2a2229');fill.addColorStop(1,'#080c12')
  c.fillStyle=fill;c.fillRect(0,0,512,h)
  text(c,time,461,21,20)
  const active=title?1:2
  for(let i=0;i<5;i++){
    const x=256+104*(i-2),y=h*.49+15*(i-2)**2,r=i===2?52:40
    const lit=active===i,col=lit?'#fff2e1':'#bec5cb'
    const glow=c.createRadialGradient(x,y,0,x,y,r*1.57)
    glow.addColorStop(0,lit?'#aa191e':'#343b41')
    glow.addColorStop(1,lit?'#cf171100':'#20222600')
    circle(c,x,y,r*1.57,glow)
    circle(c,x,y,r,lit?'#d24a42':'#54595d',2)
    circle(c,x,y,r-4,lit?'#49171c':'#13151b')
    c.beginPath();c.arc(x,y,r-3,3.37,5.74)
    c.lineWidth=2;c.strokeStyle=col;c.stroke()
    if(i===2){
      segment(c,col,3,[x-18,y-17],[x+18,y-17],[x+18,y+13],[x+2,y+13],[x-11,y+22],[x-11,y+13],[x-18,y+13],[x-18,y-17])
      segment(c,col,4,[x-7,y-6],[x+5,y+6])
      circle(c,x-7,y-6,4,col);circle(c,x+5,y+6,4,col)
    }else text(c,['◩','♫','','➤','⚙'][i],x,y,36,col)
  }
  text(c,title||'通信',256,h-44,22,'#dedcdf',330)
  segment(c,'#5b1e23',1,[10,36],[502,36])
}

function display(cab,soft,metal){
  const unit=node(cab,'MX-5 · 悬浮中控屏',.032,.843,-.244)
  unit.rotation.set(-.13,-.094,0,'YXZ')
  const casework=parts(unit,'MX-5 · 中控屏包边',.34)
  casework.box(slate,0,0,-.016,.218,.134,.042,.012)
  casework.box(steel,0,0,-.003,.216,.131,.021,.009)
  casework.box(black,0,0,.002,.215,.13,.015,.007)
  finishTrim(casework,.29,.46,'outgoingLight*=.67;')
  const update=label(unit,'MX-5 · 信息娱乐系统',[0,0,.0098],[0,0,0],.196,.112,menu)
  soft.box(ink,.032,.762,-.262,.246,.035,.101,.014)
  soft.box(black,.032,.762,-.221,.237,.024,.046,.009)
  metal.box(steel,.032,.758,-.197,.229,.003,.006,.001)
  // The upper pad wraps around the sides of the recessed screen base.
  for(const s of [-1,1])bead(soft,ink,
    [[.032+s*.177,.7,-.224],[.032+s*.168,.743,-.231],
      [.032+s*.151,.775,-.28],[.032+s*.131,.788,-.348]],.0021)
  let lastTitle,lastMinute,lastIvory
  return (music,ivory)=>{
    const minute=Math.floor(Date.now()/60000)
    if(lastTitle===music&&minute===lastMinute&&lastIvory===ivory)return
    lastTitle=music;lastMinute=minute;lastIvory=ivory
    update(music,new Date().toTimeString().slice(0,5),ivory)
  }
}

function phoneMount(cab){
  const phone=node(cab,'MX-5 · 手机支架',.175,.729,-.144)
  phone.rotation.set(-.18,-.44,0,'YXZ')
  const back=parts(phone,'MX-5 · 夹臂与碳纹背板')
  back.line(black,[-.055,-.01,-.074],[0,0,0],.018,.012)
  back.box(ink,0,0,0,.091,.147,.025,.012)
  back.box(0x343639,0,0,.011,.085,.142,.012,.006)
  back.box(black,0,0,.016,.081,.137,.011,.005)
  label(phone,'MX-5 · 防滑垫',[0,0,.022],[0,0,0],.075,.126,(c,h)=>{
    c.fillStyle='#1d2026';c.fillRect(0,0,512,h)
    for(let i=-850;i<520;i+=22){
      segment(c,'#34363b',8,[i,0],[i+h,h])
      segment(c,'#17191d',7,[i+8,0],[i+h+8,h])
    }
    c.fillStyle='#101317';c.fillRect(117,66,278,48)
    text(c,'UNBREAKABLE',256,90,29)
  })
  for(const s of [-1,1]){
    back.box(slate,s*.046,.011,.007,.016,.042,.014,.004)
    back.box(black,s*.052,.011,.022,.011,.046,.039,.005)
    back.box(steel,s*.055,.011,.025,.008,.042,.02,.003)
    back.box(ink,s*.023,-.071,.021,.018,.012,.037,.004)
  }
  finishTrim(back,.51,.39,'outgoingLight*=.63;')
  return phone
}

function airRail(cab){
  const rail=node(cab,'MX-5 · 中央出风口',.073,.721,-.194)
  rail.rotation.x=tilt
  const r=parts(rail,'MX-5 · 水平风叶与双闪开关',.2)
  r.box(black,0,0,-.018,.221,.048,.063,.021)
  const lip=spline([[-.114,.023,-.007],[-.104,.025,.015],[.077,.025,.015],
    [.099,.017,.013],[.122,-.009,.004],[.119,-.017,.005],
    [.102,-.019,.014],[-.104,-.022,.014],[-.114,-.02,-.006]],true)
  patch(r,black,64,4,(u,v)=>{
    const p=lip.getPoint(u)
    return [p.x*(1+.1*v),p.y*(1+.38*v),p.z+.004-.033*v*v]
  })
  bead(r,steel,series(36,u=>lip.getPoint(u).toArray()),.0014)
  r.box(steel,0,0,.009,.215,.043,.016,.008)
  r.box(0x060709,0,0,.012,.21,.039,.018,.009)
  for(let i=-1;i<=1;i++)r.box(slate,.031,i*.009,.023,.128,.002,.009)
  r.box(ink,.027,0,.028,.037,.011,.012,.004)
  r.box(steel,.027,.002,.034,.031,.002,.002)
  r.box(0x3c3d40,-.068,0,.019,.053,.032,.014,.004)
  for(const n of [.007,.009]){
    const a=[-.068,.87*n,.027],b=[-.068-n,-.81*n,.027],c=[-.068+n,-.81*n,.027]
    r.line(0xd52c2d,a,b,.0007);r.line(0xd52c2d,b,c,.0007);r.line(0xd52c2d,c,a,.0007)
  }
  finishTrim(r,.29,.41,'outgoingLight*=.49;')
}

function climateFace(c,h,i){
  c.fillStyle='#14171a';c.fillRect(0,0,512,512)
  circle(c,256,256,232,'#505459',4)
  for(let j=0;j<=8;j++){
    const a=PI*(.76+1.48*j/8),color=i?('#eeeae1'):(j<4?'#51a2ec':j>4?'#fb6654':'#e8e7df')
    segment(c,color,j%2?4:8,[256+204*cos(a),256+204*sin(a)],[256+181*cos(a),256+181*sin(a)])
    if(!(j%2)){
      const labels=[[16,20,24,28,32],[0,1,2,3,4],['↗','↗↘','↘','◡','≋']]
      text(c,labels[i][j/2],256+149*cos(a),256+149*sin(a),39)
    }
  }
  text(c,['A/C','AUTO','MODE'][i],256,260,45)
  segment(c,'#ff8f22',14,[214,438],[298,438])
}

function climate(cab,hide){
  const unit=node(cab,'MX-5 · 空调面板',.007,.568,-.194)
  unit.rotation.x=-.237
  const face=parts(unit,'MX-5 · 空调与充电接口')
  const metal=parts(unit,'MX-5 · 镀铬温控旋钮',.6)
  const wood=parts(unit,'MX-5 · 桃木饰板',.1)
  hide.box(cream,.007,.563,-.255,.262,.12,.15,.046,[-.237,0,0])
  face.box(black,0,0,.001,.237,.089,.04,.017)
  wood.box(0xa54b1b,0,0,.012,.232,.085,.025,.012)
  for(let i=0;i<3;i++){
    const x=(i-1)*.075
    const disc=(batch,color,start,end,r,r2=r)=>batch.line(color,[x,0,start],[x,0,end],r,r2,42)
    disc(face,black,.02,.028,.034)
    disc(metal,steel,.028,.042,.033,.032)
    hoop(metal,silver,x,0,.042,.03,.002)
    disc(face,ink,.042,.044,.028)
    for(let j=0;j<40;j++){
      const a=j*PI/20
      metal.line(0x898b8f,[x+.033*cos(a),.033*sin(a),.03],[x+.032*cos(a),.032*sin(a),.04],.00065,.00065,4)
    }
    label(unit,['温度','风量','风向'][i]+'旋钮',[x,0,.0444],[0,0,0],.055,.055,(c,h)=>climateFace(c,h,i),true)
  }
  face.box(ink,0,-.096,-.027,.214,.106,.101,.015)
  face.box(black,0,-.071,.018,.209,.036,.018,.006)
  for(let i=-2;i<=2;i++){
    const x=.039*i
    face.box(slate,x,-.07,.026,.037,.029,.009,.003)
    if(i>0){
      // Seat-heater pictograms on the two right-hand buttons.
      face.line(silver,[x-.005,-.074,.031],[x+.003,-.074,.031],.00092)
      face.line(silver,[x+.003,-.074,.031],[x+.007,-.065,.031],.001)
      for(const dx of [-.004,0])face.line(silver,[x+dx,-.071,.031],[x+dx,-.067,.031],.00065)
    }else if(i===-2){
      metal.box(silver,x,-.07,.031,.023,.004,.002,.0008)
      face.box(steel,x,-.077,.031,.014,.001,.001)
    }else face.box(i===0?steel:0xd5752a,x,-.067,.031,.008,.002,.001)
  }
  wood.box(0x873b16,.032,-.116,.023,.105,.047,.012,.004)
  face.box(black,.01,-.116,.029,.043,.032,.008,.002)
  for(const y of [-.123,-.108]){
    metal.box(steel,.056,y,.029,.026,.011,.006,.001)
    face.box(black,.056,y,.033,.023,.009,.004)
  }
  wood.box(black,.056,-.123,.043,.021,.01,.021,.002)
  bead(wood,black,[[.056,-.123,.048],[.056,-.127,.079],[.049,-.155,.112],[.074,-.189,.116]],.003)
  finishTrim(face,.63,.35,'outgoingLight*=.56;')
  finishTrim(metal,.26,.72,'outgoingLight*=.87;')
  return finishTrim(wood,.22,.65,`
    vec3 p=localTrim;
    float streak=1530.*p.y+4.6*sin(42.*p.x+29.*p.y)+1.3*sin(97.*p.x);
    float grain=sin(streak)+.5*sin(streak*2.89)+.2*sin(streak*5.71);
    outgoingLight*=.88+.18*grain;
  `)
}
