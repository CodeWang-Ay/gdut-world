import * as T from 'three'
import {randomSource} from './materials.js'
import {layeredShells} from './fireworkPatterns.js'
import {cloudTree} from './fireworkTree.js'

// Choreograph in particle time. The same stretch applies to the launch,
// expansion, falling trails, secondary flashes and their sound cues.
export const cascadeAt=9.63,cascadeStretch=1.4
// One sweep per colour. Separate seeds keep the rainbow independent of the fans.
const curtainSeeds=[6519,3021749575,3605115339] // red and gold, rainbow, ice blue
// Only move whole acts. These offsets leave 0.5–0.7 real seconds after
// the last spark or smoke puff before the next lift.
const sweepInterval=4.55
const treeStart=(curtainSeeds.length-1)*sweepInterval+4.65
const redAt=treeStart+10.85,greenAt=redAt+5.05,goldAt=greenAt+5.05
const showTime=time=>cascadeAt+time*cascadeStretch
export const lastCascadeBurst=showTime(goldAt)

// Each volley has its own draw window. The ribbons, puffs and pinpricks all
// follow the same trajectories, so no particles need advancing on the CPU.
function batch(){
  const origin=[],travel=[],style=[],color=[]
  let start=Infinity,end=0
  function add(at,x,y,z,dx,dy,dz,fall,life,width,trail,tint,light,seed=(style.length*.618034)%1){
    origin.push(x,y,z,at)
    travel.push(dx,dy,dz,fall)
    style.push(life,width,trail,seed)
    color.push((tint>>16)*light/255,((tint>>8)&255)*light/255,(tint&255)*light/255)
    start=Math.min(start,at)
    end=Math.max(end,at+life)
  }
  function mesh(material,strip){
    const g=new T.InstancedBufferGeometry()
    if(strip){
      const points=[],indices=[],steps=16
      for(let i=0;i<=steps;i++){
        points.push(-1,i/steps,0,1,i/steps,0)
        const n=i*2
        if(i)indices.push(n-2,n-1,n,n,n-1,n+1)
      }
      g.setAttribute('position',new T.Float32BufferAttribute(points,3))
      g.setIndex(indices)
    }else{
      const plane=new T.PlaneGeometry(2,2)
      g.setAttribute('position',plane.attributes.position)
      g.setIndex(plane.index)
    }
    for(const [key,data,size] of [['origin',origin,4],['travel',travel,4],['style',style,4],['tint',color,3]]){
      g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(data),size))
    }
    g.instanceCount=origin.length/4
    const obj=new T.Mesh(g,material)
    obj.frustumCulled=false
    obj.renderOrder=strip?9:material.blending===T.NormalBlending?10:11
    obj.userData={start,end}
    return obj
  }
  return {add,mesh}
}

function volley({threads,lights,smoke},act,begin,report,illuminate){
  const random=randomSource(curtainSeeds[act])
  const warm=act===0,rainbow=act===1,blue=act===2
  const haze=randomSource(876+act),cores=randomSource(442),wisps=randomSource(926)
  const range=(a,b)=>a+(b-a)*random()
  const jitter=r=>range(-r,r)
  const gold=0xffb541,white=0xfff6dc,ice=0xabebff
  const palette=warm?[0xff3010,0xff5113,gold,0xff1b07,0xff8120]:
    blue?[0x28bfff,0x50eaff,0x65baff,0x7aefff]:
      [0xff2634,0xffba36,0x21c3d7,0xff3934,0xffca35,0xb7d673,0x5075cc]
  // Sample the two wings and the centre separately. The fan jets light
  // up below the main break without triggering any extra sound reports.
  const bands=warm?[0xff5113,0xffac38,0xff3511]:blue?[0x48bfff,0x65eaff,0x369bff]:
    [0xff4541,0xffc352,0x42c9ff]
  function glow(at,x,y,z,radius,life,tint,power){
    lights.add(at,x,y,z,0,0,0,0,life,radius,0,tint,power)
  }
  // Delayed crackle clusters break up the tips of the falling curtains.
  function crackle(at,x,y,z,r,count,duration=1.03){
    for(let i=0;i<count;i++){
      const a=random()*Math.PI*2,d=r*Math.sqrt(random())
      lights.add(at+random()*.34,x,y,z,d*Math.cos(a),d*Math.sin(a),jitter(r),5,
        range(.41,duration),range(.48,1.48),1,blue?0xdcf7ff:white,range(.74,1.92))
    }
  }
  // Launch from one of nine banks, with only the last section of the
  // rising comet still burning when the shell opens.
  function lift(at,x,y,z){
    const bank=Math.round(x/30)*30
    const climb=.68+(y+20)*.006
    threads.add(at-climb,bank,-46,z,x-bank,y+46,0,0,climb,.36,-.29,blue?ice:gold,.85)
    glow(at-climb,bank,-46,z,6,.55,blue?ice:gold,.63)
  }
  function fan(at,x){
    for(let i=-14;i<=14;i++){
      const angle=i*.072+jitter(.065),d=range(29,46)
      threads.add(at+random()*.28,x+jitter(1.15),-46,1,d*Math.sin(angle),d*Math.cos(angle),
        jitter(7),10,range(.99,1.46),range(.35,.65),.9,i%3?gold:white,.88)
    }
    glow(at,x,-46,0,14,1.45,gold,.95)
    for(let i=0;i<12;i++){
      const a=haze()*2.2-1.1,d=18+25*haze()
      threads.add(at+.32*haze(),x,-46,1,d*Math.sin(a),d*Math.cos(a),0,10,
        1.39,.86,.96,gold,.39)
    }
    for(let i=0;i<7;i++)smoke.add(at+i*.06,x+jitter(2),-46,1,-4,range(2,6),0,0,1.7,range(3,5),0,0xffba61,.91)
  }
  function crown(at,x,y,r){
    lift(at,x,y,-8)
    glow(at,x,y,-8,r*.9,1.48,white,.78)
    glow(at,x,y,-8,r*1.9,2.2,0xffecce,.17)
    for(let i=0;i<5;i++){
      const sx=x+jitter(.49*r),sy=y+jitter(.52*r),delay=range(.54,1.43)
      glow(at+delay,sx,sy,-5,8,.75,white,.64)
      crackle(at+delay,sx,sy,-5,4,31)
    }
    for(let i=0;i<292;i++){
      const a=i*2.39996+jitter(.05),depth=(i+.5)/146-1
      const len=r*range(.88,1.14),d=len*Math.sqrt(1-depth*depth)
      threads.add(at,x,y,-8,d*Math.cos(a),d*Math.sin(a),len*depth,3,
        range(1.76,2.77),range(.28,.45),1.51,i%6?0xffeed4:gold,range(.24,.51))
    }
  }
  // Continue the coloured smoke down the falling arc. Space puffs by
  // distance (proportional to t²) so the faster tips leave no gaps.
  function rainbowWake(at,x,y,z,dx,dy,fall,wind,size,tint){
    const samples=36
    for(let i=0;i<samples;i++){
      const u=i/samples,t2=.49+3.12*u,t=Math.sqrt(t2)
      const px=x+dx*(1-Math.exp(-1.7*t))-wind*t2
      const py=y+dy*(1-Math.exp(-2.6*t))-fall*t2
      const start=t+.22*u,taper=1-u*u
      smoke.add(at+start,px+wisps()-.5,py+wisps()-.5,z,-1,.88,0,0,
        2.48+.18*wisps()-start,(4.1+wisps()*1.7)*size*(1-.52*u),0,tint,.84*taper)
    }
  }
  // Each coloured plume is a directed spray, not a spherical shell.
  function plume(at,x,y,z,dx,dy,size,tint){
    const fall=range(10,13),life=range(1.88,2.24),spread=range(5,11)*size
    const tail=blue?0x74d9ff:0xffcf79
    glow(at,x,y,z,14*size,1.4,tint,.36)
    lights.add(at,x+dx*.7,y+dy*.55,z,-2,1,0,0,rainbow?2.66:1.87,28*size,-1,tint,rainbow?.155:blue?.115:.086)
    glow(at,x,y,z,5*size,.96,blue?ice:white,1)
    if(rainbow&&cores()<.23){
      lights.add(at,x,y,z,-1,.45,0,0,2.64,10*size,2,white,.54)
    }
    for(let i=0;i<5;i++){
      smoke.add(at+haze()*.17,x+haze()*5-2.5,y+haze()*3-1.5,z,-5*haze(),2+haze()*3,0,0,
        1.2+haze()*.84,(1.2+haze()*2.3)*size,0,blue?ice:0xffddbb,.86)
    }
    smoke.add(at,x,y,z,-3,3,0,0,1.85,3.2*size,0,blue?ice:0xffdbb6,.94)
    for(let i=0;i<20;i++){
      const t=.052*i,drag=1-Math.exp(-2.6*t)
      smoke.add(at+t,x+dx*(1-Math.exp(-1.7*t))+jitter(.53),y+dy*drag-fall*t*t+jitter(.45),z,
        -1,.88,0,0,rainbow?range(2.42,2.68)-t:range(.88,1.62),range(2.09,4.18)*size*(rainbow?1.33:1),0,tint,blue?.78:.94)
    }
    const meanFall=1.64*fall,wind=1.25+.68*Math.sin(x*.11)
    if(rainbow)rainbowWake(at,x,y,z,dx,dy,meanFall,wind,size,tint)
    // Keep some short sparks at the coloured crest while the heavier
    // filaments trail all the way down to the launch banks and beyond.
    for(let i=0;i<48;i++){
      const sx=dx+spread*(random()+random()-1),sy=dy+jitter(3.3*size)
      const long=rainbow&&i%4!==0
      const g=long?fall*range(1.49,1.8):fall*range(.84,1.19)
      threads.add(at+random()*.07,x,y,z,sx,sy,jitter(spread),g,long?range(2.46,2.68):life*range(.8,1.14),
        range(.26,.46),long?2.8:1.62,(long||i%3)?tint:tail,range(.19,.38))
    }
    if(random()<.63){
      if(rainbow){
        // Follow the mean filament to its lower tip before it fades.
        const t=1.77
        crackle(at+t,x+dx*.95-wind*t*t,y+dy-meanFall*t*t,z,6*size,57,.55)
      }else crackle(at+1.46,x+dx*.92,y+dy-2.13*fall,z,6*size,57)
    }
    if(random()<.53)crackle(at+.08,x,y,z,10*size,40)
  }
  if(warm){
    for(let i=-4;i<=4;i++){
      const start=begin+.08+.06*Math.abs(i)
      threads.add(start-.6,i*30,-90,0,0,44,0,0,.6,.54,-.25,gold,1)
      fan(start,i*30)
      if(i%3===0)illuminate(start,i*30,-38,gold,'fan')
    }
    for(let i=-3;i<=3;i++)crown(begin+1.14+.08*Math.abs(i)+jitter(.1),i*36+jitter(8),range(18,35),range(23,34))
  }
  for(let i=-3;i<=3;i++){
    lights.add(begin+.9,i*43,5,-9,-5,3,0,0,3.15,111,-1,blue?0x377cff:0xf7bf94,blue?.13:.045)
  }
  for(let i=-16;i<=16;i++){
    const t=begin+.94+(i+16)*.013+jitter(.16)
    const x=i*7.65+jitter(3),y=jitter(warm?8:16)+x*(blue?.091:.045)
    const z=jitter(8),size=range(.86,1.35)*(rainbow?1.14:1)
    const tint=palette[Math.floor(random()*palette.length)]
    if(i%4===0)lift(t,x,y,z)
    if(i===0)report(t,.85)
    if(i%10===0)illuminate(t,x,y,bands[1+i/10],'curtain')
    const side=random()<.5?-1:1
    plume(t,x,y,z,side*range(9,20)*size,range(10,23)*size,size,tint)
    if(random()<.36)plume(t+.04,x,y,z,-side*range(9,18)*size,range(9,18)*size,size,tint)
  }
  if(!warm){
    const arches=rainbow?[-116,-54,12,94,120]:[-116,-54,12,69,120]
    for(const x of arches){
      const at=begin+1.12+random()*.36,y=range(17,33)+.07*x
      lift(at,x,y,-4)
      for(const side of [-1,1])plume(at,x,y,-4,side*range(8,15),range(11,20),1.26,blue?0x65c9ff:palette[Math.floor(random()*palette.length)])
    }
  }
}

function material(uniforms,kind){
  return new T.ShaderMaterial({
    uniforms,defines:{[kind]:1},transparent:true,depthWrite:false,
    side:T.DoubleSide,forceSinglePass:true,
    blending:kind==='SMOKE'?T.NormalBlending:T.AdditiveBlending,
    vertexShader:`
      attribute vec4 origin,travel,style;
      attribute vec3 tint;
      uniform float age,height;
      varying vec2 uvLocal;
      varying vec3 rgb;
      varying float phase,light;
      void main(){
        // Negative trails are lifts on the strips and diffuse halos on
        // the sprites. Zero-length sprites flash at the point of ignition.
        float a=age-origin.w,life=style.x,width=style.y,trail=style.z,seed=style.w;
        if(a<0.||a>=life){
          gl_Position=vec4(2.,2.,2.,1.);
          return;
        }
        float progress=a/life;
        rgb=tint;
        uvLocal=position.xy;
        float unit=length(modelViewMatrix[0].xyz);
        vec4 eye;
        #ifdef THREAD
          float tail=position.y,t=a-min(abs(trail),a)*tail;
          float drag=exp(-2.6*t);
          vec3 path=travel.xyz*(1.-drag);
          vec3 v=travel.xyz*2.6*drag;
          if(trail>1.6){
            float glide=exp(-1.7*t);
            path.x=travel.x*(1.-glide);
            v.x=travel.x*1.7*glide;
          }
          path.y-=travel.w*t*t;
          v.y-=2.*travel.w*t;
          bool waterfall=trail>2.4;
          if(waterfall){
            float wind=1.14+.68*sin(origin.x*.11)+.22*seed;
            path.x-=wind*t*t;
            v.x-=2.*wind*t;
          }
          phase=seed*196.+t*72.;
          // A small ripple in the wake of each moving grain.
          path.x+=min(t,1.)*(.11*sin(phase*.42)+.16*sin(phase*.17));
          if(trail<0.&&travel.w>0.){
            // Match the smoke samples in treePath. The bend depends on the
            // distance travelled, so the wake stays put as the head climbs.
            float u=t/travel.w;
            vec3 freq=vec3(8.,17.,31.);
            vec3 angles=freq*u+seed*vec3(19.,-29.,11.);
            vec3 bend=vec3(.054,.029,.014)*travel.y;
            float turn=dot(bend,sin(angles));
            path=travel.xyz*vec3(u*(.14+.86*u),u*(1.56-.56*u),u);
            float swing=u*(.31+.69*u);
            path.x+=swing*turn;
            v=travel.xyz*vec3(.14+1.72*u,1.56-1.12*u,1.);
            v.x+=(.31+1.38*u)*turn+swing*dot(bend*freq,cos(angles));
          }else if(trail<0.){
            float left=1.-t/life;
            path=travel.xyz*(1.-left*(.36+.64*left));
            v=travel.xyz;
          }
          eye=modelViewMatrix*vec4(origin.xyz+path,1.);
          vec3 velocity=mat3(modelViewMatrix)*v;
          vec2 tangent=velocity.xy*eye.z-eye.xy*velocity.z;
          vec2 across=normalize(vec2(-tangent.y,tangent.x)+vec2(.00001));
          // Integrate subpixel threads across a pixel instead of letting
          // them blink on and off as the camera moves.
          float halfWidth=width*unit*(1.-.35*tail);
          float pixel=-2.*eye.z/(height*projectionMatrix[1][1]);
          float extent=max(halfWidth,1.35*pixel);
          eye.xy+=across*position.x*extent;
          rgb*=halfWidth/extent;
          light=(1.-smoothstep(waterfall?.77:.59,1.,progress))*(1.-tail*tail);
          if(trail<0.)light=1.-tail;
          else {
            light*=smoothstep(.0,.35,a);
            if(waterfall){
              vec3 gold=vec3(.29,.24,.15)*(.72+.6*seed)*halfWidth/extent;
              // Track the tip as the curtain lengthens. Keep the initial
              // arc in its own colour until the sparks have fallen clear.
              float drop=travel.w*t*t,reach=max(48.,travel.w*a*a);
              rgb=mix(rgb*1.18,gold,smoothstep(.62,.95,drop/reach));
            }else if(trail>1.6&&tint.r>tint.b)rgb=mix(rgb,vec3(.29,.23,.14)*halfWidth/extent,smoothstep(.55,1.33,t));
          }
        #else
          vec3 p=origin.xyz+travel.xyz*(1.-exp(-2.6*a));
          p.y-=travel.w*a*a;
          phase=seed*153.+a*(19.+seed*17.);
          light=1.-smoothstep(.28,1.,progress);
          #ifdef SMOKE
            width*=.59+.78*progress;
            light*=smoothstep(0.,.12,a);
            phase=seed*37.+a*.035;
          #else
            if(trail<0.){
              light*=smoothstep(.02,.5,a);
              width*=.68+.62*progress;
            }else if(trail>1.5){
              light=smoothstep(.15,.74,a)*(1.-smoothstep(.63,1.,progress))*(1.+.22*sin(phase));
            }else if(trail>0.)light*=.12+pow(.5+.5*sin(phase),3.);
            else {
              width*=.62+progress;
              light*=exp(-2.7*progress);
            }
            phase=trail;
          #endif
          eye=modelViewMatrix*vec4(p,1.);
          eye.xy+=position.xy*width*unit;
        #endif
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float strength;
      uniform sampler2D mist;
      varying vec2 uvLocal;
      varying vec3 rgb;
      varying float phase,light;
      void main(){
        float energy=light*strength;
        #ifdef THREAD
          float r=uvLocal.x*uvLocal.x;
          float grain=.78+.14*sin(phase*2.7)+.17*sin(phase*1.49);
          energy*=(exp(-10.*r)+.21*exp(-3.*r))*grain;
          gl_FragColor=vec4(rgb*energy,1.);
        #else
          float r=dot(uvLocal,uvLocal);
          #ifdef SMOKE
            vec2 p=uvLocal*.18+phase;
            float n=texture2D(mist,p).r*.65+texture2D(mist,p*3.7).r*.35;
            float alpha=(1.-smoothstep(.08,.91,r+1.68*(.5-n)))*(1.-smoothstep(.69,1.,r));
            gl_FragColor=vec4(rgb*(.17+1.43*n),energy*alpha*.335);
          #else
            float halo=phase<0.?exp(-4.*r):phase>0.?1.45*exp(-32.*r)+.19*exp(-6.*r):
              1.21*exp(-11.*r)+.19*exp(-4.*r);
            gl_FragColor=vec4(rgb*energy*halo*(1.-smoothstep(.58,1.,r)),1.);
          #endif
        #endif
      }`
  })
}

// Reuse the same strips, flares and smoke for shells with a different clock.
export function burstLayers({strength,mist},age){
  const height={value:1},bufferSize=new T.Vector2(),uniforms={age,strength,mist,height}
  const thread=material(uniforms,'THREAD'),spark=material(uniforms,'LIGHT'),cloud=material(uniforms,'SMOKE')
  return (parent,fill)=>{
    const layers={threads:batch(),lights:batch(),smoke:batch()}
    fill(layers)
    const {threads,lights,smoke}=layers
    const ribbons=threads.mesh(thread,true)
    ribbons.onBeforeRender=renderer=>{height.value=renderer.getDrawingBufferSize(bufferSize).y}
    parent.add(ribbons,lights.mesh(spark,false),smoke.mesh(cloud,false))
  }
}

export function fireworkCascade({strength,mist}){
  const group=new T.Group(),curtain=new T.Group(),tree=new T.Group(),shells=new T.Group(),reports=[]
  const age={value:0},attach=burstLayers({strength,mist},age)
  group.name='烟花 · 红金齐射与彩色瀑布'
  group.visible=false
  group.add(curtain,tree,shells)
  curtain.name='九组扇花与垂柳'
  tree.name='七彩祥云树'
  shells.name='三重花芯与金色子母花'
  const illumination=[]
  function report(time,size,outer,kind,y=0){
    const at=showTime(time)
    reports.push({at,size})
    if(outer!==undefined)illumination.push({at,size,outer,kind,y})
  }
  function illuminate(time,x,y,outer,kind){
    illumination.push({at:showTime(time),x,y,outer,kind})
  }
  for(const act of curtainSeeds.keys()){
    attach(curtain,layers=>volley(layers,act,act*sweepInterval,report,illuminate))
  }
  attach(tree,layers=>cloudTree(layers,randomSource(7876),report,treeStart))
  attach(shells,layers=>layeredShells(layers,randomSource(3932552164),report,[redAt,greenAt,goldAt]))
  const batches=[...curtain.children,...tree.children,...shells.children]
  function update(time){
    age.value=(time-cascadeAt)/cascadeStretch
    group.visible=false
    for(const child of batches){
      const {start,end}=child.userData
      child.visible=age.value>=start&&age.value<end
      if(child.visible)group.visible=true
    }
  }
  return {group,curtain,tree,shells,reports,illumination,update}
}
