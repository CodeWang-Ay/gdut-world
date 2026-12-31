// Distances run downhill from the upper lip. A landing is shared across
// the whole stair, including the gaps between successive handrails.
export function academicStair(x,z,w,dir,top,base,length,flights,count,tread,lanes=1){
  const run=count*tread,rest=(length-flights*run)/(flights-1),rise=(top-base)/flights
  const runs=Array.from({length:flights},(_,i)=>{
    const a=i*(run+rest)
    return {a,b:a+run,y:top-i*rise,h:i===flights-1?base:top-(i+1)*rise}
  })
  const rails=Array.from({length:lanes-1},(_,i)=>x-w/2+(i+1)*w/lanes)
  return {x,z,w,dir,top,base,length,foot:z+dir*length,count,tread,run,rest,rise,runs,rails}
}
export const along=(s,z)=>(z-s.z)*s.dir
export const withinStair=(s,x,z)=>Math.abs(x-s.x)<=s.w/2&&along(s,z)>=0&&along(s,z)<=s.length
export function stepLevel(s,d){
  const run=s.runs.find(f=>d<f.b)
  return run?run.y-s.rise*Math.max(0,d-run.a)/s.run:s.base
}
export function stairHeight(s,x,z,h,r){
  if(Math.abs(x-s.x)>s.w/2-r-.19)return null
  const d=along(s,z)
  if(s.rails.some(u=>Math.abs(x-u)<r+.08)&&s.runs.some(f=>d>=f.a-r&&d<=f.b+r))return null
  const y=stepLevel(s,d)
  return Math.abs(h-y)<.22?y:null
}
export function stairLane(s,x){
  const width=s.w/(s.rails.length+1)
  const i=s.rails.filter(u=>x>u).length
  return s.x-s.w/2+(i+.5)*width
}
export function descend(path,s,x,from=0){
  for(const {a,b,y,h} of s.runs){
    if(a>from)path.push([x,s.z+a*s.dir,y])
    if(b>from)path.push([x,s.z+b*s.dir,h])
  }
}

export function buildAcademicStair(k,s,rail){
  const {out,box,line,cyl,solid}=k
  const {x,z,w,dir,top,base,foot,length,count,tread,run,rest,rise,runs,rails}=s
  const broad=rails.length>0,white=0xf7f5eb,pale=0xe4dbcb
  if(!base)solid(x,z+dir*(length-.46)/2,w,length-.46)
  for(const {a,b,y,h} of runs){
    const lo=z+dir*a,hi=z+dir*b
    for(let i=0;i<count;i++){
      const v=lo+dir*(i+.5)*tread,height=y-i*rise/count
      out(broad?0xafa799:0x998e82,x,(base+height)/2,v,w,height-base,tread+.001)
      box(broad?0xccc5b8:0xd5cebf,x,height+.004,v,w,.021,tread-.012)
      box(white,x,height+.018,v+dir*(tread/2-.045),w,.012,.058)
    }
    const landing=b<length-.001
    if(landing){
      out(0xcac4b8,x,(base+h)/2,hi+dir*rest/2,w,h-base,rest+.001)
      box(0xe1dbcf,x,h+.01,hi+dir*rest/2,w-.24,.02,rest-.06)
      if(broad)for(let j=-7;j<=7;j++)
        box(0xb9b2a5,x+j*w/16,h+.021,hi+dir*rest/2,.023,.006,rest-.06)
    }
    for(const side of [-1,1]){
      const u=x+side*(w/2-.13)
      rail(u,lo,u,hi,y,h)
      out(pale,u,(y+h)/2+.05,(lo+hi)/2,.38,.4,Math.hypot(run,rise),0,dir*Math.atan(rise/run))
      if(landing){
        rail(u,hi,u,hi+dir*rest,h)
        out(pale,u,h+.05,hi+dir*rest/2,.38,.4,rest+.02)
      }
    }
    // The pale tubular dividers stop at each landing, without a concrete
    // stringer beneath them. All lanes use the same continuous stone treads.
    for(const u of rails){
      const point=(t,dy)=>[u,y-t*rise+dy,lo+dir*t*run]
      for(const dy of [.62,1.04])line(white,point(.025,dy),point(.975,dy),dy===1.04?.073:.04)
      for(const t of [.025,.5,.975]){
        line(white,point(t,.02),point(t,1.04),.059)
        cyl(0x9c9b90,...point(t,.1),.18,.2,.18)
      }
    }
  }
  for(const [v,y] of [[z-dir*.62,top],[foot+dir*.64,base||.042]])
    box(0xc8ab72,x,y+.012,v,w-.52,.025,.4)
}
