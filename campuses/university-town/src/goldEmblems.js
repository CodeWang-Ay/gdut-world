import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {onEmblemLoad} from './gdutEmblem.js'

const {PI,sin,cos}=Math
const height=1.28,range=42,burstLife=1.12

// Read the original red ink as a mask. A small offset across each edge
// catches light on one side of the engraved lettering and shades the other.
function stamp(material){
  if(typeof document==='undefined')return
  onEmblemLoad(image=>{
    const canvas=document.createElement('canvas'),n=512
    canvas.width=canvas.height=n
    const ctx=canvas.getContext('2d')
    ctx.drawImage(image,0,0,n,n)
    const pixels=ctx.getImageData(0,0,n,n),rgba=pixels.data
    const ink=new Float32Array(n*n)
    for(let i=0;i<ink.length;i++)ink[i]=(1-rgba[4*i+1]/255)*rgba[4*i+3]/255
    for(let i=0;i<ink.length;i++){
      const x=i%n,y=Math.floor(i/n)
      const edge=(ink[i-n-1]??0)-(ink[i+n+1]??0)
      const band=cos((x*.64+y)*.022)
      const b2=band*band,b4=b2*b2
      const shine=12*band+18*b4*b4+edge*66
      rgba[i*4]=243-134*ink[i]+shine
      rgba[i*4+1]=194-151*ink[i]+shine
      rgba[i*4+2]=72-67*ink[i]+shine
      rgba[i*4+3]=255
    }
    ctx.putImageData(pixels,0,0)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    material.map=material.emissiveMap=map
    material.color.set(0xffffff)
    material.emissive.set(0xfff3db)
    material.needsUpdate=true
  })
}

function medal(){
  const group=new T.Group()
  group.name='广东工业大学 · 金色纪念章'
  // A second real face keeps both inscriptions legible from behind.
  const disc=new T.CircleGeometry(.348,96).translate(0,0,.041)
  const face=new T.Mesh(mergeGeometries([disc,disc.clone().rotateY(PI)]),
    new T.MeshStandardMaterial({color:0xffd476,emissive:0xffac2a,
      emissiveIntensity:.58,metalness:.22,roughness:.41}))
  face.name='广工校徽 · 双面金印'
  stamp(face.material)
  group.add(face)
  const edge=[[.341,.037],[.348,.05],[.356,.05],[.362,.043],[.369,.043],
    [.374,.052],[.383,.052],[.394,.041],[.394,.031]]
  const profile=[...edge.map(([r,d])=>[r,-d]),...edge.reverse()]
  const g=new T.LatheGeometry(profile.map(([r,d])=>new T.Vector2(r,d)),192)
  // Alternate raised and recessed ribs only on the cylindrical edge.
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    if(Math.abs(p.getY(i))<.033&&Math.floor(i/profile.length)%2){
      p.setXYZ(i,p.getX(i)*.982,p.getY(i),p.getZ(i)*.982)
    }
  }
  g.computeVertexNormals()
  g.rotateX(PI/2)
  const rim=new T.Mesh(g,new T.MeshStandardMaterial({color:0xffc348,
    emissive:0xa45408,metalness:.56,roughness:.24}))
  rim.name='金边 · 双圈齿纹'
  group.add(rim)
  return group
}

// Both effects use soft edges and depth testing. No scene lights or post-process.
function lightMap(star){
  const data=new Uint8ClampedArray(64*64*4)
  for(let i=0;i<4096;i++){
    const x=(i%64-31.5)/32,y=(Math.floor(i/64)-31.5)/32
    const r=Math.hypot(x,y),fall=Math.max(0,1-r)
    const rays=Math.exp(-Math.abs(x*y)*88)
    const glow=star?fall**3+rays*fall:.96*fall**1.8
    data.set([255,star?169+190*glow:172,star?30+156*glow:28,255*glow],4*i)
  }
  const map=new T.DataTexture(new Uint8Array(data.buffer),64,64)
  map.colorSpace=T.SRGBColorSpace
  map.magFilter=T.LinearFilter;map.needsUpdate=true
  return map
}

function sparks(map){
  const g=new T.BufferGeometry(),count=56
  const coords=new T.BufferAttribute(new Float32Array(3*count),3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',coords)
  g.boundingSphere=new T.Sphere(new T.Vector3(),2.6)
  const points=new T.Points(g,new T.PointsMaterial({map,size:.16,transparent:true,
    depthWrite:false,toneMapped:false}))
  points.name='校徽收集 · 金色星芒'
  points.visible=false
  return points
}

function burst(points,t){
  const pos=points.geometry.attributes.position
  const u=t/burstLife,travel=.12+.82*(1-Math.exp(-5*t))
  for(let i=0;i<pos.count;i++){
    const a=2.39996*i,h=(i*.75488)%1
    const r=travel*(.44+.65*((i*.38197)%1))
    pos.setXYZ(i,r*cos(a),travel*(2*h-.63)+t*(.95-1.34*t),r*sin(a))
  }
  pos.needsUpdate=true
  points.material.opacity=1-T.MathUtils.smoothstep(u,.31,1)
  points.material.size=.19-.115*u
}

export function goldEmblems(parent,spots){
  const root=new T.Group()
  root.name='隐藏校徽'
  root.userData.skipFlightCollision=true
  root.visible=false
  parent.add(root)
  const model=medal(),items=new Map()
  const glow=new T.SpriteMaterial({map:lightMap(false),blending:T.AdditiveBlending,depthWrite:false})
  const star=new T.SpriteMaterial({map:lightMap(true),depthWrite:false})
  for(const spot of spots){
    const anchor=new T.Group(),coin=model.clone()
    const halo=new T.Sprite(glow),glint=new T.Sprite(star)
    anchor.name='金色校徽 · '+spot.id
    anchor.position.set(spot.x,spot.ground+height,spot.z)
    anchor.visible=false
    anchor.add(coin,halo,glint)
    root.add(anchor)
    items.set(spot.id,{spot,anchor,coin,halo,glint,phase:items.size*2.4,found:false})
  }
  let time=0
  function sync(foundIds){
    for(const [id,item] of items){
      item.found=foundIds.has(id)
      if(item.found)item.anchor.visible=false
      else if(item.dust)item.dust.visible=false
    }
  }
  function collect(id){
    const item=items.get(id)
    if(!item||item.found)return false
    item.found=true
    item.anchor.visible=false
    if(!item.dust){
      item.dust=sparks(star.map)
      root.add(item.dust)
    }
    item.dust.position.copy(item.anchor.position)
    item.dust.visible=true
    item.age=0
    burst(item.dust,0)
    return true
  }
  function update(dt,p){
    time+=dt
    const previous=root.visible
    root.visible=false
    for(const item of items.values()){
      const {spot,anchor,coin,halo,glint,dust}=item
      if(item.found&&!dust?.visible)continue
      const dx=p?p.x-spot.x:0,dz=p?p.z-spot.z:0
      const d2=dx*dx+dz*dz
      const near=p&&d2<range*range&&Math.abs((p.ground??0)-spot.ground)<4
      if(!near){
        anchor.visible=false
        if(dust)dust.visible=false
        continue
      }
      if(item.found){
        item.age+=dt
        dust.visible=item.age<burstLife
        if(dust.visible){burst(dust,item.age);root.visible=true}
        continue
      }
      root.visible=anchor.visible=true
      const t=time+item.phase
      anchor.position.y=spot.ground+height+.075*sin(t*2.05)
      anchor.scale.setScalar(1-T.MathUtils.smoothstep(d2,34*34,range*range))
      // Turn gently about the observer's sight line, keeping the crest readable.
      const bearing=Math.atan2(dx,dz)
      coin.rotation.set(-.08+.055*sin(t),bearing+.48*sin(t*.92),.04*sin(t*1.31),'YXZ')
      halo.position.set(-.27*sin(bearing),-.045,-.27*cos(bearing))
      halo.scale.setScalar(1.86+.14*cos(t*2.05))
      glint.position.set(-.265,.28,.055).applyQuaternion(coin.quaternion)
      glint.scale.setScalar(.06+.23*((1+cos(t*3.2))*.5)**6)
    }
    // Clear the last frame once on leaving the area or finishing a burst.
    return previous||root.visible
  }
  return {sync,update,collect}
}
