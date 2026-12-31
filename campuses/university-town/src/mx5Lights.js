import {popupLights} from './popupLights.js'
import * as T from 'three'
import {mx5Tail} from './mx5Tail.js'
import {formatPlate,stock} from './vehicleFinish.js'
import {node,parts,patch,ribbon,series,badge,finish} from './vehicleParts.js'
import {painted,deck,nose,mouth,white,chrome,black} from './mx5Body.js'

const {sin,cos,PI,sqrt}=Math
const {lerp,smoothstep}=T.MathUtils
const silver=0x788792,amber=0xf89515
const travel=.707,lampY=.692,lampZ=-1.435


// Each painted lid uses the bonnet's own surface in its closed position.
// The reflector and lens share the rear hinge but stand vertical when raised.
function pod(body,s){
  const x=s*.49
  const hinge=node(body,s<0?'左跳灯':'右跳灯',x,lampY,lampZ)
  const lid=parts(hinge,'跳灯盖板',.23),edge=parts(hinge,'跳灯胶条')
  const cap=(u,v,dy=0)=>{
    const [a,h,z]=deck(x+s*(2*u-1)*(.132-.008*v),lerp(-1.775,lampZ,v))
    return [a-x,h-lampY+.003+dy,z-lampZ]
  }
  patch(lid,white,14,12,cap)
  for(const k of [0,1])for(const lateral of [true,false]){
    const border=(u,d=0)=>lateral?cap(k,u,d):cap(u,k,d)
    patch(lid,white,16,1,(u,v)=>border(u,-v*.008))
    ribbon(edge,0x37383a,series(14,u=>border(u,-.006)),.007)
  }
  finish(edge)
  const repaint=painted(lid)
  const house=node(hinge,'翻转灯座')
  house.rotation.x=-travel
  const pod=parts(house,'黑色灯罩与圆形透镜',.32)
  const halo=parts(house,'琥珀色光圈')
  const y=.036,z=-.273
  // Build the cheeks from the lid edges. A rectangular box here would poke
  // through the sloping cover both when raised and when parked flush.
  const top=(u,v)=>{
    const [a,h,d]=cap(u,v,-.005)
    return [a*.973,h*cos(travel)-d*sin(travel),h*sin(travel)+d*cos(travel)]
  }
  const lip=(u,v)=>{
    const [a,b,c]=top(u,0)
    return [a,lerp(b,-.1,v),lerp(c,z,.68*smoothstep(v,0,.087))]
  }
  patch(pod,0x14161a,18,15,lip)
  for(const k of [0,1]){
    patch(pod,0x181b20,18,15,(u,v)=>{
      const [a,h,d]=top(k,u)
      return [a,lerp(h,-.1,v),d+(lip(k,v)[2]-lip(k,0)[2])*(1-u)]
    })
    for(const b of [-1,1])pod.oval(silver,(2*k-1)*.105,y+.078*b,z-.01,.008,.008,.004)
  }
  const disk=(c,r,d)=>pod.line(c,[0,y,z-d+.004],[0,y,z-d],r,r,44)
  disk(0x07090b,.096,.012)
  const ring=(p,c,r,d,w)=>p.ring(c,0,y,z-d,r,w,[0,0,0])
  ring(pod,silver,.086,.016,.004)
  ring(pod,0x323335,.077,.017,.008)
  disk(0x26292c,.068,.019)
  // The inner reflector stays dark through the halo.
  ring(halo,0xb2b5af,.075,.022,.0083)
  ring(pod,0x747f88,.064,.021,.002)
  pod.oval(0x172434,0,y,z-.011,.125,.125,.032)
  ring(pod,0x495461,.039,.024,.003)
  pod.oval(0x0a131c,0,y,z-.024,.071,.071,.021)
  pod.oval(0xe5efff,-.022,y+.026,z-.031,.014,.008,.004)
  pod.oval(silver,.017,y-.015,z-.035,.01,.007,.003)
  finish(pod).material.roughness=.24
  const light=finish(halo)
  light.material.emissive.set(0xff8802)
  return {hinge,repaint,light}
}

// Soft amber spill is depth tested like the lenses. Back faces don't show
// through the housings when seen from the seats or from behind the car.
function spill(body){
  const n=64,pixels=new Uint8Array(n*n*4)
  for(let i=0;i<n*n;i++){
    const r=Math.hypot(i%n-31.5,Math.floor(i/n)-31.5)/32
    pixels.set([255,255,255,255*Math.max(0,1-r)**2],4*i)
  }
  const map=new T.DataTexture(pixels,n,n)
  map.magFilter=T.LinearFilter;map.needsUpdate=true
  const glow=node(body,'跳灯光晕')
  const mat=new T.MeshBasicMaterial({map,color:0xff9405,opacity:1,transparent:true,
    blending:T.AdditiveBlending,depthWrite:false})
  for(const s of [-1,1])for(const front of [true,false]){
    const m=new T.Mesh(new T.PlaneGeometry(front?.53:.34,front?.53:.128),mat)
    m.rotation.y=PI
    m.position.set(s*.49,front?.728:.541,front?-1.774:-1.98)
    glow.add(m)
  }
  return glow
}

function registration(body,trim,front){
  const x=front?.112:0,y=front?.245:.586,z=front?-2.001:1.888
  const d=front?-1:1
  if(front)for(const k of [-1,1])trim.box(black,x+.152*k,y,z+.09,.025,.074,.167,.005)
  trim.box(black,x,y,z-d*.017,.451,.15,.032,.007)
  trim.box(chrome,x,y,z-d*.003,.442,.143,.005,.002)
  badge(body,formatPlate('mx5',stock('mx5')),'#fff','#1040a1',x,y,z,.435,.136,[0,front?PI:0,0],true)
  for(const k of [-1,1])for(const l of [-1,1])
    trim.line(silver,[x+.16*k,y+.058*l,z],[x+.16*k,y+.058*l,z+d*.004],.006,.005)
}

function frontDetails(body,trim,markers){
  // Thin, gently arched combination lamps just below the pop-ups.
  for(const s of [-1,1]){
    const lens=(t,v,d)=>{
      const x=.483+.139*t,h=.025*sqrt(Math.max(0,1-t**6))
      const [a,y,z]=deck(x,-1.94-.003*t+(v*2-1)*h)
      return [s*a,y+d*.58,z-d*.78]
    }
    patch(trim,0x272422,36,9,(u,v)=>lens(u*2-1,v,.005))
    patch(trim,silver,32,7,(u,v)=>lens((u*2-1)*.94,.08+v*.84,.009))
    for(const [l,r,color] of [[-.88,-.55,0xa04014],[-.51,.38,0xe5e4df],[.41,.88,0xd58a33]]){
      patch(trim,color,12,6,(u,v)=>lens(lerp(l,r,u),.16+.68*v,.012))
      for(let i=1;i<=6;i++){
        const t=lerp(l,r,i/7)
        trim.line(0x69625d,lens(t,.2,.013),lens(t,.8,.013),.001)
      }
    }
    for(const t of [-.67,.56])trim.oval(amber,...lens(t,.49,.016),.027,.023,.016)
    patch(markers,0xffb44a,12,5,(u,v)=>lens((u-.5)*.73,.25+.51*v,.017))
  }
  const inlet=(u,v,offset=0)=>{
    const x=.419*(2*u-1),[a,b]=mouth(x),y=lerp(a,b,v)
    return [x,y,nose(x,y)-.006-offset]
  }
  patch(trim,0x080b0d,52,7,inlet)
  for(const v of [.25,.5,.75])
    ribbon(trim,0x202329,series(36,u=>inlet(.017+.966*u,v,.002)),.003)
  for(const v of [0,1])
    ribbon(trim,0x191b1e,series(52,u=>inlet(u,v,.002)),.005)
  patch(trim,black,54,5,(u,v)=>{
    const x=(2*u-1)*(.624+.005*v),y=.185-.037*v
    return [x,y,nose(x,.185)-.003-.014*v]
  })
  registration(body,trim,true)
}

export function mx5Lights(body,trim,studio){
  const pods=[-1,1].map(s=>pod(body,s)),glow=spill(body)
  const front=parts(body,'前示宽灯'),tail=mx5Tail(body,trim)
  frontDetails(body,trim,front)
  registration(body,trim,false)
  const markers=finish(front)
  markers.material.emissive.set(0xff9100)
  const motion=popupLights(studio,(lift,on)=>{
    for(const {hinge,light} of pods){
      hinge.rotation.x=travel*lift
      light.material.emissiveIntensity=on?3.6:0
    }
    glow.visible=on
    markers.material.emissiveIntensity=on?2.7:0
    markers.visible=on
  })
  return {
    outlets:tail.outlets,tickLights:motion.tickLights,cancelDemo:motion.cancelDemo,
    request:motion.request,setLights:motion.setLights,
    get raised(){return motion.raised},
    get lit(){return motion.lit},
    repaint(color){for(const a of pods)a.repaint(color)},
    animate(state){motion.animate(state);tail.animate(state)}
  }
}
