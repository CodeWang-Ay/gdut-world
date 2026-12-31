import {node,parts,finish,badge} from './vehicleParts.js'
import {lettering} from './ae86Graphics.js'
import {engineTone} from './engineSound.js'

const ink=0x0b0c0e,plastic=0x242226,silver=0x94979b
const {cos,sin,PI,min,abs}=Math
const start=.76*PI,sweep=1.48*PI
const driver=.33

function cluster(cab,trim){
  const panel=node(cab,'AE86 · 双指针仪表',driver,.859,-.42)
  panel.rotation.x=-.17
  const well=parts(panel,'AE86 · 仪表罩')
  well.box(plastic,0,0,-.079,.504,.186,.208,.029)
  well.box(ink,0,.007,.018,.479,.161,.026,.013)
  well.box(0x29282a,0,.089,-.021,.504,.032,.172,.014)
  well.box(ink,0,.076,.044,.482,.011,.049,.004)
  for(const s of [-1,1]){
    well.box(ink,.238*s,0,.036,.019,.153,.078,.007)
    trim.box(ink,driver+s*.201,.785,-.396,.057,.028,.041,.003)
  }
  finish(well)
  const dials=[[-.083,8,'×1000 r/min'],[.083,9,'km/h']]
  lettering(panel,'AE86 · 组合表盘',1380,420,(u,v)=>[.46*(u-.5),.14*(v-.5),.033],ctx=>{
    ctx.fillStyle='#0a0a0c';ctx.fillRect(0,0,1380,420)
    ctx.textBaseline='middle';ctx.textAlign='center'
    for(const [x,max,label] of dials){
      const tach=max===8
      ctx.save();ctx.translate(690+x*3000,210)
      for(let i=0;i<=max*5;i++){
        const a=start+sweep*i/(max*5),major=i%5===0
        const col=tach&&i>35?'#fa5429':'#eee6cc'
        ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=major?5:2
        ctx.beginPath();ctx.moveTo(cos(a)*187,sin(a)*187)
        ctx.lineTo(cos(a)*(major?160:174),sin(a)*(major?160:174));ctx.stroke()
        if(major){
          ctx.font='bold 30px Arial'
          ctx.fillText(i/5*(tach?1:20),cos(a)*133,sin(a)*133)
        }
      }
      ctx.font='20px Arial';ctx.fillStyle='#d7c6a7'
      ctx.fillText(label,0,82)
      if(!tach){ctx.font='bold 26px monospace';ctx.fillText('0 0 0 8 6 0',0,126)}
      ctx.restore()
    }
    for(const s of [1,-1])for(const j of [1,-1]){
      const x=690+s*587,y=210+j*86
      ctx.strokeStyle='#cebb9a';ctx.lineWidth=4
      ctx.beginPath();ctx.arc(x,y+39,74,-2.36,-.79);ctx.stroke()
      ctx.font='bold 21px Arial';ctx.fillStyle='#dbd4c7'
      ctx.fillText(s<0?(j<0?'C       H':'L       H'):(j<0?'E       F':'−       +'),x,y+15)
      ctx.strokeStyle='#ec6624';ctx.lineWidth=6
      ctx.beginPath();ctx.moveTo(x,y+29);ctx.lineTo(x+j*s*24,y-38);ctx.stroke()
    }
  })
  const [rpm,speed]=dials.map(([x,,label])=>{
    const needle=node(panel,label==='km/h'?'车速指针':'转速指针',x,0,.038)
    const kit=parts(needle,'AE86 · 橙色表针')
    kit.line(0xff6f23,[-.013,0,0],[.056,0,0],.0021,.00087)
    kit.line(0x29282b,[0,0,0],[0,0,.004],.008,.008,16)
    finish(kit)
    return needle
  })
  let gear=0
  return ({speed:v=0,thrust=0,reversing,braking})=>{
    const tone=engineTone({car:'ae86',speed:abs(v),thrust,braking,gear:reversing?'R':'D'},thrust,gear)
    gear=tone.ratio
    rpm.rotation.z=-start-sweep*min(1,tone.rpm/8000)
    speed.rotation.z=-start-sweep*min(1,abs(v)/50)
  }
}

function steering(cab,trim){
  const column=node(cab,'AE86 · 转向柱',driver,.858,-.157)
  column.rotation.x=-.344
  trim.line(ink,[driver,.73,-.51],[driver,.851,-.173],.068,.054,26)
  for(const s of [-1,1]){
    trim.line(ink,[driver,.805,-.266],[driver+s*.212,.844,-.241],.011)
    trim.line(0x19191a,[driver+s*.153,.831,-.246],[driver+s*.215,.844,-.24],.021,.019)
  }
  const wheel=node(column,'AE86 · 三辐方向盘')
  const rim=parts(wheel,'AE86 · 皮革与金属辐条',.19)
  rim.ring(0x171518,0,0,0,.177,.0185,[0,0,0])
  rim.ring(0x503830,0,0,.009,.162,.0012,[0,0,0])
  for(const a of [.052*PI,PI*.948,PI*1.5]){
    const p=r=>[r*cos(a),r*sin(a),0]
    rim.box(0x29292b,...p(.105),.133,.048,.011,.005,[0,0,a])
    for(const d of [.09,.123]){
      const [x,y]=p(d)
      rim.line(ink,[x,y,.005],[x,y,.007],.009,.009,16)
    }
    rim.oval(0x151415,...p(.168),.043,.043,.025,[0,0,a])
  }
  rim.line(0x1d1e22,[0,0,-.044],[0,0,.016],.055,.057,48)
  rim.line(0x0c0d0e,[0,0,.015],[0,0,.023],.039,.039,36)
  rim.ring(silver,0,0,.024,.038,.0014,[0,0,0])
  for(let i=0;i<6;i++)rim.oval(silver,.048*cos(i*PI/3),.048*sin(i*PI/3),.017,.005,.005,.002)
  badge(wheel,'TRUENO','#f0ead8','#121316',0,0,.024,.06,.016)
  finish(rim).material.roughness=.56
  return wheel
}

function stereo(cab,soft,trim){
  soft.box(plastic,.004,.612,-.446,.257,.343,.154,.018,[-.168,0,0])
  trim.box(0x131314,.004,.701,-.347,.219,.077,.018,.004)
  for(const k of [0,1,2]){
    const y=.724-k*.023
    trim.box(0x363536,0,y,-.336,.175,.004,.002)
    trim.box(0x727272,k*.035-.055,y,-.33,.027,.011,.012,.002)
  }
  trim.box(ink,.004,.624,-.331,.214,.062,.026,.004)
  trim.box(0x23272b,-.02,.632,-.312,.093,.025,.009)
  badge(cab,'FM   86.0','#c6e48a','#222620',-.021,.634,-.306,.084,.024)
  trim.box(0x3a3738,0,.566,-.334,.204,.042,.038,.003)
  trim.box(ink,0,.568,-.313,.142,.012,.01)
  for(let i=0;i<6;i++)trim.box(0x393a39,-.061+.024*i,.609,-.315,.021,.009,.009)
  for(const x of [-.084,.085])trim.line(0x474747,[x,.626,-.324],[x,.626,-.3],.014,.014,18)
  trim.box(0x141415,0,.497,-.329,.191,.053,.037,.006)
  trim.box(0x313033,0,.5,-.308,.105,.009,.005)
}

export function ae86Dash(cab,soft,metal){
  soft.box(0x292528,0,.782,-.587,1.426,.191,.36,.033)
  soft.box(0x312a2a,-.382,.61,-.534,.534,.216,.236,.022)
  soft.box(0x231e20,-.386,.613,-.413,.463,.151,.025,.012)
  soft.box(ink,-.38,.657,-.396,.089,.024,.021,.004)
  soft.box(0x302929,.356,.628,-.568,.469,.193,.247,.021)
  metal.box(0x18181a,0,.771,-.406,1.327,.019,.009)
  for(const x of [-.604,-.095,.003,.628]){
    soft.box(ink,x,.816,-.407,.096,.061,.044,.007)
    for(let n=0;n<5;n++)metal.box(0x363437,x,.792+n*.012,-.384,.09,.004,.005)
    metal.box(0x515050,x+.013,.814,-.38,.013,.01,.009)
  }
  metal.box(0x8d291d,.064,.812,-.388,.026,.05,.025,.004)
  badge(cab,'GT APEX','#d0c9b6','#221f20',-.242,.82,-.401,.112,.027)
  for(let i=0;i<3;i++)soft.box(ink,.257+i*.103,.34,-.483,.062,.09,.023,.008,[-.32,0,0])
  stereo(cab,soft,metal)
  return {wheel:steering(cab,soft),animate:cluster(cab,soft)}
}
