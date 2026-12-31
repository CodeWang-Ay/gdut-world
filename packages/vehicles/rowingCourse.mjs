import {MathUtils} from 'three'

// Follow the bends of the navigable water instead of pointing through the bank.
export function course(from,to,points){
  const track=[[from.x,from.z],...points,[to.x,to.z]]
  const legs=track.slice(1).map(([u,v],i)=>{
    const [x,z]=track[i]
    return {x,z,u,v,length:Math.hypot(u-x,v-z)}
  })
  return (p,reverse)=>{
    let best,along=0,total=0
    for(const leg of legs){
      const dx=leg.u-leg.x,dz=leg.v-leg.z
      const t=MathUtils.clamp(((p.x-leg.x)*dx+(p.z-leg.z)*dz)/(leg.length*leg.length),0,1)
      const hit={t,d:Math.hypot(leg.x+t*dx-p.x,leg.z+t*dz-p.z)}
      if(!best||hit.d<best.d){
        best=hit
        along=total+hit.t*leg.length
      }
      total+=leg.length
    }
    let ahead=MathUtils.clamp(along+(reverse?-9:9),0,total)
    for(const {x,z,u,v,length} of legs){
      if(ahead<=length+1e-6){
        const yaw=Math.atan2(p.x-x-(u-x)*ahead/length,p.z-z-(v-z)*ahead/length)
        const arrow='↑↗→↘↓↙←↖'[(Math.round((p.yaw-yaw)*4/Math.PI)%8+8)%8]
        const distance=Math.round(best.d+(reverse?along:total-along))
        return arrow+'　'+(reverse?from:to).name+' · '+distance+' 米'
      }
      ahead-=length
    }
  }
}
