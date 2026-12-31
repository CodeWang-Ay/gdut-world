import * as T from 'three'
import {node,parts,badge,patch,finish,clearCoat} from './vehicleParts.js'
import {cameraMount} from './droneCamera.js'

const {PI,sin,cos}=Math
const pearl=0xf3f3ea,keel=0x102733,carbon=0x162028,teal=0x087978,amber=0xffa52c,alloy=0x899ca4
const signs=[-1,1],radius=.111

// An open three-blade rotor, integrated over part of a turn. A feathered
// trailing edge avoids hard flashes as the blades pass under the camera.
function rotorMaterial(){
  const n=256,data=new Uint8Array(n*n*4)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(2*i+1)/n-1,y=(2*j+1)/n-1,r=Math.hypot(x,y)
    if(r>1||r<.09)continue
    const angle=3*(Math.atan2(y,x)+.34*r*r)
    const a=Math.atan2(sin(angle),cos(angle))
    const blade=Math.exp(-Math.pow(a/(.13+.115/r),2))
    const wake=Math.exp(-Math.pow((a-.43)/.84,2))
    const tip=r>.865,rim=r>.978||Math.abs(r-.865)<.009
    const alpha=Math.min(1,.13+.53*blade+.17*wake+(rim?.21:0))
    const color=tip?[255,177,44]:r>.82||rim?[243,250,252]:[18,38,51]
    data.set([...color,255*alpha],(j*n+i)*4)
  }
  const map=new T.DataTexture(data,n,n)
  map.colorSpace=T.SRGBColorSpace
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.anisotropy=4
  map.needsUpdate=true
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
}

// Sections run nose to tail in local +Z. Use separate upper and lower
// mouldings so the waist seam follows the taper, including the rear vents.
function cowling(body,color,upper){
  const sections=[
    [-.132,.025,.012,.019],[-.12,.052,.028,.03],[-.085,.066,.047,.041],
    [-.024,.064,.054,.044],[.048,.06,.051,.039],[.1,.055,.039,.031],
    [.119,.046,.025,.024],[.124,.038,.018,.017]
  ]
  const rounded=x=>Math.sign(x)*Math.pow(Math.abs(x),.61)
  patch(body,color,20,sections.length-1,(u,v)=>{
    const [z,w,h,d]=sections[Math.round(v*(sections.length-1))]
    const a=(upper?u:1+u)*PI
    return [w*rounded(cos(a)),.004+(upper?h:d)*rounded(sin(a)),z]
  })
}
export function buildDrone(scene){
  const root=node(scene,'广工 · 四旋翼')
  root.userData.skipFlightCollision=true
  root.visible=false
  const body=node(root,'姿态'),frame=parts(body,'机身与机臂',.18)
  const lamps=parts(body,'航行灯'),rotors=[]
  cowling(frame,pearl,true)
  cowling(frame,keel,false)
  frame.box(carbon,0,.004,-.129,.06,.034,.013,.006)
  frame.box(keel,0,.006,.12,.085,.039,.014,.006)
  frame.box(teal,0,.049,.001,.078,.024,.137,.011)
  frame.box(keel,0,.059,.004,.063,.007,.115,.003)
  badge(body,'GDUT','#f3faef','#00000000',0,.063,.009,.056,.017,[-PI/2,0,0])
  for(const s of signs){
    frame.line(amber,[s*.005,.063,-.041],[s*.022,.063,-.024],.0026)
    frame.box(amber,s*.034,.059,-.003,.003,.002,.076,.001)
    frame.box(teal,s*.046,.034,.083,.009,.009,.046,.003,[.21,0,0])
    frame.line(alloy,[s*.057,.005,-.106],[s*.051,.005,.094],.0024)
    for(let j=0;j<4;j++)frame.box(carbon,s*.021,.041-j*.0021,.084+j*.006,.021,.003,.003,.001)
    // Rearward proximity sensors and continuous tail signature.
    frame.line(alloy,[s*.03,.01,.124],[s*.03,.01,.129],.009,.009,16)
    frame.line(0x071620,[s*.03,.01,.129],[s*.03,.01,.13],.006)
    lamps.box(0x5effdc,s*.021,-.004,.128,.035,.004,.003,.001)
  }
  frame.box(carbon,0,-.029,.017,.072,.032,.114,.01)
  for(let j=-2;j<=2;j++)frame.box(0x354953,j*.012,-.045,.03,.006,.003,.061,.001)

  const disc=new T.PlaneGeometry(radius*2,radius*2).rotateX(-PI/2)
  const material=rotorMaterial()
  for(const side of signs)for(const end of signs){
    const x=side*(end<0?.181:.161),z=end*.145
    const tx=side*.046,tz=end*.062
    const at=t=>[tx+(x-tx)*t,-.006+t*.006,tz+(z-tz)*t]
    frame.line(carbon,at(0),at(1),.021,.012,8)
    frame.line(teal,at(.15),at(.79),.021,.016,8)
    frame.line(pearl,at(.31),at(.67),.02,.0178,8)
    frame.line(amber,at(.68),at(.74),.018,.017,8)
    frame.line(keel,[tx,-.021,tz],[tx,.02,tz],.022,.02,16)
    frame.line(alloy,[tx,.02,tz],[tx,.022,tz],.013)
    // Short sprung feet sit under the motors, clear of the optical pod.
    frame.line(carbon,[x,-.009,z],[x-side*.013,-.075,z-end*.009],.01,.005)
    frame.box(keel,x-side*.013,-.075,z-end*.009,.014,.012,.031,.005)
    frame.line(keel,[x,-.026,z],[x,.017,z],.017,.024,20)
    lamps.line(end<0?0xff6442:0x30fbd6,[x,-.016,z],[x,-.009,z],.02,.021,20)
    frame.line(alloy,[x,.017,z],[x,.034,z],.022,.019,20)
    frame.line(teal,[x,.019,z],[x,.029,z],.022,.021,20)
    frame.line(amber,[x,.033,z],[x,.037,z],.019,.018,20)
    frame.line(carbon,[x,.037,z],[x,.049,z],.014,.012,16)
    frame.oval(pearl,x,.048,z,.023,.009,.023)
    const rotor=new T.Mesh(disc,material)
    rotor.position.set(x,.041,z)
    rotor.name='旋翼'
    const direction=side*end
    rotor.scale.x=direction
    body.add(rotor)
    rotors.push({rotor,direction,offset:side*.79+end*.42})
  }
  clearCoat(finish(frame),.68)
  const lights=lamps.finish()
  lights.material.dispose()
  lights.material=new T.MeshBasicMaterial({vertexColors:true})
  // Stabilised camera on a separate pivot. It follows the pilot's aim
  // independently of the airframe's pitch and bank.
  const gimbal=node(root,'云台',0,cameraMount.y,cameraMount.z),pod=parts(gimbal,'镜头',.25)
  pod.box(keel,0,0,0,.061,.054,.049,.015)
  pod.line(alloy,[0,0,-.021],[0,0,-.032],.022,.021,24)
  pod.line(carbon,[0,0,-.032],[0,0,-cameraMount.lens],.018,.016,24)
  pod.oval(0x155576,0,0,-cameraMount.lens,.026,.026,.005)
  pod.oval(0xabedff,.004,.005,-.038,.007,.005,.002)
  clearCoat(pod.finish(),.78)
  function update({pose,bank,tilt,spin,time}){
    root.visible=true
    root.position.set(pose.x,pose.y+sin(time*2.8)*.005,pose.z)
    root.rotation.y=pose.yaw
    body.rotation.set(tilt,0,bank,'ZXY')
    gimbal.rotation.x=T.MathUtils.clamp(pose.pitch,-1.49,.48)
    for(const {rotor,direction,offset} of rotors)rotor.rotation.y=offset+direction*spin
  }
  return {root,update}
}
