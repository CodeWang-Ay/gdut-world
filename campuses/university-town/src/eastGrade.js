import {splitSites} from './eastDirectory.js'
import {PlaneGeometry} from 'three'
import {parkHeight,parkBank} from './gymPark.js'
import {crossStreetZ,courtLaneX,passageHalf,teachingNodes} from './teachingRoads.js'
import {eastNodes} from './eastRoads.js'

// Ease the first and last three metres of a rise or descent.
function ramp(d,length){
  const t=Math.min(length,Math.max(0,d))
  return (t<3?t*t/6:t>length-3?length-3-(length-t)**2/6:t-1.5)/(length-3)
}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const westTop=eastNodes.n5[1],eastTop=263
// The western spurs run between the buildings. Widen the embankment
// just inside those gaps, keeping the dorm and dining entrances level.
function westBank(x,z){
  // The East 12–13 courtyard and its gate sit at the same elevation as
  // both buildings. Start the uphill spur outside the bicycle openings.
  const entry=smooth((12-Math.abs(z-eastNodes.midWest[1]))/4)
  const edge=899+3*smooth((238-z)/10)+entry
  const road=smooth((x-edge)/(907+4*entry-edge))
  if(x>=907||z<229||z>247)return road
  const lower=smooth((9-Math.abs(z-238))/5)
  return Math.max(road,lower*smooth((x-858)/49))
}
const foot=eastNodes.n7[1]+7,mouth=eastNodes.n10[0]

// Two climbs from 东苑三横路, then two downhill legs and two downhill
// turns to the same level junction. Heights are estimated metres.
// The short side streets and verges blend back to the level entrances.
export function eastSlope(x,z){
  if(z<=foot||z>=362||x<=858||x>=1058.75)return 0
  const west=x<mouth
  const turn=smooth((z-335)/7)
  // A short runout must reach grade before the west bridge columns.
  const outer=west?westBank(x,z):ramp((1058.75-x)*3,22.5)
  if(!outer)return 0
  const corner=west?1.49:.54
  let h=0
  if(z<342){
    // Only the north street continues uphill beyond the footprint.
    // The shared courtyard must be level before both gate lintels.
    const cross=smooth((8-Math.abs(z-eastNodes.n8[1]))/4)
    if(west){
      const rise=3.02*ramp(z-foot,westTop-foot)
      const fall=(3.02-corner)*ramp(z-westTop,342-westTop)
      h=(rise-fall)*smooth((930+33*cross-x)/(12+33*cross))
    }else{
      // Clear the lamp-lined garden on the west side of East 8.
      const toe=1043.6-13.6*smooth((z-218)/26)-23*cross
      const rise=2.03*ramp(z-foot,eastTop-foot)
      const fall=1.03*ramp(z-eastTop,20)+(2.03-1.03-corner)*ramp(z-eastTop,79)
      h=(rise-fall)*smooth((x-toe)/(1046.5-toe))
    }
  }
  if(turn){
    const run=west?ramp(mouth-11-x,71):ramp(x-mouth-11,32)
    h+=(corner*run-h)*turn
  }
  // Ease the verges back to the flat ground floors of East 9 and 10.
  if(h&&z>eastNodes.n8[1]&&z<342&&x>927&&x<1033){
    for(const [cx,cz,w,d] of splitSites){
      const setback=Math.max(Math.abs(x-cx)-w/2,Math.abs(z-cz)-d/2)
      h*=smooth((setback-1)/4)
    }
  }
  return outer*h*smooth((362-z)/10)
}

// The street returns to the campus datum at 工一. The 2.1 m fall is an
// estimate. Keep both verges inside the jambs as the road enters 工四.
const crest=teachingNodes.qCross[1],toe=teachingNodes.qFirst[1]
function engineeringSlope(x,z){
  if(Math.abs(x-courtLaneX)>=47||z<=628||z>=toe)return 0
  const rise=2.1*ramp(z-628,crest-628)*(1-ramp(z-crest,toe-crest))
  const cross=smooth((665-z)/13)
  // Ease each eastbound arm down to the level courtyard. Keep the west
  // verge and the approaches inside the four halls at their original grade.
  let bank=passageHalf+40*cross
  if(x>courtLaneX)for(const mid of crossStreetZ){
    const offset=Math.abs(z-mid)
    if(offset<12)bank+=24*smooth((12-offset)/5)
  }
  return rise*smooth((bank-Math.abs(x-courtLaneX))/(bank-4.5))
}

// The park and east streets share a ground surface for terrain, actors,
// vehicles and navigation. Raised decks are resolved separately.
export function crossingHeight(x,z){
  return parkHeight(x,z)||eastSlope(x,z)||engineeringSlope(x,z)
}

// Describe the grade in the direction the player is facing. Do not label
// cross streets or the level patch between the two turns and the tunnel.
export function slopeCaption({x,z,yaw}){
  if(z>=crest&&Math.abs(x-courtLaneX)<4&&engineeringSlope(x,z)){
    const along=-Math.cos(yaw)
    return '求是路'+(Math.abs(along)<.5?'':along>0?' · 下坡':' · 上坡')
  }
  if(!eastSlope(x,z))return
  const horizontal=z>=341&&z<=352&&x>914&&x<1045
  const road=horizontal?'广工天桥入口':z<343&&Math.abs(x-911)<5?'东苑三路':
    z<343&&Math.abs(x-1050)<4?'宿舍西侧坡道':null
  if(!road)return
  const along=horizontal?-Math.sin(yaw):-Math.cos(yaw)
  if(Math.abs(along)<.5)return road
  const dx=horizontal?along:0,dz=horizontal?0:along
  const delta=eastSlope(x+dx,z+dz)-eastSlope(x-dx,z-dz)
  return road+(Math.abs(delta)<.006?'':delta>0?' · 上坡':' · 下坡')
}

// Only subdivide around the sloped areas. Clip the grid
// to each receiver so the smaller shadow plane never folds back on itself.
function grid(lo,hi,start,end){
  const axis=[lo]
  for(let i=Math.max(Math.floor(lo)+1,start);i<=end&&i<hi;i++)axis.push(i)
  axis.push(hi)
  return axis
}
export function gradedPlane(x,z,w,d){
  const xs=grid(x-w/2,x+w/2,858,1060),zs=grid(z-d/2,z+d/2,171,362)
  // Share the north-south samples with the east campus. The park lies
  // entirely within those rows. Two-metre columns suffice on its flanks.
  if(z+d/2>parkBank.north&&z-d/2<parkBank.south){
    const columns=[]
    for(let u=parkBank.west;u<=parkBank.east;u+=2)
      if(u>xs[0]&&u<xs.at(-1))columns.push(u)
    xs.splice(1,0,...columns)
  }
  // Resolve the crossing and each portal shoulder, leaving long straight
  // portions of the descent sparsely sampled.
  if(xs[0]<courtLaneX+47&&xs.at(-1)>courtLaneX-47&&zs[0]<997&&zs.at(-1)>628){
    const extend=(axis,start,end,step)=>{
      for(let a=start;a<=end;a+=step)if(a>axis[0]&&a<axis.at(-1))axis.splice(-1,0,a)
    }
    extend(xs,courtLaneX-47,courtLaneX-8,1)
    extend(xs,courtLaneX-7,courtLaneX+7,.5)
    extend(xs,courtLaneX+8,courtLaneX+47,1)
    extend(zs,628,666,1)
    for(const mid of crossStreetZ)extend(zs,mid-13,mid+13,1)
    extend(zs,994,997,1)
  }
  const g=new PlaneGeometry(w,d,xs.length-1,zs.length-1)
  const {position,uv}=g.attributes
  for(const [j,v] of zs.entries())for(const [i,u] of xs.entries()){
    const n=j*xs.length+i
    position.setXYZ(n,u-x,crossingHeight(u,v),v-z)
    uv.setXY(n,.5+(u-x)/w,.5-(v-z)/d)
  }
  g.computeVertexNormals()
  return g
}
