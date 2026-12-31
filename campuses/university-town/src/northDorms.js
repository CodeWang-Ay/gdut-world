import {EAST_DECK} from './eastPaths.js'
import {Group} from 'three'
import {buildEast8} from './east8.js'
import {dormExterior,dormOutline} from './dormLighting.js'
import {buildDormStairs} from './westStair.js'
import {WEST} from './westPaths.js'
import {hallKit} from './campusHallKit.js'
import {DEPTH} from './galleries.js'
import {FLOORS,STOREY} from './eastPaths.js'
import {buildCourtFence} from './dormFence.js'
import {northCourt,northRows,northStair,northLink} from './northDormPlan.js'

const sides=[-1,1],mid=DEPTH/2,roof=STOREY*FLOORS
const white=0xfff9e7,band=0xe7bd71,stone=0xe9deca,metal=0x819d9b,jade=0x245c60

export function dormRail({box},x,z,u,v,y){
  const w=Math.abs(u-x),d=Math.abs(v-z),bays=Math.ceil((w+d)/2.25)
  box(white,(x+u)/2,y+.08,(z+v)/2,w+.14,.16,d+.14)
  for(const h of [.33,.56,.79,1.06])
    box(h>1?0xc5d7cc:metal,(x+u)/2,y+h,(z+v)/2,w+.065,.067,d+.065)
  for(let i=0;i<=bays;i++)box(metal,x+(u-x)*i/bays,y+.59,z+(v-z)*i/bays,.069,.96,.069)
}

// One detailed model per row length. Neither the outer terraces
// nor the stair landings interrupt the two tiled galleries.
function detailedModel(plan){
  const group=new Group()
  const bind=buildEast8(group,{shared:true,north:plan})
  const stair=buildDormStairs(group,{single:true})
  const k=hallKit(group,'中庭 · 双楼梯与走廊',0,0)
  const {out,box,sign}=k
  const {inner,center,flight,end}=northStair
  for(const side of sides){
    const tower=side===1?stair:stair.clone()
    if(side===-1)group.add(tower)
    tower.name=side===1?'东楼梯':'西楼梯'
    tower.rotation.y=side===1?0:Math.PI
    tower.position.set(side*(flight-WEST.flight),0,side===1?0:DEPTH)
    tower.children.find(o=>o.name.includes('楼层指引')).name=tower.name+' · 楼层指引'
    for(const z of [mid-1.87,mid+1.87])out(white,side*(end-.025),roof/2,z,.22,roof,.23)
    for(let i=0;i<FLOORS;i++){
      const h=i*STOREY
      out(stone,side*center,h-.126,mid,flight-inner,.248,5.6)
      box(0xfffadd,side*center,h+2.99,mid,.21,.055,1.46)
      if(i)dormRail(k,side*(inner+.07),10.9,side*(inner+.07),16.5,h)
      for(const z of [9.5,17.9]){
        const title=tower.name+'　'+(i+1)+' F'
        for(const dir of sides){
          const face=dir*(z-mid)<0
          sign(side*center+dir*.045,h+2.54,z,1.89,.48,dir*Math.PI/2,
            face?'←  '+title:title+'  →')
        }
        box(jade,side*center,h+2.54,z,.08,.51,1.94)
        box(metal,side*center,h+2.95,z,.045,.39,.046)
      }
    }
  }
  for(const z of [10.94,16.46])for(const x of plan.courtColumns)out(white,x,roof/2,z,.23,roof,.22)
  for(const [a,b] of plan.wells){
    for(const z of [10.94,16.46])for(let i=1;i<FLOORS;i++)dormRail(k,a,z,b,z,i*STOREY)
    for(const z of [11.45,15.95]){
      box(0x606d66,(a+b)/2,-.009,z,b-a,.013,.17)
      box(0x929b93,(a+b)/2,-.001,z,b-a,.006,.038)
    }
  }
  k.finish()
  return {group,bind}
}

// At atlas scale only the recessed window bands and balcony edges remain.
function distantModel({roomEdge}){
  const far=new Group(),k=dormOutline(far,'北区宿舍 · 远景',0,0)
  far.userData.skipFlightCollision=true
  for(const side of sides){
    const front=side===1?0:DEPTH
    k.out(0xd7d6cb,0,(roof+STOREY)/2,front+side*4.76,roomEdge*2,roof-STOREY,6.68)
    for(let i=1;i<FLOORS;i++){
      const h=i*STOREY
      k.glass(0x4b6269,0,h+1.51,front+side*1.39,roomEdge*2,1.92,.11)
      k.out(band,0,h-.045,front,roomEdge*2,.31,.13)
      k.out(white,0,h+.4,front+side*.07,roomEdge*2,.63,.15)
      k.box(metal,0,h+1.07,front+side*.07,roomEdge*2,.085,.11)
    }
    for(let x=-roomEdge;x<roomEdge+.1;x+=4.7)
      k.out(white,x,(roof+STOREY)/2,front+side*.72,.19,roof-STOREY,1.52)
  }
  k.finish()
  return far
}

function building(scene,b){
  const {edge,roomEdge,terrace,posts}=b
  const k=dormExterior(scene,b.name+' · 天井与连廊',b.x,b.n)
  k.group.scale.set(b.sx,1,b.sz)
  const {out,box,sign}=k
  // The ground slab is flush with the campus surface between the wings.
  const tiles=k.floor([[-edge,0],[edge,0],[edge,DEPTH],[-edge,DEPTH]],0,'#cfcabc')
  Object.assign(tiles.material,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
  for(const [x,z] of posts){
    const h=Math.abs(x)>roomEdge+.1?roof:STOREY
    out(white,x,h/2,z,.36,h,.42)
    box(0x99a69b,x,.28,z,.39,.56,.46)
    box(band,x,.6,z,.39,.085,.46)
  }
  for(const side of sides){
    const front=side===1?0:DEPTH,z=front+side*5.45,end=side*(edge-.14)
    for(let i=1;i<FLOORS;i++){
      const y=i*STOREY
      out(stone,0,y-.139,z,roomEdge*2,.25,10.9)
      out(white,side*terrace,y-.105,mid,edge-roomEdge,.256,DEPTH)
      box(band,end,y-.1,mid,.32,.24,DEPTH)
      dormRail(k,end,.17,end,DEPTH-.17,y)
      dormRail(k,side*(roomEdge+.11),10.9,side*(roomEdge+.11),16.5,y)
      for(const v of [.17,DEPTH-.17]){
        if(i===2&&side<0&&((v<mid&&b.n===northLink.south)||(v>mid&&b.s===northLink.north)))continue
        dormRail(k,end,v,side*roomEdge,v,y)
      }
    }
    out(jade,end+side*.24,4.04,mid,.12,1.07,6.79)
    sign(end+side*.31,4.04,mid,6.68,1.02,side*Math.PI/2,b.name+'栋')
    out(white,0,roof+.09,z,2*edge+.22,.31,11.04)
    box(0xd2cebd,0,roof+.266,z,2*edge-.24,.055,10.75)
    for(const v of [front+side*.12,front+side*10.79]){
      out(white,0,roof+.44,v,2*edge,.41,.19)
      box(metal,0,roof+.96,v,2*edge,.075,.08)
      const spans=Math.ceil(2*edge/3)
      for(let i=0;i<=spans;i++)box(metal,(edge-.15)*(2*i/spans-1),roof+.81,v,.071,.56,.075)
    }
    // Four flat-roofed pavilions leave three open slots down to the courts.
    for(const cx of [side*(edge-3.35),side*(northStair.inner+northStair.end)/2]){
      const w=Math.abs(cx)>roomEdge?6.7:northStair.end-northStair.inner
      out(white,cx,roof+.11,mid,w,.28,5.64)
      for(const s of sides)for(const t of sides)
        out(white,cx+s*2.97,roof+1.3,mid+t*3.4,.34,2.34,.5)
      out(white,cx,roof+2.46,mid,6.91,.24,8.63)
      out(band,cx,roof+2.31,mid,6.97,.13,8.72)
      box(0x485764,cx,roof+2.61,mid,6.42,.09,8.17)
      for(const dx of [-1.6,0,1.6])box(0x819090,cx+dx,roof+2.67,mid,.049,.035,8.1)
    }
  }
  const face=b.entryZ<b.n?-1:1,front=face<0?0:DEPTH,yaw=face<0?Math.PI:0
  const board=front-face*(DEPTH-19.6)
  out(white,0,3.02,front+face*.88,6.9,.19,3.4)
  out(jade,0,3.44,front+face*2.5,6.52,.94,.19)
  sign(0,3.44,front+face*2.61,6.42,.9,yaw,b.name+'栋','学生宿舍  ·  1 — 7 F')
  sign(0,2.47,board,4.6,.55,yaw,face<0?'←  东楼梯　　　西楼梯  →':'←  西楼梯　　　东楼梯  →')
  for(const s of sides)box(metal,s*1.76,2.91,board,.05,.36,.05)
  if(b.s===northLink.north||b.n===northLink.south){
    const target=b.s===northLink.north?'东十二':'东十三'
    for(const z of [9.5,17.9]){
      const toSouth=b.s===northLink.north
      sign(-terrace,EAST_DECK+2.5,z,2.64,.54,Math.PI/2,toSouth?'←  天桥 · '+target:target+' · 天桥  →')
      for(const s of sides)box(metal,-terrace,EAST_DECK+2.93,z+s,.05,.36,.05)
    }
    const dir=b.s===northLink.north?1:-1
    const entry=dir>0?DEPTH:0
    sign(-terrace,EAST_DECK+2.62,entry,3.44,.62,dir>0?0:Math.PI,b.name+'栋  ·  3F')
    for(const s of sides)box(metal,-terrace+s*1.3,EAST_DECK+3,entry,.05,.16,.05)
  }
  k.finish()
  return k.group
}

export function buildDormBridge(scene,{left,right,north,south,deck=STOREY,west,entryRight=right},name){
  const k=dormExterior(scene,name,(left+right)/2,(north+south)/2)
  // Build along local Z, rotating the whole deck for an east–west span.
  const width=west?south-north:right-left,len=west?right-left:south-north
  if(west)k.group.rotation.y=Math.PI/2
  const w=width/2,d=len/2
  k.out(stone,0,deck-.105,0,width,.256,len)
  k.floor([[-w,-d],[w,-d],[w,d],[-w,d]],deck+.028,'#d8d5c4')
  for(const s of sides){
    const rim=s*w
    k.out(white,rim,deck-.19,0,.21,.47,len)
    k.box(deck===STOREY?band:0xc69b87,rim+s*.1,deck-.2,0,.05,.18,len)
    k.out(stone,rim-s*.38,deck-.38,0,.34,.32,len)
    const railEnd=west?d+.14:d
    dormRail(k,rim-s*.14,-railEnd,rim-s*.14,railEnd,deck)
  }
  if(entryRight<right)dormRail(k,w+entryRight-right,-d+.14,w-.14,-d+.14,deck)
  k.finish()
}

export function buildNorthDorms(scene,rooms){
  buildCourtFence(scene,'东十二至东十四 · 首层围栏与院门',northCourt)
  const templates=new Map()
  const models=northRows.map(b=>{
    if(!templates.has(b.limit))templates.set(b.limit,{...detailedModel(b),far:distantModel(b)})
    const {group,bind,far}=templates.get(b.limit)
    const parent=building(scene,b),near=group.clone(),outline=far.clone()
    near.name=b.name+' · 双排宿舍'
    near.traverse(o=>{o.name=o.name.replace('东八',b.name)})
    near.position.y=.027
    parent.add(near,outline)
    rooms?.register(b.name,near,bind(near),outline)
    outline.visible=false
    return {b,near,outline}
  })
  buildDormBridge(scene,{...northLink,deck:EAST_DECK},'东十二 ↔ 东十三 · 三楼天桥')
  return p=>{
    for(const {b,near,outline} of models){
      near.visible=p.zone==='faculty'||Math.hypot(p.x-b.x,p.z-b.z,p.y??0)<125
      outline.visible=!near.visible
    }
  }
}
