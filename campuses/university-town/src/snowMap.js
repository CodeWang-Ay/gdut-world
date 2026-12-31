import * as T from 'three'
import {ponds,riverBank,segments} from './campusPlan.js'
import {medianHalf} from './ringSection.js'

// One texel per campus metre, in the same coordinates as buildLandscape.
// R stores overhead slabs in half-metres. G stores water (0), open land
// (255), or distance across a carriageway in units of 56 per lane.
const width=2048,height=1536,origin=-120
export const snowUV=`vec2 snowUV(vec3 world){return (world.xz+${-origin}.)/vec2(${width}.,${height}.);}`

function paintPolygon(data,points,roof=0){
  let top=height,bottom=0
  for(const p of points){
    const row=Math.round(p.z-origin)
    top=Math.min(top,row)
    bottom=Math.max(bottom,row)
  }
  const cuts=[]
  for(let row=Math.max(0,top);row<Math.min(height,bottom);row++){
    const z=row+origin+.5
    cuts.length=0
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const p=points[i],q=points[j]
      if((p.z>z)!==(q.z>z))cuts.push(Math.round(p.x+(z-p.z)*(q.x-p.x)/(q.z-p.z)-origin))
    }
    cuts.sort((a,b)=>a-b)
    for(let j=1;j<cuts.length;j+=2){
      for(let x=Math.max(0,cuts[j-1]);x<Math.min(width,cuts[j]);x++){
        const n=(row*width+x)*2
        if(roof)data[n]=Math.max(roof,data[n])
        else data[n+1]=0
      }
    }
  }
}

function paintRoad(data,s){
  const {x,z,u,v,length}=s,half=s.width/2
  const median=s.perimeter?medianHalf:s.divided?1.1:0
  const lanes=s.perimeter||s.divided?3:1
  const dx=(u-x)/length,dz=(v-z)/length
  const left=Math.max(0,Math.floor(Math.min(x,u)-half-origin))
  const right=Math.min(width,Math.ceil(Math.max(x,u)+half-origin))
  const top=Math.max(0,Math.floor(Math.min(z,v)-half-origin))
  const bottom=Math.min(height,Math.ceil(Math.max(z,v)+half-origin))
  for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
    const a=i+origin+.5-x,b=j+origin+.5-z
    const along=a*dx+b*dz,side=Math.abs(a*dz-b*dx)
    if(along<0||along>length||side>half||side<median)continue
    // A wide undivided campus street still has one stream each way.
    // Keep the pair of ruts a car-width apart even on the wide avenue.
    const lane=lanes===1?T.MathUtils.clamp((side-half*.5)/3.5+.5,0,1):(side-median)/(half-median)*lanes
    data[(j*width+i)*2+1]=64+Math.round(lane*56)
  }
}

// Rasterize the actual faces of elevated terraces to preserve courtyard
// openings. Using their bounding boxes would also shelter open plazas.
function paintDeck(data,mesh){
  const {index,attributes:{position}}=mesh.geometry
  const corners=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
  for(let i=0;i<(index?.count??position.count);i+=3){
    for(let k=0;k<3;k++)corners[k].fromBufferAttribute(position,index?index.getX(i+k):i+k).applyMatrix4(mesh.matrixWorld)
    const [a,b,c]=corners
    if(a.y<1.5||Math.max(Math.abs(b.y-a.y),Math.abs(c.y-a.y))>.1)continue
    paintPolygon(data,corners,Math.min(255,Math.round(a.y*2)))
  }
}

// Narrow railings, people, foliage and vertical walls cast no snow shadow.
function paintRoofs(data,scene){
  const matrix=new T.Matrix4()
  scene.updateMatrixWorld(true)
  scene.traverse(mesh=>{
    if(!mesh.isMesh||mesh.material?.transparent)return
    const type=mesh.geometry.type
    const deck=!mesh.isInstancedMesh&&(type==='ShapeGeometry'||type==='ExtrudeGeometry'||
      type==='PlaneGeometry'&&mesh.geometry.attributes.position.count===4)
    if(!deck&&type!=='BoxGeometry')return
    for(let p=mesh;p;p=p.parent)if(p.isCamera||p.userData.isPlayerVehicle||p.userData.flightLazy)return
    if(deck)return paintDeck(data,mesh)
    const {width:w,height:h,depth:d}=mesh.geometry.parameters
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      if(mesh.isInstancedMesh){
        mesh.getMatrixAt(i,matrix)
        matrix.premultiply(mesh.matrixWorld)
      }else matrix.copy(mesh.matrixWorld)
      const e=matrix.elements
      const roof=e[13]+Math.abs(e[5])*h*.5
      if(roof<1.5||Math.abs(e[1]*w)+Math.abs(e[9]*d)>.45)continue
      const ax=e[0]*w,az=e[2]*w,bx=e[8]*d,bz=e[10]*d
      const area=Math.abs(ax*bz-az*bx)
      if(area<3||ax*ax+az*az<1||bx*bx+bz*bz<1)continue
      const cx=e[12]-origin-.5,cz=e[14]-origin-.5
      const rx=(Math.abs(ax)+Math.abs(bx))*.5,rz=(Math.abs(az)+Math.abs(bz))*.5
      const value=Math.min(255,Math.round(roof*2))
      for(let z=Math.max(0,Math.ceil(cz-rz));z<=Math.min(height-1,cz+rz);z++){
        for(let x=Math.max(0,Math.ceil(cx-rx));x<=Math.min(width-1,cx+rx);x++){
          if(Math.abs((x-cx)*bz-(z-cz)*bx)>.5*area||Math.abs((z-cz)*ax-(x-cx)*az)>.5*area)continue
          const index=(z*width+x)*2
          data[index]=Math.max(value,data[index])
        }
      }
    }
  })
}

export function snowMap(scene){
  const data=new Uint8Array(width*height*2)
  for(let i=1;i<data.length;i+=2)data[i]=255
  for(const shore of [...ponds,[...riverBank,[1953,1470],[-180,1470]]])
    paintPolygon(data,shore.map(([x,z])=>({x,z})))
  for(const road of segments)if(road.width>=4.5)paintRoad(data,road)
  paintRoofs(data,scene)
  const map=new T.DataTexture(data,width,height,T.RGFormat)
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}
