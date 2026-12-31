import {parts,patch,series,finish,badge} from './vehicleParts.js'
import {bead,spline} from './cabinTrim.js'
import {stock,formatPlate} from './vehicleFinish.js'
import {end,deck,bootEdge,tailZ,side,chrome,bright} from './e300Shape.js'
import {star} from './e300Star.js'

const {sin,cos,PI,abs}=Math
const black=0x080a0e,ink=0x191c22,steel=0x70767b,ruby=0xbe071c
const at=(x,y,d=0)=>[x,y,tailZ(x,y)+d]
const mix=(a,b,t)=>a+t*(b-a)

// The upper chrome fillet, the piano-black bridge and both lenses share
// a single section. Beyond the boot edge the section turns down the flank.
const edge=.851,tip=edge+.182
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const top=x=>x<=edge?.845+.006*(x/edge)**2:.851-.041*((x-edge)/(tip-edge))**2
const bottom=x=>x<=edge
  ?.802-.016*ease(x/.32)-.063*ease((x-.26)/.21)-.029*ease((x-.625)/.198)+.006*ease((x-.823)/.028)
  :.700+.105*ease((x-edge)/(tip-edge))
const split=v=>.615+.025*v
function cover(s,x,y,d){
  const wrap=Math.max(0,x-edge)
  const p=wrap?side(s,end-wrap,y):at(s*x,y)
  // Turn the offset along with the lens so the corner has no step.
  const q=.62*Math.min(1,x/edge)**4,t=ease(wrap/.075)
  p[0]+=s*d*mix(q,1,t)
  p[2]+=d*(1-.33*q)*(1-t)
  return p
}

// A rounded triangular light guide surrounds three red facets. The dark
// gaps between the facets form the Mercedes star, including when unlit.
const outline=spline([[0,1],[-.16,.91],[-.55,.08],[-.969,-.56],[-.995,-.79],
  [-.87,-.982],[0,-.914],[.87,-.982],[.995,-.79],[.969,-.56],[.55,.08],[.16,.91]]
  .map(([x,y])=>[x,y,0]),true)
function signature(s,x,y,width,trim,led,core){
  const ring=(t,r,d)=>{
    const v=outline.getPoint(t)
    return cover(s,x+width*r*v.x,y+.039*r*(v.y+.23)-.009,d)
  }
  for(const [kit,color,a,b,d,h] of [
    [trim,0x35040d,0,1.13,.009,.009],[led,0xce0a1f,0,.84,.010,.011],
    [led,0xf31121,.84,.88,.011,.016],[core,0xff7c6e,.88,.99,.016,.017],
    [led,0xff2435,.99,1.04,.017,.013]
  ])patch(kit,color,48,a===0?4:1,(u,v)=>ring(u,mix(a,b,v),mix(d,h,v)))
  for(const [a,b] of [[0,1],[-.91,-.8],[.91,-.8]]){
    const dx=a*width*.84,dy=(.039*b+.009)*.84
    const length=Math.hypot(dx,dy)
    for(const k of [-1,1])patch(trim,k>0?0x26040a:0x4c0611,6,1,(u,v)=>{
      const w=k*.0105*v*(1-u*.94)
      return cover(s,x+dx*u-w*dy/length,y-.009+dy*u+w*dx/length,.014-.0016*v)
    })
  }
}
function tailLamp(s,trim,glass,led,core,back,brake){
  const strip=(x,v,d)=>cover(s,x,mix(bottom(x),top(x),v),d)
  const band=(kit,color,a,b,lo,hi,d,n=24,m=2)=>{
    patch(kit,color,n,m,(u,v)=>strip(mix(a,b,u),mix(lo,hi,v),d))
  }
  // The inboard cut of the ruby reflector is offset from the lid seam.
  const cut=v=>.316-.035*v
  band(trim,black,0,edge,0,1,.004,56,6)
  patch(trim,0x5f0718,40,5,(u,v)=>strip(mix(cut(v),edge,u),.045+.9*v,.007))
  for(let i=0;i<52;i++){
    const x=.319+.0101*i
    band(trim,0x7d0a19,x,x+.0028,.13,.89,.008,1)
  }
  band(trim,0x9d0b1f,.31,edge,.04,.072,.009,32)
  band(trim,black,edge,tip,0,1,.004,18,5)
  band(trim,0x5f0718,edge,tip-.006,.045,.945,.007,18,5)
  band(trim,0x9d0b1f,edge,tip-.012,.04,.072,.009,18)
  band(trim,0xb41421,edge,tip-.025,.235,.31,.010,18)
  signature(s,.514,.786,.076,trim,led,core)
  signature(s,.738,.788,.076,trim,led,core)
  for(const [a,b] of [[.339,split(1)-.014],[split(1)+.014,.838]]){
    patch(brake,0xff111a,24,1,(u,v)=>{
      const x=mix(a,b,u)
      return cover(s,x,top(x)-.015+.008*v,.014)
    })
  }
  patch(back,0xe3e8ec,12,1,(u,v)=>cover(s,.666+.144*u,.728-.009*u+.009*v,.014))
  for(const [a,b,n,color] of [[()=>0,cut,18,0x13151b],[cut,()=>edge,38,0x8e0b1e],
    [()=>edge,()=>tip,18,0x8e0b1e]]){
    patch(glass,color,n,8,(u,v)=>strip(mix(a(v),b(v),u),v,.017+.007*sin(PI*v)))
  }
  for(const [a,b,n] of [[0,edge,56],[edge,tip,18]]){
    for(const [c,y,w,d,h] of [[steel,-.006,.004,.018,.020],[chrome,-.002,.005,.020,.023],[bright,.003,.004,.023,.018]]){
      patch(trim,c,n,1,(u,v)=>{
        const x=mix(a,b,u)
        return cover(s,x,top(x)+y+w*v,mix(d,h,v))
      })
    }
  }
  bead(trim,black,series(6,v=>strip(split(v),v,.018+.007*sin(PI*v))),.0038)
}

function trunk(body,trim){
  const y=.91,z=tailZ(0,y)
  trim.ring(black,0,y,z+.006,.045,.0037,[-.185,0,0])
  star(trim,0,y,z+.009,.047,[-.185,0,0])
  // Raised E 300 lettering. The stems sit on the curved metal instead of
  // printing the entire wordmark on a rectangular background.
  const mark=parts(body,'E 300',.56)
  const stroke=(x,points,loop=false)=>{
    for(const [c,h,d,r] of [[ink,.879,.002,.0028],[chrome,.88,.005,.0023]]){
      bead(mark,c,points.map(([u,v])=>at(x+u*.024,h+v*.032,d)),r,loop)
    }
  }
  stroke(-.612,[[.96,1],[.08,1],[0,.94],[0,.07],[.08,0],[.96,0]])
  stroke(-.612,[[0,.5],[.88,.5]])
  stroke(-.564,[[0,.86],[.29,1],[.82,.97],[1,.79],[.87,.56],[.42,.5],
    [.85,.48],[1,.22],[.77,.02],[.24,.02],[0,.14]])
  for(const x of [-.517,-.481]){
    stroke(x-.012,series(11,u=>{
      const a=u*11*PI/6
      return [.5+.5*cos(a),.5+.5*sin(a)]
    }),true)
  }
  finish(mark).material.roughness=.23
  // Boot shut line, camera and the inset plate between the two lamps.
  for(const s of [-1,1]){
    const seam=[[bootEdge,deck(bootEdge,end)[1]],[split(1),top(split(1))],[split(0),bottom(split(0))],[.594,.65],[.571,.596],
      [.546,.567],[.509,.548],[.462,.538],[.23,.528],[0,.528]]
    bead(trim,black,seam.map(([x,y])=>at(s*x,y,.002)),.0027)
    bead(trim,0x45474d,[[.368,bottom(.368)+.005],[.284,.719],[.26,.656],[.247,.569],
      [.222,.553],[.122,.553],[0,.553]].map(([x,y])=>at(s*x,y,.003)),.0019)
    trim.box(bright,s*.131,.729,tailZ(.131,.729)+.004,.065,.006,.007,.002)
  }
  trim.box(black,0,.752,tailZ(0,.752)+.002,.084,.022,.015,.005)
  const camera=tailZ(0,.751)
  trim.line(steel,[0,.751,camera+.008],[0,.751,camera+.013],.007,.006,16)
  trim.line(black,[0,.751,camera+.013],[0,.751,camera+.014],.004,.004,16)
  const plate=tailZ(0,.634)+.033
  trim.box(black,0,.634,plate-.02,.464,.151,.036,.007,[-.29,0,0])
  badge(body,formatPlate('e300',stock('e300')),'#ffffff','#1040a1',0,.634,plate,.44,.137,[-.29,0,0],true)
}

function valance(trim,outlets){
  const line=x=>.307+.028*(x/.851)**2
  patch(trim,0x13161b,64,9,(u,v)=>{
    const x=.847*(2*u-1)
    return at(x,mix(.165+.042*(x/.851)**2,line(x),v),.007)
  })
  for(const s of [-1,1]){
    const path=(a,b,y,d)=>series(18,t=>{
      const x=s*mix(a,b,t)
      return at(x,y(x),d)
    })
    for(const [c,y,d,r] of [[steel,.235,.018,.008],[chrome,.237,.023,.0055]]){
      bead(trim,c,series(18,t=>{
        const f=ease((t-.84)/.16)
        return at(s*.519*t,y-.004*f,d+(.032-d)*f)
      }),r)
    }
    bead(trim,black,path(.537,.822,x=>.397+.045*x*x,.008),.013)
    bead(trim,ruby,path(.543,.817,x=>.397+.045*x*x,.014),.009)
    for(const x of [.31,.717]){
      const y=.486+.024*x
      trim.ring(0x3c4147,...at(s*x,y,.005),.012,.002,[0,s*.4*x,0])
    }
    // A dark sleeve with a rolled chrome return around each trapezoidal port.
    const opening=(u,r,d)=>{
      const soft=x=>Math.sign(x)*abs(x)**.53
      const h=soft(sin(2*PI*u))*r,w=soft(cos(2*PI*u))*r
      return at(s*(.664+.139*w+.019*h),.244+.031*h+.01*w,d)
    }
    for(const [a,b,d,e,c] of [[0,.89,.012,.012,0x040507],[.89,.96,.012,.033,0x40444a],
      [.96,1.13,.033,.032,chrome],[1.13,1.2,.032,.007,steel]]){
      patch(trim,c,56,2,(u,v)=>opening(u,mix(a,b,v),mix(d,e,v)))
    }
    outlets.push(at(s*.664,.244,.04))
  }
}

export function e300Rear(body){
  const trim=parts(body,'E 300 · 行李厢饰条与双边排气',.38)
  const glass=parts(body,'E 300 · 红色尾灯罩',.18)
  const led=parts(body,'刹车灯'),reverse=parts(body,'倒车灯'),brake=parts(body,'制动灯组')
  const core=parts(body,'E 300 · 双星导光轮廓')
  for(const s of [-1,1])tailLamp(s,trim,glass,led,core,reverse,brake)
  const outlets=[]
  trunk(body,trim)
  valance(trim,outlets)
  trim.box(ink,0,1.034,1.786,.352,.051,.108,.016)
  trim.box(0x580611,0,1.048,1.84,.31,.016,.008,.003)
  brake.box(0xff1322,0,1.048,1.84,.306,.014,.017,.004)
  finish(trim).material.roughness=.29
  const lens=finish(glass).material
  lens.roughness=.16;lens.transparent=true;lens.depthWrite=false;lens.opacity=.19
  const stop=finish(led).material,back=finish(reverse).material,extra=finish(brake)
  const rim=finish(core).material
  rim.emissive.set(0xffc8bf)
  stop.emissive.set(0xff5a4e)
  back.emissive.set(0xecf5ff)
  extra.material.emissive.set(0xff111d)
  extra.material.emissiveIntensity=1.7
  function animate({night,headlights=night,braking,reversing}){
    stop.color.setScalar(headlights||braking?1:.55)
    stop.emissiveIntensity=braking?3.15:headlights?1.3:.025
    rim.color.setScalar(headlights||braking?1:.54)
    rim.emissiveIntensity=braking?1.6:headlights?.97:0
    back.emissiveIntensity=reversing?2.8:0
    back.color.setScalar(reversing?1:.46)
    extra.visible=!!braking
  }
  animate({})
  return {animate,outlets}
}
