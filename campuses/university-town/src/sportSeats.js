import {parts,patch,series} from './vehicleParts.js'
import {spline,bead,finishTrim} from './cabinTrim.js'
import {orange} from './m4Trim.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const black=0x101013,coal=0x242428,steel=0x98989c
const tilt=[.22,0,0],{cos,sin,PI}=Math

// Each section is measured along the inclined seat back. Front and rear
// cushions have different widths but share the same rolled shoulder seam.
function back(batch,x,m4,rear){
  const z=rear?1.31:.319,y=rear?.74:.763
  const p=(a,b,d)=>[x+a,y+cos(.22)*b-sin(.22)*d,z+sin(.22)*b+cos(.22)*d]
  const length=rear?.256:.293
  const cover=m4?orange:0x37363a,thread=m4?0x953d16:0xc7c5c5
  batch.box(black,...p(0,0,.025),.444,2*length,.147,.068,tilt)
  batch.box(cover,...p(0,0,-.009),.355,2*length-.008,.119,.05,tilt)
  // Lumbar pad with a perforated inset and pressed horizontal divisions.
  const panel=(u,v)=>{
    const a=2*u-1
    return p(a*(.134+.004*sin(PI*v)),length*(1.84*v-.91),
      -.081-.012*sin(PI*v)+.008*a**4+.0025*cos(8*PI*v))
  }
  patch(batch,m4?coal:0x515053,20,36,panel)
  for(const v of [.25,.5,.75])
    bead(batch,black,series(8,u=>panel(u,v)),.0014)
  for(const s of [-1,1]){
    const wing=(u,v)=>{
      const a=2*PI*u,t=2*v-1
      const r=Math.sqrt(Math.max(0,1-t**10))
      const wrap=rear?.075:m4?.123:.102
      const w=.192+.003*cos(2*PI*v)-.007*v**6
      return p(s*(w+.051*r*cos(a)),t*length,-.033+r*sin(a)*(wrap-.034*v))
    }
    patch(batch,cover,24,28,wing)
    bead(batch,black,series(16,t=>panel(s<0?0:1,t)),.0024)
    bead(batch,thread,series(16,t=>wing(.81,.054+.913*t)),.001)
    bead(batch,black,series(16,t=>wing(.95,.042+.88*t)),.0017)
  }
  const top=rear?1.073:1.143,depth=rear?1.382:.404
  const integrated=m4&&!rear
  if(integrated){
    batch.box(black,x,1.042,.399,.29,.188,.15,.069,tilt)
    batch.box(orange,x,1.047,.354,.258,.182,.111,.048,tilt)
    batch.box(black,x,1.035,.292,.109,.035,.016,.007,tilt)
    for(const [i,color] of [0x428edc,0x1d3389,0xd52935].entries())
      batch.box(color,x-.012+i*.012,1.036,.282,.011,.017,.003,0,[.22,0,-.32])
  }else for(const s of [-1,1]){
    const a=x+s*.067
    batch.line(steel,[a,top-.158,depth],[a,top,depth],.006)
    batch.oval(black,a,y+length-.01,depth,.032,.018,.032)
  }
  const h=rear?.159:.186
  batch.add(new RoundedBoxGeometry(.267,h,.145,3,.057),integrated?black:cover,x,top,depth,tilt)
  batch.add(new RoundedBoxGeometry(.254,h-.011,.091,3,.044),cover,x,top+.002,depth-.05,tilt)
  if(rear)return
  // Hard rear shell, map pocket and edge piping seen from the back bench.
  batch.box(0x303034,...p(0,-.008,.087),.406,.509,.064,.032,tilt)
  batch.box(black,...p(0,-.103,.12),.343,.264,.014,.007,tilt)
  const pocket=(u,v)=>{
    const t=2*u-1
    return p(.17*t,-.234+(.25-.035*(1-t*t))*v,.127+.028*(1-t*t)*v*v)
  }
  patch(batch,coal,20,8,pocket)
  bead(batch,black,series(12,t=>pocket(t,1)),.004)
  bead(batch,thread,series(12,t=>pocket(t,.968)),.00085)
  batch.box(black,...p(0,.168,.119),.193,.028,.01,.004,tilt)
  batch.box(m4?orange:steel,...p(0,.171,.125),.162,.006,.004,.002,tilt)
}

function bench(batch,m4){
  const color=m4?orange:0x39383b
  batch.box(black,0,.344,1.016,1.449,.216,.562,.058)
  batch.box(coal,0,.723,1.338,1.427,.538,.165,.072,tilt)
  batch.box(color,0,.427,.993,1.383,.147,.517,.06)
  batch.box(black,0,.729,1.285,.284,.509,.145,.042,tilt)
  batch.box(m4?coal:color,0,.739,1.246,.258,.464,.091,.039,tilt)
  batch.box(black,0,.9,1.233,.12,.023,.019,.008,tilt)
  if(!m4)batch.box(color,0,1.018,1.355,.218,.142,.124,.05,tilt)
  for(const s of [-1,1]){
    const x=s*.38
    back(batch,x,m4,true)
    const cushion=(u,v)=>{
      const a=2*u-1
      return [x+a*(.168-.02*v),.509+.024*cos(v*PI/2)-.009*a**4-.036*(1-v)**12,
        .756+v*.47+.021*a**4]
    }
    patch(batch,m4?coal:0x515053,20,20,cushion)
    for(const a of [-1,1]){
      batch.box(color,x+a*.201,.464,.998,.112,.162,.461,.054,[.056,0,0])
      bead(batch,m4?0x953d16:steel,series(12,t=>[x+a*.205,.555-.02*t,.823+.358*t]),.001)
    }
    // Rear belt follows the outer bolster from the shoulder to the anchor.
    const belt=spline([[s*.619,.976,1.392],[s*.611,.977,1.271],[s*.588,.87,1.219],
      [s*.605,.674,1.165],[s*.641,.562,1.187],[s*.663,.46,1.218]])
    const strap=(u,v)=>{
      const {x,y,z}=belt.getPoint(v)
      return [x+s*.045*(u-.5),y,z]
    }
    patch(batch,black,2,24,strap)
    for(const u of [.05,.95])bead(batch,0x47474a,series(16,t=>strap(u,t)),.0008)
    batch.box(steel,s*.609,.66,1.163,.034,.064,.012,.004,[.025,0,s*.29])
    batch.box(black,s*.606,.67,1.154,.043,.026,.009,.004,[.025,0,s*.29])
    buckle(batch,s*.137,.546,1.117)
  }
}

function buckle(batch,x,y,z){
  batch.box(black,x,y-.019,z,.036,.097,.057,.012,tilt)
  batch.box(0xb7242c,x,y+.03,z+.008,.029,.009,.041,.003,tilt)
}

// Separate pick targets let the tour hide only the occupied front backrest.
export function sportSeats(cab,m4){
  const model=m4?'M4':'A5'
  const make=name=>parts(cab,model+' · '+name,.035)
  function finish(batch,seat){
    const mesh=finishTrim(batch,.76,.39,`
      vec3 p=localTrim;
      float grain=fract(52.982*fract(dot(floor(p*1420.),vec3(.06711,.00584,.09552))));
      float shade=.40+.32*smoothstep(.38,1.18,p.y);
      vec2 uv=vec2(p.x,p.y<.542?p.z:p.y)*206.;
      float fade=1.-smoothstep(.6,1.9,length(fwidth(uv)));
      uv.x+=floor(uv.y)*.5;
      float holes=1.-smoothstep(.08,.235,length(fract(uv)-.5));
      float inset=(1.-smoothstep(.122,.14,abs(abs(p.x)-.38)))*(1.-smoothstep(.95,1.02,p.y));
      if(p.z<.68 && p.z>.28+.22*(p.y-.76)) inset=0.;
      outgoingLight*=shade*(.91+.16*grain)*(1.-.44*holes*fade*inset);
    `)
    mesh.userData.seat=seat
    return mesh
  }
  function front(s){
    const batch=make(s<0?'主驾靠背与头枕':'副驾靠背与头枕')
    back(batch,s*(m4?.38:.376),m4,false)
    buckle(batch,s*.138,.55,.123)
    return finish(batch,s<0?'driver':'passenger')
  }
  const rear=make('后排座椅与安全带')
  bench(rear,m4)
  finish(rear,'rear')
  return {driverBack:front(-1),passengerBack:front(1)}
}
