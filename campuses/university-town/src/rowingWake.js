import * as T from 'three'
import {randomSource} from './materials.js'

// A single ring buffer holds the two bow waves, churn behind the stern,
// blade swirls and airborne droplets. Leave samples in world space so a
// turn bends the trail instead of rotating the whole wake with the boat.
const bow=0,stern=1,eddy=2,drop=3
const capacity=384,spacing=.20

export function buildRowingWake(scene,night={value:0},water=.09){
  const clock={value:0},rnd=randomSource(281)
  const g=new T.InstancedBufferGeometry()
  const origin=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4)
  const motion=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4)
  g.setAttribute('origin',origin.setUsage(T.DynamicDrawUsage))
  g.setAttribute('motion',motion.setUsage(T.DynamicDrawUsage))
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
  g.setIndex([0,1,2,0,2,3])
  const material=new T.ShaderMaterial({
    uniforms:{clock,night},transparent:true,depthWrite:false,
    vertexShader:`
      uniform float clock;
      attribute vec4 origin,motion;
      varying vec2 q;
      varying float age,gain,kind,seed;
      void main(){
        float t=clock-origin.z;
        age=t/origin.w;
        if(age>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
        q=position.xy;
        kind=motion.w;
        gain=motion.z;
        seed=origin.z*14.1;
        vec2 axis=motion.xy;
        vec2 p=origin.xy;
        if(kind==3.){
          // A small camera-facing bead, with a ballistic return to the lake.
          p+=axis*t;
          vec4 eye=modelViewMatrix*vec4(p.x,4.905*t*(origin.w-t),p.y,1.);
          eye.xy+=q*(.008+.024*gain);
          gl_Position=projectionMatrix*eye;
        }else{
          if(kind==0.){
            p+=axis*(.83*t-.069*t*t);
            p+=axis*q.x*(.19+.17*t)+vec2(axis.y,-axis.x)*q.y*(.35+.11*t);
          }else if(kind==1.){
            p+=vec2(q.x,-q.y)*(.24+.28*t)+axis*.13*t;
          }else{
            p+=vec2(q.x,-q.y)*(.19+.84*t)+axis*.06*t;
          }
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,0.,p.y,1.);
        }
      }`,
    fragmentShader:`
      uniform float night;
      varying vec2 q;
      varying float age,gain,kind,seed;
      void main(){
        float r=length(q);
        if(r>=1.)discard;
        float fade=(1.-smoothstep(.05,1.,age))*gain;
        float grain=sin(15.*q.x+8.*q.y+seed+age*9.)*sin(24.*q.y-14.*q.x+age*7.);
        float opacity;
        if(kind==0.){
          float x=q.x+.09*grain+.13*sin(seed+q.y*3.+age*6.);
          float crest=exp(-32.*x*x)+.35*exp(-60.*(x+.58)*(x+.58));
          opacity=crest*(.29+.15*grain)*(1.-smoothstep(.2,1.,r));
        }else if(kind==1.){
          opacity=(.125+.11*grain)*(1.-r*r);
        }else if(kind==2.){
          float x=r-.78-.04*grain;
          float ring=exp(-164.*x*x)+.47*exp(-160.*(x+.29)*(x+.29));
          opacity=(.54+.23*grain)*ring+.48*(1.-r)*(1.-age);
        }else{
          opacity=1.-smoothstep(.28,1.,r);
        }
        vec3 color=mix(vec3(.84,.97,.94),vec3(.17,.32,.43),night);
        gl_FragColor=vec4(color,fade*opacity);
        #include <colorspace_fragment>
      }`
  })
  const group=new T.Group(),mesh=new T.Mesh(g,material)
  group.name='湖上划船 · 船迹与桨花'
  group.userData.isPlayerVehicle=group.userData.skipFlightCollision=true
  group.position.y=water+.009
  mesh.frustumCulled=false
  group.add(mesh)
  scene.add(group)

  const last=new T.Vector3(),tip=new T.Vector3(),impact=new T.Vector3()
  const blades=[new T.Vector3(),new T.Vector3()]
  const rippleAt=[0,0]
  let next,until,remaining,started
  function reset(){
    group.visible=started=false
    next=until=clock.value=g.instanceCount=rippleAt[0]=rippleAt[1]=0
    remaining=spacing
  }
  reset()
  function emit(x,z,dx,dz,gain,kind,life){
    origin.setXYZW(next,x,z,clock.value,life)
    motion.setXYZW(next,dx,dz,gain,kind)
    next=(next+1)%capacity
    if(g.instanceCount<capacity)g.instanceCount++
    until=Math.max(until,clock.value+life)
  }
  function splash(p,power){
    for(let j=0;j<12;j++){
      const a=rnd()*2*Math.PI,r=.24+rnd()*.89
      emit(p.x,p.z,Math.cos(a)*r,Math.sin(a)*r,(.49+.5*rnd())*power,drop,.12+.29*rnd())
    }
  }
  function update(dt,root,tips,velocity,power){
    root.updateWorldMatrix(true,false)
    const m=root.matrixWorld.elements,x=m[12],z=m[14]
    const distance=Math.hypot(x-last.x,z-last.z)
    if(started&&distance>2)reset()
    const before=next
    clock.value+=dt
    if(started&&Math.abs(velocity)>.08){
      const sign=Math.sign(velocity),gain=Math.min(1,Math.abs(velocity)/2.6)
      // Sample by travelled distance, independent of the display refresh rate.
      for(;remaining<=distance;remaining+=spacing){
        const t=remaining/distance,u=last.x+(x-last.x)*t,v=last.z+(z-last.z)*t
        for(let side=-1;side<=1;side+=2){
          emit(u+.52*side*m[0]-sign*.98*m[8],v+.52*side*m[2]-sign*.98*m[10],
            side*m[0]-.32*sign*m[8],side*m[2]-.32*sign*m[10],gain*(.67+.33*rnd()),bow,2.7)
        }
        emit(u+sign*1.54*m[8],v+sign*1.54*m[10],rnd()-.5,rnd()-.5,gain,stern,1.9)
      }
      remaining-=distance
    }
    for(let i=0;i<2;i++){
      const prev=blades[i]
      tip.copy(tips[i]).applyMatrix4(root.matrixWorld)
      if(started&&power>.05){
        const crossing=(tip.y<water)!==(prev.y<water)
        if(crossing||tip.y<water&&clock.value>=rippleAt[i]){
          impact.copy(prev).lerp(tip,crossing?(water-prev.y)/(tip.y-prev.y):1)
          if(crossing)splash(impact,power)
          emit(impact.x,impact.z,m[0],m[2],power*(crossing?.98:.46),eddy,crossing?1.45:.81)
          rippleAt[i]=clock.value+.16
        }
      }
      prev.copy(tip)
    }
    last.set(x,water,z)
    started=true
    if(next!==before)origin.needsUpdate=motion.needsUpdate=true
    group.visible=clock.value<until
    return group.visible
  }
  return {reset,update}
}
