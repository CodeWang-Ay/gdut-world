import * as T from 'three'

const {sin,cos,hypot,PI}=Math
const white=0xf4f3e9,signs=[-1,1]

// Start on the west straight and follow two semicircles and their tangents.
function lanePosition(metres,r,straight){
  const half=2*straight+PI*r,t=metres%(2*half),sign=t<half?1:-1
  const u=t%half,angle=Math.max(0,u-2*straight)/r
  return [-sign*r*cos(angle),sign*(Math.min(u,2*straight)-straight+r*sin(angle)),angle+(sign<0?PI:0)]
}

// Short jogging strides with a planted stance foot. Bend a pair of fixed
// length leg bones to meet each ankle, then swing the opposite arm forward.
export function trackRunners(group,{straight,curve,lane,ground=0},team){
  const clothes=new T.MeshLambertMaterial()
  function pool(geo,n){
    const mesh=new T.InstancedMesh(geo,clothes,n*team.length)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.boundingSphere=new T.Sphere(new T.Vector3(),88)
    mesh.name=group.name+' · 跑步的同学';group.add(mesh)
    return mesh
  }
  const ell=pool(new T.SphereGeometry(.5,9,7),26)
  const bone=pool(new T.CylinderGeometry(.425,.5,1,8),22)
  const up=new T.Vector3(0,1,0),v=new T.Vector3(),obj=new T.Object3D()
  const tint=new T.Color(),base=new T.Matrix4(),mat=new T.Matrix4()
  const skin=0xdca379,hair=0x2c2625,shorts=0x213344
  function stamp(mesh,color){
    obj.updateMatrix()
    if(!time)mesh.setColorAt(mesh.count,tint.setHex(color))
    mesh.setMatrixAt(mesh.count++,mat.multiplyMatrices(base,obj.matrix))
  }
  function oval(color,x,y,z,w,h,d,tilt=0){
    obj.position.set(x,y,z);obj.rotation.set(tilt,0,0)
    obj.scale.set(w,h,d);stamp(ell,color)
  }
  function limb(color,x,y,z,u,a,b,width,depth=width){
    v.set(u-x,a-y,b-z)
    obj.scale.set(width,v.length(),depth)
    obj.quaternion.setFromUnitVectors(up,v.normalize())
    obj.position.set((x+u)/2,(y+a)/2,(z+b)/2)
    stamp(bone,color)
  }
  let time=0
  function pose([i,start,speed,shirt,scale]){
    const distance=time*speed,phase=(distance/(2.18*scale)+i*.13)%1
    const [x,z,yaw]=lanePosition(start+distance,curve+(i+.5)*lane,straight)
    base.makeRotationY(yaw).scale(v.setScalar(scale)).setPosition(x,ground,z)
    const hip=.86-.033*cos(4*PI*(phase-.15)),shoulder=hip+.466
    oval(0x53413b,0,.009,0,.57,.014,.33)
    oval(shorts,0,hip,.012,.36,.22,.28)
    limb(shirt,0,shoulder,.105,0,hip+.027,.012,.397,.243)
    oval(shirt,0,shoulder-.022,.096,.436,.209,.258)
    limb(skin,0,shoulder,.1,0,shoulder+.154,.131,.14)
    oval(skin,0,shoulder+.215,.15,.221,.302,.244)
    oval(hair,0,shoulder+.282,.129,.24,.209,.25)
    oval(hair,0,shoulder+.224,.078,.221,.193,.135)
    oval(white,.073,shoulder-.03,.213,.043,.027,.017)
    for(const s of signs){
      oval(hair,s*.044,shoulder+.213,.265,.017,.013,.014)
      const q=(phase+(s>0?.5:0))%1,S=Math.max(0,(q-.3)/.7),R=1-S
      const drop=.095+.04*T.MathUtils.smoothstep(q,.23,.3)*R+.38*sin(PI*S)*(1.15-.68*S)
      const ang=.68*sin(PI*S)
      const f=q<.3?.29-2.18*q:-.364*R**3-2.616*S*R*R+2.394*S*S*R+.29*S**3
      const dy=hip-drop,length=hypot(f,dy),bend=Math.sqrt(Math.max(0,.43**2-.25*length**2))/length
      const kneeZ=f/2+bend*dy,kneeY=hip-dy/2+bend*f
      const leg=s*.093
      limb(skin,leg,hip,0,leg,kneeY,kneeZ,.172)
      limb(shorts,leg,hip+.015,0,leg,hip+.62*(kneeY-hip),.62*kneeZ,.209)
      oval(skin,leg,kneeY,kneeZ,.144,.153,.148)
      limb(skin,leg,kneeY,kneeZ,leg,drop,f,.134)
      limb(white,leg,drop,f,leg,drop+.34*(kneeY-drop),f+.34*(kneeZ-f),.114)
      oval(white,leg,drop-.031,f+.055,.138,.12,.276,ang)
      oval(shirt,leg,drop+.005,f+.046,.133,.096,.244,ang)
      const a=.57*cos(2*PI*(q-.34))-.22
      const e=shoulder-.3*cos(a),b=.105+.3*sin(a)
      const h=e+.264*sin(a),t=b+.264*cos(a)
      limb(skin,s*.199,shoulder,.105,s*.251,e,b,.114)
      limb(shirt,s*.189,shoulder+.018,.1,s*.229,(shoulder+e)*.5,(.105+b)*.5,.154)
      oval(skin,s*.251,e,b,.098,.103,.103)
      limb(skin,s*.251,e,b,s*.174,h,t,.095)
      oval(skin,s*.174,h,t,.104,.122,.128)
    }
  }
  function draw(){
    ell.count=bone.count=0
    team.forEach(pose)
    ell.instanceMatrix.needsUpdate=bone.instanceMatrix.needsUpdate=true
  }
  draw()
  return (p,dt=0)=>{
    if(p.aerial||Math.abs(p.x-group.position.x)>175||Math.abs(p.z-group.position.z)>204)return false
    time+=dt;draw()
    return true
  }
}
