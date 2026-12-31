import {MathUtils} from 'three'
import {node,parts,patch,finish,badge} from './vehicleParts.js'
import {stock,formatPlate} from './vehicleFinish.js'
import {wordmark} from './ae86Graphics.js'
import {black,white,rearFace,tailRake,tailWidth,tailBase,half,valanceLift} from './ae86Body.js'

function exhaustPipe(trim){
  const x=-.495,y=.252,z=2.086
  trim.line(0x242429,[x,.298,1.52],[x,y,1.941],.082,.073,24)
  const wall=(color,r0,r1,d0,d1)=>patch(trim,color,36,1,(u,v)=>{
    const r=v?r1:r0,t=2*Math.PI*u
    return [x+r*Math.cos(t),y+r*Math.sin(t),z+(v?d1:d0)]
  })
  wall(0x83878c,.054,.05,-.185,-.003)
  wall(0x393b41,.044,.046,-.08,-.001)
  wall(0x050505,0,.044,-.08,-.08)
  trim.ring(0xb8bcc0,x,y,z,.048,.0027,[0,0,0])
  return [[x,y,z+.005]]
}

// All rear details use millimetre offsets from the same inclined face.
// Keep the bumper and exhaust in the body frame.
function hatch(body){
  const panel=node(body,'AE86 · 尾门与尾灯')
  panel.matrixAutoUpdate=false
  panel.matrix.set(1,0,0,0, 0,1,0,0, 0,-tailRake,1,rearFace(0), 0,0,0,1)
  const trim=parts(panel,'AE86 · 尾灯底座',.18)
  // The hatch shuts against a narrow black reveal above the light panel.
  for(const s of [-1,1]){
    trim.line(0x525355,[s*.695,.876,.0005],[s*.681,.785,.0005],.0018)
  }
  trim.box(0x222326,0,.786,.002,1.364,.007,.006,.002)
  trim.box(0x616366,0,.781,.005,1.36,.003,.004)
  trim.line(black,[0,.858,0],[0,.858,.008],.015,.015,16)
  trim.line(0x656969,[0,.858,.008],[0,.858,.01],.008)
  wordmark(panel,'APEX  TWINCAM 16',-.447,.831,.002,.327,.036,false,'#15171a')
  wordmark(panel,'TRUENO',.488,.833,.002,.21,.039,false,'#131518')
  patch(trim,0x090b0c,2,18,(u,v)=>{
    const y=.54+.246*v
    return [(2*u-1)*tailWidth(y,rearFace(y)),y,.002]
  })
  const plateY=.661
  trim.box(0x101012,0,.678,.004,.497,.196,.006)
  trim.box(black,0,plateY,.008,.465,.159,.009,.004)
  trim.box(0x88888b,0,plateY,.013,.442,.143,.005,.002)
  wordmark(panel,'TOYOTA',0,.758,.009,.157,.022)
  badge(panel,formatPlate('ae86',stock('ae86')),'white','#1040a1',0,plateY,.016,.435,.136,[0,0,0],true)
  for(const s of [-1,1])for(const k of [-1,1])
    trim.oval(0x999da2,s*.164,plateY+k*.059,.017,.012,.012,.005)
  return {panel,housing:trim}
}

function bumper(paint,trim,gloss){
  // Sweep the side stripes around both corners, tucking their forward
  // ends into the wing. The lower valance turns up under the lamps.
  const {smoothstep}=MathUtils
  const band=(batch,color,profile)=>{
    for(const s of [-1,1])patch(batch,color,33,profile.length-1,(u,v)=>{
      const [y,inset]=profile[Math.round(v*(profile.length-1))]
      const radius=.084-inset
      // Side return, quarter-circle and gently crowned transverse face.
      const i=u*33,angle=MathUtils.clamp((i-12)/9,0,1)*Math.PI/2
      const across=Math.min(1,(33-i)/12)
      const z=1.56+(half-.084-1.56)*Math.min(1,i/12)+radius*Math.sin(angle)-.008*across**2
      const wrap=.015*(1-smoothstep(z,1.69,1.99))-.036*(1-smoothstep(z,1.55,1.74))
      const x=(.684+radius*Math.cos(angle)+wrap)*across
      const lift=valanceLift(z)*(1-smoothstep(y,.192,.458))
      return [s*x,y+lift,z]
    })
  }
  band(gloss,black,[[.582,.068],[.582,.015],[.578,.005],[.572,0],[.546,0],[.539,.004],[.532,.008]])
  band(paint,white,[[.532,.008],[.527,.005],[.491,.005],[.486,.008]])
  band(trim,black,[[.486,.008],[.481,.003],[.463,.003],[.458,.009]])
  band(trim,0x202125,[[.458,.009],[.45,.013],[.421,.015],[.416,.02]])
  band(trim,0x191a1e,[[.416,.02],[.407,.023],[.397,.021],[.34,.025],[.258,.036],[.208,.051],[.192,.061],[.192,.078]])
}

// Wrap the indicator onto the actual quarter panel. The wing tapers in
// both height and depth, so a rectangular light would stick out at the top.
function cornerLamp(housing,s){
  const strip=(color,y0,y1,offset,front)=>{
    patch(housing,color,20,y1-y0<.01?1:12,(u,v)=>{
      const y=y0+(y1-y0)*v
      const a=Math.max(0,(u-.8)*5)*Math.PI/2
      const z=front+(.002-front)*Math.min(1,u/.8)+(.008+offset)*Math.sin(a)
      const width=tailWidth(y,rearFace(y)+Math.min(0,z))
      return [s*(width-.008+(.008+offset)*Math.cos(a)),y,z]
    })
  }
  strip(0x111215,tailBase,.784,.002,-.077)
  strip(0xa5430d,.619,.706,.0035,-.07)
  for(let i=0;i<5;i++)strip(0x772f10,.629+i*.016,.631+i*.016,.004,-.068)
}

export function ae86Rear(body,paint,trim,gloss){
  bumper(paint,trim,gloss)
  const {panel,housing}=hatch(body)
  const red=parts(panel,'刹车灯',.15),reverse=parts(panel,'倒车灯',.12)
  const cover=parts(panel,'AE86 · 熏黑尾灯罩',.22)
  for(const s of [-1,1]){
    cornerLamp(housing,s)
    // Two red stacks per side, separated by a slim clear reversing lens.
    housing.box(0x08090c,s*.481,.661,.005,.436,.204,.008,.004)
    housing.box(0x53131a,s*.457,.662,.009,.375,.161,.006,.003)
    housing.box(0x101014,s*.457,.66,.013,.375,.012,.004)
    for(const x of [.344,.559])for(const y of [.621,.701]){
      red.box(0xc0181c,s*x,y,.011,.13,.066,.012,.006)
      for(let j=-5;j<=5;j++)
        housing.box(0x6a1519,s*x+j*.011,y,.017,.0014,.054,.001)
    }
    reverse.box(0xc3d3db,s*.452,.621,.012,.074,.066,.008,.004)
    housing.box(0x331216,s*.452,.701,.012,.074,.066,.008,.004)
    housing.box(0x8e3d11,s*.667,.66,.01,.061,.162,.012,.006)
    for(let j=-4;j<=4;j++)housing.box(0x802c12,s*.667,.66+j*.016,.016,.055,.0016,.002)
    cover.box(0x261c21,s*.482,.66,.013,.436,.187,.011,.005)
  }
  finish(housing)
  const lens=finish(cover).material
  Object.assign(lens,{roughness:.21,transparent:true,opacity:.25,depthWrite:false})
  const stop=finish(red).material,backup=finish(reverse).material
  stop.emissive.set(0xff0607);backup.emissive.set(0xe1efff)
  function animate({night,headlights=night,braking,reversing}){
    stop.emissiveIntensity=braking?2.7:headlights?.46:0
    backup.emissiveIntensity=reversing?2.6:0
  }
  animate({})
  return {animate,outlets:exhaustPipe(trim)}
}
