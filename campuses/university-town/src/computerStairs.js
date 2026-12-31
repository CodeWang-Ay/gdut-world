import {computerAxis,computerFloors,coreFront,courtStart,stairCentre,shaftHalf} from './computerPlan.js'
import {switchHeight,descendSwitchback} from './hallSwitchback.js'

// Face east from the entrance. In the switchback frame +x is the left
// (north) flight and +z leads out of the stairs onto the lobby floor.
const width=shaftHalf*2,run=5.65
export function hallStairs(front,axis,floors,length=7.55){
  const centre=axis+stairCentre,landing=length-run
  const flights=floors.slice(1).map((top,i)=>{
    const base=floors[i]
    return {base,top,mid:(base+top)/2,x:0,z:-length,w:width,foot:0,
      bend:-run,turnZ:-run-landing/2,run}
  })
  const plan={coreFront:front,centre,length,landing,flights,floors}
  return {
    stairHeight:(x,z,h,r)=>heightAt(plan,x,z,h,r),
    descend:p=>descent(plan,p),
    build:k=>buildStairs(plan,k)
  }
}
export const {stairHeight:computerStairHeight,descend:descendComputerStairs,build:buildComputerStairs}=
  hallStairs(coreFront,computerAxis,computerFloors,courtStart-.1-coreFront)

function heightAt({centre,coreFront,floors,length,flights},x,z,prev,r=.235){
  const u=centre-z,v=coreFront-x
  if(prev<floors[0]-.22||v>r+.12||v< -length-r-.1||Math.abs(u)>=width/2+r+.09)return
  // Both the incoming and outgoing flight can meet this floor. The
  // unused half at the very top and bottom has no walkable surface.
  for(const flight of flights){
    if(prev<flight.base-.22||prev>flight.top+.22)continue
    const y=switchHeight(flight,u,v,prev,r)
    if(y===undefined){
      const floor=u>0?flight.base:flight.top
      return Math.abs(floor-prev)<.22?floor:null
    }
    if(y!==null)return y
  }
  return null
}

function descent({centre,coreFront,flights},{x,z,ground}){
  const approach=coreFront-1.5,upper=centre+width/4,lower=centre-width/4
  const path=[]
  for(let i=flights.length-1;i>=0;i--){
    const s=flights[i]
    if(ground<=s.base+.0001)continue
    const onFlight=ground<s.top-.0001
    if(!onFlight&&(path.length||Math.abs(z-upper)>.62)){
      if(!path.length&&x>approach+.55)path.push([approach,z,s.top])
      path.push([approach,upper,s.top])
    }
    // Once aligned with the second half, route straight down it. Repeated
    // replanning must not pull the walker back to the middle of the turn.
    if(onFlight&&z<centre-.4&&x>=coreFront+run){
      path.push([coreFront+run,lower,s.mid],[coreFront,lower,s.base],[approach,lower,s.base])
      continue
    }
    const route=onFlight?descendSwitchback(s,centre-z,coreFront-x,ground):
      descendSwitchback(s,-width/4,0,s.top)
    for(const [u,v,y] of route)path.push([v>0?approach:coreFront-v,centre-u,y])
  }
  return path
}

function buildStairs({centre,coreFront,floors,length,landing,flights},k){
  const {box,line}=k
  const edge=coreFront+length,turn=coreFront+run,midX=(coreFront+turn)/2
  const stone=0xc9c2b6,cream=0xe1dbcc,silver=0xe8e8df,steel=0xa3aaab
  const north=centre-width/2+.09,south=centre+width/2-.09
  function rail(x,z,a,b,y,h=y){
    for(const dy of [.37,.6,.82,1.06])
      line(dy===1.06?silver:0xd3d4d0,[x,y+dy,z],[a,h+dy,b],dy===1.06?.045:.027)
    const n=Math.ceil(Math.hypot(a-x,b-z)/1.65)
    for(let i=0;i<=n;i++){
      const t=i/n,u=x+(a-x)*t,v=z+(b-z)*t,w=y+(h-y)*t
      line(steel,[u,w-.08,v],[u,w+1.06,v],.039)
    }
  }
  for(const {base,top,mid} of flights){
    const rise=mid-base,count=Math.ceil(rise/.178),tread=run/count
    box(cream,turn+landing/2,mid-.17,centre,landing,.34,width)
    rail(edge-.09,north,edge-.09,south,mid)
    for(const side of [-1,1]){
      const z=centre+side*width/4,y=side<0?base:top,outer=side<0?north:south
      // Shear the stringer vertically so it ends flush at both landings.
      box(cream,midX,(mid+y)/2-.257,z,width/2-.018,.34,run,Math.PI/2,0,0,mid-y)
      for(let i=0;i<count;i++){
        const x=coreFront+(i+.5)*tread,h=y+(mid-y)*(i+.5)/count
        box(stone,x,h-.11,z,tread+.001,.22,width/2-.018)
        box(0xdcd7cd,x,h+.004,z,tread-.008,.013,width/2-.026)
        const stripe=i===0&&side<0
        box(stripe?0xf1cf50:0x908e85,x+side*(tread/2-.046),h+.014,z,
          stripe?.081:.026,.01,width/2-.22)
      }
      rail(coreFront,outer,turn,outer,y,mid)
      rail(coreFront,centre+side*.068,turn,centre+side*.068,y,mid)
      rail(turn,outer,edge-.09,outer,mid)
      // Protect the gallery alongside the opening at the level above.
      const rim=centre+side*(width/2+.05)
      rail(coreFront,rim,edge,rim,top)
    }
    rail(edge,north,edge,south,top)
  }
  rail(coreFront,north,coreFront,centre,floors.at(-1))
}
