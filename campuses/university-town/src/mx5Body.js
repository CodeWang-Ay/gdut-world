import {MathUtils} from 'three'
import {patch,series,ribbon,clearCoat,finish} from './vehicleParts.js'
import {paintPanels} from './vehicleFinish.js'

// NA6CE, metres. The two tracks differ, as do the front and rear overhangs.
export const carLength=3.97,wheelbase=2.265,front=-1.19,rear=front+wheelbase
export const half=carLength/2,white=0xf2f5f1,black=0x101217,chrome=0xbfcbd1
const {lerp,smoothstep:step}=MathUtils
const {abs,sin,cos,sqrt,PI}=Math
const sill=.165,archRadius=.329,mid=.446
const cowl=-.58,seatBack=.81
const lower=0xd5dbd8,rim=0xf8faf8,shade=0xb8c0c2

export function painted(batch){
  const mesh=finish(batch)
  clearCoat(mesh,.68)
  const mat=mesh.material,coat=mat.onBeforeCompile
  mat.customProgramCacheKey=()=>'mx5-paint'
  // Preserve the white bonnet's contours in the studio's three softboxes.
  mat.onBeforeCompile=shader=>{
    coat(shader)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      #ifdef USE_ENVMAP
        outgoingLight *= vec3(.88,.926,.978);
        vec3 excess=max(outgoingLight-vec3(.49),vec3(0.));
        outgoingLight=min(outgoingLight,vec3(.49))+.51*(1.-exp(-excess*1.48));
      #endif
      #include <opaque_fragment>
    `)
  }
  return paintPanels(mesh,white,rim,lower,shade)
}

// Stations along the shell: maximum half-width, centre height, wing crest.
// The bonnet is lower than the front wings except for the central cam cover.
const sections=[
  [-half,.661,.455,.454],[-1.976,.69,.492,.493],[-1.938,.736,.536,.54],
  [-1.86,.774,.572,.587],[-1.71,.8,.607,.641],[-1.49,.822,.649,.691],
  [-1.21,.836,.69,.735],[-.88,.82,.748,.777],[-.58,.808,.803,.797],
  [-.17,.804,.793,.79],[.29,.808,.782,.787],[.67,.824,.789,.803],
  [1.05,.8375,.821,.824],[1.39,.825,.836,.826],[1.71,.798,.824,.803],
  [1.892,.766,.792,.764],[1.957,.728,.746,.726],[half,.683,.7,.694]
]
function section(z){
  let j=1
  while(j<sections.length-1&&sections[j][0]<z)j++
  const a=sections[j-1],b=sections[j],l=sections[Math.max(0,j-2)],r=sections[Math.min(sections.length-1,j+1)]
  const span=b[0]-a[0],t=(z-a[0])/span
  function value(k){
    const p=(b[k]-l[k])/(b[0]-l[0]),q=(r[k]-a[k])/(r[0]-a[0])
    return lerp(a[k],b[k],t*t*(3-2*t))+span*t*(1-t)*((1-t)*p-t*q)
  }
  const w=value(1)
  return {w,h:value(2),crest:value(3),inner:w-.136+.026*(1-step(abs(z),.56,.98))}
}

const bottom=z=>sill+.02*step(-z,1.54,1.98)+.078*step(z,1.42,1.94)
const corner=x=>.097*(x/.7)**4+.019*(x/.7)**2
// The intake and number plate wells are recessed into the bumper profiles.
export function mouth(x){
  const d=Math.min(1,abs(x)/.419)
  const rise=.021*d*d,height=.057*sqrt(1-d**6)
  return [.286+rise-height,.286+rise+height]
}
export function nose(x,y){
  const [a,b]=mouth(x)
  const intake=step(y,a-.026,a+.002)*(1-step(y,b-.002,b+.026))*(1-step(abs(x),.402,.439))
  return -half+corner(x)+.107*(1-step(y,.155,.408))+.046*intake
}
export function tail(x,y){
  const well=(1-step(abs(x),.233,.316))*step(y,.473,.515)*(1-step(y,.661,.698))
  return half-corner(x)-.065*step(y,.397,.535)-.024*step(y,.65,.736)
    -.094*(1-step(y,.192,.405))-.045*well
}
function point(x,y,z){
  if(z< -1.53)z+=(nose(x,y)+half)*step(-z,1.53,half)
  if(z>1.45)z+=(tail(x,y)-half)*step(z,1.45,half)
  return [x,y,z]
}
export function deck(x,z,offset=0){
  const {inner,h,crest}=section(z)
  const t=Math.min(1,abs(x)/inner)
  const cam=.038*step(z,-1.817,-1.37)*(1-step(z,-.92,-.66))*(1-step(abs(x),.106,.255))
  return point(x,lerp(h,crest,t*t*(3-2*t))+cam+offset,z)
}
// The upper quarter ellipse is tangent to both the wing and the door skin.
// Below the rub line the sill turns in and has a narrow stamped return.
function flank(s,z,y,offset=0){
  const {w,inner,crest}=section(z)
  const belly=Math.max(0,(mid-y)/(mid-sill))
  const door=step(z,front+.308,-.605)*(1-step(z,.5,rear-.325))
  const tuck=(.043+.028*door)*belly**2+.014*door*step(y,.226,.253)*(1-step(y,.253,.332))
  const t=step(y,mid,crest)
  const arc=sqrt(Math.max(0,1-(Math.max(0,y-mid)/(crest-mid))**2))
  const x=inner+(w-inner)*arc-tuck-.005*door*sin(PI*t)**2
  return point(s*(x+offset),y,z)
}
const opening=z=>.284+sqrt(Math.max(0,archRadius**2-Math.min(abs(z-front),abs(z-rear))**2))
const archEdge=(a,t)=>a-archRadius*cos(PI*t)
const seal=0x454849

export function bodyShell(paint,trim){
  for(const [a,b,n] of [[-half,cowl,69],[seatBack,half,52]]){
    patch(paint,white,42,n,(u,v)=>{
      // Extra samples where the top rolls over into the bumpers.
      const z=lerp(a,b,a<0?v*v:1-(1-v)**2)
      return deck((2*u-1)*section(z).inner,z)
    })
  }
  for(const s of [-1,1]){
    const edge=(z,y,d)=>flank(s,z,y,d)
    const ledge=z=>.688-.026*step(z,.56,seatBack)
    patch(paint,white,5,34,(u,v)=>{
      const z=lerp(cowl,seatBack,v)
      return deck(s*lerp(ledge(z),section(z).inner,u),z)
    })
    patch(trim,black,1,34,(u,v)=>{
      const z=lerp(cowl,seatBack,v),[x,y]=deck(s*ledge(z),z)
      return [x,y-.153*u,z]
    })
    ribbon(trim,black,series(22,t=>{
      const z=lerp(cowl,seatBack,t)
      return deck(s*ledge(z),z,.001)
    }),.009)
    const spans=[-half,front-archRadius,front+archRadius,rear-archRadius,rear+archRadius,half]
    for(let j=0;j<5;j++){
      const arch=j%2===1,axle=j===1?front:rear
      const at=t=>arch?archEdge(axle,t):lerp(spans[j],spans[j+1],j===0?t*t:j===4?1-(1-t)**2:t)
      const skin=(u,v)=>{
        const z=at(u),{crest}=section(z)
        const base=arch?opening(z):bottom(z)
        return edge(z,lerp(base,crest,1-(1-v)**2))
      }
      patch(paint,white,arch?50:40,22,skin)
      if(!arch)continue
      // A rolled, body-coloured arch flange with a continuous black inner tub.
      const lip=(u,v)=>{
        const z=at(u),a=PI*u
        return edge(z-.019*v*cos(a),opening(z)+.019*v*sin(a),.001+.00675*(1-v)**2)
      }
      patch(paint,white,52,4,lip)
      patch(trim,black,52,2,(u,v)=>{
        const [x,y,z]=lip(u,0)
        return [x-s*.259*v,y-.006*v,z]
      })
      for(const k of [-1,1]){
        const z=axle+k*archRadius
        patch(trim,black,1,5,(u,v)=>edge(z,lerp(bottom(z),.284,v),-u*.244))
      }
      patch(trim,black,36,1,(u,v)=>{
        const z=archEdge(axle,u)
        return [s*.58,lerp(bottom(z),opening(z)+.012,v),z]
      })
    }
    // The black chin spoiler sweeps back to the leading wheel well.
    patch(trim,black,34,4,(u,v)=>{
      const z=lerp(-half,front-archRadius,u)
      const [x,y,d]=edge(z,bottom(z),.003)
      return [x+s*.005*v,y-(.037-.018*u)*v,d-(.003+.014*v)*(1-u)]
    })
    // Long doors, a fine gap following the rear arch, and recessed chrome pulls.
    const seam=(z,y)=>edge(z,y,.001)
    for(const [upper,base] of [[-.592,-.621],[.646,.49]]){
      ribbon(trim,seal,series(32,t=>{
        const z=lerp(base,upper,upper<0?t*t:1-(1-t)**3)
        const h=section(z).crest
        return seam(z,lerp(.237,h,1-(1-t)**2))
      }),.0022)
    }
    ribbon(trim,seal,series(32,t=>seam(lerp(-.621,.49,t),.237)),.002)
    ribbon(paint,lower,series(35,t=>seam(lerp(-.852,.735,t),.181)),.005)
    trim.oval(0x313638,...edge(.476,.699,.002),.022,.047,.168,[0,0,-s*.32])
    trim.oval(chrome,...edge(.472,.702,.011),.024,.034,.16,[0,0,-s*.32])
    trim.line(chrome,edge(.399,.705,.021),edge(.526,.705,.021),.01,.009)
    trim.line(black,edge(.567,.679),edge(.567,.679,.011),.013)
    trim.line(chrome,edge(.567,.679,.011),edge(.567,.679,.013),.009)
    trim.line(black,edge(-.766,.579),edge(-.766,.579,.008),.024,.022,24)
    trim.line(chrome,edge(-.766,.579,.008),edge(-.766,.579,.015),.021,.019,24)
    trim.oval(0xffb350,...edge(-.766,.582,.015),.012,.023,.024)
    for(const [z,col] of [[-1.692,0x8f918a],[1.656,0xb4392e]]){
      const sideMarker=(u,v)=>{
        const dz=.078*cos(u*2*PI)*v
        return edge(z+dz,.403+.015*sin(u*2*PI)*v,.004)
      }
      patch(trim,col,22,2,sideMarker)
      ribbon(trim,seal,series(20,t=>sideMarker(t,1)),.0035)
    }
    // Bumper joint, bonnet and boot lid shut lines.
    for(const [a,b] of [[-half,front-archRadius],[rear+archRadius,half]]){
      const level=a<0?.439:.455
      ribbon(trim,0x757b7c,series(28,t=>edge(lerp(a,b,t),level,.001)),.002)
    }
    ribbon(trim,seal,series(35,t=>deck(s*lerp(.612,.619,t),lerp(-1.435,-.604,t),.0007)),.002)
    ribbon(trim,seal,series(34,t=>deck(s*(.548+.033*sin(PI*t)),lerp(1.13,half,t),.001)),.002)
    for(const z of [-1.775,-.604,1.13]){
      const w=z===1.13?.548:z===-.604?.619:.361
      ribbon(trim,seal,series(20,t=>deck(s*w*t,z,.0008)),.0019)
    }
    // Fill the underside up to each wheel well.
    for(const j of [0,2,4]){
      patch(trim,black,3,36,(u,v)=>{
        const z=lerp(spans[j],spans[j+1],v),y=bottom(z)
        return point(edge(z,y)[0]*u,y,z)
      })
    }
  }
  // The filler door sits on the driver's side of the rear deck.
  ribbon(trim,seal,series(40,t=>deck(-.641+.071*cos(2*PI*t),1.292+.072*sin(2*PI*t),.001)),.0023)
  trim.box(black,0,.19,0,1.15,.068,3.54,.028)
  for(const z of [-half,half]){
    const {inner,w,crest}=section(z)
    const face=(u,v)=>{
      const y=lerp(bottom(z),crest,v),x=(u*2-1)*flank(1,z,y)[0]
      const top=abs(x)>inner?crest:deck(x,z)[1]
      return point(x,lerp(bottom(z),top,v),z)
    }
    patch(paint,white,96,48,face)
    const frontEnd=z<0,level=frontEnd?.439:.455
    ribbon(trim,0x777e80,series(52,t=>{
      const [x,y,p]=point((2*t-1)*w,level,z)
      return [x,y,p+Math.sign(z)*.001]
    }),.002)
  }
}
