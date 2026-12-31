import * as T from 'three'

// Both gate sites use the same right-hand traffic convention in local coordinates.
// Each detector holds only its own arm open until the rear of the vehicle clears.
export function gateArm(k,s,{name,hinge,z,reach,height,inner,outer}){
  const x=s*hinge
  const arm=new T.Group()
  arm.name=name
  arm.position.set(x,height,z+s*.29)
  k.group.add(arm)
  const segments=15
  const bar=new T.InstancedMesh(new T.BoxGeometry(reach/segments+.001,.145,.092),
    new T.MeshLambertMaterial(),segments)
  const placement=new T.Matrix4(),color=new T.Color()
  for(let i=0;i<segments;i++){
    bar.setMatrixAt(i,placement.makeTranslation(s*(i+.5)*reach/segments,0,0))
    bar.setColorAt(i,color.setHex(i%2?0xd42e25:0xf5f4ec))
  }
  arm.add(bar)
  const lamp=new T.Mesh(new T.BoxGeometry(.28,.14,.31),new T.MeshBasicMaterial())
  lamp.position.set(x,height+.25,z)
  k.group.add(lamp)
  let t=0,hold=0
  function pose(){
    arm.rotation.z=s*1.53*t*t*(3-2*t)
    lamp.material.color.set(t>=.94?0x21fc82:0xff3728)
  }
  pose()
  return {
    reset(){hold=t=0;pose()},
    update(dx,dz,speed,dt){
      const lateral=s*dx,along=s*(dz-arm.position.z)
      const present=lateral>inner&&lateral<outer&&along<Math.max(9,speed*1.05+4)&&along> -5.5
      hold=present ? .85:Math.max(0,hold-dt)
      const before=t
      t=T.MathUtils.clamp(t+dt*(hold>0?1.28:-.88),0,1)
      if(t===before)return false
      pose()
      return true
    },
    blocked(dx,dz,r){
      if(t>=.94||Math.abs(dz-arm.position.z)>r+.07)return false
      const end=hinge+reach*Math.cos(arm.rotation.z)
      return s*dx>=hinge-r&&s*dx<=end+r
    }
  }
}
