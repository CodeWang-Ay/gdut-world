// Both entrances face the lobby. On the way up the east flight runs north,
// then the west flight returns south from the shared half-landing.
export function hallSwitchback(west,north,base,top,{edge=west+.36,w=3.9,openBelow=false,inset=1.15}={}){
  const x=edge+w/2,z=north+inset
  // Extend the half-landing to the facade without moving either flight.
  const landing=3-inset,count=Math.ceil((top-base)/.36),run=4.48,length=landing+run
  return {switchback:true,openBelow,north,x,z,w,dir:1,length,foot:z+length,base,top,count,run,
    bend:z+landing,turnZ:z+landing/2,mid:(top+base)/2}
}

export function switchHeight(s,x,z,h,r){
  const dx=x-s.x,d=Math.abs(dx)
  if(d>=s.w/2+r+.09||z<s.z-r-.1||z>s.foot+r+.12)return
  // The upper flight and the landing span the lower gallery.
  if(s.openBelow&&h===s.base&&(dx< -r-.12||z<s.bend-r-.12))return
  // Beyond the south lip, close off the unused half on each floor.
  if(z>s.foot){
    if(h>s.mid?dx>=-r-.1:dx<=r+.1)return null
    return
  }
  if(z<s.z+r+.16||d>s.w/2-r-.16)return null
  if(d<r+.12&&z>s.bend-r-.12)return null
  const level=dx<0?s.top:s.base
  const y=z===s.foot?level:s.mid+(level-s.mid)*Math.max(0,z-s.bend)/s.run
  return Math.abs(h-y)<.22?y:null
}

export function descendSwitchback(s,x,z,h){
  const {foot,bend,turnZ,mid,base}=s
  const upper=s.x-s.w/4,lower=s.x+s.w/4
  const path=[]
  if(z>bend){
    path.push([x<s.x?upper:lower,z,h])
    if(x<s.x)path.push([upper,bend,mid],[upper,turnZ,mid])
  }else path.push([x,turnZ,mid])
  if(z<=bend||x<s.x)path.push([lower,turnZ,mid],[lower,bend,mid])
  path.push([lower,foot,base],[lower,foot+1.25,base])
  return path
}

export function buildSwitchback(k,s,guard){
  const {out,box}=k
  const {x,z,w,foot,bend,mid,base,top,count,run,turnZ}=s
  const stone=0xcec4b6,cream=0xf1eadb,tile=0xddd5c6
  const a=x-w/2,b=x+w/2,rise=top-mid
  const landing=bend-z
  out(stone,x,mid-.16,turnZ,w,.32,landing)
  box(tile,x,mid+.008,turnZ,w,.016,landing)
  guard(a+.09,z+.09,b-.09,z+.09,mid)
  // The existing gallery rail already protects the narrow outer edge.
  guard(x,foot,b,foot,top)
  if(!s.openBelow)guard(a,foot,x,foot,base)
  guard(b,z,b,foot,top)
  for(const edge of [a,b])out(cream,edge,top-.08,(z+foot)/2,.16,.36,foot-z)
  if(z!==s.north)out(cream,x,top+.14,z,w,.8,.18)
  for(const dir of [-1,1]){
    const u=x+dir*w/4,y=dir<0?top:base
    const outside=x+dir*(w/2-.09)
    guard(outside,z+.09,outside,bend,mid)
    for(const rail of [outside,x+dir*.075])guard(rail,bend,rail,foot,mid,y)
    out(stone,u,(mid+y)/2-.16,(bend+foot)/2,w/2-.02,.32,Math.hypot(run,rise),0,dir*Math.atan2(rise,run))
    for(let i=0;i<count;i++){
      const v=bend+(i+.5)*run/count,h=mid-dir*(i+.5)*rise/count
      box(tile,u,h-.105,v,w/2-.02,.21,run/count+.001)
      box(cream,u,h+.006,v+dir*(run/count/2-.035),w/2-.12,.012,.055)
    }
    box(0xc7ac76,u,y+.012,foot+.42,w/2-.27,.024,.34)
  }
}
