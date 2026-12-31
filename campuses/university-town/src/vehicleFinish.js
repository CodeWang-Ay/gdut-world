import {Color} from 'three'
import {finishes,formatPlate} from '../../../packages/vehicles/finishes.js'
export * from '../../../packages/vehicles/finishes.js'

// Only update painted vertices, keeping the mirrors, trim and carbon roof intact.
export function paintPanels(mesh,base,high,low,handle){
  const attr=mesh.geometry.attributes.color,colors=[base,high,low,handle]
  const original=colors.map(hex=>new Color(hex))
  const indices=original.map(()=>[]),sample=new Color()
  for(let i=0;i<attr.count;i++){
    sample.fromBufferAttribute(attr,i)
    const group=original.findIndex(c=>Math.abs(sample.r-c.r)+Math.abs(sample.g-c.g)+Math.abs(sample.b-c.b)<1e-6)
    if(group!==-1)indices[group].push(i)
  }
  let previous=base
  return hex=>{
    if(hex===previous)return
    previous=hex
    const color=new Color(hex)
    const tones=hex===base?original:[color,color.clone().lerp(new Color(0xffffff),.17),color.clone().multiplyScalar(.75),color.clone().multiplyScalar(.92)]
    indices.forEach((list,j)=>{
      const {r,g,b}=tones[j]
      for(const i of list)attr.setXYZ(i,r,g,b)
    })
    attr.needsUpdate=true
  }
}
export function updateFinish(model,id,v){
  model.repaint?.(parseInt(v.color,16))
  if(finishes[id].raceNumbers){
    model.setFrontWing?.(v.frontWing??'standard')
    return // The racing livery already carries its number.
  }
  model.setLights?.(v.lights)
  model.setInterior?.(v.interior??'tan')
  model.root.traverse(obj=>{
    if(!obj.userData.plate)return
    const bike=id==='bike'
    const text=obj.userData.plate==='small'?v.plate:formatPlate(id,v)
    const map=obj.material.map,c=map.image.getContext('2d'),h=map.image.height
    c.fillStyle=bike?'#206059':v.green?'#94efa0':'#1040a1'
    c.fillRect(0,0,512,h)
    c.fillStyle=bike?'#fff7cd':v.green?'#102623':'white'
    c.fillText(text,256,h*.535,476)
    map.needsUpdate=true;obj.name=text
  })
}
