import * as T from 'three'

const up=new T.Vector3(0,1,0)
export function saucer(scene){
  const root=new T.Group(),ship=new T.Group(),rim=new T.Group()
  root.name='图书馆 · 不明飞行物'
  root.userData.skipFlightCollision=true
  scene.add(root);root.add(ship);ship.add(rim)
  const alloy=new T.MeshStandardMaterial({color:0x596f88,roughness:.39,metalness:.5,emissive:0x0e1c32})
  const graphite=new T.MeshStandardMaterial({color:0x182433,roughness:.55,emissive:0x060e19})
  const lit=new T.MeshBasicMaterial({color:0x87faff,fog:false})
  const core=new T.MeshBasicMaterial({color:0xd8ffff,fog:false})
  function mesh(parent,geometry,material,y=0){
    const m=new T.Mesh(geometry,material)
    m.position.y=y;parent.add(m);return m
  }
  function ring(r,y,w,mat){
    const m=mesh(ship,new T.TorusGeometry(r,w,6,96),mat,y)
    m.rotation.x=Math.PI/2
  }
  const shell=new T.LatheGeometry([[0,-3],[4,-3],[8,-2.6],[12,-1.75],[17.5,-.48],
    [17.5,.32],[15,1.24],[8,2.55],[5,2.7],[0,2.7]].map(([r,y])=>new T.Vector2(r,y)),96)
  mesh(ship,shell,alloy)
  mesh(ship,new T.SphereGeometry(1,40,20),new T.MeshPhongMaterial({
    color:0x235171,specular:0xadffff,shininess:65,emissive:0x0a334e}),2.3).scale.set(6,3.6,6)
  for(const [r,y,w,m] of [[6,2.62,.16,lit],[17.48,0,.39,graphite],[17.46,-.44,.09,lit],
    [14,-1.34,.22,graphite],[12,-1.82,.12,lit],[8.3,-2.61,.3,graphite],[6.8,-2.93,.13,lit],
    [4,-3.14,.4,graphite],[3.4,-3.42,.18,lit]])ring(r,y,w,m)
  mesh(ship,new T.SphereGeometry(1,32,16),core,-3).scale.set(3.2,1.1,3.2)
  const temp=new T.Object3D()
  for(const [r,y,w,h,d,n,mat] of [[17.64,0,1.24,.32,.16,48,lit],[10,-2.25,.55,.35,3.42,36,graphite],
    [9,-2.65,.24,.12,1.34,36,lit],[5,-3.05,.75,.38,1.7,24,alloy]]){
    const batch=new T.InstancedMesh(new T.BoxGeometry(w,h,d),mat,n)
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n
      temp.position.set(r*Math.sin(a),y,r*Math.cos(a))
      temp.rotation.y=a;temp.updateMatrix();batch.setMatrixAt(i,temp.matrix)
    }
    rim.add(batch)
  }
  // Additive shells taper toward the emitter. The footprint follows the same
  // world-space centre as the contact test, including during the plaza sweep.
  function glow(opacity){
    return new T.MeshBasicMaterial({color:0x49dfff,transparent:true,opacity,
      blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false})
  }
  const beam=new T.Group(),spot=new T.Group()
  root.add(beam,spot)
  for(let i=1;i<=4;i++){
    const r=i/4
    mesh(beam,new T.CylinderGeometry(2*r,6*r,1,48,1,true),glow(.07))
    mesh(spot,new T.CircleGeometry(7*r,64),glow(.11)).rotation.x=-Math.PI/2
  }
  mesh(spot,new T.RingGeometry(5.52,5.64,80),glow(.72)).rotation.x=-Math.PI/2
  const particles=new T.BufferGeometry(),coords=new Float32Array(180*3)
  const buffer=new T.BufferAttribute(coords,3)
  particles.setAttribute('position',buffer)
  const dust=new T.Points(particles,new T.PointsMaterial({color:0xbcffff,size:.18,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  dust.frustumCulled=false;root.add(dust)
  const glowMap=new Uint8Array(64*64*4)
  for(let i=0;i<4096;i++){
    const r=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32
    glowMap.set([110,227,255,255*Math.max(0,1-r)**2],i*4)
  }
  const map=new T.DataTexture(glowMap,64,64)
  map.magFilter=T.LinearFilter;map.needsUpdate=true
  dust.material.map=map
  dust.material.size=.115
  const flare=new T.Sprite(new T.SpriteMaterial({map,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
  ship.add(flare);flare.position.y=-3.9
  const tail=mesh(root,new T.CylinderGeometry(.7,3,1,16),glow(.6))
  const source=new T.Vector3(),target=new T.Vector3(),axis=new T.Vector3()
  function span(item,a,b){
    axis.subVectors(a,b)
    item.position.lerpVectors(a,b,.5)
    item.scale.y=axis.length()
    item.quaternion.setFromUnitVectors(up,axis.normalize())
  }
  function draw(s){
    root.visible=true
    const t=s.age
    ship.position.set(s.x,s.y,s.z)
    ship.rotation.z=.05*Math.sin(t*.72)
    ship.rotation.x=s.droneNear?.2:0
    rim.rotation.y=t*.65+s.lift*1.2
    lit.color.setScalar(s.power).multiplyScalar(.76+.23*Math.sin(t*3))
    lit.color.r*=s.droneNear?1:.22;lit.color.g*=.9
    core.color.setScalar(s.power)
    flare.material.opacity=s.power*.92
    flare.scale.setScalar(t<14?50:t>70?70:23+s.lift*4)
    source.copy(ship.position);source.y-=3.8
    target.fromArray(s.target)
    beam.visible=spot.visible=dust.visible=s.beam>0
    if(beam.visible){
      span(beam,source,target)
      spot.position.copy(target);spot.position.y+=.12
      for(const part of beam.children)part.material.opacity=s.beam*(.058+.01*Math.sin(t*5)+.009*s.lift)
      for(let j=0;j<180;j++){
        const k=(t*.16+j*.618)%1,r=(1-k*.7)*(2+3*Math.sin(j*31)),a=j*2.4+t
        buffer.setXYZ(j,T.MathUtils.lerp(target.x,source.x,k)+Math.sin(a)*r,
          T.MathUtils.lerp(target.y,source.y,k),T.MathUtils.lerp(target.z,source.z,k)+Math.cos(a)*r)
      }
      buffer.needsUpdate=true
    }
    tail.visible=t>72
    if(tail.visible)span(tail,source,s.tail?target.fromArray(s.tail):target.set(1159,62,803))
  }
  return {draw,hide(){root.visible=false}}
}
