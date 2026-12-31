import * as T from 'three'
import {randomSource} from './materials.js'
import {burstLayers} from './fireworkCascade.js'
import {finaleLetters} from './fireworkLettering.js'
import {wordInk} from './fireworkWords.js'
import {poses} from './fireworkPoses.js'
import {victorySprays,winAt} from './fireworkVictorySprays.js'
import {fireworkTeam} from './fireworkTeam.js'

export const victoryLife=13
const gold=0xffaa19,white=0xffdf8c
export function victoryReports(at){
  return [
    {at:at+3.3,x:0,y:8,size:.87,outer:0xff2708,end:at+winAt-.1},
    {at:at+winAt,x:0,y:-6,size:1.85,outer:gold,end:at+11},
    ...[8.35,9.35,10.35].map(t=>({at:at+t,x:0,y:0,size:.76,outer:0xff3920,end:at+t+1.75}))
  ]
}

// Each row holds a run of samples from inside the traced silhouette.
// The high bits choose a material, the low bits set each star's energy.
function portrait(pose,role,star){
  const {cx,cy,scale,step,data}=pose
  const palette=role===0?[0xff1908,0xffa033,0xff510c,gold,0xff520d,white,0xffbc34]:
    [0xffd06b,0xff9125,0xff580a,0xff1202,0xffb900,white,gold]
  const bytes=atob(data)
  let i=0
  const read=()=>bytes.charCodeAt(i++)
  while(i<bytes.length){
    const y=read()+256*read(),x=read()+256*read(),count=read()
    for(let j=0;j<count;j++){
      const sample=read()
      if(!sample)continue
      const level=(sample&31)/31*(role===0&&sample<32?1.32:1)
      star(((x+j)*step-cx)*scale,(cy-y*step)*scale,role,palette[sample>>5],level,step*scale)
    }
  }
}

function pattern(){
  const random=randomSource(230623),targets=[],grains=[],colors=[]
  function star(x,y,role,tint,power=1,step=.42){
    const seed=random(),z=role<2?power*1.4-.00084*(x*x+y*y):1.8
    targets.push(x+(random()-.5)*step*.55,y+(random()-.5)*step*.55,z+random()*.61)
    const release=(role===0||role===3?2.91+.35*random():11.26+.66*random())+.002*y
    grains.push(seed,role,release,step)
    colors.push((tint>>16)*power/255,((tint>>8)&255)*power/255,(tint&255)*power/255)
  }
  poses.forEach((pose,i)=>portrait(pose,i,star))
  // A single set of stars follows the two different jersey angles.
  finaleLetters('23',26,22,-11,0,(x,y)=>star(x,y,2,white))
  finaleLetters('2022',40,11,-50,0,(x,y,v)=>star(x,y,3,v<.46?0xffc03c:0xff8c0a))
  finaleLetters('CUBAL',49,10,41,43,(x,y,v)=>star(x,y,4,v<.5?white:gold,1,.31))
  finaleLetters('2023',34,10.6,-49,0,(x,y)=>star(x-31,y,4,gold))
  wordInk({word:'全国总冠军',scale:.49},random,(x,y,ink)=>star(x+18,y-43.5,4,white,Math.sqrt(ink)*1.25,.36))
  const geometry=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(2,2)
  geometry.setIndex(quad.index)
  geometry.setAttribute('position',quad.attributes.position)
  for(const [name,data,size] of [['target',targets,3],['grain',grains,4],['tint',colors,3]]){
    geometry.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(data),size))
  }
  geometry.instanceCount=targets.length/3
  return geometry
}

function sparkMaterial(age,strength){
  const pose=({number:[x,y,angle,w,h]})=>new T.Vector4(x,y,angle,(w/26+h/22)*.5)
  return new T.ShaderMaterial({
    defines:{WIN_AT:winAt},
    uniforms:{age,strength,back:{value:pose(poses[0])},front:{value:pose(poses[1])}},
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      attribute vec3 target,tint;
      attribute vec4 grain;
      uniform float age,strength;
      uniform vec4 back,front;
      varying vec2 uvStar;
      varying vec3 rgb;
      void main(){
        float seed=grain.x,role=grain.y,phase=seed*239.;
        bool number=role==2.;
        float start=role==1.||role==4.?WIN_AT:0.;
        float t=age-start-.16*seed,fall=max(0.,age-grain.z);
        if(role==0.||role==3.)fall*=1.6;
        if(t<0.||fall>1.22){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec2 wind=vec2(cos(phase),sin(phase));
        vec3 goal=target,color=tint;
        float size=grain.w*1.94;
        if(number){
          float arrive=smoothstep(3.07,4.12,age);
          float gather=smoothstep(WIN_AT-.57,WIN_AT,age);
          float leave=smoothstep(WIN_AT,WIN_AT+.79,age);
          vec4 shirt=mix(back,vec4(0.,1.4,0.,1.19),arrive);
          shirt=mix(shirt,vec4(0.,-6.,0.,.08),gather);
          shirt=mix(shirt,front,leave);
          float c=cos(shirt.z),s=sin(shirt.z);
          goal.xy=shirt.xy+shirt.w*mat2(c,s,-s,c)*target.xy;
          color=mix(vec3(1.,.82,.34),vec3(1.,.60,.065),arrive);
          color+=vec3(0.,.23,.26)*smoothstep(-11.,11.,target.y)*arrive*(1.-leave);
          size*=shirt.w*(1.+.1*arrive*(1.-leave));
        }
        float slow=exp(-(3.62+1.5*seed)*t);
        vec3 origin=start>0.?vec3(0.,-6.,0.):vec3(0.);
        vec3 p=mix(goal,origin,slow);
        p.xy+=wind*(39.*t*slow+.068*sin(2.7*t+phase));
        p.xy+=vec2(3.+6.*wind.x,3.*wind.y)*fall;
        p.y-=(16.+11.*seed)*fall*fall;
        float pulse=.5+.5*sin(phase+(6.+seed*13.)*t);
        float flare=pow(pulse,9.)*smoothstep(.78,1.,seed);
        float wave=t-.43-.017*length(goal.xy);
        float glint=exp(-31.*wave*wave);
        if(number){
          float sweep=age-5.12-.029*target.x+.012*target.y;
          glint+=exp(-24.*sweep*sweep)+2.*exp(-28.*pow(abs(age-WIN_AT+.25),2.));
        }
        if(role==4.&&target.y< -36.){
          float sweep=age-10.26-.014*p.x;
          float shine=exp(-42.*sweep*sweep);
          color=mix(color,vec3(1.,.96,.64),.78*shine);
          size*=1.+.24*shine;
          glint+=1.42*shine;
        }
        float light=smoothstep(.12,.86,t)*(1.-smoothstep(.04,1.18,fall));
        vec3 ember=mix(vec3(1.,.09,.015),vec3(1.,.62,.065),seed);
        if(role==0.&&tint.g<.16*tint.r){
          // A few gold flecks travel across the folds of the red jersey.
          color+=vec3(1.,.52,.06)*(.75*flare+.14*glint);
        }
        color=mix(color,ember,smoothstep(.08,.88,fall));
        rgb=color*strength*light*(.77+.52*pulse+.87*flare+.64*glint);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        uvStar=position.xy;
        size*=1.+.32*flare;
        eye.xy+=position.xy*vec2(size,size+1.65*fall*fall)*length(modelViewMatrix[0].xyz);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 uvStar;
      varying vec3 rgb;
      void main(){
        float r=dot(uvStar,uvStar);
        gl_FragColor=vec4(rgb*(1.52*exp(-31.*r)+.14*exp(-5.*r)),1.);
      }`
  })
}

export function fireworkVictory(uniforms,at){
  const group=new T.Group(),age={value:0}
  group.name='广工男篮 · 从遗憾到荣耀'
  group.visible=false
  burstLayers(uniforms,age)(group,layers=>victorySprays(layers,randomSource(20230618)))
  const team=fireworkTeam(age,uniforms.strength)
  const sparks=new T.Mesh(pattern(),sparkMaterial(age,uniforms.strength))
  sparks.name='23号 · 星火'
  sparks.frustumCulled=false
  sparks.renderOrder=12
  group.add(sparks,team.mesh)
  function update(time){
    age.value=time-at
    group.visible=time>=at&&time<at+victoryLife
    team.mesh.visible=group.visible&&age.value>=3.12&&age.value<winAt+.24
  }
  return {group,update,fit:team.fit}
}
