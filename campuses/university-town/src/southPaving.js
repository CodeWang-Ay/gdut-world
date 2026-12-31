import * as T from 'three'
import {stepCuts} from './southPlazaPlan.js'

export const plazaStone='#d6cdbf'
export const plazaTint=i=>new T.Color(i%2?0xfffbf4:0xdad9d4)

// Split a convex face at one paving joint, retaining the original tile UVs.
function split(face,axis,cut){
  const low=[],high=[]
  let a=face.at(-1)
  for(const b of face){
    if((a[axis]-cut)*(b[axis]-cut)<0){
      const t=(cut-a[axis])/(b[axis]-a[axis])
      const edge=a.map((v,i)=>v+t*(b[i]-v))
      low.push(edge)
      high.push(edge)
    }
    if(b[axis]<=cut)low.push(b)
    if(b[axis]>=cut)high.push(b)
    a=b
  }
  return [low,high]
}

// Colour the existing triangles so the wells, stairs and rounded terrace
// stay open. The engineering gallery continues north beyond the plaza.
export function stripeCourt(mesh,{north,east=stepCuts.at(-1),outside=plazaStone}={}){
  const g=mesh.geometry,{position,uv}=g.attributes
  const vertices=[],tex=[],colors=[],indices=[]
  // One continuous stone texture across the three slabs. Preserve the
  // original base colour beyond the edge of the striped area.
  const base=new T.Color(plazaStone),plain=new T.Color(outside)
  plain.setRGB(plain.r/base.r,plain.g/base.g,plain.b/base.b)
  const tints=[plazaTint(0),plazaTint(1)]
  function emit(face,color){
    if(face.length<3)return
    const start=vertices.length/3
    for(const [x,z,u,v] of face){
      vertices.push(x,0,z)
      tex.push(u,v)
      colors.push(color.r,color.g,color.b)
    }
    for(let j=2;j<face.length;j++)indices.push(start,start+j-1,start+j)
  }
  const cuts=stepCuts.filter(x=>x<=east)
  for(let i=0;i<g.index.count;i+=3){
    let face=[0,1,2].map(j=>{
      const a=g.index.getX(i+j)
      return [position.getX(a),position.getZ(a),uv.getX(a),uv.getY(a)]
    })
    if(north!==undefined){
      const [outside,inside]=split(face,1,north)
      emit(outside,plain)
      face=inside
    }
    for(let j=0;j<cuts.length&&face.length>=3;j++){
      const [band,rest]=split(face,0,cuts[j])
      emit(band,j?tints[(j-1)%2]:plain)
      face=rest
    }
    emit(face,plain)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.clearGroups()
  g.setIndex(indices)
  g.deleteAttribute('normal')
  g.computeVertexNormals()
  mesh.material.vertexColors=true
  mesh.name+=' · 南门拼色铺装'
  return mesh
}
