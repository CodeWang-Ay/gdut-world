import {fitsHull} from '../../../packages/vehicles/rowingDock.mjs'
import {inside,ponds,project,segments} from './campusPlan.js'
import {hallKit} from './campusHallKit.js'
import {boatNumber} from './rowingDock.js'

export const westWater=.035
const ground=.29,neck=1.55,span=3.25,depth=4,ramp=4
// Both gangways run south from the ends of existing dormitory roads.
function dock(id,name,approach,x,start,edge){
  const landZ=edge-1.15
  return {id,name,x,z:edge+2.4,yaw:Math.PI,landX:x,landZ,ground,approach,
    path:[approach,[x,start],[x,landZ]],start,edge}
}
export const westDocks=[
  dock('westLake','西湖 · 湖湾码头',[209,391],205,404.5,422.5),
  dock('westLakeFourth','西湖 · 四饭码头',[54,318],57,322,340)
]

export function westBoarding(p){
  if(Math.abs((p.ground??0)-ground)>.08)return -1
  return westDocks.findIndex(d=>Math.abs(p.x-d.x)<1.35&&Math.abs(p.z-d.landZ)<1.15)
}

// The approach is ordinary pavement. Only the ramp and the T-shaped
// wooden landing override the bank and water under the player's feet.
const level=(d,z)=>z>=d.start+ramp?ground:.035+(ground-.035)*(z-d.start)/ramp
export function westHeight(x,z,r=0){
  for(const d of westDocks){
    if(z<d.start||z>d.edge+r)continue
    const across=Math.abs(x-d.x),join=d.edge-depth,margin=r+.08
    if(across>span+margin||z<join-margin&&across>neck+margin)continue
    if(across>span-margin||z>d.edge-margin||z<join+margin&&across>neck-margin)return null
    return level(d,z)
  }
}
export function westDockAt(x,z){
  if(westHeight(x,z)!=null)return westDocks.find(d=>Math.abs(x-d.x)<=span)
}

// Leave along the deck centreline before turning onto the angled path.
// A straight line to the nearest road cuts through the gangway railing.
export function westDockExit(p){
  const d=westDockAt(p.x,p.z)
  if(!d)return
  const exit=[[d.x,d.start],d.approach]
  if(Math.abs(p.x-d.x)>neck-.4)exit.unshift([d.x,p.z])
  return exit
}
export function westClearance(x,z,r=0){
  for(const d of westDocks){
    const [a,b]=d.approach
    if(z<b-neck-r||z>d.edge+r||Math.abs(x-d.x)>Math.abs(d.x-a)+span+r)continue
    if(z>=d.start&&Math.abs(x-d.x)<(z>=d.edge-depth-r?span:neck)+r)return true
    if(project(x,z,{x:a,z:b,u:d.x,v:d.start,length:Math.hypot(d.x-a,d.start-b)}).d<neck+r)return true
  }
  return false
}

// Match pondSurfaces' stone rim and clipped road verges. Limit the
// northern channel at the line of floats beside the fourth canteen.
const lake=ponds[1],floats=333
const cuts=lake.map(([x,z],i)=>{
  const [u,v]=lake[(i+1)%lake.length]
  return {x,z,u,v,length:Math.hypot(u-x,v-z),pad:2.6}
})
for(const s of segments){
  const pad=s.width/2+(s.width<7?1.8:3.35)+.5
  if(Math.min(s.x,s.u)<236+pad&&Math.max(s.z,s.v)>floats-pad&&Math.min(s.z,s.v)<475+pad)
    cuts.push({...s,pad})
}
function allowsPoint([x,z],r){
  if(z<floats+r+.13)return false
  for(const d of westDocks){
    if(z>d.edge+.32+r||z<d.start-r)continue
    if(Math.abs(x-d.x)<(z>d.edge-depth-r?span:neck)+r+.1)return false
  }
  for(const s of cuts){
    const m=s.pad+r
    if(z<Math.min(s.z,s.v)-m||z>Math.max(s.z,s.v)+m||x<Math.min(s.x,s.u)-m||x>Math.max(s.x,s.u)+m)continue
    if(project(x,z,s).d<m)return false
  }
  return true
}
export function westFits(x,z,yaw){
  return inside(x,z,lake)&&fitsHull(x,z,yaw,allowsPoint)
}

const teak=0x805132,steel=0x344946,cap=0xe0dac6,orange=0xed632b,gold=0xffd566
const planks=[0xc99260,0xb88051,0xbf8959,0xcd9766,0xc18959]
function buildLanding(k,d,index){
  const {x,start,edge,approach:[a,b]}=d,join=edge-depth
  const length=Math.hypot(x-a,start-b),yaw=Math.atan2(x-a,start-b)
  const paint=index?'#17637c':'#10705d'
  // Stone path to the railings, then a sloped timber ramp and level deck.
  k.out(0xbeb4a3,(x+a)/2,-.02,(start+b)/2,neck*2,.1,length+.9,yaw)
  for(const side of [-1,1]){
    const offset=side*(neck-.065)
    k.out(0xe4dbca,(x+a)/2+offset*Math.cos(yaw),.01,(start+b)/2-offset*Math.sin(yaw),.13,.05,length,yaw)
  }
  function deck(half,from,to){
    const count=Math.ceil((to-from)*4),step=(to-from)/count
    const tilt=-Math.atan2(level(d,to)-level(d,from),to-from)
    k.out(teak,x,level(d,(from+to)/2)-.125,(from+to)/2,half*2,.2,(to-from)/Math.cos(tilt),0,tilt)
    for(let i=0;i<count;i++){
      const z=from+step*(i+.5)
      k.out(planks[i%planks.length],x,level(d,z)-.021,z,half*2,.042,step-.009,0,tilt)
    }
  }
  deck(neck,start,start+ramp)
  deck(neck,start+ramp,join)
  deck(span,join,edge)
  function rail(u,z,v,w){
    const n=Math.ceil(Math.hypot(v-u,w-z)/1.85)
    for(let j=0;j<n;j++){
      const a=u+(v-u)*j/n,b=z+(w-z)*j/n,top=level(d,b)+1
      k.column(steel,a,top/2-.06,b,.12,top+.12,.12)
      k.cyl(cap,a,top+.04,b,.145,.08,.145)
    }
    for(const y of [.26,.53,.78,1]){
      k.line(y===1?teak:cap,[u,level(d,z)+y,z],[v,level(d,w)+y,w],y===1?.052:.014)
    }
  }
  for(const s of [-1,1]){
    const u=x+s*neck,v=x+s*span,bollard=x+s*.93
    rail(u,start,u,start+ramp)
    rail(u,start+ramp,u,join)
    rail(u,join,v,join)
    rail(v,join,v,edge)
    rail(v,edge,bollard,edge)
    k.column(steel,bollard,.45,edge,.15,1.12,.15)
    k.cyl(0x232d32,bollard,.37,edge+.15,.26,.47,.26)
    k.line(cap,[bollard-.15,1,edge],[bollard+.15,1,edge],.04)
  }
  // Life ring and two-sided station board are visible from both the
  // incoming water route and the footpath.
  const ring=j=>[x-2.4+.34*Math.cos(j*Math.PI/12),ground+.58+.34*Math.sin(j*Math.PI/12),join-.11]
  for(let j=0;j<24;j++)k.line(j%6<2?cap:orange,ring(j),ring(j+1),.072)
  const board=x+2.39
  k.column(steel,board,ground+1.27,join,.07,.6,.07)
  k.out(teak,board,ground+1.63,join,1.95,.52,.1)
  for(const s of [-1,1])k.sign(board,ground+1.63,join+s*.055,1.87,.45,s<0?Math.PI:0,d.name,'',paint)
  k.out(teak,x,ground-.085,edge+.085,1.46,.16,.17)
  k.box(gold,x,ground+.002,edge+.115,1.46,.009,.055)
  k.box(teak,x-1.43,ground+1.03,edge-.08,.87,.27,.08)
  k.sign(x-1.43,ground+1.03,edge-.125,.82,.22,Math.PI,boatNumber(index)+'  登船','',paint)
}

export function buildWestDocks(scene){
  const k=hallKit(scene,'西湖 · 划船码头',0,0)
  westDocks.forEach((d,i)=>buildLanding(k,d,i))
  k.line(steel,[45,westWater,floats],[55.45,westWater,floats],.022)
  for(let i=0;i<13;i++)k.ell(i%2?cap:orange,45.5+i*.8,westWater+.06,floats,.46,.29,.29)
  k.finish()
}
