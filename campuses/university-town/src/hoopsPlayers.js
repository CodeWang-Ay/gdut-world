import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'
import {SURFACE} from './hoopsCourt.js'

const {sin,cos,PI}=Math
const white=0xfffbeb,ink=0x25232a,hair=0x201f22
const skin=[0xd28c5e,0xe1a477,0xb97955,0xd99369]
const kits=[[0xf6ebd8,0x214990],[0x14598a,0xffc041],[0x98383b,0xf8e7cf],[0x293845,0x9fdad0]]
export const radius=.119

export function basketballMesh(){
  const map=paint(1024,512,(c,w,h)=>{
    c.fillStyle='#ce5b21';c.fillRect(0,0,w,h)
    c.fillStyle='#68221345'
    for(let y=0;y<h;y+=5)for(let x=0;x<w;x+=6){
      c.beginPath();c.arc(x+y%2*3,y,1.56,0,2*PI);c.fill()
    }
    // Evaluate seams on the unit sphere so the leather panels don't
    // pinch or flare when the ball turns pole-first toward the camera.
    const img=c.getImageData(0,0,w,h)
    for(let y=0;y<h;y++){
      const sy=cos(y*PI/h),r=sin(y*PI/h)
      for(let x=0;x<w;x++){
        const sx=r*cos(x*PI*2/w),sz=r*sin(x*PI*2/w)
        const edge=Math.min(Math.abs(sy),Math.abs(sx),Math.abs(Math.abs(sz)-.34-.44*sy*sy))
        const i=(y*w+x)*4
        if(edge<.02){img.data[i]=39;img.data[i+1]=25;img.data[i+2]=20}
      }
    }
    c.putImageData(img,0,0)
    c.fillStyle='#3a1812';c.textAlign='center'
    c.font='bold italic 36px sans-serif'
    for(const x of [138,650])c.fillText('GDUT',x,202)
    grain(c,w,h,randomSource(87),14)
  })
  const ball=new T.Mesh(new T.SphereGeometry(radius,32,22),new T.MeshStandardMaterial({map,roughness:.72}))
  ball.name='篮球';return ball
}

function numberPlate(number,light){
  const map=paint(384,384,(c,w,h)=>{
    c.fillStyle=light?'#ffdb8c':'#1a477f'
    c.textAlign='center';c.font='bold 89px sans-serif';c.fillText('GDUT',w/2,88)
    c.font='bold 271px sans-serif';c.fillText(String(number),w/2,h-40)
  })
  return new T.Mesh(new T.PlaneGeometry(.222,.225),new T.MeshLambertMaterial({map,alphaTest:.3}))
}

// All moving joints across both venues use the same set of instance buffers.
export function createTeam(group,count){
  const batches=[]
  function batch(geo,max,mat=new T.MeshLambertMaterial()){
    const mesh=new T.InstancedMesh(geo,mat,max*count)
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.name='球友 · 运动姿态'
    group.add(mesh)
    const bin={mesh,index:0}
    batches.push(bin)
    return bin
  }
  const spheres=batch(new T.SphereGeometry(1,12,9),54)
  const tubes=batch(new T.CylinderGeometry(1,1,1,10),42)
  const taper=batch(new T.CylinderGeometry(.71,1,1,12),14)
  const forearms=batch(taper.mesh.geometry,1)
  forearms.mesh.name='篮球 · 第一人称前臂'
  const wrists=[new T.Vector3(),new T.Vector3()]
  const body=batch(new T.LatheGeometry([[.17,.849],[.186,.885],[.168,1.07],[.187,1.224],
    [.217,1.365],[.198,1.438],[.116,1.498],[.062,1.5]].map(([x,y])=>new T.Vector2(x,y)),24),1)
  const shadeMap=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#080a11a6');g.addColorStop(.64,'#080a114b');g.addColorStop(1,'#080a1100')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const shades=batch(new T.PlaneGeometry().rotateX(-PI/2),3,
    new T.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false}))
  const axis=new T.Vector3(0,1,0),quat=new T.Quaternion(),tone=new T.Color()
  const base=new T.Matrix4(),matrix=new T.Matrix4(),obj=new T.Object3D()
  const a=new T.Vector3(),b=new T.Vector3()
  function put(bin,color,x,y,z,w,h,d,q){
    obj.position.set(x,y,z);obj.scale.set(w,h,d)
    if(q)obj.quaternion.copy(q)
    else obj.quaternion.identity()
    obj.updateMatrix()
    bin.mesh.setMatrixAt(bin.index,matrix.multiplyMatrices(base,obj.matrix))
    bin.mesh.setColorAt(bin.index++,tone.setHex(color))
  }
  const oval=(...args)=>put(spheres,...args)
  function link(color,from,to,r,bin=tubes,depth=1){
    a.set(...from);b.set(...to).sub(a)
    const len=b.length()
    if(len<.0001)return
    a.addScaledVector(b,.5)
    quat.setFromUnitVectors(axis,b.normalize())
    put(bin,color,a.x,a.y,a.z,r,len,r*depth,quat)
  }
  function begin(){for(const bin of batches)bin.index=0}
  function end(){
    for(const {mesh,index} of batches){
      mesh.count=index
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
    }
  }
  const standing=new T.Matrix4(),leaning=new T.Matrix4(),tilt=new T.Matrix4()
  function pose(actor,t){
    const {x,z,yaw,kit,lead}=actor
    const [jersey,accent]=kits[kit],tan=skin[actor.id%4]
    const run=actor.speed||0,reach=actor.reach||0,fall=actor.fall||0
    const wave=t*(run?10:2.71)+actor.id*1.61
    const stride=sin(wave)*run,dy=.017*sin(wave*.84)+.057*run*Math.abs(cos(wave))-.057*reach-.71*fall
    const scale=actor.scale||1
    base.makeRotationY(yaw).scale(a.setScalar(scale)).setPosition(x,SURFACE,z)
    put(shades,0xffffff,0,.012,0,1.04,1,.637)
    if(fall){
      // Rotate the upper body about the seated hips, leaving both feet on court.
      const angle=-.52*fall,hip=.93+dy
      standing.copy(base)
      base.multiply(tilt.makeRotationX(angle).setPosition(0,hip*(1-cos(angle)),-hip*sin(angle)))
      leaning.copy(base)
    }
    put(body,jersey,0,dy,0,1,1,.646)
    link(accent,[0,.89+dy,0],[0,.915+dy,0],.19,tubes,.66)
    link(tan,[0,1.456+dy,0],[0,1.605+dy,.02],.078)
    oval(accent,0,1.49+dy,0,.115,.018,.098)
    for(const s of [-1,1]){
      if(fall)base.copy(standing)
      const forward=s*stride*.279+s*.098+.8*fall
      const lift=Math.max(0,-s*cos(wave))*run*.187
      const hip=[s*.092,.93+dy,0],knee=[s*(.152+.07*fall),.516+lift*.45-.225*fall,.121+forward*.48-.095*fall]
      const ankle=[s*.195,.119+lift,forward-.04]
      link(tan,hip,knee,.109,taper);oval(tan,...knee,.078,.083,.079)
      link(tan,knee,ankle,.078,taper)
      const cuff=[s*(.139+.05*fall),.595+dy*.29+lift*.42-.119*fall,.1+forward*.4-.083*fall]
      link(kit===0?accent:jersey,hip,cuff,.127,tubes,.974)
      link(kit===0?jersey:accent,cuff,[cuff[0],cuff[1]+.025,cuff[2]],.129)
      link(white,ankle,[s*.177,.302+lift*.73-.115*fall,forward*.76],.059)
      link(accent,[s*.178,.259+lift*.74-.088*fall,forward*.82],[s*.177,.277+lift*.74-.10*fall,forward*.81],.061)
      oval(white,s*.202,.054+lift,forward+.027,.078,.046,.156)
      oval(kit===0?0x164578:accent,s*.202,.098+lift,forward+.013,.075,.057,.143)
      oval(white,s*.201,.123+lift,forward+.045,.048,.036,.061)
      oval(white,s*.263,.091+lift,forward+.065,.022,.014,.06)
      if(fall)base.copy(leaning)
      const shoulder=[s*.205,1.384+dy,0]
      oval(tan,...shoulder,.075,.081,.084)
      link(accent,[s*.173,.955+dy,.03],[s*.199,1.326+dy,.047],.013)
      const active=s<0||reach>.005
      const normalHeight=active?1.035+.165*actor.dribble*(1-reach)+.25*reach+dy:.889+dy
      const height=T.MathUtils.lerp(normalHeight,.151,fall)
      const hand=[s*T.MathUtils.lerp(active?.389-.253*reach:.311,.365,fall),height,
        T.MathUtils.lerp((active?.291+.249*reach:.104)+s*stride*.17,-.18,fall)]
      const elbow=[s*(.313-.067*reach),1.109+dy+.105*reach,.035+.212*reach+s*stride*.09-.21*fall]
      link(tan,shoulder,elbow,.074,taper)
      oval(tan,...elbow,.058,.058,.061)
      link(tan,elbow,hand,.061,taper)
      oval(tan,...hand,.048,.053,.07)
      if(lead){
        for(let j=0;j<4;j++)link(tan,[hand[0]+.017*(j-1.5),height,hand[2]+.04],
          [hand[0]+.023*(j-1.5),height-.035,hand[2]+.103-.004*Math.abs(j-1)],.011)
        oval(tan,hand[0]-.041*s,height-.017,hand[2]+.012,.02,.026,.045)
      }
    }
    const head=1.658+dy
    oval(tan,0,head,.035,.124,.153,.128)
    oval(tan,0,head-.055,.062,.101,.103,.105)
    oval(hair,0,head+.078,.014,.134,.115,.137)
    for(const s of [-1,1]){
      oval(tan,.122*s,head-.017,.033,.022,.037,.024)
      oval(hair,.101*s,head+.048,.062,.029,.074,.056)
      if(lead){
        oval(white,s*.049,head+.002,.153,.025,.011,.007)
        oval(ink,s*.049,head+.002,.159,.009,.011,.005)
        oval(white,s*.052,head+.007,.163,.003,.003,.002)
        link(ink,[s*.025,head+.033,.161],[s*.075,head+.039,.138],.007)
        link(0x7b4433,[0,head-.077,.167],[s*.031,head-.071,.158],.004)
      }
    }
    if(lead){
      oval(tan,0,head-.028,.167,.017,.023,.015)
      for(let k=-2;k<=2;k++)oval(hair,.04*k,head+.101+.011*cos(k),.119,.042,.051,.037)
      if(!actor.label){
        actor.label=numberPlate(actor.number,kit!==0)
        group.add(actor.label)
      }
      actor.label.position.set(0,1.268+dy,.141).applyMatrix4(base)
      actor.label.rotation.set(.126-.52*fall,yaw,0,'YXZ')
      actor.label.visible=true
    }
    if(actor.ball){
      actor.ball.position.set(-.389*(1-reach),actor.dribble*(.938-.07*reach)+radius+.032,
        .321+.223*reach).applyMatrix4(base)
      actor.ball.rotation.set(t*1.37,.706,t*.6)
      if(actor.ball.visible)shadow(actor.ball.position)
    }
  }
  function shadow(pos){
    const extent=.29+Math.max(0,pos.y-SURFACE-radius)*.068
    base.identity()
    put(shades,0xffffff,pos.x,SURFACE+.009,pos.z,extent,1,extent)
  }
  function hands(p,at,follow,ground){
    const tone=0xd09570
    base.makeRotationFromEuler(new T.Euler(p.pitch||0,p.yaw||0,0,'YXZ')).setPosition(at)
    for(const s of [-1,1]){
      const x=s*(.093+follow*.077),y=(s>0?-.069:-.038)+follow*.13
      const wrist=[x*1.28,y-.052,.061]
      // Both views share the grip. Only the first-person view needs extra arms.
      const target=wrists[s<0?0:1].set(...wrist).applyMatrix4(base)
      target.y+=ground
      link(tone,[s*.266,-.37,.285],wrist,.053,forearms)
      if(s>0)link(0x234579,[x*1.28+.019,y-.081,.087],wrist,.045,forearms)
      oval(tone,...wrist,.042,.042,.042)
      link(tone,wrist,[x,y,.044],.041)
      oval(tone,x,y,.044,.045,.054,.06)
      for(let j=0;j<4;j++){
        const u=x+s*(j*.009+.004),v=y-.014*j+.041
        link(tone,[x,v,.051],[u,v+.035,-.012],.012)
        link(tone,[u,v+.035,-.012],[u-s*.014,v+.051,-.038],.011,taper)
      }
      link(tone,[x,y-.018,.063],[x-s*.033,y+.012,.102],.019)
      oval(tone,x-s*.033,y+.012,.102,.017,.019,.018)
    }
    return wrists
  }
  function showAvatar(visible){forearms.mesh.visible=!visible}
  return {begin,pose,hands,shadow,end,showAvatar}
}
