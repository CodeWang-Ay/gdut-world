import * as T from 'three'
import {parts,patch,finish,clearCoat} from './vehicleParts.js'
import {livery,panels} from './fsaeLivery.js'
import {aero,frontEdge,frontWing} from './fsaeWings.js'

const {sin,cos,PI}=Math
const {lerp,smoothstep}=T.MathUtils
const carbon=0x15161b,black=0x090a0d,steel=0x656970,silver=0xc5c6cc

// Longitudinal stations [z, half breadth, shoulder height, underside].
// The crown splits at the cockpit rim. The two outside strips run all the
// way from the attenuator to the motor cover without a break in the livery.
export const noseZ=-1.94
const cockpitZ=-.39
const stations=[
  [noseZ,.025,.411,.391],[-1.92,.086,.436,.352],[-1.855,.121,.472,.307],
  [-1.735,.145,.512,.264],[-1.46,.175,.576,.209],[-1.21,.195,.617,.165],
  [-1.04,.21,.634,.137],[-.81,.235,.648,.119],
  [-.58,.268,.63,.106],[-.47,.295,.628,.098],[-.39,.309,.589,.093],
  [-.12,.301,.555,.086],[.11,.3,.552,.086],[.35,.306,.581,.087],
  [.43,.305,.589,.09],[.52,.292,.552,.096],[.67,.264,.498,.117],
  [.84,.229,.436,.136],[1.04,.177,.374,.163],[1.08,.138,.327,.18]
]
function section(z){
  let i=1
  while(i<stations.length-1&&z>stations[i][0])i++
  const a=stations[i-1],b=stations[i],p=stations[Math.max(0,i-2)],q=stations[Math.min(stations.length-1,i+1)]
  const d=b[0]-a[0],t=(z-a[0])/d
  const value=k=>lerp(a[k],b[k],t*t*(3-2*t))+d*t*(1-t)*
    ((1-t)*(b[k]-p[k])/(b[0]-p[0])-t*(q[k]-a[k])/(q[0]-a[0]))
  return {w:value(1),h:value(2),floor:value(3)}
}
const rim=(w,z)=>lerp(.64*w,.225,smoothstep(z,-.65,-.39)*(1-smoothstep(z,.43,.64)))
function hull(s,z,v){
  const {w,h,floor}=section(z)
  // Meet the crown on a sloping tangent, then turn down to the sidewall.
  const t=Math.min(1,v/.34),outer=t*(1.28+t*(.44-.72*t))
  const x=lerp(rim(w,z),w,outer)-w*.4*v**3
  const y=h-(h-floor)*(.25*v+.75*(.5-.5*cos(v*PI)))
  return [s*x,y,z]
}
function bodywork(print,hardware){
  for(const s of [-1,1]){
    const i=+(s>0)
    // Match the first 50 rows to the nose so light cannot leak through the joint.
    print(panels.hull[i],110,30,(u,v)=>{
      const j=u*110,z=j<50?lerp(noseZ,cockpitZ,j/50):lerp(cockpitZ,1.08,(j-50)/60)
      // Preserve the atlas boundary at the cockpit when changing nose length.
      const x=j<50?856*j/50:856+(z-cockpitZ)*800
      return [...hull(s,z,v),x/panels.hull[i][2],v]
    })
    // Inner tub and a lip under the cockpit opening.
    patch(hardware,black,25,1,(u,v)=>{
      const z=lerp(-.39,.43,u)
      return [s*(.225-.021*v),lerp(section(z).h,.101,v),z]
    })
    for(let j=0;j<20;j++){
      const a=-.39+.82*j/20,b=a+.82/20
      hardware.line(carbon,hull(s,a,0),hull(s,b,0),.006,.006,8)
    }
  }
  function crown(a,b,u,v){
    const z=lerp(a,b,u),{w,h}=section(z)
    const r=1-2*v
    return [rim(w,z)*r,h+.026*(1-r*r)*smoothstep(z,noseZ,-1.62),z]
  }
  print(panels.hood,50,24,(u,v)=>crown(noseZ,cockpitZ,u,v))
  patch(hardware,carbon,28,12,(u,v)=>crown(.43,1.08,u,v))
  patch(hardware,black,60,1,(u,v)=>{
    const z=lerp(noseZ,1.08,u)
    return [hull(1,z,1)[0]*(2*v-1),section(z).floor,z]
  })
  hardware.box(black,0,.098,.02,.455,.014,.9)
  for(const z of [noseZ,cockpitZ,.43,1.08]){
    patch(hardware,carbon,18,1,(u,v)=>{
      const [x,y]=hull(1,z,u)
      return [(2*v-1)*x,y,z]
    })
    const a=z<0?noseZ:.43,b=z<0?cockpitZ:1.08
    patch(hardware,carbon,12,1,(u,v)=>{
      const [x,y]=crown(a,b,z===a?0:1,u)
      return [x,lerp(y,section(z).h,v),z]
    })
  }
}

// A rounded intake with a recessed radiator, then an undercut leading
// into the rear wheel. The pods remain clear of the steering envelope.
function pod(s,u,v){
  const z=lerp(-.493,.642,u)
  const r=.267+.286*(1-.18*u-.54*u**4)+.026*sin(PI*2*u)
  const top=.35+.035*sin(PI*u*2)-.064*u
  const x=r-.068*(1-smoothstep(v,0,.16))-.062*v**2-.054*sin(PI*v)**2+.057*smoothstep(v,.6,.84)
  return [s*x,top-(top-.067)*(.5-.5*cos(PI*v)),z]
}
function sidepods(print,hardware){
  for(const s of [-1,1]){
    print(panels.pod[+(s>0)],42,22,(u,v)=>pod(s,u,v))
    for(const j of [0,1])patch(hardware,carbon,38,8,(u,v)=>{
      const [x,y,z]=pod(s,u,j)
      return [lerp(x,s*.195,v),y+(j?0:.022)*sin(PI*v),z]
    })
    for(const j of [0,1])patch(hardware,black,18,6,(u,v)=>{
      const [x,y,z]=pod(s,j,u)
      return [lerp(x,s*.2,v),y,z+(j?-1:1)*.06*sin(PI*v)*sin(PI*u)]
    })
    for(let j=0;j<15;j++){
      const x=s*(.301+j*.013)
      hardware.line(0x27282c,[x,.12,-.479],[x,.319,-.478],.0025,.0025,6)
    }
    for(let j=0;j<6;j++){
      const u=.16+j*.049,[x,y,z]=pod(s,u,0)
      hardware.box(black,x*.79,y+.02,z,.155,.009,.024,.004,[.04,.17*s,0])
    }
    hardware.line(carbon,[s*.264,.349,-.493],pod(s,0,0),.012)
    hardware.line(carbon,pod(s,0,0),pod(s,0,1),.012)
    // Mirror stalk and teardrop body, with glass on the rear face.
    hardware.line(black,[s*.271,.516,-.424],[s*.41,.61,-.508],.009)
    hardware.oval(carbon,.418*s,.62,-.521,.145,.07,.061,[0,-.31*s,0])
    hardware.box(steel,.409*s,.62,-.49,.125,.057,.01,.005,[0,-.31*s,0])
    hardware.box(silver,.407*s,.62,-.483,.116,.049,.004,.002,[0,-.31*s,0])
    for(let j=0;j<6;j++)hardware.box(black,.109*s,.581-j*.017,.515+j*.047,.132,.014,.017,.003,[.29,0,0])
    hardware.line(steel,[s*.23,.426,.63],[s*.157,.285,1.049],.012)
    hardware.line(black,[s*.23,.187,.8],[s*.154,.35,1.034],.014)
  }
}

// Split the movable nose assembly from the chassis while sharing the same
// paint atlas, so changing wing height never rebuilds the car or its decals.
function assemble(parent,name,material,hardware,build){
  const points=[],uv=[],faces=[]
  function print([x,y,w,h],nx,ny,at){
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny,k=points.length/3
      const [px,py,pz,a=u,b=v]=at(u,v)
      points.push(px,py,pz)
      uv.push((x+w*a)/2048,1-(y+h*b)/2048)
      if(i&&j)faces.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)
    }
  }
  build(parent,print,hardware)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals()
  const shell=new T.Mesh(g,material)
  shell.name=name;shell.receiveShadow=true;parent.add(shell)
  const trim=finish(hardware)
  clearCoat(trim,.075)
  trim.material.roughness=.45;trim.material.envMapIntensity=.26
  return shell
}

export function fsaeBody(parent,wing,studio,ready){
  const paint=new T.MeshStandardMaterial({metalness:.12,side:T.DoubleSide})
  const hardware=parts(parent,'碳纤维底盘与空气动力套件',.23)
  const shell=assemble(parent,'广工 FSAE · 赛季涂装',paint,hardware,(group,print,b)=>{
    bodywork(print,b)
    sidepods(print,b)
    aero(group,print,b)
  })
  clearCoat(shell,.13)
  paint.roughness=.34;paint.envMapIntensity=.65
  // Keep one chassis and paint map. Only the selected wing is in the scene,
  // so an inactive kit cannot cast shadows or affect bounds and picking.
  const kits=new Map()
  let active
  function fitWing(number){
    if(active)wing.remove(active)
    if(!kits.has(number)){
      const kit=new T.Group()
      kit.name=number+' · 前翼'
      assemble(kit,'前翼 · 端板涂装',paint,parts(kit,'前翼 · 端板与支架',.23),
        (group,print,b)=>frontWing(group,print,b,number==='E59'))
      kits.set(number,kit)
    }
    active=kits.get(number)
    wing.position.z=frontEdge[number]
    wing.add(active)
  }
  return livery(paint,studio,ready,fitWing)
}
