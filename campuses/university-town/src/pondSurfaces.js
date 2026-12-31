import * as T from 'three'
import {sunsetWater,sunsetWaterUniforms} from './sunsetWater.js'
import {ponds,segments} from './campusPlan.js'
import {parkLake,parkPaths,parkBridge} from './parkPlan.js'
import {bindPoolRipples} from './gymPool.js'

// The small ponds are painted into the ground map. Leave the paving and
// stone rims exposed, including the road across the canal at the west gate.
function bankMask(rim,box){
  const {min,max}=box,w=Math.ceil((max.x-min.x)*2),h=Math.ceil((max.z-min.z)*2)
  const data=new Uint8Array(w*h).fill(255)
  function cut(x,z,u,v,r){
    const pad=r+1,dx=u-x,dz=v-z,length2=dx*dx+dz*dz||1
    const left=Math.max(0,Math.floor((Math.min(x,u)-pad-min.x)*2))
    const right=Math.min(w,Math.ceil((Math.max(x,u)+pad-min.x)*2))
    const top=Math.max(0,Math.floor((Math.min(z,v)-pad-min.z)*2))
    const bottom=Math.min(h,Math.ceil((Math.max(z,v)+pad-min.z)*2))
    for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
      const a=min.x+(i+.5)*.5-x,b=min.z+(j+.5)*.5-z
      const t=T.MathUtils.clamp((a*dx+b*dz)/length2,0,1)
      const d2=(a-t*dx)**2+(b-t*dz)**2
      const k=j*w+i
      data[k]=Math.min(data[k],255*T.MathUtils.smoothstep(d2,r*r,pad*pad))
    }
  }
  for(let i=0;i<rim.length;i++)cut(...rim[i],...rim[(i+1)%rim.length],rim===parkLake?1.75:2.1)
  for(const {x,z,u,v,width} of segments)cut(x,z,u,v,width/2+(width<7?1.8:3.35))
  if(rim===parkLake){
    for(const path of parkPaths)for(let i=1;i<path.length;i++)cut(...path[i-1],...path[i],1.7)
    const {x,north,south,half}=parkBridge
    cut(x,north,x,south,half)
  }
  const tex=new T.DataTexture(data,w,h,T.RedFormat)
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}

// Two scales of travelling waves share the main lake's noise texture and
// clock. A crossing breeze breaks the crests up into short glints.
const shader={
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  vertexShader:`
    varying vec3 point;
    varying vec2 bankUv;
    void main(){
      point=(modelMatrix*vec4(position,1.)).xyz;
      bankUv=uv;
      gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
    }`,
  fragmentShader:`
    uniform sampler2D wave,bank;
    uniform float clock,night;
    ${sunsetWater}
    uniform vec3 body;
    varying vec3 point;
    varying vec2 bankUv;
    void main(){
      vec3 eye=cameraPosition-point;
      float dist=length(eye);
      float mask=texture2D(bank,bankUv).r*(1.-smoothstep(104.,212.,dist));
      if(mask<.002)discard;
      vec2 p=mat2(.866,-.5,.5,.866)*point.xz;
      vec2 drift=vec2(.13,-.31)*clock;
      float longWave=texture2D(wave,(p+drift)*vec2(.045,.15)).r-.5;
      float chop=texture2D(wave,(p+drift*.68)*vec2(.14,.54)+longWave*.17).r-.5;
      float crossWave=texture2D(wave,(p.yx-drift*.29)*vec2(.22,.83)).r-.5;
      float slope=longWave*.66+chop+crossWave*.55;
      float grazing=1.-clamp(eye.y/max(.05,dist)+slope*.32,0.,1.);
      float glint=smoothstep(.34,.59,slope+.32*chop);
      vec3 water=body*(.8+longWave*.34+chop*.57);
      water=mix(water,vec3(.36,.58,.67),.41*pow(grazing,3.));
      water+=glint*vec3(.56,.61,.57);
      water*=mix(vec3(1.),vec3(.11,.18,.32),night);
      water=skyWater(water,eye,vec2(chop,slope),glint);
      gl_FragColor=vec4(water,.8*mask);
      #include <colorspace_fragment>
    }`
}

export function buildPondSurfaces(scene,clock,wave,night=scene.getObjectByName('天空 · 日月星辰')?.material.uniforms.night??{value:0}){
  const preparePools=bindPoolRipples(scene,clock,wave,night)
  const evening=sunsetWaterUniforms(scene)
  const surfaces=ponds.slice(1).map((rim,i)=>{
    const geo=new T.ShapeGeometry(new T.Shape(rim.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2)
    geo.computeBoundingBox()
    const box=geo.boundingBox,{position,uv}=geo.attributes
    const span=box.getSize(new T.Vector3())
    for(let j=0;j<position.count;j++)uv.setXY(j,(position.getX(j)-box.min.x)/span.x,(position.getZ(j)-box.min.z)/span.z)
    const bank={value:bankMask(rim,box)},body={value:new T.Color([0x4b8581,0x667e60,0x418b8c][i])}
    const mesh=new T.Mesh(geo,new T.ShaderMaterial({...shader,uniforms:{clock,wave,night,bank,body,...evening}}))
    mesh.position.y=.035
    mesh.name=['四饭 · 西侧河道','西区 · 小池','大学城南二路公园 · 湖面'][i]
    mesh.renderOrder=-2
    mesh.visible=false
    scene.add(mesh)
    return {mesh,box:new T.Box3().setFromObject(mesh)}
  })
  const eye=new T.Vector3()
  function prepare(view,frustum){
    eye.set(view.x,view.y??(view.ground??0)+1.62,view.z)
    const atlas=view.aerial&&!view.local&&!view.freeFlight&&!view.flight
    let active=preparePools(eye,frustum,atlas)
    for(const {mesh,box} of surfaces){
      mesh.visible=!atlas&&eye.y>mesh.position.y&&box.distanceToPoint(eye)<212&&(!frustum||frustum.intersectsBox(box))
      if(mesh.visible)active=true
    }
    return active
  }
  return {prepare}
}
