// Local paving sits above the navigable terrain. Index the same slabs used
// to render the street, so junction setbacks and angled kerbs match exactly.
export const wheelRadius=.335
// One index serves bikes and cars. Include the widest tyre on a diagonal
// (SU7 rear radius .3595 m, half tread .1065 m) and the slab seam tolerance.
const padding=.4
const cell=x=>Math.floor(x/8)
export function bikeSurface(floor=()=>0){
  const grid=new Map()
  function add(x,z,width,depth,height,angle=0){
    const c=Math.cos(angle),s=Math.sin(angle),w=width/2,d=depth/2
    const dx=Math.abs(c)*w+Math.abs(s)*d+padding
    const dz=Math.abs(s)*w+Math.abs(c)*d+padding
    const slab={x,z,c,s,w,d,height}
    for(let i=cell(x-dx);i<=cell(x+dx);i++)for(let j=cell(z-dz);j<=cell(z+dz);j++){
      const key=i*4096+j
      if(!grid.has(key))grid.set(key,[])
      grid.get(key).push(slab)
    }
  }
  // Intersect the wheel plane with each slab. The closest point of that
  // interval can touch the tyre before the axle reaches the kerb.
  function lift(x,z,sx,sz,radius=wheelRadius,halfTread=0){
    const nearby=grid.get(cell(x)*4096+cell(z))
    let height=floor(x,z)
    if(!nearby)return height
    for(const b of nearby){
      if(b.height<=height)continue
      const dx=x-b.x,dz=z-b.z
      const u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c
      const du=sx*b.c-sz*b.s,dv=sx*b.s+sz*b.c
      const w=b.w+.012,d=b.d+.012
      // Sweep the contact line across the entire tread. Clip along the
      // direction of travel too, so an angled tyre clears a slab corner.
      const spanU=w+halfTread*Math.abs(dv),spanV=d+halfTread*Math.abs(du)
      let lo=-radius,hi=radius
      if(halfTread){
        const mid=-u*du-v*dv,span=w*Math.abs(du)+d*Math.abs(dv)
        lo=Math.max(lo,mid-span);hi=Math.min(hi,mid+span)
      }
      if(Math.abs(du)<1e-8){
        if(Math.abs(u)>spanU)continue
      }else{
        const a=-u/du,r=spanU/Math.abs(du)
        lo=Math.max(lo,a-r);hi=Math.min(hi,a+r)
      }
      if(Math.abs(dv)<1e-8){
        if(Math.abs(v)>spanV)continue
      }else{
        const a=-v/dv,r=spanV/Math.abs(dv)
        lo=Math.max(lo,a-r);hi=Math.min(hi,a+r)
      }
      if(lo>hi)continue
      const distance=Math.max(0,lo,-hi)
      height=Math.max(height,b.height+Math.sqrt(Math.max(0,radius**2-distance**2))-radius)
    }
    return height
  }
  return {add,lift}
}
