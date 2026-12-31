import {parts,finish,patch,ribbon,series} from './vehicleParts.js'
import {bead} from './cabinTrim.js'
import {black,chrome,tail,deck} from './mx5Body.js'

const {sin,cos,PI,abs,sign}=Math
const tau=2*PI
const round=t=>sign(t)*abs(t)**.76

// The photograph shows a single smoked lens wrapping both round reflectors.
// Form the seals, reflector bowls and cover on the same curved rear panel.
function cluster(s,housing,glass,rings,backup){
  const at=(x,y,d)=>[s*x,y,tail(x,y)+d]
  const centre=.501,height=.592
  const outline=(t,r,d)=>{
    const c=round(cos(tau*t)),h=round(sin(tau*t))
    const x=centre+.203*r*c
    const y=height+.087*r*h*(1-.07*c)-.005*r*c
    return at(x,y,d)
  }
  patch(housing,black,56,8,(u,v)=>outline(u,v,.006))
  for(const [r,d,col,w] of [[1,.005,0x2d3034,.0038],[.966,.009,0x101116,.0033],[.908,.01,0x30333d,.0015]]){
    bead(housing,col,series(31,t=>outline(t*31/32,r,d)),w,true)
  }
  // Fine flutes behind the lens, above and below the short upright bar.
  for(const side of [-1,1])for(let i=-10;i<=10;i++){
    const x=centre+i*.006,y=height+side*.064
    housing.line(0x272c32,at(x,y,.009),at(x,y-side*.021,.009),.001)
  }
  for(const dir of [-1,1]){
    const x=centre+dir*.092,y=height-dir*.002
    const polar=(t,r,d)=>at(x+r*cos(tau*t),y+r*sin(tau*t),d)
    const band=(part,color,inner,outer,a,b)=>patch(part,color,44,1,
      (u,v)=>polar(u,inner+v*(outer-inner),a+v*(b-a)))
    band(housing,0x181b22,0,.07,.01,.009)
    band(housing,0x393e49,.068,.061,.009,.016)
    band(housing,0x07090e,.061,.053,.016,.02)
    band(housing,0x777d82,.053,.05,.02,.025)
    band(rings,0x989fa5,.05,.036,.025,.026)
    band(housing,0x424750,.036,.034,.026,.018)
    band(housing,0x090b10,.034,.028,.018,.014)
    for(let i=0;i<32;i++){
      patch(housing,[0x0f1117,0x272c31,0x15181e,0x1c1f24][i%4],1,1,(u,v)=>
        polar((i+u)/32,.008+.023*v,.01+.006*v))
    }
    band(housing,0x0a0d12,0,.009,.014,.011)
    patch(housing,0x101217,16,2,(u,v)=>polar(.032+.46*u,.032*v,.02+.003*v))
    ribbon(housing,0xb1b9c0,series(12,t=>polar(.13+t*.25,.052,.026)),.00125)
  }
  patch(backup,0x9398a2,20,2,(u,v)=>at(centre+.007*v*round(cos(tau*u)),
    height+.021*v*round(sin(tau*u)),.018))
  // The cover bows over the rings and returns to the seal along the perimeter.
  patch(glass,0x28313a,52,10,(u,v)=>outline(u,v,.012+.026*(1-v**5)))
}

function emblem(trim){
  const oval=t=>[.041*cos(tau*t),.728+.032*sin(tau*t),1.903-.009*sin(tau*t)]
  const rim=series(35,t=>oval(t*35/36))
  bead(trim,black,rim,.005,true)
  bead(trim,chrome,rim.map(([x,y,z])=>[x,y,z+.0035]),.003,true)
  for(const s of [-1,1]){
    const wing=[[0,.719,1.912],[s*.012,.733,1.908],[s*.027,.74,1.906],[s*.037,.746,1.903]]
    bead(trim,black,wing,.005)
    bead(trim,chrome,wing.map(([x,y,z])=>[x,y+.001,z+.0035]),.0036)
  }
}

export function mx5Tail(body,trim){
  const housing=parts(body,'双圆尾灯 · 反射碗与灯座',.27)
  const glass=parts(body,'双圆尾灯 · 熏黑灯罩',.26)
  const stop=parts(body,'刹车灯'),reverse=parts(body,'倒车灯'),brake=parts(body,'制动灯组')
  for(const s of [-1,1]){
    cluster(s,housing,glass,stop,reverse)
    ribbon(trim,0x494c53,[[s*.548,.694,tail(.548,.694)+.002],[s*.548,.672,tail(.548,.672)+.003]],.002)
    trim.box(black,s*.129,.679,tail(.129,.679)+.002,.105,.016,.025,.005)
    ribbon(trim,0x494c53,series(12,t=>{
      const x=s*(.215+.109*t),y=.68-.036*t
      return [x,y,tail(x,y)+.003]
    }),.002)
  }
  emblem(trim)
  const high=(u,v)=>{
    const x=.15*(u*2-1),z=1.772+.063*v
    return deck(x,z,.004+.021*sin(PI*v)*(1-(x/.15)**8))
  }
  patch(trim,0x25242b,26,6,high)
  ribbon(brake,0xff171b,series(20,t=>high(.05+.9*t,.68)),.007)
  // The dark lower valance turns under the bumper above the exhaust.
  patch(trim,0x1b1e24,48,4,(u,v)=>{
    const t=2*u-1,x=t*(.574-.063*v),y=.243+v*.065*(1-t**6)
    return [x,y,tail(x,y)+.004]
  })
  const outlets=[]
  for(const s of [-1,1]){
    const x=.49*s,y=.201,z=1.95
    trim.line(0x393b3f,[x,y,1.61],[x,y,z-.061],.051,.046,36)
    // Roll the metal around the opening and recess the soot-dark inner
    // sleeve. The inside wall is visible from the rear three-quarter view.
    const wall=(color,r0,r1,d0,d1)=>patch(trim,color,48,1,(u,v)=>{
      const r=v?r1:r0
      return [x+r*cos(tau*u),y+r*sin(tau*u),z+(v?d1:d0)]
    })
    wall(0x838b91,.047,.048,-.104,-.002)
    wall(0x1e2024,.039,.042,-.058,-.018)
    wall(0x41474d,.042,.043,-.018,0)
    wall(0x060708,0,.04,-.058,-.058)
    trim.ring(chrome,x,y,z,.0455,.003,[0,0,0])
    outlets.push([x,y,z+.005])
  }

  finish(housing).material.roughness=.32
  const lens=finish(glass).material
  lens.roughness=.14;lens.transparent=true;lens.opacity=.215;lens.depthWrite=false
  const lamps=finish(stop).material,back=finish(reverse).material,third=finish(brake)
  lamps.emissive.set(0xff0810)
  back.emissive.set(0xf4f7ff)
  third.material.emissive.set(0xff0d08)
  function animate({night,headlights=night,braking,reversing}){
    lamps.color.setScalar((braking||headlights)?.055:.69)
    lamps.emissiveIntensity=braking?3.2:headlights?.38:0
    back.emissiveIntensity=reversing?2.8:0
    back.color.setScalar(reversing?1:.47)
    third.visible=!!braking
  }
  animate({})
  return {animate,outlets}
}
