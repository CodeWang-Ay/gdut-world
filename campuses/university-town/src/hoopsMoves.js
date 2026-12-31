import {MathUtils,Matrix4,Vector3} from 'three'
import {FREE_THROW,GRAVITY,HEIGHT,OFFSET,RIM,SURFACE,rimFrame} from './hoopsCourt.js'
import {radius} from './hoopsPlayers.js'

const {sin,cos,PI,hypot}=Math
const {lerp,clamp,smoothstep:ramp}=MathUtils
const bounceDepth=beat=>(1-Math.abs(2*beat-1))**2
const airTime=1.48,finish=.66
export const dunkHeight=HEIGHT+.19,dunkSpeed=5.4
// The palms reach the ring when the released ball crosses its plane.
const contactDelay=(Math.sqrt(dunkSpeed**2+2*GRAVITY*(dunkHeight-HEIGHT))-dunkSpeed)/GRAVITY
const hangTime=.53,fallTime=.48
const takeoffHeight=4*1.51*finish*(1-finish)

// A breakaway rim takes the load, settles and rings again when unloaded.
function rimAngle(age){
  if(age<=0)return 0
  if(age<hangTime)return .112*(1-Math.exp(-8*age)*cos(44*age))+.066*Math.exp(-11*age)*sin(44*age)
  const t=age-hangTime
  return .112*Math.exp(-9*t)*cos(40*t)
}
export const dunkNames={dunk:'大风车扣篮',between:'胯下换手扣篮',reverse:'双手背扣',spin:'360° 转身扣篮'}

// Takeoff points in attacking coordinates. Leave room for the off-hand
// transfer, get closer for the reverse, and cut diagonally into the spin.
const drives={
  between:{x:-.89,z:OFFSET-2.38,label:'体前变向'},
  reverse:{x:.67,z:OFFSET-1.58,label:'犹豫步'},
  spin:{x:-.63,z:OFFSET-2.03,label:'背后换手'}
}
const driveTime=1.68,driveStart=6.12
const launchLabel='助跑 · 罚球线起跳'

// Integrate two linear speed ramps in wall time. A frame spanning either
// boundary advances the pose and the loose ball by exactly the same amount.
const fade=.2,hold=2,slowRate=.4
function integral(t){
  if(t<=0)return 0
  return t<fade?t*t/(2*fade):t-fade/2
}
export function moveStep(m,dt){
  if(!m?.dunk)return dt
  m.elapsed+=dt
  const t=m.elapsed-m.jump-.14
  const time=m.elapsed-(1-slowRate)*(integral(t)-integral(t-fade-hold))
  m.slow=t>=fade&&t<fade+hold
  m.dt=time-m.time
  m.time=time
  return m.dt
}

// Distances along the lane are measured from half court. Mirror the entire
// routine, including the shooting hand and camera, at the opposite basket.
export function startMove(kind,p,match,rim,ball){
  const {mate}=match,side=rim.side
  const start=(p.z-match.z)*side,across=(p.x-match.x)*-side
  const dunk=dunkNames[kind],route=drives[kind],twoHands=kind==='reverse'||kind==='spin'
  const x=dunk?(twoHands?-.14:-.31):clamp(across,-5.75,5.75)
  const z=route?driveStart:dunk?FREE_THROW-2:clamp(start,-12.8,10.6)
  const run=hypot((route?0:x)-across,z-start)
  const close=hypot(match.x-side*(route?0:x)-mate.x,match.z+side*(z+1.55)-mate.z)
  const setup=route?Math.max(.34,run/6.4,close/6.5):dunk?Math.max(.16,run/6.4):Math.max(.32,run/4,close/6.5)
  const jump=setup+(route?driveTime:.52),release=jump+airTime*finish
  return {kind,dunk,route,twoHands,elapsed:0,time:0,turn:0,knee:0,side,start,across,x,z,setup,jump,initial:ball.clone(),defender:{x:mate.x,z:mate.z},
    release,rim,frame:new Matrix4(),impact:-1,hang:0,swing:0,
    end:dunk?release+contactDelay+hangTime+fallTime+.35:setup+2.06,
    label:route?.label??(dunk?launchLabel:'变向运球'),lift:0,crouch:0,tuck:0,wrists:[new Vector3(),new Vector3()]}
}

export function moveCamera(p,m,aspect){
  const {dunk}=m,right=-m.side
  // Move closer to the hands on the way up, keeping the rim in frame.
  const close=m.lift/1.51
  const distance=Math.max(1,.58/aspect)*(1-.25*close)
  // Look down the lane during the fake so the defender and the cut read
  // separately, then follow the outside shoulder past the defender.
  const drive=m.route?1-ramp(m.time-m.jump,-.76,.15):0
  const wing=m.route?Math.sign(m.route.x):1
  const arc=m.kind==='dunk'?ramp(m.time-m.jump,.04,.44)-ramp(m.time-m.jump,.53,.94):0
  const x=wing*(dunk?3.95-2.48*drive:2.6)*distance
  const z=(dunk?1.62+1.48*drive-1.62*m.knee-.84*m.hang-1.31*arc:2.95)*distance
  const focus=dunk?.66+.23*drive-.2*close-.19*m.hang:.86
  return {...p,x:p.x+right*x,z:p.z-m.side*z,y:p.ground+(dunk?1.68+.48*drive:1.86)+m.lift*.44,
    yaw:Math.atan2(right*x,-m.side*(z+focus)),
    pitch:Math.atan2((dunk?-.29-.72*drive:-.93)+m.lift*.4,hypot(x,z+focus))}
}

function drivePast(m,p,match,time,ready){
  const {route,side,defender,z}=m,{mate}=match
  const dir=Math.sign(route.x)
  const fake=ramp(time,0,.34)-ramp(time,.34,.72)
  const cut=ramp(time,.29,.95)
  const gather=ramp(time,1.02,driveTime)
  const step=clamp((time-.36)/(driveTime-.36),0,1)
  // Accelerate past the defender's outside foot, then plant on an angle.
  const progress=step*step*(2.43-1.43*step)
  const lateral=lerp(1.1*dir*cut-.38*dir*fake,route.x,gather)
  p.x=match.x-side*lerp(m.across,lateral,ready)
  p.z+=side*(.18*ramp(time,0,.36)+(route.z-z-.18)*progress)
  m.turn=dir*(.31*fake-.49*(ramp(time,.32,.66)-ramp(time,.66,1.04))+
    .27*(ramp(time,1,1.32)-gather))
  m.crouch=.17*(ramp(time,-.11,.21)-ramp(time,.75,1.15))+
    .15*(ramp(time,1.29,1.53)-ramp(time,1.53,driveTime))
  if(m.kind==='reverse')m.crouch-=.18*fake
  m.label=time<.79?route.label:time<1.29?(dir<0?'左路突破':'右路突破'):'收球起跳'

  // Commit to the jab a fraction late, reach, lose a step and recover.
  const bite=ramp(time,.13,.76)
  const stagger=ramp(time,.37,.85)-ramp(time,.94,1.5)
  const trail=ramp(time,.91,driveTime)
  mate.x=lerp(defender.x,match.x+side*dir*(.65*bite+.65*trail),ready)
  if((defender.z-match.z)*side<m.start){
    // When changing ends, circle the receiver on the way back to the key.
    mate.x+=(Math.sign(defender.x-match.x+side*m.across)||side)*.9*sin(PI*ready)
  }
  mate.z=lerp(defender.z,match.z+side*(z+1.55+.28*bite+.55*trail),ready)
  mate.speed=time<0?(m.setup>.4?1:.48):.79*sin(PI*bite)+.55*sin(PI*trail)
  mate.reach=.83*(ramp(time,-.14,.36)-ramp(time,.72,1.14))
  mate.fall=.23*stagger
}

function driveBall(m,time,wrist,carry){
  const behind=m.kind==='spin',hesitate=m.kind==='reverse'
  const gather=ramp(time,1.29,driveTime)
  const change=clamp((time-.31)/.54,0,1)
  const second=clamp((time-.85)/.44,0,1)
  const hand=hesitate?1:cos(PI*change)
  const jab=ramp(time,0,.33)-ramp(time,.33,.71)
  const wrap=behind?ramp(time,.02,.31)-ramp(time,.85,1.09):0
  // The first bounce changes sides in front of the knees or behind the
  // hips. The second pushes ahead into the outside hand for the gather.
  const beat=time<0?(1+time/m.setup)*Math.round(m.setup*2.2):change+second
  const depth=bounceDepth(beat%1)
  const reach=hesitate?.42-.26*jab:.42
  const front=.32-.61*wrap+(behind?-.24:.21)*sin(PI*change)**2+.13*sin(PI*second)
  const top=1.02-m.crouch+(hesitate?.31*jab:0)
  const u=lerp(hand*reach,m.twoHands?0:-.31,gather)
  const h=lerp(lerp(top,SURFACE+radius,depth),m.twoHands?1.15:1.27,gather)
  carry(u,h,lerp(front,m.twoHands?.46:.44,gather))
  for(const sign of [-1,1]){
    const control=(1+sign*hand)/2
    const free=1-control
    const lateral=sign*(control*reach+free*.34)
    const height=control*(top+.12-.19*depth)+free*(1.04-m.crouch+.1*jab)
    const forward=control*front+free*(.29-.15*sin(PI*second))
    wrist(sign<0?0:1,lerp(lateral,m.twoHands?sign*.125:sign<0?-.31:.33,gather),
      lerp(height,m.twoHands?1.115:sign<0?1.27:.96,gather),
      lerp(forward,m.twoHands?.44:sign<0?.32:.3,gather))
  }
}

export function poseMove(m,p,match,ball,t){
  const {side,x,z,setup,defender,wrists}=m,{mate}=match
  const ready=ramp(t,0,setup),time=t-setup
  p.yaw=side<0?0:PI;p.pitch=.08
  p.x=match.x-side*lerp(m.across,x,ready)
  p.z=match.z+side*lerp(m.start,z,ready)
  const air=clamp((t-m.jump)/airTime,0,finish)
  const sinceRelease=t-m.release
  const drop=sinceRelease-contactDelay-hangTime
  const landed=drop-fallTime
  // Keep the aim fixed. Only the body and its local grip turn in the air.
  const driving=m.route&&t<m.jump
  if(driving)drivePast(m,p,match,time,ready)
  else if(m.kind==='spin')m.turn=-2*PI*ramp(air,0,.61)
  else if(m.kind==='reverse')m.turn=-PI*(ramp(air,.01,.48)-ramp(drop,.16,.72))
  else m.turn=0
  const c=cos(m.turn),s=sin(m.turn)
  // The ball lives in court space. The avatar solves its elbows from world
  // space targets, including the different elevations of all three courts.
  function wrist(index,u,h,f){
    const w=wrists[index].set(p.x-side*(u*c-f*s),p.ground+h,p.z+side*(u*s+f*c))
    if(m.dunk&&t<.16){
      const blend=ramp(t,0,.16)
      w.x=lerp(m.initial.x-side*(index?.12:-.12),w.x,blend)
      w.y=lerp(p.ground+m.initial.y-.1,w.y,blend)
      w.z=lerp(m.initial.z-side*.06,w.z,blend)
    }
  }
  function carry(u,h,f){
    ball.set(p.x-side*(u*c-f*s),h,p.z+side*(u*s+f*c)).lerp(m.initial,1-ramp(t,0,.16))
  }
  if(driving)return driveBall(m,time,wrist,carry)
  if(m.kind==='cross'){
    const fake=ramp(time,0,.31)-ramp(time,.31,.65)
    // Keep the gained step so the defender is clear of the next shot.
    const cut=ramp(time,.33,.83)
    const fall=ramp(time,.52,.96)-ramp(time,1.41,2.05)
    const slide=ramp(time,.14,.93)-ramp(time,1.44,2.06)
    p.x-=side*(.37*fake-.81*cut)
    p.z+=side*.52*cut
    mate.x=lerp(defender.x,match.x-side*(x+1.04*slide),ready)
    mate.z=lerp(defender.z,match.z+side*(z+1.55+.37*fall),ready)
    mate.speed=time<0&&setup>.34?1:0
    mate.fall=fall
    mate.reach=.55*(fake+cut)*(1-fall)*(1-ramp(time,.95,1.41))
    m.crouch=.21*(ramp(time,-.3,.23)-ramp(time,1.24,1.89))
    // Two low bounces. Switch hands while the ball travels freely below
    // the palms, then gather it back on the right.
    const bounce=clamp((time-.28)/.58,0,2)
    const beat=bounce%1
    const u=.46*cos(PI*bounce)
    const h=1.02-m.crouch-.06*fake
    carry(u,lerp(h,SURFACE+radius,bounceDepth(beat)),.37)
    wrist(0,-.44,h+.12,.35)
    wrist(1,.44,h+.12,.35)
    m.label=fall>.5?'晃倒了'+match.name+'！':'变向运球'
    return
  }

  const run=clamp(time/.52,0,1)
  const back=ramp(drop,.04,fallTime+.35)
  if(m.route){
    const flight=air/finish
    const lateral=lerp(m.route.x,x,flight)
    p.x=match.x-side*lateral
    p.z=match.z+side*lerp(m.route.z,OFFSET-.392,flight)
    mate.x=match.x+side*Math.sign(m.route.x)*1.3
    mate.z=match.z+side*(z+2.38)
    mate.speed=mate.reach=mate.fall=0
  }else{
    const stride=6.6*air-1.2*air*air
    p.z+=side*(2*run*run+stride)
    const clear=ramp(t,0,m.jump)
    const away=Math.abs(defender.x-match.x)<.65?side:Math.sign(defender.x-match.x)
    mate.x=lerp(defender.x,match.x+away*Math.max(1.65,Math.abs(defender.x-match.x)),clear)
    mate.speed=clear<1&&Math.abs(defender.x-match.x)<1.6?.52:0
  }
  p.z-=side*.95*back
  p.x+=side*.68*back
  m.lift=4*1.51*air*(1-air)
  m.tuck=sin(PI*air)
  if(sinceRelease>=0){
    const age=m.impact=sinceRelease-contactDelay
    const angle=rimAngle(age)
    rimFrame(m.frame,m.rim,angle)
    const settle=ramp(age,0,.18),fall=clamp(drop/fallTime,0,1)
    m.hang=settle*(1-ramp(drop,0,fallTime))
    m.swing=sin(8*clamp(age,0,hangTime))*m.hang
    // Arrest the jump at the rim. Let the legs pendulum under the hands,
    // then accelerate toward the floor only after releasing the grip.
    p.z+=side*(.058*m.swing-.042*m.hang)
    const heldAngle=drop>0?rimAngle(hangTime):angle
    m.lift=lerp(takeoffHeight,1.16-.35*heldAngle,settle)*(1-fall*fall)
    m.tuck=lerp(m.tuck,.38,settle)*(1-ramp(drop,0,.42))
  }
  m.knee=m.kind==='between'?ramp(air,.02,.17)-ramp(air,.39,.57):0
  m.crouch=.12*(ramp(run,.45,.83)-ramp(run,.83,1))+
    .17*(ramp(landed,-.02,.1)-ramp(landed,.1,.35))
  const shoulder=1.27+m.lift-m.crouch
  const between=m.kind==='between',reverse=m.kind==='reverse'
  const drive=ramp(air,.56,finish)
  const rimForward=(m.rim.z-p.z)*side
  // Counter the right arm's backswing with a forward reach. Draw the
  // elbow down as the ball comes up, then let the free arm hang loose.
  const reach=between?ramp(air,.25,.4):ramp(air,0,.32)
  const pull=ramp(air,between?.41:.35,.63)
  const relax=ramp(sinceRelease,.01,.27)
  const leftX=lerp(-.33-.1*reach,-.3,relax)
  const leftY=shoulder+lerp(lerp(-.41,between?-.26:.065,reach),-.44,pull)-.07*relax
  const leftZ=lerp(lerp(-.15,between?.29:.49,reach),-.245,pull)+.33*relax+.1*m.swing
  m.label=t<m.jump?launchLabel:m.dunk
  if(t<m.jump){
    const gather=ramp(run,.25,1)
    const beat=(t*2.3)%1
    const dribble=lerp(1.02,SURFACE+radius,bounceDepth(beat))
    const h=lerp(dribble,shoulder,gather)
    carry(.31,h,lerp(.34,.71,gather))
    wrist(0,-.33,shoulder-.31-.1*gather,.29-.44*gather)
    wrist(1,.31,lerp(1.13-.18*bounceDepth(beat),h,gather),lerp(.34,.59,gather))
  }else if(t>=m.release){
    // Use points on the actual moving torus. Facing away swaps which
    // side of the ring the left and right hands hold.
    const close=ramp(sinceRelease,0,contactDelay)
    const open=ramp(drop,0,.32)
    for(const i of [0,1]){
      const sign=i?1:-1
      if(!i&&!m.twoHands){
        wrist(0,leftX,leftY,leftZ)
        continue
      }
      const dx=m.twoHands?sign*(reverse?-.132:.132):-.088
      const depth=Math.sqrt(RIM*RIM-dx*dx)
      const grip=wrists[i].set(-side*dx,-side*depth,0).applyMatrix4(m.frame)
      grip.y+=p.ground
      if(close<1){
        const releaseX=m.twoHands?sign*(reverse?-.125:.125):0
        const releaseZ=m.twoHands?(reverse?.02:-.02):-.06
        grip.lerp(new Vector3(m.rim.x-side*releaseX,
          p.ground+dunkHeight-(m.twoHands?.035:.11),m.rim.z+side*releaseZ),1-close)
      }else if(open>0){
        // Sweep the hands outside the shoulders, particularly when the
        // rim is behind the head. A straight chord would cross the torso.
        const spread=sin(PI*open)
        const u=.31*sign,f=.21
        grip.lerp(new Vector3(p.x-side*(u*c-f*s),p.ground+shoulder-.38,
          p.z+side*(u*s+f*c)),open)
        grip.x-=side*(.31*sign*c-.13*s)*spread
        grip.z+=side*(.31*sign*s+.13*c)*spread
      }
    }
  }else if(m.twoHands){
    // Raise the ball clear of the face before swinging it behind the head.
    const rise=ramp(air,.19,.57)
    const angle=(reverse?1.97:1.14)*rise
    const u=drive*(reverse?x:-x)
    const h=lerp(shoulder-.12*(1-rise)+.67*sin(angle),dunkHeight,drive)
    const f=lerp(.46*cos(angle),(reverse?-1:1)*rimForward,drive)
    carry(u,h,f)
    wrist(0,u-.125,h-.035,f-.02)
    wrist(1,u+.125,h-.035,f-.02)
  }else if(between){
    // The left hand feeds the ball beneath the raised right thigh.
    // Catch outside the knee, then lift along the right side of the body.
    const drop=ramp(air,0,.19),swap=ramp(air,.15,.37),rise=ramp(air,.36,.59)
    const feed=ramp(air,.255,.405),catchBall=ramp(air,.16,.28)
    const u=lerp(-.31+.72*swap,.31,rise)
    const h=lerp(shoulder-.71*drop+1.43*rise,dunkHeight,drive)
    const scoop=ramp(air,.335,.465)-ramp(air,.465,.56)
    const f=lerp(.44-.25*drop+.06*rise+.19*scoop,rimForward,drive)
    carry(u,h,f)
    wrist(0,lerp(Math.min(0,u-.07*drop),leftX,feed),
      lerp(h+.1*drop,leftY,feed),lerp(f-.12*(1-drop),leftZ,feed))
    wrist(1,lerp(.33,Math.max(.21,u+.065*(1-rise)),catchBall),
      lerp(shoulder-.31,h+.105-.215*rise,catchBall),lerp(.3,f-.06,catchBall))
  }else{
    // Sweep past the hip, behind the shoulder and over the head.
    const angle=5.3*air/finish
    const h=lerp(shoulder-.71*sin(angle),dunkHeight,drive)
    const f=lerp(.71*cos(angle),rimForward,drive)
    const u=.31+.14*sin(angle)**2*(1-drive)
    carry(u,h,f)
    wrist(0,leftX,leftY,leftZ)
    wrist(1,u,h+.12*sin(angle),f-.12*cos(angle))
  }
}
