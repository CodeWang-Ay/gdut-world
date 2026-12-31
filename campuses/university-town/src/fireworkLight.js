import * as T from 'three'

// Three parts of the sky can glow independently, but the ground is far
// enough away to see their combined light from one weighted position.
export function fireworkLight(){
  const bands=Array.from({length:3},()=>({position:new T.Vector3(),color:new T.Color(0),weight:0}))
  const position=new T.Vector3(),color=new T.Color(0),tint=new T.Color()
  const white=new T.Color(0xffffff)
  let sources=[],reduced
  function start(mesh,cascade,cues,reduce){
    reduced=reduce
    const u=mesh.material.uniforms
    sources=cues.concat(cascade.illumination).map(({at,x=0,y=0,kind,motto,outer,size,end})=>{
      const word=kind==='word',curtain=kind==='curtain',fan=kind==='fan'
      const point=new T.Vector3(x,y,0)
      if(word)point.multiplyScalar((motto?u.mottoScale:u.finaleScale).value)
      if(curtain||fan)point.multiply(cascade.curtain.scale)
      if(kind==='tree')point.multiply(cascade.tree.scale)
      mesh.localToWorld(point)
      const band=bands[Math.abs(x)<24?1:x<0?0:2]
      const power=curtain?.34:fan?.12:word?.14:.55*size
      const rise=curtain?.42:kind==='tree'?.34:reduced?.32:.085
      // A little incandescent white remains at the core of coloured shells.
      const dye=new T.Color(outer).lerp(white,.105)
      return {at,point,band,dye,power,rise,kind,duration:end?end-at:0,large:size>=1.6}
    })
  }
  function clear(){
    color.set(0)
    position.set(0,0,0)
    for(const b of bands){
      b.weight=0
      b.color.set(0)
      b.position.set(0,0,0)
    }
  }
  function update(time){
    clear()
    let total=0
    for(const s of sources){
      const age=time-s.at
      if(age<=0||age>=(s.duration||4.6))continue
      // Evaluate against the particle clock. A dropped frame can't queue
      // old flashes or change the length of the afterglow.
      const t=Math.max(0,age-s.rise)
      const attack=T.MathUtils.smoothstep(age,0,s.rise)
      let decay
      if(s.kind==='fan'){
        decay=1-T.MathUtils.smoothstep(t,.25,1.89)
      }else if(s.kind==='curtain'||s.kind==='tree'){
        decay=1-T.MathUtils.smoothstep(t,.42,3.95)
      }else if(s.large&&!s.duration){
        // The outer stars of the largest shells are still spreading
        // a second after ignition. Keep their light through that expansion.
        decay=.38*Math.exp(-4.1*t)+.62*(1-T.MathUtils.smoothstep(t,.16,3.72))
      }else{
        const embers=s.duration?1-T.MathUtils.smoothstep(age,s.duration*.42,s.duration):
          Math.exp(-.85*t)*(1-T.MathUtils.smoothstep(age,3.4,4.6))
        decay=.54*Math.exp(-4.1*t)+.46*embers
      }
      const weight=s.power*attack*decay
      const b=s.band
      b.weight+=weight
      b.position.addScaledVector(s.point,weight)
      b.color.add(tint.copy(s.dye).multiplyScalar(weight))
      total+=weight
    }
    if(!total)return
    // Limit volleys as a group, without changing the hue of any one burst.
    const gain=(reduced?.28:1)/Math.max(1,total)
    for(const b of bands)if(b.weight){
      position.add(b.position)
      b.position.divideScalar(b.weight)
      color.add(b.color.multiplyScalar(gain))
    }
    position.divideScalar(total)
  }
  return {start,clear,update,bands,position,color}
}
