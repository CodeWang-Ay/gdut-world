import * as T from 'three'
import {InstanceBatch,sharedPaint} from './materials.js'
import {bankHeight,clearance,grovePath,sidePath,inPinkGrove} from './pinkGrovePlan.js'

// Face the little leaf-shaped plaques towards walkers. The outline and the
// two fasteners are part of one shared cutout, even at the closest bend.
function plaqueMap(){
  return sharedPaint('紫花风铃木 · 树牌',256,256,c=>{
    c.fillStyle='#104736'
    c.strokeStyle='#719278'
    c.lineWidth=3
    c.beginPath()
    c.moveTo(128,244)
    c.bezierCurveTo(111,212,9,196,7,103)
    c.bezierCurveTo(6,37,71,11,125,41)
    c.lineTo(129,11);c.lineTo(140,13);c.lineTo(134,40)
    c.bezierCurveTo(206,11,255,47,248,118)
    c.bezierCurveTo(242,190,150,212,128,244)
    c.fill();c.stroke()
    c.fillStyle='#f9f6d8'
    c.textAlign='center'
    c.font='bold 37px "PingFang SC","Microsoft YaHei",sans-serif'
    c.fillText('紫花风铃木',128,113)
    c.fillRect(78,128,100,2)
    c.font='23px "PingFang SC","Microsoft YaHei",sans-serif'
    c.fillText('紫葳科',128,165)
    for(const y of [59,192]){
      c.beginPath();c.arc(128,y,4,0,2*Math.PI);c.fill()
    }
  })
}

// The bank falls away on both sides. Shorten only the legs that would
// otherwise land on the steps, paving or kerb, and bury the ends in the turf.
function footing(base,direction,reach){
  const foot=new T.Vector3()
  for(;reach>.4;reach-=.08){
    foot.copy(base).addScaledVector(direction,reach)
    const {x,z}=foot
    if(inPinkGrove(x,z+.12)&&clearance(x,z,grovePath)>1.44&&clearance(x,z,sidePath)>1.26)break
  }
  foot.y=bankHeight(foot.x,foot.z)-.03
  return foot
}

export function buildGroveBraces(group,supports){
  if(!supports.length)return []
  const paintedSteel=new T.MeshPhongMaterial({specular:0x39403b,shininess:36})
  const tubes=new InstanceBatch(new T.CylinderGeometry(1,1,1,10),paintedSteel)
  const pose=new T.Object3D(),up=new T.Vector3(0,1,0),axis=new T.Vector3()
  const poles=[],labels=[]
  function tube(from,to,r,color){
    axis.subVectors(to,from)
    pose.position.copy(from).lerp(to,.5)
    pose.scale.set(r,axis.length(),r)
    pose.quaternion.setFromUnitVectors(up,axis.normalize())
    pose.updateMatrix()
    tubes.add(pose.matrix,color)
  }
  for(const {base,anchor,wash=base,angle,radius} of supports){
    const {x,z}=base,face=new T.Vector3(),side=new T.Vector3()
    const mainGap=clearance(x,z,grovePath,face),sideGap=clearance(x,z,sidePath,side)
    if(sideGap<mainGap)face.copy(side)
    face.sub(base).setY(0).normalize()
    const gap=Math.min(mainGap,sideGap)
    // Present a pair of legs on either side of the trunk from the path.
    const start=Math.PI/4+(gap<3.6?Math.atan2(face.z,face.x)+.14*Math.sin(angle):angle)
    const height=anchor.y-base.y
    const band=radius+.021
    const trunk=anchor.clone().sub(wash).normalize()
    tube(anchor.clone().addScaledVector(trunk,-.058),anchor.clone().addScaledVector(trunk,.058),band,0x187160)
    for(let i=0;i<4;i++){
      const a=start+i*Math.PI/2
      const direction=new T.Vector3(Math.cos(a),0,Math.sin(a))
      const foot=footing(base,direction,Math.min(1.68,height*(.76+.055*Math.cos(a+angle))))
      const top=anchor.clone().addScaledVector(direction,band+.035)
      const down=foot.clone().sub(top).normalize()
      const pin=new T.Vector3(-direction.z,0,direction.x)
      tube(foot,top,.035,i%2?0x165f50:0x1a6856)
      // Gold sockets pivot around a horizontal pin on the green band.
      tube(top.clone().addScaledVector(direction,-.065),top,.051,0xe4a24b)
      tube(top.clone().addScaledVector(down,-.036),top.clone().addScaledVector(down,.105),.051,0xffb647)
      tube(top.clone().addScaledVector(pin,-.057),top.clone().addScaledVector(pin,.057),.013,0x675443)
      poles.push({foot,top})
    }
    if(gap<3.2&&!labels.some(label=>label.base.distanceTo(base)<7)){
      const center=wash.clone().lerp(anchor,T.MathUtils.clamp((base.y+1.43-wash.y)/(anchor.y-wash.y),.15,.62))
      tube(center,center.clone().addScaledVector(face,radius+.024),.032,0x233d33)
      center.addScaledVector(face,radius+.027)
      labels.push({base,center,face})
    }
  }

  const steel=tubes.mesh()
  steel.name='教六 · 绿漆斜撑与抱箍'
  steel.castShadow=steel.receiveShadow=true
  group.add(steel)
  if(labels.length){
    const plates=new T.InstancedMesh(new T.PlaneGeometry(.286,.286),
      new T.MeshLambertMaterial({map:plaqueMap(),alphaTest:.45}),labels.length)
    plates.name='教六 · 紫花风铃木树牌'
    plates.receiveShadow=true
    labels.forEach(({center,face},i)=>{
      pose.position.copy(center)
      pose.rotation.set(0,Math.atan2(face.x,face.z),0)
      pose.scale.setScalar(1)
      pose.updateMatrix()
      plates.setMatrixAt(i,pose.matrix)
    })
    group.add(plates)
  }
  return poles
}
