import * as T from 'three'
import {randomSource} from './materials.js'
import {burstLayers} from './fireworkCascade.js'

const gold=0xff9421,blue=0x4267ff,white=0xffedcf
export const chaseLife=5.39
// Carrier displacement, depth, delay and direction of the gold fan.
// The last two carriers ride the lower willow, the others ride the dome.
const carriers=[
  [-41,33,-6,3.1,2.56],[22,39,9,3.17,.48],[27,35,8,3.28,-.35],
  [-12,19,14,3.36,.2],[48,3,-3,3.42,-.72],
  [-34,-23,2,3.16,-1.2],[27,-27,-5,3.31,-.95]
]
const drag=1.45,drop=1.18
function breakPoint([x,y,z,t]){
  const reach=1-Math.exp(-drag*t)
  return [x*reach,y*reach-drop*t*t,z*reach]
}

// Group nearby cracks into three reports. Each also lights its own patch of sky.
export function chaseReports(at){
  return [0,2,4].map(i=>{
    const [x,y]=breakPoint(carriers[i])
    const time=at+carriers[i][3]
    return {at:time,x,y,outer:i===2?gold:blue,size:i===0?.83:.58,end:time+1.28}
  })
}

function chaseGeometry(){
  // One tapered ribbon and one luminous head per star.
  const points=[],indices=[],steps=24
  for(let i=0;i<=steps;i++){
    points.push(-1,i/steps,0,1,i/steps,0)
    const n=i*2
    if(i)indices.push(n-2,n-1,n,n,n-1,n+1)
  }
  const n=points.length/3
  points.push(-1,-1,1,1,-1,1,-1,1,1,1,1,1)
  indices.push(n,n+1,n+2,n+2,n+1,n+3)
  const target=[],style=[],random=randomSource(7319)
  function star(x,y,z,life,willow=false){
    target.push(x,y,z)
    style.push(Math.atan2(y,x),random(),life,willow?1:0)
  }
  // Space stars over a sphere, leaving an opening for the golden fan.
  for(let i=0;i<442;i++){
    const a=i*2.39996+.08*random(),z=2*(i+.5)/442-1
    const r=(49+3*random())*Math.sqrt(1-z*z)
    const x=r*Math.cos(a),y=r*Math.sin(a)
    if(y<-.83*Math.abs(x-.26*y)+random()*8-4||r<6)continue
    star(x,y+3,34*z,2.85+.68*random())
  }
  // Long comets leave in small bunches, with a slight lean into the wind.
  for(let i=0;i<14;i++){
    const direction=-1.24+1.93*(i+random())/14
    for(let j=0;j<2+i%2;j++){
      const a=direction+.09*(random()-.5),r=36+18*random()
      star(r*Math.sin(a),-r*Math.cos(a)*.89,random()*22-11,3.45+random()*.81,true)
    }
  }
  for(const [x,y,z,t] of carriers)star(x,y,z,t,y<0)
  const g=new T.InstancedBufferGeometry()
  g.setIndex(indices)
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('target',new T.InstancedBufferAttribute(new Float32Array(target),3))
  g.setAttribute('style',new T.InstancedBufferAttribute(new Float32Array(style),4))
  g.instanceCount=target.length/3
  return g
}

function chaseMaterial(age,strength){
  return new T.ShaderMaterial({
    uniforms:{age,strength,drag:{value:drag},drop:{value:drop}},
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      attribute vec3 target;
      attribute vec4 style;
      uniform float age,strength,drag,drop;
      varying vec3 rgb,coord;
      varying float grain;
      void main(){
        float seed=style.y,life=style.z;
        bool willow=style.w>.5,head=position.z>.5;
        if(age>=life){gl_Position=vec4(2.,2.,2.,1.);return;}
        float tail=head?0.:position.y;
        float t=age-tail*min(age,willow?2.31:.91);
        float slow=exp(-drag*t);
        vec3 p=target*(1.-slow);
        p.y-=drop*t*t;
        vec3 velocity=target*drag*slow;
        velocity.y-=2.*drop*t;
        float unit=length(modelViewMatrix[0].xyz);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        // Sweep the colour around the sphere, with a slight spiral from
        // the inner stars to the rim. White tips trail the red leading edge.
        float phase=style.x-4.9*(t-.55)+.018*(length(target.xy)-40.)+.16*(seed-.5);
        float red=smoothstep(.71,.98,cos(phase));
        float amber=smoothstep(.82,1.,cos(phase+1.48));
        float green=smoothstep(.83,1.,cos(phase+3.1));
        vec3 tint=mix(vec3(.22,.34,1.),vec3(.09,1.,.66),green);
        tint=mix(tint,vec3(1.,.52,.045),amber);
        tint=mix(tint,vec3(1.,.012,.003),red);
        float bright=.80+.24*seed+.15*sin(seed*175.+age*15.)+1.25*red+.45*amber;
        float fade=smoothstep(0.,.1,age)*(1.-smoothstep(life-(willow?.72:.5),life,age));
        if(willow){
          tint=vec3(1.,.34,.024);
          bright=1.45+.65*seed;
        }
        coord=position;
        grain=seed*410.+t*87.;
        if(head){
          float size=willow?.89:1.58+1.12*red+.32*amber;
          eye.xy+=position.xy*unit*size;
          rgb=tint*bright*fade;
        }else{
          vec3 v=mat3(modelViewMatrix)*velocity;
          vec2 tangent=v.xy*eye.z-eye.xy*v.z;
          vec2 across=normalize(vec2(-tangent.y,tangent.x)+vec2(.00001));
          eye.xy+=position.x*across*unit*(willow?.39:.28);
          float weight=willow?(1.-smoothstep(.45,1.,tail)):(.11+1.16*exp(-8.*tail))*(1.-tail);
          rgb=tint*bright*weight*fade;
        }
        rgb*=strength;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec3 rgb,coord;
      varying float grain;
      void main(){
        float r=dot(coord.xy,coord.xy);
        if(coord.z>.5){
          vec3 core=mix(rgb,vec3(max(rgb.r,max(rgb.g,rgb.b))),.49);
          gl_FragColor=vec4(core*1.64*exp(-68.*r)+rgb*(.95*exp(-22.*r)+.2*exp(-4.*r)),1.);
        }else{
          float flicker=.87+.23*sin(grain)+.18*sin(grain*2.36);
          gl_FragColor=vec4(rgb*flicker*exp(-5.*coord.x*coord.x),1.);
        }
      }`
  })
}

// At the moving carrier's last position, throw a blue ball of sparks
// and a narrower, longer-lived spray of gold in a different direction.
function afterbursts({threads,lights,smoke}){
  const random=randomSource(1538)
  for(const carrier of carriers){
    const [x,y,z]=breakPoint(carrier),[,,,at,direction]=carrier
    lights.add(at,x,y,z,0,0,0,0,.29,7,0,white,1.58)
    lights.add(at,x,y,z,0,0,0,0,1,16,-1,blue,.32)
    smoke.add(at,x,y,z,-2,2,0,0,1.6,8,0,blue,.28)
    for(let i=0;i<82;i++){
      const a=i*2.39996,h=2*(i+.5)/82-1,r=5+3*random(),d=r*Math.sqrt(1-h*h)
      const vx=d*Math.cos(a),vy=d*Math.sin(a),vz=r*h
      const life=.6+.47*random(),color=i%6?blue:0x99aeff
      threads.add(at,x,y,z,vx,vy,vz,1.7,life,.24,.19,color,1.16)
      lights.add(at,x,y,z,vx,vy,vz,1.7,life,1.19,2,color,2.34)
    }
    for(let i=0;i<13;i++){
      const a=direction+.88*(random()-.5),d=8+7*random()
      const vx=d*Math.cos(a),vy=d*Math.sin(a),vz=4*random()-2
      const life=1.44+.53*random()
      threads.add(at,x,y,z,vx,vy,vz,2.23,life,.39,1.15,gold,1.8)
      lights.add(at,x,y,z,vx,vy,vz,2.23,life,1.28,2,white,1.35)
    }
  }
}

export function fireworkChase(uniforms,at){
  const age={value:0},group=new T.Group()
  group.name='跑马灯 · 流光花球'
  group.visible=false
  const stars=new T.Mesh(chaseGeometry(),chaseMaterial(age,uniforms.strength))
  stars.name='追光星群'
  stars.frustumCulled=false
  stars.renderOrder=11
  group.add(stars)
  burstLayers(uniforms,age)(group,afterbursts)
  function update(time){
    age.value=time-at
    group.visible=age.value>=0&&age.value<chaseLife
    if(!group.visible)return
    for(const child of group.children){
      if(child===stars)continue
      const {start,end}=child.userData
      child.visible=age.value>=start&&age.value<end
    }
  }
  return {group,update}
}
