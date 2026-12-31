import * as T from 'three'
import {parts,patch,ribbon,series} from './vehicleParts.js'

// Local coordinates match loft() in room532. The headboard is at -Z.
const mattress=2.02
const skin=0xd99769,hair=0x492f2b,shirt=0xf7f0da
const sides=[-1,1],{sin,cos,PI,exp}=Math
const bell=x=>exp(-x*x)

// Use baked shading like the room's other surfaces. Only the chest and
// the part of the blanket over it move, with the hems fixed to the bed.
function finish(batch){
  const mesh=batch.finish(),g=mesh.geometry
  mesh.material.dispose()
  mesh.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  const {position:p,normal:n,color:c}=g.attributes
  const rise=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const shade=(.78+.22*n.getY(i)-.08*n.getZ(i))*(.73+.27*T.MathUtils.smoothstep(y,mattress,2.12))
    c.setXYZ(i,c.getX(i)*shade,c.getY(i)*shade,c.getZ(i)*shade)
    rise[3*i+1]=.006*bell(x/.215)*bell((z+.325)/.225)*T.MathUtils.smoothstep(y,2.085,2.21)
  }
  g.morphTargetsRelative=true
  g.morphAttributes.position=[new T.BufferAttribute(rise,3)]
  mesh.updateMorphTargets()
  return mesh
}

function resting(batch){
  const {oval,line,box}=batch
  // The head presses into a soft bolster, with an exposed piped seam.
  box(0xfffced,0,2.089,-.758,.737,.14,.407,.068)
  for(const s of sides){
    line(0xc5dcd9,[s*.363,2.09,-.896],[s*.363,2.09,-.62],.006)
    oval(0xe6e8d9,s*.134,2.15,-.754,.14,.03,.211)
  }
  oval(shirt,0,2.142,-.33,.407,.236,.504)
  oval(0x398881,0,2.19,-.531,.191,.114,.115)
  oval(skin,0,2.19,-.584,.134,.122,.207)
  for(const s of sides){
    const shoulder=[s*.174,2.15,-.495],elbow=[s*.306,2.101,-.324]
    oval(shirt,...shoulder,.148,.163,.152)
    line(shirt,shoulder,elbow,.078,.062)
    line(0x398881,[s*.29,2.107,-.345],elbow,.067,.065)
    oval(skin,...elbow,.107,.104,.095)
    if(s<0){
      line(skin,elbow,[-.246,2.09,-.104],.047,.038)
    }else{
      // One hand rests next to the pillow, fingers gently curled.
      line(skin,elbow,[.263,2.163,-.564],.047,.034)
      oval(skin,.24,2.173,-.595,.097,.063,.117,[0,.56,0])
      oval(skin,.207,2.184,-.583,.049,.041,.083,[0,.85,0])
    }
  }
  const y=2.239,z=-.714
  oval(hair,0,y-.037,z-.038,.243,.207,.258)
  oval(skin,0,y,z,.218,.213,.271)
  oval(hair,0,y+.021,z-.099,.233,.195,.134)
  oval(hair,-.023,y+.065,z-.097,.211,.128,.109,[0,-.2,.12])
  for(const s of sides){
    oval(hair,s*.098,y+.004,z-.043,.039,.1,.105)
    oval(skin,s*.107,y-.001,z+.015,.038,.047,.066)
    // Follow the curvature of the cheeks so the eyelids read from both sides.
    for(const brow of [false,true]){
      const points=series(6,u=>{
        const x=.023+.045*u,dz=brow?-.036-.006*sin(PI*u):.003+.007*sin(PI*u)
        return [s*x,y+.1065*Math.sqrt(1-(x/.109)**2-(dz/.1355)**2)+.001,z+dz]
      })
      ribbon(batch,brow?hair:0x361f1c,points,brow?.004:.0034)
    }
  }
  oval(skin,0,y+.103,z+.025,.031,.033,.043)
  ribbon(batch,0x914e41,series(7,u=>[(u-.5)*.046,y+.094,z+.063+.004*sin(PI*u)]),.0028)
}

function quilt(batch,cloth,trim){
  // Shape the duvet over shoulders, knees and feet. The turn-down at the
  // chest follows the same curved edge as the blanket and its stitched trim.
  function at(u,v){
    const a=1-2*u,x=a*.464
    const z=-.397+1.354*v+(.045*cos(7*x)+.025*sin(10*x))*(1-v)
    const legs=bell((x-.109)/.12)+bell((x+.109)/.12)
    const body=.217*bell(x/.239)*bell((z+.337)/.48)
    const knees=legs*(.088*bell((z-.339)/.36)+.106*bell((z-.796)/.137))
    const arms=.095*bell((Math.abs(x)-.29)/.1)*bell((z+.286)/.205)
    const folds=.009*sin(34*x+5*z)+.008*cos(45*x-11*z)+.004*sin(21*z+8*x)
    const edge=(1-a**8)*(1-v**13)
    return [x,mattress+.061+edge*(body+knees+arms+folds+.021*bell((v-.066)/.064)),z]
  }
  for(const [start,end,color,steps] of [[0,.083,trim,6],[.083,1,cloth,47]]){
    patch(batch,color,42,steps,(u,v)=>at(u,start+v*(end-start)))
  }
  for(const v of [0,1]){
    patch(batch,v?cloth:trim,42,5,(u,t)=>{
      const [x,y,z]=at(v?1-u:u,v)
      return [x,T.MathUtils.lerp(mattress,y,t),z+(v?1:-1)*.013*sin(PI*t)]
    })
  }
  for(const s of sides){
    patch(batch,cloth,5,34,(t,v)=>{
      const [x,y,z]=at(s>0?0:1,v)
      return [x+s*.014*sin(PI*t),T.MathUtils.lerp(mattress,y,s>0?t:1-t),z]
    })
  }
  for(const v of [.066,.082,.91,.925]){
    ribbon(batch,v<.08?cloth:0xe2eee0,series(42,u=>at(u,v)),.003)
  }
}

export function buildDormSleeper(){
  const group=new T.Group()
  group.name='上铺 · 安睡'
  group.userData.skipFlightCollision=true
  const batch=parts(group,'枕头与睡衣')
  resting(batch)
  const mesh=finish(batch)
  // Reuse the four fabric patterns. Each room also tints its folded bedding.
  const blankets=[],tint=new T.Color()
  let blanket
  function makeBed(bed,color){
    blanket?.removeFromParent()
    blanket=blankets[bed.id]
    if(!blanket){
      const fabric=parts(group,'薄被 · '+bed.number)
      quilt(fabric,bed.quilt,bed.sheet)
      blanket=blankets[bed.id]=finish(fabric)
    }else group.add(blanket)
    tint.copy(color)
  }
  function update(timeSeconds,lightOn=true,night=false){
    blanket.morphTargetInfluences[0]=mesh.morphTargetInfluences[0]=.5+.5*sin(timeSeconds*1.47)
    const windowBed=group.position.z<4.5
    const ambient=night?(windowBed?0x465774:0x2e3a52):(windowBed?0xabbfd2:0x718298)
    mesh.material.color.setHex(lightOn?0xffffff:ambient)
    blanket.material.color.copy(mesh.material.color).multiply(tint)
  }
  return {group,makeBed,update}
}
