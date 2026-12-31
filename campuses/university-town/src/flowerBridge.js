import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {randomSource} from './materials.js'

// The lake drive is on a 1:5 diagonal. Local x follows the traffic,
// positive z faces the spillway. The approach ramps meet the existing kerbs.
const angle=Math.atan(.2),c=Math.cos(angle),s=Math.sin(angle)
const cx=1195,cz=1121.8,level=1.68
export function flowerFrame(x,z){
  const u=x-cx,v=z-cz
  return {along:u*c-v*s,side:u*s+v*c}
}
const rise=t=>level*T.MathUtils.clamp((36-Math.abs(t))/14,0,1)
const asphalt=.049,walk=.12,roadWidth=7.6
export function flowerPaving(x,z){
  return Math.abs(flowerFrame(x,z).side)<roadWidth/2?asphalt:walk
}
export function flowerHeight(x,z){
  if(x<1157||x>1233||z<1106||z>1137)return 0
  const {along,side}=flowerFrame(x,z)
  return Math.abs(side)<6.95?rise(along):0
}
export function flowerBarrier(x,z,r){
  if(x<1155||x>1235||z<1105||z>1139)return false
  const {along,side}=flowerFrame(x,z)
  return Math.abs(along)<35+r&&Math.abs(Math.abs(side)-6.46)<.5+r
}

// A single batch of folded leaves and three-bract blossoms. Cluster colours
// repeat in irregular drifts and trail over the outside lip of the planter.
function vines(k){
  const rnd=randomSource(9371),vertices=[],colors=[],rgb=new T.Color()
  function leaf(x,y,z,a,w,h,color){
    const dx=Math.cos(a)*w,dz=Math.sin(a)*w
    vertices.push(x-dx,y,z-dz,x-dz*.49,y+h*.54,z+dx*.49,x+dx,y+h,z+dz,
      x-dx,y,z-dz,x+dx,y+h,z+dz,x+dz*.48,y+h*.31,z-dx*.48)
    rgb.setHex(color).multiplyScalar(.56+rnd()*.53)
    for(let i=0;i<6;i++)colors.push(rgb.r,rgb.g,rgb.b)
  }
  const greens=[0x224a2c,0x355720,0x557538,0x436831,0x233b2b]
  const pinks=[0x9d1242,0xc61d58,0xe12772,0xb20945,0xf44786,0xdf1551]
  for(const side of [-1,1])for(let i=0;i<280;i++){
    const x=i*.24-33.5,z=side*6.46,y=rise(x)+.91+.078*Math.sin(2*x)
    const dense=Math.sin(x*1.36+side)+.54*Math.sin(x*3.4)>-.65
    const fall=.12+rnd()**3*.67
    k.ell(greens[i%5],x,y,z,.83,.59,1.08)
    for(const dir of [-1,1]){
      const drape=dir===side?fall:.11
      for(let j=0;j<19;j++){
        const u=x+(rnd()-.5)*.42,v=z+dir*(.49+rnd()*.16)
        const h=y+.23-rnd()*(.35+drape*.72)
        const a=rnd()*Math.PI*2
        leaf(u,h,v,a,.135,-.13,greens[Math.floor(rnd()*5)])
        if(rnd()<(dense?.91:.21)){
          const color=pinks[Math.floor(rnd()*6)]
          for(const t of [a,a+1.8,a+3.9])
            leaf(u,h,v+dir*.065,t,.08,-.08-rnd()*.075,color)
        }
      }
    }
    for(let j=0;j<50;j++){
      const a=rnd()*Math.PI*2,u=x+(rnd()-.5)*.63,v=rnd()*2-1
      const drop=j<12
      const p=drop?z+side*(.57+rnd()*.15):z+v*.63
      const h=y+(drop?-.03-rnd()*fall:.31-.31*v*v)+rnd()*.12
      leaf(u,h,p,a,.085+rnd()*.085,drop?-.14:.095,greens[Math.floor(rnd()*5)])
      if(rnd()>(dense?.73:.17))continue
      const color=pinks[Math.floor(rnd()*6)]
      for(let b=0;b<3;b++){
        const t=a+b*2.094
        leaf(u+.032*Math.cos(t),h+.064,p+.032*Math.sin(t),t,.06,.052+rnd()*.045,color)
      }
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  // At campus scale only the silhouette and colour of each drift resolve.
  const distant=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial(),560)
  const m=new T.Matrix4()
  for(let i=0;i<560;i++){
    const x=(i%280)*.24-33.5,side=i<280?-1:1
    distant.setMatrixAt(i,m.makeScale(.42,.4,.72).setPosition(x,rise(x)+1,side*6.46))
    distant.setColorAt(i,rgb.setHex(Math.sin(x*1.36+side)<-.69?0x44552c:0xb31c50))
  }
  const lod=new T.LOD()
  lod.addLevel(mesh,0)
  lod.addLevel(distant,108)
  mesh.name='桥沿 · 玫红花穗与垂枝'
  k.group.add(lod)
}

export function buildFlowerBridge(scene){
  const k=hallKit(scene,'行政楼南侧 · 花桥',cx,cz)
  k.group.rotation.y=angle
  const {box,out}=k
  const slope=(a,b,z,d,h,offset,col)=>{
    const lo=rise(a),hi=rise(b)
    const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.atan2(hi-lo,b-a))
    out(col,(a+b)/2,(lo+hi)/2+offset-h/2,z,Math.hypot(b-a,hi-lo),h,d,q)
  }
  for(const [a,b] of [[-36,-22],[-22,22],[22,36]]){
    slope(a,b,0,13.9,a===-22?.49:1.7,-.03,0x948e82)
    slope(a,b,0,roadWidth,.079,asphalt,0x6b767d)
    for(const side of [-1,1]){
      slope(a,b,side*3.27,.13,.012,.057,0xe1dfd4)
      slope(a,b,side*4.92,2.24,.16,walk,0xcac4b7)
      slope(a,b,side*6.46,.98,.82,.76,0xb8b09e)
      slope(a,b,side*6.46,1.02,.085,.8,0xd5cebd)
      slope(a,b,side*6.46,.84,.04,.82,0x453b32)
    }
  }
  for(let t=-33;t<=33;t+=6)slope(t-1.35,t+1.35,0,.14,.012,.058,0xe4e1d6)
  // Cover the navigation texture beneath the span, below the ripples.
  box(0x355f5a,0,.077,0,47,.014,15.4)
  for(const x of [-22,-8,8,22]){
    for(const z of [-5,0,5])out(0x89877e,x,.61,z,1.32,1.22,1.66)
    out(0xa09c91,x,1.02,0,1.8,.39,13.68)
  }
  for(const side of [-1,1]){
    box(0x69685e,0,1.09,side*6.51,44,.27,.37)
    for(let i=-21;i<=21;i+=3)box(0x706c62,i,1.73,side*6.955,.032,1.18,.021)
  }
  // The low weir across the downstream pool has a tiled, inclined face.
  const rnd=randomSource(292)
  for(let i=0;i<39;i++){
    const x=-18.25+i*1.12
    box([0x928677,0x81796e,0x726f67,0xa29886][Math.floor(rnd()*4)],x,.51,39,1.115,.24,3.62,0,.255)
    box(0x72695e,x,.49,37.29,1.12,1,.5)
    out(0xb0a795,x,1.05,37.29,1.12,.26,.56)
    box(0x69665e,x,1.15,37.32,.12,.21,.59)
    if(i%4===0)box(0xb8ac94,x,.65,39,.11,.03,3.57,0,.255)
  }
  vines(k)
  k.finish()
}
