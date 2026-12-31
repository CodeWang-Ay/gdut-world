import {parts,patch,series} from './vehicleParts.js'
import {bead,finishTrim,pad,spline} from './cabinTrim.js'

const tan=0xaf795e,saddle=0x915c43,thread=0xdfb394,brushed=0xaab2b9
const {cos,PI,exp}=Math

// The thigh rest rolls around the front edge and into six separate flutes.
// Extra vertices either side of the five seams keep the drawn-in leather
// visible even at the edge of the wide garage camera.
function cushion(batch,soft,x,back,height){
  const profile=spline([[-.481,.373,.089],[-.53,.402,.124],[-.543,.464,.13],
    [-.519,.505,.145],[-.473,.516,.166],[-.39,.514,.173],[-.27,.499,.171],
    [-.133,.484,.163],[-.035,.479,.146],[.003,.46,.133]])
  function point(u,v){
    const {x:z,y,z:r}=profile.getPoint(v)
    const d=u*2-1,t=u*6
    const valley=exp(-((t-Math.round(t))**2)*420)
    return [x+d*r,y+height-.014*d**6-.0028*valley-.0009*cos(t*2*PI),back+z+.021*d**4*(1-v)]
  }
  patch(batch,tan,72,24,point)
  for(let j=1;j<6;j++)bead(batch,0x844e33,series(13,t=>point(j/6,.077+t*.866)),.00082)
  soft.box(saddle,x,.393+height,back-.243,.45,.139,.502,.061)
  for(const s of [-1,1]){
    const side=a=>x+a*s
    pad(batch,tan,[[-.45,side(.164),.412,.002,.002],[-.418,side(.17),.427,.034,.045],
      [-.365,side(.183),.445,.042,.05],[-.273,side(.192),.458,.044,.063],
      [-.147,side(.189),.464,.044,.067],[-.014,side(.181),.44,.032,.055],
      [.025,side(.175),.421,.002,.002]].map(([z,a,y,w,h])=>[z+back,a,y+height,w,h]))
    bead(batch,0xe0a17b,[[side(.174),.467+height,back-.416],[side(.186),.496+height,back-.364],
      [side(.194),.522+height,back-.272],[side(.191),.532+height,back-.139],[side(.183),.503+height,back-.035]],.00077)
  }
}

// Form each backrest in its own inclined plane. The bolsters follow the
// ribbed centre panel, including the shoulder taper at the headrest.
const ink=0x17151a
function backrest(batch,x,z,rear){
  const tilt=[.19,0,0]
  const p=(u,v,d=0)=>[x+u,.778+.982*v-.189*d,z+.189*v+.982*d]
  batch.box(saddle,...p(0,0,.026),.456,.62,.156,.066,tilt)
  const panel=(u,t)=>{
    const v=(t-.5)*.534
    const a=2*u-1,g=u*6
    const w=.161-.016*t**4
    const recess=.0037*exp(-((g-Math.round(g))**2)*250)
    return p(w*a,v,-.073-.012*cos(v*8)+.011*a**4+recess)
  }
  batch.box(tan,...p(0,0,-.031),.328,.57,.064,.03,tilt)
  patch(batch,tan,60,18,panel)
  for(let i=1;i<6;i++)bead(batch,0x82503c,series(16,t=>panel(i/6,t)),.00094)
  for(const side of [-1,1]){
    const roll=(u,t)=>{
      const a=2*PI*u
      const v=t*.57-.287
      const r=.055*Math.sqrt(Math.max(0,1-(2*t-1)**8))
      const center=.182-.029*t**5
      return p(side*(center+r*cos(a)),v,-.027+r*(rear?1.48:1.82)*Math.sin(a))
    }
    patch(batch,tan,22,32,roll)
    bead(batch,thread,series(24,t=>roll(.717,.09+t*.858)),.00084)
    batch.line(brushed,[x+side*.077,1.029,z+.081],[x+side*.077,1.17,z+.081],.0065)
    batch.oval(ink,x+side*.077,1.08,z+.081,.038,.012,.028)
  }
  const h=rear?1.146:1.201
  batch.box(saddle,x,h,z+.074,.285,.19,.147,.056,tilt)
  batch.box(tan,x,h,z+.025,.28,.172,.112,.053,tilt)
  if(rear)return
  // Leather map pocket, folded top edge and a recessed metal pull.
  batch.box(0x604539,...p(0,-.059,.1),.39,.452,.035,.017,tilt)
  batch.box(0x30292a,...p(0,-.072,.119),.374,.396,.013,.006,tilt)
  batch.box(0x19171c,...p(0,-.104,.13),.349,.255,.014,.006,tilt)
  const pocket=(u,v)=>{
    const a=2*u-1
    return p(.177*a,-.249+(.254-.034*(1-a*a))*v,.13+.032*(1-a*a)*v*v)
  }
  patch(batch,0x302c30,22,10,pocket)
  bead(batch,ink,series(18,t=>pocket(t,1)),.0055)
  bead(batch,0x786968,series(18,t=>pocket(t,.968)),.00089)
  batch.box(ink,...p(0,.197,.106),.209,.038,.018,.009,tilt)
  batch.box(0xc0b6a8,...p(0,.2,.115),.185,.012,.009,.004,tilt)
  batch.box(0x363339,...p(0,.202,.12),.157,.005,.002,0,tilt)
  for(const s of [-1,1])bead(batch,0xc9926d,series(12,t=>p(s*.204,.192-.395*t,.098)),.001)
  const seam=series(38,u=>{
    const a=2*PI*u*38/39,rounded=k=>Math.sign(k)*Math.abs(k)**.46
    const v=.041*rounded(Math.sin(a))
    return [x+.087*rounded(cos(a)),h+v-.013,z+.148+.19*v]
  })
  bead(batch,0x6f4636,seam,.0011,true)
}

function restraints(soft,metal,driver,passenger){
  const strap=(batch,centers,dx,dz)=>{
    const line=spline(centers)
    const edge=(u,v)=>{
      const {x,y,z}=line.getPoint(v)
      return [x+dx*(u-.5),y,z+dz*(u-.5)]
    }
    patch(batch,0x222127,2,24,edge)
    for(const k of [.048,.952])bead(batch,0x514d51,series(18,t=>edge(k,t)),.00069)
  }
  for(const s of [-1,1]){
    soft.box(0x27262a,.697*s,.68,.304,.045,.502,.102,.019)
    soft.box(ink,.673*s,1.112,.312,.047,.084,.089,.016)
    metal.box(0x928b88,.648*s,1.116,.307,.011,.026,.065,.004)
    const front=s<0?driver:passenger
    strap(front,[[s*.646,1.115,.309],[s*.636,.988,.296],[s*.635,.761,.272],[s*.633,.436,.229],[s*.621,.271,.223]],.004,.043)
    front.box(0x969499,.629*s,.791,.273,.011,.074,.036,.006)
    front.box(0x17151a,.623*s,.798,.273,.01,.035,.042,.004)
    strap(soft,[[s*.63,1.015,1.363],[s*.617,.982,1.242],[s*.578,.828,1.164],[s*.564,.556,1.112],[s*.58,.419,1.054]],.044*s,0)
    soft.box(ink,s*.61,.992,1.316,.085,.037,.069,.012)
    metal.box(0x969297,s*.573,.642,1.118,.031,.07,.01,.004,[.16,0,0])
    for(const [x,y,z] of [[.147,.515,.091],[.147,.552,1.013]]){
      soft.box(ink,s*x,y-.013,z,.037,.092,.064,.013,[.16,0,0])
      soft.box(0xb01d2c,s*x,y+.033,z+.005,.028,.008,.048,.003,[.16,0,0])
    }
  }
}

function armrest(bench){
  bench.box(0x714736,0,.751,1.258,.276,.476,.142,.05,[.19,0,0])
  bench.box(tan,0,.743,1.218,.256,.449,.114,.049,[.19,0,0])
  bench.box(tan,0,.571,.969,.269,.119,.481,.044)
  bench.box(0x271f21,0,.63,.864,.24,.012,.205,.006)
  bench.box(0x493731,0,.636,.864,.228,.006,.199,.003)
  for(const s of [-1,1]){
    const x=s*.051
    bench.line(ink,[x,.639,.863],[x,.641,.863],.041,.041,32)
    bench.ring(brushed,x,.642,.863,.042,.0024,[PI/2,0,0])
    bench.ring(0x383436,x,.642,.863,.032,.0016,[PI/2,0,0])
  }
  bead(bench,thread,[[-.124,.594,1.126],[-.124,.594,.78],[-.111,.594,.745],[0,.594,.733],
    [.111,.594,.745],[.124,.594,.78],[.124,.594,1.126]],.001)
}

export function e300Seats(soft,front,metal,cab,passenger){
  const bench=parts(cab,'后排靠背与头枕')
  const seat=parts(cab,'焦糖棕 · 六道绗缝穿孔座垫')
  soft.box(0x101013,0,.217,.214,1.603,.049,3.066,.02)
  soft.box(0x1e1b1b,0,.539,1.625,1.63,.834,.584,.055)
  soft.box(0x101013,0,.959,1.665,1.658,.032,.517,.015)
  soft.box(saddle,0,.349,1.071,1.35,.209,.529,.06)
  restraints(soft,metal,front,passenger)
  soft.box(saddle,0,.734,1.318,1.396,.504,.156,.065,[.18,0,0])
  for(const s of [-1,1]){
    const x=.38*s
    soft.box(0x101013,x,.281,.115,.448,.081,.512,.039)
    cushion(seat,soft,x,s>0?.379:.344,0)
    cushion(seat,soft,x,1.291,.018)
    backrest(s>0?passenger:front,x,.344,false)
    backrest(bench,x,1.291,true)
    metal.line(brushed,[x-.218,.266,-.124],[x-.218,.266,.366],.009)
  }
  soft.box(saddle,0,1.051,1.344,.228,.165,.146,.054)
  armrest(bench)
  const rear=finishTrim(bench,.74,.29,`
    float n=fract(52.982*fract(dot(floor(localTrim*1340.),vec3(.06711,.00584,.09552))));
    float shade=.33+.19*smoothstep(.49,.96,localTrim.y);
    float seams=smoothstep(.13,.17,abs(abs(localTrim.x)-.38));
    float dots=length(fract(localTrim.xy*172.)-.5);
    float holes=(1.-smoothstep(.08,.205,dots))*(1.-seams)*(1.-smoothstep(.97,1.051,localTrim.y));
    outgoingLight*=(shade+.038*n)*(1.-.234*holes);`)
  rear.userData.seat='rear'
  const cushions=finishTrim(seat,.79,.25,`
    vec2 uv=localTrim.xz*188.;
    uv.x+=mod(floor(uv.y),2.)*.5;
    float dotDistance=length(fract(uv)-.5);
    float holes=1.-smoothstep(.065,.197,dotDistance);
    float inset=1.-smoothstep(.154,.17,abs(abs(localTrim.x)-.38));
    float shade=smoothstep(.355,.513,localTrim.y);
    float grain=fract(sin(dot(floor(localTrim*1300.),vec3(.632,19.42,13.76)))*4811.);
    outgoingLight*=(.277+.193*shade+.031*grain)*(1.-.245*holes*inset);`)
  cushions.userData.seat='cushion'
}
