import * as T from 'three'
import {node,parts,patch,finish} from './vehicleParts.js'
import {wheelSticker} from './fsaeHonours.js'
import {bead,spline} from './cabinTrim.js'

const black=0x0d0e11,graphite=0x202227,steel=0x636770,silver=0xc4c9ce
const red=0xca1826,white=0xeceff3,gold=0xf4b626
const {PI,cos,sin}=Math
const V=(...xyz)=>new T.Vector3(...xyz)
function detail(batch,color,x,y,z,w,h,d,rotation){
  batch.add(new T.SphereGeometry(.5,10,6).scale(w,h,d),color,x,y,z,rotation)
}

function rollHoop(frame,trim){
  // Straight uprights meet a single bent tube above the driver's helmet.
  const top=[]
  for(let i=0;i<=12;i++){
    const a=PI*i/12
    top.push([.092*cos(a),1.188+.092*sin(a),.29])
  }
  bead(frame,graphite,top,.015)
  frame.line(black,[-.093,1.19,.29],[.093,1.19,.29],.01)
  frame.box(black,0,1.204,.29,.109,.044,.054,.012)
  frame.box(graphite,0,.843,.341,.172,.295,.078,.032,[-.079,0,0])
  frame.box(black,0,.857,.314,.158,.253,.072,.03,[-.079,0,0])
  for(const s of [-1,1]){
    const leg=t=>[s*(.186-.094*t),.46+.728*t,.29]
    frame.line(graphite,leg(0),leg(1),.015,.015,14)
    frame.line(black,leg(.19),leg(.445),.025)
    frame.line(steel,leg(.19),leg(.201),.0256)
    frame.line(graphite,leg(.935),[.2*s,.42,.82],.013)
    frame.line(steel,[s*.166,.575,.29],[s*.169,.558,.29],.024)
    frame.line(black,[.112*s,.767,.306],[.22*s,.39,.39],.012)
    frame.box(graphite,.188*s,.672,.31,.06,.168,.106,.005)
    frame.box(steel,.188*s,.608,.31,.066,.012,.108)
    // High voltage warning on the side of the insulated control box.
    const triangle=new T.BufferGeometry().setFromPoints([V(0,.724,.311),V(0,.693,.29),V(0,.693,.332)])
    triangle.computeVertexNormals()
    trim.add(triangle,gold,.219*s,0,0)
    trim.line(black,[.22*s,.712,.311],[.22*s,.702,.311],.0021)
    detail(trim,black,.22*s,.698,.311,.003,.003,.003)
    for(const z of [.272,.348])frame.line(silver,[s*.218,.608,z],[s*.224,.608,z],.004,.004,6)
    bead(frame,black,[[s*.08,.762,.332],[s*.115,.7,.378],[s*.14,.54,.399]],.005)
  }
  frame.line(black,[-.16,.713,.305],[.16,.713,.305],.014)
}

function seat(frame,occupied){
  frame.box(black,0,.149,-.015,.379,.078,.451,.038)
  frame.box(graphite,0,.439,.206,.335,.571,.075,.035,[.36,0,0])
  // Bucket seat bolsters and twin harness slots.
  for(const s of [-1,1]){
    frame.box(black,s*.17,.408,.135,.055,.519,.152,.026,[.36,0,-s*.038])
    frame.box(black,s*.17,.221,-.103,.063,.135,.271,.03)
    frame.box(steel,s*.088,.629,.235,.087,.038,.019,.008,[.36,0,0])
    frame.box(black,s*.088,.629,.229,.078,.029,.021,.008,[.36,0,0])
    if(!occupied){
      const belt=spline([[s*.088,.629,.227],[s*.091,.614,.211],[s*.079,.427,.133],
        [s*.108,.232,.061],[s*.046,.195,-.014]])
      patch(frame,red,20,1,(u,v)=>{
        const {x,y,z}=belt.getPoint(u)
        return [x+.048*(v-.5),y,z]
      })
      frame.box(steel,s*.086,.493,.157,.055,.027,.009,.003,[.36,0,0])
      frame.box(silver,s*.047,.193,-.014,.054,.012,.037,.003)
    }
  }
  if(!occupied)frame.line(black,[0,.182,-.015],[0,.205,-.015],.031)
}

// A single live LCD. Upload a new frame only when a displayed value changes.
function telemetry(wheel){
  const mat=new T.MeshBasicMaterial({color:black,toneMapped:false})
  const lcd=new T.Mesh(new T.PlaneGeometry(.126,.067),mat)
  lcd.position.set(0,.013,.0165)
  lcd.name='FSAE · 车速与挡位'
  wheel.add(lcd)
  if(typeof document==='undefined')return ()=>{}
  const canvas=document.createElement('canvas')
  canvas.width=384;canvas.height=204
  const c=canvas.getContext('2d')
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  mat.color.set(0xffffff);mat.map=map
  const text=(str,x,y,size,color)=>{
    c.fillStyle=color;c.font='italic 900 '+size+'px Arial, sans-serif';c.fillText(str,x,y)
  }
  c.textAlign='center'
  let speed,gear,edition
  return (state,champion)=>{
    const kph=Math.round((state.speed??0)*3.6)
    const mode=state.reversing?'R':state.speed>.01?'D':'P'
    if(speed===kph&&gear===mode&&edition===champion)return
    speed=kph;gear=mode;edition=champion
    c.fillStyle='#10141b';c.fillRect(0,0,384,204)
    for(let i=0;i<20;i++){
      c.fillStyle=i*5<speed?(i<13?'#27edc1':i<17?'#ffc542':'#ff414b'):'#363c45'
      c.fillRect(13+i*18,10,15,20)
    }
    c.fillStyle='#1e2c39';c.fillRect(277,42,94,117)
    text(speed,134,132,126,'white')
    text('km/h',131,158,24,'#94c4d6')
    text(gear,322,134,93,gear==='R'?'#ff5353':'#33efc7')
    if(champion)text('G D U T    •    989    🍗',192,192,22,'#ffda72')
    else text('G D U T    •    F S A E',192,192,22,'#cad9eb')
    map.needsUpdate=true
  }
}

function steering(cab,frame){
  frame.line(black,[0,.463,-.49],[0,.596,-.341],.035,.027,16)
  const column=node(cab,'转向柱',0,.625,-.285)
  column.rotation.x=-.48
  const wheel=node(column,'方向盘')
  const b=parts(wheel,'FSAE · 快拆方向盘与拨片',.17)
  b.line(steel,[0,0,-.08],[0,0,-.023],.026,.027,16)
  b.line(gold,[0,0,-.053],[0,0,-.038],.032,.032,16)
  b.box(black,0,0,-.005,.196,.137,.026,.011)
  b.box(graphite,0,.013,.007,.141,.082,.018,.007)
  for(const s of [-1,1]){
    b.box(graphite,.108*s,0,-.003,.047,.124,.021,.01)
    const handle=[[.083,.056,0],[.126,.062,0],[.138,.047,.003],[.134,.004,.008],
      [.13,-.046,.002],[.11,-.066,0],[.075,-.057,0]]
    bead(b,black,handle.map(([x,y,z])=>[x*s,y,z]),.0155)
    b.box(steel,.111*s,-.003,-.034,.036,.095,.006,.003,[0,-.31*s,0])
    b.line(graphite,[0,0,-.026],[.112*s,0,-.038],.008)
    for(const [y,color] of [[.032,s===1?red:0x42a6ff],[.004,s===1?gold:0x42dbab]]){
      b.line(steel,[s*.084,y,.008],[s*.084,y,.014],.011)
      b.line(color,[s*.084,y,.014],[s*.084,y,.02],.008,.007,14)
    }
    b.line(steel,[s*.046,-.043,.008],[s*.046,-.043,.014],.017,.017,20)
    b.line(black,[s*.046,-.043,.014],[s*.046,-.043,.028],.014,.012,12)
    b.box(white,s*.047,-.035,.028,.003,.008,.002)
    for(const y of [-.025,.051])b.line(silver,[s*.067,y,.014],[s*.067,y,.017],.002,.002,6)
  }
  for(let i=-6;i<=6;i++)b.line(Math.abs(i)>4?red:Math.abs(i)>2?gold:0x19b784,
    [i*.009,.061,.008],[i*.009,.061,.01],.0035)
  b.finish()
  return {wheel,display:telemetry(wheel)}
}

// Wrap the number band round the crown, above the visor on both sides.
function numberBand(head){
  const crown=new T.SphereGeometry(1,48,8,PI/2,2*PI,.71,.43)
  crown.scale(.133,.14,.155)
  const paint=new T.MeshStandardMaterial({color:0xb80f2b,roughness:.32})
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=48
    const c=canvas.getContext('2d')
    c.fillStyle='#b80f2b';c.fillRect(0,0,512,48)
    c.fillStyle='#d4af37';c.fillRect(0,42,512,4)
    c.font='italic 900 36px Arial';c.fillStyle='white';c.textAlign='center'
    for(const x of [128,384])c.fillText('989',x,34)
    paint.color.setHex(0xffffff);paint.map=new T.CanvasTexture(canvas)
    paint.map.colorSpace=T.SRGBColorSpace
  }
  const band=new T.Mesh(crown,paint)
  band.name='989 · 头盔编号';band.position.set(0,.024,.004)
  head.add(band)
  return band
}

function helmet(driver){
  const head=node(driver,'FSAE · 全盔',0,.953,.125)
  const shell=parts(head,'白色头盔',.14)
  shell.oval(white,0,.024,.004,.264,.278,.307)
  shell.box(white,0,-.065,-.023,.246,.117,.271,.051,[-.08,0,0])
  shell.line(black,[0,-.124,-.018],[0,-.108,-.018],.106,.115,24)
  shell.box(black,0,-.087,-.155,.097,.024,.017,.007)
  shell.box(steel,0,-.087,-.165,.073,.004,.002)
  const visor=parts(head,'深色面罩',.36)
  // The visor wraps around the shell, with a narrow rubber gasket at the rim.
  const point=(u,v)=>{
    const a=(u-.5)*PI*.935
    const y=.014+(.05-.024*Math.abs(sin(a))**4)*(2*v-1)
    const r=1-.05*(2*v-1)**2
    return [.138*r*sin(a),y,-.171*r*cos(a)]
  }
  patch(visor,0xffffff,32,8,point)
  for(const v of [0,1])bead(shell,black,Array.from({length:17},(_,i)=>point(i/16,v)),.005)
  for(const s of [-1,1]){
    shell.line(black,[.126*s,.011,-.017],[.141*s,.011,-.017],.021,.02,16)
    shell.line(steel,[.141*s,.011,-.017],[.144*s,.011,-.017],.01,.01,12)
    shell.box(graphite,.046*s,.094,-.119,.04,.012,.012,.004,[-.45,0,0])
  }
  const glass=finish(visor).material
  glass.roughness=.17;glass.color.setHex(0x132035)
  shell.finish().material.roughness=.29
  let band
  function setChampion(on){
    if(on)band??=numberBand(head)
    if(band)band.visible=on
    glass.color.setHex(on?0xe7ae35:0x132035)
  }
  return {head,setChampion}
}

function racer(cab,wheel){
  cab=node(cab,'赛车手')
  cab.userData.driver=true
  const driver=node(cab,'FSAE · 驾驶员')
  const suit=parts(driver,'赛车服与肩带',0)
  suit.box(white,0,.493,.042,.312,.551,.182,.082,[.28,0,0])
  suit.line(black,[0,.734,.107],[0,.865,.123],.095,.078,16)
  suit.line(red,[0,.766,.107],[0,.782,.109],.098,.098,16)
  const {head,setChampion}=helmet(driver)
  const gloves=parts(wheel,'赛车手套',0)
  const arms=[]
  for(const s of [-1,1]){
    suit.line(white,[s*.081,.261,.02],[s*.098,.382,-.312],.083,.073)
    suit.oval(graphite,s*.146,.689,.086,.114,.132,.142)
    const belt=spline([[s*.085,.634,.226],[s*.104,.716,.183],[s*.11,.761,.089],
      [s*.106,.696,.004],[s*.081,.534,-.05],[s*.045,.323,-.113]])
    patch(suit,red,24,1,(u,v)=>{
      const {x,y,z}=belt.getPoint(u)
      return [x+.044*(v-.5),y,z]
    })
    detail(gloves,black,.138*s,0,.035,.067,.088,.056)
    detail(gloves,white,.141*s,.008,.054,.046,.056,.023)
    detail(gloves,graphite,.116*s,.017,.026,.029,.06,.036,[.24,0,-s*.54])
    for(let j=0;j<4;j++){
      detail(gloves,black,s*.155,.029-.019*j,.006,.028,.021,.053)
      detail(gloves,black,s*.136,.029-.019*j,-.016,.047,.021,.022)
    }
    const upper=parts(cab,'赛车服 · 上臂',0),lower=parts(cab,'赛车服 · 小臂',0)
    upper.line(white,[0,0,0],[0,1,0],.054,.045,14)
    upper.line(black,[0,.09,0],[0,.17,0],.055,.054,14)
    upper.oval(white,0,1,0,.091,.404,.091)
    lower.line(white,[0,0,0],[0,.82,0],.046,.036,14)
    lower.line(black,[0,.774,0],[0,1,0],.038,.032,14)
    lower.line(red,[0,.764,0],[0,.814,0],.039,.039,14)
    arms.push({s,shoulder:V(.15*s,.686,.071),upper:upper.finish(),lower:lower.finish()})
  }
  finish(suit).material.roughness=.81
  gloves.finish().userData.driver=true
  const up=V(0,1,0),axis=V(),hand=V(),elbow=V(),bend=V()
  function align(mesh,a,b){
    axis.subVectors(b,a)
    mesh.position.copy(a)
    mesh.scale.y=axis.length()
    mesh.quaternion.setFromUnitVectors(up,axis.normalize())
  }
  function animate(){
    head.rotation.y=wheel.rotation.z*.18
    // Hands are fixed to the rotating grips. Bend the elbows towards the seat.
    for(const {s,shoulder,upper,lower} of arms){
      hand.set(s*.14,-.016,.054).applyQuaternion(wheel.quaternion)
        .applyQuaternion(wheel.parent.quaternion).add(wheel.parent.position)
      axis.subVectors(hand,shoulder)
      const depth=Math.sqrt(Math.max(0,.222**2-axis.lengthSq()*.25))
      axis.normalize()
      bend.set(s*.14,-1,.08)
      bend.addScaledVector(axis,-bend.dot(axis)).normalize()
      elbow.copy(shoulder).lerp(hand,.5).addScaledVector(bend,depth)
      align(upper,shoulder,elbow)
      align(lower,elbow,hand)
    }
  }
  return {animate,driver,setChampion}
}

export function fsaeCockpit(parent,studio=false){
  const cab=node(parent,'驾驶舱')
  const frame=parts(cab,'防滚架与桶形座椅',.16)
  const trim=parts(cab,'防滚架红色状态灯与警示标识')
  rollHoop(frame,trim)
  trim.oval(0xff1009,0,1.233,.29,.094,.043,.072)
  const lamp=finish(trim)
  lamp.material.dispose()
  lamp.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
  if(studio){
    const bucket=parts(cab,'FSAE · 桶形座椅与安全带',.16)
    seat(bucket,false)
    finish(bucket).userData.seat='driver'
  }else seat(frame,true)
  const {wheel,display}=steering(cab,frame)
  finish(frame)
  const pilot=studio?null:racer(cab,wheel)
  let champion=false,sticker
  function animate(state){
    wheel.rotation.z=(state.steer??0)*1.52
    pilot?.animate()
    display(state,champion)
  }
  animate({})
  return {animate,setChampion(on){
    if(on===champion)return
    champion=on;pilot?.setChampion(on)
    if(on&&!sticker)sticker=wheelSticker(wheel)
    if(sticker)sticker.visible=on
    if(studio)display({},on)
  },cockpit(inside){
    if(pilot)pilot.driver.visible=!inside
  }}
}
