// Metres from the centre of the south entrance. North is -Z.
export const first=1.2, second=6.22
// The three dark steps come in diagonally from the bike bays. The two
// upper flights meet this walk along the axes of the building.
export const kfcSteps={
  paving:.106,landing:.54,back:1.24,bend:24.1,turn:-3.95,outer:29.95,
  low:{top:0,foot:1.08,count:3,width:5.76,angle:Math.PI/6,x:21.82},
  left:{top:12,foot:13.9,count:5,edge:4.24},
  right:{top:-7.4,foot:-5.5,count:5,edge:26.1},
  bays:12
}
const {low,left,right,landing:walkLevel,paving,back,bend,turn,outer}=kfcSteps
const cos=Math.cos(low.angle),sin=Math.sin(low.angle),lowZ=back-low.foot*sin
// Local origin is the upper corner by the bikes. Run goes downhill.
export function lowerStepPoint(run,across){
  return [low.x+run*cos-across*sin,lowZ+run*sin+across*cos]
}
const [,front]=lowerStepPoint(0,low.width)
// Use the same tread boundaries for foot placement and the stone meshes.
export function treadHeight(flight,i){
  const base=flight===low?paving:walkLevel,top=flight===low?walkLevel:first
  return base+(top-base)*(i+1)/flight.count
}
function treadAt(flight,t){
  const i=Math.floor((flight.foot-t)*flight.count/(flight.foot-flight.top))
  return treadHeight(flight,Math.min(flight.count-1,i))
}
function cornerHeight(x,z){
  if(x<left.foot)return z>=0&&z<=left.edge?treadAt(left,x):0
  const dx=x-low.x,dz=z-lowZ
  const run=dx*cos+dz*sin,across=dz*cos-dx*sin
  if(run>=0&&run<=low.foot&&across>=0&&across<=low.width)return treadAt(low,run)
  if(run<0&&z>=0&&z<=front)return walkLevel
  if(x>=right.edge&&z<=right.foot)return z<=right.top?first:treadAt(right,z)
  const edge=x<bend?back:back+(turn-back)*(x-bend)/(outer-bend)
  if(x>15&&z<=edge&&z>=right.top&&(across<=0||run<0))return walkLevel
  return 0
}
// West edge, east edge and north setback of each kitchen bay.
export const kitchenBays=[[-30,12,-33],[12,18,-27],[18,23,-22.5]]
export const inside=(x,z)=>x>=-30&&x<=27&&z<=0&&(z>=-19.2||kitchenBays.some(([a,b,n])=>x>=a&&x<=b&&z>=n))&&
  (x<=15||z<=-12||Math.hypot(x-15,z+12)<=12)
// West entrance, looking north from East 8. All lanes climb along -Z.
// X orders the lanes from the supermarket to the main dining entrance.
export const arcade={
  west:-24,divider:-22.2,split:-20.4,east:-18,
  start:6.5,landing:5.3,foot:4.35,top:-5.05,exit:-6.35
}
const {west,divider,split,east,foot,top}=arcade
export const boarding=.45
export const belts=[(west+divider)/2,(divider+split)/2]
export const stairLane=(split+east)/2
export const beltSpeed=1.32
export const onFlight=(x,z)=>x>=west&&x<=east&&z<=arcade.start&&z>=top
export const onLanding=(x,z)=>x>=west&&x<=east&&z<top&&z>=arcade.exit
export const beltDirection=(x,z)=>z<=foot&&z>=top&&x>west&&x<split?(x<divider?-1:1):0
export function flightHeight(z){
  if(z>=arcade.landing)return boarding*(arcade.start-z)/(arcade.start-arcade.landing)
  if(z>=foot)return boarding
  return boarding+(second-boarding)*(foot-z)/(foot-top)
}
export const stair={x:-4.8,width:3.4,start:-3.9,run:4.5,landing:1.5,steps:15}
const {x:cx,width,start,run,landing}=stair
stair.end=start-2*run-landing
const {end}=stair
export const rise=(second-first)/2
export const onStair=(x,z)=>Math.abs(x-cx)<width/2&&z<start&&z>end
// Leave a straight aisle beyond the up escalator and keep the landing clear.
const tableColumns=[-27,-24.5,-21,-18,-14,-11,-7.9,3.8,5.85,7.9,11,14,18,21,24]
export const tables=tableColumns.flatMap(x=>[-1.39,-5.1,-9.51,-13.45]
  .filter(z=>z!==-1.39||Math.abs(x)>=7.9&&x<=14)
  .filter(z=>inside(x+1.4,z+1.24)&&!(x+.92>=west&&x-.92<=east&&z+.975>=arcade.exit)).map(z=>[x,z]))
// Stagger the last pair of tables to follow the curved shop window.
tables.push([17.45,-2.36],[19.92,-3.04])
export const supports=[-24,-16,-8,8,16,24].flatMap(x=>(x===24?[-15.55]:[-7.32,-15.55]).map(z=>[x,z]))
supports.push([19,-1.55])
// Folded glass leaves and sidelight of the upper entry only.
const upperEntry=[[-23.65,-23.42,-7.43,-6.29],[-18.58,-18.42,-7.43,-6.29],[-18.58,-16.34,-7.43,-7.21]]
export const furniture=[
  ...tables.map(([x,z])=>[x-.92,x+.92,z-.975,z+.975]),
  ...supports.map(([x,z])=>[x-.4,x+.4,z-.4,z+.4]),
  [-30,27,-19.635,-17.925],[-11,11,-18.9,-17.1]
]

const clamp=t=>Math.max(0,Math.min(1,t))
export function heightAt(x,z,previous=first){
  if(onFlight(x,z))return flightHeight(z)
  if(inside(x,z)){
    if(onStair(x,z)){
      const t=start-z
      return first+rise*(clamp(t/run)+clamp((t-run-landing)/run))
    }
    return previous>first+rise?second:first
  }
  if(x>left.top&&x<=outer&&z>=-12&&z<6.5)return cornerHeight(x,z)
  if(x< -30||x>left.top||z<0||z>=6.5)return 0
  if(x< -27)return first*(x+30)/3
  if(x< -12||x>9)return first
  return first*Math.min(1,(6.5-z)/3.2)
}

export function stairBlocked(x,z,previous,r=.216){
  const upper=previous>first+rise
  if(x>west-r&&x<east+r&&z<=arcade.start&&z>=top){
    if(x<west+r+.08||x>east-r-.08)return true
    return z<=foot&&(Math.abs(x-split)<r+.09||Math.abs(x-divider)<r+.09)
  }
  // The upper opening has a solid back at ground level.
  if(!upper&&z<top&&z>top-r-.12&&x>west-r&&x<east+r)return true
  if(upper&&z>-.125-r)return true
  if(upper&&x>25&&z>=-12&&Math.hypot(x-15,z+12)>12-r)return true
  if(upper&&upperEntry.some(([a,b,c,d])=>x>a-r&&x<b+r&&z>c-r&&z<d+r))return true
  const dx=Math.abs(x-cx)
  if(dx>width/2+r+.08||z<end-r-.08||z>start+r+.08)return false
  // The open ends are opposite each other on the two storeys.
  if(dx>=width/2-r-.08)return true
  return previous>first+rise?z>start-r-.08:z<end+r+.08
}

// The two floors share the tables, columns and serving line. Trace a way
// through the aisles to the foot of the main entrance or the stair head.
// Compute each reverse field lazily, only when the player requests a route.
export function canteenExit(colliders){
  const boxes=[...colliders,[west-.08,east+.08,top-.1,arcade.start],[cx-width/2-.08,cx+width/2+.08,end-.08,start+.08]]
  const upperBoxes=[...boxes,...upperEntry]
  function clear(x,z,u,v,r,upper){
    for(const [a,b,c,d] of upper?upperBoxes:boxes){
      if(Math.max(x,u)<=a-r||Math.min(x,u)>=b+r||Math.max(z,v)<=c-r||Math.min(z,v)>=d+r)continue
      if(x===u||z===v)return false
      const i=(a-r-x)/(u-x),j=(b+r-x)/(u-x),k=(c-r-z)/(v-z),l=(d+r-z)/(v-z)
      if(Math.max(Math.min(i,j),Math.min(k,l))<Math.min(Math.max(i,j),Math.max(k,l)))return false
    }
    return true
  }
  const fields=[]
  function field(upper){
    const list=[{x:upper?-5:0,z:upper?-15.5:-2.5,next:null}]
    const seen=new Set([2*list[0].x-256*list[0].z])
    for(const next of list)for(const [dx,dz] of [[0,1],[1,0],[-1,0],[0,-1]]){
      const x=next.x+.5*dx,z=next.z+.5*dz
      const id=2*x-256*z
      if(x< -29.5||x>26.5||z< -17.5||z>-.5||seen.has(id))continue
      seen.add(id)
      if(clear(x,z,x,z,.31,upper))list.push({x,z,next})
    }
    return list
  }
  const porch=[[0,3.3,first],[0,6.5,0],[0,7.5,0]]
  return (x,z,ground)=>{
    if(onFlight(x,z)||(ground===second&&onLanding(x,z))){
      // Riders already going up must clear the handrails before turning back.
      const up=beltDirection(x,z)<0
      const fromTop=up||z<top
      const lane=fromTop?stairLane:x
      const route=[]
      if(up)route.push([x,top,second],[x,arcade.exit,second])
      if(fromTop)route.push([lane,arcade.exit,second],[lane,top,second])
      for(const v of [foot,arcade.landing,arcade.start])if(v>z)route.push([lane,v,flightHeight(v)])
      return [...route,[lane,7.5,0]]
    }
    if(z>0||x< -30||x>27||z< -18||ground<first-.01)return null
    const route=[]
    if(!onStair(x,z)){
      const upper=+(ground>first+rise),y=upper?second:first
      if(!upper&&Math.abs(x)<2.5&&z>=-2.65)return porch
      const nodes=fields[upper]??=field(upper)
      let best=null,d=Infinity
      for(const n of nodes){
        const dist=(x-n.x)**2+(z-n.z)**2
        if(dist<d&&clear(x,z,n.x,n.z,.216,upper)){d=dist;best=n}
      }
      // Keep descending once the player has reached the head of the stair.
      if(upper&&Math.abs(x-cx)<1.2&&z>=end-1.2&&z<=end)best=null
      while(best){
        while(best.next&&clear(x,z,best.next.x,best.next.z,.275,upper))best=best.next
        x=best.x;z=best.z
        route.push([x,z,y])
        best=best.next
      }
      if(!upper)return [...route,...porch]
      route.push([cx,end,second])
    }
    for(const t of [run+landing,run,0]){
      if(start-t>z+.01)route.push([cx,start-t,first+rise*(t?1:0)])
    }
    return [...route,[cx,-2.5,first],[0,-2.5,first],...porch]
  }
}
