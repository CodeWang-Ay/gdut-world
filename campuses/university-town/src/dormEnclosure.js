// A wall follows one axis. Gate positions are measured along that same
// axis so the rendered jambs, map and collision use identical endpoints.
export function enclosure(){
  const walls=[],gates=[]
  // The gate draws these two low railings itself. Register their footprints
  // alongside the ordinary wall runs for collision and the campus map.
  function arcade(gate){
    const {x,z,outer,extent}=gate
    gates.push(gate)
    for(const j of [-1,1])walls.push({x,z:z+j*(outer+extent)/2,
      length:extent-outer,alongZ:true,railing:true})
    return gate
  }
  function run(alongZ,fixed,start,end,openings=[]){
    const point=t=>alongZ?{x:fixed,z:t}:{x:t,z:fixed}
    const segment=(a,b)=>{
      if(b>a)walls.push({...point((a+b)/2),alongZ,length:b-a})
    }
    let cursor=start
    for(const {at,half,label,side} of openings){
      segment(cursor,at-half)
      gates.push({...point(at),alongZ,half,label,side})
      cursor=at+half
    }
    segment(cursor,end)
  }
  function blocked(x,z,r=.235){
    for(const a of walls){
      const dx=Math.abs(x-a.x),dz=Math.abs(z-a.z)
      if((a.alongZ?dx:dz)<=r+.12&&(a.alongZ?dz:dx)<=r+a.length/2)return true
    }
    return gates.some(a=>{
      if(a.blocked)return a.blocked(x,z,r)
      const dx=Math.abs(x-a.x),dz=Math.abs(z-a.z)
      return (a.alongZ?dx:dz)<=r+.25&&Math.abs((a.alongZ?dz:dx)-a.half)<=r+.22
    })
  }
  return {walls,gates,blocked,arcade,across:(...args)=>run(false,...args),along:(...args)=>run(true,...args)}
}
