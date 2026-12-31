import * as T from 'three'
import {randomSource} from './materials.js'
import {burstLayers} from './fireworkCascade.js'
import {phoenixSprays,phoenixStars} from './fireworkPhoenix.js'
import {finaleLetters} from './fireworkLettering.js'

const gold=0xffb12d,white=0xffefc5,blue=0x158dff,ice=0x71ecff
const turn=2*Math.PI
export const phoenixDuration=5.8

function pattern(isPhoenix,life,random){
  const targets=[],grains=[],colors=[]
  const jitter=r=>r*(2*random()-1)
  // The rim sheds embers throughout the hold. The lettering stays together
  // until the last wave has crossed it, then breaks into individual drops.
  function star(x,y,role,color,power=1,z=0){
    let release=life-2.04+.74*random()-.16*y/50
    if(!role&&random()<.24)release=1.25+random()*(life-3.5)
    targets.push(x,y,z+jitter(role?.46:1.2))
    grains.push(random(),role,release)
    colors.push((color>>16)*power/255,((color>>8)&255)*power/255,(color&255)*power/255)
  }
  function gild(role){
    const [shadow,upper,lower]=isPhoenix?[0xc3792b,0xffce72,0xfaa742]:[0xff4006,0xffcc55,0xff9419]
    return (x,y,down)=>{
      // Copper embers behind the bright face give the gold some depth.
      if(random()<.54)star(x+.68+jitter(.24),y-1.24+jitter(.24),role,shadow,.73,-1.6)
      const hue=random()<.09?white:down+jitter(.24)<.5?upper:lower
      star(x+jitter(.2),y+jitter(.2),role,hue,.84+random()*.35,.45)
    }
  }
  if(isPhoenix){
    phoenixStars(star,random)
    finaleLetters('GDUT',51,14.5,-19,0,gild(1))
  }else{
    // A constellation of gold hour marks between two bands of blue stars.
    for(let i=0;i<1800;i++){
      const a=turn*i/1800
      for(const r of [43.2+jitter(.36),47+jitter(1.05),49.6+jitter(.32)]){
        star(r*Math.sin(a),r*Math.cos(a),0,r>49?gold:r<44?ice:blue,r>49?1.3:.87)
      }
    }
    for(let i=0;i<60;i++){
      const a=turn*i/60,major=i%5===0
      for(let k=0;k<(major?80:12);k++){
        const d=jitter(1),r=46.5+d*(major?3.4:1.1)
        const t=a+jitter(major?.034*(1-Math.abs(d)):.006)
        star(r*Math.sin(t),r*Math.cos(t),0,major?gold:white,1.1)
      }
    }
    finaleLetters('HAPPY NEW YEAR',79,8.7,30.8,35,(x,y)=>{
      star(x+jitter(.11),y+jitter(.11),1,random()<.16?0xe7fbff:ice,.83)
    })
    finaleLetters('2027',71,24,-15.5,0,gild(2))
    for(let i=-2;i<=2;i++){
      const size=[8,4.2,2.6][Math.abs(i)]
      for(let k=0;k<16*size;k++){
        const u=k%4*Math.PI/2,d=random()
        const x=d*size,y=jitter(.23*size*(1-d)**3)
        star(12*i+x*Math.cos(u)-y*Math.sin(u),-28+i*i*1.5+y*Math.cos(u)+x*Math.sin(u),0,gold)
      }
    }
  }
  const geometry=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(2,2)
  geometry.setIndex(quad.index)
  geometry.setAttribute('position',quad.attributes.position)
  for(const [name,data] of [['target',targets],['grain',grains],['tint',colors]]){
    geometry.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(data),3))
  }
  geometry.instanceCount=targets.length/3
  return geometry
}

// A single break throws the whole pattern outwards. As with the emblem,
// draw only a camera-facing quad per grain, with no text or image overlay.
function stars(age,strength,isPhoenix){
  return new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{age,strength},
    defines:isPhoenix?{PHOENIX:1}:{},
    vertexShader:`
      attribute vec3 target,grain,tint;
      uniform float age;
      varying vec2 uvSpark;
      varying vec3 rgb;
      void main(){
        float seed=grain.x,role=grain.y,phase=seed*421.;
        float r=length(target.xy);
        float t=max(0.,age-.2*seed-(role>.5?.32:0.));
        #ifdef PHOENIX
          // The wing tips open last. Delay the tail until the breast has formed.
          if(role<.5)t=max(0.,t-.0045*abs(target.x)-.014*max(-target.y,0.));
        #endif
        float drag=exp(-(3.3+1.55*seed)*t);
        float fall=max(0.,age-grain.z);
        vec2 wind=vec2(cos(phase),sin(phase));
        vec3 p=target*(1.-drag);
        #ifdef PHOENIX
          if(role<.5){
            float wing=smoothstep(16.,72.,abs(target.x));
            p.y+=wing*(16.*t*exp(-1.6*t)+.82*sin(3.3*t-2.*wing));
            p.x+=smoothstep(23.,52.,-target.y)*sin(3.1*t+target.y*.12)*1.18;
          }
        #endif
        p.xy+=wind*(51.*t*drag+.13*sin(phase+3.*t));
        p.xy+=vec2(2.+5.*wind.x,1.75*wind.y)*fall;
        p.y-=.036*t*t+(11.+9.*seed)*fall*fall;
        float pulse=.5+.5*sin(phase+(6.+seed*11.)*t);
        float flare=pow(pulse,9.)*smoothstep(.77,1.,seed);
        float wave=t-.62-.017*r;
        float flash=exp(-17.*wave*wave);
        float light=smoothstep(.14,.81,t)*(1.-smoothstep(.03,1.13,fall));
        vec3 color=mix(tint,vec3(1.,.53,.13),smoothstep(.08,.9,fall));
        rgb=mix(color,vec3(1.,.87,.56),.52*flare+.38*flash)
          *light*(.42+.64*pulse+1.32*flare+.72*flash);
        #ifdef PHOENIX
          // Preserve the feather colours at the crest of the ignition wave.
          if(role<.5){
            vec3 ash=mix(tint,vec3(.96,.74,.43),smoothstep(.1,1.,fall));
            rgb=mix(ash,vec3(.88,1.,.94),.22*flare+.075*flash)
              *light*(.44+.61*pulse+.87*flare+.24*flash);
          }
        #endif
        uvSpark=position.xy;
        float size=(role==1.?.71:.81)+.38*flare;
        vec4 eye=modelViewMatrix*vec4(p,1.);
        eye.xy+=position.xy*vec2(size,size+fall*fall*1.7)*length(modelViewMatrix[0].xyz);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float strength;
      varying vec2 uvSpark;
      varying vec3 rgb;
      void main(){
        float r=dot(uvSpark,uvSpark);
        gl_FragColor=vec4(rgb*strength*(1.54*exp(-26.*r)+.16*exp(-5.*r)),1.);
      }`
  })
}

// The opening spokes fly past the outline. Shorter stars break again on
// the rim while the longest ones coast out and fall as fine willow tails.
function yearSprays({threads,lights,smoke},random){
  const primary=blue
  const jitter=r=>r*(random()*2-1)
  const glow=(t,x,y,r,life,hue,power)=>lights.add(t,x,y,0,0,0,0,0,life,r,-1,hue,power)
  glow(0,0,0,104,3.1,primary,.18)
  lights.add(0,0,0,0,0,0,0,0,.74,32,0,white,1.8)
  for(let i=0;i<720;i++){
    const x=49*Math.sin(i*turn/720),y=49*Math.cos(i*turn/720)
    const a=Math.atan2(y,x),dx=Math.cos(a),dy=Math.sin(a)
    // The camera leaves less room above the shell than beneath it.
    const d=((i%4?6:17)+random()**2*23)*(1-.59*Math.max(0,dy)**3),z=jitter(11)
    const start=.16*random(),life=2.3+random()*2,pull=.79+random()*1.02
    const hue=i%9===0?white:i%3?primary:gold
    const vx=x+d*dx,vy=y+d*dy
    threads.add(start,0,0,0,vx,vy,z,pull,life,.2+random()*.32,1.14+random()*.46,hue,.75)
    lights.add(start,0,0,0,vx,vy,z,pull,life+.24,1+random()*1.05,2,i%4?hue:white,1.47)
    if(i%12===0){
      glow(.64,x,y,14,5.37,primary,.133)
      smoke.add(.45,x,y,-2,-5+jitter(4),3+jitter(3),0,0,2.5+random(),17,0,primary,.23)
    }
    if(i%3===0){
      // Golden rain separates from the outer stars, away from the lettering.
      const t=.85+random()*1.64
      const reach=1.08
      const sx=x*reach,sy=y*reach
      const len=4+random()*12
      const fall=2+random()*3,seconds=1.9+random()*2
      threads.add(t,sx,sy,0,dx*len,dy*len,0,fall,seconds,.22,.94,gold,.81)
      for(let j=0;j<6;j++){
        lights.add(t+j*.067,sx,sy,0,dx*len+jitter(1),dy*len,0,fall,seconds-.38,
          .72+random()*.9,1,j%4?gold:white,1.1)
      }
    }
  }
  for(let i=0;i<12;i++){
    const a=turn*i/12
    const x=50*Math.sin(a),y=50*Math.cos(a),t=1.36+.43*Math.min(i,12-i)
    glow(t,x,y,10,1.3,gold,.74)
    for(let j=0;j<66;j++){
      const a=j*2.39996,r=1+random()**2*7
      const dx=r*Math.cos(a),dy=r*Math.sin(a),duration=.68+.76*random()
      threads.add(t,x,y,0,dx,dy,0,2.3,duration,.2,.48,gold,.79)
      lights.add(t,x,y,0,dx,dy,0,2.3,duration,1.48,1,white,1.94)
    }
  }
}

export function fireworkFinale(uniforms,phoenixAt,yearAt,yearEnd){
  const age={value:0},attach=burstLayers(uniforms,age)
  const group=new T.Group()
  function shell(name,isPhoenix,at,life){
    const act=new T.Group(),random=randomSource(isPhoenix?1958:2027)
    act.name=name
    act.visible=false
    act.userData={at,life}
    const sprays=isPhoenix?phoenixSprays:yearSprays
    attach(act,layers=>sprays(layers,random))
    const points=stars(age,uniforms.strength,isPhoenix)
    const sparks=new T.Mesh(pattern(isPhoenix,life,random),points)
    sparks.name='图案火星'
    sparks.frustumCulled=false
    sparks.renderOrder=12
    act.add(sparks)
    group.add(act)
    return act
  }
  const phoenix=shell('GDUT · 凤凰展翅',true,phoenixAt,phoenixDuration)
  shell('2027 · 跨年花冠',false,yearAt,yearEnd-yearAt)
  function update(time){
    for(const act of group.children){
      const {at,life}=act.userData
      act.visible=time>=at&&time<at+life
      if(act.visible)age.value=time-at
    }
  }
  return {group,phoenix,update}
}
