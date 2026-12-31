import {lobbyBack,stairCentre,liftCentre,shaftHalf} from './computerPlan.js'
import {buildThirdFlights} from './thirdFlights.js'

// Both offsets are measured down from the finished floor. The end
// glazing and lobby returns use these same edges to meet the slab.
export const gallerySlab={top:.012,bottom:.4}

// X is absolute, Z is measured from the centreline of each building.
// 工一 already has a garden and upper galleries west of the halfway mark.
export function labWells({eng,first,office,highBay,west,east,core}){
  if(highBay)return []
  if(office)return [[core+6,east-5,-5.24,5.24]]
  const half=eng?4.45:3.35
  const eastWell=[core+8,east-6,-half,half]
  return first?[eastWell]:[[west+6,core-8,-half,half],eastWell]
}

const limestone=0xe0dacf,steel=0x8a999d,trim=0xeaeae2
function guard({box},[left,right,north,south],z,y){
  // Each side contributes its starting corner post. The light fascia
  // hides the joins between the landing and the two longitudinal slabs.
  function side(x,v,dx,dz){
    const w=Math.abs(dx),d=Math.abs(dz),count=Math.ceil((w+d)/2.2)
    function bar(color,h,height,depth){
      box(color,x+dx/2,y+h,z+v+dz/2,w||depth,height,d||depth)
    }
    bar(trim,-.18,.4,.09)
    bar(steel,.047,.07,.086)
    for(const h of [.33,.58,.83])bar(0xc7ceca,h,.047,.048)
    bar(trim,1.08,.073,.086)
    for(let i=0;i<count;i++)box(steel,x+dx*i/count,y+.54,z+v+dz*i/count,.081,1.08,.081)
  }
  side(left,north,right-left,0)
  side(right,north,0,south-north)
  side(right,south,left-right,0)
  side(left,south,0,north-south)
}

export function buildLabSlabs(k,b,tile){
  const {west,east,z,core,first,office,wall,levels}=b
  if(b.key==='工三')buildThirdFlights(k)
  const wells=labWells(b),front=core-4
  const openings=first?wells:[...wells,
    [front,front+7.55,stairCentre-shaftHalf,stairCentre+shaftHalf],
    [front,front+4,liftCentre-shaftHalf,liftCentre+shaftHalf]]
  // The west hall in 工一 reaches 0.5 m into the adjoining corridor.
  const start=first?lobbyBack:west
  const cuts=[...new Set([start,east,...openings.flatMap(([l,r])=>[l,r])])].sort((a,b)=>a-b)
  for(const [i,{y,rear}] of levels.entries()){
    // The main podium and outer wing slabs are already in engineeringQuad.
    // The three research buildings have only a shell around their rooms.
    if(!i&&!office)continue
    const half=office?rear:wall
    function slab(l,r,a,c){
      const x=(l+r)/2,v=z+(a+c)/2
      const {top,bottom}=gallerySlab
      k.box(limestone,x,y-(top+bottom)/2,v,r-l,bottom-top,c-a)
      tile(0xbbb7ac,x,y,v,r-l,c-a)
    }
    if(!i){
      slab(start,east,-half,half)
      continue
    }
    // Split at every X edge. Where both shafts share a slice, retain
    // the narrow connecting aisle between the stairs and the lift.
    for(let j=1;j<cuts.length;j++){
      const l=cuts[j-1],r=cuts[j]
      let v=-half
      for(const [a,c,low,high] of openings){
        if(l>=c||r<=a)continue
        slab(l,r,v,low)
        v=high
      }
      slab(l,r,v,half)
    }
    for(const well of wells)guard(k,well,z,y)
  }
}
