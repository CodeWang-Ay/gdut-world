import {soundOutput} from './gameSound.js'
import {randomSource} from './materials.js'

// All four motors share one waveform but run at slightly different rates.
// Each shaft revolution has three blade passes, matching the visible props.
// Use whole cycles for the motor and its slow pitch variation at the seam.
function rotorLoop(ctx){
  const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
  const samples=buffer.getChannelData(0),random=randomSource(173)
  let air=0
  for(let i=0;i<samples.length;i++){
    const t=2*Math.PI*i/samples.length
    const shaft=158*t+.46*Math.sin(3*t)+.15*Math.sin(11*t)+.04*Math.sin(29*t)
    const blade=shaft*3
    const pulse=Math.sin(blade)+.45*Math.sin(2*blade+.4)+.23*Math.sin(3*blade+.7)
    const motor=.31*Math.sin(shaft)+.09*Math.sin(14*shaft)
    // Filter the broadband prop wash and pulse it as each blade passes.
    air+=.28*(random()*2-1-air)
    samples[i]=.25*pulse+.27*motor+air*(.61+.24*Math.cos(blade))
  }
  return buffer
}

// Read the resolved flight velocity, so selecting a gear in a hover or
// pushing into a wall doesn't sound like travelling at full speed.
export function droneTone({speed,verticalSpeed=0,follow,distance=1.14}){
  const forward=Math.min(1,Math.sqrt(Math.max(0,speed*speed-verticalSpeed*verticalSpeed))/84)
  const climb=Math.max(-1,Math.min(1,verticalSpeed/24))
  const proximity=follow?Math.min(1.1,Math.sqrt(1.14/distance)):.84
  return {
    rate:1+.34*forward+.19*climb,
    level:proximity*(.083+.056*forward+.034*climb),
    wind:(follow?1:1.45)*(.012+.15*forward+.04*Math.abs(climb)),
    cutoff:370+forward*1150+Math.abs(climb)*260
  }
}

function propellers(ctx,volume){
  const master=ctx.createGain(),mix=ctx.createGain()
  master.gain.value=0
  mix.gain.value=0
  master.connect(soundOutput(ctx))
  mix.connect(master)
  function loop(buffer,output,rate,offset){
    const source=ctx.createBufferSource()
    source.buffer=buffer
    source.loop=true
    source.playbackRate.value=rate
    source.connect(output)
    source.start(0,offset)
    return source
  }
  const rotor=rotorLoop(ctx)
  const motors=[.981,.995,1.008,1.022].map((trim,i)=>({
    trim,source:loop(rotor,mix,.46*trim,.43*i)
  }))
  // Wind at the camera moves independently of the motor pitch.
  const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
  const data=noise.getChannelData(0),random=randomSource(381)
  for(let i=0;i<data.length;i++)data[i]=random()*2-1
  const filter=ctx.createBiquadFilter(),wind=ctx.createGain()
  wind.gain.value=0
  filter.type='bandpass'
  filter.Q.value=.75
  filter.connect(wind).connect(master)
  const air=loop(noise,filter,1,0)
  master.gain.setTargetAtTime(volume,ctx.currentTime,.09)
  return {
    update(f){
      const tone=droneTone(f),now=ctx.currentTime
      // Opposite arms compensate for pitch and roll during manoeuvres.
      motors.forEach(({source,trim},i)=>{
        const offset=(i<2?f.bank:-f.bank)+(i%2?f.tilt:-f.tilt)
        source.playbackRate.setTargetAtTime(tone.rate*trim+offset*.045,now,.095)
      })
      mix.gain.setTargetAtTime(tone.level,now,.068)
      filter.frequency.setTargetAtTime(tone.cutoff,now,.12)
      wind.gain.setTargetAtTime(tone.wind,now,.12)
    },
    stop(){
      const now=ctx.currentTime
      master.gain.setTargetAtTime(0,now,.03)
      for(const {source} of motors){
        source.playbackRate.setTargetAtTime(.42,now,.08)
        source.stop(now+.17)
      }
      air.stop(now+.17)
    }
  }
}

export function droneSound(){
  let ctx,voice
  function stop(){
    if(!ctx)return
    const old=ctx
    voice?.stop()
    ctx=voice=null
    setTimeout(()=>old.close().catch(()=>{}),190)
  }
  return {
    start(f,volume){
      if(!volume)return stop()
      try{
        ctx??=new AudioContext()
        if(ctx.state!=='running')ctx.resume().catch(()=>{})
        if(!voice){
          voice=propellers(ctx,volume)
          voice.update(f)
        }
      }catch{stop()} // A disabled audio device must not prevent take-off.
    },
    update(f){voice?.update(f)},
    stop
  }
}
