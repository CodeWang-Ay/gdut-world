import * as T from 'three'
import {randomSource} from './materials.js'

const tau=Math.PI*2

// One corolla, with five scalloped lobes around a golden throat. The
// unpainted strip on the right lets the tubes share the same material.
function corolla(){
  const n=128,data=new Uint8ClampedArray(n*n*4)
  data.fill(255)
  for(let y=0;y<n;y++)for(let x=0;x<96;x++){
    const u=(x+.5)/48-1,v=(y+.5)/64-1,r=Math.hypot(u,v),a=Math.atan2(v,u)
    const fold=Math.cos(5*a+.28*Math.sin(3*a))
    const edge=.839+.095*fold-.046*Math.cos(10*a)+.031*Math.sin(22*a)+.017*Math.cos(33*a)
    const vein=Math.cos(15*a+r)*.5+Math.sin(28*a-3*r)*.23
    const gold=T.MathUtils.smoothstep(r-.029*fold,.143,.285)
    const blush=T.MathUtils.smoothstep(r+.048*vein,.31,edge)
    const shade=.93+.072*fold+.059*vein+.12*blush
    const i=(y*n+x)*4
    data[i]=(182+78*Math.min(1,r*8))*shade
    data[i+1]=((91+108*Math.min(1,r*6))*(1-gold)+(68+145*blush)*gold)*shade
    data[i+2]=(18+gold*(109+102*blush))*shade
    data[i+3]=255*(.5+(edge-r)*31)
  }
  const texture=new T.DataTexture(new Uint8Array(data.buffer),n,n)
  texture.colorSpace=T.SRGBColorSpace
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.magFilter=T.LinearFilter
  texture.generateMipmaps=true
  texture.needsUpdate=true
  return texture
}

// Grow an entire inflorescence in a unit diameter. The tubes point in
// different directions, so a view from below sees backs, buds and open
// flowers in the same cluster. Only the mouths need a cutout.
function flowerHead(variant){
  const rnd=randomSource(7187+variant*173),xyz=[],colors=[],uv=[],indices=[]
  const count=[28,24,26,17][variant],color=new T.Color()
  const spread=[1.97,1.48,1.83,1.35][variant]
  const palette=[0xffa9cd,0xffd1e3,0xfff9fc,0xffffff]
  for(let i=0;i<count;i++){
    // Leave the underside of the half-open heads exposed so the drooping
    // flower tubes remain visible from below.
    const a=i*2.4+rnd()*.64,y=1-spread*(i+.12+.76*rnd())/count
    const r=Math.sqrt(1-y*y)
    const axis=new T.Vector3(r*Math.cos(a),y,r*Math.sin(a))
    const right=new T.Vector3(-Math.sin(a),0,Math.cos(a))
    const up=new T.Vector3().crossVectors(axis,right)
    const bud=rnd()<(variant===3?.51:.12),roll=rnd()*tau
    const reach=bud?.235+rnd()*.159:.268+rnd()*.148
    const radius=bud?.035:.039+rnd()*.028
    const bend=(rnd()-.5)*.188,light=.73+rnd()*.85
    const rim=palette[Math.floor(rnd()*palette.length)]
    function vertex(h,w,angle,ink,u=.9,v=.5){
      const p=axis.clone().multiplyScalar(h)
      p.addScaledVector(right,w*Math.cos(angle+roll)+bend*(h/reach)**2)
      p.addScaledVector(up,w*Math.sin(angle+roll))
      p.y-=h*h*.47
      xyz.push(p.x,p.y,p.z)
      color.setHex(ink).multiplyScalar(light)
      colors.push(color.r,color.g,color.b)
      uv.push(u,v)
    }
    const start=xyz.length/3
    vertex(0,0,0,0x371d21)
    for(let j=0;j<3;j++)vertex(reach*.34,.025,j*tau/3,[0x511d32,0x9f3e30,0x452933][j])
    for(let j=0;j<3;j++)vertex(reach,radius,j*tau/3,[0xff8978,0xffb9a4,0xe95c72][j])
    for(let j=0;j<3;j++){
      const l=start+1+j,k=start+1+(j+1)%3
      indices.push(start,k,l,l,k,k+3,l,k+3,l+3)
      if(bud)indices.push(l+3,k+3,start+8)
    }
    // A pointed sepal at the heel of each trumpet breaks the regular
    // spoke pattern at the junction where all the tubes grow together.
    const sepal=xyz.length/3
    vertex(reach*.26,.093,roll,i%3?0x982e32:0xba8646)
    indices.push(start,start+1,sepal)
    if(bud){
      vertex(reach+.05,0,0,0xffbbbd)
      continue
    }
    // Repeat the top ring with new UVs for a seamless transition to the
    // flared cup. Three folds of the lip meet each edge of the tube.
    const center=xyz.length/3,width=.139+.099*rnd()
    vertex(reach-.046,0,0,0xfff3d0,.375,.5)
    for(let j=0;j<3;j++){
      const t=j*tau/3,k=radius/width
      vertex(reach,radius,t,0xffffff,.375+.375*k*Math.cos(t),.5+.5*k*Math.sin(t))
      const l=center+1+j,m=center+1+(j+1)%3,s=center+4+3*j
      indices.push(center,l,m,l,s,s+1,l,s+1,m,m,s+1,s+2,m,s+2,center+4+(3*j+3)%9)
    }
    for(let j=0;j<9;j++){
      const t=j*tau/9
      vertex(reach+(j%2?.005:.07)+.07*rnd(),width*(.92+.14*rnd()),t,
        j%2?rim:0xffffff,.375+.375*Math.cos(t),.5+.5*Math.sin(t))
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

export function buildCloseBlooms(group,clusters){
  if(!clusters.length)return ()=>{}
  const petals=new T.MeshLambertMaterial({
    map:corolla(),side:T.DoubleSide,vertexColors:true,alphaTest:.36
  })
  // Match the sun-facing distant sprays when looking up through thin petals.
  petals.color.setScalar(1.34)
  const batches=[[],[],[],[]],pose=new T.Object3D(),tint=new T.Color()
  const bounds=new T.Box3(),sphere=new T.Sphere()
  for(const flower of clusters){
    // Keep the same sparse heads as the underside tiles in pinkGrovePetals.
    const {seed,size}=flower
    const variant=size<.2||seed%10===0?3:seed%5===0?1:2*(seed%2)
    batches[variant].push(flower)
    bounds.expandByPoint(flower.p)
  }
  const updates=batches.map((flowers,i)=>{
    if(!flowers.length)return ()=>{}
    const mesh=new T.InstancedMesh(flowerHead(i),petals,flowers.length)
    mesh.name='教六 · 紫花风铃木树冠 · 近景花球 '+(i+1)
    mesh.receiveShadow=true
    // The active set is always confined to the small sphere around the
    // viewer. A cached bounds calculation would be stale after each move.
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.setColorAt(0,tint)
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    mesh.count=0
    mesh.visible=false
    group.add(mesh)
    // Keep a margin for the rim of the flower at the edge of the frame.
    const slots=[]
    return (camera,range2,frustum)=>{
      let count=0,changed=false
      if(range2>0)for(const flower of flowers){
        if(flower.p.distanceToSquared(camera)>range2)continue
        if(frustum&&!frustum.intersectsSphere(sphere.set(flower.p,flower.size*.72)))continue
        if(slots[count]!==flower){
          const {seed,p,size,light}=flower
          pose.position.copy(p)
          pose.rotation.set(.48*Math.sin(seed),seed*2.4,.56*Math.cos(seed))
          pose.scale.set(size,size*(.96+.12*Math.cos(seed*1.7)),size)
          pose.updateMatrix()
          mesh.setMatrixAt(count,pose.matrix)
          mesh.setColorAt(count,tint.copy(flower.tint).multiplyScalar(light))
          slots[count]=flower
          changed=true
        }
        count++
      }
      mesh.visible=count>0
      mesh.count=count
      if(!changed)return
      for(const buffer of [mesh.instanceMatrix,mesh.instanceColor]){
        buffer.clearUpdateRanges()
        buffer.addUpdateRange(0,count*buffer.itemSize)
        buffer.needsUpdate=true
      }
    }
  })
  return (camera,range,frustum)=>{
    const range2=bounds.distanceToPoint(camera)<=range?range*range:0
    for(const update of updates)update(camera,range2,frustum)
  }
}
