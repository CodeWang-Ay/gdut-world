import * as T from 'three'
import {node,parts,patch,finish,ribbon} from './vehicleParts.js'
import {uniformTop,uniformLeg,uniformSleeve,wristwatch} from './studentUniform.js'
import {studentSneaker} from './studentSneakers.js'
import {transport,lettering} from './skydivePlane.js'

const {sin,PI,sqrt,max}=Math
const {lerp,smoothstep}=T.MathUtils
const sides=[-1,1],white=0xfffbf4,red=0xeb103a,navy=0x17294a
const ink=0x172333,gold=0xffb83b,skin=0xd99769,steel=0x9caebd
const V=(...p)=>new T.Vector3(...p),down=V(0,-1,0)

function equipment(torso){
  const b=parts(torso,'跳伞包与安全带')
  b.oval(skin,0,.505,0,.128,.184,.115)
  b.box(ink,0,.266,.149,.328,.461,.185,.065)
  b.box(navy,0,.256,.224,.308,.432,.102,.044)
  b.box(red,0,.358,.255,.292,.169,.070,.031)
  b.box(0x384a68,0,.156,.248,.256,.157,.075,.033)
  b.box(gold,0,.211,.286,.219,.019,.006)
  b.box(ink,0,.284,-.131,.26,.036,.019,.006)
  b.box(0xaab7c1,0,.284,-.143,.056,.044,.014,.004)
  b.oval(ink,0,.069,0,.385,.069,.288)
  for(const s of sides){
    const at=(x,y,z)=>[s*x,y,z]
    ribbon(b,ink,[at(.118,.41,.16),at(.124,.489,.041),at(.124,.481,-.057),
      at(.117,.38,-.115),at(.116,.255,-.121),at(.147,.066,-.071)],.024)
    b.box(gold,s*.118,.35,-.139,.046,.063,.014,.006)
    b.box(ink,s*.119,.164,.283,.027,.144,.019,.006)
    b.box(steel,s*.119,.133,.298,.037,.041,.015,.004)
    b.line(white,at(.009,.096,.288),at(.084,.147,.288),.009)
  }
  b.finish()
  lettering(torso,'GDUT','#ffffff',(u,v)=>[(u-.5)*.21,.325+v*.065,.291])
  const head=node(torso,'头盔',0,.65,-.022),h=parts(head,'飞行头盔与风镜')
  h.oval(skin,0,-.019,-.015,.216,.254,.217)
  h.oval(red,0,.039,.008,.266,.241,.287)
  h.oval(ink,0,.007,-.047,.274,.139,.228)
  h.oval(0x286086,0,.016,-.074,.262,.106,.196)
  h.oval(0x8addf0,-.039,.039,-.161,.092,.012,.009,[0,.21,.15])
  h.oval(white,0,.044,.012,.078,.245,.292)
  h.box(navy,0,-.004,.121,.131,.049,.032,.015)
  for(const s of sides){
    h.oval(ink,s*.117,-.016,0,.051,.111,.10)
    h.oval(steel,s*.136,-.018,0,.021,.074,.069)
    h.line(ink,[s*.111,-.033,0],[s*.061,-.128,-.069],.013)
  }
  h.finish()
  return head
}

function limbs(body,torso,s){
  const leg=uniformLeg(body,s),sleeve=uniformSleeve(torso,s,skin)
  const watch=s<0?wristwatch(torso):null
  const foot=studentSneaker(body,s)
  const arm=node(torso,'前臂'),a=parts(arm,'护腕与手套')
  a.oval(skin,0,0,0,.097,.103,.097)
  a.line(skin,[0,0,0],[0,-.246,0],.048,.034)
  a.line(navy,[0,-.214,0],[0,-.253,0],.041)
  a.oval(ink,0,-.28,0,.092,.124,.099)
  a.oval(red,s*.017,-.298,.015,.075,.064,.092)
  a.finish()
  const hip=V(s*.094,0,0),shoulder=V(s*.187,.406,0)
  const elbow=V(),knee=V(),d=V(),hand=V()
  function pose(t,dive,bank,brake,land,crouch){
    const gust=sin(t*4.5+s)*dive
    const spread=.16+.025*s*bank
    // Keep the feet on the field in the crouch. Solve the two links of
    // each leg using the same knee bend as the walking player.
    const ankle=foot.position.set(s*(.117+spread*dive),
      -.817+.235*crouch+.088*(1-land)+.161*dive,
      lerp(-.25-.06*s-.075*brake,.40+.047*gust,dive)*(1-land)+s*.049*land)
    d.subVectors(ankle,hip)
    const bend=sqrt(max(0,.412**2-.25*d.lengthSq()))/Math.hypot(d.y,d.z)
    knee.lerpVectors(hip,ankle,.5)
    knee.y-=d.z*bend;knee.z+=d.y*bend
    leg(hip,knee,ankle)
    foot.rotation.set((-.21+.70*dive)*(1-land),-.15*s,0)

    // Bank by pulling one toggle. Both toggles come down during the flare.
    const pull=Math.min(1,brake+.62*max(0,bank*s))
    hand.set(s*lerp(.31,.658,dive),lerp(.71-.418*pull,.611+.038*gust,dive),
      lerp(-.189-.084*pull,.06+.036*gust,dive))
    hand.x=lerp(hand.x,.274*s,land);hand.y=lerp(hand.y,-.103,land);hand.z=lerp(hand.z,-.11,land)
    d.subVectors(hand,shoulder)
    const length=d.length()
    d.normalize()
    elbow.set(.76*s,-1,.21)
    elbow.addScaledVector(d,-elbow.dot(d)).setLength(sqrt(max(.0001,.277**2-length**2/4)))
    elbow.addScaledVector(shoulder,.5).addScaledVector(hand,.5)
    sleeve(shoulder,elbow)
    arm.position.copy(elbow);arm.quaternion.setFromUnitVectors(down,d.subVectors(hand,elbow).normalize())
    watch?.(elbow,hand)
  }
  return {pose,hand}
}

// A ram-air wing with an arched span, round leading edge, tapered tips and
// individually inflated cells. The top and bottom meet at the trailing seam.
function sail(u,v,top=1){
  const x=2*u-1,t=x*x
  const foil=sqrt(Math.max(0,v*(1-v)))*(1.33-.9*v)
  const puff=Math.abs(sin(PI*u*18))
  const depth=top>0?.44+.16*puff:.223+.10*puff
  return [4.04*x,(.13*sin(PI*v)+top*depth*foil)*(1-.38*t)-1.34*t-.226*t*t,
    (v-.5)*(3.26-.68*t)+.38*t]
}
function canopy(parent){
  const wing=node(parent,'广工 · 九格翼伞')
  const fabric=parts(wing,'翼伞 · 充气伞衣',0)
  for(let i=0;i<18;i++){
    const k=Math.min(i,17-i)
    const color=k===0?navy:k===2||k===3?white:k===4?navy:k%2?red:0xd90b33
    for(const top of sides)patch(fabric,color,6,16,(u,v)=>sail((i+u)/18,v,top))
    if(k===0)patch(fabric,navy,1,16,(u,v)=>sail(i===0?0:1,v,u?1:-1))
  }
  const mesh=finish(fabric)
  mesh.material.roughness=.84
  for(const top of sides)lettering(wing,'GDUT','#fffdf2',(u,v)=>{
    const [x,y,z]=sail(.5+(u-.5)*.403,.52+(.5-v)*.412,top)
    return [x,y+top*.018,z]
  })
  return wing
}

function rig(parent,wing,body,torso,arms){
  // All lines use a single draw call and share endpoints with the harness
  // and canopy. Recompute only the local transforms as the wing unfolds.
  const lines=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5),new T.MeshLambertMaterial(),36)
  lines.instanceMatrix.setUsage(T.DynamicDrawUsage)
  lines.name='主吊带、分叉伞绳和操纵绳';lines.frustumCulled=false
  parent.add(lines)
  const pin=new T.Object3D(),axis=V(),color=new T.Color(),upper=V(),lower=V(),joint=V()
  function tie(a,b,r,c){
    pin.position.lerpVectors(a,b,.5)
    axis.subVectors(a,b)
    pin.scale.set(r,axis.length(),r)
    pin.quaternion.setFromUnitVectors(down,axis.normalize())
    pin.updateMatrix()
    lines.setMatrixAt(lines.count,pin.matrix)
    lines.setColorAt(lines.count++,color.setHex(c))
  }
  function anchor(v){return v.applyMatrix4(torso.matrix).applyMatrix4(body.matrix)}
  return ()=>{
    lines.visible=wing.visible
    if(!wing.visible)return
    wing.updateMatrix();body.updateMatrix();torso.updateMatrix()
    lines.count=0
    for(const [i,s] of sides.entries()){
      anchor(lower.set(s*.12,.457,.06))
      joint.set(s*.46,2.24,.016).lerp(wing.position,.105)
      tie(lower,joint,.023,ink)
      for(const row of [.20,.71])for(let j=0;j<6;j++){
        upper.set(...sail(.5+s*(j/10),row,-1)).applyMatrix4(wing.matrix)
        tie(joint,upper,.0065,j%2?0xc2cad3:0x263446)
      }
      anchor(lower.copy(arms[i].hand))
      for(const x of [.19,.44]){
        upper.set(...sail(.5+s*x,1)).applyMatrix4(wing.matrix)
        tie(lower,upper,.007,gold)
      }
    }
    lines.instanceMatrix.needsUpdate=true;lines.instanceColor.needsUpdate=true
  }
}

function skydiver(parent){
  const body=node(parent,'跳伞员'),torso=uniformTop(body)
  const head=equipment(torso)
  const arms=sides.map(s=>limbs(body,torso,s))
  const wing=canopy(parent),lines=rig(parent,wing,body,torso,arms)
  return ({time:t,phase,open=0,bank=0,flair=0,phaseTime:age=0})=>{
    const landed=phase==='landed'
    const land=landed?smoothstep(age,0,.46):0
    const crouch=landed?smoothstep(age,0,.18)*(1-smoothstep(age,.18,.70)):0
    const collapse=landed?smoothstep(age,0,.69):0
    const spread=landed?1:open
    const dive=1-smoothstep(spread,.04,.88)
    const jump=phase==='fall'?1-smoothstep(age,0,.69):0
    const swing=sin(spread*PI)
    const lean=bank*(1-land)
    body.position.set(0,.907+.076*dive+.16*swing-.235*crouch,0)
    body.rotation.set(-1.46*dive+.32*jump+.19*swing,0,-lean*(.14+.36*dive),'ZXY')
    torso.rotation.x=-.42*crouch+.10*flair*(1-land)
    head.rotation.set(.55*dive-.12+.052*sin(t*2),-.30*lean,0)
    for(const arm of arms)arm.pose(t,dive,lean,flair,land,crouch)
    wing.visible=spread>.028&&collapse<.99
    if(wing.visible){
      const inflate=smoothstep(spread,.08,.91),lift=smoothstep(spread,0,.69)
      wing.scale.set((.048+.952*inflate)*(1-.82*collapse),(.21+.79*inflate)*(1-.91*collapse),
        (.14+.86*inflate)*(1-.67*collapse))
      wing.position.set(.65*lean,(1.38+5.01*lift+.06*sin(t*2.6))*(1-collapse)+.42*collapse,
        2.13*sin(PI*lift)+.18+2.24*collapse)
      wing.rotation.set(.15*flair+.89*(1-lift)+.47*collapse,0,-.27*lean+.014*sin(t*3),'ZXY')
    }
    lines()
  }
}

export function createSkydiveModels(){
  const plane=new T.Group(),jumper=new T.Group()
  plane.name='广工 · 运输机';jumper.name='广工 · 高空跳伞'
  plane.userData.skipFlightCollision=jumper.userData.skipFlightCollision=true
  const fly=transport(plane),pose=skydiver(jumper)
  pose({time:0,phase:'fall'})
  function animate(state){
    fly(state.time)
    if(state.phase!=='plane')pose(state)
  }
  function dispose(){
    for(const root of [plane,jumper]){
      root.removeFromParent()
      root.traverse(obj=>{
        if(!obj.isMesh)return
        obj.geometry.dispose()
        obj.material.map?.dispose()
        obj.material.dispose()
        if(obj.isInstancedMesh)obj.dispose()
      })
    }
  }
  return {plane,jumper,animate,dispose}
}
