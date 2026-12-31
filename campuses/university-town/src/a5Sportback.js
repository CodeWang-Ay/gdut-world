import {exhaust} from './exhaust.js'
import {paintPanels} from './vehicleFinish.js'
import * as T from 'three'
import {node,wheelAxle,parts,shadow,badge,roundel,patch,ribbon,series,finish,clearCoat} from './vehicleParts.js'
import {saloonDriver} from './mx5Driver.js'
import {a5Cabin} from './a5Cabin.js'
import {a5MirrorLayout} from './a5Surround.js'
import {carMirrors} from './a5Mirrors.js'
import {sportSeats} from './sportSeats.js'
import {sportInteriorShell} from './sportInteriorShell.js'
import {rearConsole} from './rearConsole.js'

// Imported B9.5 Sportback, 19" wheels. One game unit is a metre.
// The wheel wells, steering model and bumper probes share these dimensions.
export const carLength=4.765,wheelbase=2.826
const radius=.331,front=-1.497,rear=front+wheelbase
const green=0x546346,black=0x10151e,steel=0x697783,chrome=0xd2deea,glass=0x11202a
const {cos,sin,abs,PI}=Math

function rings(batch,x,y,z,r,color){
  for(let k=0;k<4;k++)batch.ring(color,x+(k-1.5)*1.57*r,y,z+(k%2)*.0005,r,r*.115,[0,0,0])
}

// Exterior cabin, batched with the trim so inspection adds no draw calls.
// Sections are [height, longitudinal centre, half width, half depth].
function upholstery(trim,m4){
  const leather=m4?0xd76527:0x38383c,insert=m4?0x222225:0x29292d
  const piping=m4?0xf58c4d:0xa4a4a5,shell=0x25292e
  function cushion(color,x,rows){
    const rounded=v=>Math.sign(v)*abs(v)**.65
    patch(trim,color,20,rows.length-1,(u,v)=>{
      const [y,z,w,d]=rows[Math.round(v*(rows.length-1))]
      return [x+w*rounded(cos(2*PI*u)),y,z+d*rounded(sin(2*PI*u))]
    })
  }
  function headrest(x,y,z,scale){
    for(const side of [-1,1]){
      const a=x+side*.072*scale
      trim.line(chrome,[a,y-.063,z],[a,y+.024,z+.009],.008)
      trim.line(shell,[a,y-.05,z],[a,y-.033,z],.016)
    }
    cushion(leather,x,[
      [0,0,0,0],[.004,0,.104,.047],[.026,0,.132,.068],
      [.105,.012,.13,.073],[.16,.017,.115,.064],[.184,.016,.086,.042],[.19,.015,0,0]
    ].map(([h,p,w,d])=>[y+h*scale,z+p*scale,w*scale,d*scale]))
    for(const side of [-1,1])ribbon(trim,piping,[[.103,.012,-.044],[.11,.045,-.05],[.109,.107,-.039],[.097,.154,-.026],[.076,.178,-.017]]
      .map(([a,h,p])=>[x+side*a*scale,y+h*scale,z+p*scale]),.0025)
  }
  trim.box(black,0,.352,.27,1.54,.08,2.48)
  trim.box(shell,0,.587,.018,.224,.36,.77,.038)
  trim.box(insert,0,.78,.144,.222,.075,.413,.035)
  trim.box(shell,0,.948,1.435,1.39,.058,.54,.02)
  trim.box(insert,0,.535,.854,1.33,.145,.488,.06)
  trim.box(insert,0,.765,1.103,1.31,.422,.178,.07,[.29,0,0])
  if(!m4)headrest(0,.976,1.16,.63)
  for(const s of [-1,1]){
    const x=s*.368
    trim.box(shell,s*.776,.612,.161,.105,.468,2.137,.036)
    trim.box(m4?leather:insert,s*.723,.692,.166,.056,.173,1.91,.024)
    trim.box(steel,s*.715,.79,.166,.021,.012,1.91)
    trim.box(shell,x,.508,-.018,.534,.14,.538,.059)
    trim.box(insert,x,.588,-.036,.48,.095,.49,.041)
    cushion(shell,x,[[.505,.15,0,0],[.542,.15,.248,.099],[.83,.225,.244,.089],
      [.98,.264,.245,.081],[1.057,.282,.204,.068],[1.081,.29,.143,.057],[1.087,.29,0,0]])
    cushion(insert,x,[[.575,.083,0,0],[.604,.08,.184,.058],[.802,.15,.164,.054],
      [.979,.201,.178,.052],[1.052,.227,.154,.043],[1.071,.24,0,0]])
    for(const side of [-1,1]){
      const wing=x+side*.2
      cushion(leather,wing,[[.55,.118,0,0],[.607,.087,.062,.128],[.737,.123,.067,.134],
        [.85,.174,.062,.105],[.967,.199,.071,.117],[1.018,.228,.058,.092],[1.062,.268,0,0]])
      ribbon(trim,piping,[[.62,-.041],[.737,-.012],[.85,.068],[.967,.081],[1.018,.136],[1.058,.24]]
        .map(([y,z])=>[wing,y,z]),.003)
      trim.box(leather,wing,.611,-.036,.118,.13,.47,.055)
      trim.box(leather,x+side*.209,.775,1.066,.11,.413,.21,.049,[.29,0,0])
    }
    // Follow the inset panel as it slopes back towards the shoulders.
    for(const y of [.806,.858,.91,.962]){
      ribbon(trim,leather,series(10,u=>{
        const t=2*u-1,h=y+.033*abs(t)
        return [x+.15*t,h,.094+.3*(h-.802)+.012*t**4]
      }),.0026)
    }
    trim.box(steel,x,1.017,.165,.068,.014,.009,.003,[.41,0,0])
    headrest(x,1.108,.287,.965)
    headrest(x,.991,1.142,.81)
  }
}

// Roll the lower bumper under the body. Lamps and trim use the same surface.
const tuck=y=>.072*(1-T.MathUtils.smoothstep(y,.13,.39))
const length=2.348,archEnd=rear+.374
const m4TailWidth=.805,a5TailWidth=.795
// Use the same, more closely spaced samples at the ends of the deck, rear
// panel and diffuser so the curved edges meet without gaps or hard highlights.
const rearSpan=u=>-cos(PI*u)
const m4Floor=u=>.166+.065*u
const m4Diffuser=x=>.342+.018*(1-(x/m4TailWidth)**4)
const a5Floor=u=>.166+.065*u*u
const a5Diffuser=.346
// Round the last few centimetres of the flank into the rear panel. The
// derivative in z falls to zero at the seam, so both sides share a tangent.
function rearFillet(x,z,halfWidth,depth,slope){
  const d=Math.max(0,depth-(length-z)-slope*(halfWidth-abs(x)))
  return d*d/(2*depth)
}
// The A5 hatch sits forward of the bumper, which rolls under the car below the reflectors.
function a5Inset(y,z){
  // A gentle rake from the bumper to the lip keeps the plate surround nearly flat.
  const t=T.MathUtils.clamp((y-.415)/.525,0,1)
  const hatch=.101*t*(1.48-.48*t)
  const apron=.137*(1-T.MathUtils.smoothstep(y,.177,.418))
  return (hatch+apron)*T.MathUtils.smoothstep(z,archEnd,length)
}
function a5RearZ(x,y,z=length){
  const corner=.139*(x/.8)**4*T.MathUtils.smoothstep(z,1.8,length)
  return z-corner-a5Inset(y,z)-rearFillet(x,z,a5TailWidth,.064,.49)
}
// Roll the bonnet into the nose above the grille. The lamps follow the
// same corner radius as the fender all the way to the front wheel arch.
function frontSurface(m4){
  const bend=m4?.115:.123
  const slope=m4?.046:.037
  return (x,y,z=-length)=>{
    const corner=bend*(x/.8)**4
    const rake=slope*T.MathUtils.smoothstep(y,.536,m4?.742:.718)
    return z+(corner+rake+tuck(y))*T.MathUtils.smoothstep(-z,1.87,length)
  }
}
// Set the M4 boot back from the bumper, then roll the diffuser underneath.
// The side panels, rear face and fittings all meet on this contour.
function m4RearZ(x,y,z=length){
  const corner=.117*(x/.8)**4
  // Keep the upper boot upright and ease out towards the wider M4 bumper.
  const t=T.MathUtils.clamp((y-.401)/.48,0,1)
  const inset=.113*t*(2-t)+.09*(1-T.MathUtils.smoothstep(y,.19,.392))
  return z-(corner+inset)*T.MathUtils.smoothstep(z,archEnd,length)-rearFillet(x,z,m4TailWidth,.083,.79)
}
function bodywork(body,opt={}){
  const m4=opt.grille==='m4'
  const paintColor=opt.paint??green,roofColor=opt.roof??paintColor,mirrorColor=opt.mirror??0x171c20,
    glow=opt.glow??0x869175,low=opt.low??0x798366,boxGlow=opt.boxGlow??0x586348
  const paint=parts(body,(opt.paintLabel??'金属橄榄绿')+' · 车身钣金',.22)
  const windows=parts(body,'前后风挡与无框侧窗',.12)
  const trim=parts(body,'车窗饰条与车身细节',.18)
  // z, half width, shoulder line and centre line of the bonnet / boot.
  const stations=m4?[
    [-length,.809,.644,.672],[-2.322,.831,.667,.701],[-2.215,.88,.709,.754],
    [-2.03,.922,.751,.795],[-1.65,.951,.8,.848],[-1.19,.933,.832,.88],[-.85,.901,.842,.891],
    [-.31,.891,.856,.886],[.45,.902,.877,.914],[.93,.948,.913,.944],
    [1.38,.961,.947,.97],[1.83,.945,.94,.966],[2.17,.878,.902,.933],[length,m4TailWidth,.856,.919]
  ]:[
    [-length,.785,.648,.674],[-2.319,.813,.668,.699],[-2.2,.857,.707,.744],
    [-2.01,.897,.748,.786],[-1.65,.92,.788,.826],[-1.34,.916,.805,.849],[-1.04,.896,.815,.863],
    [-.43,.889,.84,.877],[.3,.891,.866,.912],[.84,.906,.893,.94],
    [1.29,.9215,.926,.959],[1.72,.914,.934,.966],[2.01,.902,.919,.968],
    // Carry the hatch slope almost to the trailing edge, then curl up a short lip.
    [2.17,.879,.893,.965],[2.274,.845,.871,.947],[2.316,.821,.861,.959],[length,a5TailWidth,.853,.947]
  ]
  function profile(z){
    let j=1
    while(j<stations.length-1&&z>stations[j][0])j++
    const a=stations[j-1],b=stations[j],t=(z-a[0])/(b[0]-a[0])
    // Hermite interpolation keeps highlights continuous across panel stations.
    const prev=stations[Math.max(0,j-2)],next=stations[Math.min(j+1,stations.length-1)]
    return a.map((v,k)=>{
      const m=(b[k]-prev[k])/(b[0]-prev[0]),n=(next[k]-a[k])/(next[0]-a[0])
      return v+(b[k]-v)*t*t*(3-2*t)+(b[0]-a[0])*t*(1-t)*((1-t)*m-t*n)
    })
  }
  // Round the corners of both bumpers in plan view.
  const frontZ=frontSurface(m4)
  const undertray=m4?m4Floor:a5Floor
  const rearZ=m4?m4RearZ:a5RearZ
  const pos=(x,y,z)=>[x,y,z>archEnd?rearZ(x,y,z):frontZ(x,y,z)]
  // Keep a real opening behind each arch, with a rolled lip and an inner liner.
  const arch=z=>{
    const d=Math.min(abs(z-front),abs(z-rear))
    return d<.374?.331+Math.sqrt(.374**2-d*d):.166
  }
  const top=(t,z)=>{
    const [,w,y,h]=profile(z)
    const hood=1-T.MathUtils.smoothstep(z,-1.48,-.93)
    const crease=abs(t)-(m4?.29:.42)-.13*(z+2.35)
    const crown=T.MathUtils.smoothstep(z,-length,-1.88)
    const ridge=hood*crown*(m4?.016:.015)*Math.exp(-(crease**2)/.009)
    const shoulder=crown*(1-T.MathUtils.smoothstep(z,1.77,2.21))
    return pos(t*w,T.MathUtils.lerp(h,y,Math.pow(abs(t),4))+ridge+.013*shoulder*Math.exp(-((abs(t)-.77)**2)/.004),z)
  }
  // Leave the passenger compartment open between the two window sills.
  const cowl=-.868,shelf=1.272
  patch(paint,paintColor,64,60,(u,v)=>top(2*u-1,-length+(cowl+length)*v))
  patch(paint,paintColor,64,36,(u,v)=>top(rearSpan(u),shelf+(length-shelf)*v))
  // Seat each lip directly on the painted trailing edge. The M4 blade has
  // a sloping upper surface and tapers into the boot at both ends.
  const lipBase=u=>top((2*u-1)*.781/(m4?m4TailWidth:a5TailWidth),length)
  if(m4){
    const blade=(u,v)=>{
      const [x,y,z]=lipBase(u)
      const taper=1-(2*u-1)**4
      return [x,y-.006+.035*v*taper,z-.002+.014*v*taper]
    }
    patch(trim,black,64,2,blade)
    patch(trim,black,64,4,(u,v)=>{
      const [x,y,z]=blade(u,1)
      const depth=v*(1-(2*u-1)**4)
      return [x,y-.032*depth,z-.082*depth]
    })
    ribbon(trim,black,series(64,u=>blade(u,1)),.006)
  }else ribbon(trim,0x313831,series(56,u=>{
    const [x,y,z]=lipBase(u)
    return [x,y-.011,z+.006]
  }),.005)
  for(const s of [-1,1])patch(paint,paintColor,10,52,(u,v)=>
    top(s*.92+.16*(u-.5),cowl+(shelf-cowl)*v))
  for(const s of [-1,1]){
    const flankAt=(z,height,offset=0)=>{
      const [,w,y]=profile(z),t=(height-.166)/(y-.166)
      const archDist=Math.min(abs(z-front),abs(z-rear))
      const door=T.MathUtils.smoothstep(archDist,.38,.73)*(1-T.MathUtils.smoothstep(abs(z),1.75,2.18))
      const sill=.007*Math.exp(-((t-.14-.04*z)**2)/.014)
      const crease=.012*Math.exp(-((t-.89)**2)/.002)
      const inset=(.021+.046*T.MathUtils.smoothstep(archDist,.37,.64))*(1-t)**3+door*((m4?.036:.028)*sin(t*PI)**2-sill)-crease
      // A crisp shoulder above the door flows into the M4 rear haunch.
      const contour=m4?door*(.019*Math.exp(-((t-.73)**2)/.004)-.014*Math.exp(-((t-.38)**2)/.04)):0
      const end=z<0?T.MathUtils.smoothstep(-z,1.85,length):T.MathUtils.smoothstep(z,archEnd,m4?2.08:2.24)
      return pos(s*(w+(contour-inset)*(1-end)+offset),height,z)
    }
    const valance=z=>m4?.25+.092*(1-((length-z)/(length-archEnd))**2):
      T.MathUtils.lerp(.195,a5Diffuser,T.MathUtils.smoothstep(z,1.82,2.32))
    const side=(z,t)=>{
      const [,,y]=profile(z)
      const bottom=z>archEnd?valance(z):arch(z)
      return flankAt(z,bottom+(y-bottom)*t)
    }
    const spans=[-length,front-.374,front+.374,rear-.374,rear+.374,length]
    for(let i=1;i<spans.length;i++){
      const a=spans[i-1],b=spans[i],cut=i%2===0
      const station=u=>{
        if(cut)return (a+b)/2-.374*cos(.001+(PI-.002)*u)
        if(b===length)return T.MathUtils.lerp(a+.0001,b,sin(PI*u/2))
        return T.MathUtils.lerp(a+.0001,b-.0001,u)
      }
      patch(paint,paintColor,42,b===length?28:18,(u,v)=>side(station(u),v))
      if(cut){
        const a=(u,v)=>flankAt(station(u),arch(station(u)),-v*.25)
        patch(trim,black,36,1,a)
        ribbon(paint,paintColor,series(30,u=>a(u,0)),.008)
      }
    }
    // Sweep the black sill up from the rear wheel into the diffuser.
    const skirt=(u,v)=>{
      const z=T.MathUtils.lerp(archEnd,length,u)
      return flankAt(z,T.MathUtils.lerp(undertray(u),valance(z),v),.013*sin(PI*v)*sin(PI*u))
    }
    patch(trim,black,32,6,skirt)
    ribbon(trim,0x363d46,series(32,u=>skirt(u,.26)),.007)
    patch(trim,black,18,32,(u,v)=>{
      const [x,y]=skirt(v,0)
      return pos(u*x,y,T.MathUtils.lerp(archEnd,length,v))
    })
    {
      // Return the splitter along the bottom of the bumper to the wheel opening.
      const splitter=(u,v)=>{
        const z=T.MathUtils.lerp(-length,front-.374,u)
        const p=flankAt(z,(m4?.138+.048*v:.149+.032*v)+.016*(1-u),.012+.007*(1-v))
        p[2]-=(.041-.028*v)*(1-u)
        return p
      }
      patch(trim,black,24,4,splitter)
      patch(trim,black,4,4,(u,v)=>{
        const [x,y,z]=splitter(0,v)
        return [x-s*u*.063,y,z-u*.009]
      })
      patch(trim,black,24,1,(u,v)=>{
        const [x,y,z]=splitter(u,1)
        return [x-s*v*.045,y-.008*v,z]
      })
      ribbon(trim,0x353b41,series(24,u=>splitter(u,.18)),.006)
    }
    if(m4)ribbon(paint,low,series(24,u=>flankAt(1.622+.422*u,.566+.108*u+.075*u**5,.002)),.0025)
    else ribbon(trim,0xb80c1d,series(12,u=>{
      const p=flankAt(2.15+(length-2.15)*u,.364+.036*u,.007)
      p[2]+=.014*u
      return p
    }),.008)
    for(const z of [front,rear]){
      if(m4)for(const k of [-1,1]){
        const end=z+.374*k
        patch(trim,black,4,6,(u,v)=>flankAt(end,.166+v*.165,-u*.25))
      }
      trim.line(black,[s*.405,.373,z],[s*.703,.373,z],.33,.33,40)
      if(!m4)for(const k of [-1,1]){
        const edge=z+k*.374
        ribbon(trim,black,[side(edge+.0001*k,0),side(edge-.0001*k,0)],.012)
      }
    }
    ribbon(paint,glow,series(52,u=>side(-2.05+4.17*u,.975)),.004)
    ribbon(trim,0x222627,series(28,u=>top(s*(.67+.14*u),-2.328+1.31*u)),.003)
    trim.box(black,s*.869,.147,-.085,.084,.033,2.11,.015)
    paint.box(m4?black:paintColor,s*.869,.19,-.085,.074,.074,2.1,.025)
    const seams=m4?[[-.89,-.938],[.546,.331]]:[[-.932,-1.012],[.129,.152],[1.27,.82]]
    for(const [a,b] of seams){
      ribbon(trim,0x20231e,series(28,t=>{
        const z=m4&&a>0?b+(a-b)*(1-(1-t)**3)+.036*sin(PI*t):T.MathUtils.lerp(b,a,t*t),h=profile(z)[2]
        return flankAt(z,Math.max(.222+(h-.222)*t,arch(z)+.005),.002)
      }),.0035)
    }
    ribbon(paint,low,series(27,t=>side(-1.101+t*2.035,.134+.043*t)),.004)
    ribbon(trim,0x222622,series(27,t=>side(-1.101+t*2.035,.085+.035*t)),.003)
    for(const z of m4?[.368]:[-.011,1.052]){
      const y=profile(z)[2]-.083
      trim.oval(black,...flankAt(z,y,.002),.02,.05,.143)
      paint.box(boxGlow,...flankAt(z,y+.004,.017),.033,.032,.188,.014)
      trim.box(steel,...flankAt(z-.069,y+.005,.034),.005,.008,.02)
    }
    if(m4){
      // The inlet follows the fender curvature and tapers into a pressed crease.
      const vent=(u,v)=>flankAt(-1.132+.047*v+u*(.044+.128*v),.551+.213*v+.014*u,.008)
      patch(trim,0x10141b,8,12,vent)
      for(const t of [.52,.66,.81])ribbon(trim,0x3d434c,series(6,u=>vent(u,t)),.005)
      ribbon(trim,0x4d5661,series(10,t=>vent(1,t)),.005)
      ribbon(paint,low,series(14,t=>flankAt(-1.132+.147*t,.551-.288*t,.003)),.005)
      for(const [j,col] of [0x219ad9,0x15428a,0xe33139].entries())
        trim.box(col,...flankAt(-1.057+.014*j,.69,.017),.007,.017,.012)
      trim.box(black,s*.91,.165,-.085,.076,.071,2.09,.015)
      ribbon(trim,0x414750,series(26,t=>side(-1.08+2.01*t,.073+.045*sin(PI*t))),.007)
      if(s>0)ribbon(trim,0x57606a,series(32,t=>flankAt(1.634+.109*cos(t*2*PI),.827+.073*sin(t*2*PI),.003)),.003)
      trim.line(black,[s*.774,1.022,-.666],[s*.961,.986,-.737],.013,.025)
    }else{
      trim.box(black,...flankAt(-1.06,.748,.014),.024,.034,.211,.009)
      trim.box(0xd32c22,...flankAt(-1.087,.748,.028),.006,.022,.018)
    }
    trim.line(black,[s*.836,.847,-.717],[s*.971,.905,-.713],.025,.034)
    paint.oval(mirrorColor,s*.978,.954,-.719,.219,.114,.139)
    trim.oval(black,s*.979,.939,-.684,.213,.107,.094)
    windows.oval(0x74899c,s*.978,.945,-.647,.176,.081,.021)
    trim.box(0xd3ecfa,s*1.009,.939,-.785,.118,.009,.014,.004)
    // Wrap the lenses into the fenders rather than ending at a vertical seam.
    for(const dir of [-1,1]){
      const lens=(t,v)=>{
        if(m4&&dir===1){
          const z=length-.537*t
          const y=.778+.031*t*t
          const span=(.061-.027*t*t)*Math.sqrt(1-t**10)
          const p=flankAt(z,y+(2*v-1)*span,.008)
          p[2]+=.011*.68*(1-t)
          return p
        }
        if(dir===1){
          const y=.7+.05*t*t,span=.104-.025*t*t
          const p=flankAt(length-.375*t+.042*t*(1-v),y+v*span,.008)
          p[2]+=.013*(1-t)
          return p
        }
        if(m4){
          const z=-length+.552*t
          const y=.585+.077*t-.009*t*t
          const span=(.045+.014*sin(PI*t))*Math.sqrt(1-t**3)
          const p=flankAt(z,y+(2*v-1)*span,.007)
          p[2]-=.016*.68*(1-t)
          return p
        }
        const z=-length+.452*t
        const y=.599+.061*t,span=(.041+.008*sin(PI*t))*(1-t**5)
        const p=flankAt(z,y+(2*v-1)*span,.007)
        p[2]-=.016*(1-t)
        return p
      }
      patch(trim,dir===1?0x601124:0x122235,20,6,lens)
      if(dir<0){
        const glassAt=(t,v)=>{
          const [x,y,z]=lens(t,v)
          return [x+s*.003,y,z-.003]
        }
        patch(trim,0x344654,20,4,(u,v)=>glassAt(.96*u,.125+.745*v))
        ribbon(trim,0xe1fbff,series(16,t=>glassAt(t,m4?.71:.77)),m4?.004:.007)
        if(!m4)ribbon(trim,0xc5eaff,series(12,t=>glassAt(t,.135)),.004)
      }else{
        ribbon(trim,0xff2936,series(12,t=>lens(t,.681)),m4?.005:.006)
        if(!m4)ribbon(trim,0xea202e,series(12,t=>lens(t,.135)),.005)
      }
    }
  }
  for(const dir of [-1,1]){
    const tail=dir===1
    patch(paint,paintColor,tail?64:36,tail?28:16,(u,v)=>{
      const [x,y]=top(tail?rearSpan(u):2*u-1,dir*length)
      const height=T.MathUtils.lerp(tail?(m4?m4Diffuser(x):a5Diffuser):.166,y,v)
      if(tail)return [x,height,rearZ(x,height)]
      // Press a shallow scallop between the headlamps and the lower intakes.
      const recess=m4?.027*sin(PI*u)**2*Math.exp(-((height-.47)**2)/.003):0
      return [x,height,frontZ(x,height)+recess]
    })
  }
  trim.box(black,0,.152,-.25,1.51,.062,3.9,.025)
  // A shorter rear screen leaves room for the separate M4 boot and lip.
  const roofProfile=m4?[
    [-1.014,.855,.829],[-.825,.988,.779],[-.368,1.271,.687],[-.167,1.34,.661],
    [.234,1.39,.65],[.657,1.363,.657],[.979,1.306,.677],[1.305,1.218,.707],
    [1.694,1.097,.751],[2.188,.935,.803]
  ]:[
    [-1.112,.841,.823],[-.975,.924,.792],[-.427,1.251,.682],[-.208,1.319,.654],
    [.24,1.378,.644],[.658,1.355,.654],[1.029,1.296,.675],[1.435,1.199,.709],
    [1.824,1.085,.747],[2.274,.954,.773]
  ]
  const roofline=new T.CatmullRomCurve3(roofProfile.map(p=>new T.Vector3(...p)))
  const rearStart=m4?.632:.608
  const rearEnd=m4?.922:.963
  function roof(u,t){
    const {x:z,y:h,z:w}=roofline.getPoint(u)
    const x=w*t,depth=z+.059*t*t*(1-2*u)
    const crown=h-.042*t*t
    // Let the outer corners turn into the shoulders before the centre of the hatch.
    const blendStart=m4?.931:rearEnd-.052*t*t
    const roofZ=m4?m4RearZ(x,crown,depth):depth-a5Inset(crown,depth)
    if(u<blendStart)return [x,crown,roofZ]
    const width=profile(depth)[1],deck=top(x/width,depth)
    const join=T.MathUtils.smoothstep(u,blendStart,1)
    return [x,T.MathUtils.lerp(crown,deck[1]-.003,join),T.MathUtils.lerp(roofZ,deck[2],join)]
  }
  function flank(s,u,t){
    const [x,h,z]=roof(u,s),[,w,y]=profile(z)
    // Taper the base of the C pillar into the hatch before it reaches the corner.
    const foot=T.MathUtils.lerp(w-.042,abs(x),T.MathUtils.smoothstep(u,.895,1))
    return [s*T.MathUtils.lerp(foot,abs(x),t),T.MathUtils.lerp(y-.02,h,t),z]
  }
  for(const [a,b,part,color,limit] of [[0,.257,windows,glass,.935],[.257,rearStart,paint,roofColor,1],[rearStart,rearEnd,windows,glass,.913]]){
    patch(part,color,24,24,(u,v)=>roof(a+(b-a)*v,limit*(2*u-1)))
    if(limit<1)for(const s of [-1,1])patch(paint,paintColor,3,24,(u,v)=>roof(a+(b-a)*v,s*(limit+(1-limit)*u)))
  }
  patch(paint,paintColor,32,10,(u,v)=>roof(rearEnd+(1-rearEnd)*v,2*u-1))
  for(const end of [rearStart,rearEnd])
    ribbon(trim,black,series(40,t=>roof(end,.913*(2*t-1))),!m4&&end===rearStart?.008:.005)
  for(const s of [-1,1]){
    ribbon(trim,black,series(36,t=>roof(rearStart+(rearEnd-rearStart)*t,s*.913)),.009)
    ribbon(trim,0x283128,series(36,t=>roof(rearStart+((m4?.946:.988)-rearStart)*t,s*.964)),.003)
  }
  if(!m4)patch(windows,glass,14,12,(u,v)=>{
    const [x,y,z]=roof(.282+.202*v,(2*u-1)*.839)
    return [x,y+.004,z]
  })
  for(const s of [-1,1]){
    const start=.064,span=m4?.708:.746
    const windowBand=u=>m4?[.029+.264*u**5,.914-.127*(1-u)**4-.487*u**10]:
      [.029+.38*u**7,.914-.127*(1-u)**4-.45*u**13]
    const windowPt=(u,v)=>{
      const [lo,hi]=windowBand(u)
      // Return the BMW quarter window towards the B-pillar at its base.
      const kink=m4?.018*u**12*(1-v)**2:0
      return flank(s,start+span*u-kink,lo+(hi-lo)*v)
    }
    for(const v of [0,1])patch(paint,paintColor,58,3,(u,t)=>{
      const a=windowPt(u,v),b=flank(s,start+span*u,v)
      return a.map((p,i)=>p+(b[i]-p)*t)
    })
    patch(paint,paintColor,6,8,(u,v)=>flank(s,start*u,v))
    patch(paint,paintColor,18,12,(u,v)=>flank(s,start+span+(1-start-span)*u,v))
    if(m4){
      // Fill the return all the way down to the sill, including the
      // triangle under the swept-back corner of the quarter window.
      const [lo,hi]=windowBand(1)
      patch(paint,paintColor,4,12,(u,v)=>{
        const a=windowPt(1,v),b=flank(s,start+span,lo+(hi-lo)*v)
        return a.map((p,i)=>p+(b[i]-p)*u)
      })
      const corner=windowPt(1,0)
      patch(paint,paintColor,4,3,(u,v)=>{
        const edge=flank(s,start+span,lo*v)
        return corner.map((p,i)=>p+(edge[i]-p)*u)
      })
    }
    patch(windows,glass,58,10,windowPt)
    for(const v of [0,1]){
      const edge=series(44,t=>windowPt(t,v))
      ribbon(trim,black,edge,.013);ribbon(trim,m4?black:steel,edge.map(([x,y,z])=>[x+s*.01,y,z]),.005)
    }
    for(const [u,width] of m4?[[.633,.043]]:[[.46,.035],[.823,.016]]){
      patch(trim,black,1,10,(t,v)=>{
        const [x,y,z]=windowPt(u+width*(t-.5)-.012*v,v)
        return [x+s*.009,y,z]
      })
    }
    ribbon(trim,black,series(12,t=>windowPt(1,t)),.013)

  }
  for(let j=0;j<8;j++)ribbon(windows,0x354551,series(14,t=>roof(m4?.673+j*.032:.656+j*.039,(2*t-1)*.88)),.0017)
  const highStop=series(10,t=>roof(m4?.659:.627,(2*t-1)*.304))
  ribbon(trim,0x620c14,highStop,.012)
  const [,finY,finZ]=roof(m4?.565:.538,0)
  paint.oval(black,0,finY+.009,finZ,.061,.04,.165)
  paint.oval(black,0,finY+(m4?.027:.044),finZ,.028,m4?.065:.106,.061,[.38,0,0])
  upholstery(trim,m4)
  trim.box(black,0,.862,-.655,1.47,.088,.47,.038)
  trim.ring(black,-.367,.887,-.412,.177,.017,[-.30,0,0])
  trim.line(black,[-.367,.803,-.608],[-.367,.887,-.412],.046)
  trim.box(0x242930,-.367,.887,-.412,.138,.111,.062,.03,[-.30,0,0])
  for(const s of [-1,1])
    trim.line(black,[-.367+s*.048,.876,-.412],[-.367+s*.17,.89,-.412],.022)
  trim.line(steel,[-.367,.857,-.403],[-.367,.727,-.362],.019)
  if(m4){
    // Low-detail interior visible through the tinted windscreen.
    trim.box(black,-.16,.96,-.694,.813,.154,.027,.009,[-.09,-.062,0])
    trim.box(0xd76527,-.026,.789,-.586,1.42,.057,.061,.022)
    trim.box(0xae3427,-.361,1.127,-.407,.017,.039,.037,.006)
  }else{
    trim.box(black,-.185,.92,-.75,.857,.19,.032,.015,[-.12,-.06,0])
    trim.box(black,.435,.876,-.734,.391,.132,.026,.011,[-.12,.1,0])
  }
  trim.box(black,0,1.213,-.31,.239,.061,.046,.017)
  trim.line(black,[0,1.213,-.31],[0,1.278,-.31],.012)
  const panels=finish(paint)
  clearCoat(panels,opt.coat??.72)
  const repaint=paintPanels(panels,paintColor,glow,low,boxGlow)
  const glazing=finish(windows)
  clearCoat(glazing,.82)
  glazing.material.transparent=true
  glazing.material.opacity=opt.studio?.52:.39
  glazing.material.depthWrite=false
  finish(trim)
  return {highStop,repaint}
}

// Signed outward offsets on the actual curved bumper surface keep all
// the segments of the LED signatures attached as they wrap the corners.
function lights(body,highStop,opt={}){
  const m4=opt.grille==='m4'
  const outlets=[]
  const detail=parts(body,opt.detailName??'蜂窝中网与双边排气',.18)
  const emitters=parts(body,'制动灯组')
  const stop=parts(body,'刹车灯'),reverse=parts(body,'倒车灯'),drl=parts(body,'矩阵式 LED 日行灯')
  const rearZ=m4?m4RearZ:a5RearZ
  const frontZ=frontSurface(m4)
  for(const dir of [-1,1]){
    const at=(x,y,d)=>[x,y,(dir>0?rearZ(x,y):frontZ(x,y))+dir*d*(m4?.68:1)]
    function panel(batch,color,profile,d){
      for(let j=1;j<profile.length;j++){
        const a=profile[j-1],b=profile[j]
        patch(batch,color,10,12,(u,v)=>{
          const low=a[1]+(b[1]-a[1])*u,high=a[2]+(b[2]-a[2])*u
          return at(a[0]+(b[0]-a[0])*u,low+(high-low)*v,d)
        })
      }
    }
    const edge=(batch,col,p,d,r)=>{
      for(let i=1;i<p.length;i++){
        const [x,y]=p[i-1],[u,v]=p[i]
        ribbon(batch,col,series(Math.ceil(Math.hypot(x-u,y-v)/.068),t=>at(x+(u-x)*t,y+(v-y)*t,d)),r)
      }
    }
    const back=dir>0
    const y=back?(m4?.652:.611):.403
    if(back&&!m4){
      panel(detail,0x191e22,[[-.323,.553,.69],[-.255,.503,.699],[.255,.503,.699],[.323,.553,.69]],.008)
    }
    const plateZ=back?rearZ(0,y)+(m4?.027:.035):m4?2.397:2.389
    detail.box(black,0,y,dir*(plateZ-.024),.473,.156,.044,.009)
    badge(body,'粤A·GD532','#ffffff','#1040a1',0,y,dir*plateZ,.432,.131,[0,back?0:PI,0],true)
    if(!back){
      const grille=[[0,.191,.649],[.47,.191,.649],[.538,.193,.568],[.631,.474,.474]]
      const kidney=[[.026,.243,.538],[.043,.195,.578],[.076,.179,.593],
        [.226,.18,.596],[.275,.246,.584],[.323,.345,.537],[.335,.442,.485]]
      for(const s of [-1,1]){
        const half=path=>path.map(([x,...a])=>[s*x,...a])
        if(m4){
          panel(detail,0x050709,half(kidney),.012)
          const surround=[...kidney.map(([x,y])=>[x,y]),...kidney.slice().reverse().map(([x,,y])=>[x,y]),kidney[0]]
          edge(detail,black,half(surround),.021,.013)
          edge(detail,0x434952,half(surround),.033,.003)
          for(let k=0;k<10;k++){
            const yy=.21+k*.041,outer=.323-.085*((yy-.421)/.213)**2
            edge(detail,0x23262a,half([[.044,yy],[outer,yy]]),.023,.007)
            edge(detail,0x474b52,half([[.055,yy+.005],[outer-.009,yy+.005]]),.029,.002)
          }
          panel(detail,0x080a0e,half([[.323,.195,.207],[.39,.184,.355],[.626,.184,.375],[.686,.211,.263]]),.012)
          edge(detail,0x282c33,half([[.321,.191],[.39,.356],[.626,.376],[.686,.255],[.681,.208],[.62,.184],[.32,.184]]),.022,.008)
          edge(detail,0x30363d,half([[.471,.19],[.543,.366]]),.019,.008)
          panel(detail,black,half([[.732,.192,.206],[.767,.185,.487],[.781,.216,.409]]),.017)
          edge(detail,black,half([[.591,.162],[.736,.157],[.8,.181]]),.033,.014)
          if(s===-1)for(const [j,col] of [0x30aeef,0x1543a2,0xd30b25].entries())
            detail.box(col,...at(-.23+j*.014,.552,.053),.012,.019,.006,0,[0,0,.29])
        }else{
          panel(detail,0x080d14,half(grille),.006)
          edge(detail,steel,half([[0,.191],[.325,.191],[.538,.193],[.631,.474],[.47,.649],[0,.649]]),.017,.012)
          for(let k=0;k<9;k++)for(let j=0;j<10;j++){
            const x=j*.064+(k%2)*.032,h=.227+k*.046
            if(x>.449+(1-abs(h-.461)/.235)*.137||x<.236&&abs(h-y)<.09)continue
            const points=half([[x-.032,h-.015],[x,h-.03],[x+.032,h-.015],[x+.032,h+.015]])
            for(let n=1;n<points.length;n++){
              const [x,y]=points[n-1],[x1,y1]=points[n]
              patch(detail,0x343e4c,1,1,(u,v)=>at(x+u*(x1-x)+(y-y1)*.19*(v-.5),y+u*(y1-y)+(x1-x)*.19*(v-.5),.011))
            }
          }
          panel(detail,black,half([[.571,.217,.25],[.678,.205,.413],[.762,.21,.434],[.789,.238,.401]]),.013)
          for(let k=0;k<3;k++)edge(detail,0x334050,half([[.638+k*.031,.256+k*.05],[.778,.264+k*.05]]),.023,.007)
          edge(detail,0x262929,half([[.577,.219],[.659,.405],[.759,.431],[.788,.4]]),.025,.013)
        }
        const lens=m4?[[.375,.562,.58],[.426,.519,.597],[.547,.519,.626],[.721,.534,.642],[.816,.54,.63]]:
          [[.478,.606,.634],[.549,.537,.645],[.732,.55,.65],[.792,.558,.64]]
        panel(detail,0x101a21,half(lens),.016)
        panel(detail,0x334551,half(lens.map(([x,l,h])=>[x,l+.17*(h-l),h-.16*(h-l)])),.021)
        for(const x of [.562,.669]){
          detail.oval(black,...at(x*s,.59,.028),.086,.055,.022)
          drl.oval(0x9fccff,...at(x*s,.591,.039),.044,.021,.018)
          if(m4)edge(drl,0xd8faff,half([[x-.066,.607],[x-.046,.544],[x+.027,.551],[x+.044,.606]]),.041,.006)
        }
        if(!m4){
          edge(drl,0xecffff,half([[.506,.626],[.621,.633],[.756,.628],[.792,.621]]),.028,.008)
          edge(drl,0xecffff,half([[.756,.628],[.726,.568],[.792,.569]]),.028,.006)
          for(let j=0;j<5;j++){
            const x=.577+j*.029
            edge(drl,0xdaefff,half([[x,.631],[x-.019,.61]]),.037,.005)
          }
        }
        edge(detail,black,half([[0,.165],[.344,.16],[.599,.165],[.78,.184]]),.012,.024)
        if(!m4)edge(detail,0x111e2a,half([[0,.67],[.233,.67],[.46,.666],[.536,.663]]),.008,.004)
      }
      if(m4)roundel(body,...at(0,.632,.019),.034,PI)
      else rings(detail,0,.553,-2.377,.047,chrome)
    }else{
      patch(detail,black,64,10,(u,v)=>{
        const x=(m4?m4TailWidth:a5TailWidth)*rearSpan(u)
        return at(x,T.MathUtils.lerp(m4?m4Floor(1):a5Floor(1),m4?m4Diffuser(x):a5Diffuser,v),0)
      })
      for(const s of [-1,1]){
        const half=path=>path.map(([x,...a])=>[s*x,...a])
        if(m4){
          panel(detail,0x340e18,half([[.253,.76,.772],[.366,.707,.791],[.609,.705,.821],[.728,.699,.835],[.813,.717,.839]]),.011)
          panel(emitters,0xff1320,half([[.341,.752,.759],[.432,.721,.757],[.597,.721,.77],[.722,.712,.802],[.789,.724,.815]]),.018)
          edge(stop,0xc30921,half([[.269,.763],[.428,.742],[.595,.748],[.714,.721],[.779,.738],[.806,.8],[.642,.797]]),.023,.008)
          edge(stop,0xde1b30,half([[.369,.73],[.529,.726],[.701,.711]]),.024,.004)
          panel(detail,black,half([[.734,.348,.489],[.762,.348,.489]]),.012)
          panel(detail,0xc51c25,half([[.742,.362,.476],[.754,.362,.476]]),.017)
          ribbon(detail,black,series(24,u=>at(s*m4TailWidth*u,m4Diffuser(m4TailWidth*u),.009)),.011)
          for(const x of [.316,.433]){
            const y=.282,z=m4RearZ(x,y)
            detail.line(black,[s*x,y,z-.03],[s*x,y,z+.077],.054,.054,24)
            outlets.push([s*x,y,z+.08])
            detail.ring(steel,s*x,y,z+.079,.049,.006,[0,0,0])
            detail.line(0x040507,[s*x,y,z+.076],[s*x,y,z+.08],.043,.043,24)
          }
        }else{
          panel(detail,0x380d19,half([[.258,.783,.808],[.345,.699,.817],[.676,.682,.821],[.803,.7,.804]]),.013)
          panel(detail,0x991129,half([[.266,.791,.803],[.401,.776,.81],[.678,.76,.81],[.783,.765,.797]]),.023)
          panel(emitters,0xff1320,half([[.302,.772,.779],[.367,.727,.779],[.531,.719,.766],[.657,.721,.77],[.751,.747,.788],[.777,.759,.79]]),.026)
          edge(stop,0xfa2036,half([[.279,.776],[.351,.717],[.536,.709],[.657,.713],[.747,.756],[.779,.783]]),.03,.009)
          for(let j=0;j<7;j++){
            const x=.416+.046*j
            edge(stop,0xff2432,half([[x,.776],[x-.026,.742+Math.max(0,j-4)*.01]]),.028,.007)
          }
          edge(detail,0xb80c1d,half([[.467,.386],[.697,.397],[.802,.4]]),.014,.009)
          edge(detail,chrome,half([[0,.342],[.349,.342],[.429,.368],[.717,.368],[.79,.346]]),.021,.009)
          const vent=[[.425,.277,.301],[.464,.233,.314],[.669,.233,.312],[.706,.265,.305],[.704,.296,.296]]
          outlets.push(at(s*.566,.274,.025))
          panel(detail,0x050709,half(vent),.019)
          edge(detail,steel,half([[.425,.277],[.461,.23],[.669,.231],[.706,.265],[.704,.306],[.68,.314],[.425,.311],[.425,.277]]),.027,.01)
        }
        edge(reverse,0xf3f5f5,half([[.34,.771],[.424,.766]]),.031,.006)
        edge(detail,0x232625,half(m4?[[.553,.89],[.543,.727],[.502,.585],[.448,.527],[.376,.504],[0,.504]]:[[.513,.875],[.511,.815],[.476,.684],[.41,.524],[.346,.49],[0,.49]]),m4?.017:.005,.0034)
        if(m4)for(const x of [.095,.207])detail.box(0x242c32,s*x,.264,2.304,.019,.134,.107,.005)
      }
      if(m4){
        const z=m4RearZ(0,.82)
        roundel(body,0,.819,z+.014,.046,0)
        badge(body,opt.model??'M4',opt.modelColor,opt.modelBg,.413,.82,z+.007,.073,.03)
        for(const [i,col] of [0x2b8fd6,0x1b3f8f,0xe2232c].entries())
          detail.box(col,.341+i*.014,.82,z+.007,.012,.026,.009,0,[0,0,-.28])
      }else{
        rings(detail,0,.758,a5RearZ(0,.758)+.022,.042,chrome)
        badge(body,'A5','#fefefe','#353d32',-.375,.582,a5RearZ(-.375,.582)+.016,.102,.042)
        badge(body,'quattro','#efefef','#353d32',.36,.526,a5RearZ(.36,.526)+.018,.15,.029)
      }
      ribbon(emitters,0xff2834,highStop.map(([x,y,z])=>[x,y+.009,z+.007]),.014)
    }
  }
  finish(detail)
  const brake=finish(stop),backup=finish(reverse),led=finish(drl)
  led.material.emissive.set(0xc6eaff)
  if(m4)led.material.emissiveIntensity=.43
  const lit=finish(emitters)
  lit.visible=false
  lit.material.emissive.set(0xff1018)
  lit.material.emissiveIntensity=1.6
  brake.material.emissive.set(0xff2932)
  backup.material.emissive.set(0xeef6ff)
  const fire=exhaust(body,outlets)
  return a=>{
    fire(a)
    lit.visible=!!a.braking
    led.material.emissiveIntensity=a.headlights?3.2:m4?.43:1
    brake.material.emissiveIntensity=a.braking?3.6:a.headlights?.58:.09
    backup.material.emissiveIntensity=a.reversing?2:0
    backup.material.color.setScalar(a.reversing?1:.25)
  }
}

function wheels(body,opt,halfTrack){
  const pivots=[]
  for(const s of [-1,1]){
    const hub=node(body,'合金轮毂')
    const rim=parts(hub,opt.wheelName??'19 英寸 · 五辐石墨灰轮毂',.26)
    const disc=(c,a,b,r)=>rim.line(c,[s*a,0,0],[s*b,0,0],r,r,52)
    disc(0x161a21,-.102,.1,.331)
    for(const k of [-1,1])rim.ring(0x151922,k*.101,0,0,.309,.022)
    disc(black,.104,.121,.262)
    disc(0x43474a,.12,.123,.184)
    const m4=opt.grille==='m4'
    rim.ring(m4?0x40454a:chrome,s*.124,0,0,.235,.009)
    rim.ring(0x494e54,s*.125,0,0,.165,.006)
    const spokes=5,spokeColor=opt.spokeColor??0x414953,
      spokeTip=opt.spokeTip??chrome
    for(let k=0;k<spokes;k++){
      const a=k*2*PI/spokes,at=(r,t,x=.15)=>[s*x,r*sin(a+t),r*cos(a+t)]
      for(const dir of [-1,1]){
        if(m4){
          const path=[at(.033,dir*.23),at(.092,dir*.34),at(.147,dir*.225),at(.235,dir*.125)]
          ribbon(rim,spokeColor,path,.011)
          ribbon(rim,spokeTip,path.map(([x,y,z])=>[x+s*.01,y,z]),.003)
          const fork=[path[1],at(.154,dir*.445),at(.235,dir*.496)]
          ribbon(rim,spokeColor,fork,.009)
          ribbon(rim,spokeTip,fork.map(([x,y,z])=>[x+s*.009,y,z]),.0025)
        }else{
          const root=at(.038,dir*.19),elbow=at(.14,dir*.135)
          rim.line(spokeColor,root,elbow,.018,.015,5)
          rim.line(spokeColor,elbow,at(.236,dir*.213),.015,.02,5)
          rim.line(spokeTip,at(.045,dir*.19,.164),at(.14,dir*.135,.16),.006,.006,5)
          rim.line(spokeTip,at(.14,dir*.135,.16),at(.236,dir*.213,.163),.006,.009,5)
        }
        for(let j=0;j<3;j++)rim.line(0x26292c,at(.154,dir*(j+.5)*.188,.123),at(.154,dir*(j+.5)*.188,.126),.004)
      }
      rim.line(chrome,at(.045,.58),at(.045,.58,.167),.006)
    }
    rim.ring(steel,s*.142,0,0,.243,.006)
    rim.ring(0x282a2d,s*.111,0,0,.284,.003)
    disc(0x222b34,.131,.163,.037)
    rim.ring(chrome,s*.162,0,0,.035,.003)
    if(m4){
      for(let j=0;j<4;j++){
        const a=PI*j/2
        patch(rim,j%2?0xe9eceb:0x116fc9,6,1,(u,v)=>[s*.164,.025*v*sin(a+u*PI/2),.025*v*cos(a+u*PI/2)])
      }
    }else{
      for(let i=0;i<4;i++)rim.ring(chrome,s*.165,0,(i-1.5)*.012,.0076,.0014)
    }
    finish(rim)
    for(const z of [front,rear]){
      const pivot=wheelAxle(body,s*halfTrack,radius,z,.101),wheel=z===front?hub:hub.clone()
      pivot.add(wheel);pivots.push({pivot,wheel,z})
      const brake=parts(pivot,'制动卡钳')
      const caliper=m4?0xb2873f:0xe21e23
      const sign=z===front?1:-1
      brake.box(caliper,s*.134,.012,sign*.153,.019,.153,.068,.009,[sign*.09,0,0])
      for(const k of [-1,1])brake.oval(caliper,s*.135,.012+k*.062,sign*.144,.021,.065,.068)
      brake.box(chrome,s*.145,.012,sign*.154,.003,.055,.008)
      brake.finish()
      const contact=shadow(pivot,.79,.99)
      contact.position.y=.013-radius
      if(opt.studio)contact.material.color.setScalar(.04)
    }
  }
  return a=>{
    const curvature=Math.tan(a.steer)/wheelbase
    for(const {pivot,wheel,z} of pivots){
      wheel.rotation.x=-a.distance/radius
      if(z===front)pivot.rotation.y=Math.atan2(curvature*wheelbase,1+pivot.position.x*curvature)
    }
  }
}

export function makeSportback(parent,opt={}){
  const root=node(parent,opt.name??'奥迪 A5 Sportback')
  root.userData.isPlayerVehicle=true
  const body=node(root,'车身'),cab=node(root,'驾驶舱')
  // Match the SU7 on the flat studio floor. Road shadows clear raised markings.
  const shade=shadow(root,3.64,7.1)
  shade.position.y=.012
  if(opt.studio)shade.material.color.setScalar(.08)
  const {highStop,repaint}=bodywork(body,opt)
  const halfTrack=opt.grille==='m4'?.794:.771
  const lamp=lights(body,highStop,opt),move=wheels(body,opt,halfTrack)
  const dashboard=(opt.cabin??a5Cabin)(cab,opt.studio)
  const student=opt.studio?null:saloonDriver(root,cab,.135,-.325)
  cab.visible=false
  let state,pose,backs
  return {root,repaint,rearAxle:{halfTrack,z:rear},mirrors:opt.studio?null:carMirrors(root,cab,opt.mirrorLayout),
    cockpit(active,seat='driver'){
      // Build the unseen half of the cabin only on the first showroom tour.
      // The road camera and the exterior turntable never need these meshes.
      if(opt.studio&&active&&!backs){
        const m4=opt.grille==='m4'
        sportInteriorShell(cab,m4?'m4':'a5')
        rearConsole(cab,m4)
        backs=sportSeats(cab,m4)
      }
      if(backs){
        backs.driverBack.visible=!active||seat!=='driver'
        backs.passengerBack.visible=!active||seat!=='passenger'
        shade.visible=!active
      }
      student?.cockpit(active)
      if(cab.visible===active)return
      body.visible=!active;cab.visible=active
      if(active&&state)dashboard(state,pose)
    },
    animate(a,p){
      state=a;pose=p
      lamp(a);move(a)
      dashboard(a,p)
      student?.animate()
    }}
}

export function makeCar(parent,studio=false){return makeSportback(parent,{studio,mirrorLayout:a5MirrorLayout})}
