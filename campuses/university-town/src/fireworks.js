import * as T from 'three'
import {mobile} from '../../../packages/travel/mobile.js'
import {randomSource} from './materials.js'
import {fireworkSound} from './fireworkSound.js'
import {fireworkLight} from './fireworkLight.js'
import {sanjakuSparks} from './fireworkPatterns.js'
import {fireworkFinale,phoenixDuration} from './fireworkFinale.js'
import {wordEnd,wordShells,wordSparks} from './fireworkWords.js'
import {fireworkMotto} from './fireworkMotto.js'
import {fireworkEmblem} from './fireworkEmblem.js'
import {chaseLife,chaseReports,fireworkChase} from './fireworkChase.js'
import {fireworkVictory,victoryLife,victoryReports} from './fireworkVictory.js'
import {lastCascadeBurst,fireworkCascade} from './fireworkCascade.js'

const gold=0xffb643,ivory=0xffedb0,rose=0xff3869,ice=0x51dfff,violet=0xaf77ff
const chaseAt=lastCascadeBurst+6.89
const firstPair=chaseAt+chaseLife+2.01
const verseOffset=firstPair+3.9
const reprise=verseOffset+wordEnd
const victoryAt=reprise+21.75
const emblemAt=victoryAt+victoryLife+2,emblemDuration=6
const finaleAt=emblemAt+emblemDuration
// Leave the phoenix time to fall before the first New Year rocket lifts off.
const newYearAt=finaleAt+7.6,newYearEnd=newYearAt+8
export const showDuration=newYearEnd+2
const distance=300

// Burst time, offset from the centre of the stage in metres, scale, colours.
// Pairs are set slightly apart in time so the answer travels across the sky.
function programme(){
  const cues=[]
  function shell(at,x,y,size,outer,inner,kind='peony',end){
    cues.push({at,x,y,size,outer,inner,kind,end})
  }
  function pair(at,x,y,size,outer,inner,kind){
    shell(at,-x,y,size,outer,inner,kind)
    shell(at+.16,x,y,size,outer,inner,kind)
  }
  function fan(at,color){
    for(let i=-2;i<=2;i++)shell(at+.15*Math.abs(i),i*36,-14+4*Math.abs(i),.65,color,ivory,'palm')
  }
  shell(3.4,0,0,1.85,gold,ivory,'sanjaku')
  shell(chaseAt,0,0,1.7,0x688aff,gold,'chase',chaseAt+chaseLife)
  // Each group has its own ascent, burst and fade before the next launch.
  pair(firstPair,49,-7,.78,rose,gold)
  shell(firstPair+4.3,0,7,1.05,ice,ivory,'ring')
  fan(firstPair+8.2,gold)
  pair(firstPair+12.5,61,0,.9,violet,ice)
  shell(firstPair+16.85,0,5,1.15,rose,ivory)

  // Keep each text burst and its fade on the same timeline.
  for(const cue of wordShells()){
    cues.push({...cue,at:verseOffset+cue.at,end:verseOffset+cue.end})
  }

  // Keep the ring chase continuous, then let each tableau fall away.
  for(let i=-2;i<=2;i++)shell(reprise+1.61+.34*(i+2),32*i,-5-i*i*3,.6,i%2?ice:gold,ivory,'ring')
  pair(reprise+7.05,39,3,1,gold,ivory,'willow')
  shell(reprise+7.37,0,-6,.8,rose,gold)
  pair(reprise+12.25,70,-6,.7,ice,ivory,'palm')
  shell(reprise+12.35,0,6,1.12,violet,rose,'ring')
  fan(reprise+16.25,rose)
  pair(reprise+16.37,62,-6,.88,gold,ivory,'willow')
  shell(reprise+16.53,0,6,1.16,gold,ivory,'willow')
  shell(victoryAt,0,0,1.4,0xff3614,gold,'victory',victoryAt+victoryLife)
  shell(emblemAt,0,0,1.4,0xff4320,ivory,'emblem',emblemAt+emblemDuration)
  shell(finaleAt,0,0,1.55,0x22bba9,ivory,'phoenix',finaleAt+phoenixDuration)
  shell(newYearAt,0,0,1.85,ice,gold,'newYear',newYearEnd)
  return cues.sort((a,b)=>a.at-b.at)
}
const cues=programme()

// One instanced draw for all the trails. Each spark has a tapered ribbon
// sampled backwards along its trajectory and a separate soft luminous head.
function sparkGeometry(){
  const g=new T.InstancedBufferGeometry(),vertices=[],indices=[]
  const steps=10
  for(let i=0;i<=steps;i++){
    vertices.push(-1,i/steps,0,1,i/steps,0)
    const n=2*i
    if(i)indices.push(n-2,n-1,n,n,n-1,n+1)
  }
  // The first quad is the head. Four more emit flecks into its wake.
  for(let i=1;i<=5;i++){
    const n=vertices.length/3
    vertices.push(-1,-1,i,1,-1,i,-1,1,i,1,1,i)
    indices.push(n,n+1,n+2,n+2,n+1,n+3)
  }
  g.setIndex(indices)
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  const sources=[],paths=[],colors=[],params=[],profiles=[],random=randomSource(1204)
  const color=new T.Color()
  let profile
  function spark(x,y,z,dx,dy,dz,tint,at,life,width,trail){
    sources.push(x,y,z)
    paths.push(dx,dy,dz)
    color.setHex(tint).toArray(colors,colors.length)
    params.push(at,life,width,trail)
    profiles.push(profile)
  }
  const glitter=randomSource(2026)
  for(const cue of cues){
    const {at,x,y,size,outer,inner,kind}=cue
    if(kind==='word'){
      profile=cue.motto?6:4
      spark(x,y,0,0,0,0,outer,at-1.14,1.14,1.1,-.39)
      spark(x,y,0,0,0,0,outer,at,1.22,cue.motto?42:30,0)
      wordSparks(cue,glitter,(dx,dy,dz,width,tint)=>
        spark(x,y,0,dx,dy,dz,glitter()<.08?ivory:tint,at,cue.end-at-.32*glitter(),width,.25))
      continue
    }
    if(kind==='chase'){
      profile=7
      spark(x,y,0,0,0,0,gold,at-2.03,2.03,1.56,-.77)
      spark(x,y,0,0,0,0,outer,at,1.08,58,0)
      continue
    }
    const opener=kind==='sanjaku',finale=kind==='phoenix'||kind==='newYear'
    profile=opener?1:kind==='phoenix'?2:kind==='newYear'?5:kind==='victory'?8:0
    const z=profile||kind==='emblem'?0:(random()-.5)*13
    const climb=opener?at:finale?1.14:1+.55*size
    // Negative trail lengths denote rising comets. Zero is the burst glow.
    spark(x,y,z,0,0,0,opener?gold:ivory,at-climb,climb,opener?1.85:1.4,opener?-1.2:-.52)
    spark(x,y,z,0,0,0,outer,at,2.24,53*size,0)
    if(kind==='emblem'||kind==='victory'||finale)continue // The fine strokes use their own spark geometry.
    if(opener){
      sanjakuSparks(random,(dx,dy,dz,tint,life,width,trail)=>
        spark(x,y,z,dx,dy,dz,tint,at,life,width,trail))
      continue
    }
    const willow=kind==='willow',palm=kind==='palm'
    const count=Math.round((palm?44:willow?182:155)*size)
    for(let i=0;i<count;i++){
      const core=i%4===0,ring=kind==='ring'&&!core
      const angle=i*2.39996+random()*.12
      const depth=ring?.05*random():2*(i+random())/count-1
      const planar=Math.sqrt(1-depth*depth)
      const length=size*(core?10+random()*8:ring?32+random():24+random()*12)
      const dx=Math.cos(angle)*planar*length,dy=Math.sin(angle)*planar*length
      const life=(willow?2.55:core?1.05:1.48)+random()*.68
      const tint=core?inner:random()<.08?ivory:outer
      spark(x,y,z,dx,palm?Math.abs(dy):dy,depth*length,tint,at,life,
        (.64+random()*.78)*(palm?1.3:1),willow?1.02:ring?.16:.32+random()*.34)
    }
  }
  for(const [key,data,width] of [['source',sources,3],['path',paths,3],['tint',colors,3],['params',params,4],['profile',profiles,1]]){
    g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(data),width))
  }
  g.instanceCount=params.length/4
  return g
}

function fireworksMesh(noise){
  const material=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{clock:{value:0},gravity:{value:new T.Vector3()},strength:{value:1},mist:{value:noise},
      base:{value:new T.Vector3()},crown:{value:1},finaleScale:{value:1},mottoScale:{value:1},stroke:{value:1}},
    vertexShader:`
      attribute vec3 source,path,tint;
      attribute vec4 params;
      attribute float profile;
      uniform float clock,crown,finaleScale,mottoScale,stroke;
      uniform vec3 gravity,base;
      varying vec3 rgb,coord;
      varying float light,phase;
      void main(){
        float age=clock-params.x,life=params.y,width=params.z,trail=params.w;
        bool head=position.z>.5,ember=position.z>1.5,glow=trail==0.,rocket=trail<0.;
        if(age<0.||age>=life||(glow&&position.z!=1.)){
          gl_Position=vec4(2.,2.,2.,1.);
          return;
        }
        bool opener=profile==1.,motto=profile==6.,word=profile==4.||motto;
        float scale=motto?mottoScale:word?finaleScale:1.;
        vec3 origin=source*scale;
        float fade=age/life;
        float tail=head?0.:position.y;
        // Recycle each ember only after it has faded. Its emission time
        // stays fixed as the strand continues past it.
        float seed=fract(width*137.);
        if(ember)tail=fract(age/abs(trail)+seed+position.z*.618);
        // During the hold, let a few embers break away from each stroke.
        bool drift=word&&position.z==5.&&age>1.&&seed<.3;
        if(drift)tail=fract((age-1.)*.86+seed*17.);
        float t=max(0.,age-abs(trail)*tail);
        vec3 p,velocity;
        if(rocket){
          float left=1.-t/life;
          vec3 lift=origin-base-vec3(origin.x*.32,0.,0.);
          p=origin-lift*left*(.32+.68*left);
          velocity=lift*(.32+1.36*left);
          if(opener){
            p.x+=9.*sin(3.14159*left);
            velocity.x-=28.27*cos(3.14159*left);
          }
        }else if(word&&!glow){
          // Let the sparks coast in formation, then fall at slightly
          // different speeds so the strokes dissolve into individual embers.
          float fall=max(0.,t-(life-1.14));
          float drag=exp(-4.4*t);
          p=origin+path*scale*(1.-drag)+gravity*(.01*t*t+fall*fall*(.62+seed));
          velocity=4.4*path*scale*drag+gravity*(.02*t+2.*fall*(.62+seed));
        }else{
          // Quadratic fall and exponential drag turn expanding shells into
          // long downward arcs, including when viewed from below.
          float rate=opener?1.31:1.8;
          float drag=exp(-rate*t);
          vec3 travel=path*(opener?crown:1.);
          vec3 pull=gravity*(opener?.46:1.);
          p=origin+travel*(1.-drag)+pull*t*t;
          velocity=rate*travel*drag+2.*pull*t;
        }
        phase=width*199.+t*137.;
        if(ember)p+=tail*(vec3(sin(phase),cos(phase*2.),0.)*1.75+gravity*tail*.32);
        if(drift)p+=gravity*scale*tail*tail*4.;
        vec4 eye=modelViewMatrix*vec4(p,1.);
        width*=stroke*scale;
        if(opener)width*=clamp(crown,1.,1.4);
        if(head){
          eye.xy+=position.xy*width*(glow?.52+fade:ember?.76:rocket?2.4:1.55);
        }else{
          vec3 v=mat3(modelViewMatrix)*velocity;
          vec2 tangent=v.xy*eye.z-eye.xy*v.z;
          vec2 across=normalize(vec2(-tangent.y,tangent.x)+vec2(.00001));
          eye.xy+=across*position.x*width*mix(.55,.12,tail);
        }
        coord=vec3(position.xy,glow?2.:min(1.,position.z));
        rgb=ember?mix(tint,vec3(1.,.69,.26),.53):tint;
        float shimmer=.83+.17*sin(31.*t+width*211.);
        light=glow?exp(-3.*fade)*(1.-fade):rocket?1.:shimmer*(1.-smoothstep(opener?.53:.38,1.,fade));
        if(word&&!glow&&!rocket){
          light=shimmer*smoothstep(.06,.5,t)*(1.-smoothstep(life-1.15,life,t));
          light*=1.-.83*smoothstep(.25,.95,t);
        }
        if(opener&&!rocket&&!glow){
          rgb=mix(tint,vec3(1.,.33,.065),smoothstep(.4,1.,fade));
          light*=(head?.76:1.45)*mix(.32,1.,smoothstep(.05,1.35,age));
        }
        if(drift)light*=.8*smoothstep(1.,1.55,t);
        else if(word&&ember)light*=1.-smoothstep(.25,.95,t);
        if(ember)light*=smoothstep(0.,.08,t)*smoothstep(0.,.15,tail)*(1.-tail);
        if(!head)light*=pow(1.-tail,1.35)*(rocket?.95:.72);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float strength;
      uniform sampler2D mist;
      varying vec3 rgb,coord;
      varying float light,phase;
      void main(){
        float r=dot(coord.xy,coord.xy);
        float energy;
        if(coord.z>1.5){
          float haze=texture2D(mist,coord.xy*.58+phase*.0003).r;
          energy=exp(-4.*r)*(.25+.81*haze);
        }else if(coord.z>.5)energy=1.34*exp(-32.*r)+.31*exp(-4.*r);
        else energy=exp(-4.*coord.x*coord.x)*(.83+.47*sin(phase)*sin(phase*.65));
        gl_FragColor=vec4(rgb,1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb*=energy*light*strength;
      }`
  })
  const mesh=new T.Mesh(sparkGeometry(),material)
  mesh.name='夜空 · 烟花秀'
  mesh.renderOrder=10
  mesh.frustumCulled=false
  return mesh
}

export function fireworkShow(scene,noise,autoFit=mobile){
  const light=fireworkLight()
  const flashes=cues.concat(chaseReports(chaseAt),victoryReports(victoryAt))
  let mesh,emblem,victory,finale,cascade,chase,motto,reply,sound,reports,finished,tilt,instant,refit
  function start(camera,reduced,onEnd,follow=true){
    if(mesh?.visible)return
    if(!mesh){
      mesh=fireworksMesh(noise)
      emblem=fireworkEmblem(mesh.material.uniforms)
      cascade=fireworkCascade(mesh.material.uniforms)
      chase=fireworkChase(mesh.material.uniforms,chaseAt)
      motto=fireworkMotto(mesh.material.uniforms,cues.filter(cue=>cue.motto))
      reply=fireworkMotto(mesh.material.uniforms,cues.filter(cue=>cue.lines))
      victory=fireworkVictory(mesh.material.uniforms,victoryAt)
      finale=fireworkFinale(mesh.material.uniforms,finaleAt,newYearAt,newYearEnd)
      reports=flashes.concat(cascade.reports)
      mesh.add(emblem,cascade.group,chase.group,motto.group,reply.group,victory.group,finale.group)
      scene.add(mesh)
    }
    // Fix the stage in world space once. Looking around during a show
    // leaves the launches behind the same buildings.
    const half=T.MathUtils.degToRad(camera.fov/2)
    const pitch=camera.rotation.x
    // Keep the elevation independent of a walking player's low eye line.
    // A scripted flyover owns the lens, so fit its current shot instead.
    const elevation=follow?Math.max(.8,pitch):T.MathUtils.clamp(.8,pitch,pitch+.38*half)
    instant=reduced
    mesh.rotation.set(elevation,camera.rotation.y,0,'YXZ')
    mesh.position.set(0,0,-distance).applyQuaternion(mesh.quaternion).add(camera.position)
    fit(camera,pitch,elevation,follow)
    if(autoFit){
      // A phone can rotate mid-show. Keep the original aim, even when the
      // camera is already tilted up or the player has turned to look away.
      let {aspect,fov}=camera
      refit=()=>{
        if(aspect===camera.aspect&&(!follow||fov===camera.fov))return
        aspect=camera.aspect
        fov=camera.fov
        fit(camera,pitch,elevation,follow)
      }
    }
    const u=mesh.material.uniforms
    u.clock.value=0
    u.strength.value=reduced?.7:1
    emblem.visible=false
    mesh.visible=true
    finished=onEnd
    sound=fireworkSound()
  }
  function fit(camera,pitch,elevation,follow){
    const half=T.MathUtils.degToRad(camera.fov/2)
    tilt=follow?Math.max(0,elevation-pitch-.12*half):0
    const headroom=half-(elevation-pitch-tilt)
    const horizontal=Math.atan(Math.tan(half)*camera.aspect)
    const scale=distance*Math.min(1.32/150,headroom/60,Math.tan(horizontal)/118)
    mesh.scale.setScalar(scale)
    const span=distance*Math.min(Math.tan(horizontal)/153,Math.tan(headroom)/70)/scale
    cascade.curtain.scale.set(span,span*Math.min(1.4,Math.max(1,1/camera.aspect)),span)
    // The tree rises from one point and needs room for its whole crown.
    const treeScale=distance*Math.min(Math.tan(horizontal)/65,Math.tan(headroom)/60)/scale
    cascade.tree.scale.set(treeScale,treeScale*T.MathUtils.clamp(1/camera.aspect,1,1.26),treeScale)
    const u=mesh.material.uniforms
    // Fit circular shells separately from the long lines of Chinese text.
    u.crown.value=distance*Math.sin(.91*Math.min(horizontal,headroom))/(scale*56)
    chase.group.scale.setScalar(u.crown.value)
    cascade.shells.scale.setScalar(u.crown.value*.93)
    emblem.scale.setScalar(distance*Math.min(.425,.82*Math.tan(Math.min(horizontal,headroom)))/scale)
    // Allow for the gate roof below the lettering and the trees either
    // side of the orbit, even if the camera has a tall field of view.
    const limit=camera.aspect>=1.35?.0093:camera.aspect>.68?.0108:.01
    const unit=Math.min(limit,Math.tan(headroom)/61,Math.tan(horizontal)/62)
    victory.group.scale.setScalar(distance*unit/scale)
    victory.group.position.y=distance*Math.max(0,unit*51-.44)/scale
    victory.fit(camera.aspect)
    finale.group.scale.setScalar(emblem.scale.x/53)
    // Fold the wider wingspan inside the horizontal field on phones.
    finale.phoenix.scale.setScalar(Math.min(1,distance*Math.tan(horizontal)*.89/(scale*finale.group.scale.x*82)))
    // Stay in the gap between the South Gate trees, even on wide displays.
    u.finaleScale.value=Math.min(1,distance*.49/(scale*102))
    // Make room for the denser strokes of the opening couplet.
    u.mottoScale.value=Math.min(1,distance*.57/(scale*100))
    reply.group.scale.setScalar(u.finaleScale.value)
    motto.group.scale.setScalar(u.mottoScale.value)
    // Cap the glow at the character scale on narrow screens.
    u.stroke.value=Math.min(distance/150*Math.tan(half)/Math.tan(.55),scale*1.13)
    const launchDistance=distance*Math.max(.68,Math.cos(elevation))
    u.base.value.set(0,-launchDistance*Math.sin(elevation),distance-launchDistance*Math.cos(elevation)).divideScalar(scale)
    u.gravity.value.set(0,-4.2,0).applyQuaternion(mesh.quaternion.clone().invert())
    // Light sources are cached in world coordinates, including the curtain.
    light.start(mesh,cascade,flashes,instant)
  }
  function pitch(angle){
    if(!mesh?.visible||!tilt)return angle
    const t=mesh.material.uniforms.clock.value
    const amount=instant?1:T.MathUtils.smoothstep(t,.25,3.2)*(1-T.MathUtils.smoothstep(t,showDuration-1.9,showDuration))
    return Math.min(1.54,angle+tilt*amount)
  }
  function stop(){
    if(!mesh?.visible)return
    refit=null
    mesh.visible=false
    light.clear()
    emblem.visible=false
    cascade.group.visible=false
    chase.group.visible=false
    motto.group.visible=false
    reply.group.visible=false
    victory.update(0)
    finale.update(0)
    sound.close()
    sound=null
    finished?.()
    finished=null
  }
  function update(dt){
    if(!mesh?.visible)return false
    refit?.()
    const clock=mesh.material.uniforms.clock
    const before=clock.value
    clock.value+=dt
    light.update(clock.value)
    cascade.update(clock.value)
    chase.update(clock.value)
    motto.update(clock.value)
    reply.update(clock.value)
    victory.update(clock.value)
    finale.update(clock.value)
    const age=clock.value-emblemAt
    emblem.visible=age>=0&&age<emblemDuration
    if(emblem.visible)emblem.material.uniforms.age.value=age
    for(const {at,size} of reports)if(before<at&&clock.value>=at)sound.burst(size)
    if(clock.value>=showDuration)stop()
    return true
  }
  return {start,stop,update,pitch,light,get playing(){return !!mesh?.visible}}
}
