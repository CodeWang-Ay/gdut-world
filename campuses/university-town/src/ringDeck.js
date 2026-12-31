import {onGymBridge} from './gymPark.js'
// The park entrance joins at grade. The flyover starts east of it.
export const parkT={x:773,west:753,east:793,cross:758}
// Finish the descent one section earlier so the north parapet ends
// before the outside lane of the widened 广工一路.
export const eastApron=1343
const knots=[[483,366,0],[613,371.2,0],[638,372.97,0],[723,379,0],[798,383,0],[883,386,7.6],
  [1000,386,7.6],[1093,385,7.6],[1176,376,7.6],[1263,362.2,7.6],
  [1303,344.2,5.8],[eastApron,313,0],[1348,309,0],[1358,301,0]]
const first=knots[0][0],last=knots.at(-1)[0],step=5
const clamp=(x,l,r)=>Math.max(l,Math.min(x,r))
const slope=i=>{
  const l=knots[Math.max(i-1,0)],r=knots[Math.min(i+1,knots.length-1)]
  return (r[1]-l[1])/(r[0]-l[0])
}

export function deckAt(x){
  if(x<first||x>last)return null
  const i=knots.findIndex(p=>p[0]>=x)
  if(i===0)return {z:knots[0][1],y:.09}
  const [a,b,h]=knots[i-1],[u,v,y]=knots[i],t=(x-a)/(u-a)
  const z=b+(v-b)*t*t*(3-2*t)+(u-a)*t*(1-t)*(slope(i-1)*(1-t)-slope(i)*t)
  return {z,y:h+(y-h)*t+.09}
}

// For the raised route, +offset runs along the eastbound carriageway.
export function ringPoint(x,offset=0){
  const {z,y}=deckAt(x)
  if(!offset)return [x,z,y]
  const a=Math.max(first,x-.5),b=Math.min(last,x+.5)
  const dz=deckAt(b).z-deckAt(a).z,k=offset/Math.hypot(b-a,dz)
  return [x-dz*k,z+(b-a)*k,y]
}
export const deckSections=Array.from({length:(last-first)/step+1},(_,i)=>ringPoint(first+i*step))
export const ringXs=deckSections.filter(([x],i)=>x<last&&(i%2===0||x===last-10)).map(([x])=>x)
// Distances from the original route axis, which stays on the westbound deck.
export const bridgeSpans={start:973,end:1028,inner:1.65,outer:4.15,walk:16.45,edge:20.75}
// Signed cross-section offsets: north is the park, south is the gym.
export const parkRoad={start:493,end:808,left:-4.35,right:-1.75}
export const crossDistance=x=>Math.min(Math.abs(x-parkT.cross),Math.abs(x-(parkT.east-5)))
export const atParkT=x=>x>parkT.west&&x<parkT.east
export const hasRails=x=>x>=first+10&&x<eastApron

// Project against the same chords as the road surface. The southeast
// curve shifts the two edges by up to nine metres in x, so looking up
// the centre elevation at the player's x would give a false cross fall.
function surface(x,z){
  if(x<first-12||x>last+12||z<277||z>411)return
  const i=Math.floor((x-first)/step)
  let best=Infinity,hit
  for(let j=Math.max(0,i-3);j<=Math.min(deckSections.length-2,i+3);j++){
    const [a,b,y]=deckSections[j],[u,v,h]=deckSections[j+1]
    const dx=u-a,dz=v-b
    const projection=((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)
    if(j===0&&projection<-.01||j===deckSections.length-2&&projection>1.01)return
    const t=clamp(projection,0,1)
    const d=(x-a-t*dx)**2+(z-b-t*dz)**2
    if(d>=best)continue
    best=d
    hit={x:a+t*dx,y:y+t*(h-y),side:Math.sign((z-b)*dx-(x-a)*dz)}
  }
  if(!hit)return
  hit.d=Math.sqrt(best)
  return hit
}

function bridgeEdge(s,r){
  const {start,end,inner,outer,walk,edge}=bridgeSpans
  const offset=s.side*s.d
  if(s.x<start-r||s.x>end+r)return false
  if(offset>=inner-r&&offset<=outer+r)return true
  return s.d>13.24-r&&s.d<walk+r||s.d>edge-.25-r
}

export function onRing(x,z,ground){
  if(!(ground>0))return false
  const s=surface(x,z)
  // The north edge of the level east apron overlaps 广工一路. Retain
  // its pavement height, but keep guidance on that street up to ringEast.
  if(s&&s.x>=last-10&&z<knots.at(-1)[1])return false
  if(!s||Math.abs(ground-s.y)>=.45)return false
  const {start,end,edge}=bridgeSpans
  if(s.x>=start-5&&s.x<=end+5)return s.d<edge&&!bridgeEdge(s,0)
  return s.d<13.7
}

// A number is the upper surface, null is a kerb or a low soffit.
// Undefined delegates to the existing ground-level streets and piers.
export function ringHeight(x,z,previous=0,r=.235){
  const s=surface(x,z)
  if(!s)return
  const {start,end,edge}=bridgeSpans
  if(s.x>=start-5-r&&s.x<=end+5+r&&s.d<=edge+r&&Math.abs(previous-s.y)<.45){
    if(bridgeEdge(s,r+.14))return null
    if(s.d+r>=13.24&&(s.d+r>=edge-.25||s.x<=start-4.76+r||s.x>=end+4.76-r))return null
    return s.y
  }
  if(s.d>13.7+r)return
  // An upper pedestrian must stay on the gym walkway, including at the
  // two parapets, instead of colliding with the lower road's edge.
  if(onGymBridge(x,z,previous))return
  if(!(s.x>parkT.west+r&&s.x<parkT.east-r)&&s.x>=parkRoad.start-r&&s.x<=parkRoad.end+r&&s.side*s.d>parkRoad.left-r&&s.side*s.d<parkRoad.right+r)return null
  if(Math.abs(previous-s.y)>.45)return s.y<3.8?null:undefined
  // The south kerb only has a pedestrian cut at the zebra crossing.
  const zebra=r<.6&&crossDistance(s.x)<2.5-r
  const turn=s.side<0&&Math.abs(s.x-parkT.x)<10-r
  if((zebra||turn)&&s.d>13.7)return
  if(!zebra&&!turn&&hasRails(s.x)&&s.d+r>=13.24)return null
  if(s.d>13.7)return
  return s.y
}
