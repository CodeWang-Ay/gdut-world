import {Vector2} from 'three'
import {junctions,segments} from './campusPlan.js'
import {boxKit} from './materials.js'
import {hallKit} from './campusHallKit.js'
import {drawStreetBands} from './streetBands.js'
import {turnSurface} from './streetStations.js'

// The short A-court lane and both acute tips share a single traffic
// island. Trim only at the four approaches, not at every graph vertex.
const inside=new Set(['tree','fork','a','inlet','turn'])
const approach={bSouth:8,bTurn:12.5,lawn:12.5,curve:6}
const cuts=new Map()
for(const s of segments){
  const start=inside.has(s.a),end=inside.has(s.b)
  if(start&&end)cuts.set(s,{start:s.length/2,end:s.length/2})
  else if(start&&approach[s.b])cuts.set(s,{start:approach[s.b]})
  else if(end&&approach[s.a])cuts.set(s,{end:approach[s.a]})
}
export const sportsEnds=s=>cuts.get(s)

// The road lies to the right of each directed edge in plan view.
function edge(a,b,island){
  const s=segments.find(s=>s.a===a&&s.b===b||s.a===b&&s.b===a)
  const p=new Vector2(...junctions[a]),q=new Vector2(...junctions[b])
  const dir=q.clone().sub(p).normalize(),normal=new Vector2(dir.y,-dir.x)
  p.addScaledVector(normal,s.width/2)
  q.addScaledVector(normal,s.width/2)
  if(approach[a])p.copy(q).addScaledVector(dir,-approach[a])
  if(approach[b])q.copy(p).addScaledVector(dir,approach[b])
  return {p,q,dir,normal,verge:island?1.25:s.verge}
}
const point=(p,n,verge)=>({x:p.x,z:p.y,nx:n.x,nz:n.y,verge})

// Intersect the actual kerbs, then round their meeting point using
// tangent arcs. The two lanes can have different widths and verges.
function fillet(a,b,r){
  const cross=a.dir.cross(b.dir),angle=Math.atan2(cross,a.dir.dot(b.dir))
  if(Math.abs(angle)<1e-6)return [point(a.q,a.normal,a.verge)]
  const t=b.p.clone().sub(a.p).cross(b.dir)/cross
  const signed=Math.sign(angle)*r
  const center=a.p.clone().addScaledVector(a.dir,t-r*Math.abs(Math.tan(angle/2)))
    .addScaledVector(a.normal,-signed)
  const n=Math.ceil(Math.abs(angle)*r/.32)
  return Array.from({length:n+1},(_,i)=>{
    const f=i/n,normal=a.normal.clone().rotateAround(origin,f*angle)
    return point(center.clone().addScaledVector(normal,signed),normal,a.verge+(b.verge-a.verge)*f)
  })
}
const origin=new Vector2()
function trace(keys,radii,closed=false){
  // Around the island the two offset kerbs already meet before the
  // short fork–a segment. Retaining it would turn the path inside out.
  const legs=[]
  for(let i=1;i<keys.length;i++){
    if(closed&&keys[i-1]==='a'&&keys[i]==='fork')continue
    legs.push(edge(keys[i-1],keys[i],closed))
  }
  const path=[]
  function straight(p){
    const q=path.at(-1)
    if(!q)return
    const n=Math.ceil(Math.hypot(p.x-q.x,p.z-q.z)/.45)
    for(let i=1;i<n;i++)path.push({...q,x:q.x+(p.x-q.x)*i/n,z:q.z+(p.z-q.z)*i/n})
  }
  const first=legs[0],last=legs.at(-1)
  if(!closed)path.push(point(first.p,first.normal,first.verge))
  for(const [i,r] of radii.entries()){
    const arc=fillet(legs[i],legs[i+1]??first,r)
    straight(arc[0])
    path.push(...arc)
  }
  const end=closed?path[0]:point(last.q,last.normal,last.verge)
  straight(end)
  path.push(end)
  return path
}
const outside=[
  trace(['bSouth','tree','fork','bTurn'],[8,5.6]),
  trace(['bTurn','fork','lawn'],[5.3]),
  trace(['lawn','fork','a','inlet','turn','curve'],[8,10,13,10]),
  trace(['curve','turn','tree','bSouth'],[12,9])
]
const island=trace(['tree','turn','inlet','a','fork','tree'],[2.3,7.4,2.15,1.9],true)
export const onSportsTurn=turnSurface(outside,island)

export function paintSportsJunctions(c){
  function fill(paths,color){
    c.beginPath()
    for(const path of paths)for(const p of path)c.lineTo(p.x+p.nx*.58,p.z+p.nz*.58)
    c.closePath()
    c.fillStyle=color
    c.fill()
  }
  c.save()
  fill(outside,'#718087')
  fill([island],'#c5bbaa')
  c.restore()
}

export function buildSportsJunctions(group,materials,paving){
  drawStreetBands(group,materials,paving,[...outside,island])
  hallKit(group,'体育区 · 分流岛',0,0).floor(island.map(p=>[p.x,p.z]),.075,'#c5bbaa')
  // The island is a single span along each east–west scanline. The
  // narrow paving strip along its contour already covers the very tips.
  if(paving){
    const zs=island.map(p=>p.z),south=Math.max(...zs)
    for(let z=Math.min(...zs)+.2;z<south;z+=.4){
      const xs=[]
      for(let i=1;i<island.length;i++){
        const a=island[i-1],b=island[i]
        if((a.z>z)!==(b.z>z))xs.push(a.x+(b.x-a.x)*(z-a.z)/(b.z-a.z))
      }
      const [x,u]=xs.sort((a,b)=>a-b)
      if(u-x>1.4)paving.add((x+u)/2,z,u-x-1.4,.4,.075)
    }
  }
  const k=boxKit(group)
  for(const s of cuts.keys())if(s.a==='tree'){
    const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length
    for(let t=9;t<s.length-8;t+=6)
      k.box(materials.paintLine,s.x+dx*t,.003,s.z+dz*t,2.72,.002,.15,Math.atan2(-dz,dx))
  }
  k.done()
}
