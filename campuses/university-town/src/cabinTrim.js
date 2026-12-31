import * as T from 'three'
import {finish,patch} from './vehicleParts.js'

export const spline=(points,loop=false)=>new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),loop)
export function bead(batch,color,points,r,loop=false){
  const path=spline(points,loop)
  batch.add(new T.TubeGeometry(path,Math.max(12,points.length*3),r,6,loop),color,0,0,0)
}

// A continuous sweep through cross sections of the seat and door padding.
// Slightly squared sections give a broad face and soft rolled edges.
export function pad(batch,color,rows){
  const path=spline(rows.map(([z,x,y])=>[x,y,z]))
  const radii=spline(rows.map(([,,,w,h])=>[w,h,0]))
  const soft=t=>Math.sign(t)*Math.abs(t)**.69
  patch(batch,color,36,24,(u,v)=>{
    const {x,y,z}=path.getPoint(u),r=radii.getPoint(u)
    return [x+r.x*soft(Math.cos(2*Math.PI*v)),y+r.y*soft(Math.sin(2*Math.PI*v)),z]
  })
}

// Follow the actual panels with local-space grain and soft contact shadows.
// The world sun and the studio environment still illuminate the same model.
export function finishTrim(kit,roughness,envMapIntensity,detail){
  const mesh=finish(kit),mat=mesh.material
  mat.roughness=roughness
  mat.envMapIntensity=envMapIntensity
  mat.customProgramCacheKey=()=>detail
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 localTrim;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nlocalTrim = position;')
    // On campus the cabin has no environment map. Use light from the sky
    // and ground for the interior bounce, including sunset and night colours.
    const bounce=`
      #ifndef USE_ENVMAP
        outgoingLight += 1.98 * reflectedLight.indirectDiffuse;
      #endif
    `
    shader.fragmentShader='varying vec3 localTrim;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',bounce+detail+'\n#include <opaque_fragment>')
  }
  return mesh
}

// Keep the seat cushions pickable in the studio, with exactly the same
// leather and stitching shader as the rest of the model's upholstery.
export function finishUpholstery(soft,cushions,roughness,envMapIntensity,detail){
  finishTrim(soft,roughness,envMapIntensity,detail)
  if(cushions)finishTrim(cushions,roughness,envMapIntensity,detail).userData.seat='cushion'
}

// Cache the vertices for each leather or thread colour once. The materials,
// seams and instrument meshes stay in place when switching trim in the garage.
export function interiorColors(mesh,pairs){
  const colors=mesh.geometry.getAttribute('color')
  const groups=new Map(pairs.map(([ivory,tan])=>
    [ivory,{ivory:new T.Color(ivory),tan:new T.Color(tan),indices:[]}]))
  const sample=new T.Color()
  for(let i=0;i<colors.count;i++){
    const key=sample.fromBufferAttribute(colors,i).getHex()
    groups.get(key)?.indices.push(i)
  }
  let current='ivory'
  return value=>{
    if(value===current)return
    current=value
    for(const group of groups.values()){
      const {r,g,b}=group[value]
      for(const i of group.indices)colors.setXYZ(i,r,g,b)
    }
    colors.needsUpdate=true
  }
}
