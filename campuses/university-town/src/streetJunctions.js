import {canalGatePath,corner,stations,quarterTurn,outerBend} from './streetStations.js'
import {segments,nearbyRoads} from './campusPlan.js'
import {crossingTrim} from './crossingPlan.js'
import {eastCut} from './eastJunctions.js'
import {gateEnds,onGateTurn} from './gateJunctions.js'
import {sportsEnds,onSportsTurn} from './sportsJunctions.js'
import {offset} from './streetBands.js'
export {offset}

// An arm points out of the junction. Each gap in angular order owns one
// continuous kerb, including the *far* pavement of a T junction.
const arms=new Map(),ends=new Map(),internal=new Set()
// Group closely spaced survey points only for surfacing. Separate trim
// distances at the two ends would consume the intervening road twice.
const merged=new Map([
  ['northElbow','northArc'],['lakeEnd','drive'],['westTurn','west'],
  ['westWestGate','canalSouth'],['cricketTurn','cricketBend']
])
const group=key=>merged.get(key)??key
const bends=new Set(['cricketNE','cricketSE','cricketSW','cricketBend'])
// The two 3 m legs of the bevel already account for part of this radius.
const bendCut=(key,trim)=>group(key)==='cricketBend'?2.2:trim
for(const s of segments){
  if(group(s.a)===group(s.b)){
    internal.add(s)
    continue
  }
  const trims=crossingTrim(s)
  for(const sign of [1,-1]){
    const start=sign>0,key=start?s.a:s.b
    const node=group(key),other=start?s.b:s.a
    const near=trims[start?0:1],far=trims[start?1:0]
    const fixed=bends.has(node)?bendCut(key,near):eastCut(key,other)
    const dx=sign*(s.u-s.x)/s.length,dz=sign*(s.v-s.z)/s.length
    if(!arms.has(node))arms.set(node,[])
    arms.get(node).push({s,key,start,dx,dz,angle:Math.atan2(dz,dx),
      x:start?s.x:s.u,z:start?s.z:s.v,half:s.width/2,verge:s.verge,
      fixed,cut:fixed??near,far:bendCut(other,far)})
  }
}
const bespoke=new Set(['art','libWest','n10','tree','fork','turn'])
function available(a){
  if(a.fixed!==undefined)return a.fixed
  const {s,start,far}=a
  // Share a short link between two junctions. Leave the other end's
  // existing setback intact even if it belongs to a bespoke intersection.
  const other=arms.get(group(start?s.b:s.a))
  if(other.length===2&&!far){
    // Leave space for the slanted cut at the next bend on a short arm.
    const next=other.find(o=>o.s!==s)
    const bevel=Math.abs(Math.tan((a.angle-next.angle)/2))*(a.half+a.verge)
    return s.length-Math.max(.35,bevel+.1)
  }
  return Math.min(s.length-far,other.length>=3?s.length/2:Infinity)-.35
}
export const streetJunctions=new Map()
for(const [key,ways] of arms){
  // Untrimmed strips turning at least 60° would each lay their inside
  // pavement across the other lane. The pool drives also differ in width.
  const elbow=ways.length===2&&ways.every(a=>!a.cut)&&
    ways[0].dx*ways[1].dx+ways[0].dz*ways[1].dz>=-.5
  if(bespoke.has(key)||ways.length<3&&!bends.has(key)&&!elbow)continue
  if(ways.some(a=>a.s.ring||a.s.divided||a.s.frontage&&a.fixed===undefined||a.cut>available(a)))continue
  ways.sort((a,b)=>a.angle-b.angle)
  let corners
  if(bends.has(key)||elbow){
    const [a,b]=ways[1].angle-ways[0].angle<Math.PI?ways:ways.toReversed()
    if(elbow){
      const inner=corner(a,b,available)
      corners=[inner,{a:b,b:a,path:outerBend(b,a)}]
    }else corners=quarterTurn(a,b,key==='cricketBend'?5.2:a.cut)
  }else corners=ways.map((a,i)=>{
    const b=ways[(i+1)%ways.length]
    if(a.key==='westWestGate'){
      a.cut=2.5
      return {a,b}
    }
    return corner(a,b,available)
  })
  if(corners.some(c=>!c))continue
  for(const c of corners){
    c.path??=c.a.key==='westWestGate'?canalGatePath(c.a,c.b):stations(c)
    const {s,start}=c.a
    if(!ends.has(s))ends.set(s,[])
    ends.get(s)[start?0:1]=c
  }
  streetJunctions.set(key,corners)
}

// The terrain and the mini-map use thick centreline strokes. Follow the
// outer kerb through sharp bends so the old pointed corner cannot protrude
// through the grass beyond the new pavement.
export function streetAtlasPoints({nodes,points}){
  const rounded=key=>bends.has(key)||key==='northArc'
  if(!nodes.some(name=>rounded(group(name))))return points
  const result=[]
  for(const [i,name] of nodes.entries()){
    const key=group(name)
    if(!rounded(key)){
      result.push(points[i])
      continue
    }
    if(i&&group(nodes[i-1])===key)continue
    const corners=streetJunctions.get(key)
    const outer=corners.find(c=>!c.radius)
    if(!i){
      // The south arm of 明德路 begins inside the shared junction.
      const arm=corners.find(({a})=>a.s.b===nodes[1]).a
      result.push([arm.x+arm.dx*arm.half,arm.z+arm.dz*arm.half])
      continue
    }
    const line=outer.path.map(p=>offset(p,-outer.a.half))
    const incoming=outer.a.s
    if(nodes[i-1]!==incoming.a&&nodes[i-1]!==incoming.b)line.reverse()
    result.push(...line)
  }
  return result
}

// Keep the graph and its routing distances independent of kerb tangencies.
export function streetEnds(s){
  if(internal.has(s))return {start:s.length/2,end:s.length/2,custom:true}
  const [start,end]=crossingTrim(s)
  const [first,last]=ends.get(s)??[]
  const sports=sportsEnds(s)
  return {start:first?.a.cut??eastCut(s.a,s.b)??start,end:last?.a.cut??eastCut(s.b,s.a)??end,
    first,last,custom:!!sports,...sports,...gateEnds(s)}
}

// The straight-road collision allowance does not cover the middle of
// a generous fillet. Only admit probes in the circular sector between
// the two tangencies and inside this pair of approaches.
export function onStreetTurn(x,z,r=0){
  if(onGateTurn(x,z,r)||onSportsTurn(x,z,r))return true
  for(const s of nearbyRoads(x,z)){
    const pair=ends.get(s)
    if(!pair)continue
    for(const corner of pair){
      if(!corner?.radius)continue
      const {a,b,cx,cz,radius}=corner
      const u=x-a.x,v=z-a.z,dx=x-cx,dz=z-cz
      if(a.dx*v<a.dz*u||b.dx*(z-b.z)>b.dz*(x-b.x))continue
      if(dx*a.dx+dz*a.dz>0||dx*b.dx+dz*b.dz>0)continue
      if(dx*dx+dz*dz>=(radius+r)**2)return true
    }
  }
  return false
}
