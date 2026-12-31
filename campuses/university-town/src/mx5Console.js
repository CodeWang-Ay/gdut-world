import * as T from 'three'
import {node,parts,patch,series} from './vehicleParts.js'
import {bead,pad,finishTrim,interiorColors} from './cabinTrim.js'

const {sin,cos,PI,abs,sign}=Math
const tau=2*PI,flat=[PI/2,0,0]
const cream=0xf4e9d7,beige=0xeedfc9,lining=0xbca88e,black=0x101114,hide=0x212429
const chrome=0xd2d7d9,steel=0x889096
const squared=t=>sign(t)*abs(t)**.64
const hoop=(kit,c,x,y,z,r,t)=>kit.add(new T.TorusGeometry(r,t,6,36),c,x,y,z,flat)
const disc=(kit,c,x,y,z,r,h)=>kit.line(c,[x,y,z],[x,y+h,z],r,r,36)

function tunnel(soft){
  soft.box(black,0,.284,.138,.23,.163,.947,.029)
  soft.box(beige,0,.374,.111,.235,.101,.784,.028)
  soft.box(hide,0,.412,.114,.199,.041,.694,.019)
  for(const s of [-1,1]){
    // Sweep the leather shoulders up into the two sides of the climate panel.
    const lip=t=>[s*(.102+.013*(1-t)**3),.429+.092*(1-t)**8,-.192+.645*t]
    pad(soft,cream,series(14,t=>{
      const [x,y,z]=lip(t)
      return [z,x,y-.029,.018,.03]
    }))
    const seam=t=>{
      const [x,y,z]=lip(t)
      return [x+s*.012,y-.008,z]
    }
    bead(soft,lining,series(16,seam),.001)
    for(let i=0;i<68;i++)soft.line(0xfff8e7,seam(i/68),seam((i+.61)/68),.0007,.0007,4)
  }
  soft.box(black,0,.423,-.13,.183,.022,.088,.012)
  // Padded armrest and its double stitched edge.
  pad(soft,cream,[[.249,0,.448,.077,.014],[.259,0,.448,.092,.026],
    [.278,0,.449,.099,.032],[.501,0,.452,.099,.032],[.548,0,.453,.09,.027],[.566,0,.453,.065,.015],[.57,0,.453,0,0]])
  for(const s of [-1,1]){
    soft.line(lining,[s*.094,.462,.268],[s*.094,.465,.546],.0011)
    for(let i=0;i<32;i++){
      const z=.272+.0083*i
      soft.line(0xfbf3df,[s*.093,.466,z],[s*.093,.466,z+.0045],.001,.001,4)
    }
  }
}

// Detachable cup holder beside the passenger's knee.
function cupHolder(group){
  const soft=parts(group,'MX-5 · 可拆杯架')
  const x=.173,z=-.059
  soft.box(black,.133,.353,z,.045,.055,.04,.007)
  disc(soft,black,x,.291,z,.039,.013)
  for(let i=0;i<4;i++){
    const a=i*PI/2
    soft.line(hide,[x+.037*sin(a),.298,z+.037*cos(a)],[x+.041*sin(a),.38,z+.041*cos(a)],.004)
  }
  hoop(soft,black,x,.38,z,.043,.006)
  hoop(soft,steel,x,.383,z,.043,.0011)
  return finishTrim(soft,.44,.34,'outgoingLight*=.59;')
}

function selector(cab,soft,bright){
  const x=.001,z=-.013
  function rim(u,v){
    const a=tau*u
    return [-.009+(.079+.011*v)*squared(sin(a)),.439-.007*v,
      z+(.076+.014*v+.009*v*cos(a))*squared(cos(a))]
  }
  patch(bright,chrome,48,3,rim)
  bead(bright,steel,series(30,t=>rim(t*30/31,0)),.0016,true)
  patch(soft,black,44,1,(u,v)=>{
    const [px,,pz]=rim(u,0)
    return [px*v,.437,pz*v]
  })
  // Taper and crease the gaiter where the lever emerges from the leather.
  function boot(a,v){
    const fold=.0038*sin(7*a-3*v)*sin(v*PI)
    const r=.05-.032*v+fold
    return [x+r*squared(sin(a)),.437+.073*v,z-.013*v+1.32*r*squared(cos(a))]
  }
  patch(soft,hide,44,14,(u,v)=>boot(tau*u,v))
  for(const a of [-.062,.062])for(let i=0;i<14;i++)
    soft.line(0xb0a99e,boot(a,i/14),boot(a,(i+.62)/14),.0011,.0011,5)
  disc(bright,steel,x,.508,z-.013,.02,.006)
  // The silver thumb rest sits above the double line of contrasting stitches.
  pad(soft,hide,[[-.066,x,.57,.012,.008],[-.058,x,.568,.026,.021],
    [-.036,x,.555,.031,.035],[-.017,x,.559,.029,.031],[-.005,x,.565,.022,.024],
    [.001,x,.564,.015,.013],[.004,x,.564,0,0]])
  soft.line(hide,[x,.512,z-.013],[x,.566,z-.014],.018,.027,32)
  bright.box(chrome,x,.586,-.033,.049,.012,.044,.006,[.07,0,0])
  soft.box(black,x,.591,-.033,.035,.005,.031,.002,[.07,0,0])
  bright.box(steel,x,.594,-.033,.031,.003,.024,.001,[.07,0,0])
  for(let i=0;i<11;i++){
    const y=.515+i*.0057,depth=-.008+.012*Math.min(1,i/7)
    for(const s of [-1,1]){
      soft.line(0xb0a99e,[x+s*.004,y,depth],[x-s*.004,y+.0037,depth+.0012],.00085,.00085,5)
    }
  }
  const mark=parts(cab,'MX-5 · 挡位指示灯')
  disc(mark,0xff4826,-.073,.438,-.039,.0026,.001)
  const lamp=mark.finish()
  lamp.material.emissive.set(0xff390b)
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas')
    canvas.width=128;canvas.height=512
    const c=canvas.getContext('2d')
    c.fillStyle='#f9f6ef';c.font='600 80px sans-serif';c.textAlign='center';c.textBaseline='middle'
    for(const [i,letter] of [...'PRND'].entries())c.fillText(letter,63,64+128*i)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const label=new T.Mesh(new T.PlaneGeometry(.023,.091),
      new T.MeshBasicMaterial({map,alphaTest:.4}))
    label.position.set(-.061,.438,-.005);label.rotation.x=-PI/2
    label.name='MX-5 · 自动挡';cab.add(label)
  }
  return ({speed=0,reversing})=>{lamp.position.z=reversing?.023:speed>=.01?.068:0}
}

function handBrake(soft,bright){
  const wrap=(t,v)=>{
    const a=tau*t,r=.032-.015*v+.005*sin(PI*3*v)*sin(PI*v)
    return [.06+.029*v+r*sin(a),.434+.079*v,.171-.077*v+r*(2.2-1.38*v)*cos(a)]
  }
  patch(soft,hide,32,16,wrap)
  const neck=[.089,.512,.094],tip=[.09,.603,.02]
  soft.line(hide,neck,tip,.017,.014,28)
  bright.line(steel,tip,[.09,.613,.012],.008,.007,20)
  for(const side of [-1,1]){
    const f=.97+side*.02
    const top=t=>[.087+.001*t+side*.0025,.522+.089*t,.107-.076*t]
    for(let i=0;i<18;i++){
      const a=i/18,b=(i+.66)/18
      soft.line(0xada99f,wrap(f,a),wrap(f,b),.001,.001,5)
      soft.line(0xbbbab8,top(a),top(b),.001,.001,5)
    }
  }
}

function rotary(soft,bright){
  const x=-.034
  soft.box(black,x,.433,.171,.106,.011,.157,.005)
  soft.box(0x2c2f34,x,.438,.169,.097,.006,.151,.003)
  for(const [z,r,h] of [[.14,.024,.023],[.212,.012,.012]]){
    disc(soft,black,x,.441,z,r+.006,.007)
    hoop(bright,steel,x,.448,z,r+.002,.0015)
    disc(bright,steel,x,.448,z,r,h)
    for(let i=0;i<32;i++){
      const a=i*PI/16,px=x+r*sin(a),pz=z+r*cos(a)
      bright.line(chrome,[px,.449,pz],[px,.447+h,pz],.00075,.00075,4)
    }
    hoop(bright,chrome,x,.448+h,z,r-.0015,.0021)
    disc(soft,0x2c3034,x,.448+h,z,r-.003,.001)
  }
  for(const s of [-1,1]){
    const px=x+s*.032
    soft.box(0x1c1e23,px,.442,.211,.026,.005,.047,.002)
    hoop(bright,chrome,px,.445,.204,.004,.001)
    bright.box(chrome,px,.445,.221,.007,.001,.001)
    if(s>0)bright.box(chrome,px,.445,.221,.001,.001,.007)
    soft.box(0x1c1e23,px,.442,.118,.024,.006,.034,.003)
    for(let i=-1;i<=1;i++)bright.box(chrome,px+i*.003,.445,.116,.001,.001,.007-.002*abs(i))
  }
}

export function mx5Console(cab){
  const group=node(cab,'MX-5 · 中控扶手与挡杆')
  const soft=parts(group,'MX-5 · 皮革扶手',.025),bright=parts(group,'MX-5 · 镀铬挡座与旋钮',.57)
  tunnel(soft)
  const cup=cupHolder(group)
  const shift=selector(group,soft,bright)
  handBrake(soft,bright);rotary(soft,bright)
  const leather=finishTrim(soft,.69,.36,`
    vec3 p=localTrim;
    float shade=.31+.35*smoothstep(.265,.47,p.y);
    float normalY=inverseTransformDirection(normal,viewMatrix).y;
    shade*=1.-.26*smoothstep(.52,1.,normalY);
    float grain=fract(52.982*fract(dot(floor(p*1190.),vec3(.06711,.00584,.09552))));
    float crease=smoothstep(.43,.48,p.y);
    float edge=1.-smoothstep(.38,.56,p.z);
    outgoingLight*=shade*(.93+.14*grain)*(.76+.24*edge);
    vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    outgoingLight+=.036*pow(max(0.,1.-abs(r.y-.41)),18.)*crease;
  `)
  finishTrim(bright,.25,.57,'outgoingLight*=.79;')
  const color=interiorColors(leather,[[cream,0x292b31],[beige,0x141619],[lining,0x151619],
    [0xfff8e7,0x524746],[0xfbf3df,0x524746],[0xb0a99e,0xb74238],[0xada99f,0xa93732],[0xbbbab8,0x943632]])
  shift.setInterior=value=>{
    color(value)
    cup.visible=value==='ivory'
  }
  return shift
}
