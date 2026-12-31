import {twinEast,twinWalks} from './twinPlan.js'
import {buildTech} from './techBuildings.js'
import {buildTwinTeaching} from './twinTeaching.js'
import {hallKit} from './campusHallKit.js'
import {nearestLane} from './campusPlan.js'

const ivory=0xe9e0c9,post=0xdad1b9
const sides=[-1,1]

export function buildEastArcade(scene){
  const k=hallKit(scene,'创新大道 · 教学楼与风雨连廊',0,0)
  const {out,box,solid}=k
  const tech=buildTech(scene)
  function canopy(x,z,u,v,width){
    const along=x!==u,L=Math.hypot(x-u,z-v)
    const at=(a,t)=>along?[x+a,z+t]:[x+t,z+a]
    const beam=(color,h,t,w,d)=>out(color,(x+u)/2+(along?0:t),h,(z+v)/2+(along?t:0),along?L:w,d,along?w:L)
    beam(0xccc5b5,5.96,0,width-.48,.48)
    for(const t of sides){
      beam(ivory,5.85,t*(width/2-.12),.25,.7)
      beam(0x957d68,5.59,t*(width/2-.13),.16,.14)
      beam(0x8e9391,6.206,t*(width/2-.42),.11,.045)
    }
    const spans=9 // Centre the middle bay over the cross path.
    for(let i=0;i<=spans;i++){
      const a=i*L/spans,[mx,mz]=at(a,0)
      box(0xb1aa9d,mx,6.212,mz,along?.072:width,.025,along?width:.072)
      const road=nearestLane(mx,mz)
      if(road.d<road.s.width/2+3.52||x===twinWalks[0]&&(i===0||i===spans))continue
      for(const t of sides){
        const [px,pz]=at(a,t*(width*.5-.45))
        out(post,px,2.89,pz,.58,5.77,.58)
        box(0x877d6a,px,.36,pz,.66,.72,.66)
        solid(px,pz,.6,.6)
      }
    }
  }
  for(const x of twinWalks)canopy(x,521.5,x,578.5,5)
  k.finish()
  return {twins:buildTwinTeaching(scene),blocked:(x,z,r)=>x>1090&&x<twinEast&&z>366&&z<696&&(k.blocked(x,z,r)||z<467&&tech.blocked(x,z,r))}
}
