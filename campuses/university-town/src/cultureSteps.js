import {MathUtils} from 'three'
import {buildCultureMotto} from './cultureMotto.js'

const {clamp,lerp,smoothstep}=MathUtils
export const porch=3.92,square=2.4
const steps=10,rise=(porch-square)/steps

// The three stair fans radiate from the two lobes of the foyer. Each edge
// has a station at the upper landing and another at the plaza, in +Z order.
const edges=[[495,495],[500,498],[506.5,506],[514.4,514.2],[524.4,525.5],[537.4,534.4],[561,561]]
const bays=['','stairs','以文化人','stairs','以美育人','stairs']
const boundary=(i,t)=>lerp(...edges[i],t)
const turnX=889,turnZ=495,inner=6,outer=9.49
export const onApproach=(x,z)=>x>=turnX&&x<927&&z>=turnZ-outer&&z<=561

// Widen the flat base under the two wings, tapering back to the existing
// lawn grades where the plaza meets the garden at X=927.
export function baseAt(x,z){
  const wing=clamp((x-865)/30,0,1)*clamp((927-x)/6,0,1)
  const bank=clamp((39-Math.abs(z-531)+wing*(z<531?9:3))/12,0,1)
  return .04+(square-.04)*bank*clamp((x-838)/13,0,1)
}

// Use a circular nose across the theatre entrance. Match its tangent at
// Z=538 to the short curve leading up from the valley between the flights.
const radius=17,join=Math.sqrt(radius**2-10**2)
function profile(z,crest,valley,peak){
  if(z<511)return crest-.051*(511-z)**2
  if(z<526)return lerp(crest,valley,smoothstep(z,511,526))
  if(z<538){
    const t=(z-526)/12
    return lerp(valley,peak+join-radius,smoothstep(t,0,1))+120/join*t*t*(t-1)
  }
  return peak-radius+Math.sqrt(Math.max(0,radius**2-(z-548)**2))
}
const lip=z=>profile(z,911.55,909.56,916.35)
const foot=z=>profile(z,917.36,914.84,922.86)
const depth=(x,z)=>(x-lip(z))/(foot(z)-lip(z))
const edgeX=(z,t)=>lerp(lip(z),foot(z),t)
const at=(z,t,h=0)=>[edgeX(z,t),lerp(porch,square,t)+h,z]
const turnHeight=(t,r)=>lerp(porch,baseAt(turnX,turnZ-r),t)
export function stairAt(x,z){
  if(z<turnZ&&x>=turnX){
    const r=Math.hypot(x-turnX,z-turnZ)
    if(r>=inner&&r<=outer)return turnHeight(Math.atan2(turnZ-z,x-turnX)*2/Math.PI,r)
  }
  if(x<895||z<turnZ||x>=foot(z))return baseAt(x,z)
  return lerp(porch,square,Math.max(0,depth(x,z)))
}

export function approachBlocked(x,z,r){
  if(x>=turnX-r&&z<=turnZ+r){
    const d=Math.hypot(x-turnX,z-turnZ)
    if(Math.abs(d-inner)<r+.08||Math.abs(d-outer)<r+.08)return true
  }
  if(z<turnZ-r||z>561+r||x<895-r)return false
  if(z<turnZ+r&&x>=turnX+outer-r&&x<foot(z)+r)return true
  if(z>561-r&&x<foot(z)+r)return true
  const t=depth(x,z),pad=r/(foot(z)-lip(z))
  if(t < -pad || t > 1+pad)return false
  return bays.some((kind,i)=>kind!=='stairs'&&z>=boundary(i,t)-r&&z<=boundary(i+1,t)+r)
}

// The small return curls round the north end of the gallery. Its last
// tread takes the crossfall of the path, so neither edge ends in a drop.
function buildReturn(k,panels,tile){
  const n=20
  function p(t,r,level=t,dy=0){
    const angle=t*Math.PI/2
    return [turnX+r*Math.cos(angle),turnHeight(level,r)+dy,turnZ-r*Math.sin(angle)]
  }
  for(let i=0;i<n;i++){
    const t=i/n,f=(i+1)/n
    tile.quad(p(t,inner),p(t,outer),p(f,outer,t),p(f,inner,t),0xdadfe3)
    panels.quad(p(f,inner,t),p(f,outer,t),p(f,outer),p(f,inner),0x818994)
    for(const r of [inner,outer]){
      panels.quad(p(t,r,t,.2),p(f,r,f,.2),p(f,r,f,-3.9),p(t,r,t,-3.9),0xe2e7e9)
      for(const h of [.21,.43,1])k.line(0xfafafa,p(t,r,t,h),p(f,r,f,h),.054)
      k.line(0xe8eef0,p(t,r,t,.2),p(t,r,t,1),.037)
    }
  }
}

export function buildSteps(k,panels,tile,grass,lights){
  const white=0xf5f6f5
  buildReturn(k,panels,tile)
  for(const [i,kind] of bays.entries()){
    const plant=kind!=='stairs'
    const n=Math.ceil(Math.max(boundary(i+1,0)-boundary(i,0),boundary(i+1,1)-boundary(i,1))*2)
    const station=(j,t)=>lerp(boundary(i,t),boundary(i+1,t),j/n)
    for(let j=0;j<n;j++){
      const u=station(j,0),v=station(j+1,0)
      tile.quad([895,porch,u],[895,porch,v],at(v,0),at(u,0),0xdde1e5)
      if(plant){
        // Guard panels follow the concave rear edge of the lawn. Keep the
        // low front and sides open so the free-standing lettering reads.
        for(const h of [.1,.87])k.line(white,at(u,0,h),at(v,0,h),.047)
        for(const a of [u,(u+v)/2])k.line(white,at(a,0),at(a,0,.87),.024)
      }
      for(let m=0;m<steps;m++){
        const t=m/steps,f=(m+1)/steps
        const a=station(j,t),b=station(j+1,t),c=station(j+1,f),d=station(j,f)
        if(plant){
          grass.quad(at(a,t),at(b,t),at(c,f),at(d,f),0xccccbb)
        }else{
          const p=at(c,f,rise),q=at(d,f,rise)
          tile.quad(at(a,t),at(b,t),p,q,0xe1e5eb)
          panels.quad(q,p,at(c,f),at(d,f),0x838b96)
          panels.quad([q[0]-.075,q[1]+.008,d],[p[0]-.075,p[1]+.008,c],p,q,0xabb2bb)
        }
      }
    }
    if(!plant)continue
    for(const side of [i,i+1]){
      for(let j=0;j<steps;j++){
        const t=j/steps,f=(j+1)/steps,a=boundary(side,t),b=boundary(side,f)
        panels.quad(at(a,t),at(b,f),at(b,f,.18),at(a,t,.18),0xadb7c0)
        k.line(white,at(a,t,.18),at(b,f,.18),.069)
      }
    }
    if(kind){
      const t=.76,l=boundary(i,t)+.8,h=boundary(i+1,t)-.8
      const x=edgeX(l,t),u=edgeX(h,t),width=Math.hypot(h-l,u-x)
      buildCultureMotto(k,lights,kind,(x+u)/2,(l+h)/2,width,Math.min(2.14,width*.29),
        Math.PI/2+Math.atan2(u-x,h-l),stairAt)
    }
  }
  panels.quad([895,square,495],[895,porch,495],[895,porch,497],[895,square,497],0xc7c7c2)
  for(const z of [turnZ,561]){
    const start=z===turnZ?lip(z):895
    panels.quad([start,square,z],at(z,1),at(z,0),[start,porch,z],0xc7c7c2)
    if(z!==turnZ){
      k.line(white,[start,porch+.94,z],at(z,0,.94),.045)
      for(let i=start;i<lip(z);i+=1.26)k.cyl(white,i,porch+.46,z,.064,.98,.064)
    }
    k.line(white,at(z,0,.94),at(z,1,.94),.045)
    for(let j=0;j<=6;j++)k.cyl(white,...at(z,j/6,.46),.064,.98,.064)
  }
  // The dark stone bands continue the two approach axes into the plaza.
  for(let z=504;z<=558;z+=3){
    const a=foot(z),b=z===516||z===546?927:930.9
    k.out(0x74777a,(a+b)/2,square+.008,z,b-a,.018,.26)
    k.out(0x575c61,a+1.25,square+.012,z+1.48,.32,.019,.32)
  }
}
