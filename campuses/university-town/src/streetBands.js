import * as T from 'three'
import {crossingHeight} from './eastGrade.js'

// In the East dorms the asphalt is a one-metre triangular grid. The
// analytic grade can be several centimetres below a triangle at the
// foot of a slope. Follow that triangle as well as the tyre surface.
export function paintHeight(x,z){
  const h=crossingHeight(x,z)
  if(x<858||x>1060||z<171||z>362)return h
  const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
  const plane=u+v<1
    ?(1-u-v)*crossingHeight(i,j)+u*crossingHeight(i+1,j)+v*crossingHeight(i,j+1)
    :(u+v-1)*crossingHeight(i+1,j+1)+(1-u)*crossingHeight(i,j+1)+(1-v)*crossingHeight(i+1,j)
  return h||plane ? Math.max(h,plane)+.006 : 0
}

export function offset(p,d){
  return [p.x+p.nx*d,p.z+p.nz*d]
}

function batch(material){
  const xyz=[],uv=[],indices=[]
  function point(p,d,y,u,v){
    const [x,z]=offset(p,d)
    xyz.push(x,paintHeight(x,z)+y,z)
    uv.push(u,v)
  }
  function strip(path,left,right,y,depth=0,repeats=1,edgeLine=false){
    const start=xyz.length/3,len=path.length-1
    for(const [i,p] of path.entries()){
      const u=i*repeats/len,r=right??p.verge
      const shift=edgeLine ? .52-(p.lineOffset??.52) : 0
      point(p,left+shift,y,u,0)
      point(p,r+shift,y,u,1)
      if(depth){
        point(p,left,y-depth,u,.05)
        point(p,r,y-depth,u,.95)
      }
      if(!i)continue
      const a=start+(i-1)*(depth?4:2),b=a+(depth?4:2)
      indices.push(a,b,b+1,a,b+1,a+1)
      if(depth)indices.push(a+2,b+2,b,a+2,b,a, a+1,b+1,b+3,a+1,b+3,a+3)
    }
  }
  function finish(group){
    if(!indices.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,material)
    mesh.name='校园道路 · 圆角路缘与标线'
    group.add(mesh)
  }
  return {strip,finish}
}

// Follow the centre of each band with short oriented tyre contact slabs.
// The inner edge is shorter than the outside of a turn.
function register(paving,p,q,left,right,y){
  const [x,z]=offset(p,(left+(right??p.verge))/2)
  const [u,v]=offset(q,(left+(right??q.verge))/2)
  const width=(right??(p.verge+q.verge)/2)-left
  const spread=Math.hypot(q.nx-p.nx,q.nz-p.nz)*width/2
  paving.add((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z)+spread,width,y,Math.atan2(z-v,u-x))
}

// One draw per material for the whole campus. The end sections exactly
// match the straight slabs, both in cross section and height.
export function drawStreetBands(group,{pavement,curb,paintLine,yellow},paving,paths,guides=[]){
  const tile=batch(pavement),lip=batch(curb),line=batch(paintLine),guide=batch(yellow)
  for(const path of paths){
    let length=0
    for(let i=1;i<path.length;i++){
      const p=path[i-1],q=path[i]
      length+=Math.hypot(q.x-p.x,q.z-p.z)
      if(paving){
        register(paving,p,q,.22,null,.089)
        register(paving,p,q,-.0165,.2485,.116)
      }
    }
    tile.strip(path,.22,null,.089,.086,Math.max(1,Math.round(length/4.8)))
    lip.strip(path,-.0165,.2485,.116,.112)
    line.strip(path,-.585,-.455,.004,0,1,true)
  }
  for(const dash of guides)guide.strip(dash,-.068,.068,.004)
  for(const band of [tile,lip,line,guide])band.finish(group)
}
