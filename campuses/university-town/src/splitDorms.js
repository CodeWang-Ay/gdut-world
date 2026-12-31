import {EAST_DECK} from './eastPaths.js'
import {dormFence,buildCourtFence} from './dormFence.js'
import {palms} from './palms.js'
import {Group} from 'three'
import {buildEast8} from './east8.js'
import {dormExterior,dormOutline} from './dormLighting.js'
import {hallKit} from './campusHallKit.js'
import {buildDormStairs} from './westStair.js'
import {WEST} from './westPaths.js'
import {DEPTH} from './galleries.js'
import {FLOORS,STOREY} from './eastPaths.js'
import {splitPlans,splitRows,splitLinks,passagePalms,courtWalls,courtEntrances,elevenCourt} from './splitDormPlan.js'
import {defenseLetters} from './dormLettering.js'
import {dormRail} from './northDorms.js'

const sides=[-1,1],mid=DEPTH/2,roof=FLOORS*STOREY
const cream=0xfff3de,tile=0xe7dfcd,clay=0xd58c70,iron=0x778e8e,jade=0x285859

// The same two rows of rooms and five switchbacks serve all three buildings.
// Keep the roof and all bridge openings independent of the camera distance.
function template(){
  const near=new Group(),far=new Group()
  const bind=buildEast8(near,{shared:true,split:true})
  const stairs=new Group(),source=buildDormStairs(stairs,{single:true})
  const detail=hallKit(near,'天井与楼梯指引',0,0)
  const outline=dormOutline(far,'双翼 · 远景',0,0)
  far.userData.skipFlightCollision=true
  for(const wing of splitPlans){
    const {left,right,first,last}=wing
    const span=right-left-4.7,cx=(left+right)/2
    for(const a of wing.stairs){
      const tower=source.clone()
      tower.name=wing.name+' · '+a.name
      tower.rotation.y=a.dir>0?0:Math.PI
      tower.position.set(a.flight-a.dir*WEST.flight,0,a.dir>0?0:DEPTH)
      tower.getObjectByName('西楼梯 · 楼层指引').name=tower.name+' · 楼层指引'
      near.add(tower)
      for(let i=0;i<FLOORS;i++){
        const y=i*STOREY
        if(i<FLOORS-1)outline.out(tile,a.half,y+STOREY/2-.13,mid,1.95,.26,5.6)
        for(const z of [9.5,17.9]){
          detail.box(jade,a.center,y+2.48,z,.08,.47,1.95)
          detail.box(iron,a.center,y+2.86,z,.05,.32,.047)
          for(const dir of sides){
            const label=a.name+'  '+(i+1)+'F'
            detail.sign(a.center+dir*.046,y+2.48,z,1.9,.45,dir*Math.PI/2,
              dir*(z-mid)<0?'←  '+label:label+'  →')
          }
        }
      }
    }
    for(const [l,r] of wing.wells){
      for(let i=1;i<FLOORS;i++){
        for(const z of [10.94,16.46])dormRail(detail,l,z,r,z,i*STOREY)
        for(const x of [l,r]){
          if(!wing.stairs.some(a=>a.end===x))dormRail(detail,x,10.94,x,16.46,i*STOREY)
        }
      }
      for(const z of [11.45,15.95])detail.box(0x677672,(l+r)/2,.009,z,r-l,.016,.15)
    }
    for(const side of sides){
      const edge=side>0?0:DEPTH
      outline.out(0xd2ccc0,cx,(roof+STOREY)/2,edge+side*4.91,span,roof-STOREY,6.37)
      for(let i=1;i<FLOORS;i++){
        const h=i*STOREY
        outline.glass(0x526970,cx,h+1.58,edge+side*1.63,span,1.85,.2)
        outline.out(clay,cx,h-.07,edge,span,.42,.21)
        outline.out(cream,cx,h+.3,edge,span,.3,.14)
        outline.box(cream,cx,h+1,edge,span,.11,.1)
      }
      for(let j=first-.5;j<=last+.5;j++)outline.out(cream,j*4.7,(roof+STOREY)/2,edge+side*.8,.19,roof-STOREY,1.67)
    }
  }
  detail.finish()
  outline.finish()
  return {near,far,bind}
}

function wingStructure(k,b,wing){
  const {out,box,sign}=k
  const {left,right,posts,stairs,columns}=wing
  const cx=(left+right)/2,w=right-left
  const tiles=k.floor([[left,0],[right,0],[right,DEPTH],[left,DEPTH]],.006,'#c7c6b9')
  Object.assign(tiles.material,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
  for(const [x,z] of posts){
    const h=x-left<1||right-x<1?roof:STOREY
    out(cream,x,h/2,z,.34,h,.36)
    box(0x999e94,x,.32,z,.38,.64,.41)
    box(clay,x,.67,z,.39,.085,.42)
  }
  for(const x of columns)for(const z of [10.94,16.46])out(cream,x,roof/2,z,.24,roof,.23)
  for(const side of sides){
    const z=mid+side*8.25,edge=side<0?left:right,rim=edge-side*.15
    const gapSide=wing===splitPlans[0]?side>0:side<0
    const link=b!==splitRows[0]&&splitLinks.find(a=>Math.abs(a.axis-b.X(edge-side*1.175))<.01)
    for(let i=1;i<FLOORS;i++){
      const y=i*STOREY
      out(tile,cx,y-.137,z,w,.268,10.9)
      out(clay,edge,y-.112,mid,.24,.37,DEPTH)
      if(gapSide&&i===2){
        const half=(b.bridge.south-b.bridge.north)/2/b.sz
        dormRail(k,rim,.16,rim,mid-half,y)
        dormRail(k,rim,mid+half,rim,DEPTH-.16,y)
      }else if(i!==2||!link?.side)dormRail(k,rim,.16,rim,DEPTH-.16,y)
      for(const v of [.16,DEPTH-.16]){
        if(i===2&&link&&(v<mid?b.n===link.south:b.s===link.north))continue
        dormRail(k,rim,v,edge-side*2.35,v,y)
      }
    }
    // Long pale roof strips with a shallow parapet and a tubular guard.
    out(cream,cx,roof+.1,z,w+.22,.34,11.02)
    box(0xc9c4b3,cx,roof+.29,z,w-.26,.06,10.74)
    for(const v of [z-5.35,z+5.35]){
      out(cream,cx,roof+.49,v,w,.48,.2)
      box(iron,cx,roof+1.07,v,w,.065,.07)
      const bays=Math.ceil(w/3)
      for(let i=0;i<=bays;i++)box(iron,left+.13+i*(w-.26)/bays,roof+.89,v,.056,.45,.067)
    }
    out(clay,cx,roof-.06,mid+side*(mid+.035),w,.38,.18)
    if(!gapSide){
      out(jade,edge+side*.14,4,mid,.11,1.14,6.8)
      sign(edge+side*.21,4,mid,6.7,1.09,side*Math.PI/2,b.name+'栋 · '+wing.name)
    }
  }
  for(const a of stairs){
    const x=(a.flight+a.end)/2
    for(let i=0;i<FLOORS;i++){
      const y=i*STOREY
      out(tile,a.center,y-.13,mid,3.6,.26,5.6)
      box(0xfff9da,a.center,y+3,mid,.18,.048,1.46)
    }
    for(const side of sides)out(cream,a.end-.03*a.dir,roof/2,mid+side*1.87,.23,roof,.28)
    // Small dark caps above the return flights stand clear of the open wells.
    out(tile,a.center,roof+.11,mid,3.6,.31,5.6)
    out(cream,x,roof+.12,mid,5.6,.3,5.6)
    for(const s of sides)for(const t of sides)out(cream,x+s*2.63,roof+1.18,mid+t*3.38,.34,2.12,.48)
    out(clay,x,roof+2.17,mid,6.08,.2,8.03)
    out(cream,x,roof+2.34,mid,6.17,.22,8.12)
    box(0x726f67,x,roof+2.49,mid,5.83,.08,7.77)
    for(const dx of [-1.45,0,1.45])box(0x968e81,x+dx,roof+2.54,mid,.05,.034,7.66)
  }
  if(wing===splitPlans[0]){
    const [,a]=wing.wells[1],[c]=wing.wells[2]
    for(let i=1;i<=FLOORS;i++)out(tile,(a+c)/2,i*STOREY-.13,mid,c-a,.26,5.6)
  }
}

// Covered east–west crossing. The clear centre line below all three spans
// continues into the landscaped path from the south.
function bridge(scene,b){
  const {left,right,north,south}=b.bridge,x=(left+right)/2,z=b.z,w=right-left,d=south-north
  const k=dormExterior(scene,b.name+' · 三楼天桥',0,0)
  const {out,box,sign}=k,y=EAST_DECK
  out(tile,x,y-.13,z,w,.29,d)
  k.floor([[left,north],[right,north],[right,south],[left,south]],y+.028,'#dad4c6')
  out(cream,x,y+STOREY-.2,z,w,.25,d+.32)
  box(0xc5bfb3,x,y+STOREY-.05,z,w-.15,.07,d-.13)
  for(const side of sides){
    const v=z+side*d/2,edge=side<0?left:right
    out(clay,x,y-.16,v,w,.51,.19)
    out(clay,x,y+STOREY-.31,v,w,.39,.28)
    out(cream,x,y+STOREY-.02,v,w,.19,.29)
    out(tile,x,y-.43,v-side*.34,w,.28,.28)
    dormRail(k,left,v-side*.12,right,v-side*.12,y)
    for(const u of [left+.26,right-.26]){
      out(cream,u,3.13,v-side*.13,.39,6.26,.4)
      box(0x948e85,u,.36,v-side*.13,.45,.72,.45)
      out(cream,u,y+1.46,v-side*.13,.25,2.92,.24)
    }
    for(const u of [x-2,x+2])out(cream,u,y+1.46,v-side*.13,.17,2.92,.18)
    const yaw=side>0?0:Math.PI
    out(jade,x,y-.67,v,w*.43,.73,.25)
    sign(x,y-.67,v+side*.14,w*.42,.69,yaw,b.name+'栋　学生宿舍')
    const u=edge-side*.6
    box(jade,u,y+2.55,z,.11,.54,3.03)
    sign(u-side*.063,y+2.55,z,3,.52,-side*Math.PI/2,b.name+' · '+(side<0?'西翼':'东翼')+'　3F')
    for(const offset of [-1.16,1.16])box(iron,u,y+2.95,z+offset,.043,.32,.046)
  }
  for(const h of [y,y+STOREY])for(const u of [x-3,x,x+3])box(0xfffadd,u,h-.36,z,.24,.07,1.55)
  k.finish()
}

function courtyard(scene){
  buildCourtFence(scene,'东十一 · 首层围栏与南北门',elevenCourt)
  const k=hallKit(scene,'东九、东十 · 首层围墙与东西门',0,0)
  const panels=hallKit(scene,'东九、东十 · 门扇与护栏碰撞',0,0)
  panels.group.visible=false
  const barrier=(...args)=>panels.out(0,...args)
  for(const [x,z,u,v] of courtWalls){
    const along=x!==u,len=along?u-x:v-z
    const part=(color,t,y,w,h,d)=>k.out(color,along?x+t:x,y,along?z:z+t,along?w:d,h,along?d:w)
    part(tile,len/2,.53,len,1.06,.24)
    part(clay,len/2,.16,len,.32,.28)
    part(cream,len/2,3.08,len,.44,.3)
    dormFence(k.box,(x+u)/2,(z+v)/2,len,{alongZ:!along,base:1.06,top:2.88,barrier})
    const n=Math.ceil(len/4)
    for(let i=0;i<=n;i++)part(cream,i*len/n,1.65,.36,STOREY,.4)
  }
  for(const {gate,piers,x,z,side,edge} of courtEntrances){
    gate.build(k,barrier)
    for(const [u,v] of piers){
      k.shadow(u,.102,v,2.24,2.5)
      k.column(0xefe0bf,u,3.07,v,.56,6.14,.56)
      k.column(0xd7c7ab,u,.21,v,.632,.42,.632)
      k.column(cream,u,5.92,v,.69,.18,.69)
    }
    for(const j of sides){
      k.out(tile,x+side*.16,6.09,z+j*gate.post,4.34,.47,.44)
      for(const d of [3.55,8.1])k.box(0xfff5db,edge-side*1.4,6.28,z+j*d,.96,.069,.17)
    }
    // Name the residence on the outer fascia, above the open roadway.
    defenseLetters(k.group,edge+side*.14,EAST_DECK-.288,z,side)
  }
  panels.finish()
  k.finish()
}

function links(scene){
  const k=dormExterior(scene,'东九 ↔ 东十 · 三楼连廊',0,0)
  for(const {left,right,north,south,side:outer,span,axis} of splitLinks){
    const x=(left+right)/2,z=(north+south)/2
    k.out(tile,x,EAST_DECK-.13,z,right-left,.28,south-north)
    if(outer){
      const seam=outer<0?splitRows[1].l:splitRows[1].r
      for(const [a,b,end] of [[span.north,north,span.north+.16],[south,span.south,span.south-.16]]){
        k.out(tile,seam+outer*1.2,EAST_DECK-.134,(a+b)/2,2.4,.268,b-a)
        dormRail(k,seam,end,seam+outer*2.28,end,EAST_DECK)
      }
    }
    for(const side of sides){
      const edge=side<0?left:right
      const {north:a,south:b}=side===outer?span:{north,south}
      if(side===outer){
        const mid=(a+b)/2
        k.out(0xf5e3bc,edge,EAST_DECK-.29,mid,.28,.84,b-a)
        k.out(0xcab897,edge-side*.45,EAST_DECK-.48,mid,.48,.37,b-a)
        k.box(0xb4a789,edge+side*.04,EAST_DECK-.714,mid,.217,.024,b-a)
      }else k.out(clay,edge,EAST_DECK-.19,(a+b)/2,.14,.43,b-a)
      dormRail(k,edge-side*.12,a,edge-side*.12,b,EAST_DECK)
      const v=side<0?north:south
      k.sign(axis,EAST_DECK+2.48,v,1.86,.44,side>0?Math.PI:0,side<0?'东十　3F':'东九　3F')
    }
  }
  k.finish()
}

export function buildSplitDorms(scene,rooms){
  const model=template()
  const rows=splitRows.map(b=>{
    const k=dormExterior(scene,b.name+' · 东西两翼',b.x,b.n)
    k.group.scale.set(b.sx,1,b.sz)
    for(const wing of splitPlans)wingStructure(k,b,wing)
    k.finish()
    bridge(scene,b)
    const near=model.near.clone(),far=model.far.clone()
    near.name=b.name+' · 双排宿舍'
    near.traverse(o=>{o.name=o.name.replace('东八',b.name)})
    near.position.y=.027
    k.group.add(near,far)
    rooms?.register(b.name,near,model.bind(near),far)
    far.visible=false
    return {b,near,far}
  })
  links(scene)
  courtyard(scene)
  palms(scene,'东九至东十一 · 桥下棕榈',passagePalms)
  const beds=hallKit(scene,'东区宿舍 · 树池',0,0)
  for(const [x,z] of passagePalms){
    beds.column(0xd0c8b4,x,.14,z,1.35,.28,1.35)
    beds.column(0x567538,x,.29,z,1.19,.05,1.19)
    for(let i=0;i<10;i++)beds.ell(i%2?0x72924b:0x597839,x+.43*Math.cos(i*.628),.35,z+.43*Math.sin(i*.628),.37,.36,.36)
  }
  beds.finish()
  return p=>{
    for(const {b,near,far} of rows){
      near.visible=p.zone==='splitDorms'||Math.hypot(p.x-b.x,p.z-b.z,p.y??0)<115
      far.visible=!near.visible
    }
  }
}
