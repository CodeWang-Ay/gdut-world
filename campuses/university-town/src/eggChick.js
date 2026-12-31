import * as T from 'three'
import {beats,lift,finish} from './eggBursts.js'
import {randomSource} from './materials.js'

// Sample the supplied cartoon and the separate outfit pieces into sparks.
// The picture is only a source of colour. The on-screen geometry consists
// of particles on articulated joints, including a curved head and spinning ball.
function plumage(art){
  const canvas=document.createElement('canvas'),scale=3
  canvas.width=canvas.height=96*scale
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.scale(scale,scale)
  ctx.translate(48,4)
  ctx.lineJoin=ctx.lineCap='round'
  const honey='#ff9c18',cream='#ffe58e',amber='#ff5c0a'
  const ink='#01020a',silver='#d9ecff',white='#fff7da'
  function path(d,fill,stroke,width=1){
    const p=new Path2D(d)
    if(fill){ctx.fillStyle=fill;ctx.fill(p)}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p)}
  }
  function dot(x,y,w,h,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,2*Math.PI);ctx.fill()
  }
  function pair(draw){
    for(const s of [-1,1]){ctx.save();ctx.scale(s,1);draw();ctx.restore()}
  }
  function head(){
    // Exclude the pastel background and the basketball at the left edge.
    // Crop in the 679 × 679 source coordinates before reducing to our grid.
    ctx.save()
    ctx.translate(-24.85,-4.25)
    ctx.scale(.07,.07)
    ctx.clip(new Path2D('M0 247 Q58 148 252 63 Q287 58 335 82 Q382 14 448 38 Q573 73 679 206 L679 495 Q666 550 596 575 L672 604 L637 661 L83 661 Q54 620 86 565 Q47 519 42 438 L0 446Z'))
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(art,0,0,679,679)
    ctx.restore()
  }
  function shirt(){
    path('M-15 64 L-15 48 Q-15 40 -7 38 L7 38 Q15 40 15 48 L15 64Z','#060b1a','#4b709d',.8)
    pair(()=>{
      path('M7 42 L12 41 L10 61 L5 61Z','#b8c8dd',white,.6)
      path('M6 53 H11 V56 H6Z',ink,silver,.6)
      dot(8.45,58,1.1,1.1,honey)
    })
    path('M-15 60 Q0 62 15 60 L16 65 H-16Z','#203055',silver,.75)
  }
  function sleeve(){
    path('M14 46 C20 42 23 47 31 44 Q33 47 30 49 Q33 52 28 53 Q20 56 14 51Z',honey,cream,1)
    path('M13 41 Q19 39 22 44 L20 53 L13 52Z','#091327','#45669c',.85)
    path('M21 44 L19.6 52',null,silver,.76)
  }
  function shorts(){
    path('M-15 61 Q0 64 15 61 Q19 68 16 76 L4 76 L0 70 L-4 76 L-16 76 Q-19 68 -15 61Z','#2d3856','#95abc8',1.1)
    pair(()=>{
      path('M4 74 H16 M10 65 L15 63',null,ink,1.25)
      path('M4 76 H16',null,silver,.8)
    })
  }
  function foot(){
    path('M8 74 H12 L13 80 Q20 80 18 84 H5 Q3 81 8 80Z',amber,honey,1)
    path('M6 83 H17',null,cream,.76)
  }
  return function sample(draw,pivotX,pivotY,depth,random){
    ctx.clearRect(-48,-4,96,96)
    ;({head,shirt,sleeve,shorts,foot})[draw]()
    const side=canvas.width,pixels=ctx.getImageData(0,0,side,side).data
    const anchors=[],tints=[],seeds=[]
    for(let i=0;i<pixels.length;i+=4){
      if(pixels[i+3]<75)continue
      const x=(i/4%side+random())/scale-48-pivotX
      const y=pivotY-((Math.floor(i/4/side)+random())/scale-4)
      const face=draw==='head'
      const bulge=face?Math.sqrt(Math.max(0,1-(x/27)**2-((y-17)/20)**2)):Math.max(0,1-(x/17)**2)
      anchors.push(x,y,depth*bulge+random()*.65)
      const gain=(.73+.27*bulge)*Math.sqrt(pixels[i+3]/255)/255
      // In additive light, preserve dark lines and silver midtones.
      if(face)for(let c=0;c<3;c++)tints.push((pixels[i+c]/255)**1.7*gain*227)
      else tints.push(pixels[i]*gain,pixels[i+1]*gain,pixels[i+2]*gain)
      seeds.push(random())
    }
    return {anchors,tints,seeds}
  }
}

// Distribute the orange stars on a sphere. Four great and small circles
// cut dark seams through the spinning ball, including its back hemisphere.
function basketball(random){
  const anchors=[],tints=[],seeds=[]
  const count=15500
  for(let i=0;i<count;i++){
    const a=i*2.399963,y=2*(i+.5)/count-1,r=Math.sqrt(1-y*y)
    const x=r*Math.cos(a),z=r*Math.sin(a)
    if(Math.min(Math.abs(y),Math.abs(x),Math.abs(Math.abs(z)-.68))<.055)continue
    const radius=10+(random()-.5)*.18
    anchors.push(x*radius,y*radius,z*radius)
    tints.push(1,.245+.14*random(),.014)
    seeds.push(random())
  }
  return {anchors,tints,seeds}
}

function sparkMaterial(clock,strength,ball){
  return new T.ShaderMaterial({
    // The quads always face the lens even when a joint is mirrored.
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    defines:ball?{BALL:1}:{},uniforms:{clock,strength},
    vertexShader:`
      attribute vec3 anchor,tint;
      attribute float seed;
      uniform float clock;
      varying vec2 uvSpark;
      varying vec3 rgb;
      void main(){
        float unit=length(modelViewMatrix[0].xyz);
        float t=max(0.,clock-${lift}-.17*seed);
        vec4 eye=modelViewMatrix*vec4(anchor,1.);
        float delay=6.86+.49*seed;
        float size=.65;
        vec3 color=tint;
        #ifdef BALL
          vec3 normal=normalize(mat3(modelViewMatrix)*anchor);
          if(normal.z<0.){gl_Position=vec4(2.,2.,2.,1.);return;}
          float gleam=max(dot(normal,normalize(vec3(-.48,.57,.74))),0.);
          color*=.44+.62*gleam;
          color+=vec3(1.,.85,.59)*pow(gleam,26.)*.68;
          color=mix(color,vec3(1.,.66,.12),1.-smoothstep(0.,.32,normal.z));
          delay=19.;
          size=.69;
        #endif
        float phase=seed*277.;
        float pulse=.5+.5*sin(phase+(6.+12.*seed)*t);
        float flare=pow(pulse,8.)*smoothstep(.87,1.,seed);
        float drag=exp(-(3.2+seed*2.)*t);
        vec3 source=vec3(0.,0.,-300.);
        eye.xyz=mix(eye.xyz,source,drag);
        vec2 drift=vec2(cos(phase),sin(phase));
        eye.xy+=unit*drift*(42.*t*drag+.085*sin(phase+3.*t));
        float fall=max(0.,t-delay);
        eye.xy+=unit*(4.1*drift*fall-vec2(0.,14.+8.*seed)*fall*fall);
        float energy=smoothstep(.13,.88,t)*(1.-smoothstep(.02,1.05,fall));
        #ifdef BALL
          energy*=1.-smoothstep(${finish}-.08,${finish}+.01,clock);
        #endif
        #ifndef BALL
          // A small fraction of the stars shed sparks. Keep their life cycles
          // independent of the joints so the silhouette always stays legible.
          if(seed<.026){
            float a=fract(phase*3.21+t*.94);
            eye.xy+=unit*vec2(2.8*drift.x*a,-11.*a*a);
            energy*=1.-smoothstep(.13,.92,a);
            size+=.16*a;
          }
          if(seed>.995)size+=1.9*flare;
        #endif
        color=mix(color,vec3(1.,.65,.15),smoothstep(.02,1.,fall));
        rgb=color*energy*(.49+.62*pulse+.89*flare);
        uvSpark=position.xy;
        eye.xy+=unit*position.xy*(vec2(size,size+fall*fall*1.32)+.24*flare);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float strength;
      varying vec2 uvSpark;
      varying vec3 rgb;
      void main(){
        float r=dot(uvSpark,uvSpark);
        gl_FragColor=vec4(rgb*strength*(1.56*exp(-26.*r)+.154*exp(-5.*r)),1.);
      }`
  })
}

function cloud({anchors,tints,seeds},material){
  const geo=new T.InstancedBufferGeometry(),plane=new T.PlaneGeometry(2,2)
  geo.setIndex(plane.index)
  geo.setAttribute('position',plane.attributes.position)
  geo.setAttribute('anchor',new T.InstancedBufferAttribute(new Float32Array(anchors),3))
  geo.setAttribute('tint',new T.InstancedBufferAttribute(new Float32Array(tints),3))
  geo.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(seeds),1))
  geo.instanceCount=seeds.length
  const mesh=new T.Mesh(geo,material)
  mesh.renderOrder=12
  mesh.frustumCulled=false
  return mesh
}

// The floor is y=-41. Bounce at each break of gold sparks, then lob the
// ball to the centre of the final shell as the dancer dissolves.
export function ballPosition(time){
  const last=beats.at(-1)
  if(time>=last){
    const p=Math.min(1,(time-last)/(finish-last))
    return [29*(1-p**4),-31+36*p+212*p*(1-p)]
  }
  const phase=(time-beats[0])/(beats[1]-beats[0]),p=phase-Math.floor(phase)
  return [29-16*p*(1-p),-31+66*p*(1-p)]
}

export function chickDance(stage,clock,strength,reduced,art){
  const random=randomSource(2500),sample=plumage(art)
  const sparks=sparkMaterial(clock,strength,false)
  const part=(name,x,y,depth)=>cloud(sample(name,x,y,depth,random),sparks)
  const head=part('head',0,36,4.2),shirt=part('shirt',0,62,1.9)
  const shorts=part('shorts',0,65,1.6),foot=part('foot',10,74,.8),sleeve=part('sleeve',14,46,1)
  const ball=cloud(basketball(random),sparkMaterial(clock,strength,true))
  const leftFoot=foot.clone(),leftWing=sleeve.clone()
  leftFoot.scale.x=leftWing.scale.x=-1
  shirt.add(sleeve,leftWing,head)
  stage.add(shirt,shorts,foot,leftFoot,ball)
  const {smoothstep}=T.MathUtils
  return time=>{
    const rhythm=(time-beats[0])*Math.PI*2/(beats[1]-beats[0])
    const gain=(reduced?.28:1)*smoothstep(time,2.2,2.92)*(1-smoothstep(time,7.95,8.76))
    const swing=gain*Math.sin(rhythm),shimmy=gain*Math.sin(3*rhythm)
    const bounce=gain*Math.cos(rhythm),dip=1.7*gain*(1+Math.cos(rhythm*2))
    const reach=smoothstep(time,7.8,8.5)
    const hip=3.1*swing
    shirt.position.set(-7+hip,-19-dip,0)
    shirt.rotation.set(.04*bounce,.21*gain*Math.cos(2*rhythm),.17*swing+.078*shimmy,'ZXY')
    shorts.position.set(-7+hip,-23-dip*.45,0)
    shorts.rotation.z=-.095*swing
    head.position.set(0,26.8+1.05*bounce,1)
    head.rotation.set(.04*shimmy,.12*swing+.25*reach,-.24*swing-.18*shimmy+.105*bounce)
    sleeve.position.set(14,16+1.35*shimmy,0)
    sleeve.rotation.z=-.05-.44*bounce-.17*swing+1.12*reach
    leftWing.position.set(-14,16-2*shimmy,0)
    leftWing.rotation.z=.23+.49*shimmy+.32*swing
    foot.position.set(3+hip*.48,-34+Math.max(0,swing)*2,0)
    leftFoot.position.set(-17+hip*.48,-34-Math.min(0,swing)*2,0)
    foot.rotation.z=.13*swing
    leftFoot.rotation.z=-.13*swing
    const [x,y]=ballPosition(time)
    ball.position.set(x,y,2)
    ball.rotation.set(.26,.37*Math.sin(rhythm*.47),time*(reduced?.5:2.65))
  }
}
