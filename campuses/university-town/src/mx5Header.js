import * as T from 'three'
import {mirrorGlass} from './a5Mirrors.js'
import {bead,finishTrim,interiorColors} from './cabinTrim.js'
import {parts,patch,series} from './vehicleParts.js'

const black=0x0d0e11,ink=0x1a1b20,vinyl=0x28292f,steel=0x7d8087
const {PI,cos,sin,sqrt}=Math

function bezel(outer,inner,depth,r){
  const shape=new T.Shape(),hole=new T.Path()
  for(const [path,[x,y,k]] of [[shape,outer],[hole,inner]]){
    path.moveTo(x-k,y)
    path.quadraticCurveTo(x,y,x,y-k);path.lineTo(x,k-y)
    path.quadraticCurveTo(x,-y,x-k,-y);path.lineTo(k-x,-y)
    path.quadraticCurveTo(-x,-y,-x,k-y);path.lineTo(-x,y-k)
    path.quadraticCurveTo(-x,y,k-x,y);path.closePath()
  }
  shape.holes.push(hole)
  return new T.ExtrudeGeometry(shape,{depth,bevelThickness:r,bevelSize:r,bevelSegments:2,curveSegments:5})
}

// The trim follows the existing windscreen curvature. Positive Z is towards
// the seats, so even the folded lower edge stays behind the glass.
function header(trim,at){
  const rail=(t,dy,dz)=>{
    const [x,y,z]=at(t,1)
    const taper=1-.82*T.MathUtils.smoothstep(Math.abs(t-.5),.464,.5)
    return [x*.988,y-.008+(dy+.008)*taper,z+.01+(dz-.01)*taper]
  }
  const section=[[-.001,.016],[-.006,.027],[-.011,.035],[-.019,.036],
    [-.022,.032],[-.026,.032],[-.029,.043],[-.034,.048],
    [-.041,.047],[-.045,.04],[-.048,.023],[-.045,.013],[-.031,.009]]
  patch(trim,vinyl,52,section.length-1,(u,v)=>
    rail(u,...section[Math.round(v*(section.length-1))]))
  bead(trim,black,series(24,t=>rail(t,-.023,.033)),.0022)
  bead(trim,ink,series(24,t=>rail(t,-.047,.032)),.004)
  // A recessed central release with separate folded visor edges on each side.
  trim.box(ink,0,1.187,-.182,.308,.051,.062,.019)
  trim.box(black,0,1.192,-.15,.109,.04,.035,.011)
  trim.box(vinyl,0,1.204,-.139,.099,.03,.038,.012)
  trim.box(0x070709,0,1.185,-.131,.089,.01,.006,.003)
  for(const s of [-1,1]){
    const side=t=>.5+s*(.13+.292*t)
    bead(trim,black,series(10,t=>rail(side(t),-.04,.047)),.009)
    bead(trim,vinyl,series(10,t=>rail(side(t),-.039,.049)),.008)
    const [x,y,z]=rail(.5+s*.45,-.026,.04)
    const angle=new T.Quaternion().setFromEuler(new T.Euler(-.08,-s*.15,-s*.3,'YXZ'))
    const point=(w,h,d)=>new T.Vector3(w,h,d).applyQuaternion(angle).add(new T.Vector3(x,y,z)).toArray()
    trim.box(black,x,y,z,.073,.048,.016,.007,angle)
    trim.add(bezel([.035,.023,.006],[.023,.014,.005],.014,.0025),ink,...point(0,0,.005),angle)
    trim.line(steel,point(-.008,-.007,.01),point(.008,-.007,.01),.0017)
  }
}

function pillar(trim,at,s){
  const wrap=(t,w,h,d)=>{
    const [x,y,z]=at((s+1)/2,t)
    return [x-s*w,y-h,z+d]
  }
  const section=[[.003,.001,.009],[.018,.005,.012],[.03,.014,.014],[.039,.024,.023],
    [.04,.032,.033],[.038,.041,.045],[.026,.044,.058],[.009,.026,.043],[0,.015,.02]]
  patch(trim,ink,20,section.length-1,(u,v)=>{
    const [w,h,d]=section[Math.round(v*(section.length-1))]
    const flare=.82+.62*(1-T.MathUtils.smoothstep(u,.19,.48))
    return wrap(u,w*flare,h,d*flare)
  })
  bead(trim,black,series(10,t=>wrap(t,.021,.01,.018)),.005)

  // Flush tweeters mounted on the inside of the lower A-pillar pads.
  const origin=new T.Vector3(...wrap(.223,.057,.03,.046))
  const axis=new T.Vector3(-s*.908,-.34,.19).normalize()
  const point=d=>origin.clone().addScaledVector(axis,d).toArray()
  trim.line(ink,point(-.009),point(.003),.024,.019,32)
  trim.line(0x383a41,point(.003),point(.004),.019,.018,32)
  const rotate=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),axis)
  trim.add(new T.TorusGeometry(.0185,.0015,5,32),ink,...point(.004),rotate)
  for(let i=-6;i<=6;i++){
    const dy=.0027*i
    const center=new T.Vector3(0,dy,.005).applyQuaternion(rotate).add(origin)
    trim.box(black,...center.toArray(),2*sqrt(.017**2-dy**2),.0015,.001,0,rotate)
  }
}

function mirror(trim){
  trim.line(ink,[0,1.183,-.183],[0,1.143,-.152],.014,.011,20)
  trim.box(black,0,1.161,-.169,.052,.02,.025,.005)
  for(const s of [-1,1])trim.box(steel,s*.014,1.165,-.156,.008,.003,.001)
  trim.box(ink,0,1.13,-.145,.216,.062,.034,.014)
  // Two nested rounded rectangles form the raised bezel. Keep the lip clear
  // of the live mirror's 199 × 47 mm image from the driver's offset position.
  trim.add(bezel([.108,.031,.014],[.102,.026,.0085],.008,.0013),black,0,1.13,-.131)
  trim.box(ink,0,1.098,-.133,.043,.01,.018,.004)
  trim.box(black,0,1.098,-.123,.015,.007,.004,.001)
  const power=series(12,t=>{
    const a=(.68+1.64*t)*PI
    return [.0018*cos(a),1.098+.0018*sin(a),-.1208]
  })
  bead(trim,0xdddddd,power,.00031)
  trim.line(0xdddddd,[0,1.098,-.1208],[0,1.1002,-.1208],.00032,.00032,6)
  trim.box(0xa6bc94,-.005,1.098,-.1208,.001,.001,.0003)
}

export function mx5Header(body,trim,at){
  header(trim,at)
  for(const side of [-1,1])pillar(trim,at,side)
  mirror(trim)
  // In the studio the mirror catches the headrest and its curved seam.
  // The rear camera fills the plane 1 mm in front of this glass on campus.
  const glass=parts(body,'MX-5 · 内后视镜玻璃',.08)
  glass.add(mirrorGlass(.2,.049,.007),0xf4e9d7,0,1.13,-.124)
  const face=finishTrim(glass,.29,.24,`
    vec2 p=(localTrim.xy-vec2(.0,1.13))*vec2(10.,40.);
    float edge=abs(p.x-.12)+.084*p.y+.039*p.y*p.y;
    float seam=abs(p.x-.17-.074*p.y-.019*p.y*p.y);
    float crease=smoothstep(.0,.061,seam);
    float bolster=smoothstep(.48,.62,edge)-smoothstep(.61,.68,edge);
    float light=(.44-.26*edge-.075*p.y+.1*bolster)*(.48+.52*crease);
    float stitch=1.-smoothstep(.002,.01,abs(seam-.023));
    light+=.08*stitch*step(.34,fract(p.y*8.));
    vec3 seat=outgoingLight*light;
    vec3 blind=vec3(.014,.017,.021)*(.6+.4*p.x)+.036*(1.-smoothstep(.79,.82,edge));
    outgoingLight=mix(seat,blind,smoothstep(.671,.695,edge));
    outgoingLight+=vec3(.042,.056,.085)*(.6-.45*p.y);
  `)
  face.material.side=T.FrontSide
  return interiorColors(face,[[0xf4e9d7,0x995042]])
}
