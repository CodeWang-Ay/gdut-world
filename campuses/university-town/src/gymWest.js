import {gymBridge} from './gymPark.js'
import {terraceTennis,paintedCourt} from './campusPlan.js'

// The two playing surfaces sit at street level. The spectators' circuit is
// one storey above them, with a second rise to the main hall promenade.
const top=gymBridge.top,mid=top/2
const courts=[terraceTennis,paintedCourt].map(([,z,,d])=>[z-d/2,z+d/2])
const green=0x079c70,red=0xc64c52
// Stations across each stand, measured along the sideline or baseline.
// Intervals without seats are aisles, with two steps per seat row.
const banks=courts.flatMap(([a,b])=>{
  const sections=[[a,a+10,0xffcb22],[a+10,a+12],[a+12,b-12,green],[b-12,b-10],[b-10,b,0x138ee1]]
  return [{foot:500,rim:496,sections},{foot:518,rim:521.6,sections}]
})
banks.push({foot:468.4,rim:464.8,across:true,sections:[[500,508,green],[508,510],[510,518,green]]})
const walks=[
  [492,496,462,536],[494,496,536,546],[490.5,492,533,536],[492,494,544,546],
  [496,500,462,467],[500,518,462,464.8],[518,521.6,462,467],[496,521.6,502,507],[496,521.6,540,546],
  [521.6,522.8,462,546],[501,514,546,551]
]
// The stair head and the entire south colonnade share one slab. Its outer
// edge continues east without a return rail until it meets the pool deck.
const hallStair={x:514,z:548.5,width:5,base:mid}
const head=hallStair.x+8,front=hallStair.z+hallStair.width/2,pool=573
export const westGallery=[
  [520,head,462,546],[head,523,468,540],[head,600,462,468],
  [head,pool,540,front],[pool,600,540,546],[pool,610,546,552]
]
const stairs=[
  {x:492.25,z:544,north:true,width:3.5,base:0},
  {x:493,z:548.5,width:5,base:0},
  hallStair
]
const pierCrossings=[465,504.5,544]
const lights=[[495.6,466.5],[518.8,466.5],[495.6,502.5],[518.8,506.5],[495.6,540.5],[518.8,540.5]]
const onWalk=(x,z)=>walks.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d)
const rise=t=>mid*(Math.min(3.2,t)+Math.max(0,t-4.8))/6.4
export const westOpening=(x,z)=>x>=head-.5&&x<=head&&z>=front-hallStair.width&&z<=front

// Share the two flights, intermediate landing and red aisles between the
// mesh, walking and free-flight landing. Distances are from the bottom.
function stairLevel(x,z,r){
  for(const s of stairs){
    const t=s.north?s.z-z:x-s.x,side=Math.abs(s.north?x-s.x:z-s.z)
    if(t>=0&&t<=8&&side<=s.width/2){
      if(side>s.width/2-r-.08||s.base&&side<r+.055)return null
      return s.base+rise(t)
    }
  }
  for(const {foot,rim,sections,across} of banks){
    const t=((across?z:x)-foot)/(rim-foot),side=across?x:z
    if(t<0||t>1)continue
    for(const [a,b,color] of sections){
      if(side>=a&&side<=b)return color===undefined&&side>a+r&&side<b-r?mid*t:null
    }
  }
}
export function westHeight(x,z,prev,r){
  if(x<490||x>523||z<462||z>551||prev>top-.25&&z<=546)return
  // The upper stair spans an open ground-floor bay. At street level
  // defer to the ordinary column and wall colliders below the flight.
  if(prev<.245&&x>=hallStair.x&&z>=front-hallStair.width)return
  const h=stairLevel(x,z,r)
  if(h!==undefined)return h!==null&&Math.abs(h-prev)<.245?h:null
  if(Math.abs(prev-mid)>.245||!onWalk(x,z))return
  if(lights.some(([a,b])=>Math.hypot(x-a,z-b)<r+.18))return null
  if(Math.abs(x-521.38)<r+.2&&pierCrossings.some(v=>Math.abs(z-v)<r+.2))return null
  for(const [u,v] of [[x-r,z],[x+r,z],[x,z-r],[x,z+r]]){
    if(onWalk(u,v))continue
    const join=stairLevel(u,v,0)
    if(join==null||Math.abs(join-mid)>.4)return null
  }
  return mid
}
export function westLandingHeight(x,z,y){
  if(x<490||x>610||z<462||z>552)return
  if(y>top+.32&&westGallery.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d))return top
  if(x>523)return 0
  const h=stairLevel(x,z,0)??(onWalk(x,z)?mid:0)
  return y>h+.32?h:0
}
export function westCourtName(x,z,h){
  if(h===top&&x>=head&&x<pool&&z>=540&&z<=front)return '体育馆 · 南侧连廊'
  if(x<490.5||x>522.8||z<462||z>551)return
  if(h>=top-.2)return '体育馆 · 西侧连廊'
  if(h>=mid-.2&&onWalk(x,z))return '体育馆 · 球场回廊'
  for(const [i,[a,b]] of courts.entries())if(x>=496&&z>=a&&z<=b)
    return i?'体育馆 · 下沉篮球场':'体育馆 · 下沉网球场'
  if(h>0)return '体育馆 · 西侧楼梯'
}

export function buildGymWest(k,rail,pillar){
  const {out,box,cyl,column,solid,line}=k
  const ivory=0xf5eddd,stone=0xc2b9ac,steel=0x89959b
  for(const [a,b,c,d] of walks){
    const x=(a+b)/2,z=(c+d)/2
    out(ivory,x,mid-.235,z,b-a,.41,d-c)
    out(0xd4cfc6,x,mid-.015,z,b-a,.03,d-c)
    for(let u=Math.ceil(a)+2;u<b;u+=2)box(0xb6b1a9,u,mid+.002,z,.021,.004,d-c)
    for(let v=c+2;v<d;v+=2)box(0xb6b1a9,x,mid+.002,v,b-a,.004,.021)
  }
  function edge(x,z,u,v){
    box(ivory,(x+u)/2,mid+.09,(z+v)/2,Math.abs(u-x)+.14,.18,Math.abs(v-z)+.14)
    rail(x,z,u,v,mid)
  }
  for(const z of [502,507,540])edge(496,z,521.6,z)
  edge(496,467,500,467)
  edge(518,467,521.6,467)
  for(const x of [500,518])edge(x,464.8,x,467)
  for(const segment of [[492,462,522.8,462],[492,462,492,533],[490.5,533,492,533],
    [490.5,533,490.5,536],[494,536,494,544],[492,544,494,544],[492,544,492,546],
    [492,546,501,546],[501,551,514,551],[514,546,522.8,546],[522.8,462,522.8,546]])edge(...segment)

  for(const {foot,rim,sections,across} of banks){
    const point=(t,u)=>across?[u,t]:[t,u]
    for(const [a,b,color] of sections){
      const aisle=color===undefined,n=aisle?16:8,step=(rim-foot)/n
      const at=t=>point(t,(a+b)/2)
      if(!aisle){
        edge(...point(rim,a),...point(rim,b))
        solid(...at((foot+rim)/2),...point(Math.abs(rim-foot),b-a))
      }
      for(let i=0;i<n;i++){
        const t=foot+(i+.5)*step,h=(i+1)*mid/n
        const [x,z]=at(t),[w,d]=point(Math.abs(step),b-a)
        box(color??red,x,h/2,z,w,h,d)
        const [u,v]=at(t-step*(aisle?.42:.08))
        const [width,depth]=point(aisle?.032:Math.abs(step)*.95,b-a-.045)
        box(aisle?0xf18979:color,u,h+.015,v,width,.03,depth)
      }
      if(!aisle&&rim===521.6){
        box(stone,521.28,mid+.22,(a+b)/2,.48,.42,b-a-.3)
        for(let i=a+.55;i<b-.25;i+=.74)
          k.ell(i%2<1?0x658842:0x487639,521.21,mid+.52,i,.77,.61+.14*Math.cos(i*7),1.12)
      }
    }
    for(const side of [sections[0][0],sections.at(-1)[1]]){
      const [x,z]=point((foot+rim)/2,side),[w,d]=point(Math.abs(rim-foot),.12)
      out(ivory,x,mid/2,z,w,mid,d)
    }
  }

  // Window bands below the dividing bridge. Leave a through passage on
  // the playing level at x=512..516 rather than walling off both courts.
  function facade(a,b,z){
    const x=(a+b)/2
    out(ivory,x,1.58,z,b-a,3.16,.26)
    solid(x,z,b-a,.26)
    const n=Math.ceil((b-a)/4.2),w=(b-a)/n
    for(let i=0;i<n;i++){
      const u=a+(i+.5)*w
      box(0x344b56,u,1.96,z,w-.36,1.62,.31)
      box(steel,u,1.96,z,.06,1.62,.34)
      box(stone,u,1.1,z,w-.24,.12,.41)
    }
  }
  for(const z of [502.2,506.8,540.2]){
    facade(496,512,z)
    facade(516,521.6,z)
  }
  facade(494.3,501,545.7)
  facade(514,522,545.7)
  // Deep fascia and recessed bays underneath the outer spectator walk.
  out(ivory,492.18,3.02,497.5,.35,.48,71)
  for(const [a,b] of courts){
    const z=(a+b)/2
    out(ivory,495.67,1.58,z,.52,3.16,b-a)
    solid(495.67,z,.52,b-a)
    for(let i=a+2.5;i<b-1;i+=5){
      box(0x42585c,495.39,1.75,i,.09,1.39,4.2)
      box(steel,495.33,1.75,i,.045,1.39,.088)
      box(stone,495.32,1.03,i,.23,.1,4.27)
    }
  }
  for(const z of [464,475,486,497,508,519,530,535]){
    column(ivory,492.45,1.58,z,.41,3.16,.41)
    solid(492.45,z,.43,.43)
    k.shadow(492.45,.046,z,3,3)
  }
  for(const z of [...pierCrossings,470,476,482,488,494,500,510,516,521,526,533,538]){
    // Set the arcade piers on the uppermost tier, behind the aisles.
    column(ivory,521.38,5.1,z,.4,2.98,.4)
    if(pierCrossings.includes(z)){
      column(ivory,521.38,1.58,z,.4,3.16,.4)
      solid(521.38,z,.4,.4)
    }
  }
  out(ivory,521.38,6.41,504,.5,.38,84)
  for(const [x,z] of lights){
    cyl(ivory,x,mid+.35,z,.31,.7,.31)
    cyl(0xd8dede,x,mid+4.3,z,.146,8.6,.146)
    box(steel,x,mid+8.55,z,.17,.12,1.62)
    for(const dz of [-.54,0,.54]){
      box(steel,x,mid+8.81,z+dz,.26,.44,.48)
      box(0xfff8d6,x+(x<509?.137:-.137),mid+8.81,z+dz,.04,.39,.43)
    }
  }
  for(const {x,z,north,width,base} of stairs){
    function point(t,side){return north?[x+side,z-t]:[x+t,z+side]}
    function tread(t,length,h){
      const [u,v]=point(t,0),[p,q]=point(t-length/2+.026,0)
      const thickness=base ? .28 : h
      out(stone,u,h-thickness/2,v,north?width:length,thickness,north?length:width)
      box(ivory,p,h+.009,q,north?width:.052,.018,north?.052:width)
    }
    for(const start of [0,4.8])for(let i=0;i<10;i++)
      tread(start+(i+.5)*.32,.32,base+rise(start+(i+1)*.32))
    tread(4,1.6,base+mid/2)
    for(const [a,b] of [[0,3.2],[3.2,4.8],[4.8,8]]){
      const h=base+rise(a),y=base+rise(b)
      if(base){
        // A continuous sloping soffit supports the treads without filling
        // the space below the stairs all the way down to the road.
        const length=Math.hypot(b-a,y-h),tilt=-Math.atan2(y-h,b-a)
        out(ivory,x+(a+b)/2,(h+y)/2-.265,z,width,.42,length,Math.PI/2,tilt)
        for(const side of [-width/2,width/2]){
          out(ivory,x+(a+b)/2,(h+y)/2-.12,z+side,.17,.63,length+.1,Math.PI/2,tilt)
        }
      }
      for(const side of [-width/2,width/2,...(base?[0]:[])]){
        const [u,v]=point(a,side),[p,q]=point(b,side)
        if(side&&!base)line(ivory,[u,h+.19,v],[p,y+.19,q],.14)
        rail(u,v,p,q,h,y)
      }
    }
  }
  for(const x of [501.35,507.5,513.65]){
    column(ivory,x,1.58,550.58,.48,3.16,.48)
    solid(x,550.58,.48,.48)
  }
  const beamZ=front-.55
  out(ivory,(head+pool)/2,6.37,beamZ,pool-head,.44,.65)
  out(ivory,(head+pool)/2,top+.09,front,pool-head,.18,.17)
  box(stone,(head+pool)/2,6.72,front,pool-head,.12,.07)
  for(let i=0;i<=7;i++){
    const x=head+.6+i*(pool-head-1.2)/7
    pillar(x,beamZ)
    k.shadow(x,.046,beamZ,3,3)
    box(stone,x,6.38,(540+beamZ)/2,.38,.36,beamZ-540)
    box(0xfff4d1,x,6.13,beamZ-3.4,.27,.1,2.1)
  }
}
