import {MathUtils} from 'three'
const {clamp,smoothstep}=MathUtils

// Both showroom and road cameras drive the same linkage. The beam only
// comes on at full extension and goes out before either lid starts down.
export function popupLights(studio,render){
  let mode='auto',night=false,requested=studio,open=studio?1:0
  let inFront=false,demoTime=0
  const target=()=>demoTime>0?!requested:requested
  const lit=()=>target()&&open===1
  const update=()=>render(smoothstep(open,0,1),lit())
  const automatic=()=>mode==='on'||(mode==='auto'&&(studio||night))
  function request(on){
    if(on===requested)return
    requested=on
    demoTime=0
    update()
  }
  function cancelDemo(){
    demoTime=0
    update()
  }
  function tickLights(dt,angle){
    // A single cycle on each pass across the nose. Keep two different
    // thresholds so small camera corrections don't trigger a second flip.
    const before=target()
    if(angle==null){
      inFront=false
      demoTime=0
    }else{
      const facing=-Math.cos(angle)
      if(facing<.34)inFront=false
      if(!inFront&&facing>.59){
        inFront=true
        // With the lights on, dip briefly then reopen. In daylight hold
        // the lamps up long enough for the camera to cross the front.
        demoTime=requested?.9:3.4
      }else demoTime=Math.max(0,demoTime-dt)
    }
    const raised=target()
    if(open===Number(raised)&&raised===before)return false
    open=clamp(open+(raised?1:-1)*dt/.43,0,1)
    update()
    return true
  }
  update()
  return {
    tickLights,cancelDemo,request,
    get raised(){return target()},
    get lit(){return lit()},
    setLights(value){
      mode=value
      request(automatic())
    },
    animate(state){
      night=!!state.night
      request(state.headlights??automatic())
    }
  }
}
