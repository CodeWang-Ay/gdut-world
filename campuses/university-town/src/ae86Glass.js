import {MathUtils} from 'three'
import {parts,patch,ribbon,series,finish,clearCoat} from './vehicleParts.js'
import {edgeWidth,shoulder,white,black,rubber,cowl,deck,deckHeight,rearFace,tailWidth} from './ae86Body.js'

const {lerp,smoothstep}=MathUtils
const {PI,sin,cos}=Math
const smoke=0x34434a,frame=0x0e1014
const header=-.133,hatch=.934
const roofWidth=.604
// Ease the crown into the straight rear glass with a common tangent.
const roll=.73,rate=PI/(hatch-header)
const crown=z=>1.293+.019*sin(rate*(z-header))
const startSlope=.019*rate*cos(rate*(roll-header))
const run=hatch-roll
const rake=(deckHeight-crown(roll)-startSlope*run/2)/(deck-hatch+run/2)
function height(z){
  if(z<=roll)return crown(z)
  if(z>=hatch)return deckHeight+rake*(z-deck)
  const t=z-roll
  return crown(roll)+startSlope*t+(rake-startSlope)*t*t/(2*run)
}
// The roof rail turns out slightly before the hatch. From there each
// edge of the liftback is a straight line, seen both from above and behind.
const flareStart=.76
const railSlope=(edgeWidth(deck)-roofWidth)/(deck-hatch+(hatch-flareStart)/2)
function railWidth(z){
  if(z<=flareStart)return roofWidth
  if(z>=hatch)return edgeWidth(deck)-railSlope*(deck-z)
  return roofWidth+railSlope*(z-flareStart)**2/(2*(hatch-flareStart))
}
const top=(x,z)=>height(z)+.023*(1-(x/railWidth(z))**2)
const fore=v=>lerp(cowl,header,v)
const aft=v=>lerp(deck,hatch,v)
const quarterTip=1.65
function pillar(s,z,v,d=0){
  // Blend the lower part of the pillar into the vertical quarter without
  // pulling the upper rail out to the full width of the fender.
  const base=shoulder(z),high=height(z),y=lerp(base,high,v)
  const rear=smoothstep(z,1.12,quarterTip)
  const sill=lerp(base,deckHeight,rear)
  const t=high>sill?Math.max(0,(y-sill)/(high-sill)):v
  const x=lerp(edgeWidth(z),railWidth(z),lerp(t,t*t*(2-t),rear))+.005*sin(v*PI)*(1-rear)
  return [s*(x+d),y,z]
}

function sideWindow(s,paint,trim,glass){
  const at=(z,v,d)=>pillar(s,z,v,d)
  // A continuous B pillar leans forward from the quarter window.
  const door=v=>.512-.065*v
  const quarter=v=>door(v)+.104
  const left=v=>fore(v)+.069,right=v=>quarterTip-.035*(1-v)
  const reveal=(z,v)=>{
    const offset=.037+.033*smoothstep(z,.63,1.29)
    const upper=1-offset/(height(z)-shoulder(z))
    const h=lerp(.91,upper,smoothstep(z,.62,.75))
    return v<.91?v*h/.91:lerp(h,1,(v-.91)/.09)
  }
  for(const [a,b] of [[fore,left],[door,quarter]])
    patch(paint,white,6,16,(u,v)=>at(lerp(a(v),b(v),u),v))
  // The last strip above the window is much deeper than the seal.
  // Subdivide it separately to keep the transition round near the deck.
  patch(paint,white,24,24,(u,t)=>{
    const v=t<.5?.91*t*2:.91+.18*(t-.5)
    const z=right(v)
    return at(lerp(z,deck,u),lerp(reveal(z,v),v,u))
  })
  for(const [a,b] of [[left,door],[quarter,right]]){
    const rear=b===right
    // Seat the quarter-window gasket in the rebate so it does not stand
    // proud of the pillar when seen in the chase camera.
    const seal=rear?-.008:.002
    const panel=(u,v,d)=>{
      const z=lerp(a(v),b(v),u)
      return at(z,rear?reveal(z,v):v,d)
    }
    // Paint the upper and lower reveals, leaving physical openings for glass.
    for(const high of [false,true]){
      const h=high?.91:.026
      patch(paint,white,rear?48:28,rear&&high?12:3,(u,v)=>panel(u,lerp(high?1:0,h,v)))
      ribbon(trim,frame,series(rear?48:30,u=>panel(u,h,seal)),.015)
      ribbon(trim,0x414448,series(23,u=>panel(u,h+(high?-.011:.012),seal+.011)),.0024)
    }
    for(const k of [0,1]){
      ribbon(trim,frame,series(16,v=>panel(k,.026+.884*v,seal)),.014)
      if(rear)for(const h of [.026,.91])trim.oval(frame,...panel(k,h,seal),.029,.029,.029)
      ribbon(trim,0x373a3d,series(13,v=>panel(k,.026+.884*v,seal+.012)),.0026)
    }
    patch(glass,smoke,rear?48:24,12,(u,v)=>panel(u,lerp(.026,.91,v),-.003))
  }
  ribbon(trim,0x454444,series(22,t=>at(.539-.062*t,t,.002)),.0028)
  const joint=deck-.048
  ribbon(trim,0x545657,series(36,t=>{
    const z=lerp(hatch,joint,t)
    return at(z,1-(.008+.01*smoothstep(t,0,.25))/(height(z)-shoulder(z)),.002)
  }),.0023)
  // Follow the edge of the hatch above the quarter, parallel to the lip.
  const seam=height(joint)-.018
  ribbon(trim,0x666766,series(24,t=>{
    const y=seam-.043*t-.028*t**3,z=lerp(joint,rearFace(seam-.071)-.001,t)
    return [s*(tailWidth(y,z)+.001),y,z]
  }),.0014)
  const rail=series(42,u=>at(lerp(header,hatch,u),1,.003))
  ribbon(trim,0x252427,rail,.009)
  ribbon(paint,white,rail.map(([x,y,z])=>[x,y+.006,z]),.007)
  const mirrorTriangle=(u,v)=>at(lerp(left(v*.284),-.401,u*(1-v)),.023+v*.277,.006)
  patch(trim,black,8,7,mirrorTriangle)
}

function screen(rear,paint,trim,glass){
  const edge=rear?aft:fore
  const at=(u,v,d=0)=>{
    const z=edge(v),[w,y]=pillar(1,z,rear?1:v),k=2*u-1
    const rise=rear?.023*v:lerp(.022,.023,v)
    return [k*w,y+(1-k*k)*(rise+(rear?0:.006*sin(v*PI)))+d,
      z+(rear?1:-1)*((rear?.009:.038)*(1-k*k)*sin(v*PI)**(rear?2:1)+d)]
  }
  const inset=rear?.057:.034
  const pane=(u,v,d)=>at(lerp(inset,1-inset,u),lerp(.049,.951,v),d)
  for(const k of [0,1]){
    const toward=f=>k+(1-2*k)*f
    patch(paint,white,5,20,(u,v)=>at(toward(inset*u),v))
    patch(paint,white,40,3,(u,v)=>at(rear?lerp(inset,1-inset,u):u,toward(.049*v)))
    ribbon(trim,black,series(28,t=>pane(k,t)),rear?.011:.014)
    ribbon(trim,black,series(36,t=>pane(t,k)),rear?.011:.013)
    if(rear){
      for(const side of [0,1])trim.oval(black,...pane(side,k),.022,.022,.022)
      // Black ceramic border inside the gasket, wider at the wiper pivot.
      patch(trim,frame,1,20,(u,v)=>pane(toward(.014*u),v,.001))
      patch(trim,frame,36,1,(u,v)=>pane(u,toward((k?.022:.034)*v),.001))
    }
  }
  patch(glass,rear?0x1c2b36:smoke,36,17,pane)
  if(rear){
    ribbon(trim,0x444647,series(32,u=>at(u,1)),.0024)
    for(let i=1;i<=13;i++)
      ribbon(trim,0x5e4a40,series(14,t=>pane(t,.03+.066*i,-.002)),.00066)
    trim.line(black,pane(.66,0),pane(.66,0,.029),.021,.017)
    trim.line(black,pane(.66,0,.028),pane(.384,.138,.02),.009,.007)
    ribbon(trim,black,series(16,t=>pane(.173+.409*t,.143,.012)),.009)
    return
  }
  for(const u of [.044,.453]){
    const blade=t=>pane(u+t*.487,.107-.052*t,.009)
    trim.line(rubber,pane(u+.418,.009),pane(u+.418,.009,.02),.016)
    trim.line(black,pane(u+.418,.009,.02),blade(.44),.007,.006)
    ribbon(trim,rubber,series(13,blade),.008)
  }
  patch(trim,black,32,1,(u,v)=>at(u,.037*v,.003))
}

function mirrors(trim,gloss){
  for(const s of [-1,1]){
    const tilt=[0,-s*.126,0]
    trim.box(black,s*.787,.935,-.52,.157,.058,.088,.021,[0,0,.24*s])
    gloss.box(0x0c0e12,s*.871,.978,-.518,.214,.119,.12,.038,tilt)
    trim.box(rubber,s*.876,.978,-.478,.201,.112,.052,.02,tilt)
    trim.box(0x88959a,s*.877,.978,-.45,.171,.087,.008,.004,tilt)
  }
  trim.line(black,[0,1.285,-.147],[0,1.202,-.066],.013)
  trim.box(black,0,1.195,-.063,.234,.071,.032,.013)
  trim.box(0x71818b,0,1.195,-.046,.215,.057,.003)
}

// Follow the painted shell from inside. Reusing the liftback's crown, rail
// and window rake keeps the liner under the roof without covering the glass.
export function ae86Lining(trim){
  const cloth=0x625557,vinyl=0x302a2c
  const inner=(u,z)=>{
    const x=(2*u-1)*(railWidth(z)-.019)
    return [x,top(x,z)-.026,z]
  }
  patch(trim,cloth,20,28,(u,v)=>inner(u,lerp(header,hatch,v)))
  for(const z of [header,hatch])
    ribbon(trim,vinyl,series(18,t=>inner(t,z)),.021)
  // Return the hatch surround to the inner face of the rear glass.
  const surround=(u,v)=>{
    const z=aft(v),k=2*u-1
    return [k*railWidth(z),height(z)+.023*v*(1-k*k)-.019,z+.009*(1-k*k)*sin(v*PI)**2]
  }
  for(const k of [0,1]){
    const toward=d=>k+(1-2*k)*d
    patch(trim,vinyl,6,22,(u,v)=>surround(toward(.059*u),v))
    patch(trim,vinyl,24,4,(u,v)=>surround(.059+.882*u,toward(.053*v)))
    ribbon(trim,frame,series(20,t=>surround(toward(.059),t)),.011)
    ribbon(trim,frame,series(20,t=>surround(t,toward(.053))),.011)
  }
  for(const s of [-1,1]){
    const edge=v=>lerp(header,hatch,v)
    ribbon(trim,vinyl,series(26,t=>inner((s+1)/2,edge(t))),.026)
    // Cover the front and centre posts, leaving the narrow vent glass.
    for(const [z,w] of [[fore,.069],[t=>.512-.065*t,.104]]){
      const post=(u,v)=>pillar(s,z(v)+w*u,v,-.028)
      patch(trim,vinyl,6,18,post)
      for(const u of [0,1])ribbon(trim,frame,series(16,v=>post(u,v)),.012)
    }
    patch(trim,vinyl,36,3,(u,v)=>{
      const z=lerp(-.665,quarterTip,u)
      return [s*lerp(.665,edgeWidth(z),v),lerp(.874,shoulder(z)+.007,v),z]
    })
    ribbon(trim,frame,series(28,t=>{
      const z=lerp(-.66,quarterTip,t)
      return [s*(edgeWidth(z)-.011),shoulder(z)+.009,z]
    }),.01)
    // Inner rebate of the long side window behind the B-pillar.
    patch(trim,vinyl,40,4,(u,v)=>{
      const z=lerp(hatch,1.65,u)
      return [s*(railWidth(z)-.023+.021*v),height(z)-.015-.059*v,z]
    })
    patch(trim,vinyl,15,5,(u,v)=>{
      const z=lerp(1.621,deck,u)
      const [x,y]=pillar(s,z,v,-.022)
      return [x,y-.016,z]
    })
  }
}

export function ae86Glass(body,paint,trim,gloss){
  const glass=parts(body,'AE86 · 风挡与侧窗',.18)
  patch(paint,white,30,48,(u,v)=>{
    const z=lerp(header,hatch,v),x=(u*2-1)*railWidth(z)
    return [x,top(x,z),z]
  })
  for(const s of [-1,1])sideWindow(s,paint,trim,glass)
  for(const rear of [false,true])screen(rear,paint,trim,glass)
  mirrors(trim,gloss)
  const pane=finish(glass)
  clearCoat(pane,.82)
  Object.assign(pane.material,{transparent:true,opacity:.48,roughness:.118,depthWrite:false})
  return inside=>{pane.material.opacity=inside?.055:.48}
}
