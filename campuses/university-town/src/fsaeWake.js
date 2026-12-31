import * as T from 'three'
import {carSpeedLimits} from '../../../packages/vehicles/speed.js'

// Two channels between the rear diffuser fins. The two glows, ribbons and
// short-lived sparks share one draw call, attached to the sprung chassis.
function makeWake(body){
  const geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2))
  const streams=[]
  for(const side of [-1,1])for(let i=0;i<8;i++)streams.push(side,i)
  geometry.setAttribute('stream',new T.InstancedBufferAttribute(new Float32Array(streams),2))
  geometry.instanceCount=streams.length/2
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    uniforms:{time:{value:0},power:{value:0}},
    vertexShader:`
      attribute vec2 stream;
      uniform float time,power;
      varying vec2 coord;
      varying float layer,opacity,phase;
      void main(){
        float side=stream.x;
        layer=stream.y;
        phase=time*16.+side*2.4;
        coord=position.xy;
        opacity=power;
        vec4 eye=modelViewMatrix*vec4(side*.249,.123,1.166,1.);
        if(layer<.5){
          eye.xy+=position.xy*(.116+.102*power);
        }else{
          // Project the local flow direction so the ribbon stays legible
          // from the chase camera as well as from a low side view.
          vec3 flow=mat3(modelViewMatrix)*vec3(.052*side,.061,1.);
          vec2 along=flow.xy*(-eye.z)+eye.xy*flow.z;
          vec2 across=vec2(along.y,-along.x)/max(.001,length(along));
          float span=.12+(.92+.038*sin(phase))*smoothstep(.38,1.,power);
          if(layer<1.5){
            eye.xyz+=flow*span*uv.y;
            eye.xy+=across*position.x*(.15-.085*uv.y);
            coord.y=uv.y;
          }else{
            float seed=layer*7.13+side*2.76;
            float life=fract(time*(2.8+.72*sin(seed))+seed);
            float offset=sin(seed*3.7)*(.044+.145*life);
            eye.xyz+=flow*span*(.08+life+.066*position.y);
            eye.xy+=across*(offset+.012*position.x);
            opacity=smoothstep(.77,1.,power)*sin(life*3.141593);
          }
        }
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 coord;
      varying float layer,opacity,phase;
      void main(){
        float r=dot(coord,coord);
        float core=exp(-13.*r);
        float aura=pow(max(0.,1.-r),3.);
        float intensity=opacity;
        if(layer>.5 && layer<1.5){
          float t=coord.y;
          float wave=phase-14.*t;
          float x=coord.x+.082*t*sin(wave)+.05*t*sin(1.64*wave);
          float edge=abs(x)-.32-.06*sin(wave);
          core=exp(-68.*x*x)+.46*exp(-350.*edge*edge);
          aura=exp(-4.5*x*x);
          intensity*=1.-smoothstep(.08,1.,t);
        }else if(layer>1.5){
          core=exp(-2.8*r);
        }
        vec3 blue=mix(vec3(.045,.35,1.),vec3(.03,.86,1.),aura);
        vec3 color=mix(blue,vec3(.91,1.,1.),core);
        gl_FragColor=vec4(color,intensity*min(1.,.76*aura+.69*core));
      }`
  })
  const wake=new T.Mesh(geometry,material)
  wake.name='FSAE · 电能尾流'
  wake.frustumCulled=false
  body.add(wake)
  return wake
}

export function fsaeWake(body){
  let wake
  return ({speed,thrust,engineTime,speedLimit,braking,reversing})=>{
    if(!thrust||braking||reversing||!(speed>10/3.6)){
      if(wake){
        wake.visible=false
        wake.material.uniforms.power.value=0
      }
      return
    }
    // Thrust already ramps down on lift-off and cuts out under braking.
    wake??=makeWake(body)
    wake.visible=true
    const uniforms=wake.material.uniforms
    uniforms.time.value=engineTime
    uniforms.power.value=Math.sqrt(thrust)*T.MathUtils.smoothstep(speed*3.6,10,22)*
      (speedLimit===carSpeedLimits[2]?1:.68)
  }
}
