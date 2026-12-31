import {MathUtils,MeshBasicMaterial} from 'three'
import {parts} from './vehicleParts.js'

// A single translucent mesh. No mirrors, lights, collision body or player controls.
const cyan=0x65ecff,rim=0xe2ffff,glass=0x1287b5
function bicycle(body){
  const rear=[0,.34,.54],front=[0,.34,-.54],seat=[0,.92,.16],crank=[0,.31,.06],fork=[0,.91,-.39]
  for(const z of [-.54,.54])body.ring(rim,0,.34,z,.31,.027)
  for(const [a,b] of [[rear,seat],[rear,crank],[seat,crank],[crank,fork],[fork,seat],[front,fork]])
    body.line(cyan,a,b,.033)
  body.line(rim,fork,[0,1.07,-.38],.025)
  body.box(rim,0,1.07,-.38,.6,.035,.04)
  body.line(cyan,seat,[0,1.4,-.08],.15,.21)
  body.oval(rim,0,1.57,-.16,.28,.32,.31)
  body.oval(cyan,0,1.66,-.17,.34,.2,.38)
  for(const side of [-1,1]){
    const knee=[side*.13,.62+side*.12,-.18]
    body.line(glass,[side*.11,.93,.16],knee,.095,.068)
    body.line(cyan,knee,[side*.12,.34+side*.15,.09],.064,.04)
    body.line(cyan,[side*.18,1.37,-.08],[side*.27,1.07,-.38],.066,.04)
  }
}
function racer(body,formula){
  const width=formula?.65:.85,r=formula?.24:.33,rear=formula?1.28:2.05
  if(formula){
    body.box(cyan,0,.31,0,.63,.43,2.7,.15)
    body.box(rim,0,.17,-1.46,1.52,.09,.36)
    body.oval(glass,0,.6,.16,.52,.63,.93)
    body.oval(rim,0,.87,.16,.33,.35,.36)
  }else{
    body.box(cyan,0,.54,0,1.84,.62,4.49,.22)
    body.oval(glass,0,.78,.2,1.73,1.18,3.06)
    body.box(rim,0,1.327,.24,1.09,.07,.98,.035)
    for(const side of [-1,1]){
      body.box(rim,side*.62,.64,-2.23,.41,.085,.05)
      body.box(rim,side*.57,.68,2.23,.45,.08,.05)
      body.box(glass,side*.9,.27,0,.075,.09,2.3)
    }
  }
  body.box(rim,0,1.07,rear,1.67,.065,.28)
  for(const side of [-1,1]){
    body.box(cyan,side*(formula?.16:.36),.7,rear,.07,.72,.1)
    for(const z of [-1,1]){
      const x=side*width,d=z*(formula?.82:1.38)
      if(formula)body.line(cyan,[0,r,d],[x,r,d],.04)
      body.line(glass,[x-side*.15,r,d],[x+side*.1,r,d],r,r,20)
      body.ring(rim,x+side*.11,r,d,r*.72,.026)
    }
  }
}
function silhouette(scene,car){
  const body=parts(scene,'个人最佳 · 幽灵'+(car==='bike'?'单车':'赛车'))
  if(car==='bike')bicycle(body)
  else racer(body,car==='fsae')
  const mesh=body.finish()
  mesh.material.dispose()
  mesh.material=new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
  mesh.visible=mesh.receiveShadow=false
  mesh.userData.skipFlightCollision=true
  return mesh
}

// [milliseconds, x cm, ground cm, z cm, yaw milliradians]. At ten samples
// per second a typical short course takes ~20 KB. Decimate long runs in
// place of consuming the rest of the browser's quota on a single track.
const maxFrames=2000
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
function valid(frames){
  return Array.isArray(frames)&&frames.length>=2&&frames.length<=maxFrames&&
    frames.every((f,i)=>Array.isArray(f)&&f.length===5&&f.every(Number.isSafeInteger)&&
      (i?f[0]>frames[i-1][0]:f[0]===0))
}

export function createGhost({scene,player,previous,car}){
  let frames=[],interval=100,index=1,disposed=false
  const replay=previous?.car===car&&previous?.frames
  const mesh=scene&&player&&valid(replay)?silhouette(scene,car):null
  function sample(ms,p,last=false){
    if(!p||!Number.isFinite(ms)||ms<0||disposed)return
    const t=Math.round(ms)
    if(!frames.length&&t!==0)return
    if(frames.length&&t-frames.at(-1)[0]<(last?1:interval))return
    const frame=[t,Math.round(p.x*100),Math.round((p.ground??0)*100),Math.round(p.z*100),Math.round(wrap(p.yaw)*1000)]
    if(!frame.every(Number.isSafeInteger))return
    if(frames.length===maxFrames){
      frames=frames.filter((_,i)=>i%2===0)
      interval*=2
    }
    frames.push(frame)
  }
  sample(0,player?.())
  function tick(ms){
    if(disposed)return
    const p=player?.()
    sample(ms,p)
    if(!mesh)return
    mesh.visible=false
    if(!p||!Number.isFinite(ms)||ms<0||ms>replay.at(-1)[0])return
    while(index>1&&ms<replay[index-1][0])index--
    while(index<replay.length-1&&ms>replay[index][0])index++
    const a=replay[index-1],b=replay[index],u=(ms-a[0])/(b[0]-a[0])
    const x=MathUtils.lerp(a[1],b[1],u)/100,y=MathUtils.lerp(a[2],b[2],u)/100,z=MathUtils.lerp(a[3],b[3],u)/100
    const yaw=a[4]/1000+u*wrap((b[4]-a[4])/1000)
    const forward=(a[1]-b[1])*Math.sin(yaw)+(a[3]-b[3])*Math.cos(yaw)
    const pitch=Math.abs(forward)>5?MathUtils.clamp(Math.atan((b[2]-a[2])/forward),-.25,.25):0
    mesh.position.set(x,y+.04,z)
    mesh.rotation.set(pitch,yaw,0,'YXZ')
    // Fade around both the driver and the path to the chase camera. This
    // also keeps the view clear when overtaking the replay from behind.
    const bike=car==='bike',dx=x-p.x,dz=z-p.z,s=Math.sin(p.yaw),c=Math.cos(p.yaw)
    const behind=MathUtils.clamp(dx*s+dz*c,0,bike?3.8:6.5)
    const gap=Math.hypot(dx-behind*s,dz-behind*c,y-(p.ground??0))
    mesh.material.opacity=.45*MathUtils.smoothstep(gap,bike?1:2.5,bike?2.6:5)
    mesh.visible=mesh.material.opacity>0
  }
  function finish(ms){
    // A gate can be crossed just before the frame's tick reads the clock.
    if(!Number.isFinite(ms)||ms<=0||disposed)return null
    while(frames.length>1&&frames.at(-1)[0]>Math.round(ms))frames.pop()
    sample(ms,player?.(),true)
    return frames.length>=2&&frames.at(-1)[0]===Math.round(ms)?{car,frames}:null
  }
  function dispose(){
    if(disposed)return
    disposed=true
    if(mesh){
      mesh.removeFromParent()
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
  }
  return {tick,finish,dispose}
}
