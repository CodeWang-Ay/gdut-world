import {STOREY} from './eastPaths.js'

// The canal dorms have solid interiors. Keep the landing and its access
// stair outside the footprint. Local u runs up the stairs, v across them.
const run=6.6,half=1.28
function bridge(name,left,right,north,south,turn){
  const x=(left+right)/2,z=south-1.85
  const frame=(u,v)=>turn?[left+u,z+v]:[x+v,north+u]
  const local=(a,b)=>turn?[a-left,b-z]:[b-north,a-x]
  const [l,n]=frame(-run,-half),[r,s]=frame(0,half)
  const stairs={left:l,right:r,north:n,south:s}
  const link={name,left,right,north,south,deck:STOREY,canal:true,stairs,frame,turn}
  link.height=(a,b,h,radius)=>{
    const [u,v]=local(a,b),margin=.19+radius
    if(u<0&&u>=-run&&Math.abs(v)<half+radius){
      const y=(1+u/run)*STOREY
      return Math.abs(v)<=half-margin&&Math.abs(y-h)<.32?y:null
    }
    if(u< -run&&Math.abs(v)<half-margin&&h<.32)return 0
    if(!h)return
    if(u<0||h<STOREY-.32||b>south-margin-(turn?.34:0)||a>right-margin)return null
    if(turn?b<north+margin+.5:a<left+margin)return null
    if(u<margin&&Math.abs(v)>half-margin)return null
    return STOREY
  }
  link.exit=(a,b)=>{
    const [u]=local(a,b)
    const path=turn&&u>=0?[[a,z,STOREY]]:[]
    if(u>=0)path.push([...frame(0,0),STOREY])
    path.push([...frame(-run,0),0],[...frame(-run-1,0),0])
    return path
  }
  return link
}
export const canalLinks=[
  bridge('西十三至西十六 · 东侧二楼天桥',128,132.4,108,239.5,false),
  bridge('西十三 ↔ 西十四 · 西侧二楼天桥',62.8,67.2,203,221,true)
]
export const canalStarts=canalLinks.map((a,i)=>({
  viewId:i?'west-short':'west-canal',label:a.name,area:'campus',firstPerson:true,
  x:(a.left+a.right)/2,z:i?218:213,ground:STOREY,yaw:0,pitch:-.07
}))
// Crossheads stand on the verges, clear of the three cross streets.
const piers=[110,120,136,146,159,166,181,190,201,206,219,227,238]
const contains=(a,x,z,r)=>x>=a.left-r&&x<=a.right+r&&z>=a.north-r&&z<=a.south+r
export const canalAt=(x,z,r=0)=>x<134+r&&canalLinks.find(a=>contains(a,x,z,r)||contains(a.stairs,x,z,r))
export const canalObstacle=(x,z,r)=>x<134+r&&(canalLinks.some(a=>contains(a.stairs,x,z,r))||
  Math.abs(x-130.2)<.34+r&&piers.some(v=>Math.abs(z-v)<.32+r))

export function buildCanalBridges(k,rail){
  const {box,out,sign}=k
  const ivory=0xfff9e7,metal=0x819d9b,jade=0x245c60,y=STOREY
  for(const {left,right,north,south,frame,turn} of canalLinks){
    const x=(left+right)/2,z=(north+south)/2,w=right-left,d=south-north
    out(0xe9deca,x,y-.11,z,w,.26,d)
    k.floor([[left,north],[right,north],[right,south],[left,south]],y+.028,'#d8d5c4')
    for(const side of [-1,1]){
      const rim=x+side*w/2
      out(ivory,rim,y-.19,z,.21,.47,d)
      box(0xe7bd71,rim+side*.1,y-.2,z,.05,.18,d)
      out(0xe0d8c5,rim-side*.38,y-.38,z,.34,.32,d)
      const u=rim-side*.14
      if(side>0||turn)rail(k,u,north,u,turn&&side<0?south-1.85-half:south,y)
      else for(const [a,b] of [[108,113],[116,151.5],[154.5,191.5],[194.5,229.5],[232.5,239.5]])
        rail(k,u,a,u,b,y)
      const [a,b]=frame(0,side*half)
      rail(k,a,b,...frame(0,side*(turn?1.71:w/2-.14)),y)
    }
    if(!turn)rail(k,left+.14,south-.14,right-.14,south-.14,y)
    if(!turn)for(const v of piers){
      out(ivory,x,1.5,v,.68,3,.64)
      out(0xd5cfbd,x,y-.54,v,w-.52,.42,.72)
    }
    // Flight and sloping handrails, with a clear landing at each end.
    const count=20
    for(let i=0;i<count;i++){
      const [a,b]=frame(-run+(i+.5)*run/count,0),h=y*(i+1)/count
      out(ivory,a,h/2,b,turn?run/count:half*2,h,turn?half*2:run/count)
    }
    for(const side of [-1,1]){
      for(let i=0;i<=5;i++){
        const [a,b]=frame(-run+i*run/5,side*half)
        box(metal,a,i*y/5+.52,b,.08,1.05,.08)
      }
      const [a,b]=frame(-run,side*half),[c,d]=frame(0,side*half)
      for(const h of [.55,1.04])k.line(metal,[a,h,b],[c,y+h,d],.04)
    }
    function doors(a,b,alongZ){
      for(const side of [-1,1]){
        const offset=side*.66
        box(0x98ada8,a+(alongZ?0:offset),y+1.03,b+(alongZ?offset:0),alongZ?.17:1.27,1.86,alongZ?1.27:.17)
        box(0x3b5058,a+(alongZ?0:offset),y+1.28,b+(alongZ?offset:0),alongZ?.18:1.1,1.14,alongZ?1.1:.18)
        box(0xe6dfcd,a+(alongZ?0:side*.12),y+.95,b+(alongZ?side*.12:0),alongZ?.25:.05,.52,alongZ?.05:.25)
      }
    }
    if(turn){
      for(const side of [-1,1]){
        const v=side<0?north+.48:south-.33
        box(jade,x,y+1.28,v,3.3,2.56,.12)
        doors(x,v,false)
        sign(x,y+2.14,v-side*.08,2.65,.48,side<0?0:Math.PI,side<0?'西十四栋  2F':'西十三栋  2F')
      }
    }else for(const [v,edge,label] of [[114.5,127,'西十六'],[153,128,'西十五'],[193,127,'西十四'],[231,127,'西十三']]){
      if(edge<left)out(ivory,left-.5,y-.12,v,1.24,.28,3.25)
      box(jade,edge+.08,y+1.28,v,.16,2.56,3.2)
      doors(edge+.08,v,true)
      sign(edge+.18,y+2.15,v,2.6,.46,Math.PI/2,label+'栋  2F')
      for(const side of [-1,1]){
        if(edge<left)out(ivory,left-.3,y/2,v+side*1.44,.43,y,.32)
        rail(k,edge,v+side*1.5,left+.14,v+side*1.5,y)
      }
    }
  }
}
