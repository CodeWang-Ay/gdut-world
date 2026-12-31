import {CatmullRomCurve3,Vector3,MathUtils} from 'three'

// Survey frame in metres. Looking from the bridge towards the pavilion,
// u runs to the right and v increases back towards the bridge abutment.
export const pavilion={x:1095,z:1075.13,yaw:Math.atan2(11,3.87),turn:.255,rise:1.64}
const {x:X,z:Z,yaw}=pavilion,c=Math.cos(yaw),s=Math.sin(yaw)
export const toCampus=([u,v])=>[X+c*u+s*v,Z-s*u+c*v]
export const toGarden=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
export const nearPavilion=(x,z,r=5)=>(x-X)**2+(z-Z)**2<r*r
const curve=points=>new CatmullRomCurve3(points.map(([u,v])=>new Vector3(u,0,v)))
const {smoothstep}=MathUtils
const bank=curve([[-2.5,-21.8],[-9.65,-15.3],[-14.5,-10.2],[-17.8,-4],[-18.4,2.5],
  [-17,8],[-13.95,11.36],[-8.7,12.94],[-3,12.65],[0,11.66],[3,10.68],
  [9,10.35],[14,9.04],[20.6,5.62],[28.6,1.4],[35,-2.4],[41,-9.4]])
export const promenadeWidth=3.15
export const shoreline=bank.getSpacedPoints(144).map((p,i)=>{
  const t=bank.getTangentAt(i/144)
  return {u:p.x,v:p.z,du:t.x,dv:t.z}
})
export const edgePoint=({u,v,du,dv},inset)=>[u+dv*inset,v-du*inset]
export function bankHeight(u,v){
  const y=.05+.16*smoothstep(Math.abs(u),2.3,5.8)+.075*smoothstep(11.2-v,0,2)
  return .018+(y-.018)*(1-smoothstep(Math.max(u-19,-v),17,21))
}
export function inland(u,v){
  let dist=Infinity,nearest
  for(const p of shoreline){
    const d=(u-p.u)**2+(v-p.v)**2
    if(d<dist){dist=d;nearest=p}
  }
  return (u-nearest.u)*nearest.dv-(v-nearest.v)*nearest.du
}

// A level plinth, a rounded bank and a second, lower ridge under the
// flowering trees. The same profile drives the mesh, footfalls and arrows.
export function lawnHeight(u,v,d=inland(u,v)){
  const r=Math.hypot(u*.88,v*(v>0?1:.75))
  const hill=pavilion.rise*(1-smoothstep(r,4.65,12.4))
  const ridge=2.01*(1-smoothstep(Math.abs(v+u*.66-1.4),1,9))*smoothstep(u,1,15)
  const fade=1-smoothstep(Math.max(-v-2,u-8),17,23)
  const rim=bankHeight(u,v)
  // The narrow path meets the top tread above the brick promenade.
  const approach=(.54+.28*(8.55-v))*(1-smoothstep(Math.abs(u+1.22),2.24,3.28))*
    smoothstep(v,4.1,6.65)*(1-smoothstep(v,8.68,10.14))
  const lawn=fade*Math.max(hill,ridge,.085)
  return Math.max(approach,rim+(lawn-rim)*smoothstep(d,promenadeWidth,7.15))
}
export const entrance=curve([[1.08,4.05],[.67,4.69],[-.59,5.77],[-1.46,7.39],[-1.32,8.69]])
export const backPath=curve([[-1.1,-4.02],[.42,-5.52],[4.15,-7.37],[8.9,-8.22],[13.5,-10.25],[16.7,-15.3],[16.84,-21.83]])
export const ridgePath=curve([[6.2,-7.89],[9.4,-4.44],[11.18,-4.42],[14.5,-7.08],[20.7,-9.55],[28.1,-13.73]])
export const sideSteps=curve([[11.18,-4.42],[12.7,-2.6],[15.52,.84],[18.5,3.3]])
// The stepped fan tapers towards the lawn. Leave a continuous strip
// of brick along its foot for pedestrians following the waterline.
export const frontSteps=Array.from({length:5},(_,i)=>({
  v:8.55+i*.315,y:.545-i*.105,w:4.02+i*.22,depth:.315
}))
export function gardenHeight(u,v){
  const d=inland(u,v)
  if(d<0||v< -25||u>41||u< -19)return 0
  const turf=lawnHeight(u,v,d)
  for(const step of frontSteps)if(v>=step.v&&v<step.v+step.depth&&Math.abs(u+1.22)<step.w/2)
    return Math.max(turf,step.y)
  return turf
}
