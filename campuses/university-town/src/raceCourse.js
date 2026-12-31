import {routeTo} from './campusPlan.js'

// Checkpoints are shared by the client and the race service. Guide lines may
// include extra bends, or either side of the fork outside East 8.
const distance=([x,z],[u,v])=>Math.hypot(u-x,v-z)
export function raceStart({id,name,points,preview}){
  const [x,z,ground=0]=points[0]
  const [u,v]=preview?.find(p=>distance(p,points[0])>6)??points[1]
  return {area:'campus',key:'race-'+id,label:name,name,x,z,ground,
    yaw:Math.atan2(x-u,z-v),pitch:0,lap:true}
}

function pathLength(points){
  let total=0
  return points.map((p,i)=>i?total+=distance(points[i-1],p):0)
}

// The HUD reports actual elapsed times at the gates nearest 1/3 and 2/3.
export function sectorGates(track){
  const path=track.preview??track.paths?.[0]??track.points
  const lengths=pathLength(path)
  const meters=track.points.map((p,i)=>{
    if(i===track.points.length-1)return lengths.at(-1)
    return lengths[path.findIndex(q=>distance(p,q)<.001)]
  })
  const end=meters.length-1
  const result=[]
  for(const ratio of [1/3,2/3]){
    const first=(result.at(-1)??0)+1,last=end-2+result.length
    const error=i=>Math.abs(meters[i]-ratio*meters[end])
    let gate=first
    for(let i=first+1;i<=last;i++)if(error(i)<error(gate))gate=i
    result.push(gate)
  }
  return [...result,end]
}
export function starsFor(track,ms,contact){
  return ms<=track.targets[1]*1000&&(!contact||track.id==='morning'||track.bike)?3:
    ms<=track.targets[0]*1000?2:1
}

// At the fork use the branch the rider is actually on. Before the split
// both routes use the same gates. Extra vertices only steer the arrows.
function branch(p,paths,points,next,radius){
  const from=points[next-1],to=points[next]
  // A gate can score several metres before the turn. Keep the incoming
  // road in the search until the player rounds the corner.
  const entering=next>1&&Math.hypot(p.x-from[0],p.z-from[1])<radius
  let nearest=Infinity,choice,index
  for(const path of paths){
    const start=path.indexOf(entering?points[next-2]:from),end=path.indexOf(to,start+1)
    for(let i=start+1;i<=end;i++){
      const [x,z]=path[i-1],[u,v]=path[i],dx=u-x,dz=v-z
      const t=Math.min(1,Math.max(0,((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz||1)))
      const off=Math.hypot(p.x-x-dx*t,p.z-z-dz*t)
      if(off<nearest){
        choice=path
        index=t===1&&i<end?i+1:i
        nearest=off
      }
    }
  }
  return choice.slice(index)
}

export function raceGuide(track,onGate){
  const {points,radius,paths}=track
  const lines=paths??[track.preview??points]
  let next=1
  return {...raceStart(track),onGate,free:!!track.stops,
    get fork(){return paths&&next<=2?paths.map(path=>path.slice(1,4)):null},
    nextPath(p){
      while(next<points.length){
        const [x,z,height]=points[next]
        if(Math.hypot(p.x-x,p.z-z)>=radius)break
        if(height!=null&&Math.abs(p.ground-height)>2.5)break
        onGate(p)
        next++
      }
      if(next===points.length)return []
      if(track.stops){
        const path=routeTo(p.x,p.z,track.stops[next],p.ground,true)
        if(path.length>1)path.shift()
        return path
      }
      return branch(p,lines,points,next,radius)
    }
  }
}

// A bend on a continuous arc needs a single warning, not a new cue on each
// short piece of road. Ignore heading changes at the player's own position.
export function upcoming(p,path,last='终点'){
  if(!p||!path?.length)return ''
  let a=[p.x,p.z],meters=0
  for(let i=0;i<path.length;i++){
    const b=path[i],c=path[i+1]
    meters+=distance(a,b)
    if(meters>115)return ''
    if(!c)return last+' '+Math.round(meters)+' m'
    const dx=b[0]-a[0],dz=b[1]-a[1],u=c[0]-b[0],v=c[1]-b[1]
    const angle=Math.atan2(dx*v-dz*u,dx*u+dz*v)
    if(Math.abs(angle)>.76)return (angle>0?'右转 ':'左转 ')+Math.round(meters)+' m'
    a=b
  }
  return ''
}
