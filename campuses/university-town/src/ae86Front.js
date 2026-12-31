import {MathUtils} from 'three'
import {node,parts,finish,patch,ribbon,series} from './vehicleParts.js'
import {popupLights} from './popupLights.js'
import {wordmark} from './ae86Graphics.js'
import {bonnet,hood,white,black,tip,half,enamel} from './ae86Body.js'

const {lerp}=MathUtils
const {sin,cos,PI}=Math
const lift=.68,hingeZ=-1.635,hingeX=.493
const alloy=0x889197,amber=0xf0830b

function headlamp(body,s){
  const x=s*hingeX,y=bonnet(x,hingeZ)[1]
  const hinge=node(body,s<0?'左跳灯':'右跳灯',x,y,hingeZ)
  const cap=parts(hinge,'跳灯盖板',.34)
  function skin(u,v,d=0){
    const a=(u*2-1)*lerp(.145,.137,v)
    const [,h,z]=bonnet(x+a,lerp(tip+.011,hingeZ,v))
    return [a,h-y+.004+d,z-hingeZ]
  }
  patch(cap,hood,24,12,skin)
  for(const k of [0,1])for(const along of [0,1]){
    const border=(t,d=0)=>along?skin(k,t,d):skin(t,k,d)
    patch(cap,0x090b0e,16,1,(u,v)=>border(u,-v*.009))
    ribbon(cap,0x060608,series(16,t=>border(t)),.0024)
  }
  enamel(cap)
  // Build in raised space. Transform the real perimeter of the lid so the
  // tapered cheeks follow it over the whole stroke without opening a gap.
  const shell=node(hinge,'方灯总成')
  shell.rotation.x=-lift
  const pod=parts(shell,'方灯框与遮光板',.22)
  const face=parts(shell,'矩形卤素大灯',.24)
  function top(u,v){
    const [a,b,z]=skin(u,v,-.004)
    return [a*.985,b*cos(lift)-z*sin(lift),b*sin(lift)+z*cos(lift)]
  }
  const z=-.309,h=.038
  for(const k of [0,1]){
    patch(pod,0x111317,18,6,(u,v)=>{
      const [a,b,c]=top(k,u)
      return [a,lerp(b,-.102,v),lerp(c,(z+.028)*(1-u),v)]
    })
    for(const d of [.057,.179]){
      const a=(k*2-1)*.141
      pod.line(black,[a*.95,h+.037-d*.36,z+d],[a*1.01,h+.037-d*.36,z+d],.009)
      pod.line(0x41464a,[a,h+.037-d*.36,z+d],[a*1.025,h+.037-d*.36,z+d],.004)
    }
  }
  patch(pod,black,18,1,(u,v)=>{
    const [a,b,c]=top(u,0)
    return [a,lerp(b,-.1,v),lerp(c,z+.028,v)]
  })
  const bezel=(col,w,b,d,r)=>pod.box(col,0,h,z-d,w,b,.022,r)
  bezel(0x0b0d10,.283,.211,-.009,.01)
  bezel(0x191b1d,.263,.186,.004,.009)
  bezel(0x686962,.229,.158,.011,.009)
  bezel(0x34373b,.222,.153,.014,.008)
  // Faceted silver bowl and the vertical flutes of a rectangular sealed beam.
  const lens=(u,v,depth=0)=>{
    const a=2*u-1,b=2*v-1
    return [.106*a*(1-.039*b**8),h+.071*b*(1-.075*a**8),z-.028-.009*(1-a*a)*(1-b*b)-depth]
  }
  for(let i=0;i<16;i++){
    patch(face,[0xcccbbe,0xb3b4a9,0xd8d9d1,0xbebeb6][i%4],3,9,(u,v)=>lens((i+u)/16,v,.00065*sin(PI*u)))
    ribbon(pod,0x8e908a,series(8,t=>lens(i/16,t,.001)),.00072)
  }
  for(const v of [.089,.36,.385,.73,.89])
    ribbon(pod,0xbfc2b8,series(12,t=>lens(t,v,.001)),.00074)
  face.oval(0xeae9d5,0,h,z-.035,.051,.03,.012)
  for(const k of [-1,1])for(const j of [-1,1])
    pod.oval(alloy,k*.12,h+j*.079,z-.016,.006,.006,.004)
  finish(pod).material.roughness=.31
  const light=finish(face).material
  light.emissive.set(0xffe8b7)
  return {hinge,light}
}

function nose(body,paint,trim,gloss,markers,fogs){
  const bumper=(kit,col,y,width,height,depth,round,back=0)=>{
    kit.box(col,0,y,-half+depth/2+back,width,height,depth,round)
  }
  bumper(gloss,0x111317,.445,1.576,.263,.358,.059,.039)
  bumper(gloss,0x0b0d10,.555,1.587,.049,.365,.022)
  for(const s of [-1,1])paint.box(white,s*.694,.508,-1.919,.192,.062,.359,.023)
  bumper(trim,0x14161a,.39,1.566,.182,.358,.04,.016)
  bumper(trim,black,.296,1.493,.104,.298,.029,.041)
  bumper(gloss,0x15171a,.235,1.509,.037,.323,.015,.02)
  trim.box(0x060709,0,.33,-2.081,1.083,.054,.012,.006)
  trim.box(0x060709,0,.265,-2.069,.872,.041,.011,.004)
  // Two grilles: horizontal slats between the headlights, vertical slots
  // surrounding the small TRUENO badge on the bumper below.
  trim.box(black,0,.62,-1.998,1.379,.104,.042,.018)
  for(let i=0;i<3;i++)
    gloss.box(0x1f2226,0,.585+.034*i,-2.024,.797,.012,.022,.003)
  trim.box(black,0,.506,-2.069,1.23,.095,.02,.007)
  for(let i=-7;i<=7;i++)trim.box(0x2c3034,i*.054,.506,-2.082,.006,.075,.008,.002)
  gloss.box(0x0c0d10,0,.506,-2.088,.269,.072,.013,.004)
  wordmark(body,'TRUENO',0,.506,-2.096,.226,.046,true,'#f5f5f5')
  for(const s of [-1,1]){
    const x=s*.516
    trim.box(black,x,.506,-2.08,.239,.093,.021,.004)
    markers.box(amber,x,.506,-2.093,.212,.071,.012,.006)
    for(let i=-7;i<=7;i++)
      trim.box(0x9f5614,x+.013*i,.506,-2.100,.0016,.066,.001)
    for(const k of [-1,1])trim.oval(0x533a29,x+k*.095,.506,-2.101,.009,.009,.003)
    // Amber corner lenses turn onto the wings behind the rubber bumper cap.
    trim.box(black,s*.705,.618,-1.92,.107,.091,.202,.017,[0,s*.147,0])
    markers.box(0xd46e10,s*.715,.618,-1.925,.095,.065,.179,.013,[0,s*.147,0])
    for(let i=0;i<11;i++){
      const p=.0138*i
      trim.box(0x914b16,s*(.754+p*.147),.618,-1.996+p,.003,.055,.0018)
    }
    trim.box(black,s*.768,.617,-1.83,.015,.085,.019,.005)
    trim.line(alloy,[x,.305,-2.012],[x,.216,-2.075],.014)
    trim.box(black,x,.225,-2.052,.215,.107,.061,.028)
    trim.box(0x7f662b,x,.225,-2.084,.194,.092,.011,.005)
    fogs.box(0xffc228,x,.225,-2.091,.18,.079,.009,.004)
    for(let i=-6;i<=6;i++)
      trim.box(0xc5911a,x+i*.013,.225,-2.096,.0016,.067,.002)
  }
}

export function ae86Front(body,paint,trim,gloss,studio){
  const pods=[-1,1].map(s=>headlamp(body,s))
  const corners=parts(body,'AE86 · 前示宽灯'),fog=parts(body,'AE86 · 黄色雾灯')
  nose(body,paint,trim,gloss,corners,fog)
  const markers=finish(corners).material,fogs=finish(fog).material
  markers.emissive.set(0xff6f08)
  fogs.emissive.set(0xffbe07)
  return popupLights(studio,(stroke,on)=>{
    for(const {hinge,light} of pods){
      hinge.rotation.x=lift*stroke
      light.emissiveIntensity=on?1.04:0
    }
    markers.emissiveIntensity=on?.24:0
    fogs.emissiveIntensity=on?.53:0
  })
}
