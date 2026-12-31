import * as T from 'three'

// Lay the ink directly on each formed panel. Baselines run from left to
// right as seen from outside, even on the opposite side of the car.
export function lettering(parent,name,w,h,at,draw){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d')
  ctx.fillStyle=ctx.strokeStyle='#121418'
  ctx.lineWidth=2
  draw(ctx,w,h)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  const geo=new T.PlaneGeometry(1,1,20,6)
  const {position,uv}=geo.attributes
  for(let i=0;i<position.count;i++)position.setXYZ(i,...at(uv.getX(i),uv.getY(i)))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({
    map,transparent:true,depthWrite:false,alphaTest:.06,roughness:.49,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  }))
  mesh.name=name;parent.add(mesh)
}

export function wordmark(parent,label,x,y,z,w,h,front=false,color='#d7dbdc',pitch=0){
  const d=front?-1:1
  lettering(parent,label,512,96,(u,v)=>[x+d*w*(u-.5),y+h*(v-.5),z+pitch*h*(v-.5)],(ctx,width,height)=>{
    ctx.fillStyle=color
    ctx.font='900 italic 110px Arial,sans-serif'
    ctx.fillText(label,9,height*.91,width-21)
  })
}
