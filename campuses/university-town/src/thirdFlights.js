import {secondFloor} from './thirdGallery.js'
import {labBuildings} from './labPlan.js'

// The level passage on the right skirts the stair down to 1F.
const building=labBuildings.find(b=>b.key==='工三')
const {west,z}=building,count=14,run=count*.29
const resume=west+3.4,landing=resume-1.24,start=landing-run,foot=resume+run
const passage=west-2.8,side=2.55,end=foot+2.19
// Allow another metre of descent before the 2F slab covers the stair.
const cover=resume+1
export const thirdFlights={z,start,landing,resume,foot,end,passage,west,side,cover}

const half=secondFloor/2
const slope=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)))
const down=x=>half*(2-slope(x,start,landing)-slope(x,resume,foot))

// At the same X/Z a visitor can be on 2F or under it. Match the
// approaching height before handing the upper aisle back to labWalk.
export function thirdFlightHeight(x,v,h,r){
  const dz=v-z,d=Math.abs(dz)
  if(x<passage-.48||x>end+.25||h>secondFloor+.23||d>building.wall)return
  if(h>=secondFloor-.23){
    if(Math.abs(dz-side)<=.73-r&&x<=west+.52)return secondFloor
    if(x<passage)return
    if(x>start+.46||d>1.75){
      if(x<west+.24+r||x<cover+.15+r&&d<1.75+r)return null
      return
    }
  }
  if(x<passage||d>1.75||h===0&&x<foot-.46)return
  if(d>1.41-r||x>end-.085-r)return null
  const y=down(x)
  return Math.abs(y-h)<.23?y:null
}

export function thirdFlightExit({x,z:v,ground:h}){
  if(!Number.isFinite(thirdFlightHeight(x,v,h,0)))return
  if(v>z+1.75)return [[passage-1.95,z+side,secondFloor]]
  const path=[]
  for(const u of [foot,resume,landing,start])if(x>u)path.push([u,z,down(u)])
  path.push([passage-.6,z,secondFloor])
  return path
}

export function buildThirdFlights({box,line,sign}){
  function runSteps(a,b){
    const tread=(b-a)/count
    for(let i=0;i<count;i++){
      const x=a+tread*(i+.5),y=down(x)
      box(0x615142,x,y-.105,z,tread+.001,.21,3.23)
      box(i===0||i===count-1?0xe8b839:0xaba28b,x+tread/2-.045,y+.005,z,.054,.01,3.13)
    }
    rail(a,b,4)
  }
  function rail(a,b,n){
    for(const s of [-1,1]){
      const v=z+1.49*s
      for(const dy of [.33,.58,.78,1.035]){
        line(dy>1?0xe5dfcc:0xa8aaa1,[a,down(a)+dy,v],[b,down(b)+dy,v],dy>1?.041:.019)
      }
      for(let i=0;i<=n;i++){
        const u=a+(b-a)*i/n
        box(0x847f71,u,down(u)+.465,v,.055,1.117,.055)
      }
    }
  }

  runSteps(start,landing)
  runSteps(resume,foot)
  // The bridge already supplies the top landing.
  rail(passage,start,1)
  rail(landing,resume,1)
  for(const [a,b,y] of [[landing,resume,half],[foot,end,0]]){
    box(0xa89177,(a+b)/2,y-.0755,z,b-a,.151,3.28)
  }
  box(0xe8b839,start-.066,secondFloor+.006,z,.061,.012,2.86)
  // Close the shaft below the deck and guard the exposed opening.
  const span=end-start
  for(const s of [-1,1]){
    const v=z+s*1.685
    box(0x826f58,(start+end)/2,secondFloor/2,v,span,secondFloor,.101)
    box(0x514536,(west+cover)/2,secondFloor+.56,v,cover-west,1.15,.11)
    box(0xddd9c6,(west+cover)/2,secondFloor+1.16,v,cover-west,.057,.145)
    box(0x493c31,(resume+end)/2,3.585,z+s*1.627,end-resume,.062,.036)
    box(0x564939,(foot+end)/2,.105,z+s*1.61,end-foot,.221,.054)
    for(const a of [start,resume]){
      const dy=down(a)
      line(0x554533,[a,dy+.09,z+s*1.611],[a+run,dy-half+.09,z+s*1.611],.067)
    }
  }
  box(0x514536,cover,secondFloor+.56,z,.11,1.15,3.47)
  box(0xddd9c6,cover,secondFloor+1.16,z,.145,.057,3.52)
  for(const u of [foot-.34,end-1.2]){
    const y=secondFloor-.725
    box(0x927c60,u,y,z,.19,.081,1.38)
    box(0xfff2c8,u,y-.048,z,.12,.028,1.31)
  }
  // Dark aluminium around the glazing at the foot of the stairs.
  box(0x463b2a,end,secondFloor/2,z,.12,secondFloor,3.39)
  for(const s of [-1,1]){
    box(0x182427,end-.078,1.477,z+s*.776,.069,2.93,1.55)
    for(const y of [.72,2.136])box(y>1?0xb8c7c4:0x566e70,end-.123,y,z+s*.776,.024,1.335,1.445)
    box(0xa6aea3,end-.19,1.322,z+s*.128,.043,.608,.044)
    box(0x151f1f,end-.09,3.66,z+s*.776,.065,.81,1.55)
    box(0x869c99,end-.126,3.66,z+s*.776,.018,.71,1.44)
    box(0xbfd2cb,end-.139,3.81,z+s*.776,.01,.27,1.44)
  }
  box(0x9d2922,end-.154,1.435,z,.031,.133,3.05)
  sign(end-.12,3.28,z,1.25,.31,-Math.PI/2,'工三 · 1F','','#253732','#fff1d8')
}
