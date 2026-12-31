import {galleries,rows,linkDepth,schoolZone,rowAt,roomAt,schoolName,floorName} from './valleyPlan.js'
import {crossingBridge,nearCrossingBridge,onCrossingBridge,crossingBridgeHeight} from './crossingBridge.js'
import {valleyBridge as span,valleyBridgeHeight,onValleyBridge,onLabGallery} from './valleyBridge.js'
import {techBridge,onTechBridge} from './valleyTechBridge.js'
import {blossomDeck,nearBlossomDeck,onBlossomDeck,blossomDeckHeight} from './blossomDeck.js'
import {stairs,stairGates,stairHeight} from './valleyStairs.js'
import {thirdCourt,courtY,isCourtSide} from './thirdCourt.js'
import {studyBlocked} from './valleyStudy.js'

const cuts=new Map()
function openings(row,s,level){
  const key=row.z*1000+(row.a===1025?100:200)+10*level+s
  if(cuts.has(key))return cuts.get(key)
  const vz=row.z+s*8
  const intervals=stairGates(row.z,s).map(([a,b])=>[a,b])
  for(const bridge of [crossingBridge,techBridge,blossomDeck]){
    if(level*4===bridge.y&&s===-1&&vz===bridge.south)intervals.push([bridge.west,bridge.east])
  }
  for(const link of galleries){
    if(level>=link.n||vz!==(s>0?link.lo:link.hi))continue
    intervals.push([link.x-2.04,link.x+2.04])
  }
  const result=intervals.filter(([a,b])=>a<row.b&&b>row.a).sort(([a],[b])=>a-b)
  cuts.set(key,result)
  return result
}
function openAt(row,s,level,x,r){
  return openings(row,s,level).some(([a,b])=>x>a+r&&x<b-r)
}

// Build each balustrade up to the same jambs used by the walker.
export function valleyWalk(k,rooms,tree){
  const pillars=[]
  function rail(a,b,y,z,turn=false){
    if(b-a<.07)return
    const count=Math.ceil((b-a)/2.4)
    for(let i=0;i<=count;i++){
      const t=a+(b-a)*i/count
      k.box(0x37514b,turn?z:t,y+.53,turn?t:z,.062,1.06,.062)
    }
    for(const h of [.29,.52,.76,1.02])
      k.box(0x516b60,turn?z:(a+b)/2,y+h,turn?(a+b)/2:z,turn?.065:b-a,.068,turn?b-a:.065)
  }
  const court=thirdCourt(k,tree,rail)
  for(const {x,n,stop} of galleries){
    if(stop)for(let i=1;i<n;i++)rail(x-2.11,x+2.11,i*4,stop)
  }
  for(const row of rows){
    const {a,b,z,n}=row
    for(const s of [-1,1]){
      const v=z+7.51*s
      for(let i=0;i<=12;i++){
        const u=a+.5+(b-a-1)*i/12
        if(openAt(row,s,1,u,-.5))continue
        k.out(0xece0c7,u,2*n,v,.57,4*n,.57)
        k.box(0xada897,u,.24,v,.63,.48,.63)
        k.solid(u,v,.63,.63)
        pillars.push([u,v])
      }
      for(let i=1;i<n;i++){
        const y=i*4
        if(y!==courtY||!isCourtSide(row,s)){
          let u=a
          for(const [l,r] of openings(row,s,i)){
            rail(u,l,y,z+7.94*s)
            u=Math.max(r,u)
          }
          rail(u,b,y,z+7.94*s)
        }
        k.box(0x4f745d,(a+b)/2,y-.18,z+7.99*s,b-a,.4,.14)
        const x=s<0?a:b,half=linkDepth(z,i)
        if(x===1112||x===1142){
          rail(z-8,z-half,y,x,true)
          rail(z+half,z+8,y,x,true)
        }else if(!(x===1025&&z===622))rail(z-8,z+8,y,x,true)
      }
    }
  }
  function height(x,z,prev=0,r=.235){
    if(!schoolZone(x,z))return
    if(z<blossomDeck.south&&nearBlossomDeck(x,z,1))return blossomDeckHeight(x,z,prev,r)
    if(z<crossingBridge.south&&nearCrossingBridge(x,z,.5))return crossingBridgeHeight(x,z,prev,r)
    const bridge=valleyBridgeHeight(x,z,prev,r)
    if(bridge!==undefined)return bridge
    const flight=stairHeight(x,z,prev,r)
    if(flight!==undefined)return flight
    const level=Math.round(prev/4),y=level*4,upper=level>0
    const row=rowAt(x,z)
    if(row){
      if(level>=row.n)return null
      const {a,b}=row,depth=Math.abs(z-row.z),s=z<row.z?-1:1
      const end=Math.min(x-a,b-x)
      if(upper){
        const through=(a===1142&&x<a+1||b===1112&&x>b-1)&&depth+r+.15<linkDepth(row.z,level)
        if(end<r+.1&&!through)return null
        if(a===1025&&x<(row.z===622?1025.97:1025.42)+r)return null
        if(depth+r+.11>=8&&!(y===courtY&&isCourtSide(row,s))&&!openAt(row,s,level,x,r))return null
        if(depth>6.7&&pillars.some(([u,v])=>Math.abs(u-x)<.3+r&&Math.abs(v-z)<.3+r))return null
      }
      if(end>=2-r-.1&&depth<=5.62+r){
        const u=Math.max(a+2.01,Math.min(b-2.01,x))
        const room=roomAt(u,row.z,y)
        if(!room||Math.abs(x-room.x)>=room.width/2-.09-r)return null
        if(depth>=5.38-r&&!room.doors.some(door=>Math.abs(door-x)<.755-r))return null
        if(depth<=5.5)return rooms.height(room,x,z,r,prev)
        return Math.abs(prev-y)<.26?y:null
      }
      if(!upper){
        if(depth>=8-r-.08&&openAt(row,s,0,x,r))return 0
        return prev>.27?null:undefined
      }
      return Math.abs(prev-y)<.27?y:null
    }
    if(!upper)return prev>.27?null:undefined
    if(y===courtY&&court.contains(x,z))return Math.abs(prev-y)>.25||court.blocked(x,z,r)?null:y
    for(const link of galleries){
      if(level<link.n&&z>=link.lo&&z<=link.hi&&Math.abs(x-link.x)<2.01-r){
        if(link.stop&&Math.abs(z-link.stop)<r+.1)return null
        const next=rows.find(b=>x>=b.a&&x<=b.b&&(b.z+8===link.lo&&z<link.lo+r||b.z-8===link.hi&&z>link.hi-r))
        if(next&&!openAt(next,next.z<z?1:-1,level,x,r))return null
        return Math.abs(prev-y)<=.25?y:null
      }
    }
    if(Math.abs(prev-y)>.25)return null
    if(x>1112&&x<1142){
      for(const center of [475,521]){
        if(Math.abs(z-center)+r+.17>=linkDepth(center,level))continue
        if(center===521&&Math.abs(Math.abs(x-1127)-10)<r+.36&&Math.abs(z-521)<r+.36)return null
        if(center===521&&level===2&&studyBlocked(x,z,r))return null
        return y
      }
    }
    return null
  }
  function location(p){
    const {x,z,ground:y=0}=p
    if(!schoolZone(x,z))return
    if(onCrossingBridge(x,z,y))return '教六 · 路口天桥'
    if(onValleyBridge(x,z,y)){
      if(onLabGallery(x,z,y))return '人文社科公共研究院 · 二楼入口外廊'
      if(z<=span.bend)return '教六 · 天桥半层平台'
      if(z<span.head)return '教六 · 天桥西侧折返梯'
      return z<span.rim?'教六 · 天桥转角平台':'教六 ↔ 人文社科公共研究院 · 二楼天桥'
    }
    if(onTechBridge(x,z,y))return '教四 ↔ 科技楼 · 二楼天桥'
    if(onBlossomDeck(x,z,y))return '教六 · 三楼赏花观景台'
    const room=roomAt(x,z,y)
    if(room)return room.label+' · '+room.kind
    const floor=Math.round(y/4)+1
    const stair=stairs.find(o=>Math.abs(x-o.x)<4.9&&(z-o.z)*o.s>=8&&(z-o.z)*o.s<11.8)
    if(stair){
      if(floor>stair.n)return
      const row=rowAt(stair.x,stair.z)
      return schoolName(row.id)+' · '+(Math.abs(y%4-2)<1.9?floorName(row.id,Math.floor(y/4))+'–'+floorName(row.id,Math.floor(y/4)+1)+' 层楼梯':floorName(row.id,floor-1)+' 楼平台')
    }
    const row=rowAt(x,z)
    if(row)return floor<=row.n?schoolName(row.id)+' · '+floorName(row.id,floor-1)+' 楼外廊':undefined
    if(court.contains(x,z)&&y===courtY)return '教三 · 一楼内院'
    if(court.contains(x,z)&&y===0)return '教三 · 负一楼架空层'
    if(y<3)return
    if(x>1112&&x<1142){
      const center=z>500?521:475
      if(Math.abs(z-center)>=linkDepth(center,floor-1))return
      return center===521&&floor===3?'教六 ↔ 教四 · 三楼自习区':'教六 ↔ 教四 · '+floor+' 楼连桥'
    }
    const bridge=galleries.find(o=>floor<=o.n&&Math.abs(o.x-x)<2.21&&z>=o.lo&&z<=o.hi)
    if(bridge){
      const a=rowAt(x,bridge.lo-8),b=rowAt(x,bridge.hi+8)
      if(bridge.stop)return schoolName((a??b).id)+' · '+floor+' 楼西侧外廊'
      if(a.id===3)return '教三 · '+floorName(a.id,floor-1)+' 楼连廊'
      if(b.id===3)return floor===3?'教四三楼 ↔ 教三二楼 · 连廊':'教四二楼 ↔ 教三一楼 · 连廊'
      return schoolName(a.id)+' ↔ '+schoolName(b.id)+' · '+floor+' 楼连廊'
    }
  }
  function hint(p){
    if(!schoolZone(p.x,p.z))return
    if(onCrossingBridge(p.x,p.z,p.ground))return '西侧是世界的十字路口，向南直达教六三楼 301 教室，左转可到西梯'
    if(onValleyBridge(p.x,p.z,p.ground)){
      if(onLabGallery(p.x,p.z,p.ground))return '外廊北端是研究院二楼入口，向南回到天桥和折返梯'
      if(p.z<span.head)return '到半层平台后折返，临街一侧上天桥，靠楼一侧下到地面'
      return '向南通往教六二楼，向北过桥右转，沿窗下外廊到研究院入口'
    }
    if(onTechBridge(p.x,p.z,p.ground))return '向北到科技楼门前，向南回教四二楼，左转可走东梯下楼'
    if(onBlossomDeck(p.x,p.z,p.ground))return '北端可俯瞰花海，向南返回教六三楼外廊'
    if(roomAt(p.x,p.z,p.ground))return p.y!=null?'按 E 起身，回到过道':'沿中间通道走，靠近空位按 E 自习'
    const nearby=stairs.find(o=>Math.abs(p.x-o.x)<5&&(p.z-o.z)*o.s>6&&(p.z-o.z)*o.s<11.8)
    if(nearby)return '靠楼一侧向东上楼，半层平台折返。下楼走外侧'
    if(court.contains(p.x,p.z))return p.ground===courtY?'穿过草坪到南侧走廊，沿楼梯下到负一楼广场':'从北侧折返楼梯上到一楼内院'
    if(p.ground===8&&p.x>1112&&p.x<1142&&Math.abs(p.z-521)<6)return p.y!=null?'按 E 起身，回到过道':'向西到教六，向东到教四。靠近长桌按 E 自习'
    const row=rowAt(p.x,p.z)
    if(row){
      const side=row.z===475?'北':'南'
      return '从蓝色门牌下进教室，楼梯在本排'+side+'侧'
    }
  }
  return {height,location,hint}
}
