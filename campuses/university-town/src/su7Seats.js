import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {parts,patch,series} from './vehicleParts.js'
import {bead,spline,finishTrim} from './cabinTrim.js'

const ink=0x141519,black=0x090b0e,leather=0x252629,hide=0x212226
const blue=0x1052a5,thread=0x636267,alloy=0xaaaaae
const {sin,cos,PI}=Math,tilt=[.218,0,0]

// A curved perforated insert runs between two rolled shoulder bolsters.
// Use the same side profile for both rows but less rake on the rear wings.
function back(batch,x,rear){
  const z=rear?1.32:.27,y=rear?.762:.736,h=rear?.247:.321
  const p=(a,b,d)=>[x+a,y+b*cos(tilt[0])-d*sin(tilt[0]),z+b*sin(tilt[0])+d*cos(tilt[0])]
  batch.add(new RoundedBoxGeometry(.464,2*h,.15,2,.071),ink,...p(0,0,.02),tilt)
  batch.box(hide,...p(0,0,-.008),.367,2*h-.014,.112,.046,tilt)
  const insert=(u,v)=>{
    const t=2*u-1
    return p(t*(.144-.014*v**4),h*(1.81*v-.9)-.034*t*t,
      -.077-.014*sin(PI*v)+.007*t**4+.002*cos(PI*6*v))
  }
  patch(batch,leather,22,26,insert)
  for(const v of [.32,.68])bead(batch,ink,series(10,t=>insert(t,v)),.0015)
  for(const s of [-1,1]){
    const edge=(u,v)=>{
      const a=u*2*PI,t=2*v-1,r=Math.sqrt(Math.max(0,1-t**8))
      const depth=rear?.073:.104-.04*v
      return p(s*(.194-.031*v**6+.052*r*cos(a)),h*t,-.037+depth*r*sin(a))
    }
    patch(batch,hide,22,30,edge)
    bead(batch,thread,series(16,t=>edge(.705,.035+.91*t)),.00086)
    bead(batch,ink,series(16,t=>insert(s<0?0:1,t)),.0021)
    if(!rear)bead(batch,blue,series(18,t=>edge(.931,.065+.82*t)),.0022)
  }
  const top=rear?1.083:1.138,depth=rear?1.38:.356
  if(rear){
    for(const s of [-1,1])batch.line(alloy,[x+s*.066,.973,depth],[x+s*.066,top,depth],.006)
  }else{
    batch.box(ink,...p(0,.303,.009),.277,.188,.137,.06,tilt)
    batch.box(black,...p(0,.236,-.072),.162,.036,.024,.011,tilt)
    batch.box(alloy,...p(0,.243,-.085),.143,.005,.005,.002,tilt)
  }
  batch.add(new RoundedBoxGeometry(.28,rear?.174:.213,.157,3,.071),hide,x,top,depth,tilt)
  batch.add(new RoundedBoxGeometry(.259,rear?.151:.187,.094,3,.046),leather,x,top,depth-.042,tilt)
  if(rear)return
  // Storage pocket and the accessory mount on the back of each front seat.
  batch.box(0x323338,...p(0,-.025,.095),.396,.502,.06,.029,tilt)
  batch.box(black,...p(0,.149,.127),.19,.043,.016,.008,tilt)
  batch.box(alloy,...p(0,.156,.136),.161,.004,.003,.001,tilt)
  batch.box(black,...p(0,-.131,.124),.338,.253,.021,.01,tilt)
  const pocket=(u,v)=>{
    const a=u*2-1
    return p(.17*a,-.26+v*(.265-.039*(1-a*a)),.136+.032*v*v*(1-a*a))
  }
  patch(batch,hide,16,8,pocket)
  bead(batch,black,series(12,t=>pocket(t,1)),.005)
  bead(batch,thread,series(12,t=>pocket(t,.966)),.001)
}

function bench(batch){
  batch.box(ink,0,.337,1.012,1.46,.23,.577,.064)
  batch.box(leather,0,.437,1.018,1.415,.142,.555,.056)
  batch.box(ink,0,.751,1.352,1.471,.508,.17,.07,tilt)
  batch.box(black,0,.753,1.276,.304,.502,.137,.049,tilt)
  batch.box(hide,0,.758,1.256,.286,.476,.131,.049,tilt)
  batch.box(ink,0,.933,1.225,.127,.025,.018,.009,tilt)
  batch.box(hide,0,1.033,1.356,.241,.141,.121,.051,tilt)
  for(const s of [-1,1]){
    const x=s*.391
    back(batch,x,true)
    batch.box(leather,x,.478,.997,.344,.099,.478,.047,[.05,0,0])
    for(const a of [-1,1]){
      batch.box(hide,x+.199*a,.472,1.01,.116,.157,.493,.056,[.064,0,0])
      bead(batch,thread,series(10,t=>[x+.206*a,.563-.023*t,.821+.359*t]),.001)
    }
    const strap=spline([[s*.658,.977,1.402],[s*.635,.975,1.271],
      [s*.596,.891,1.203],[s*.606,.683,1.153],[s*.668,.463,1.211]])
    patch(batch,black,2,24,(u,v)=>{
      const {x,y,z}=strap.getPoint(v)
      return [x+s*.046*(u-.5),y,z]
    })
    batch.box(alloy,s*.606,.682,1.148,.036,.052,.009,.004,[0,0,s*.155])
    batch.box(black,s*.606,.688,1.142,.047,.024,.008,.004,[0,0,s*.155])
    batch.box(black,s*.144,.532,1.139,.031,.089,.059,.013,tilt)
    batch.box(0xc32832,s*.144,.574,1.145,.026,.008,.044,.003,tilt)
  }
}

// The vents sit directly below the existing .44 m centre armrest end.
function vents(cab){
  const batch=parts(cab,'SU7 · 后排出风口和充电接口',.2)
  batch.box(ink,0,.376,.321,.295,.332,.231,.059)
  batch.box(black,0,.409,.433,.246,.165,.032,.015)
  batch.box(alloy,0,.44,.451,.219,.054,.008,.004)
  batch.box(black,0,.44,.455,.214,.049,.008,.004)
  for(const s of [-1,1]){
    for(let i=-1;i<=1;i++)batch.box(0x393a3e,.053*s,.44+i*.012,.46,.096,.003,.006)
    batch.box(alloy,.053*s,.44,.464,.039,.006,.007,.003)
    batch.box(0x70747b,.028*s,.367,.449,.027,.013,.009,.004)
    batch.box(black,.028*s,.367,.454,.022,.007,.003,.001)
  }
  batch.box(blue,0,.485,.439,.218,.005,.023,.002)
  finishTrim(batch,.48,.37,'outgoingLight*=.39+.34*smoothstep(.22,.52,localTrim.y);')
}

export function su7Seats(cab){
  function seat(name,key,build){
    const batch=parts(cab,'SU7 · '+name,.045)
    build(batch)
    const mesh=finishTrim(batch,.76,.39,`
      vec3 p=localTrim;
      float grain=fract(52.982*fract(dot(floor(p*1450.),vec3(.06711,.00584,.09552))));
      float rear=step(.7,p.z);
      vec2 uv=vec2(p.x,p.y<.55?p.z:p.y)*229.;
      float holes=1.-smoothstep(.09,.26,length(fract(uv)-.5));
      float inset=1.-smoothstep(.115,.142,abs(abs(p.x)-mix(.423,.391,rear)));
      float face=1.-step(mix(.27,1.32,rear)+.22*(p.y-.74),p.z);
      inset*=face*(1.-smoothstep(.92,1.,p.y))*(1.-smoothstep(.58,1.75,length(fwidth(uv))));
      outgoingLight*=(.91+.18*grain)*(.42+.32*smoothstep(.26,1.,p.y))*(1.-.42*holes*inset);
    `)
    mesh.userData.seat=key
    return mesh
  }
  vents(cab)
  seat('后排座椅和安全带','rear',bench)
  const driverBack=seat('主驾靠背和头枕','driver',batch=>back(batch,-.423,false))
  const passengerBack=seat('副驾靠背和头枕','passenger',batch=>back(batch,.423,false))
  return {driverBack,passengerBack}
}
