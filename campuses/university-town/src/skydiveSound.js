import {soundOutput} from './gameSound.js'
import {randomSource} from './materials.js'

// Four blades per shaft, 21 revolutions a second. Use whole cycles so the
// turbine, propeller and slow variations in RPM wrap together.
function flightAudio(ctx){
  const rate=ctx.sampleRate,random=randomSource(748528)
  const engine=ctx.createBuffer(1,2*rate,rate),noise=ctx.createBuffer(1,2*rate,rate)
  const motor=engine.getChannelData(0),air=noise.getChannelData(0)
  let wash=0
  for(let i=0;i<motor.length;i++){
    const t=Math.PI*i/rate
    const shaft=42*t+.046*Math.sin(3*t)+.015*Math.sin(11*t),blade=4*shaft
    air[i]=2*random()-1
    wash+=.19*(air[i]-wash)
    motor[i]=.31*Math.sin(blade)+.15*Math.sin(2*blade+.7)+.08*Math.sin(3*blade)
      +.025*Math.sin(37*shaft)+wash*(.65+.32*Math.cos(blade))
  }
  function gain(output){
    const node=ctx.createGain()
    node.gain.value=0
    node.connect(output)
    return node
  }
  const master=gain(soundOutput(ctx)),engines=gain(master),wind=gain(master)
  function play(buffer,output,loop=false,offset=0){
    const source=ctx.createBufferSource()
    source.buffer=buffer
    source.loop=loop
    source.connect(output)
    source.start(0,offset)
    return source
  }
  const props=[-1,1].map(side=>{
    const pan=ctx.createStereoPanner?.()
    if(pan){
      pan.pan.value=.45*side
      pan.connect(engines)
    }
    return play(engine,pan??engines,true,side>0?.63:0)
  })
  const filter=ctx.createBiquadFilter()
  filter.type='bandpass'
  filter.Q.value=.72
  filter.connect(wind)
  const stream=play(noise,filter,true,1.13)

  // A sharp fabric snap with a longer rustling tail, or a softer footfall.
  function impact(canopy){
    const buffer=ctx.createBuffer(1,Math.ceil(rate*(canopy?.64:.28)),rate)
    const samples=buffer.getChannelData(0)
    let rustle=0
    for(let i=0;i<samples.length;i++){
      const t=i/rate
      rustle+=(canopy?.34:.16)*(air[i]-rustle)
      const thump=Math.sin(355*t+12*(1-Math.exp(-45*t)))*Math.exp(-26*t)
      samples[i]=Math.min(1,t*250)*(canopy?.38:.22)*
        (thump+rustle*(Math.exp(-(canopy?9:22)*t)+Math.exp(-95*t)))
    }
    play(buffer,master)
  }
  let previous
  return {
    update({phase,phaseTime=0,time=0,vy=0,open=0},volume){
      const now=ctx.currentTime,aboard=phase==='plane'
      if(previous&&previous!==phase&&(phase==='opening'||phase==='landed'))impact(phase==='opening')
      previous=phase
      const exit=phase==='fall'?Math.exp(-phaseTime*1.7):0
      const rush=aboard?.48:Math.min(1,Math.max(0,vy/57)+.82*exit)*(1-.6*open)
      const gust=1+.09*Math.sin(3*time)+.05*Math.sin(7*time)
      master.gain.setTargetAtTime(volume,now,.055)
      engines.gain.setTargetAtTime(aboard?.15:.11*exit,now,.1)
      props.forEach((source,i)=>{
        source.playbackRate.setTargetAtTime((aboard?1:.84)+.011*(i-.5),now,.22)
      })
      filter.frequency.setTargetAtTime(320+1270*rush*gust,now,.12)
      wind.gain.setTargetAtTime(phase==='landed'?0:(.046+.22*rush)*gust,now,.085)
    },
    stop(){
      const now=ctx.currentTime
      master.gain.setTargetAtTime(0,now,.025)
      for(const source of [...props,stream])source.stop(now+.15)
    }
  }
}

export function skydiveSound(){
  let ctx,voice,level
  function stop(){
    if(!ctx)return
    const old=ctx
    try{voice?.stop()}catch{}
    ctx=voice=null
    setTimeout(async()=>{try{await old.close()}catch{}},175)
  }
  function update(state,volume=level){
    level=volume
    try{voice?.update(state,volume)}catch{stop()}
  }
  function start(state,volume){
    if(!volume)return stop()
    try{
      ctx??=new AudioContext()
      if(ctx.state!=='running')ctx.resume().catch(()=>{})
      voice??=flightAudio(ctx)
      update(state,volume)
    }catch{stop()}
  }
  return {start,update,stop}
}
