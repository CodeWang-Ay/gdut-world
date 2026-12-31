import {mobile} from '../../../packages/travel/mobile.js'
import * as T from 'three'

export function randomSource(seed) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296
}
export function paint(w,h,draw,repeat=1) {
  const canvas=document.createElement('canvas')
  canvas.width=w; canvas.height=h
  draw(canvas.getContext('2d'), w,h)
  const t=new T.CanvasTexture(canvas)
  t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set(repeat,repeat)
  t.colorSpace=T.SRGBColorSpace; t.anisotropy=8
  return t
}
// Deterministic, read-only paintings only. Clones share their pixel source
// (and WebGL texture storage) but keep independent UV transforms.
const paintings=new WeakMap()
export function sharedPaint(key,w,h,draw){
  if(typeof document==='undefined')return null
  if(!paintings.has(document))paintings.set(document,new Map())
  const cache=paintings.get(document),id=JSON.stringify([w,h,key])
  if(!cache.has(id))cache.set(id,{template:paint(w,h,draw),users:0})
  const entry=cache.get(id),map=entry.template.clone()
  entry.users++
  // Lab floors are loaded and discarded as visitors change buildings.
  // Don't leave their sign atlases resident after the last material goes.
  map.addEventListener('dispose',release)
  function release(){
    map.removeEventListener('dispose',release)
    if(--entry.users===0)cache.delete(id)
  }
  return map
}

// Stage transforms at the exact precision used by Three's instance buffer.
// Building a campus used to keep one Matrix4 and an array per part until
// the last part of each batch was ready.
export class InstanceBatch {
  constructor(geometry,material,withColor=true){
    this.geometry=geometry
    this.material=material
    this.length=0
    this.matrices=new Float32Array(16*16)
    this.colors=withColor?[]:null
  }
  add(matrix,color){
    const offset=this.length*16
    if(offset===this.matrices.length){
      const next=new Float32Array(offset*2)
      next.set(this.matrices)
      this.matrices=next
    }
    matrix.toArray(this.matrices,offset)
    this.colors?.push(color)
    this.length++
  }
  mesh(){
    const mesh=new T.InstancedMesh(this.geometry,this.material,this.length)
    mesh.instanceMatrix.array.set(this.matrices.subarray(0,this.length*16))
    if(this.colors){
      const tint=new T.Color()
      this.colors.forEach((color,i)=>mesh.setColorAt(i,tint.set(color)))
    }
    return mesh
  }
}

export function grain(c,w,h,rng,strength) {
  // Avoid synchronous canvas readbacks for decorative surface noise on phones.
  if(mobile)return
  const img=c.getImageData(0,0,w,h),d=img.data
  for(let i=0;i<d.length;i+=4) {
    const value=(rng()+rng()-1)*strength
    d[i]+=value; d[i+1]+=value; d[i+2]+=value
  }
  c.putImageData(img,0,0)
}

export function stone(color, count, variant) {
  let rnd=randomSource(56)
  return paint(1024,1024,(c,w,h)=>{
    c.fillStyle='#656661'; c.fillRect(0,0,w,h)
    const tile=w/count
    for(let i=0;i<count;i++) for(let j=0;j<count;j++) {
      const x=i*tile,y=j*tile
      c.fillStyle=color; c.fillRect(x+1,y+1,tile-1,tile-1)
      c.fillStyle='rgba(52,56,59,'+(rnd()*variant)+')'
      c.fillRect(x+1,y+1,tile-1,tile-1)
      c.fillStyle='rgba(255,255,245,.35)'
      c.fillRect(x+1,y+1,tile-1,1); c.fillRect(x+1,y+1,1,tile-1)
    }
    grain(c,w,h,rnd,28)
  })
}

// Seamless value noise for clouds and variations in the wet granite.
export function noiseTexture() {
  const rng=randomSource(292), n=512
  const data=new Float32Array(n*n)
  for(let cells=8;cells<=n;cells*=2) {
    const a=Float32Array.from({length:cells*cells},rng)
    const s=t=>t*t*(3-2*t)
    for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
      const x=i*cells/n,y=j*cells/n,xi=x|0,yi=y|0,fx=s(x-xi),fy=s(y-yi)
      const sample=(u,v)=>a[v%cells*cells+(u%cells)]
      const lerp=v=>sample(xi,v)*(1-fx)+sample(xi+1,v)*fx
      data[j*n+i]+=(lerp(yi)*(1-fy)+lerp(yi+1)*fy-0.5)*.55*(8/cells)**.84
    }
  }
  const tex=new T.DataTexture(Uint8Array.from(data,v=>T.MathUtils.clamp((.5+v)*255,0,255)),n,n,T.RedFormat)
  tex.wrapS=tex.wrapT=T.RepeatWrapping; tex.minFilter=T.LinearMipMapLinearFilter
  tex.magFilter=T.LinearFilter; tex.generateMipmaps=true; tex.needsUpdate=true
  return tex
}

export function boxKit(group,sides=8) {
  const boxGeo=new T.BoxGeometry(),tubeGeo=new T.CylinderGeometry(1,1,1,sides)
  const materials=new Map(),batches=new Map(),tmp=new T.Object3D()
  function add(geo,color,x,y,z,w,h,d,rotation=0) {
    let mat=color
    if(typeof color==='string') {
      if(!materials.has(color)) materials.set(color,new T.MeshLambertMaterial({color}))
      mat=materials.get(color)
    }
    if(!batches.has(mat)) batches.set(mat,new Map())
    let map=batches.get(mat)
    if(!map.has(geo)) map.set(geo,new InstanceBatch(geo,mat,false))
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
    if(rotation?.isQuaternion) tmp.quaternion.copy(rotation)
    else tmp.rotation.set(0,rotation,0)
    tmp.updateMatrix()
    map.get(geo).add(tmp.matrix)
  }
  const box=(...args)=>add(boxGeo,...args)
  const line=(col,from,to,r=.033)=>{
    const a=new T.Vector3(...from),b=new T.Vector3(...to)
    const d=b.clone().sub(a)
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize())
    add(tubeGeo,col,...a.lerp(b,.5).toArray(),r,d.length(),r,q)
  }
  function done() {
    for(const map of batches.values()) for (const batch of map.values()) {
      const m=batch.mesh()
      m.castShadow=true; m.receiveShadow=true; group.add(m)
    }
  }
  return {box,line,done}
}

export function sign(group,text,width,height,x,y,z,options={}) {
  const tex=paint(1024,320,(c,w,h)=>{
    const size=options.size||260
    c.font='bold '+size+'px "STKaiti","Kaiti SC","KaiTi","Songti SC","Noto Serif CJK SC",serif'
    c.textBaseline='middle';c.textAlign='center'
    const grad=c.createLinearGradient(0,15,0,h)
    grad.addColorStop(0,'#fff8d0'); grad.addColorStop(.43,'#ffda71'); grad.addColorStop(.75,'#ffbf47');grad.addColorStop(1,'#ad6b2c')
    c.strokeStyle='#3c2b19'; c.lineWidth=10; c.fillStyle=options.color||grad
    Array.from(text).forEach((letter,i)=>{
      const cx=(i+.5)*w/text.length
      c.strokeText(letter,cx+3,h*.54+6); c.fillText(letter,cx,h*.54)
    })
  })
  const mesh=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}))
  mesh.position.set(x,y,z);group.add(mesh);return mesh
}

// One batch per surface finish, independent of the number of floors.
export function surfaces(group,name,map){
  const xyz=[],uv=[],rgb=[],index=[]
  function face(color,x,y,z,u,v,dx,dy,dz,ex,ey,ez){
    const n=xyz.length/3,tint=new T.Color(color)
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      xyz.push(x+a*dx+b*ex,y+a*dy+b*ey,z+a*dz+b*ez)
      uv.push(a*u,b*v);rgb.push(tint.r,tint.g,tint.b)
    }
    index.push(n,n+1,n+2,n,n+2,n+3)
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setIndex(index);g.computeVertexNormals()
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map,vertexColors:true}))
    mesh.name=name;mesh.receiveShadow=true;group.add(mesh)
    return mesh
  }
  return {face,finish}
}
