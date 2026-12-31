import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'
import {tableDepth,tableRise,rampLength} from './crossingPlan.js'

// One atlas for the roads, turning marks and adjoining squares. Split the
// two elevated pavements out of the asphalt so skid marks remain visible.
export function crossingSurface(draw,slabs,tables,[left,top,width,height]){
  const scale=2048/96
  const map=typeof document==='undefined'?null:paint(Math.round(width*scale),Math.round(height*scale),(c,w,h)=>{
    c.save();c.scale(w/width,h/height);c.translate(-left,-top)
    draw(c)
    c.restore()
    grain(c,w,h,randomSource(307),18)
  })
  if(map)map.wrapS=map.wrapT=T.ClampToEdgeWrapping
  const vertices=[],uv=[],indices=[]
  function vertex(x,y,z){
    vertices.push(x,y,z)
    uv.push((x-left)/width,1-(z-top)/height)
  }
  for(const [l,t,r,b,y] of slabs){
    const i=vertices.length/3
    const corners=[[l,t],[l,b],[r,b],[r,t]]
    for(const [x,z] of corners)vertex(x,y,z)
    indices.push(i,i+1,i+2,i,i+2,i+3)
    // Close the 5 cm step with the colour at the edge of the same atlas.
    // At eye level an open edge would expose the base map through the bend.
    if(y>.044){
      for(const [x,z] of corners)vertex(x,.044,z)
      for(let j=0;j<4;j++){
        const a=i+j,b=i+(j+1)%4
        indices.push(a,a+4,b+4,a,b+4,b)
      }
    }
  }
  for(const {x,z,c,s,width} of tables){
    const i=vertices.length/3
    for(const inset of [0,rampLength]){
      const w=width/2-inset,d=tableDepth-inset
      for(const [u,v] of [[-w,-d],[-w,d],[w,d],[w,-d]])
        vertex(x+c*u-s*v,.044+(inset?tableRise:0),z+s*u+c*v)
    }
    for(let j=0;j<4;j++){
      const a=i+j,b=i+(j+1)%4
      indices.push(a,b,b+4,a,b+4,a+4)
    }
    indices.push(i+4,i+5,i+6,i+4,i+6,i+7)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  const material=new T.MeshBasicMaterial({map,alphaTest:.46})
  material.userData.campusRoad=true
  return new T.Mesh(g,material)
}

export function registerCrossingSlabs(paving,slabs,cx,cz,zSign=1){
  for(const [l,t,r,b,y] of slabs)paving.add(cx+(l+r)/2,cz+zSign*(t+b)/2,r-l,b-t,y)
}
