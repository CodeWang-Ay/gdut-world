import * as T from 'three'
import {randomSource} from './materials.js'
import {roster,coach} from './basketballTeam.js'
import {nameInk} from './fireworkNameInk.js'
import {finaleLetters} from './fireworkLettering.js'
import {winAt} from './fireworkVictorySprays.js'

const gold=0xffae21,pearl=0xffe6ab,red=0xff1b08
const satellites=roster.filter(([id])=>id!==23)

function constellation(){
  const random=randomSource(20230618)
  const targets=[],grains=[],colors=[],orbits=[]
  const jitter=r=>(random()-.5)*r

  // Position samples are relative to each comet. The digits, lettering
  // and the oldest sparks in its wake all follow the same flight path.
  function comet(id,name,angle,peak,launch){
    function star(x,y,kind,tint,power,step,lag=0){
      targets.push(x+jitter(step*.42),y+jitter(step*.42),jitter(.54))
      grains.push(random(),id,kind,step)
      orbits.push(angle,peak,launch,lag)
      colors.push((tint>>16)*power/255,((tint>>8)&255)*power/255,(tint&255)*power/255)
    }
    function caption(text,x,y,height,tint){
      const step=height/32
      for(const [i,c] of [...text].entries()){
        const mask=atob(nameInk[c])
        const cx=x+(i-(text.length-1)/2)*height
        for(let n=0;n<1024;n++){
          const ink=(mask.charCodeAt(n>>2)>>(2*(n%4)))&3
          if(ink)star(cx+(n%32-15.5)*step,y+(15.5-(n>>5))*step,1,tint,Math.sqrt(ink/3),step)
        }
      }
    }
    if(id===23){
      caption(name,0,-18,7.3,pearl)
      return
    }
    if(id===0){
      caption(name,-6.45,21.7,6.5,pearl)
      caption('教练',10.1,21.7,5.36,gold)
      return
    }
    caption(name,0,-9.4,5.94,pearl)
    const width=[...String(id)].reduce((w,d)=>w+(d==='1'?7.2:11.8),id>=10?2.8:0)
    finaleLetters(String(id),width,22,-11,0,(u,v,f)=>{
      star(u*.47,v*.47,0,f<.28?0xffe490:f<.7?gold:0xff6709,1,.22)
    })
    // Three hot strands, broken up by wider embers that lose speed and fall.
    for(let i=0;i<650;i++){
      const lag=(i+random())/650
      const fine=i%5<3,strand=i%5-1
      const spread=fine?.54+lag:3+lag*10
      const radial=fine?strand*(.64+1.82*lag):jitter(spread)
      const tint=fine?(strand===0?gold:strand>0?red:0xff6922):i%3?red:gold
      star(radial+jitter(.4),jitter(spread),2,tint,fine?.89:.8,.32+random()*.32,lag)
    }
  }
  satellites.forEach(([id,name],i)=>{
    const angle=1.28-2*Math.PI*i/satellites.length
    // Alternate across the sky so neighbours don't light up as a single block.
    const beat=(i*4)%satellites.length
    // Give 12 the earlier beat, before its arc passes over the coach's name.
    const peak=id===12?2:id===10?10:beat
    comet(id,name,angle,4.38+peak*.198,3.12+.039*beat)
  })
  comet(23,roster.find(([id])=>id===23)[1],0,4.67,3.48)
  comet(0,coach,0,5.94,3.48)
  const geometry=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(2,2)
  geometry.setIndex(quad.index)
  geometry.setAttribute('position',quad.attributes.position)
  for(const [name,data,size] of [['target',targets,3],['grain',grains,4],['orbit',orbits,4],['tint',colors,3]]){
    geometry.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(data),size))
  }
  geometry.instanceCount=targets.length/3
  return geometry
}

export function fireworkTeam(age,strength){
  const radius={value:64}
  const material=new T.ShaderMaterial({
    defines:{WIN_AT:winAt},
    uniforms:{age,strength,radius},
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      attribute vec3 target,tint;
      attribute vec4 grain,orbit;
      uniform float age,strength,radius;
      varying vec2 uvStar;
      varying vec3 rgb;

      // Sample the head at earlier times for a continuous trail, even when
      // playback jumps ahead. The final turn spirals into the next shell.
      vec3 flight(float clock){
        float entry=1.-smoothstep(orbit.z,orbit.z+1.08,clock);
        float turn=smoothstep(WIN_AT-1.04,WIN_AT,clock);
        float angle=orbit.x-.43*(clock-4.25)+.51*entry-1.57*turn*turn;
        vec2 dir=vec2(cos(angle),sin(angle));
        float r=1.+.045*sin(orbit.x*3.+clock*1.36)+.79*entry;
        vec3 p=vec3(dir*vec2(radius,37.8)*r, -6.*dir.y+3.*sin(orbit.x*2.));
        p.y+=3.9+5.6*dir.x-16.*entry;
        return mix(p,vec3(0.,-6.,0.),turn*turn);
      }
      void main(){
        float seed=grain.x,phase=seed*237.;
        bool core=grain.y==0.||grain.y==23.,name=grain.z==1.,trail=grain.z==2.;
        float t=age-orbit.z;
        float rise=smoothstep(.04,1.02,t);
        float fold=smoothstep(WIN_AT-.88,WIN_AT,age);
        float offset=abs(age-orbit.y);
        float reveal=1.-smoothstep(core?.4:.3,core?.8:.63,offset);
        float light=1.;
        vec2 wind=vec2(cos(phase),sin(phase));
        float size=grain.w*2.;
        vec3 color=tint,p;
        if(trail){
          float lag=orbit.w;
          float clock=age-lag*mix(1.17,.32,fold);
          p=flight(clock);
          vec2 normal=normalize(p.xy+vec2(.001,6.));
          // Send the wake around the outside of the lettering. On the
          // lower arc leave extra headroom while a name is lit.
          float clearance=9.2+7.5*reveal*smoothstep(.03,.67,-normal.y);
          p.xy+=normal*(target.x+(clearance+lag*5.)*rise*(1.-fold));
          p.xy+=vec2(-normal.y,normal.x)*target.y;
          p.y-=lag*lag*(4.+9.*seed)*(1.-fold);
          light=smoothstep(0.,.35,clock-orbit.z)*(1.-smoothstep(.02,1.,lag));
          light*=1.-smoothstep(WIN_AT-.11,WIN_AT+.24,age);
          size*=.71+.43*seed;
          color*=.49+.58*seed;
        }else{
          if(name&&reveal<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
          vec3 hub=core?vec3(0.,0.,2.):flight(age);
          float scale=core?1.:(.95+.013*hub.z)*(.7+.3*rise);
          float scatter=name?1.-reveal:1.-rise;
          p=hub+target*scale*(1.-fold);
          p.xy+=wind*(scatter*scatter*3.6+.033*sin(t*4.+phase)+5.*fold*(1.-fold));
          light=(name?reveal:rise)*(1.-smoothstep(.58,.99,fold));
          if(!name){
            color=mix(color,vec3(1.,.23,.015),.54*(1.-reveal));
            light*=.88+.4*reveal;
          }
          size*=scale*(1.-.35*fold);
        }
        float pulse=.5+.5*sin(phase+(8.+11.*seed)*t);
        float flare=pow(pulse,9.)*smoothstep(.74,1.,seed);
        rgb=color*strength*light*(.81+.53*pulse+1.27*flare);
        size*=1.+.41*flare;
        vec4 eye=modelViewMatrix*vec4(p,1.);
        uvStar=position.xy;
        eye.xy+=position.xy*size*length(modelViewMatrix[0].xyz);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 uvStar;
      varying vec3 rgb;
      void main(){
        float r=dot(uvStar,uvStar);
        gl_FragColor=vec4(rgb*(1.48*exp(-30.*r)+.15*exp(-5.*r)),1.);
      }`
  })
  const mesh=new T.Mesh(constellation(),material)
  mesh.name='男篮 · 全队星火'
  mesh.frustumCulled=false
  mesh.renderOrder=12
  function fit(aspect){
    radius.value=44+24*T.MathUtils.smoothstep(aspect,.62,1.5)
  }
  return {mesh,fit}
}
