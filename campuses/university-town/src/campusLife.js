import {uniformTop,uniformLeg,uniformSleeve,studentFace,wristwatch} from './studentUniform.js'
import {playerGait} from './playerGait.js'
import {studentFoot} from './studentFooting.js'
import {studentSneaker} from './studentSneakers.js'
import {crossingHeight} from './eastGrade.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {segments,specials,blocks,inPond,hits,nearbyRoads,project} from './campusPlan.js'
import {fenceObstacle} from './campusFence.js'
import {randomSource} from './materials.js'
import {hillHeight} from './sportsPlan.js'
import {bridgeFrame} from './libraryGardenPlan.js'
import {gardenHeight} from './libraryGarden.js'

const {sin,cos,PI,abs,hypot}=Math
const guides=[
  [1150,200.5,-1.86,'东八','去一饭的话，沿这条路往北走，到路口左转，右手边就是食堂。'],
  // This guide stands on the raised porch outside the first canteen (1.2 m).
  [1111.8,151.4,2.85,'一饭','回东八？从这里往东走到路口，右转往南，宿舍在右手边。',1.2],
  [896.2,285.25,-1.32,'二饭','从东门进去就能找档口。想吃烧味的话，试试豉油鸡饭。'],
  [1253.6,1001.1,1.34,'综合楼','去自动化学院？从东门进去坐电梯上二楼，找 214 办公室。'],
  [731.5,719.2,2.61,'B 区','去 C 区就沿着这条路往西走，过了路口往北看。'],
  [1154,716.4,4.281,'图书馆','去创谷的话，绕到图书馆北面，过马路就是创新广场。'],
  [988.13,547.64,-1.7,'文化活动中心','白字两边都有台阶。绕到活动中心后面，还能看到露天剧场。'],
  [778.16,533.94,-1.28,'北田径场','想上看台的话，沿着校徽两旁的楼梯往上走。按 R 选北田径场也能带你过去。'],
  [1120.7,635.3,.72,'工大创谷','顺着两排楼之间的通道往北走，出门左转，到大路口再右转，从高架下面就能回东区。'],
  [1007.7,405.6,1.9,'东区通道','往南走过路口，左边就是工大创谷，右边是文化活动中心。']
]
const palettes=[
  [0xf7f0da,0x2e435a,0x297f7a],[0x397e84,0x243445,0xe0a055],
  [0x729fc7,0x384252,0x315373],[0xd68b67,0x485e71,0x773b32],
  [0xe3ad4e,0x2d3943,0x37666e],[0x3c516b,0xb2a28b,0x912f3c],
  [0xdbc6bd,0x46587d,0x854938],[0xe3ebed,0x537694,0x254458]
]
const skin=[0xd99769,0xf2ba91,0xb77d54,0xe8a779]
const dark=0x252634,white=0xfbfbef
const sides=[-1,1],capacity=32,range=82
const groundOf=a=>a.y??(crossingHeight(a.x,a.z)||gardenHeight(a.x,a.z)||hillHeight(a.x,a.z))

// Avenue lamps alternate sides every 33 metres. Pass on the outer edge of
// the pavement and check that same detour when vetting each walk.
function lampOffset(d,side){
  const first=side===1?19:52
  const lamp=first+66*Math.round((d-first)/66)
  return lamp<19?0:side*.79*(1-T.MathUtils.smoothstep(abs(d-lamp),0,2.27))
}

// Build short, unobstructed walks along the two verges. Keep the road clear
// through junctions and leave a gap at the doorways and their guides.
function walks(){
  const paths=[]
  const rnd=randomSource(9188)
  // Cover the full width of a neighbouring carriageway at oblique entries.
  const clear=(x,z,s)=>!blocks.some(a=>hits(x,z,a,.6))&&!specials.some(a=>hits(x,z,a,.65))&&
    !guides.some(([u,v])=>hypot(x-u,z-v)<1.38)&&!inPond(x,z)&&
    !(s.perimeter&&fenceObstacle(x,z,.42))&&
    !nearbyRoads(x,z).some(o=>{
      const margin=o.width/2+.86
      return o!==s&&x>Math.min(o.x,o.u)-margin&&x<Math.max(o.x,o.u)+margin&&
        z>Math.min(o.z,o.v)-margin&&z<Math.max(o.z,o.v)+margin&&project(x,z,o).d<margin
    })
  for(const s of segments){
    if(s.length<24)continue
    const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length
    const busy=['bend','dorm','canteen','rail','lib','n4','auto','bc','tree','n14'].includes(s.a)
    const margin=s.length<32?8:11
    const head=s.perimeter?Math.max(margin,s.start+2):margin
    const tail=s.perimeter?Math.max(margin,s.end+2):margin
    const count=Math.max(1,Math.floor((s.length-head-tail)/48))
    const firstSide=rnd()<.5?1:-1
    for(const side of [firstSide,-firstSide]){
      if(!busy&&side!==firstSide&&rnd()<.62)continue
      const offset=side*(s.width/2+Math.min(s.verge*.5,1.3))
      const x=s.x+dz*offset,z=s.z-dx*offset
      for(let k=0;k<count;k++){
        const span=(s.length-head-tail)/count
        const start=head+k*span,end=start+span
        let lo=start,longest=0,from=start
        // Sample before play. A walker only uses one continuous clear section.
        for(let a=start;a<=end;a+=1){
          const offset=lampOffset(a,side)
          if(!clear(x+a*dx+dz*offset,z+a*dz-dx*offset,s)){lo=a+1;continue}
          if(a-lo>longest){longest=a-lo;from=lo}
        }
        if(longest<7)continue
        paths.push({x,z,dx,dz,from,length:longest,side,yaw:Math.atan2(-dx,-dz),
          phase:rnd()*longest*2,speed:1.06+rnd()*.58})
      }
    }
  }
  for(const {x,z,dx,dz,length} of bridgeFrame){
    paths.push({x:x+dz*.47,z:z-dx*.47,dx,dz,from:0,length,side:0,
      yaw:Math.atan2(-dx,-dz),phase:length*.48,speed:1.14})
  }
  return paths
}

// A single small image for all contact shadows or conversation markers. No
// per-character canvases, skeleton buffers, lights or scene graph nodes.
function sprite(marker){
  const size=64,bytes=new Uint8Array(size*size*4)
  for(let i=0;i<size*size;i++){
    const u=(i%size+.5)/32-1,v=(Math.floor(i/size)+.5)/32-1
    const radius=hypot(u,v-.092)
    if(!marker){
      bytes.set([21,31,35,129*(1-T.MathUtils.smoothstep(hypot(u,v),.15,1))],4*i)
      continue
    }
    const tail=v<-.52&&v>-.96&&abs(u+.21)<.58*(v+.96)
    if(radius>.85&&!tail)continue
    const dot=[-.4,0,.4].some(x=>hypot(x-u,v-.092)<.109)
    bytes.set((radius>.753&&!tail)||dot?[255,248,219,255]:[19,103,97,255],4*i)
  }
  const tex=new T.DataTexture(bytes,size,size)
  tex.colorSpace=T.SRGBColorSpace
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true
  return new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false})
}

function students(parent,prefix,surface){
  const player=prefix==='玩家',slots=player?1:capacity,buffers=[]
  const clothes=new T.MeshLambertMaterial()
  function pool(name,geometry,count,material=clothes){
    const mesh=new T.InstancedMesh(geometry,material,slots*count)
    mesh.name=prefix+' · '+name;mesh.frustumCulled=false;mesh.count=0
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(slots*count*3),3)
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    buffers.push(mesh);parent.add(mesh)
    return mesh
  }
  const ball=pool('头和关节',new T.SphereGeometry(.5,10,7),33)
  const block=player?null:pool('背包与服饰',new RoundedBoxGeometry(1,1,1,1,.136),14)
  const tube=pool('手臂与双腿',new T.CylinderGeometry(.412,.5,1,9),18)
  const shirt=player?null:pool('上衣',new T.LatheGeometry([[.163,.862],[.171,.93],[.151,1.087],
    [.18,1.234],[.206,1.32],[.185,1.365],[.068,1.406]].map(([x,y])=>new T.Vector2(x,y)),15),1)
  const shadows=pool('地面阴影',new T.PlaneGeometry(1,1).rotateX(-PI/2),player?3:1,sprite(false))
  const markers=pool('可对话',new T.PlaneGeometry(),1,sprite(true))
  const obj=new T.Object3D(),base=new T.Matrix4(),world=new T.Matrix4(),tone=new T.Color()
  const v=new T.Vector3(),up=new T.Vector3(0,1,0),q=new T.Quaternion()
  const lower=new T.Matrix4(),upper=new T.Matrix4(),lean=new T.Matrix4()
  const uniform=player?new T.Group():null
  const start=new T.Vector3(),joint=new T.Vector3(),end=new T.Vector3()
  const inverse=new T.Matrix4(),grip=new T.Vector3(),armBend=new T.Vector3()
  let torso,limbs,watch
  if(uniform){
    uniform.name='玩家 · 广工校服'
    uniform.visible=false;uniform.matrixAutoUpdate=false;parent.add(uniform)
    torso=uniformTop(uniform)
    studentFace(torso,skin[0],.652,-.024)
    watch=wristwatch(torso)
    limbs=sides.map(s=>({leg:uniformLeg(uniform,s),sleeve:uniformSleeve(torso,s,skin[0]),shoe:studentSneaker(uniform,s)}))
  }
  function put(mesh,color,x,y,z,w,h,d,rotation){
    obj.position.set(x,y,z);obj.scale.set(w,h,d)
    if(rotation)obj.quaternion.copy(rotation)
    else obj.quaternion.identity()
    obj.updateMatrix()
    mesh.setMatrixAt(mesh.count,world.multiplyMatrices(base,obj.matrix))
    mesh.setColorAt(mesh.count++,tone.setHex(color))
  }
  function line(color,x,y,z,x2,y2,z2,r){
    v.set(x2-x,y2-y,z2-z)
    const len=v.length()
    q.setFromUnitVectors(up,v.normalize())
    put(tube,color,(x+x2)*.5,(y+y2)*.5,(z+z2)*.5,r,len,r,q)
  }
  function draw(a,time,p){
    const {x,z,yaw,scale,style,stationary,distance}=a
    const [top,pants,bag]=palettes[style%palettes.length]
    const guide=stationary&&!a.player
    const face=skin[(style>>2)%skin.length],hair=style%3===0?0x492f2b:0x24232a
    const close=distance<25
    const stride=.68
    const cycle=a.gait?.cycle??(stationary?0:a.along/(stride*2))
    const phase=cycle*PI*2
    const weight=a.gait?.weight??(stationary?0:1),run=(a.gait?.run??0)*weight
    const idle=1-weight
    const contact=a.gait?cos(2*phase-2*PI*a.gait.stance):0
    const bounce=idle*.004*sin(time*2+style)-(weight-run)*.021*cos(phase*2)-run*(.052+.028*contact)
    const {lift=0,tuck=0,crouch=0,knee=0,hang=0}=a.move??{}
    const hip=.907+bounce-crouch,head=1.559+bounce-crouch
    const sway=idle*.015*sin(time+style)+.018*weight*sin(phase)
    base.makeRotationY(yaw+(a.move?.turn??0)).multiplyScalar(scale)
    const floor=surface(x,z,groundOf(a))
    base.setPosition(x,floor+.007,z);base.elements[15]=1
    put(shadows,0xffffff,0,.009,0,.89,1,1.02)
    let support=floor
    if(uniform){
      for(const [i,limb] of limbs.entries()){
        const s=sides[i],step=limb.step=studentFoot(a,s,surface,floor)
        if(lift+step.ankle>.18)continue
        // Keep a small contact shadow on each shoe's own landing surface.
        const size=1-.45*T.MathUtils.smoothstep(step.ankle+lift,.09,.18)
        put(shadows,0xffffff,s*.094,(step.height-floor)/scale,step.sole-.058,.21*size,1,.39*size)
      }
      support=(limbs[0].step.height+limbs[1].step.height)/2
      base.elements[13]=support+.002+lift
      uniform.visible=true;uniform.matrix.copy(base);uniform.matrixWorldNeedsUpdate=true
      torso.position.set(sway,hip,0);torso.rotation.x=-.18*run
    }else put(ball,pants,0,hip,.019,.331,.192,.258)
    // Lean the torso, head, straps and arms together around the hips.
    if(run){
      lower.copy(base)
      base.multiply(lean.makeRotationX(-.18*run).setPosition(0,hip*(1-cos(.18*run)),hip*sin(.18*run)))
      upper.copy(base)
    }
    if(shirt)put(shirt,top,sway,bounce,0,1,1,.667)
    put(ball,face,sway,head-.157,0,.128,.193,.114)
    put(ball,face,sway,head,-.024,.214,.277,.214)
    put(ball,hair,sway,head+.048,.008,.238,.221,.222)
    put(ball,hair,sway-.015,head+.099,-.071,.216,.106,.147)
    if(style%3===1){
      put(ball,hair,sway,head+.033,.112,.096,.122,.119)
      put(ball,hair,sway,head-.076,.151,.095,.232,.088)
    }
    if(!uniform&&style%5===0){
      put(ball,bag,sway,head+.11,-.028,.268,.135,.254)
      put(ball,bag,sway,head+.09,-.14,.217,.025,.174)
    }
    // Straps, zipper, pocket, reflective patch and volunteer lanyard.
    if(!uniform){
      put(block,bag,sway,hip+.257,.149,.313,.402,.156)
      put(block,bag,sway,hip+.191,.239,.268,.173,.063)
      put(block,0xe8cf99,sway,hip+.256,.273,.237,.011,.009)
      put(block,white,sway,hip+.165,.274,.084,.02,.009)
    }
    if(guide){
      put(block,white,sway,hip+.188,-.124,.09,.122,.013)
      put(block,0x248576,sway,hip+.22,-.132,.079,.034,.006)
      if(distance<20){
        q.setFromAxisAngle(up,Math.atan2(p.x-x,p.z-z)-yaw)
        put(markers,0xffffff,0,1.995+.035*sin(time*2.5),0,.412,.412,1,q)
      }
    }
    if(close&&!uniform){
      put(ball,face,sway,head-.012,-.13,.038,.048,.035)
      put(ball,0x9b5948,sway,head-.057,-.119,.053,.01,.009)
    }
    for(const s of sides){
      if(close){
        put(ball,face,sway+s*.104,head-.005,-.01,.033,.07,.044)
        if(!uniform){
          put(ball,dark,sway+s*.045,head+.009,-.121,.02,.025,.011)
          put(ball,hair,sway+s*.045,head+.037,-.117,.046,.012,.012)
        }
        if(guide)line(0x11605a,sway+s*.063,hip+.481,-.074,sway,hip+.237,-.132,.009)
      }
      if(!uniform){
        line(bag,sway+s*.114,hip+.468,.09,sway+s*.122,hip+.453,-.09,.04)
        line(bag,sway+s*.122,hip+.453,-.09,sway+s*.128,hip+.174,-.067,.032)
      }
      // Each planted shoe travels backwards in body space by exactly the
      // distance walked. The recovering foot lifts and overtakes the stance leg.
      if(run)base.copy(lower)
      const limb=limbs?.[s>0?1:0],step=limb?.step
      const f=(cycle+(s<0?.5:0))%1
      const swing=stationary?0:Math.max(0,f*2-1)
      const stepZ=step?.sole??(stationary?s*.049:f<.5?stride*(2*f-.5):stride*(.5-T.MathUtils.smoothstep(swing,0,1)))
      let sole=T.MathUtils.lerp(T.MathUtils.lerp(stepZ,s>0?-.32:.51,tuck),s>0?-.53:.55,knee)
      const stepY=step?.ankle??(.09+.116*sin(swing*PI))
      let ankle=T.MathUtils.lerp(T.MathUtils.lerp(stepY,s>0?.48:.35,tuck),s>0?.67:.31,knee)
      if(hang){
        const pendulum=a.move.swing*(a.move.kind==='reverse'?-1:1)
        sole=T.MathUtils.lerp(sole,.06-s*.112,hang)-.26*pendulum
        ankle=T.MathUtils.lerp(ankle,.19+.04*s,hang)+.075*pendulum**2
      }
      if(step)ankle+=(step.height-support)/scale
      const dy=hip-ankle
      const leg=.412+.022*weight
      const bend=Math.sqrt(Math.max(0,leg**2-.25*(dy*dy+sole*sole)))/hypot(dy,sole)
      const kneeY=(hip+ankle)/2-sole*bend,kneeZ=sole/2-dy*bend
      const foot=s*.094
      if(limb){
        limb.leg(start.set(foot,hip,0),joint.set(foot,kneeY,kneeZ),end.set(foot,ankle,sole))
        limb.shoe.position.copy(end)
        limb.shoe.rotation.set(step.pitch-step.toe,step.angle,0,'YXZ')
      }else{
        line(pants,foot,hip,0,foot,kneeY,kneeZ,.159)
        put(ball,pants,foot,kneeY,kneeZ,.128,.133,.133)
        line(pants,foot,kneeY,kneeZ,foot,ankle,sole,.127)
        put(ball,white,foot,ankle-.029,sole-.058,.109,.099,.231)
        put(block,dark,foot,ankle-.07,sole-.058,.101,.025,.209)
      }
      // Arms counter-swing. A nearby volunteer raises one hand in greeting.
      if(run)base.copy(upper)
      if(a.wrists){
        // Work in the leaning torso frame so the sleeve, elbow and wrist stay joined.
        grip.copy(a.wrists[s<0?0:1]).applyMatrix4(inverse.copy(base).invert())
        start.set(s*.187+sway,hip+.4,0)
        end.subVectors(grip,start)
        const length=end.length()
        end.normalize()
        // Keep the elbow behind a lowering wrist instead of folding it
        // forward as the free hand sweeps past the hip.
        if(a.move?.dunk)armBend.set(.56*s,-.36,1)
        else armBend.set(.38*s,-1,.18)
        armBend.addScaledVector(end,-armBend.dot(end)).normalize()
        joint.lerpVectors(start,grip,.48).addScaledVector(armBend,Math.sqrt(Math.max(.0025,.29**2-length**2/4)))
        put(ball,face,joint.x,joint.y,joint.z,.097,.097,.097)
        line(face,joint.x,joint.y,joint.z,grip.x,grip.y,grip.z,.092)
        if(a.move)put(ball,face,grip.x,grip.y,grip.z,.101,.122,.125)
        joint.x-=sway;joint.y-=hip
        limb.sleeve(start.set(s*.187,.4,0),joint)
        if(s<0)watch(joint,end.set(grip.x-sway,grip.y-hip,grip.z))
        continue
      }
      const wave=guide&&s===1?1-T.MathUtils.smoothstep(distance,2.5,5):0
      const sweep=step?idle*.015*sin(time+style)+step.sweep:stationary?.015*sin(time+style):.137*s*cos(phase)
      const elbowX=s*(.249+wave*.187)+sway,elbowY=hip+.153+wave*.121+run*.048
      const elbowZ=sweep+.031+run*.045
      const angle=wave*(2.65+.245*sin(time*5))
      const handX=elbowX+s*(.02+.251*sin(angle))
      const handY=elbowY-.251*cos(angle)+abs(sweep)*.48+run*(.128-.54*sweep)
      const handZ=elbowZ+sweep*(1-run*.69)-.108-.103*run
      if(limb){
        limb.sleeve(start.set(s*.187,.4,0),joint.set(elbowX-sway,elbowY-hip,elbowZ))
        if(s<0)watch(joint,end.set(handX-sway,handY-hip,handZ))
      }else{
        put(ball,top,s*.177+sway,hip+.4,0,.141,.144,.158)
        line(top,s*.177+sway,hip+.41,0,elbowX,elbowY,elbowZ,.136)
      }
      put(ball,face,elbowX,elbowY,elbowZ,.092,.092,.092)
      line(face,elbowX,elbowY,elbowZ,handX,handY,handZ,.09)
      put(ball,face,handX,handY,handZ,.081,.114,.073)
    }
  }
  function begin(){
    if(uniform)uniform.visible=false
    for(const mesh of buffers)mesh.count=0
  }
  function finish(){
    for(const mesh of buffers){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
        attr.clearUpdateRanges();attr.addUpdateRange(0,attr.itemSize*mesh.count);attr.needsUpdate=true
      }
    }
  }
  return {draw,begin,finish}
}

// Only the player geometry and gait are shared. Campus-specific crowds,
// footpaths and conversations stay with the scene that owns those routes.
export function buildStudentAvatar(group,surface,clock=()=>performance.now()/1000){
  const playerGroup=new T.Group()
  playerGroup.name='玩家'
  group.add(playerGroup)
  const avatarBatch=students(playerGroup,'玩家',surface)
  const actor={x:0,z:0,y:0,yaw:0,scale:.97,style:0,stationary:true,along:0,distance:0,player:true}
  const gait=playerGait()
  let avatarShown=false
  return function avatar(p,visible,dt=1/60,wrists,move){
    if(!visible){
      if(avatarShown){
        gait.reset()
        avatarBatch.begin();avatarBatch.finish();avatarShown=false
      }
      return false
    }
    const wasMoving=actor.gait?.weight
    actor.gait=gait.sample(p,move?.dt??dt)
    actor.x=p.x;actor.z=p.z;actor.y=p.ground??0;actor.yaw=wrists?p.yaw:actor.gait.heading
    actor.wrists=wrists;actor.move=move
    actor.stationary=!actor.gait.weight
    avatarBatch.begin();avatarBatch.draw(actor,clock(),p);avatarBatch.finish()
    avatarShown=true
    return !!(wasMoving||actor.gait.weight)
  }
}

export function buildCampusLife(group,surface=(x,z,ground)=>ground){
  const crowd=new T.Group()
  crowd.name='校园 · 同学'
  group.add(crowd)
  const batch=students(crowd,'同学',surface)
  const avatar=buildStudentAvatar(group,surface,()=>clock)
  const rnd=randomSource(2206)
  const friends=guides.map(([x,z,yaw,place,text,y],i)=>({
    x,z,yaw,home:yaw,place,text,y,style:[0,9,13,18,21,7,11,15,12,2][i],scale:.958+.096*rnd(),stationary:true
  }))
  const people=walks().map(path=>({
    path,scale:.935+rnd()*.142,style:Math.floor(rnd()*40)
  }))
  const visible=[]
  let clock=0,stamp=-1,prevX=Infinity,prevZ=Infinity
  function update(p,dt=0){
    clock+=Math.max(0,dt)
    if(p.aerial){
      const changed=crowd.visible
      crowd.visible=false
      return changed
    }
    const interval=visible[0]?.distance<18?1/36:1/17
    if(crowd.visible&&clock-stamp<interval&&abs(p.x-prevX)+abs(p.z-prevZ)<.35)return false
    prevX=p.x;prevZ=p.z;stamp=clock
    const wasVisible=crowd.visible
    visible.length=0
    for(const a of friends){
      a.distance=hypot(p.x-a.x,p.z-a.z)
      if(a.distance>range)continue
      if(a.distance<6)a.yaw=Math.atan2(a.x-p.x,a.z-p.z)
      else a.yaw=a.home
      visible.push(a)
    }
    for(const a of people){
      const {x,z,dx,dz,length,from,phase,speed,side,yaw}=a.path
      if(abs(x+dx*(from+length*.5)-p.x)>range+length*.5||
        abs(z+dz*(from+length*.5)-p.z)>range+length*.5)continue
      const along=clock*speed+phase,t=along%(2*length)
      const d=from+(t>length?2*length-t:t)
      const offset=lampOffset(d,side)
      a.x=x+dx*d+dz*offset;a.z=z+dz*d-dx*offset
      a.distance=hypot(a.x-p.x,a.z-p.z)
      if(a.distance>range)continue
      const turn=(q)=>T.MathUtils.smoothstep(q,-.32,.32)
      a.yaw=yaw+PI*(turn(t-length)+turn(t-2*length)+turn(t)-1)
      a.along=along/a.scale
      visible.push(a)
    }
    visible.sort((a,b)=>a.distance-b.distance)
    crowd.visible=visible.length!==0
    if(!crowd.visible)return wasVisible
    batch.begin()
    for(let i=0;i<Math.min(visible.length,capacity);i++)batch.draw(visible[i],clock,p)
    batch.finish()
    return true
  }
  function action(p,showAct,message){
    if(p.aerial)return false
    for(const friend of friends){
      if(hypot(friend.x-p.x,friend.z-p.z)>2.85)continue
      if(Math.abs(groundOf(friend)-(p.ground??0))>1.45)continue
      showAct('和同学聊聊',()=>message(friend.text))
      return true
    }
    return false
  }
  return {update,action,avatar}
}
