import * as T from 'three'
import {stone} from './materials.js'

// Facing the rear entrance (+X), the cycling approach is on the left.
// Both routes crest on the same landing before easing down to the building.
const toe=1022,crest=1042,landing=1045,end=1059
const north=679,south=713,rise=1.62,run=2,flights=[1030,1035,1040]
const clamp=n=>Math.max(0,Math.min(1,n))
const ease=t=>t*t*(3-2*t)
function steps(x){
  let height=0
  for(const start of flights)height+=rise/3*clamp((x-start)/run)
  return height
}
const descent=x=>1-ease(clamp((x-landing)/(end-landing)))
function ramp(x,z){
  return rise*clamp((x-toe)/(crest-toe))*clamp((z-655)/10)
}
export function terraceHeight(x,z){
  if(x<=toe||x>=end||z<=655||z>=735)return 0
  const h=z<north?ramp(x,z):steps(x)
  return h*descent(x)*(1-ease(clamp((z-south)/22)))
}

export function terraceBikeAccess(x,z,r=0){
  if(x<1004||x>1068||z<655||z>735)return undefined
  return z<north-r||x>crest+r||x<flights[0]-r||z>south+r
}

// A separate grid on either side of the divider keeps the bicycle lane
// planar across the stair landings. The raised paving covers the flat atlas.
function paving(k,atlas){
  const vertices=[],uv=[],indices=[]
  function patch(x0,x1,z0,z1,height,useAtlas=false){
    const w=x1-x0+1
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
      const i=vertices.length/3
      vertices.push(x,.055+height(x,z),z)
      if(useAtlas&&atlas)uv.push((x-atlas.x0)/atlas.w,1-(z-atlas.z0)/atlas.d)
      else uv.push((x-toe)/10,(z-north)/10)
      if(x>x0&&z>z0)indices.push(i-w-1,i-1,i,i-w-1,i,i-w)
    }
  }
  patch(1004,1068,655,north,(x,z)=>ramp(x,z)*descent(x))
  const rampCount=indices.length
  for(const [a,b] of [[1032,1035],[1037,1040],[crest,end]])patch(a,b,north,south,terraceHeight,true)
  patch(1030,end,south,735,terraceHeight,true)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.addGroup(0,rampCount,0)
  g.addGroup(rampCount,indices.length-rampCount,1)
  g.setIndex(indices);g.computeVertexNormals()
  const map=typeof document==='undefined'?null:stone('#d6cdbb',10,.09)
  const mesh=new T.Mesh(g,[new T.MeshLambertMaterial({map}),new T.MeshLambertMaterial({map:atlas?.map??null})])
  mesh.name='图书馆 · 西北广场';mesh.receiveShadow=true
  k.group.add(mesh)
}

export function buildLibraryTerrace(k,atlas){
  paving(k,atlas)
  const width=south-north,center=(north+south)/2,count=4,tread=run/count
  for(const start of flights){
    for(let i=0;i<count;i++){
      const x=start+i*tread,y=.055+steps(x+tread*.5)
      k.out(i%2?0xbab8b1:0xcac7bd,x+tread/2,y/2,center,tread,y,width)
      k.box(0xeee7d6,x+.039,y,center,.068,.014,width)
      k.box(0x8d8a81,x-.005,y-.044,center,.012,.072,width)
      for(let z=north+3;z<south;z+=3)k.box(0xaaa79d,x+.25,y,z,.49,.007,.016)
    }
  }
  // Retain the difference in grade along the dividing wall. The rail
  // finishes before the level crosswalk at x=1043.
  for(let x=toe;x<crest;x++){
    const a=ramp(x,north),b=ramp(x+1,north)
    k.out(0xb5afa3,x+.5,b/2,north,1,b+.15,.29)
    for(const h of [.55,.98])k.line(0x4c625e,[x,a+h,north],[x+1,b+h,north],.035)
    if(x%2===0)k.cyl(0x4c625e,x,a+.53,north,.08,.93,.08)
  }
  k.cyl(0x4c625e,crest,rise+.53,north,.08,.93,.08)
  k.solid((toe+crest)/2,north,crest-toe,.29)
  for(const z of [665,677.6]){
    k.line(0x958c7d,[toe,.018,z],[crest,rise+.018,z],.083)
  }
  for(const x of [toe,crest]){
    k.box(0x988e80,x,terraceHeight(x,671)+.055,671.3,.16,.008,12.6)
  }
  // Keep the planting beds clear of both edges of the cycle lane.
  return [[1058,660,10],[1064,662,8.5]].map(([x,z,h])=>{
    const y=terraceHeight(x,z)
    k.out(0xb7b09c,x,y-.13,z,3.6,1.18,3.6)
    k.box(0x675f48,x,y+.463,z,3.33,.025,3.33)
    k.solid(x,z,3.6,3.6)
    for(const s of [-1,1])for(let i=-1;i<=1;i++){
      k.ell(0x779042,x+1.03*i,y+.63,z+1.13*s,1.15,.65,1.01)
      if(i!==0)k.ell(0x527141,x+1.13*i,y+.62,z+.36*s,.93,.58,.96)
    }
    return {x,z,h,y:y+.47}
  })
}
