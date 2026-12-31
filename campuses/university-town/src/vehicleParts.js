import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const V=(...xyz)=>new T.Vector3(...xyz),Y=V(0,1,0)
const {PI}=Math
// One vertex-coloured mesh per moving part, for both the bicycle and car.
export function node(parent,name,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);g.name=name;parent.add(g)
  return g
}
// Keep the tyre dimensions with the model. Suspension travel changes the
// hub's height in the world, never its unloaded radius or tread width.
export function wheelAxle(parent,x,radius,z,halfTread){
  const axle=node(parent,'车轴',x,radius,z)
  axle.userData.tyre={radius,halfTread}
  return axle
}
export function parts(parent,name,metalness=.08){
  const positions=[],normals=[],colors=[],indices=[]
  const pos=V(),normal=V(),color=new T.Color()
  function add(geo,col,x,y,z,rotation){
    const offset=positions.length/3,attributes=geo.attributes
    color.set(col)
    const rot=Array.isArray(rotation)?new T.Quaternion().setFromEuler(new T.Euler(...rotation)):rotation
    for(let i=0;i<attributes.position.count;i++){
      pos.fromBufferAttribute(attributes.position,i)
      normal.fromBufferAttribute(attributes.normal,i)
      if(rot){pos.applyQuaternion(rot);normal.applyQuaternion(rot)}
      positions.push(pos.x+x,pos.y+y,pos.z+z)
      normals.push(normal.x,normal.y,normal.z)
      colors.push(color.r,color.g,color.b)
    }
    if(geo.index)for(const i of geo.index.array)indices.push(i+offset)
    else for(let j=0;j<attributes.position.count;j++)indices.push(j+offset)
    geo.dispose()
  }
  const box=(c,x,y,z,w,h,d,r=0,rotation)=>add(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z,rotation)
  const oval=(c,x,y,z,w,h,d,rotation)=>add(new T.SphereGeometry(.5,16,10).scale(w,h,d),c,x,y,z,rotation)
  function line(c,a,b,r=.018,r2=r,n=10){
    const dir=V(...b).sub(V(...a)),len=dir.length()
    add(new T.CylinderGeometry(r2,r,len,n),c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,
      new T.Quaternion().setFromUnitVectors(Y,dir.normalize()))
  }
  const ring=(c,x,y,z,r,t,rot=[0,PI/2,0])=>add(new T.TorusGeometry(r,t,10,44),c,x,y,z,rot)
  function finish(){
    const g=new T.BufferGeometry()
    for(const [key,data] of [['position',positions],['normal',normals],['color',colors]])
      g.setAttribute(key,new T.Float32BufferAttribute(data,3))
    g.setIndex(indices)
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness,roughness:.48}))
    mesh.receiveShadow=true;mesh.name=name;parent.add(mesh)
    return mesh
  }
  return {box,oval,line,ring,add,finish}
}

export function badge(parent,words,color,bg,x,y,z,width,height,rotation=[0,0,0],plate=false){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=Math.round(512*height/width)
  const c=canvas.getContext('2d')
  c.fillStyle=bg;c.fillRect(0,0,512,canvas.height)
  c.fillStyle=color;c.font='bold '+Math.floor(canvas.height*.76)+'px "PingFang SC",sans-serif'
  c.textAlign='center';c.textBaseline='middle';c.fillText(words,256,canvas.height*.535,476)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mesh=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}))
  mesh.userData.plate=plate
  mesh.name=words;mesh.rotation.set(...rotation);mesh.position.set(x,y,z);parent.add(mesh)
}

export function roundel(parent,x,y,z,r,angle=0){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const c=canvas.getContext('2d'),m=128
  c.clearRect(0,0,256,256)
  c.beginPath();c.arc(m,m,124,0,Math.PI*2);c.fillStyle='#0c1015';c.fill()
  c.beginPath();c.arc(m,m,108,0,Math.PI*2);c.fillStyle='#d6dce2';c.fill()
  c.save();c.beginPath();c.arc(m,m,98,0,Math.PI*2);c.clip()
  c.fillStyle='#edf2f6';c.fillRect(0,0,256,256)
  c.fillStyle='#1f72c6';c.fillRect(0,0,m,m);c.fillRect(m,m,m,m)
  c.restore()
  c.strokeStyle='#0c1015';c.lineWidth=4;c.beginPath();c.arc(m,m,98,0,Math.PI*2);c.stroke()
  c.strokeStyle='#aab2ba';c.lineWidth=3;c.beginPath();c.arc(m,m,108,0,Math.PI*2);c.stroke()
  c.fillStyle='#f3f6f8';c.font='bold 19px Arial';c.textAlign='center';c.textBaseline='middle'
  c.fillText('BMW',m,m-113)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mesh=new T.Mesh(new T.PlaneGeometry(2*r,2*r),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.4,depthWrite:false}))
  mesh.name='宝马圆标';mesh.rotation.y=angle;mesh.position.set(x,y,z);parent.add(mesh)
}

export function shadow(parent,width,length,z=0){
  const size=64,pixels=new Uint8Array(size*size*4)
  for(let i=0;i<size*size;i++){
    const r=Math.hypot((i%size-31.5)/32,(Math.floor(i/size)-31.5)/32)
    pixels.set([16,26,29,157*(1-T.MathUtils.smoothstep(r,.27,1))],i*4)
  }
  const map=new T.DataTexture(pixels,size,size)
  map.magFilter=T.LinearFilter;map.needsUpdate=true
  const m=new T.Mesh(new T.PlaneGeometry(width,length),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  m.rotation.x=-PI/2;m.position.set(0,.043,z)
  m.name='车底阴影';parent.add(m);return m
}

// Curved panels are batched along with the small details. Each patch has
// its own normals so the sharp shoulder line survives the batching pass.
export function patch(batch,color,n,m,at){
  const vertices=[],faces=[],g=new T.BufferGeometry()
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    vertices.push(...at(i/n,j/m))
    if(!i||!j)continue
    const k=j*(n+1)+i
    faces.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setIndex(faces);g.computeVertexNormals()
  batch.add(g,color,0,0,0)
}
export function ribbon(part,color,points,r){
  for(let i=1;i<points.length;i++)part.line(color,points[i-1],points[i],r,r,6)
}
export const series=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
export function finish(part){
  const mesh=part.finish()
  mesh.material.side=T.DoubleSide
  return mesh
}
// A soft sky and horizon reflected in the clear coat. The campus uses
// directional lights without an environment texture, including offline.
export function clearCoat(mesh,strength){
  mesh.material.roughness=.28
  mesh.material.customProgramCacheKey=()=>'car-coat-'+strength
  mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.coat={value:strength}
    shader.fragmentShader='uniform float coat;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
      'vec3 eye = normalize(vViewPosition);',
      'vec3 reflected = inverseTransformDirection(reflect(-eye,normal),viewMatrix);',
      'float sky = smoothstep(.02,.32,reflected.y);',
      'float band = smoothstep(-.12,-.03,reflected.y)*(1.-smoothstep(-.03,.045,reflected.y));',
      'float fresnel = .075+pow(1.-max(0.,dot(normal,eye)),3.);',
      'outgoingLight += coat*(vec3(.32,.41,.5)*sky*(.11+fresnel)+vec3(.25,.28,.29)*band*(.16+fresnel));',
      'outgoingLight *= .84+.16*smoothstep(-.48,-.02,reflected.y);',
      '#include <opaque_fragment>'
    ].join('\n'))
  }
}
