import {Quaternion,Vector3} from 'three'
import {bars,rowAt,schoolName,floorName} from './valleyPlan.js'
import {teachingFive} from './teachingFive.js'
import {valleyBridge} from './valleyBridge.js'

// Two 13-tread flights meet at the east half-landing. All heights are in
// metres, including the continuous surface used by the first-person camera.
const half=2.6,run=2*half,edge=8,lane=1.72,depth=2*lane
export const stairs=bars.flatMap(z=>{
  const s=z===475?-1:1
  return [z===622?1030.6:1035.5,1101.5,1152.5,z===521||z===581?1193.5:1178,1220.5].map(x=>{
    const five=x===1030.6,{id:building,n}=rowAt(x,z)
    const west=five?1025.16:x-4.5,east=x+4.5
    const bridge=z-edge-depth===valleyBridge.south&&valleyBridge.x>west&&valleyBridge.x<x-half
    return {x,z,s,n,five,building,west,east,gate:[west,x-half],bridge}
  })
})

export function stairGates(z,s){
  return stairs.filter(t=>t.z===z&&t.s===s).map(t=>t.gate)
}

// Use the previous height to select the flight in a stack. A side entry
// cannot snap a walker onto the other flight or onto an adjacent floor.
export function stairHeight(x,z,prev=0,r=.235){
  if(x<1025-r||x>1225+r||z<463-r||z>634+r)return
  for(const t of stairs){
    const q=(z-t.z)*t.s-edge
    if(q<0||q>depth+r||x<t.west-r||x>t.east+r)continue
    const u=x-t.x,margin=r+.06
    // At grade the west landing also opens directly onto the courtyard.
    if(q>=depth-.37-r){
      const pierX=t.west+(t.five?.46:.27)
      if(Math.abs(x-pierX)<.27+r||x>t.east-.54-r||t.five&&Math.abs(x-1028.1)<.27+r)return null
    }
    if(prev===0&&u<-half-margin)return x<t.west||q>depth?undefined:0
    // The 2F landing also opens north onto the research institute bridge.
    if(t.bridge&&prev===valleyBridge.y&&q>=depth-margin&&x>t.west+margin&&u<-half-margin)return prev
    if(q>=depth-margin||x<t.west+margin||x>t.east-margin)return null
    if(q<=margin&&u>=-half-margin)return null
    if(Math.abs(q-lane)<margin&&Math.abs(u)<half+margin)return null
    const outer=q>lane
    // The lower end of the descending lane and the upper end of the
    // ascending one have guardrails instead of a further flight.
    if(u>=-half-margin&&u<-half&&(outer?prev<.25:prev>(t.n-1)*4-.25))return null
    const ascent=Math.min(2,Math.max(0,(u+half)*2/run))
    const offset=outer?4-ascent:ascent
    const level=Math.round((prev-offset)/4)
    const y=4*level+offset
    if(Math.abs(y-prev)>.235||y<0||y>4*(t.n-1))return null
    if(u>-half&&(level<0||level>=t.n-1))return null
    return y
  }
}

const jade=0x527261,rail=0x415c56,cream=0xe6dfcb
const pitch=Math.atan2(2,run),slope=Math.hypot(run,2)
const ascentRotation=new Quaternion().setFromAxisAngle(new Vector3(0,0,1),pitch)
const descentRotation=ascentRotation.clone().invert()
function buildTower(k,t){
  const {box,out,solid,sign}=k
  const {x,z,s,n,west,east,five,building}=t
  const green=five?0x36594b:jade
  const v=q=>z+s*(edge+q)
  const gateX=(west+x-half)/2
  if(five)teachingFive(k,4*n)
  else{
    for(const a of [west+.27,east-.27]){
      out(cream,a,2*n,v(depth-.1),.54,4*n,.54)
      solid(a,v(depth-.1),.54,.54)
    }
    // Keep the west gate clear even when a radius overlaps the ground gallery.
    solid((x-half+east)/2,v(lane),east-x+half,depth)
    box(green,x,4*n-.36,v(lane),10.59,.94,5.03)
    box(0x7b7870,x,4*n+.16,v(lane),10.04,.16,4.59)
    if((z===475||z===622)&&(x===1035.5||x===1152.5)){
      sign(x,4*n-.38,v(lane+2.544),4.52,.94,s>0?0:Math.PI,'教 '+building,'','#587558','#ffeb93')
    }
  }
  function barrier(a,b,q,p,y){
    const w=Math.abs(a-b)+.06,d=Math.abs(q-p)+.06
    for(const h of [.23,.48,.73,1])box(rail,(a+b)/2,y+h,v((q+p)/2),w,.063,d)
    for(const u of [0,.5,1])box(rail,a+(b-a)*u,y+.51,v(q+(p-q)*u),.065,1.02,.065)
  }
  box(0xbdb9ae,gateX,-.01,v(lane),x-half-west,.12,depth)
  for(let i=0;i<n;i++){
    const y=4*i
    if(i>0){
      box(green,gateX,y-.18,v(lane),x-half-west,.36,depth)
      barrier(west,west,0,depth,y)
      if(t.bridge&&y===valleyBridge.y)barrier(x-half,valleyBridge.east,depth,depth,y)
      else barrier(west,x-half,depth,depth,y)
    }
    if(i===0)barrier(x-half,x-half,lane,depth,y)
    if(i===n-1)barrier(x-half,x-half,0,lane,y)
    box(0x35534a,gateX,y+2.88,v(.09),1.77,.42,.11)
    sign(gateX,y+2.88,v(.028),1.71,.38,s===1?Math.PI:0,schoolName(building)+'  '+(building===3&&!i?'B1':floorName(building,i)+'F')+'  楼梯','','#35534a','#fff6d8')
    const soffit=i<n-1?3.64:five?3.31:3.17
    for(const side of [-1,1])box(rail,gateX+side*.59,y+(soffit+3.08)/2,v(.09),.04,soffit-3.08,.04)
    for(const q of [lane*.5,lane*1.5])box(0xfff8cf,gateX,y+soffit-.033,v(q),1.45,.054,.145)
    if(i===n-1)break
    const mid=(x+half+east)/2
    box(green,mid,y+1.82,v(lane),east-x-half,.36,depth)
    barrier(east,east,0,depth,y+2)
    barrier(x+half,east,0,0,y+2)
    barrier(x+half,east,depth,depth,y+2)
    for(const dir of [1,-1]){
      const base=y+(dir===1?0:2),center=v(lane*(1-dir*.5))
      const rotation=dir===1?ascentRotation:descentRotation
      box(green,x,base+.83,center,slope,.29,lane,rotation)
      for(let j=0;j<13;j++){
        const u=x+dir*(j-6)*run/13,h=base+(j+1)*2/13
        box(0xbab6ac,u,h-.103,center,run/13+.002,.206,lane-.035)
        if(j===0||j===12)box(0xeaca78,u-dir*.155,h+.005,center,.063,.01,lane-.18)
      }
      for(const q of [lane,lane*(1-dir)]){
        const local=v(q)
        box(green,x,base+1,local,slope+.03,.43,.11,rotation)
        for(const dy of [.42,.69,1])box(rail,x,base+1+dy,local,slope,.071,.071,rotation)
        for(const f of [-1,0,1])box(rail,x+half*f,base+1.55+dir*f,local,.071,.95,.071)
      }
    }
  }
}

export function valleyStairs(k){
  for(const t of stairs)buildTower(k,t)
}
