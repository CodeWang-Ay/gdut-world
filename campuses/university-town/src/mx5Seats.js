import {MathUtils,BufferGeometry,Float32BufferAttribute} from 'three'
import {node,parts,patch,series} from './vehicleParts.js'
import {spline,bead,pad,finishTrim,interiorColors} from './cabinTrim.js'

const {lerp,smoothstep:step}=MathUtils
const {PI,abs,sin,cos}=Math
const black=0x0c0d10,ink=0x1b1d22,vinyl=0x292c32,chrome=0xd3d6d7
const ivory=0xf4e9d7,butter=0xeedfc9,seam=0xc0aa8e,thread=0xfff3da
const tan=0x884b41,darkTan=0x7e4339,wax=0xd5ad98,welt=0x58302a

// Stitch marks follow the same cross-sections as the leather, including the
// turn over the leading edge. Narrow ribbons keep the thread in the same batch.
function stitch(batch,count,at,color=thread){
  const positions=[],indices=[],g=new BufferGeometry()
  for(let i=0;i<count;i++){
    const j=i*4
    for(const v of [-.00065,.00065])positions.push(...at(i/count,v,0),...at((i+.7)/count,v,1))
    indices.push(j,j+1,j+3,j,j+3,j+2)
  }
  g.setAttribute('position',new Float32BufferAttribute(positions,3))
  g.setIndex(indices);g.computeVertexNormals()
  batch.add(g,color,0,0,0)
}

function leather(batch,seat=true,role){
  const mesh=finishTrim(batch,.66,.35,`
    vec3 p=localTrim;
    float grain=fract(52.982*fract(dot(floor(p*1400.),vec3(.06711,.00584,.09552))));
    float side=abs(p.x);
    float light=.64+.23*smoothstep(.32,.97,p.y);
    float corner=1.-smoothstep(.38,.515,p.y);
    if(${seat}){
      float normalY=inverseTransformDirection(normal,viewMatrix).y;
      light*=1.-.21*smoothstep(.52,1.,normalY);
      light*=.56+.44*smoothstep(.25,.405,p.y);
      light*=1.-.38*smoothstep(.275,.46,p.z)*corner;
      light*=1.-.18*smoothstep(.16,.229,abs(side-.342));
      light*=1.-.20*smoothstep(.595,.688,p.z);
    }else{
      light*=.67+.33*smoothstep(.42,.68,p.y);
      light*=.65+.35*smoothstep(-.374,-.23,p.z);
      light*=1.-.24*smoothstep(.27,.62,p.z);
    }
    outgoingLight*=light*(.972+.056*grain);
  `)
  if(role)mesh.userData.seat=role
  // The saddle-coloured cabin pairs its stitched hide with black armrests.
  const recolor=interiorColors(mesh,[[ivory,seat?tan:ink],[butter,seat?darkTan:tan],[seam,welt],[thread,wax]])
  return value=>{
    recolor(value)
    mesh.material.roughness=value==='tan'?.43:.66
    mesh.material.envMapIntensity=value==='tan'?.64:.35
  }
}

function cushion(cab,x,crosswise,lengthwise,role){
  const mat=parts(cab,x<0?'MX-5 · 驾驶席坐垫':'MX-5 · 副驾驶席坐垫',.015)
  // The first rows curl under the knees. The seat gets narrower where it
  // meets the backs, leaving the belt receivers in the centre tunnel gap.
  const section=spline([[.13,.301,.047],[.176,.323,.011],[.198,.375,.002],
    [.207,.401,.031],[.214,.405,.091],[.218,.393,.177],[.216,.37,.319],[.207,.369,.47],
    [.185,.351,.532],[.166,.289,.553]])
  function point(t,u,dy=0){
    const {x:w,y,z}=section.getPoint(t)
    const f=abs(u),rise=step(t,.29,.75),crown=.016+.082*rise
    const roll=step(f,.61,.87)*crown*step(t,.13,.37)*(1-step(t,.82,1))
    const fold=.004*Math.exp(-(((f-.612)/.019)**2))
    const edge=.046*f**10
    return [x+w*u,y+roll-edge-fold-.008*f*f+dy,z+.021*f*f*(1-rise)]
  }
  patch(mat,ivory,58,30,(u,v)=>point(v,2*u-1))
  for(const s of [-1,1]){
    patch(mat,butter,24,6,(u,v)=>{
      const [a,y,z]=point(u,s)
      return [a+s*.004*sin(v*PI),lerp(y,.281,v),z]
    })
    bead(mat,seam,series(26,t=>point(.232+.645*t,s*.618,.0012)),.0012)
    const piping=(u,offset)=>point(.236+.637*u,s*(.841+offset),.001)
    bead(mat,seam,series(24,u=>piping(u,0)),.00088)
    stitch(mat,68,(u,v)=>piping(u,.004+v*6))
  }
  const front=(u,offset)=>point(.44+offset+.04*(u-.5)**2,(u-.5)*1.235,.0009)
  bead(crosswise,seam,series(22,t=>front(t,0)),.0009)
  for(const s of [-1,1])stitch(crosswise,59,(u,v)=>front(u,.006*s+v*1.44))
  // Double lockstitch down the centre of the saddle leather. Each thread
  // crosses the dark piping and disappears into a hole on the other side.
  const centre=(t,offset=0,dy=.0014)=>point(.17+.706*t,offset,dy)
  bead(lengthwise,welt,series(38,t=>centre(t)),.0023)
  for(const side of [-1,1]){
    stitch(lengthwise,106,(u,d)=>centre(u,side*.012+d*5,.0026),wax)
    stitch(lengthwise,106,(u,d,t)=>centre(u,side*(.011-.022*t)+d*4,.0039),wax)
  }
  return leather(mat,true,role)
}

function backrest(cab,x,role){
  const mat=parts(cab,x<0?'MX-5 · 驾驶席':'MX-5 · 副驾驶席',.015)
  const path=spline([[.171,.338,.468],[.204,.429,.478],[.214,.565,.522],
    [.221,.736,.566],[.187,.862,.591],[.143,.946,.613],[.129,1.045,.631],
    [.12,1.083,.64],[.08,1.111,.65],[0,1.12,.651]])
  const soft=t=>Math.sign(t)*abs(t)**.64
  function wrap(u,a,d=0){
    const {x:w,y,z}=path.getPoint(u)
    const side=soft(cos(a)),across=soft(sin(a))
    const roll=.096*step(abs(side),.46,.944)*step(u,.02,.23)*(1-step(u,.4,.63))
    const depth=(.066+(across<0?roll:.003))*Math.min(1,w/.095)
    return [x+w*side,y,z+depth*across-d]
  }
  patch(mat,ivory,56,38,(u,v)=>wrap(v,2*PI*u))
  for(const s of [-1,1]){
    const seamPoint=(t,a)=>wrap(.035+.93*t,-PI/2+s*a,.0017)
    bead(mat,seam,series(28,t=>seamPoint(t,.58)),.0012)
    stitch(mat,130,(u,v)=>seamPoint(u,.609+v*6))
    const side=t=>wrap(.037+.899*t,-PI/2+s*1.11,.0013)
    bead(mat,seam,series(32,side),.001)
  }
  const line=(u,off)=>wrap(.572+off,-PI/2+1.16*(u-.5),.0011)
  bead(mat,seam,series(16,u=>line(u,0)),.001)
  stitch(mat,47,(u,v)=>line(u,.004+v))
  return leather(mat,true,role)
}

function doorControls(cab,s){
  const driver=s<0
  const bank=node(cab,driver?'MX-5 · 主驾门控':'MX-5 · 副驾门控',s*.584,.495,-.022)
  bank.rotation.x=.36
  const plate=parts(bank,'MX-5 · 斜纹开关面板',.13)
  pad(plate,0x292c31,[[-.133,0,-.005,.009,.002],[-.115,0,-.006,.024,.008],
    [-.079,0,-.007,.038,.009],[-.013,0,-.007,.042,.009],[.062,0,-.008,.044,.01],
    [.088,0,-.005,.036,.008],[.117,0,-.001,.008,.002]])
  finishTrim(plate,.41,.48,`
    float diagonal=dot(localTrim.xz,vec2(1.,1.))*496.;
    float weave=sin(diagonal*6.28318)*(1.-smoothstep(.21,.88,fwidth(diagonal)));
    outgoingLight*=.69+.12*weave;
  `)
  const controls=parts(bank,driver?'后视镜旋钮、门锁与双窗升降键':'副驾车窗升降键',.08)
  const mark=0xc9caca
  if(driver){
    // Mirror selector, its circular thumb pad and the left/right legends.
    const dial=(color,bottom,top,r1,r2=r1)=>controls.line(color,[0,bottom,-.063],[0,top,-.063],r1,r2,28)
    dial(black,.001,.004,.025)
    dial(0x36363a,.004,.005,.0215)
    dial(black,.005,.011,.014,.012)
    dial(0x303035,.011,.013,.012,.01)
    controls.box(mark,0,.013,-.072,.001,.001,.003)
    for(const side of [-1,1]){
      const x=side*.017
      controls.box(mark,x-.001,.0052,-.069,.0007,.0003,.004)
      if(side<0)controls.box(mark,x,.0052,-.067,.003,.0003,.0007)
      else{
        controls.box(mark,x,.0052,-.071,.003,.0003,.0007)
        controls.box(mark,x,.0052,-.069,.003,.0003,.0007)
        controls.box(mark,x+.001,.0052,-.07,.0007,.0003,.002)
        controls.box(mark,x+.0006,.0052,-.068,.0007,.0003,.002,0,[0,.6,0])
      }
    }
    controls.box(black,0,.003,-.011,.055,.004,.039,.002)
    controls.box(vinyl,.0128,.005,-.011,.023,.005,.033,.002)
    // Central locking and the passenger window lock-out key.
    for(const side of [-1,1]){
      const z=-.011+side*.0083
      controls.box(vinyl,-.0128,.005,z,.023,.005,.015,.0016)
      controls.box(mark,-.0128,.0077,z+.001,.0048,.00035,.0033)
      const loop=side<0?0:.0017
      controls.box(mark,-.0142,.0077,z-.001,.0006,.0003,.003)
      controls.box(mark,-.0128+loop,.0077,z-.0024,.0035,.0003,.0006)
      controls.box(mark,-.0114+loop,.0077,z-.0016,.0006,.0003,.002)
    }
    for(const d of [-1,1]){
      controls.box(mark,.0128,.0077,-.011+d*.003,.009,.0003,.0008)
      controls.box(mark,.0128+d*.004,.0077,-.011,.0008,.0003,.006)
    }
    controls.box(mark,.0128,.0077,-.011,.001,.0004,.014,0,[0,.73,0])
  }
  const z=driver?.044:.018
  controls.box(black,0,.003,z,driver?.057:.03,.004,.051,.002)
  for(const x of driver?[-.0136,.0136]:[0]){
    controls.box(0x37373b,x,.005,z+.008,.024,.006,.029,.002,[.086,0,0])
    controls.box(mark,x,.009,z-.001,.011,.0007,.0017)
  }
  finishTrim(controls,.54,.22,'outgoingLight*=.75;')
}

function door(cabinet,s){
  const {soft,metal,paint,lining,base}=cabinet
  const at=(x,y,z)=>[s*x,y,z]
  const sweep=(batch,color,rows)=>pad(batch,color,rows.map(([z,x,y,w,h])=>[z,s*x,y,w,h]))
  const zAt=u=>lerp(-.541,.646,u)
  const top=z=>.789+.006*(z/.59)**2
  const shoulder=z=>.682+.012*step(z,-.31,.085)-.069*step(z,.128,.657)
  const lower=z=>.49+.078*(1-step(z,-.35,-.003))-.029*step(z,.1,.538)
  // Glossy door cap, rolled over the black window seal, with a shallow
  // crease that sweeps down behind the chrome interior door release.
  const cap=(u,v)=>{
    const z=zAt(u),h=shoulder(z)
    const y=lerp(h-.008,top(z),1-(1-v)**1.42)
    const x=.637+.005*sin(PI*v*2)+.048*v**7+.007*step(z,.39,.661)
    return at(x,y,z)
  }
  patch(paint,0x59071b,40,19,cap)
  bead(soft,black,series(25,u=>cap(u,1)),.0064)
  const panel=(u,v,d=0)=>{
    const z=zAt(u),curve=step(z,.355,.67)
    const x=.624-.007*sin(PI*v)+.015*v**9+.025*(1-v)**9+.019*curve
    return at(x-d,lerp(lower(z),shoulder(z),v),z)
  }
  patch(lining,butter,50,22,panel)
  const seamAt=(u,offset)=>panel(u,.86+offset,.00091)
  bead(lining,seam,series(30,u=>seamAt(u,0)),.001)
  stitch(lining,218,(u,v)=>seamAt(u,-.017+v*5))
  // Recessed latch with a curved chrome return and red lock tab.
  sweep(base,black,[[-.186,.635,.744,.004,.003],[-.165,.632,.736,.006,.024],
    [-.122,.632,.734,.008,.032],[-.053,.63,.733,.009,.031],[-.021,.633,.725,.007,.021],[-.014,.634,.72,.002,.003]])
  sweep(metal,chrome,[[-.177,.628,.75,.002,.002],[-.164,.623,.746,.006,.008],
    [-.137,.616,.727,.008,.01],[-.111,.614,.715,.009,.009],[-.082,.614,.712,.009,.007],
    [-.041,.622,.713,.008,.006],[-.026,.627,.719,.005,.005],[-.022,.63,.722,.001,.001]])
  base.box(vinyl,...at(.621,.735,-.051),.012,.025,.026,.004,[.22,0,0])
  base.box(0xc81a27,...at(.614,.736,-.058),.002,.018,.004,.001,[.22,0,0])
  // The black control ledge rises to the dash. Its trailing end tucks
  // underneath the narrower front edge of the padded armrest.
  sweep(base,ink,[[-.335,.634,.552,.006,.011],[-.232,.62,.539,.035,.024],
    [-.19,.614,.522,.046,.029],[-.096,.599,.483,.062,.034],[.027,.596,.434,.061,.037],
    [.081,.606,.415,.055,.04],[.312,.615,.438,.048,.045],[.54,.635,.414,.021,.04]])
  sweep(lining,ivory,[[.085,.608,.455,.014,.006],[.104,.6,.468,.043,.021],
    [.14,.599,.487,.052,.029],[.218,.603,.491,.052,.027],[.444,.613,.478,.05,.026],
    [.523,.626,.464,.037,.024],[.568,.638,.459,.006,.004]])
  const lip=spline([[.104,.556,.468],[.14,.546,.487],[.218,.55,.491],[.444,.562,.478],[.514,.583,.464]])
  const bound=(u,d=0)=>{
    const {x:z,y:x,z:y}=lip.getPoint(u)
    return at(x,y+d,z)
  }
  bead(lining,seam,series(24,u=>bound(u)),.00115)
  stitch(lining,107,(u,v)=>bound(u,.003+v))
  // An open storage trough and a satin sill strip below the door pocket.
  base.box(black,...at(.622,.313,.009),.084,.021,.769,.01)
  sweep(base,vinyl,[[-.41,.646,.338,.011,.032],[-.348,.608,.336,.021,.047],
    [-.276,.592,.335,.015,.045],[-.01,.592,.327,.015,.044],[.216,.602,.324,.016,.042],
    [.392,.622,.336,.022,.045],[.435,.648,.331,.01,.034]])
  base.box(ink,...at(.615,.252,.034),.14,.078,1.03,.027)
  base.box(0xc1c5c8,...at(.575,.291,-.035),.05,.005,.511,.002)
}

export function mx5Seats(cab,soft,metal,studio){
  const paint=parts(cab,'MX-5 · 酒红色门板',.39)
  const lining=parts(cab,'MX-5 · 米白色门板与扶手',.012)
  const base=parts(cab,'MX-5 · 地毯、门袋与车窗开关',.024)
  const driverSeat=node(cab,'MX-5 · 驾驶座')
  const passengerSeat=node(cab,'MX-5 · 副驾座')
  const horizontal=parts(cab,'MX-5 · 驾驶席与副驾驶席横缝线',.015)
  const vertical=parts(cab,'MX-5 · 驾驶席与副驾驶席纵缝线',.015)
  const finishes=[]
  base.box(black,0,.202,.07,1.372,.046,1.32)
  base.box(ink,0,.476,.692,1.386,.568,.085,.027)
  base.box(black,0,.493,-.534,1.362,.553,.121)
  base.box(ink,0,.733,.762,1.409,.115,.135,.033)
  for(const s of [-1,1]){
    base.box(ink,s*.691,.495,.079,.073,.552,1.3,.024)
    base.box(ink,s*.342,.229,-.191,.477,.011,.543,.005)
    base.box(black,s*.342,.281,.31,.408,.113,.51,.029)
    door({soft,metal,paint,lining,base},s)
    doorControls(cab,s)
    const role=studio&&(s<0?'driver':'passenger')
    finishes.push(cushion(cab,s*.342,horizontal,vertical,role))
    finishes.push(backrest(s<0?driverSeat:passengerSeat,s*.342,role))
    // Rear seat belt guides and buckle release buttons by the transmission tunnel.
    base.box(ink,s*.612,.773,.628,.076,.08,.119,.022)
    base.box(black,s*.602,.614,.618,.045,.332,.022,.004,[-.2,0,0])
    metal.box(0x8f9399,s*.602,.775,.574,.059,.011,.018,.004)
    base.box(black,s*.119,.39,.397,.033,.096,.054,.007,[-.23,0,0])
    base.box(0xee1235,s*.119,.437,.385,.025,.009,.039,.003,[-.23,0,0])
  }
  for(const x of [-.422,-.252]){
    base.line(ink,[x,.445,-.457],[x,.325,-.396],.012)
    base.box(vinyl,x,.32,-.392,x<-.3?.101:.052,x<-.3?.065:.116,.023,.008,[-.28,0,0])
    for(let i=-1;i<=1;i++)base.box(black,x+i*.014,.324,-.38,.007,.053,.003,0,[-.28,0,0])
  }
  finishes.push(leather(lining,false))
  const carpet=finishTrim(base,.73,.19,`
    float grain=fract(52.982*fract(dot(floor(localTrim*960.),vec3(.06711,.00584,.09552))));
    outgoingLight*=(.19+.54*smoothstep(.235,.57,localTrim.y))*(.9+.2*grain);
  `)
  finishes.push(interiorColors(carpet,[[0xc1c5c8,0x34383b]]))
  const cap=finishTrim(paint,.165,.85,`
    vec3 incident=normalize(vViewPosition);
    vec3 refl=inverseTransformDirection(reflect(-incident,normal),viewMatrix);
    float band=pow(max(0.,1.-abs(refl.y-.46)),14.);
    float haze=smoothstep(.762,.796,localTrim.y);
    outgoingLight=outgoingLight*vec3(.66,.51,.54)+vec3(.24,.064,.09)*haze*.28+vec3(.29,.23,.26)*band*.66;
  `)
  finishes.push(interiorColors(cap,[[0x59071b,0x960d19]]))
  const across=finishTrim(horizontal,.65,.3,'outgoingLight*=.56;')
  const along=finishTrim(vertical,.68,.27,'outgoingLight*=.55;')
  along.visible=false
  if(studio)across.userData.seat=along.userData.seat='cushion'
  return {
    setInterior(value){
      for(const apply of finishes)apply(value)
      across.visible=value==='ivory'
      along.visible=value==='tan'
    },
    occlude(seat){
      driverSeat.visible=seat!=='driver'&&seat!=='both'
      passengerSeat.visible=seat!=='passenger'&&seat!=='both'
    }
  }
}
