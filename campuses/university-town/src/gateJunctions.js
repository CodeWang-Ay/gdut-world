import {segments} from './campusPlan.js'
import {edge,stations,turnSurface} from './streetStations.js'

// Some tangent points lie beyond the first waypoint.
// Keep the routing nodes, but join the kerbs to the next usable straight.
const cuts=new Map()
export const gateEnds=s=>cuts.get(s)
for(const s of segments){
  if(s.a==='w9'&&s.b==='gateEntry'||['gateRun','gateArc','gateEase'].includes(s.a))
    cuts.set(s,{start:s.length/2,end:s.length/2,first:true,last:true})
}

function approach(key,next,trim){
  const s=segments.find(r=>r.a===key&&r.b===next||r.b===key&&r.a===next)
  const start=s.a===key,sign=start?1:-1
  if(trim!==undefined){
    const ends=start?{start:trim,first:true}:{end:trim,last:true}
    if(key==='academicApron'||key==='ringNanting')ends.custom=true // Keep the blend into the ring asphalt.
    cuts.set(s,ends)
  }
  const cut=trim??(start?s.start:s.end)
  const dx=sign*(s.u-s.x)/s.length,dz=sign*(s.v-s.z)/s.length
  // The ring cross section is oblique, even at the end of a straight.
  const skew=s.perimeter?s.entry+(s.exit-s.entry)*(start?cut/s.length:1-cut/s.length):0
  return {x:start?s.x:s.u,z:start?s.z:s.v,dx,dz,angle:Math.atan2(dz,dx),
    half:s.width/2,verge:s.verge,lineOffset:s.perimeter?.26:.52,skew,cut}
}

function join(a,b,radius){
  a={...a,cut:a.cut+a.half*a.skew}
  b={...b,cut:b.cut-b.half*b.skew}
  const corner={a,b}
  if(radius){
    // Intersect the offset rays, since the two tangents need not have a
    // common origin. Set back on each ray by R cot(heading gap / 2).
    const p=edge(a,a.cut,1),q=edge(b,b.cut,-1),x=q.x-p.x,z=q.z-p.z
    const cross=a.dx*b.dz-a.dz*b.dx,gap=Math.atan2(cross,a.dx*b.dx+a.dz*b.dz)
    const back=radius/Math.tan(gap/2)
    const ta=a.cut-(b.dx*z-b.dz*x)/cross+back
    const tb=b.cut-(a.dx*z-a.dz*x)/cross+back
    const center=edge({...a,half:a.half+radius},ta,1)
    Object.assign(corner,{radius,ta,tb,cx:center.x,cz:center.z,sweep:gap-Math.PI})
  }
  const path=stations(corner)
  for(const [i,p] of path.entries()){
    const t=i/(path.length-1)
    p.lineOffset=a.lineOffset+(b.lineOffset-a.lineOffset)*t
    // At the acute nose between 知行大道 and the zebra crossing the full
    // width pavement would fold over itself. Taper before the arc begins.
    if(radius&&p.verge>radius){
      const taper=arm=>{
        const tangent=arm===a?corner.ta:corner.tb
        return ((p.x-arm.x)*arm.dx+(p.z-arm.z)*arm.dz-tangent)/(arm.cut-tangent)
      }
      const f=Math.min(1,Math.max(taper(a),taper(b),0))
      p.verge=radius-.24+(p.verge-radius+.24)*f
    }
  }
  for(const [p,arm,side] of [[path[0],a,1],[path.at(-1),b,-1]]){
    p.nx+=side*arm.skew*arm.dx
    p.nz+=side*arm.skew*arm.dz
  }
  return path
}
function tee(a,b,c,ab,bc,ca){
  return [join(a,b,ab),join(b,c,bc),join(c,a,ca)]
}

const inner=tee(approach('w9','groveMid',8),approach('w9','groveWest',8),
  approach('gateEntry','gateBend',1.4),4.8,5.6,6)
const village=tee(approach('village','villageTop',11.8),approach('gateRun','nanting',.45),
  approach('village','villageLane',9.2),4.8,6,0)
const academic=tee(approach('academicApron','academicGate',9),
  approach('ringAcademic','eastAvenueSouth'),approach('ringAcademic','ringBank'),1.2,0,10)
const nantingRing=tee(approach('ringNanting','villageApproach',23),
  approach('ringNanting','outerPool'),approach('ringNanting','outerGrove'),7.4,0,7.4)
const junctions=[inner,village,academic,nantingRing]
export const gatePaths=junctions.flat()
const surfaces=junctions.map(paths=>turnSurface(paths))
export const onGateTurn=(x,z,r)=>surfaces.some(contains=>contains(x,z,r))

export function paintGateJunctions(c){
  c.save()
  for(const paths of junctions){
    c.beginPath()
    for(const path of paths)for(const p of path)c.lineTo(p.x+p.nx*.58,p.z+p.nz*.58)
    c.closePath()
    c.fillStyle='#718087'
    if(paths===academic||paths===nantingRing){
      // Blend diagonally across the open mouth, finishing at the first
      // zebra crossing and leaving the full perimeter its darker colour.
      const p=paths[0][0],shade=paths===academic?c.createLinearGradient(p.x,p.z,p.x+2.8,p.z-1.4):
        c.createLinearGradient(p.x,p.z,p.x-2.25,p.z+8.25)
      shade.addColorStop(0,'#718087')
      shade.addColorStop(1,'#626f77')
      c.fillStyle=shade
    }
    c.fill()
  }
  c.restore()
}
