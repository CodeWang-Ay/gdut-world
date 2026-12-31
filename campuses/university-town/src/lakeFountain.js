import * as T from 'three'
import {randomSource} from './materials.js'

// In the gap between the floating leaves, west of the two curved quays.
export const fountainSite={x:1130,z:1040.5,y:.09}
// South of the west landing of the pedestrian bridge, off 知行亭.
export const bridgeFountainSite={x:1113,z:1109,y:fountainSite.y}
export const jets=32,reach=11.25,wakeRadius=35
const arch=6.05,tau=Math.PI*2

// Both the coherent stream and the droplets sample the same parcel of
// water. Pressure is sampled at launch, not at the current wall time.
const trajectory=`
  uniform float clock;
  uniform float fade;
  uniform float night,sunset;
  uniform float viewport;
  float flight(float peak){return sqrt(8.*peak/9.81);}
  vec3 arc(vec2 dir,float peak,float t){
    float launch=clock-t*flight(peak);
    float phase=dot(dir,vec2(5.7,9.3))+1.8;
    float pulse=.012*sin(4.1*launch+phase)+.007*sin(9.*launch-phase);
    float r=mix(.18,${reach},t*(1.+.33*(1.-t)))+pulse*6.*t;
    float h=4.*peak*(1.+pulse)*t*(1.-t);
    return vec3(dir.x*r,h+.055+.17*(1.-t),dir.y*r);
  }
  vec3 waterLight(vec3 day){
    vec3 tint=mix(day,day*vec3(1.18,.84,.63),sunset);
    return tint*mix(vec3(1.),vec3(.24,.39,.54),night);
  }
`

function streams(uniforms){
  const points=[],params=[],faces=[]
  const segments=52
  for(let j=0;j<jets;j++){
    const a=tau*j/jets,h=arch*(1+.018*Math.sin(j*5.3))
    for(let i=0;i<=segments;i++){
      const n=points.length/3
      for(const side of [-1,1]){
        points.push(Math.cos(a),h,Math.sin(a))
        params.push(i/segments,side,j)
      }
      if(i)faces.push(n-2,n-1,n,n,n-1,n+1)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('flow',new T.Float32BufferAttribute(params,3))
  g.setIndex(faces)
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:trajectory+`
      attribute vec3 flow;
      varying vec3 ribbon;
      varying float strength;
      void main(){
        float t=flow.x;
        vec3 p=arc(position.xz,position.y,t);
        vec3 q=arc(position.xz,position.y,t+.001);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        vec3 dir=mat3(modelViewMatrix)*(q-p);
        vec2 tangent=dir.xy*eye.z-eye.xy*dir.z;
        vec2 normal=normalize(vec2(-tangent.y,tangent.x)+vec2(1e-8));
        float pixel=max(.0001,-2.*eye.z/(viewport*projectionMatrix[1][1]));
        float width=.02312*(1.+smoothstep(.14,.55,t));
        eye.xy+=normal*flow.y*max(pixel*.89,width);
        strength=min(1.,width/(pixel*.89));
        ribbon=vec3(t,flow.y,flow.z);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:trajectory+`
      uniform sampler2D wave;
      varying vec3 ribbon;
      varying float strength;
      void main(){
        float t=ribbon.x;
        float launch=t*flight(${arch})-clock;
        float n=texture2D(wave,vec2(ribbon.z*.139+ribbon.y*.055,launch*2.1)).r;
        float broken=1.-smoothstep(.20,.53,t+.28*(.5-n));
        float profile=1.-smoothstep(.27,1.,abs(ribbon.y));
        float alpha=profile*broken*strength*(.51+.42*n)*.45;
        gl_FragColor=vec4(waterLight(mix(vec3(.45,.72,.78),vec3(1.),n)),alpha*fade);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(g,material)
  return mesh
}

// Both sizes of mist follow outward arcs from the same small nozzle.
// No geometry uploads are needed between frames.
function droplets(uniforms){
  const rand=randomSource(175)
  const points=[],params=[],dispersion=[]
  function emit(kind,a,h,size,range){
    points.push(Math.cos(a),h,Math.sin(a))
    params.push(kind,rand(),size,range)
    dispersion.push(rand()-.5,rand()-.5,rand()-.5)
  }
  for(let j=0;j<jets;j++){
    const a=tau*j/jets,h=arch*(1+.018*Math.sin(j*5.3))
    for(let i=0;i<232;i++)emit(0,a,h,.032+rand()*.066,0)
    for(let i=0;i<32;i++)emit(3,a,h,.28+rand()*.68,0)
    for(let i=0;i<51;i++)emit(4,a,.06+rand()**3*.42,.035+rand()*.061,.14+rand()*.9)
  }
  for(let i=0;i<5100;i++)emit(1,tau*rand(),arch*(.84+.24*rand()),.12+rand()*.19,0)
  for(let i=0;i<1470;i++)emit(2,tau*rand(),arch*(.84+.24*rand()),.47+rand()*1.12,0)
  const fanCount=points.length/3
  const crown=9.6
  for(let i=0;i<5100;i++)emit(5,tau*rand(),crown*(1.01-.62*rand()**1.48),.12+rand()*.19,.24+1.58*rand()**1.3)
  for(let i=0;i<1470;i++)emit(6,tau*rand(),crown*(.61+rand()*.37),.47+rand()*1.12,.3+rand()*2.35)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('spray',new T.Float32BufferAttribute(params,4))
  g.setAttribute('spread',new T.Float32BufferAttribute(dispersion,3))
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:trajectory+`
      attribute vec4 spray;
      attribute vec3 spread;
      uniform float cover;
      varying float opacity;
      varying vec3 tint;
      varying float mist;
      void main(){
        // At water level the near and far sides of the fan overlap.
        vec3 sight=normalize(cameraPosition-modelMatrix[3].xyz);
        float low=1.-smoothstep(.12,.53,abs(sight.y));
        float kind=spray.x,life=flight(position.y);
        float t=fract(clock/life+spray.y+.371);
        float width=spray.z;
        float h=4.*position.y*t*(1.-t);
        vec2 dir=position.xz;
        vec3 p;
        float alpha;
        mist=0.;
        if(kind==0.||kind==3.){
          // The thin streams fragment just before the apex.
          p=arc(dir,position.y,t);
          float split=smoothstep(.12,.82,t);
          // Spread drops across the sector between adjacent ribbons.
          p.xz+=vec2(-dir.y,dir.x)*length(p.xz)*spread.y*${tau/jets};
          p+=spread*vec3(1.2,1.85,1.2)*split;
          p.y=mix(p.y,h+.045,smoothstep(.72,1.,t));
          alpha=.44*smoothstep(.04,.32,t)*(1.-.43*split);
          if(kind==3.){
            mist=1.;
            alpha=.096*smoothstep(.12,.48,t)*(1.-smoothstep(.57,.98,t));
            p+=spread*split*.82;
            // A broad aerated fan rises from the narrow centre nozzle.
            // The outer droplets still land on the same circle as the jets.
            float drift=smoothstep(.04,.63,t);
            p.xz*=1.-(.5+spread.y)*.21*(1.-smoothstep(.5,1.,t));
            p.xz+=drift*(spread.xz*1.7+vec2(.44,-.19));
            p.y+=spread.x*h*.16;
            width*=.74+2.4*drift;
            alpha*=(.22+.68*low);
          }
        }else if(kind>=5.){
          float launch=clock-t*life;
          float pulse=sin(5.*launch+spread.z)+.43*sin(16.4*launch+spread.x);
          float r=.14+spray.w*(.18+t*(.32+.32*t))*(1.-.53*smoothstep(7.,10.,h));
          vec2 lateral=r*dir+vec2(.22,-.09)*t*t;
          p=vec3(lateral.x,h*(1.+.026*pulse),lateral.y);
          width*=1.18-.21*sin(6.28*t);
          alpha=.42*(1.-.9*smoothstep(.45,.94,t));
          if(kind==6.){
            mist=1.;
            alpha=.13*(1.-smoothstep(.53,.91,t));
            p.xz+=spread.xz*(.16+t*1.4);
          }
        }else if(kind<3.){
          mist=1.;
          p=arc(dir,position.y,t);
          p.xz*=.92+.31*spread.y;
          float drift=smoothstep(.1,.75,t);
          p.xz+=drift*(spread.xz*1.6+vec2(.54,-.27));
          float plume=smoothstep(.1,3.25,p.y);
          width*=kind==1. ? .52+3.45*plume : .23+1.38*plume;
          alpha=(kind==1. ? .047+.117*low : .02+.049*low)*(1.-smoothstep(.29,.78,t));
        }else{
          float r=${reach}-.12+spread.x*.95;
          vec2 landing=r*dir+vec2(-dir.y,dir.x)*spread.z*2.31;
          vec2 splash=landing+spray.w*t*(dir*.63+spread.xz);
          p=vec3(splash.x,h+.024,splash.y);
          width*=.75-.14*low;
          alpha=.47*(.65-.13*low);
        }
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        float pixels=width*.5*viewport*projectionMatrix[1][1]/max(.1,-eye.z);
        gl_PointSize=clamp(pixels,1.18,76.);
        opacity=alpha*min(1.,pixels)*fade;
        tint=waterLight(mix(vec3(.94,.985,1.),vec3(.55,.79,.89),mist*.78+.28*spread.z));
        tint*=mix(vec3(1.),vec3(.85,.75,.69),low);
        if(cover<.5 && night<.5 && sunset<.5){
          // Low afternoon light in the reference, from the southwest.
          // Only drops near the primary bow scatter colour to this eye.
          vec3 eyeRay=normalize(cameraPosition-(modelMatrix*vec4(p,1.)).xyz);
          float cosine=dot(eyeRay,normalize(vec3(-.812,.432,.392)));
          vec3 band=(cosine-vec3(.731,.751,.773))/.023;
          vec3 prism=exp(-band*band);
          float strength=max(prism.r,max(prism.g,prism.b));
          tint+=vec3(.49,.34,.41)*prism-.23*strength;
          opacity*=1.+.45*strength;
        }
      }`,
    fragmentShader:`
      varying float opacity;
      varying vec3 tint;
      varying float mist;
      void main(){
        vec2 d=gl_PointCoord*2.-1.;
        float edge=max(0.,1.-dot(d,d));
        gl_FragColor=vec4(tint,opacity*mix(edge,edge*edge,mist));
        #include <colorspace_fragment>
      }`
  })
  // Share buffers but exclude the trailing vertical jet at the bridge.
  const fan=new T.BufferGeometry()
  for(const [key,attribute] of Object.entries(g.attributes))fan.setAttribute(key,attribute)
  fan.setDrawRange(0,fanCount)
  return [new T.Points(g,material),new T.Points(fan,material)]
}

function nozzle(){
  const profile=[[.52,0],[.52,.044],[.48,.069],[.16,.069],[.137,.12],[.137,.194],[.225,.215],[.225,.24],[.1,.24]]
  const mesh=new T.Mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),32),
    new T.MeshPhongMaterial({color:0xb5996a,specular:0xf6e2c0,shininess:44}))
  return mesh
}

export function buildFountains(clock,fade,wave,night,sunset,cover={value:0}){
  const viewport=new T.Vector4()
  const uniforms={clock,fade,wave,night,sunset,cover,viewport:{value:512}}
  const arcs=streams(uniforms),[spray,fan]=droplets(uniforms),head=nozzle()
  for(const mesh of [arcs,spray,fan])mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,3,0),reach+2)
  // Share both GPU buffers and programs. The reflection pass also uses
  // this callback, so its viewport follows each draw.
  function place({x,y,z},name,label,drops){
    const group=new T.Group()
    group.name=name
    group.position.set(x,y,z)
    group.userData.skipFlightCollision=true
    for(const source of [arcs,drops]){
      const mesh=source.clone()
      mesh.name=label+(source===arcs?' · 环形水弧':' · 扇形水雾')
      mesh.renderOrder=source===arcs?1:2
      mesh.onBeforeRender=renderer=>{
        uniforms.viewport.value=renderer.getCurrentViewport(viewport).w
        mesh.material.uniformsNeedUpdate=true
      }
      group.add(mesh)
    }
    const base=head.clone()
    base.name=label+' · 喷头'
    group.add(base)
    return group
  }
  return [place(fountainSite,'综合楼 · 湖心喷泉','湖心喷泉',spray),
    place(bridgeFountainSite,'知行亭 · 栈桥南侧喷泉','栈桥喷泉',fan)]
}
