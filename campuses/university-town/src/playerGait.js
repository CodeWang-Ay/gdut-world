// A cycle is two steps. Shorten ground contact as speed rises so the
// planted foot matches the road without forcing an impossible leg span.
const {sin,cos,PI,hypot,exp}=Math
const clamp=x=>Math.min(1,Math.max(0,x))
const blend=(from,to,t)=>from+(to-from)*t

export function playerGait(){
  let lastX,lastZ,cycle=0,weight=0,run=0,heading=0,stance=.5
  function reset(){
    lastX=lastZ=undefined
    stance=.5
    cycle=weight=run=heading=0
  }
  function sample(p,dt){
    const dx=p.x-lastX,dz=p.z-lastZ,travel=hypot(dx,dz)
    lastX=p.x;lastZ=p.z
    if(!Number.isFinite(travel)||travel>2||dt<=0){
      cycle=weight=run=0
      stance=.5
      heading=p.yaw
      return {cycle,weight,run,heading,stance:.5}
    }
    const speed=travel/dt,moving=speed>.025
    if(moving){
      // Cap cadence instead of replaying a 68 cm walk at sprint speed.
      const frequency=Math.min(speed/1.36,1.03+.124*speed,1.92)
      cycle=(cycle+dt*frequency)%1
      stance=blend(stance,.68*frequency/speed,1-exp(-dt*20))
      run=blend(run,clamp((speed-1.65)/4.2),1-exp(-dt*14))
    }
    weight=blend(weight,moving?1:0,1-exp(-dt*(moving?22:26)))
    if(weight<.002&&!moving)weight=run=0
    const target=moving?Math.atan2(-dx,-dz):p.yaw
    const turn=target-heading
    heading+=Math.atan2(sin(turn),cos(turn))*(1-exp(-dt*17))
    return {cycle,weight,run,heading,stance}
  }
  return {sample,reset}
}

export function playerStep({cycle,stance,run,weight},side){
  const f=(cycle+(side<0?.5:0))%1
  const t=clamp((f-stance)/(1-stance))
  const lift=sin(PI*t)**2
  // Match contact velocity at both ends and limit overextension in flight.
  const reach=.34
  const z=f<stance?reach*(2*f/stance-1):
    reach*(1-2*t*t*(3-2*t))+2*reach*(1-stance)/stance*t*(1-t)*(1-2*t)*exp(-6*run*t*(1-t))
  const sole=blend(side*.049,z,weight)
  const toe=weight*run*lift*(.56+.76*cos(PI*t))
  const ankle=.09+weight*lift*(.116+run*(.203+.179*cos(PI*t)))+.096*Math.max(0,toe)
  const sweep=weight*(.137+.093*run)*sin(2*PI*(stance/2-f))
  return {sole,ankle,sweep,toe}
}
