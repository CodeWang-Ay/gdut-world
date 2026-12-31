// Drone position, gimbal and lens have different velocities. A non-uniform
// cubic spline matches velocity AND acceleration across the timed marks.
// A whole flight eases out of rest; an edited shot can cut in mid-movement.
const rad=Math.PI/180,tau=Math.PI*2
const unwrap=(a,ref)=>a+tau*Math.round((ref-a)/tau)
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*x*(10+x*(6*x-15))}
function spline(times,values,stop){
  const end=times.length-1
  const h=times.slice(1).map((t,i)=>t-times[i])
  const v=h.map((d,i)=>(values[i+1]-values[i])/d)
  // Solve the tridiagonal system for second derivatives once at startup.
  const q=[stop?.5:0],a=[stop?3*v[0]/h[0]:0]
  for(let i=1;i<end;i++){
    const diag=2*(h[i-1]+h[i])-h[i-1]*q[i-1]
    q.push(h[i]/diag)
    a.push((6*(v[i]-v[i-1])-h[i-1]*a[i-1])/diag)
  }
  a.push(stop?(-6*v.at(-1)/h.at(-1)-a.at(-1))/(2-q.at(-1)):0)
  for(let i=end-1;i>=0;i--)a[i]-=q[i]*a[i+1]
  return (i,u)=>{
    const r=1-u
    return r*values[i]+u*values[i+1]+((r*r*r-r)*a[i]+(u*u*u-u)*a[i+1])*h[i]*h[i]/6
  }
}

// [time, camera x/y/z, aim x/y/z, vertical lens angle in landscape]
// A target lock holds a building while the aircraft translates sideways.
// Fade in and out in angle space so distant/narrow targets cannot snap.
export function rail(marks,{stop=false,locks=[],bank}={}){
  const t=marks.map(m=>m[0])
  let heading=0
  const samples=marks.map(([,x,y,z,tx,ty,tz,fov])=>{
    heading=unwrap(Math.atan2(x-tx,z-tz),heading)
    return [x,y,z,heading,Math.atan2(ty-y,Math.hypot(x-tx,z-tz)),Math.log(Math.tan(fov*rad/2))]
  })
  const splines=samples[0].map((_,j)=>spline(t,samples.map(row=>row[j]),stop))
  const length=t.at(-1)
  function pose(time){
    const s=Math.max(0,Math.min(time,length))
    const i=Math.min(t.length-2,t.findLastIndex(v=>v<=s))
    const u=(s-t[i])/(t[i+1]-t[i])
    let [x,y,z,yaw,pitch,lens]=splines.map(f=>f(i,u))
    for(const [enter,hold,release,leave,tx,ty,tz] of locks){
      if(s<=enter||s>=leave)continue
      const blend=ease((s-enter)/(hold-enter))*ease((leave-s)/(leave-release))
      yaw+=blend*(unwrap(Math.atan2(x-tx,z-tz),yaw)-yaw)
      pitch+=blend*(Math.atan2(ty-y,Math.hypot(x-tx,z-tz))-pitch)
    }
    return {x,y,z,yaw,pitch,lens}
  }
  return {length,at(time,aspect){
    const {x,y,z,yaw,pitch,lens}=pose(time)
    // A stabilised gimbal takes only a small fraction of the bank. Use
    // motion on both sides, independent of frame rate, pausing or scrubbing.
    const prev=pose(time-.42),next=pose(time+.42)
    const lateral=(next.x+prev.x-2*x)*Math.cos(yaw)-(next.z+prev.z-2*z)*Math.sin(yaw)
    const strength=bank?.(time)??0
    const tilt=(.021+.23*strength)*Math.tanh(lateral*(.47-.26*strength))
    const roll=-tilt*ease(time/1.6)*ease((length-time)/1.6)
    const scale=Math.min(1.82,Math.max(1,1.43/aspect)**.65)
    const fov=Math.min(88,2*Math.atan(Math.exp(lens)*scale)/rad)
    return {x,y,z,yaw,pitch,roll,fov}
  }}
}

export function makeTour(shots){
  const chapters=[]
  let duration=0
  for(const {camera,scenes} of shots){
    for(const [start,title,zone] of scenes)chapters.push({time:duration+start,title,zone})
    duration+=camera.length
  }
  const clamp=t=>Number.isFinite(t)?Math.max(0,Math.min(t,duration)):0
  const chapterAt=t=>chapters.findLastIndex(c=>c.time<=clamp(t))
  function flightView(time,aspect=16/9){
    let s=clamp(time)
    const zone=chapters[chapterAt(s)].zone
    for(const {camera} of shots){
      if(s<camera.length||camera===shots.at(-1).camera){
        return {area:'campus',aerial:true,local:true,flight:true,zone,filmTime:clamp(time),...camera.at(s,aspect)}
      }
      s-=camera.length
    }
  }
  return {chapters,duration,chapterAt,flightView}
}
