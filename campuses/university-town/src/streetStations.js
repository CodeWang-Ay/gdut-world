import {CubicBezierCurve,Vector2} from 'three'

// Irregular junctions extend beyond the old straight-road corridors.
// Close the contour across each open mouth and inset the actual kerbs
// by the vehicle probe radius. A second loop cuts out a traffic island.
export function turnSurface(paths,island=[]){
  const outer=paths.flat(),xs=outer.map(p=>p.x),zs=outer.map(p=>p.z)
  const west=Math.min(...xs),east=Math.max(...xs),north=Math.min(...zs),south=Math.max(...zs)
  function contains(points,x,z,r){
    let hit=false
    const p=points.at(-1)
    let u=p.x-p.nx*r,v=p.z-p.nz*r
    for(const q of points){
      const a=q.x-q.nx*r,b=q.z-q.nz*r
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
      u=a
      v=b
    }
    return hit
  }
  return (x,z,r=0)=>x>=west&&x<=east&&z>=north&&z<=south&&
    contains(outer,x,z,r)&&(!island.length||!contains(island,x,z,r))
}

export function edge(a,t,side){
  const nx=-side*a.dz,nz=side*a.dx
  return {x:a.x+t*a.dx+a.half*nx,z:a.z+t*a.dz+a.half*nz,nx,nz,verge:a.verge}
}

export function stations({a,b,ta,tb,radius,cx,cz,sweep}){
  const path=[]
  const add=(x,z,nx,nz,t)=>{
    const verge=a.verge+(b.verge-a.verge)*t*t*(3-2*t)
    path.push({x,z,nx,nz,verge})
  }
  if(radius){
    const start=Math.ceil((a.cut-ta-1e-6)/.65),end=Math.ceil((b.cut-tb-1e-6)/.65)
    for(let i=0;i<start;i++)path.push(edge(a,a.cut+(ta-a.cut)*i/start,1))
    const count=Math.max(16,Math.ceil(-sweep*radius/.45))
    for(let i=0;i<=count;i++){
      const t=i/count,angle=a.angle+t*sweep
      const nx=-Math.sin(angle),nz=Math.cos(angle)
      add(cx-radius*nx,cz-radius*nz,nx,nz,t)
    }
    for(let i=1;i<=end;i++)path.push(edge(b,tb+(b.cut-tb)*i/end,-1))
  }else{
    // Cubic with end tangents along the two streets. This also interpolates
    // changes of road width on the uninterrupted side of a T.
    const p=edge(a,a.cut,1),q=edge(b,b.cut,-1)
    const u=2*a.cut/3,v=2*b.cut/3,count=Math.ceil((a.cut+b.cut)/.65)
    const hx=q.x-b.dx*v-(p.x-a.dx*u),hz=q.z-b.dz*v-(p.z-a.dz*u)
    for(let i=0;i<=count;i++){
      const t=i/count,f=1-t,k=t*t*(3-2*t)
      const dx=-a.dx*u*f*f+2*hx*f*t+b.dx*v*t*t,dz=-a.dz*u*f*f+2*hz*f*t+b.dz*v*t*t
      const l=Math.hypot(dx,dz)
      add(p.x+(q.x-p.x)*k-3*f*t*(f*u*a.dx+t*v*b.dx),
          p.z+(q.z-p.z)*k-3*f*t*(f*u*a.dz+t*v*b.dz),dz/l,-dx/l,t)
    }
  }
  return path
}

export function corner(a,b,available){
  const gap=(b.angle-a.angle+2*Math.PI)%(2*Math.PI)
  if(gap<Math.PI*2/9||gap>Math.PI*1.28)return
  if(gap>Math.PI*.75)return {a,b} // through kerb, possibly a shallow bend
  // Intersect the two parallel offsets of the road edges. A radius R
  // moves both tangencies R*cot(gap/2) past that intersection.
  // A short connector may put the origins at different survey points.
  const p=edge(a,0,1),q=edge(b,0,-1),x=q.x-p.x,z=q.z-p.z
  const s=a.dx*b.dz-a.dz*b.dx,slope=Math.tan(gap/2)
  const u=(x*b.dz-z*b.dx)/s,v=(x*a.dz-z*a.dx)/s
  // Limit the distance along acute diagonal crossings. The street kit
  // keeps lamps and drains off the flared parts of these approaches.
  const radius=Math.min(3.6+Math.min(a.half,b.half),
    (Math.min(21,available(a))-u)*slope,(Math.min(21,available(b))-v)*slope)
  if(radius<Math.max(a.verge,b.verge)+.35)return
  const ta=u+radius/slope,tb=v+radius/slope
  a.cut=Math.max(a.cut,ta)
  b.cut=Math.max(b.cut,tb)
  return {a,b,ta,tb,radius,sweep:gap-Math.PI,
    cx:a.x+a.dx*ta-a.dz*(a.half+radius),cz:a.z+a.dz*ta+a.dx*(a.half+radius)}
}

// Round the outside around the shared waypoint, matching the round cap
// of the asphalt. Ease between the two widths as the normal rotates.
export function outerBend(a,b){
  const sweep=(b.angle-a.angle+3*Math.PI)%(2*Math.PI)
  const path=[edge(a,a.cut,1)]
  for(let i=0;i<=24;i++){
    const t=i/24,k=t*t*(3-2*t),angle=a.angle+sweep*t
    const nx=-Math.sin(angle),nz=Math.cos(angle)
    const r=a.half+(b.half-a.half)*k
    path.push({x:a.x+r*nx,z:a.z+r*nz,nx,nz,verge:a.verge+(b.verge-a.verge)*k})
  }
  path.push(edge(b,b.cut,-1))
  return path
}

// The two kerbs on a 90-degree bend share a centre. Offset both arcs
// from the centreline so the road width is constant through the turn.
export function quarterTurn(a,b,r){
  const cx=a.x+a.dx*a.cut+b.dx*r,cz=a.z+a.dz*a.cut+b.dz*r
  const curve=side=>Array.from({length:33},(_,i)=>{
    const angle=a.angle-i*Math.PI/64
    const nx=-Math.sin(angle),nz=Math.cos(angle),d=r-side*a.half
    return {x:cx-d*nx,z:cz-d*nz,nx:nx*side,nz:nz*side,verge:a.verge}
  })
  return [{a,b,path:curve(1),radius:r-a.half,cx,cz},{a:b,b:a,path:curve(-1).reverse()}]
}

// The canal gate's north post, open leaf and booth occupy the usual
// tangent arc. Keep a straight threshold, round the booth and ease back
// to the lane along the canal. The narrowest strip is a stone edging.
export function canalGatePath(a,b){
  const p=edge(a,a.cut,1),q=edge(b,b.cut,-1)
  const path=[]
  function curve(from,c1,c2,to,w,d){
    const arc=new CubicBezierCurve(...[from,c1,c2,to].map(([x,z])=>new Vector2(x,z)))
    const n=Math.ceil(arc.getLength()/.18)
    for(let i=path.length?1:0;i<=n;i++){
      const t=i/n,{x,y:z}=arc.getPoint(t),dir=arc.getTangent(t)
      path.push({x,z,nx:dir.y,nz:-dir.x,verge:w+(d-w)*t*t*(3-2*t)})
    }
  }
  const start=[38.45,p.z],end=[40.15,246.35]
  curve([p.x,p.z],[p.x+1,p.z],[37,p.z],start,p.verge,.55)
  curve(start,[39.68,p.z],[end[0],p.z],end,.55,.55)
  curve(end,[end[0],244.3],[q.x-2*b.dx,q.z-2*b.dz],[q.x,q.z],.55,q.verge)
  path[0]=p
  path[path.length-1]=q
  return path
}
