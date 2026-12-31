import {node,parts,patch,ribbon,series,finish} from './vehicleParts.js'
import {finishTrim,pad,bead,spline} from './cabinTrim.js'
import {mx5Driver} from './mx5Driver.js'
import {ae86Dash} from './ae86Dash.js'
import {ae86Lining} from './ae86Glass.js'

const fabric=0x38282a,burgundy=0x652c2e,vinyl=0x221e20,dark=0x151418

const upholstered=batch=>finishTrim(batch,.74,.28,'outgoingLight*=.67+.21*smoothstep(.25,.82,localTrim.y);')
const backrest=batch=>finishTrim(batch,.77,.28,'outgoingLight*=.72;')

function seats(cab,interior,studio){
  const front=node(cab,'AE86 · 前排座椅')
  // The road hides both backs as one. Keep each right-hand-drive seat
  // independently selectable in the showroom, including its cushion.
  const pair=studio?null:parts(front,'AE86 · 高侧翼桶椅与背带',.015)
  const rear=studio?parts(cab,'AE86 · 后排座椅',.018):interior
  const backs={}
  for(const s of [-1,1]){
    const x=s*.33
    const name=s>0?'主驾':'副驾'
    const seats=pair??parts(front,'AE86 · '+name+'桶椅靠背',.015)
    const base=studio?parts(cab,'AE86 · '+name+'坐垫',.018):interior
    base.box(0x121112,x,.298,.18,.481,.116,.494,.023)
    base.box(fabric,x,.369,.125,.484,.119,.511,.043,[.105,0,0])
    for(const side of [-1,1]){
      base.box(vinyl,x+side*.208,.415,.132,.108,.117,.458,.049,[.115,0,-side*.08])
      seats.box(dark,x+side*.191,.637,.359,.11,.506,.195,.054,[.202,0,-side*.08])
    }
    seats.box(dark,x,.74,.444,.46,.633,.133,.054,[.22,0,0])
    seats.box(fabric,x,.705,.396,.364,.565,.133,.05,[.22,0,0])
    seats.box(dark,x,1.099,.517,.257,.22,.133,.06,[.19,0,0])
    seats.box(fabric,x,1.093,.484,.228,.188,.12,.039,[.19,0,0])
    seats.box(dark,x,.956,.43,.263,.06,.136,.021,[.22,0,0])
    for(let i=0;i<7;i++){
      const y=.47+.061*i
      seats.box(burgundy,x,y,.329+.222*(y-.705),.292,.053,.022,.01,[.22,0,0])
      base.box(burgundy,x,.428-.104*(i*.054-.183),-.05+i*.054,.297,.023,.049,.009,[.105,0,0])
    }
    // Charcoal passenger seat and a red shoulder harness on the driver's side.
    if(s>0)for(const k of [-1,1]){
      const belt=(u,v)=>[x+k*(.066+.022*v+.049*Math.sin(Math.PI*v))+.022*(2*u-1),.958-.546*v,.359-.12*v-.05*v**6]
      patch(seats,0x9b171e,2,12,belt)
      ribbon(seats,0x431314,series(14,t=>belt(0,t)),.002)
      ribbon(seats,0x431314,series(14,t=>belt(1,t)),.002)
      seats.box(0x454343,...belt(.5,.57),.052,.043,.018,.004,[.2,0,0])
    }
    if(studio){
      const seat=s>0?'driver':'passenger'
      backs[seat]=backrest(seats)
      backs[seat].userData.seat=seat
      upholstered(base).userData.seat=seat
    }
    for(const k of [-1,1])
      rear.line(0x808083,[x+k*.075,.922,1.285],[x+k*.075,1.036,1.315],.008)
    rear.box(vinyl,x,1.019,1.315,.264,.14,.12,.036,[.22,0,0])
    rear.box(fabric,x,.699,1.219,.579,.545,.139,.042,[.269,0,0])
    rear.box(fabric,x,.392,.984,.588,.153,.463,.04)
    for(let i=0;i<7;i++)
      rear.box(0x502a2c,x,.511+i*.06,1.092+i*.0165,.416,.054,.012,.005,[.268,0,0])
  }
  if(pair)backrest(pair)
  else upholstered(rear).userData.seat='rear'
  return (inside,seat)=>{
    if(!studio)front.visible=!inside
    else{
      backs.driver.visible=!inside||seat!=='driver'
      backs.passenger.visible=!inside||seat!=='passenger'
    }
  }
}

function door(s,trim){
  trim.box(vinyl,s*.695,.564,.516,.05,.644,2.285,.022)
  trim.box(dark,s*.697,.844,.454,.058,.074,2.318,.016)
  trim.box(fabric,s*.686,.693,.314,.041,.228,1.689,.016)
  trim.box(burgundy,s*.666,.668,.13,.016,.113,1.345,.008)
  trim.box(dark,s*.65,.593,.041,.098,.084,.692,.025)
  trim.box(vinyl,s*.649,.65,.115,.052,.156,.083,.015,[.37,0,0])
  trim.box(0x0b0b0e,s*.662,.739,-.144,.026,.071,.153,.008)
  trim.box(0x95928c,s*.644,.74,-.136,.012,.02,.111,.004)
  trim.box(0x171214,s*.673,.435,.094,.058,.15,.554,.02)
  trim.box(0x3b3233,s*.681,.62,.55,.034,.494,.039,.004)
  for(let n=0;n<12;n++)trim.box(dark,s*.659,.4+n*.009,-.288,.015,.005,.113)
}

function tunnel(soft,metal){
  soft.box(dark,0,.372,.089,.225,.145,.856,.029)
  soft.box(0x352e2d,0,.433,-.096,.218,.052,.377,.016)
  metal.box(0x111216,0,.459,-.117,.193,.009,.212,.004)
  for(let n=0;n<6;n++)
    soft.box(vinyl,0,.471+.012*n,-.103,.154-.019*n,.024,.148-.016*n,.012)
  metal.line(0x959598,[0,.496,-.121],[0,.616,-.087],.01)
  soft.oval(0x17171c,0,.622,-.085,.068,.081,.068)
  metal.line(0x4e5051,[0,.659,-.085],[0,.664,-.085],.016)
  soft.box(vinyl,0,.462,.359,.196,.096,.259,.026)
  metal.line(0x38383c,[.05,.456,.271],[.061,.517,.11],.017)
  soft.line(dark,[.061,.517,.11],[.069,.556,.002],.022)
  metal.line(0xa1a2a6,[.069,.556,.002],[.07,.559,-.009],.011)
}

function mapPocket(group,s){
  const seat=s>0?'driver':'passenger'
  const panel=parts(group,s>0?'AE86 · 右座背袋':'AE86 · 左座背袋',.015)
  const p=(x,y,d)=>[s*.33+x,.74+.976*y-.218*d,.444+.218*y+.976*d]
  const tilt=[.22,0,0]
  panel.box(vinyl,...p(0,0,.065),.379,.506,.018,.009,tilt)
  panel.box(0x120f13,...p(0,-.062,.077),.347,.316,.009,.004,tilt)
  const skin=(u,v)=>{
    const t=2*u-1,bow=1-t*t
    return p(.174*t,-.225+v*(.304-.032*bow),.083+v*v*bow*.031)
  }
  patch(panel,0x312628,18,12,skin)
  bead(panel,dark,series(14,t=>skin(t,1)),.006)
  bead(panel,0x855757,series(14,t=>skin(t,.961)),.001)
  for(const k of [-1,1])bead(panel,0x554043,series(12,t=>p(k*.178,t*.461-.23,.074)),.0012)
  panel.box(dark,...p(0,.201,.079),.163,.036,.012,.006,tilt)
  panel.box(0x7e6c69,...p(0,.207,.085),.136,.008,.003,.001,tilt)
  const mesh=backrest(panel)
  mesh.userData.seat=seat
  return mesh
}

// The showroom camera can look out of the hatch, up at the padded
// headliner or down between the two rear cushions.
function surround(cab){
  const group=node(cab,'AE86 · 车内环视')
  const trim=parts(group,'AE86 · 车顶内衬、门柱及行李盖板')
  const bench=parts(group,'AE86 · 后排绒布与安全带',.018)
  ae86Lining(trim)
  trim.box(dark,0,.258,1.23,1.373,.052,.408,.012)
  trim.box(vinyl,0,.287,.593,.196,.109,.42,.042)
  trim.box(0x292426,0,.88,1.539,1.387,.06,.484,.021)
  trim.box(dark,0,.799,1.375,1.369,.207,.073,.018)
  trim.box(vinyl,0,1.287,.414,.156,.038,.093,.013)
  trim.box(0xffecd2,0,1.266,.414,.106,.01,.067,.005)
  trim.box(dark,.065,1.264,.414,.014,.009,.033,.003)
  bench.box(fabric,0,.391,.984,.179,.15,.458,.032)
  bench.box(fabric,0,.696,1.222,.192,.543,.135,.04,[.269,0,0])
  for(const s of [-1,1]){
    // Folded sun visors and folding handles above the doors.
    trim.box(0x493f41,s*.317,1.268,-.021,.43,.032,.177,.014,[-.06,0,-s*.046])
    trim.line(vinyl,[s*.121,1.258,-.101],[s*.53,1.241,-.101],.008)
    const grip=[[.225,1.266],[.231,1.234],[.248,1.221],[.372,1.221],[.389,1.234],[.395,1.266]]
    ribbon(trim,vinyl,grip.map(([z,y])=>[s*.531,y,z]),.012)
    for(const z of [.225,.395])trim.box(vinyl,s*.531,1.265,z,.048,.027,.047,.01)
    // B-pillar retractor and belt with a plain stamped tongue.
    trim.box(dark,s*.62,1.09,.524,.044,.075,.067,.016)
    patch(trim,0x17161b,2,10,(u,v)=>[s*(.599+.025*v),1.091-.757*v,.506+.042*u-.081*v])
    trim.box(0x999797,s*.605,.693,.486,.012,.058,.038,.005)
    trim.box(dark,s*.596,.704,.486,.013,.024,.045,.005)
    trim.box(vinyl,s*.641,.548,.92,.081,.088,.417,.028)
    trim.box(burgundy,s*.666,.668,.98,.016,.113,.36,.008)
    trim.box(vinyl,s*.335,.268,.582,.409,.015,.309,.007)
    for(const r of [.028,.036,.044,.052,.06,.068])
      trim.ring(dark,s*.478,.912,1.485,r,.0023,[Math.PI/2,0,0])
    for(let i=0;i<6;i++)
      bench.box(0x502a2c,s*.33,.469,.796+i*.058,.415,.016,.051,.008)
    // The two outer bolsters rise over the rear wheel tubs.
    pad(bench,fabric,[[.763,.449,.012,.012],[.814,.449,.067,.045],[.929,.469,.093,.095],
      [1.035,.504,.097,.137],[1.14,.528,.099,.14],[1.249,.539,.088,.112],[1.306,.512,0,0]]
      .map(([z,y,w,h])=>[z,s*.593,y,w,h]))
    // Curl the webbing round the raised bolster into the cushion gap.
    // Rotate its width through a quarter turn to follow the inside face.
    const strap=spline([[s*.585,.944,1.361],[s*.561,.969,1.241],[s*.556,.896,1.192],
      [s*.549,.68,1.12],[s*.532,.647,1.07],[s*.5,.615,1.034],
      [s*.485,.57,1.019],[s*.483,.475,1.016],[s*.487,.43,1.017]])
    const belt=(u,v)=>{
      const {x,y,z}=strap.getPoint(v)
      const d=.041*(u-.5),a=Math.PI*.5*Math.min(1,Math.max(0,(v-.38)*3.2))
      return [x+s*d*Math.cos(a),y,z-d*Math.sin(a)]
    }
    patch(bench,dark,2,36,belt)
    for(const edge of [.05,.95])bead(bench,0x3c3538,series(26,t=>belt(edge,t)),.0008)
    bench.box(0x837775,s*.552,.784,1.143,.035,.058,.012,.005,[.32,0,0])
    bench.box(dark,s*.552,.789,1.136,.045,.022,.009,.004,[.32,0,0])
    bench.box(dark,s*.088,.479,1.051,.039,.056,.065,.008,[.32,0,0])
    bench.box(0xb22024,s*.088,.504,1.057,.029,.01,.04,.003,[.32,0,0])
  }
  upholstered(bench).userData.seat='rear'
  finishTrim(trim,.81,.28,`
    float fibre=fract(52.982*fract(dot(floor(localTrim*1230.),vec3(.06711,.00584,.09552))));
    outgoingLight*=(.91+.18*fibre)*(.44+.35*smoothstep(.25,.87,localTrim.y));
    if(localTrim.y>1.24)outgoingLight+=.36*max(diffuseColor.rgb-.52,vec3(0.));
  `)
  const pockets=[mapPocket(group,-1),mapPocket(group,1)]
  return (inside,seat)=>{
    group.visible=inside
    for(const mesh of pockets)mesh.visible=mesh.userData.seat!==seat
  }
}

export function ae86Cabin(root,studio){
  const cab=node(root,'AE86 · 右舵驾驶舱')
  const soft=parts(cab,'AE86 · 绒布内装',.018),metal=parts(cab,'AE86 · 操纵杆与开关',.34)
  soft.box(0x181516,0,.238,.194,1.399,.042,1.868,.012)
  soft.box(dark,0,.501,-.658,1.417,.513,.082)
  soft.box(0x272327,0,.47,1.355,1.387,.521,.111)
  for(const s of [-1,1])door(s,soft)
  const setSeats=seats(cab,soft,studio)
  tunnel(soft,metal)
  const {wheel,animate}=ae86Dash(cab,soft,metal)
  upholstered(soft)
  finish(metal)
  const driver=studio?null:mx5Driver(cab,wheel)
  function update(state){
    wheel.rotation.z=(state.steer??0)*1.68
    animate(state)
    driver?.animate()
  }
  update({})
  let lining
  return {animate:update,cockpit(inside,seat){
    setSeats(inside,seat)
    if(studio&&inside&&!lining)lining=surround(cab)
    lining?.(inside,seat)
    driver?.cockpit(inside)
  }}
}
