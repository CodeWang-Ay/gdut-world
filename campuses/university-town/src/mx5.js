import {MathUtils} from 'three'
import {node,wheelAxle,parts,patch,series,ribbon,finish,shadow,clearCoat} from './vehicleParts.js'
import {bead} from './cabinTrim.js'
import {carMirrors} from './a5Mirrors.js'
import {mx5Cabin} from './mx5Cabin.js'
import {mx5Header} from './mx5Header.js'
import {mx5Wheel} from './mx5Wheel.js'
import {front,rear,wheelbase,bodyShell,painted,white,black,chrome} from './mx5Body.js'
import {mx5Lights} from './mx5Lights.js'
import {exhaust} from './exhaust.js'

export {carLength,wheelbase} from './mx5Body.js'
const {lerp}=MathUtils
const {sin,abs,PI}=Math
const radius=.284,frontTrack=1.405,rearTrack=1.42

function windscreen(body,paint,trim){
  const glass=parts(body,'弧面前风挡与三角窗',.16)
  // Bow the glass in plan, curving the top rail down into the A pillars.
  const at=(u,t)=>{
    const x=2*u-1
    return [x*lerp(.69,.595,t),.798+t*(.42-.014*x*x-.049*x**12),
      lerp(-.663,-.224,t)+x*x*lerp(.102,.052,t)-.017*sin(t*PI)]
  }
  patch(glass,0x405968,52,12,at)
  bead(trim,black,series(16,t=>at(t,0)),.017)
  // Both side pillars, rounded corners and the top rail share one sweep.
  const frame=offset=>{
    const pillar=(side,t)=>{
      const [x,y,z]=at(side,t),s=2*side-1
      return [x+offset*.007*s,y+.006*offset,z-.009*offset]
    }
    return [...series(8,t=>pillar(0,t*.97)),
      ...series(28,t=>at(.006+t*.988,1)),...series(8,t=>pillar(1,.97*(1-t)))]
  }
  bead(trim,black,frame(0).map(([x,y,z])=>[x*.991,y-.009,z+.006]),.024)
  bead(paint,white,frame(1),.018)
  for(const s of [-1,1]){
    const pillar=t=>at((s+1)/2,t)
    // Small fixed quarter lights, with both door windows fully rolled down.
    const post=[s*.685,.795,-.277]
    patch(glass,0x405968,10,2,(u,v)=>{
      const a=pillar(u*.766)
      return a.map((value,i)=>lerp(value,post[i],(1-u)*v))
    })
    trim.line(black,post,pillar(.766),.009)
    trim.line(black,post,pillar(0),.011)
    // Mirrors are painted separately from the main body measurement.
    const [x,y,z]=[s*.876,.862,-.378]
    trim.oval(black,s*.761,.758,-.345,.083,.025,.104,[0,0,-.57*s])
    paint.line(white,[s*.751,.755,-.345],[s*.827,.842,-.369],.033,.022,16)
    paint.oval(white,x,y,z,.186,.117,.137,[0,-s*.17,0])
    trim.oval(black,x,y,z+.04,.176,.105,.063,[0,-s*.17,0])
    trim.oval(0x8897a5,x,y,z+.062,.154,.083,.033,[0,-s*.17,0])
  }
  for(const [a,b] of [[.055,.49],[.486,.91]]){
    const wipe=t=>at(lerp(a,b,t),.077-.056*t)
    ribbon(trim,black,series(15,wipe),.007)
    trim.line(black,at(b-.065,0),wipe(.46),.005,.006)
  }
  const setTrim=mx5Header(body,trim,at)
  setTrim('tan')
  const panel=finish(glass)
  clearCoat(panel,.7)
  panel.material.transparent=true
  panel.material.opacity=.33
  panel.material.depthWrite=false
  return {glass:panel,setTrim}
}

function softTop(trim){
  // A folded vinyl top behind the two seats, tucked into the rear deck.
  const boot=(u,v)=>{
    const x=2*u-1,t=abs(x)
    const y=.829+.033*sin(v*PI)+.011*sin(3*PI*v)-.028*t**4
    return [x*(.665-.059*v),y,lerp(.722,1.112-.217*t**4,v)]
  }
  patch(trim,0x202228,40,16,boot)
  for(const k of [0,1]){
    patch(trim,black,36,1,(u,v)=>{
      const [x,y,z]=boot(u,k)
      return [x,y-.061*v,z]
    })
    ribbon(trim,0x14161b,series(36,t=>boot(t,k)),.009)
    ribbon(trim,0x35373b,series(20,t=>boot(k,t)),.009)
    patch(trim,black,20,1,(u,v)=>{
      const [x,y,z]=boot(k,u)
      return [x,y-.044*v,z]
    })
  }
  for(let i=0;i<=10;i++)trim.oval(chrome,...boot(i/10,.955),.013,.012,.013)
}

function runningGear(body,studio){
  const corners=[]
  for(const s of [-1,1])for(const z of [front,rear]){
    const x=s*(z===front?frontTrack:rearTrack)/2
    const axle=wheelAxle(body,x,radius,z,.068)
    const wheel=mx5Wheel(axle,s),contact=shadow(axle,.64,.83)
    contact.position.y=.013-radius
    if(studio)contact.material.color.setScalar(.04)
    corners.push({axle,wheel})
  }
  return ({distance=0,steer=0})=>{
    const curvature=Math.tan(steer)/wheelbase
    for(const {axle,wheel} of corners){
      wheel.rotation.x=-distance/radius
      if(axle.position.z===front)axle.rotation.y=Math.atan2(curvature*wheelbase,1+axle.position.x*curvature)
    }
  }
}

export function makeMX5(parent,studio=false){
  const root=node(parent,'马自达 MX-5')
  root.userData.isPlayerVehicle=true
  const body=node(root,'车身'),shade=shadow(root,3.02,5.97)
  shade.position.y=.012
  if(studio)shade.material.color.setScalar(.08)
  const trim=parts(body,'密封条、镀铬饰件与折叠软篷',.12)
  const skin=parts(body,'经典白 · 车身钣金',.24),frame=parts(body,'风挡框与外后视镜',.24)
  bodyShell(skin,trim)
  const {glass,setTrim}=windscreen(body,frame,trim)
  softTop(trim)
  const lights=mx5Lights(body,trim,studio)
  const fire=exhaust(body,lights.outlets)
  finish(trim)
  const shellPaint=painted(skin),framePaint=painted(frame)
  const move=runningGear(body,studio),cab=mx5Cabin(root,studio)
  const reflection=node(root,'后视镜画面')
  reflection.visible=false
  const mirrors=studio?null:carMirrors(root,reflection,{
    centre:[0,1.13,-.123,.199,.047,.007],
    door:[.876,.862,-.297,.142,.074,.036,-.17],eye:[0,1.055,1.23]
  })
  return {root,mirrors,rearAxle:{halfTrack:rearTrack/2,z:rear},
    setInterior(value){cab.setInterior(value);setTrim(value)},
    setLights:lights.setLights,setHeadlights:lights.request,
    tickLights:lights.tickLights,cancelLightDemo:lights.cancelDemo,
    get popupsOn(){return lights.raised},
    get headlightsLit(){return lights.lit},
    repaint(color){
      shellPaint(color);framePaint(color);lights.repaint(color)
    },
    cockpit(inside,seat){
      // The same open cabin, bonnet and wings are visible from both cameras.
      reflection.visible=inside&&!studio
      glass.material.opacity=inside?.075:.33
      cab.cockpit(inside,seat)
    },
    animate(state){
      move(state);lights.animate(state);cab.animate(state);fire(state)
    }}
}
