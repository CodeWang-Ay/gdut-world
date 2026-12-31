import {soundOutput} from './gameSound.js'

// A short pressure wave, muffled rumble and scattered sparks. Render once
// per show so a whole volley can share a single buffer.
function shell(ctx){
  const rate=ctx.sampleRate,buffer=ctx.createBuffer(1,Math.ceil(rate*1.6),rate)
  const samples=buffer.getChannelData(0)
  const low=1-Math.exp(-1100/rate),high=1-Math.exp(-12500/rate)
  let rumble=0,hiss=0,spark=0
  const decay=Math.exp(-170/rate)
  for(let i=0;i<samples.length;i++){
    const t=i/rate,noise=Math.random()*2-1
    rumble+=low*(noise-rumble)
    hiss+=high*(noise-hiss)
    const thump=Math.sin(310*t+21*(1-Math.exp(-18*t)))*Math.exp(-12*t)
    spark*=decay
    if(t>.1&&Math.random()<39/rate)spark=(.2+.6*Math.random())*Math.exp(-2*t)
    const tail=2.6*rumble*Math.exp(-3.6*t)+hiss*(spark+.45*Math.exp(-33*t))
    samples[i]=Math.min(1,t*300)*Math.tanh(.68*thump+tail)
  }
  return buffer
}

export function fireworkSound(){
  let ctx,output,buffer,last=-Infinity
  const voices=new Set()
  function close(){
    if(!ctx)return
    for(const source of voices)source.stop()
    voices.clear()
    ctx.close().catch(()=>{})
    ctx=buffer=output=null
  }
  try{
    ctx=new AudioContext()
    if(ctx.state!=='running')ctx.resume().catch(()=>{})
    output=soundOutput(ctx)
    buffer=shell(ctx)
  }catch{close()}
  function burst(size=1){
    // Merge simultaneous shells and let the report trail the light.
    if(!ctx||ctx.currentTime-last<.075)return
    last=ctx.currentTime
    const source=ctx.createBufferSource(),level=ctx.createGain()
    source.buffer=buffer
    source.playbackRate.value=1.19-.23*size+.1*Math.random()
    level.gain.value=.12+.14*size
    source.connect(level).connect(output)
    voices.add(source)
    source.onended=()=>{voices.delete(source);source.disconnect();level.disconnect()}
    source.start(last+.16)
  }
  return {burst,close}
}
