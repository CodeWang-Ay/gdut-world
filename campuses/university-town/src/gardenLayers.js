import * as T from 'three'
import {paint} from './materials.js'

// A common plane keeps the additive night layer aligned with the paving.
export function gardenLayers(k,{name,title,x,z,w,h,width,height,ground,illumination,pools,notch}){
  let g
  if(notch){
    // Cut the north-west stairwell out of both the paving and light map.
    const [a,b]=notch,l=-w/2,r=w/2,t=h/2
    const shape=new T.Shape()
    shape.moveTo(l,t-b);shape.lineTo(l+a,t-b);shape.lineTo(l+a,t)
    shape.lineTo(r,t);shape.lineTo(r,-t);shape.lineTo(l,-t);shape.closePath()
    g=new T.ShapeGeometry(shape)
    const uv=g.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/w,.5+uv.getY(i)/h)
  }else g=new T.PlaneGeometry(w,h)
  g.rotateX(-Math.PI/2)
  const nightGroup=new T.Group()
  nightGroup.name=name+' · 庭院夜灯'
  nightGroup.visible=false;k.group.add(nightGroup)
  for(const night of [false,true]){
    const map=typeof document==='undefined'?null:paint(width,height,night?illumination:ground)
    const m=new T.MeshBasicMaterial({map,transparent:night,depthWrite:!night,
      blending:night?T.AdditiveBlending:T.NormalBlending})
    const mesh=new T.Mesh(g,m)
    mesh.position.set(x,night?.094:.08,z)
    mesh.name=night?name+' · 草坪灯光':title
    if(night)nightGroup.add(mesh)
    else k.group.add(mesh)
  }

  const glow=typeof document==='undefined'?null:paint(96,96,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,48)
    g.addColorStop(0,'#e6f4ffbd');g.addColorStop(.25,'#cfe8ff60');g.addColorStop(1,'#a0d6ff00')
    c.fillStyle=g;c.fillRect(0,0,96,96)
  })
  const reflections=new T.InstancedMesh(new T.PlaneGeometry(5,5).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),pools.length)
  pools.forEach(([x,z],i)=>reflections.setMatrixAt(i,new T.Matrix4().makeTranslation(x,.07,z)))
  nightGroup.add(reflections)

  return {nightGroup,glow}
}
