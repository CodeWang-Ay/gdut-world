import * as T from 'three'
import {randomSource} from './materials.js'
import {burstLayers} from './fireworkCascade.js'
import {baseline,wordInk} from './fireworkWords.js'

const gold=0xffb039,ivory=0xffefbc,scarlet=0xff2417

// The bright face of each stroke and the dimmer embers just behind it
// share one instanced draw. Only the thin outer grains drop away early.
function lettering(cues,random){
  const hubs=[],targets=[],grains=[]
  const jitter=r=>(random()*2-1)*r
  for(const cue of cues){
    const {x,y,delay,lines}=cue
    function star(dx,dy,z,ink,tone,shed){
      hubs.push(x,y,delay)
      targets.push(dx,dy,z)
      grains.push(random(),ink,tone,shed?1:0)
    }
    for(const line of lines??[cue])wordInk(line,random,(dx,dy,ink,down)=>{
      if(lines)dy+=baseline(line,dx)
      const tone=(y>0?.01:.35)+down*.66+jitter(.24)
      star(dx,dy,jitter(.42),ink,tone,false)
      if(random()<.54){
        star(dx+.52+jitter(.34),dy-1.05+jitter(.48),-1.46,.48*ink,tone+.82,ink<.76)
      }
    })
  }
  const geometry=new T.InstancedBufferGeometry(),plane=new T.PlaneGeometry(2,2)
  geometry.setIndex(plane.index)
  geometry.setAttribute('position',plane.attributes.position)
  geometry.setAttribute('hub',new T.InstancedBufferAttribute(new Float32Array(hubs),3))
  geometry.setAttribute('target',new T.InstancedBufferAttribute(new Float32Array(targets),3))
  geometry.setAttribute('grain',new T.InstancedBufferAttribute(new Float32Array(grains),4))
  geometry.instanceCount=hubs.length/3
  return geometry
}

function stars(age,strength,life,reply){
  return new T.ShaderMaterial({
    uniforms:{age,strength,life:{value:life}},
    defines:reply?{REPLY:1}:{},
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      attribute vec3 hub,target;
      attribute vec4 grain;
      uniform float age,life,strength;
      varying vec3 rgb;
      varying vec2 uvSpark;
      void main(){
        float seed=grain.x,t=age-hub.z-.18*seed;
        if(t<0.){gl_Position=vec4(2.,2.,2.,1.);return;}
        float phase=seed*159.;
        vec2 wind=vec2(sin(phase),cos(phase));
        float drag=exp(-(3.8+1.6*seed)*t);
        vec3 p=target*(1.-drag);
        p.xy+=hub.xy+wind*(38.*t*drag+.12*sin(t*3.+phase));
        float release=life-1.81+.75*seed;
        if(grain.w>.5)release=mix(hub.z+1.02,life-1.38,seed);
        float fall=max(0.,age-release);
        p.x+=(4.9*wind.x+2.1)*fall;
        p.y-=.03*t*t+(19.+13.*seed)*fall*fall;
        float pulse=.5+.5*sin(phase+(8.+11.*seed)*t);
        float flare=pow(pulse,8.)*smoothstep(.75,1.,seed);
        vec3 red=vec3(1.,.045+.075*seed,.036);
        vec3 gold=mix(vec3(1.,.49,.09),vec3(1.,.88,.54),seed);
        vec3 tint=mix(gold,red,smoothstep(.22,.9,grain.z));
        #ifdef REPLY
          // Keep the three bands distinct while the glints travel across them.
          vec3 jade=mix(vec3(.04,.72,.66),vec3(.56,1.,.94),seed);
          vec3 coral=mix(vec3(1.,.12,.16),vec3(1.,.55,.36),seed);
          tint=target.y>15.?gold:target.y>-16.?jade:coral;
          tint*=1.18-.35*smoothstep(.3,1.5,grain.z);
        #endif
        tint=mix(tint,gold,smoothstep(.06,.7,fall));
        float wave=t-.57-.018*length(target.xy);
        // After the letters settle, a single gold glint crosses the strokes.
        float sweep=age-3.28-.0064*p.x+.0028*p.y;
        float flash=exp(-22.*wave*wave)+.57*exp(-42.*sweep*sweep);
        float light=smoothstep(.1,.78,t)*(1.-smoothstep(.04,1.05,fall));
        rgb=mix(tint,vec3(1.,.83,.47),.62*flare+.48*flash)
          *strength*light*sqrt(grain.y)*(.43+.64*pulse+.95*flare+flash);
        uvSpark=position.xy;
        float size=.86+.7*flare;
        vec4 eye=modelViewMatrix*vec4(p,1.);
        eye.xy+=position.xy*vec2(size,size+2.38*fall*fall)*length(modelViewMatrix[0].xyz);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec3 rgb;
      varying vec2 uvSpark;
      void main(){
        float r=dot(uvSpark,uvSpark);
        gl_FragColor=vec4(rgb*(1.39*exp(-27.*r)+.126*exp(-5.*r)),1.);
      }`
  })
}

// Continue the same five breaks beyond the lettering. Outward-facing
// streamers leave the line spacing and the inside of each glyph clear.
function sprays({threads,lights,smoke},cues,random,life){
  const jitter=r=>(random()*2-1)*r
  for(const {x,y,delay} of cues){
    const upper=y>0
    lights.add(delay,x,y,-3,0,0,0,0,.6,18,0,ivory,1.45)
    lights.add(delay,x,y,-2,0,0,0,0,life-delay,56,-1,upper?gold:scarlet,.16)
    for(let i=0;i<340;i++){
      const a=i*2.39996,dx=Math.cos(a),dy=Math.sin(a)
      const outside=Math.sign(dx)===Math.sign(x)&&Math.abs(x)>30
      const free=upper?dy>.43||outside&&dy>-.32:dy<-.39||outside&&dy<.17
      const length=free?41+random()**1.7*(outside?44:19):13+random()*11
      const t=delay+.22*random(),z=jitter(8),fall=1.24+random()*1.44
      const seconds=free?1.9+random()*1.4:.57+random()*.34
      const hue=i%6===0?ivory:i%4===0?scarlet:gold
      const vx=dx*length,vy=dy*length*(1-.29*Math.abs(dy)**2)
      threads.add(t,x,y,-3,vx,vy,z,fall,seconds,.29+random()*.22,.82+random()*.48,hue,.73)
      lights.add(t,x,y,-3,vx,vy,z,fall,seconds,1.6+random()*.94,2,hue,1.52)
      if(!free||i%3===0)continue
      // Secondary stars emerge just beyond the tips and rain down in gold.
      const sx=x+vx*.91,sy=y+vy*.95
      const at=t+1.02+random()*1.53,len=6+random()**2*24
      const duration=Math.min(life-at-.08,1.35+random()*1.73)
      const pull=3.17+random()*2.49
      threads.add(at,sx,sy,z,len*dx,len*dy,0,pull,duration,.44,1.48,hue,.84)
      lights.add(at,sx,sy,z,len*dx,len*dy,0,pull,duration,2.2,2,hue,1.53)
      for(let j=0;j<4;j++){
        lights.add(at+j*.06,sx,sy,z,len*dx+jitter(.86),len*dy,0,pull,duration-.22,
          1.14+random()*.77,1,j?gold:ivory,1.24)
      }
      if(i%14===0)smoke.add(t+.32,sx,sy,-6,-4,2,0,0,2.76,20,0,hue,.29)
    }
  }
}

// A single break sends a fluted crown past the lettering. The bright
// tips shed fine gold trails while the text holds in the darker centre.
function crown({threads,lights,smoke},random){
  const jitter=r=>(random()*2-1)*r
  const jade=0x3ae8cd,coral=0xff4853
  lights.add(0,0,0,-4,0,0,0,0,.72,42,0,ivory,1.8)
  for(let i=0;i<48;i++){
    const angle=i*Math.PI/24,dx=Math.cos(angle),dy=Math.sin(angle)
    const radius=.93+random()*.13+(i%2?.12:0)
    const x=132*radius*dx,y=67*radius*dy+5
    const hue=i%3?gold:dy>0?jade:coral
    for(let j=0;j<11;j++){
      const at=random()*.18,vx=x+jitter(6),vy=y+jitter(4),vz=jitter(9)
      const life=1.75+random()*1.6,fall=1.2+random()*1.2
      const tint=j%4?hue:ivory
      threads.add(at,0,0,-5,vx,vy,vz,fall,life,.26+random()*.27,.8+random()*.51,tint,.64)
      lights.add(at,0,0,-5,vx,vy,vz,fall,life,1.45+random(),2,tint,1.54)
    }
    const t=1.14+.58*Math.abs(dx)+random()*.33
    const sx=x*.97,sy=y*.97-1.6*t*t
    lights.add(t,sx,sy,-4,0,0,0,0,1.6,21,-1,hue,.34)
    smoke.add(t,sx,sy,-8,-5,3,0,0,2.6,19,0,hue,.23)
    for(let j=0;j<18;j++){
      const at=t+random()*.63,life=2+random()*1.45
      const speed=4+random()*17,vx=dx*speed+jitter(6),vy=dy*speed*.64+jitter(5)
      const fall=2+random()*2.4,tint=j%4?gold:hue
      threads.add(at,sx,sy,-3,vx,vy,0,fall,life,.44,1.46,tint,.86)
      lights.add(at,sx,sy,-3,vx,vy,0,fall,life,1.96,1,j%3?tint:ivory,2.12)
    }
  }
}

export function fireworkMotto(uniforms,cues){
  const group=new T.Group(),age={value:0},start=cues[0].at,end=cues[0].end
  const words=cues.map(cue=>({...cue,delay:cue.at-start}))
  const random=randomSource(1958),life=end-start
  const reply=!!words[0].lines
  group.name=reply?'广工 · 三色字焰':'广工 · 红金字焰'
  group.visible=false
  burstLayers(uniforms,age)(group,layers=>reply?crown(layers,random):sprays(layers,words,random,life))
  const sparks=new T.Mesh(lettering(words,random),stars(age,uniforms.strength,life,reply))
  sparks.name='笔画火星'
  sparks.frustumCulled=false
  sparks.renderOrder=12
  group.add(sparks)
  function update(time){
    group.visible=time>=start&&time<end
    if(group.visible)age.value=time-start
  }
  return {group,update}
}
