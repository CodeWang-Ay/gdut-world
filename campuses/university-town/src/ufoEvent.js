// Coordinates in campus metres. The library faces east across the plaza.
export const plaza={area:'campus',x:1180,z:726.2,ground:0,yaw:Math.PI/2,pitch:.9,firstPerson:true}
export const duration=76
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const stops=[
  [0,1115,32,726.2],[19,1115,32,726.2],[24,1154,5,726.2],
  [28,1180,0,726.2],[41,1180,0,726.2],[49,1171,0,782],
  [55,1136,0,819],[60,1136,0,819],[67,1180,0,745],[76,1180,0,745]
]
// The original flight is authored around the University Town plaza. Rotate
// the craft, beam and departure trail together about each local viewpoint.
function toSite(site,x,y,z){
  const a=site.yaw-plaza.yaw,c=Math.cos(a),s=Math.sin(a)
  const dx=x-plaza.x,dz=z-plaza.z
  return [site.x+c*dx+s*dz,site.ground+y,site.z-s*dx+c*dz]
}
export function trajectory(t,site=plaza){
  const i=Math.max(1,stops.findIndex(s=>s[0]>=t))
  const a=stops[i-1],b=stops[i],f=smooth((t-a[0])/(b[0]-a[0]))
  const target=[1,2,3].map(k=>mix(a[k],b[k],f))
  const approach=smooth(t/15),sweep=smooth((t-18)/10),lake=smooth((t-42)/12)
  const exit=Math.max(0,t-72)**2
  const x=mix(870,1115,approach)+44*sweep-18*exit
  const y=mix(184,88,approach)-25*sweep+1.35*Math.sin(t*.94)+36*exit
  const z=726.2+67*(1-approach)+77*lake+8*Math.sin(t*.43)-10*exit
  const beam=smooth((t-16)/2)*(1-smooth((t-65)/2)),power=t<68?1:smooth((t-70)/2)
  if(site===plaza)return {x,y,z,target,beam,power}
  const [sx,sy,sz]=toSite(site,x,y,z)
  return {x:sx,y:sy,z:sz,target:toSite(site,...target),beam,power,
    tail:t>72?toSite(site,1159,62,803):null}
}
export function encounter(random=Math.random,site=plaza){
  let wait=180,age=-1,contact=0,lift=0,evade=0,escaped=false
  function start(manual=false){
    age=manual?8:0;contact=lift=evade=0;escaped=false
  }
  function end(){age=-1;contact=lift=0;wait=900}
  function step(dt,{eligible,player,drone}){
    if(age<0){
      if(!eligible)return
      wait-=dt
      if(wait>0)return
      wait=180
      if(random()>=.2)return
      start()
    }
    if(lift){
      lift+=dt
      if(lift>=6){end();return {wake:true}}
    }else age+=dt
    if(age>=duration){end();return {done:true}}
    const pose=trajectory(age,site)
    const distance=drone?Math.hypot(drone.x-pose.x,drone.y-pose.y,drone.z-pose.z):Infinity
    if(!escaped&&distance<26){evade=3;escaped=true}
    if(evade>0){
      const offset=49*smooth(evade/2)
      pose.x-=offset*Math.sin(site.yaw)
      pose.z-=offset*Math.cos(site.yaw)
      pose.y+=21*smooth(evade/2)
      evade=Math.max(0,evade-dt)
    }
    const [x,y,z]=pose.target
    const hit=player&&pose.beam>.8&&y-site.ground<.5&&Math.abs(player.ground-y)<1&&Math.hypot(player.x-x,player.z-z)<5.6
    contact=hit?contact+dt:0
    if(!lift&&contact>=3)lift=.001
    return {...pose,age,contact,lift,droneNear:distance<48,evade,
      rise:smooth((lift-.35)/4.6),fade:smooth((lift-4.05)/.85)}
  }
  return {start,end,step,get active(){return age>=0},get lifting(){return lift>0}}
}
