// Metres in the full-campus scene. X runs east and Z runs south.
import {palmWalk,shoreLevel} from './libraryGardenPlan.js'

export const SPORTS_Y=4.2
export const forkSign={x:787,z:741,yaw:-1.26}
// Control points along the oblique avenue from the fork to the library.
// Both the road network and the foot of the bank follow these coordinates.
export const forestLane={
  lawn:[830,699],shoulder:[850,684],rise:[868,676],
  canopy:[937,652.2],mini:[953,649],libTurn:[969,647]
}
const forestEdge=Object.values(forestLane)
function forestZ(x){
  for(let i=1;i<forestEdge.length;i++){
    const [u,v]=forestEdge[i]
    if(x>u)continue
    const [a,b]=forestEdge[i-1]
    return b+(v-b)*(x-a)/(u-a)
  }
  return forestLane.libTurn[1]
}
// A follows the trees on the west. A narrow northern pair of courts,
// four central courts and the southern row all share a straight east fence.
export const aPitch=19
const east=922
export const aRows=[[2,696,726],[4,726,758],[3,758,788]]
  .map(([count,n,s])=>[east-count*aPitch,east,n,s])

// West, east, north, south. The last row and the track share the same
// straight perimeter behind the shelter, with a single T-junction.
const [trackWest,,,trackNorth]=aRows[2]
export const sportBounds={
  b:[677,777,621,718],c:[587,667,621,699],
  a:[aRows[1][0],east,aRows[0][2],trackNorth], mini:[east,986,690,trackNorth],
  south:[trackWest,986,trackNorth,967], north:[680,790.75,453,611]
}

// The west stand has a separate floor profile. The level field goes
// from its front aisle to the east fence, just short of the pavement.
const fieldWest=710.5,fieldEast=sportBounds.north[1]
export const northField=[(fieldWest+fieldEast)/2,532,fieldEast-fieldWest,157,'田径场']

// Keep the sliding gate and the drink station under the eaves.
export const trackRoof={west:trackWest,north:trackNorth,
  width:27,depth:16.8,eave:4.72,rise:1.15}

export function sportRect(key,label){
  const [w,e,n,s]=sportBounds[key]
  return [(w+e)/2,(n+s)/2,e-w,s-n,label]
}
// The courts sit on two lower terraces. Runs are measured from the edge
// to the foot of each approach, west/east/north/south. The shared lane
// has just enough depth for five or six treads outside each side gate.
export const courtBanks=[
  // B extends farther behind the north baskets. Keep the east and west
  // entries on the existing cross aisle, aligned with the street.
  {key:'b',height:1.08,axisZ:677,runs:[1.8,12.7,4.1,11.2]},
  {key:'c',height:.84,runs:[8.7,1.8,4.1,9]}
].map(bank=>{
  const [w,e,n,s]=sportBounds[bank.key],x=(w+e)/2,z=bank.axisZ??(n+s)/2
  // The extra pool-side entrance is on the west return, past the incline.
  // Keep the north fence intact and the original west gate on the aisle.
  const gates=bank.key==='b'?{west:z,east:z,north:w+5.5,south:x}:{west:z,westPool:n+3.6,east:z-15.5,south:x}
  return {...bank,axisZ:z,gates}
})
export const [bBank,cBank]=courtBanks
const lower=(x,z)=>x>=578&&x<=790&&z>=616&&z<=730
export const inHill=(x,z)=>lower(x,z)||x>=830&&x<=1011&&z>=656&&z<=997
const within=([w,e,n,s],x,z,r)=>x>=w-r&&x<=e+r&&z>=n-r&&z<=s+r
export const atSport=(key,x,z,r=0)=>key==='a'?
  aRows.some(row=>within(row,x,z,r)):within(sportBounds[key],x,z,r)
export function sportsName(x,z){
  if(atSport('b',x,z))return 'B 区篮球场'
  if(atSport('c',x,z))return 'C 区篮球场'
  if(x>841&&x<hillGates.west[0]&&Math.abs(z-hillGates.west[1])<3.1)return 'A 区 · 西南门台阶'
  if(x>hillGates.east[0]&&x<=eastStair.x&&Math.abs(z-eastStair.z)<eastStair.width/2)return '南田径场 · 东门台阶'
  if(atSport('a',x,z))return 'A 区篮球场'
  if(atSport('mini',x,z))return '小足球场'
  if(atSport('south',x,z))return '南田径场'
  if(x>910&&x<990&&z>=684&&z<690)return '体育区 · 北侧平台'
}

// Local positive u climbs the stairs. The centre landing is level.
export const steps=13,run=4.16,landing=1.3,flight=2*run+landing
// The east gate sits just south of the shared fence with the small pitch.
export const hillGates={a:[915,696],mini:[929,690],south:[885,trackNorth],west:[trackWest,781],
  east:[sportBounds.south[1],sportBounds.south[2]+7.5]}
export const eastStair={x:997.5,z:hillGates.east[1],dx:-1,dz:0,width:6.2}
export const eastApproach=[hillGates.east,[eastStair.x+1,eastStair.z],palmWalk.at(-1)]
export const entrances=[{x:922,z:675,dx:0,dz:1,width:6.2},
  {x:851,z:hillGates.west[1],dx:1,dz:0,width:6.2},eastStair]
export const westApproach=[[842,hillGates.west[1]],[entrances[1].x,hillGates.west[1]],
  [861,hillGates.west[1]],hillGates.west]
export const westGateSpot={area:'campus',label:'A 区西南门',x:hillGates.west[0]+8,z:hillGates.west[1],
  ground:SPORTS_Y,yaw:Math.PI/2,pitch:.07}
const clamp=t=>Math.max(0,Math.min(1,t))
const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
export const stairY=u=>SPORTS_Y/2*(clamp(u/run)+clamp((u-run-landing)/run))

// The narrow shoulder beside the library widens along the southern woods.
// Blend each flight into the bank so its landings also meet the grass.
export function hillHeight(x,z){
  if(!inHill(x,z))return 0
  if(lower(x,z)){
    const {key,height,runs:[left,right,front,back]}=courtBanks[x>672?0:1]
    const [w,e,n,s]=sportBounds[key]
    // Follow the slanted boundary road at the southwest corners. The
    // gate centre lines keep constant grades all the way to the top.
    const limit=704.5+(x-570)*.21-7.35
    const diagonal=745.6-(x-766)*.69-8.9
    const service=x<672?(668.54-(z-704)*7/20.4-x)/1.5:1
    return height*clamp(Math.min(1+(x-w)/left,1+(e-x)/right,1+(z-n)/front,
      1+(s-z)/back,(limit-z)/Math.max(.85,limit-s),(diagonal-z)/9,service))
  }
  const turn=ease((z-791)/34)
  const wing=ease((z-708)/15)*ease((773-z)/14)
  const west=856.9+(trackWest-2.6-856.9)*turn-14.1*wing
  const east=997.2+12.48*ease((z-798)/52)
  const foot=848.15-14.1*wing+turn*(2.25+1.9*Math.sin(z*.068))
  const north=684.55+8.25*ease((911-x)/21)
  const shoulder=Math.max(659+2.12*Math.sin(x*.096),forestZ(x)+8.95)
  const base=991+2.75*Math.sin(x*.124)
  // Taper the southwest corner before the diagonal road to the lake bridge.
  const diagonal=977+(x-838)*91/108
  const slope=Math.min(
    (diagonal-11-z)/12,
    (x-foot)/(west-foot),(east-x)/(east-988.6),
    (z-shoulder)/Math.max(5,north-shoulder),(base-z)/(base-969.55)
  )
  const grass=SPORTS_Y*(clamp(slope)*.58+ease(slope)*.42)
  for(const {x:u,z:v,dx,dz,width} of entrances){
    const side=Math.abs((z-v)*dx-(x-u)*dz)-width/2
    if(side>=5)continue
    const t=(x-u)*dx+(z-v)*dz
    if(t< -25||t>flight+1.5)continue
    const blend=ease((side-.35)/4.65)
    return grass*blend+stairY(t)*(1-blend)
  }
  return Math.max(grass,shoreLevel(x,z))
}
