import * as T from 'three'

// A stack of soft camera-facing slices follows each outlet in local +Z.
// All pipes share one draw call. No geometry is needed in the showroom.
function plume(body,outlets){
  const geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2))
  const slices=[]
  for(const [x,y,z] of outlets){
    for(let i=0;i<20;i++)slices.push(x,y,z,i/20)
  }
  geometry.instanceCount=slices.length/4
  geometry.setAttribute('jet',new T.InstancedBufferAttribute(new Float32Array(slices),4))
  const material=new T.ShaderMaterial({
    uniforms:{time:{value:0},power:{value:0},width:{value:outlets.length===2?.108:.076}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
    vertexShader:`
      attribute vec4 jet;
      uniform float time,power,width;
      varying vec2 offset;
      varying vec4 heat;
      void main(){
        float t=jet.w;
        float phase=jet.x*43.0+time*36.0;
        float ripple=sin(phase-15.0*t)+.45*sin(phase*1.71-24.0*t);
        float lengthScale=.71+.075*sin(phase)+.055*cos(phase*2.21);
        vec3 center=jet.xyz;
        center.z+=.015+power*t*lengthScale;
        center.x+=.026*t*t*ripple;
        center.y+=.021*t*sin(phase*.83-13.0*t)+.025*t*t;
        vec4 pos=modelViewMatrix*vec4(center,1.);
        float radius=width*(.6+.4*power)*(1.-.64*t+.095*ripple);
        pos.xy+=position.xy*radius*vec2(1.16,1.);
        gl_Position=projectionMatrix*pos;
        offset=position.xy;
        vec3 color=mix(vec3(.16,.42,1.),vec3(1.,.31,.025),smoothstep(.02,.29,t));
        color=mix(color,vec3(1.,.09,.005),smoothstep(.38,.94,t));
        heat=vec4(color,power*(1.-t*t)*(.83+.14*ripple));
      }`,
    fragmentShader:`
      varying vec2 offset;
      varying vec4 heat;
      void main(){
        float r=dot(offset,offset);
        float glow=max(0.,1.-r);
        float core=exp(-9.*r);
        gl_FragColor=vec4(heat.rgb+vec3(.48,.31,.12)*core,
                          heat.a*(1.22*core+.53*glow*glow));
      }`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.name='加速尾焰'
  mesh.frustumCulled=false
  body.add(mesh)
  return mesh
}

export function exhaust(body,outlets){
  let jet
  return ({thrust,engineTime})=>{
    if(!thrust){
      if(jet)jet.visible=false
      return
    }
    jet??=plume(body,outlets)
    jet.visible=true
    jet.material.uniforms.time.value=engineTime
    jet.material.uniforms.power.value=thrust
  }
}
