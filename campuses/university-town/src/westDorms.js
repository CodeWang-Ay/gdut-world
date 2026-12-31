import {buildCanalBridges} from './canalBridges.js'
import {Group} from 'three'
import {buildEast8} from './east8.js'
import {dormExterior,dormOutline} from './dormLighting.js'
import {DEPTH} from './galleries.js'
import {FLOORS,STOREY} from './eastPaths.js'
import {hallKit} from './campusHallKit.js'
import {buildDormStairs} from './westStair.js'
import {WEST} from './westPaths.js'
import {dormRail,buildDormBridge} from './northDorms.js'
import {dormFence} from './dormFence.js'
import {allWestRows,allWestLinks,westFences,westGates,westPiers} from './westDormPlan.js'

const mid=DEPTH/2,roof=FLOORS*STOREY,sides=[-1,1]
const white=0xf5f2e8,stone=0xe2dfd4,ochre=0xe3ad64,steel=0x7b9291,jade=0x21565b

// Turn each switchback around its own full landing. On long blocks the
// two inner staircases face away from the central light well.
function interiors(plan){
  const near=new Group(),source=buildDormStairs(new Group(),{single:true})
  const bind=buildEast8(near,{shared:true,west:plan})
  const k=hallKit(near,'天井 · 内廊',0,0)
  for(const a of plan.stairs){
    const tower=source.clone()
    tower.name=a.name
    tower.position.set(a.flight-a.dir*WEST.flight,0,a.dir>0?0:DEPTH)
    tower.rotation.y=a.dir>0?0:Math.PI
    tower.getObjectByName('西楼梯 · 楼层指引').name=a.name+' · 楼层指引'
    near.add(tower)
    for(let i=0;i<FLOORS;i++){
      const y=i*STOREY
      k.box(0xfffce2,a.center,y+2.95,mid,.19,.05,1.45)
      for(const z of [9.5,17.9]){
        k.box(jade,a.center,y+2.48,z,.08,.47,1.98)
        k.box(steel,a.center,y+2.86,z,.044,.32,.05)
        for(const side of sides){
          const text=a.name+'  '+(i+1)+'F'
          k.sign(a.center+side*.045,y+2.48,z,1.94,.45,side*Math.PI/2,
            side*(z-mid)<0?'←  '+text:text+'  →')
        }
      }
    }
  }
  for(const [l,r] of plan.wells){
    for(const z of [11.44,15.96])k.box(0x737870,(l+r)/2,-.009,z,r-l,.014,.15)
    for(let i=1;i<FLOORS;i++){
      const y=i*STOREY
      for(const z of [10.94,16.46]){
        dormRail(k,l,z,r,z,y)
        k.box(ochre,(l+r)/2,y-.146,z,r-l,.34,.13)
      }
      // Half landings already carry a guard. Only the open side of the
      // full central landing needs a transverse return across the well.
      for(const x of [l,r])if(!plan.stairs.some(a=>a.end===x))dormRail(k,x,10.94,x,16.46,y)
    }
  }
  k.finish()
  return {near,bind}
}

// Keep light wells, projecting white mullions and shaded balcony reveals
// legible in the aerial view without drawing each shirt, door or tread.
function skyline({roomEdge,limit,stairs,wells,passage}){
  const group=new Group(),k=dormOutline(group,'西区宿舍 · 远景',0,0)
  group.userData.skipFlightCollision=true
  // Shaded paving at the bottom of each open court, below the floor runs.
  for(const [l,r] of wells){
    k.box(0x464a47,(l+r)/2,.025,mid,r-l,.025,5.55)
    for(const s of sides)for(let i=1;i<FLOORS;i++)
      k.box(0x918e80,(l+r)/2,i*STOREY-.13,mid+s*2.75,r-l,.3,.11)
  }
  const height=roof-STOREY
  for(const s of sides){
    const front=s>0?0:DEPTH
    const through=s<0&&passage
    if(!through)k.out(0xcac7bf,0,STOREY+height/2,front+s*4.93,roomEdge*2,height,6.44)
    for(let i=1;i<FLOORS;i++){
      const y=i*STOREY
      const parts=through&&i===2?[[-roomEdge,(passage-.5)*4.7],[(passage+.5)*4.7,roomEdge]]:[[-roomEdge,roomEdge]]
      for(const [l,r] of parts){
        if(through)k.out(0xcac7bf,(l+r)/2,y+1.65,front+s*4.93,r-l,STOREY,6.44)
        k.glass(0x40525b,(l+r)/2,y+1.54,front+s*1.6,r-l,2.13,.23)
        k.box(0xb6c1bf,(l+r)/2,y+.99,front+s*.1,r-l,.095,.085)
        k.box(steel,(l+r)/2,y+.48,front+s*.1,r-l,.13,.085)
      }
      k.out(white,0,y-.08,front+s*.8,roomEdge*2,.42,1.96)
      for(let j=-limit;j<=limit;j++){
        if(through&&i===2&&j===passage)continue
        k.out(0x97adac,j*4.7-.97,y+1.53,front+s*1.44,.19,2.09,.12)
        k.out(0xd1d0c5,j*4.7+1.56,y+2.35,front+s*.86,.93,.53,.49)
      }
    }
    for(let j=-limit-.5;j<=limit+.5;j++)
      k.out(white,j*4.7,STOREY+height/2,front+s*.82,.24,height,1.93)
  }
  for(const a of stairs)for(let i=0;i<FLOORS-1;i++)
    k.out(stone,a.half,(i+.5)*STOREY-.12,mid,1.95,.24,5.59)
  k.finish()
  return group
}

function stairRoof({out,box},a){
  const cx=(a.flight+a.end)/2
  out(white,cx,roof+.08,mid,5.66,.3,5.64)
  for(const side of sides){
    const z=mid+side*3.5
    for(const dx of [-2.71,2.71])out(white,cx+dx,roof+1.2,z,.32,2.29,.47)
    box(steel,cx,roof+1.85,z,5.24,.084,.12)
    out(0xd9d4c8,cx,roof+.56,z,5.6,.68,.17)
  }
  out(white,cx,roof+2.3,mid,6.27,.27,8.6)
  box(0x726f68,cx,roof+2.46,mid,5.87,.08,8.18)
  for(const dx of [-1.52,0,1.52])box(0x918d81,cx+dx,roof+2.517,mid,.046,.035,8.15)
}

// Rail gaps, destination boards and the 3F passage share the deck extents.
function entrances(b){
  const entries=[]
  for(const link of allWestLinks){
    if(link.west===b||link.east===b){
      const side=link.west===b?1:-1
      const lo=(link.north-b.n)/b.sz,hi=(link.south-b.n)/b.sz
      entries.push({side,lo,hi,x:side*b.edge,z:(lo+hi)/2,yaw:side*Math.PI/2,
        target:side>0?link.east:link.west,across:true})
    }else if(link.northern===b||link.southern===b){
      const south=link.northern===b
      const lo=(link.left-b.x)/b.sx,hi=((south?link.entryRight:link.right)-b.x)/b.sx
      entries.push({side:link.side,lo,hi,x:(lo+hi)/2,z:south?DEPTH:0,yaw:south?0:Math.PI,
        target:south?link.southern:link.northern,passage:south&&link.side>0&&b.passage})
    }
  }
  return entries
}

function entrySigns(k,b,links){
  const {box,sign}=k,y=b.deck+2.46,floor=b.deck===STOREY?'2F':'3F'
  const north=b.entryZ<b.n,entry=north?DEPTH-19.72:19.72
  sign(0,2.47,entry,3.72,.59,north?Math.PI:0,b.twin?'←  中梯  →     天桥  3F':'中梯  ↑     天桥  '+floor)
  for(const s of sides)box(steel,s*1.38,2.87,entry,.04,.34,.05)
  for(const {x,z,yaw,target,hi,lo,passage} of links){
    const w=Math.min(3.7,hi-lo-.28),dx=Math.sin(yaw),dz=Math.cos(yaw)
    box(jade,x,y,z,w,.62,.1,yaw)
    for(const s of sides){
      sign(x+s*dx*.06,y,z+s*dz*.06,w-.05,.59,s>0?yaw:yaw+Math.PI,
        s>0?b.name+'栋  ·  '+floor:'天桥  ↑  '+target.name)
      box(steel,x+s*dz*w*.41,y+.45,z-s*dx*w*.41,.055,.36,.06)
    }
    if(!passage)continue
    const cx=4.7*passage
    for(const s of sides)k.out(white,cx+s*2.29,b.deck+1.57,DEPTH-4.05,.12,3.16,8.1)
    box(jade,cx,y,19.3,3.78,.58,.1)
    sign(cx,y,19.24,3.72,.56,Math.PI,'天桥  ↑  '+target.name)
    for(const v of [21,24.8])box(0xfffce2,cx,b.deck+3.04,v,1.28,.05,.18)
    const guard=(a,c)=>{if(c-a>.1)dormRail(k,a,DEPTH-.15,c,DEPTH-.15,b.deck)}
    guard(cx-2.35,lo)
    guard(hi,cx+2.35)
  }
}

function building(scene,b){
  const links=entrances(b)
  const {edge,roomEdge,terrace,stairs}=b
  const k=dormExterior(scene,b.name+' · 天井宿舍',b.x,b.n)
  k.group.scale.set(b.sx,1,b.sz)
  const {out,box,sign}=k
  const tiles=k.floor([[-edge,0],[edge,0],[edge,DEPTH],[-edge,DEPTH]],.007,'#c7c5ba')
  Object.assign(tiles.material,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
  for(const [x,z] of b.posts){
    const h=Math.abs(x)>roomEdge+.1?roof:STOREY
    // The bridge storey passes through the old column line. Carry the
    // upper posts on the beam above, keeping the ground supports in place.
    if(h===roof){
      out(white,x,b.deck/2,z,.35,b.deck,.38)
      const lintel=b.deck+STOREY-.34
      out(white,x,(roof+lintel)/2,z,.35,roof-lintel,.38)
      out(white,Math.sign(x)*terrace,lintel,z,edge-roomEdge,.38,.4)
    }else out(white,x,h/2,z,.35,h,.38)
    box(0x969e95,x,.31,z,.39,.62,.42)
    box(ochre,x,.65,z,.4,.08,.43)
  }
  for(const x of b.courtColumns)for(const z of [10.94,16.46])out(white,x,roof/2,z,.25,roof,.23)
  for(const a of stairs){
    // 西一 has a low roof crossing between the two end stair heads.
    if(b.name==='西一'&&a.name==='中梯'){
      out(white,(a.flight+a.end)/2,roof+.08,mid,5.66,.3,5.64)
    }else stairRoof(k,a)
    if(Math.abs(a.center)>=roomEdge)continue
    for(let i=0;i<=FLOORS;i++)out(stone,a.center,i*STOREY-.11,mid,Math.abs(a.edge-a.flight),.26,5.6)
  }
  for(const side of sides){
    const front=side<0?0:DEPTH,z=front-side*5.45
    const t=b.terraces[side<0?0:1]
    const outer=((side<0?t.left:t.right)-b.x)/b.sx
    const inner=side*roomEdge
    out(white,side*(edge-.21),b.deck+STOREY-.34,mid,.38,.42,DEPTH)
    for(let i=1;i<FLOORS;i++){
      const y=i*STOREY,onDeck=y===b.deck
      // The bridge rails are inset 14 cm in world space. The dormitory
      // itself is scaled differently on each axis.
      const inset=onDeck?.14/b.sz:.15
      const end=onDeck?outer:side*edge,rim=end-side*(onDeck?.14/b.sx:.15)
      const length=onDeck?(t.south-b.n)/b.sz:DEPTH
      out(stone,0,y-.135,z,roomEdge*2,.25,10.9)
      out(white,(inner+end)/2,y-.112,length/2,Math.abs(end-inner),.26,length)
      if(onDeck){
        k.floor([[inner,0],[end,0],[end,length],[inner,length]],y+.028,'#d8d5c4')
        if(t.south>b.s){
          const corner=inner+side*.14/b.sx
          dormRail(k,corner,DEPTH,corner,length-inset,y)
        }
      }
      const active=onDeck?links.filter(a=>a.side===side):[]
      const along=v=>active.find(a=>!a.across&&!a.passage&&a.z===v)
      let from=along(0)?0:inset
      const to=along(DEPTH)?length:length-inset
      for(const cross of active.filter(a=>a.across).sort((a,b)=>a.lo-b.lo)){
        if(cross.lo+inset>from)dormRail(k,rim,from,rim,cross.lo+inset,y)
        from=cross.hi-inset
      }
      if(from<to)dormRail(k,rim,from,rim,to,y)
      if(onDeck){
        out(white,end,y-.19,length/2,.21/b.sx,.47,length)
        box(y===STOREY?0xe7bd71:0xc69b87,end+side*.1/b.sx,y-.2,length/2,.05/b.sx,.18,length)
      }else if(b.deck>STOREY)box(0xc79581,end+side*.018,y-.17,length/2,.052,.21,length)
      for(const v of [0,length]){
        const link=along(v?DEPTH:0)
        const rail=(l,r)=>{if(r-l>.08)dormRail(k,l,v?length-inset:inset,r,v?length-inset:inset,y)}
        const left=Math.min(rim,inner),right=Math.max(rim,inner)
        if(!link)rail(left,right)
        else{
          rail(left,link.lo)
          rail(link.hi,right)
        }
      }
    }
    out(white,0,roof+.062,z,2*edge+.28,.38,11.14)
    box(0xcec8ba,0,roof+.278,z,2*edge-.2,.055,10.8)
    for(const v of [front-side*.12,front-side*10.78]){
      out(white,0,roof+.42,v,2*edge,.38,.18)
      box(steel,0,roof+.99,v,edge*2,.07,.075)
      for(let i=-12;i<=12;i++)box(steel,(edge-.15)*i/12,roof+.785,v,.054,.49,.061)
    }
    for(let i=-b.limit;i<=b.limit;i++)box(0xb2ac9f,i*4.7,roof+.31,z,.042,.023,10.31)
    out(white,side*terrace,roof+.08,mid,edge-roomEdge,.31,5.62)
    const rim=(b.deck===STOREY?outer:side*edge)-side*.15
    out(jade,rim+side*.24,4.06,mid,.12,1.15,6.72)
    sign(rim+side*.311,4.06,mid,6.62,1.09,side*Math.PI/2,b.name+'栋')
  }
  const face=b.entryZ<b.n?-1:1,front=face<0?0:DEPTH
  out(white,0,2.97,front+face*.87,7.26,.21,3.3)
  out(jade,0,3.44,front+face*2.51,6.81,1.02,.17)
  sign(0,3.44,front+face*2.604,6.72,.98,face<0?Math.PI:0,b.name+'栋','学生宿舍   ·   1 — 7 F')
  entrySigns(k,b,links)
  k.finish()
  return k.group
}

export function buildWestDorms(scene,rooms){
  const k=hallKit(scene,'西区宿舍 · 首层围栏与院门',0,0)
  const barriers=hallKit(scene,'西区宿舍 · 围栏碰撞',0,0)
  barriers.group.visible=false
  const barrier=(...args)=>barriers.out(0,...args)
  for(const {x,z,w,d,railing} of westFences){
    if(railing)continue // These returns are built with the arched gates.
    dormFence(k.box,x,z,Math.max(w,d),{alongZ:d>w,top:2.98,barrier})
    k.out(white,x,3,z,w,.08,d)
  }
  for(const {x,z,w,d,link} of westPiers){
    const top=link.deck-.23
    k.out(stone,x,top/2,z,w,top,d)
    k.out(0xa09d92,x,.22,z,w+.045,.44,d+.045)
    k.out(white,x,top-.47,z,w+.23,.24,d+.23)
    k.out(stone,x,top-.19,z,link.west?w+.32:link.right-link.left-.32,.38,
      link.west?link.south-link.north-.32:d+.32)
  }
  for(const gate of westGates)gate.build(k,barrier)
  k.finish()
  barriers.finish()
  const templates=new Map()
  const models=allWestRows.map(b=>{
    const key=[b.limit,b.passage,b.twin].join('/')
    if(!templates.has(key))templates.set(key,{...interiors(b),far:skyline(b)})
    const {near,bind,far}=templates.get(key)
    const parent=building(scene,b),detail=near.clone(),outline=far.clone()
    detail.name=b.name+' · 双排宿舍'
    detail.traverse(o=>{o.name=o.name.replace('东八',b.name)})
    detail.position.y=.027
    parent.add(detail,outline)
    rooms?.register(b.name,detail,bind(detail),outline)
    outline.visible=false
    return {b,detail,outline}
  })
  const canal=dormExterior(scene,'西十三至西十六 · 沿河宿舍天桥',0,0)
  buildCanalBridges(canal,dormRail)
  canal.finish()
  for(const link of allWestLinks)buildDormBridge(scene,link,link.name)
  return p=>{
    for(const {b,detail,outline} of models){
      const dx=Math.max(b.l-p.x,0,p.x-b.r),dz=Math.max(b.n-p.z,0,p.z-b.s)
      detail.visible=Math.hypot(dx,dz,Math.max(0,(p.y??0)-roof))<45
      outline.visible=!detail.visible
    }
  }
}
