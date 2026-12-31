import {parts,series,patch,badge} from './vehicleParts.js'
import {bead,finishTrim} from './cabinTrim.js'

const {sin,cos,PI,abs}=Math
const ink=0x0d0d11,rim=0xc9c6c3,ash=0x75675b,violet=0xf69bff
const arch=z=>.588-.06*z+.008*Math.max(0,(-z-.31)/.225)**2
const width=z=>.102-.049*z
const curve=(u,v,r)=>Math.sign(r)*Math.pow(abs(r),.32)*(v-u)/2+(u+v)/2
const rounded=(x1,x2,z1,z2,n=60)=>series(n-1,i=>{
  const a=i*(n-1)/n*2*PI
  return [curve(x1,x2,cos(a)),curve(z1,z2,sin(a))]
})

// The cupholder lid and the surrounding open-pore veneer use the same
// inlays. Follow the crown of the tunnel rather than laying a decal over it.
function tunnel(cab,soft,metal,black,light){
  const wood=parts(cab,'烟灰木纹 · 纵向金属嵌条')
  const top=(t,z,h=0)=>[.015+t*width(z),arch(z)+.003*(1-t*t)+h,z]
  const f=(t,v,h)=>top(t,-.507+.473*v,h)
  patch(wood,ash,40,48,(u,v)=>f(u*2-1,v))
  for(let i=-5;i<=5;i++){
    patch(metal,0xf3ece5,1,32,(u,v)=>f(i*.17+(u-.5)*.00127/width(v*.473-.507),v,.00096))
  }
  const lid=rounded(-.743,.743,-.368,-.082)
  bead(black,ink,lid.map(([x,z])=>top(x,z,.0009)),.00115,true)
  bead(metal,0xb6a391,lid.map(([x,z])=>top(x*.992,z+.001,.001)),.00063,true)
  const lip=[[0,0],[.006,.007],[.012,.008],[.019,.008]]
  for(const [i,row] of lip.entries()){
    const [a,h]=row
    bead(metal,i===2?0x62554e:rim,series(10,t=>top(.322*(t*2-1)+.16,-.101+a+.005*(t*2-1)**2,.004+h)),i===2?.0011:.0033)
  }
  patch(metal,0xc8bbab,14,8,(u,v)=>top(.322*(u*2-1)+.16,-.101+.019*v+.005*(u*2-1)**2,.004+.008*sin(v*PI)))
  const outline=rounded(-1,1,-.512,-.035)
  const rail=outline.map(([x,z])=>top(x,z))
  bead(black,ink,rail,.0058,true)
  bead(metal,0x918994,rail.map(([x,y,z])=>[x,y+.004,z]),.0058,true)
  bead(light,violet,rail.map(([x,y,z])=>[x,y+.009,z]),.0023,true)
  for(const s of [-1,1]){
    patch(soft,0x252126,9,27,(u,v)=>{
      const [x,y,z]=f(s,v)
      return [x+s*(.018*sin(PI*u)+.02*u),y-.24*u,z]
    })
    bead(light,0xac3aff,series(22,t=>f(s,t*.92,-.005)),.0021)
    const seam=series(26,t=>{
      const [x,y,z]=f(s,t)
      return [x+s*.016,y-.038,z]
    })
    bead(soft,0x585153,seam,.00091)
  }
  soft.box(0x1c191f,0,.455,-.232,.235,.245,.493,.051)
  finishTrim(wood,.51,.39,`
    float u=localTrim.x-.015, v=localTrim.z;
    float f=u*345.+.6*sin(v*21.+u*25.)+.35*sin(v*42.);
    float fibre=.038*sin(f*6.3)+.043*sin(f*12.78)+.039*sin(f*30.);
    float fade=.39+.49*smoothstep(-.5,-.18,v);
    vec3 tint=vec3(.088,.009,.245)*exp(-abs(abs(u)-.106+.049*v)*95.);
    outgoingLight=outgoingLight*fade*(.82+.56*fibre+.045*sin(f*.86)) + tint;
  `)
}

function controls(cab,black,metal,light){
  const tilt=.414
  const p=(x,t,h=0)=>[x+.018,.625+t*sin(tilt)+h*cos(tilt),-.451-t*cos(tilt)+h*sin(tilt)]
  black.box(ink,...p(0,0),.24,.026,.044,.012,[tilt,0,0])
  metal.box(0xb2aaad,...p(0,0,.011),.223,.004,.034,.002,[tilt,0,0])
  black.box(0x15151b,...p(0,0,.014),.219,.005,.029,.002,[tilt,0,0])
  for(const x of [-.069,-.034,-.014,.014,.041,.073])metal.line(0x8a8089,p(x,-.008,.017),p(x,.008,.017),.00048)
  for(const [s,label] of [[-1,'DYNAMIC     P      ◉'],[1,'☆       ◀   ▶     VOL']]){
    badge(cab,label,'#fdf9ff','#161419',...p(s*.06,0,.017),.086,.008,[tilt-PI/2,0,0])
  }
  const a=[p(-.007,-.006,.017),p(0,.006,.017),p(.007,-.006,.017)]
  for(let i=0;i<3;i++)light.line(0xff525e,a[i],a[(i+1)%3],.001)
}

// Split leather armrest. Form the rounded leading edge and recess the
// release key so the trim casts a fine contact shadow around it.
function armrest(cab,metal,black){
  const leather=parts(cab,'对开式中央扶手与缝线')
  leather.box(0x242328,0,.536,-.006,.287,.116,.132,.029)
  leather.box(0x1b1a1c,0,.52,.247,.288,.134,.427,.045)
  metal.box(0x4b4643,0,.594,.007,.071,.007,.038,.003)
  metal.box(rim,0,.597,.007,.065,.007,.033,.003)
  for(let i=-4;i<=4;i++)metal.box(0xaaa3a1,0,.601,.007+.0029*i,.054,.0007,.001)
  black.box(ink,0,.568,.052,.267,.044,.006,.003)
  for(const s of [-1,1]){
    const section=(t,z)=>{
      const u=2*t-1
      const edge=1-Math.sqrt(Math.max(0,1-u**8))
      const front=1-Math.sqrt(Math.max(0,1-Math.max(0,(.102-z)/.046,(z-.386)/.062)**2))
      return [s*(.002+.145*t),.62-.027*edge-.034*front-.008*(z-.105)**2,z]
    }
    const pad=(u,v)=>section(u,.056+.392*v)
    patch(leather,0x343235,30,44,pad)
    for(const k of [0,1]){
      patch(leather,0x252426,1,25,(u,v)=>{
        const [x,y,z]=pad(k,v)
        return [x,y-.11*u,z]
      })
      patch(leather,0x28272b,30,1,(u,v)=>{
        const [x,y,z]=pad(u,k)
        return [x,y-.101*v,z]
      })
    }
    const stitch=(t,d)=>section(.068+.825*t,.078+d+.018*Math.exp(-t*11))
    for(const d of [0,.004]){
      for(let i=0;i<23;i++)leather.line(0x89847e,stitch(i/23,d),stitch((i+.57)/23,d),.00054)
      for(let i=0;i<48;i++){
        const z=.094+i*.006
        leather.line(0x89847e,section(.068+d*5,z),section(.068+d*5,z+.0033),.00055)
      }
    }
  }
  finishTrim(leather,.78,.36,`
    float fleck=fract(sin(dot(floor(localTrim*1340.),vec3(46.24,16.81,13.31)))*2182.);
    float crease=smoothstep(.001,.018,abs(localTrim.x));
    outgoingLight*=(.39+.50*crease)*(.88+.15*fleck);
    outgoingLight+=vec3(.038,.002,.12)*exp(-abs(localTrim.z+.035)*96.)*smoothstep(.566,.593,localTrim.y);
  `)
}

// The rear control surface leans towards the front seat backs. Build
// vents, knobs and sockets in the same local plane, facing the rear bench.
function rearClimate(cab,soft,light){
  const housing=parts(cab,'后排 · 中央出风口与空调面板',.19)
  const bright=parts(cab,'后排 · 镀铬风向拨片与温控旋钮',.62)
  const angle=-.445,rot=[angle,0,0]
  const at=(x,y,z=0)=>[x,.478+cos(angle)*y-sin(angle)*z,.555+sin(angle)*y+cos(angle)*z]
  const box=(batch,c,x,y,z,w,h,d,r)=>batch.box(c,...at(x,y,z),w,h,d,r,rot)
  const trim=(batch,c,x,y,w,h,z,r)=>bead(batch,c,
    rounded(x-w/2,x+w/2,y-h/2,y+h/2,32).map(([a,b])=>at(a,b,z)),r,true)
  soft.box(0x272529,0,.431,.448,.288,.296,.169,.039,[-.18,0,0])
  soft.box(ink,0,.353,.501,.264,.195,.16,.03)
  box(housing,0x29272a,0,-.016,-.043,.283,.27,.085,.033)
  const bezel=rounded(-.126,.126,-.066,.104,56)
  patch(housing,0x0a090d,56,1,(u,v)=>{
    const [x,y]=bezel[Math.round(u*56)%56]
    return at(x*v,.019+(y-.019)*v,.003)
  })
  patch(housing,0x151319,56,1,(u,v)=>{
    const [x,y]=bezel[Math.round(u*56)%56]
    return at(x,y,.003-v*.016)
  })
  trim(bright,0x978f91,0,.019,.246,.165,.004,.0022)
  trim(light,0xc272f6,0,.019,.254,.173,.002,.0011)
  for(const s of [-1,1]){
    const x=.059*s
    box(housing,0x040407,x,.058,.004,.105,.066,.006,.003)
    trim(bright,rim,x,.058,.106,.065,.009,.0031)
    for(const k of [-1,0,1])box(housing,0x393940,x+k*.023,.058,.008,.002,.058,.005,.0008)
    for(let j=-2;j<=2;j++){
      const y=.058+j*.011
      box(housing,0x353339,x,y,.011,.095,.0045,.009,.002)
      box(bright,0x827f82,x,y+.001,.015,.093,.0009,.002,.0004)
    }
    box(bright,rim,x,.058,.018,.04,.011,.009,.004)
    box(housing,0x202024,x,.058,.022,.028,.003,.002,.001)
    const u=.085*s,v=-.023
    const dial=(batch,c,h,d,r)=>batch.line(c,at(u,v,h),at(u,v,d),r,r,36)
    dial(housing,ink,.003,.009,.028)
    dial(bright,0xa9a5a5,.008,.021,.024)
    dial(housing,0x17171a,.021,.023,.021)
    for(let i=0;i<28;i++){
      const a=i*2*PI/28,dx=.024*cos(a),dy=.024*sin(a)
      bright.line(rim,at(u+dx,v+dy,.01),at(u+dx,v+dy,.02),.00075,.00075,5)
    }
    for(const k of [-1,1]){
      const c=k===1?0xff5946:0x50abff
      bead(light,c,series(6,t=>at(u+k*.017*cos(t*.88),v+.017*sin(t*.88),.0234)),.001)
    }
    box(bright,rim,u,v+.014,.0235,.002,.007,.001)
    const port=.032*s
    trim(bright,0x959498,port,-.1,.021,.009,.002,.0012)
    box(housing,ink,port,-.1,.001,.021,.009,.002,.001)
    box(bright,0xa5a5a5,port,-.1,.002,.013,.0014,.001)
  }
  badge(cab,'22°   AUTO   22°','#ecf4ff','#09090e',...at(0,-.021,.005),.097,.017,rot)
  for(let i=-2;i<=2;i++)box(bright,rim,i*.019,-.043,.007,.017,.004,.005,.0015)
  finishTrim(housing,.36,.38,`
    float upper=smoothstep(.315,.59,localTrim.y);
    outgoingLight*=.28+.39*upper;
    outgoingLight+=vec3(.041,.003,.085)*exp(-abs(abs(localTrim.x)-.127)*115.);
  `)
  finishTrim(bright,.27,.78,'outgoingLight*=.84;')
}

function rearCarpet(cab){
  const floor=parts(cab,'后排 · 短绒脚垫与中央地台')
  floor.box(0x29242b,0,.27,.703,.274,.116,.48,.048)
  for(const s of [-1,1]){
    const point=(x,z,h=0)=>[s*x,.246+h+.035*Math.max(0,(z-.703)/.179)**2,z]
    patch(floor,0x19171d,6,14,(u,v)=>point(.1+.63*u,.146+.732*v))
    const outline=rounded(.167,.67,.355,.802,48)
    const mat=(x,z,t,h)=>point(.4185+(x-.4185)*t,.5785+(z-.5785)*t,h)
    patch(floor,0x312d34,48,10,(u,v)=>mat(...outline[Math.round(u*48)%48],v,.004))
    bead(floor,0x4c4751,outline.map(([x,z])=>mat(x,z,1,.006)),.004,true)
    bead(floor,0x524952,outline.map(([x,z])=>mat(x,z,.956,.005)),.001,true)
    floor.box(0x19171c,.394*s,.289,.372,.416,.064,.08,.027)
  }
  finishTrim(floor,.94,.18,`
    vec3 tile=floor(localTrim*1320.);
    float grain=fract(52.982*fract(dot(tile,vec3(.06711,.00584,.09552))));
    float foot=exp(-4.*length(vec2(abs(localTrim.x)-.404,localTrim.z-.53)));
    grain=mix(grain,.5,smoothstep(.00065,.003,length(fwidth(localTrim))));
    outgoingLight*=.2+.23*grain;
    outgoingLight+=vec3(.013,.002,.038)*foot*(.65+.3*grain);
  `)
}

export function e300Console(cab,soft,metal,black,light){
  soft.box(ink,0,.352,-.055,.294,.283,1.143,.046)
  soft.box(0x1c1b1f,0,.437,.213,.273,.199,.531,.044)
  tunnel(cab,soft,metal,black,light)
  controls(cab,black,metal,light)
  armrest(cab,metal,black)
  rearClimate(cab,soft,light)
  rearCarpet(cab)
}
