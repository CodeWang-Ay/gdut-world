import {uniformLeg,uniformSleeve,studentFace,wristwatch,navy} from './studentUniform.js'
import {studentSneaker} from './studentSneakers.js'
import * as T from 'three'
import {node,parts,patch,finish,badge} from './vehicleParts.js'
import {boatColour,boatNumber} from '../../../packages/vehicles/rowboatStyle.js'

const {PI,sin,cos,sqrt}=Math,{clamp,smoothstep}=T.MathUtils
const V=(...xyz)=>new T.Vector3(...xyz),Y=V(0,1,0),sides=[-1,1]
const ivory=0xf8e7ba,oak=0xbb753d,ash=0xe0a663,walnut=0x733b23,iron=0x405663,steel=0xc2c6bc
const teal=0x14656a,skin=0xd99769,shirt=0xf8fbff,orange=0xf58432
const pinX=.66,pinY=.434,pinZ=.227,blade=1.23,grip=-.552

// Fair the sheer up to the bow (-Z). The outer boards overlap, and an
// independent inner lining keeps the cockpit dry above water level y=0.
function beam(t){
  return .016+.696*(1-(t<.48?(1-t/.48)**1.65:.51*((t-.48)/.52)**2.6))
}
const sheer=t=>.35+.143*(1-t)**4+.064*t**4
const station=t=>3.78*t-1.89
function hull(root,paint,number){
  const b=parts(root,'叠板船壳 · 肋骨与座板')
  const strakes=[
    [-.13,.46,0x233e43],[-.035,.65,walnut],[.038,.77,ivory],[.109,.87,0xf3d6a2],
    [.151,.917,paint],[.282,.978,ivory],[.303,.987,paint],[.35,1,walnut]
  ]
  const plank=(side,t,[h,w])=>[side*beam(t)*w,h+(sheer(t)-.35)*(h+.13)/.48,station(t)]
  for(const side of sides){
    for(let i=1;i<strakes.length;i++){
      const a=strakes[i-1],d=strakes[i]
      patch(b,a[2],24,1,(t,j)=>plank(side,t,j?d:a))
    }
    patch(b,oak,24,1,(t,j)=>plank(side,t,j?[.35,.915]:[.025,.65]))
    patch(b,walnut,24,1,(t,j)=>plank(side,t,[.35,j?.911:1]))
    patch(b,ash,24,1,(t,j)=>plank(side,t,[.352,j?.932:.981]))
    for(let i=3;i<=14;i++){
      const t=i/16
      b.line(walnut,plank(side,t,[.032,.625]),plank(side,t,[.34,.912]),.019,.021,6)
    }
    // Stainless pin with a dark retaining loop.
    b.box(iron,side*pinX,.354,pinZ,.089,.022,.154,.01)
    b.line(steel,[side*pinX,.36,pinZ],[side*pinX,pinY,pinZ],.017)
    b.ring(iron,side*pinX,pinY,pinZ,.043,.009)
  }
  for(let i=1;i<strakes.length;i++){
    const a=strakes[i-1],d=strakes[i]
    patch(b,a[2],1,1,(u,v)=>plank(u?1:-1,1,v?d:a))
  }
  b.box(walnut,0,.401,1.873,.72,.029,.053,.009)
  b.line(ash,[0,-.03,-1.878],[0,.503,-1.878],.018,.021)
  patch(b,walnut,20,1,(t,j)=>plank(j?1:-1,t,[.041,.685]))
  for(let i=-3;i<=3;i++){
    const a=-1.38+.16*Math.abs(i),d=1.68-.132*Math.abs(i)
    b.box(i%2?ash:oak,i*.11,.067,(a+d)/2,.105,.028,d-a)
  }
  for(const z of [-1.052,-.22,1.224]){
    b.box(walnut,0,.244,z,1.53*beam(.5+z/3.78),.07,.208)
    for(const k of [-1,0,1]){
      const p=z+k*.096,w=1.74*beam(.5+p/3.78)
      b.box(k?oak:ash,0,.287,p,w,.04,.092,.009)
      for(const s of sides)b.line(steel,[s*(w*.5-.064),.306,p],[s*(w*.5-.064),.309,p],.009)
    }
  }
  // Short planked decks close the tapered ends, with an inlaid centreline.
  for(const [a,d] of [[0,.154],[.902,1]]){
    for(const s of sides){
      patch(b,paint,10,1,(i,j)=>{
        const t=a+i*(d-a)
        return [s*beam(t)*j*.95,sheer(t)-.009,station(t)]
      })
    }
    patch(b,ivory,10,1,(i,j)=>{
      const t=a+i*(d-a)
      return [(j-.5)*.03,sheer(t)-.006,station(t)]
    })
    const t=(a+d)/2,z=station(t),h=sheer(t)
    b.box(iron,0,h+.009,z,.047,.039,.053,.006)
    b.box(steel,0,h+.036,z,.181,.022,.036,.009)
  }
  b.box(ash,0,.26,1.89,.513,.123,.005)
  finish(b).castShadow=true
  badge(root,'GDUT  ·  '+number,'#fff8da','#'+paint.toString(16),0,.26,1.899,.492,.104)
}

// The pivot is the rowlock. Local +X points from the handle to the blade.
function makeOar(root){
  const b=parts(root,'白蜡木桨')
  b.line(ash,[-.632,0,0],[1,0,0],.021,.028)
  b.line(walnut,[-.643,0,0],[-.466,0,0],.025)
  b.line(iron,[-.084,0,0],[.094,0,0],.032)
  b.line(steel,[-.081,0,0],[-.063,0,0],.044)
  const points=[[.763,.028,oak],[.94,.093,ash],[1.12,.096,teal],[1.158,.096,ivory],[1.198,.095,teal],[blade,.072]]
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b1=points[i]
    patch(b,a[2],1,8,(u,v)=>{
      const [x,h]=u?b1:a
      return [x,h*sin(v*2*PI),.014*cos(v*2*PI)]
    })
  }
  b.oval(teal,blade,0,0,.019,.146,.024)
  return finish(b)
}

function student(root){
  const hips=node(root,'划船同学',0,.39,-.231)
  const legs=parts(hips,'裤腰')
  const pants=node(hips,'运动长裤')
  pants.rotation.y=PI
  legs.oval(navy,0,0,0,.327,.178,.271)
  for(const s of sides){
    const x=.115*s
    const fit=uniformLeg(pants,-s)
    const ankle=V(-x,-.219,-.561)
    fit(V(-x,0,-.018),V(-x,.11,-.355),ankle)
    studentSneaker(pants,-s).position.copy(ankle)
  }
  legs.finish().castShadow=true
  const body=parts(hips,'救生衣与校服')
  body.line(shirt,[0,.012,0],[0,.402,0],.144,.191,16)
  body.oval(shirt,0,.398,0,.458,.161,.296)
  body.box(orange,0,.241,-.104,.379,.377,.139,.046)
  body.line(skin,[0,.43,0],[0,.587,0],.07)
  body.oval(skin,0,.645,.018,.219,.266,.221)
  body.oval(0x492f2b,0,.693,-.014,.241,.222,.224)
  body.oval(0x492f2b,.015,.744,.071,.216,.106,.147)
  for(const s of sides){
    body.oval(skin,s*.106,.64,.022,.031,.068,.042)
    body.box(orange,s*.103,.234,.113,.174,.381,.152,.037)
    body.line(orange,[s*.134,.412,-.11],[s*.134,.412,.121],.057)
    body.box(ivory,s*.104,.352,.191,.116,.039,.009,.003)
    body.box(ivory,s*.104,.353,-.176,.116,.039,.009,.003)
  }
  for(const h of [.153,.247]){
    body.box(iron,0,h,.009,.391,.036,.373,.012)
    body.box(steel,0,h,.199,.056,.043,.017,.005)
  }
  const torso=body.finish()
  studentFace(torso,skin,.645,.018).rotation.y=PI
  torso.castShadow=true
  return {hips,torso}
}

// Unit-length arm pieces are aligned between joints without rebuilding
// geometry. Solve the elbow in a plane tilted outward from each shoulder.
function armParts(parent){
  const fore=parts(parent,'前臂与手掌')
  fore.oval(skin,0,0,0,.094,.26,.094)
  fore.line(skin,[0,0,0],[0,1,0],.046,.031)
  fore.oval(skin,0,1,0,.088,.292,.08)
  return fore.finish()
}

function link(mesh,a,b,axis){
  axis.subVectors(b,a)
  mesh.position.copy(a)
  mesh.scale.y=axis.length()
  mesh.quaternion.setFromUnitVectors(Y,axis.normalize())
}

function oarsman(root){
  const {hips,torso}=student(root)
  const oar=makeOar(root),arms=armParts(hips),watch=wristwatch(hips,1)
  const hand=V(),shoulder=V(),elbow=V(),axis=V(),out=V()
  const rig=sides.map(s=>{
    const paddle=s<0?oar:oar.clone()
    const upper=uniformSleeve(hips,s,skin),fore=s<0?arms:arms.clone()
    if(s>0){root.add(paddle);hips.add(fore)}
    const side=s<0?'左':'右'
    for(const mesh of [paddle,fore])mesh.name=side+mesh.name
    return {s,paddle,upper,fore,tip:V()}
  })
  function animate({occupied=false,phase=0,power=0,steer=0,reverse=false,first=false}={}){
    hips.visible=occupied&&!first
    const drive=phase<.42?smoothstep(phase,0,.42):1-smoothstep(phase,.42,1)
    const sweep=(reverse?-1:1)*(drive*2-1)*clamp(power,0,1)
    // Square before the catch, submerge through the drive and feather
    // the blade just clear of the surface during recovery.
    const submerged=1-smoothstep(phase,.345,.473)+smoothstep(phase,.907,1)
    torso.rotation.x=.043-.292*sweep
    for(const {s,paddle,upper,fore,tip} of rig){
      if(!occupied){
        paddle.position.set(.41*s,.335,-.23)
        paddle.rotation.set(PI/2,-PI/2,0,'YZX')
      }else{
        const effort=1-.74*Math.max(0,steer*s)
        const angle=.633*sweep*effort
        const dip=.158+.338*submerged*power*effort
        paddle.position.set(s*pinX,pinY,pinZ)
        paddle.rotation.set(1.36*(1-submerged*power),s<0?PI+angle:-angle,-dip,'YZX')
      }
      tip.set(blade,0,0).applyQuaternion(paddle.quaternion).add(paddle.position)
      if(!hips.visible)continue
      hand.set(grip,0,0).applyQuaternion(paddle.quaternion).add(paddle.position).sub(hips.position)
      shoulder.set(s*.194,.397,0).applyQuaternion(torso.quaternion)
      axis.subVectors(hand,shoulder)
      const bend=sqrt(Math.max(0,.332**2-axis.lengthSq()*.25))
      axis.normalize()
      out.set(s*.68,-.84,-.38)
      out.addScaledVector(axis,-out.dot(axis)).normalize()
      elbow.copy(shoulder).lerp(hand,.5).addScaledVector(out,bend)
      upper(shoulder,elbow)
      if(s>0)watch(elbow,hand)
      link(fore,elbow,hand,axis)
    }
  }
  animate()
  return {animate,tips:rig.map(pair=>pair.tip)}
}

export function makeRowboat(parent,index=0){
  const number=boatNumber(index)
  const root=node(parent,'湖上栈桥 · 手划船 '+number)
  root.userData.isRowboat=true
  root.userData.skipFlightCollision=true
  hull(root,boatColour(index),number)
  return {root,...oarsman(root)}
}
