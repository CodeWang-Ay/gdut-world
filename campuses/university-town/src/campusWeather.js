import * as T from 'three'
import {randomSource} from './materials.js'
import {weatherSurfaces} from './weatherSurfaces.js'
import {snowMap,snowUV} from './snowMap.js'
import {fireworkShow} from './fireworks.js'

export function precipitation(scene,sky,snowAtlas={value:null}){
  const random=randomSource(57333),count=climates.heavySnow.flakes
  const seeds=Float32Array.from({length:count*4},random)
  const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2))
  g.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4))
  // Keep size and flutter independent of position in the wrapping volume.
  g.setAttribute('flake',new T.InstancedBufferAttribute(Float32Array.from({length:count*3},random),3))
  g.instanceCount=count
  const {time,cover,night}=sky.material.uniforms
  const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{time,cover,night,snowAtlas,span:{value:1},highView:{value:0}},
    vertexShader:`
      attribute vec4 seed;
      attribute vec3 flake;
      uniform float time,cover,span,highView;
      uniform sampler2D snowAtlas;
      ${snowUV}
      varying float opacity,softness;
      varying vec2 xy;
      void main(){
        bool snow=cover>1.5;
        float speed=snow?.58+.84*seed.w:16.*(.79+.44*seed.w);
        vec3 velocity=vec3(snow?.46:.134,-1.,.066);
        vec3 offset=seed.xyz*38.+time*speed*velocity;
        float phase=flake.z*76.91+time*(.67+flake.y*1.82);
        if(snow){
          // A shared gust carries the sheet of snow, while flakes flutter
          // and tumble independently. Do not move the volume with the lens.
          offset.xz+=vec2(1.12*sin(time*.53),.61*sin(time*.73+.9));
          offset.xz+=(.105+.23*flake.x)*vec2(sin(phase),.79*cos(phase*1.29));
          offset.y+=.087*cos(phase*.87);
        }
        // Wrap the precipitation volume around the observer without tying
        // the individual particles to the camera or the direction of travel.
        vec3 forward=-vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z);
        vec3 middle=forward*12.;
        vec3 q=mod(offset-cameraPosition/span-middle+19.,38.)-19.;
        vec3 eye=mat3(viewMatrix)*(q+middle);
        float d=-eye.z;
        float fade=1.-smoothstep(15.,19.,max(max(abs(q.x),abs(q.y)),abs(q.z)));
        opacity=fade*smoothstep(1.7,4.,d)*(.62+.38*seed.y);
        float lens=max(1.,projectionMatrix[1][1]);
        float unit=max(.001,d/lens);
        vec3 flow=mat3(viewMatrix)*velocity;
        vec2 along=normalize(flow.xy*d+eye.xy*flow.z+vec2(.00001));
        vec2 across=vec2(along.y,-along.x);
        vec2 extent=vec2(clamp(.015,.0012*unit,.0024*unit),min(.14+.205*seed.w,.028*unit));
        softness=0.;
        if(snow){
          vec3 world=cameraPosition+(q+middle)*span;
          float roof=${snowAtlas.useTerrain===false?'-1000.':'texture2D(snowAtlas,snowUV(world)).r*127.5'};
          float size=flake.x*flake.x;
          float flutter=cos(phase*1.72);
          float radius=clamp(.012+.047*size,(.0018+.0013*size)*unit,.011*unit);
          extent=radius*vec2(.8+.23*flutter,1.14+.19*flake.y);
          softness=1.-smoothstep(1.6,6.,d);
          opacity=fade*smoothstep(.54,2.1,d)*smoothstep(roof-.06,roof+.32,world.y)
            *(.56+.44*flake.y)*(.76+.24*abs(flutter))*(1.-.56*softness);
          float angle=phase+.8*flutter;
          across=vec2(cos(angle),sin(angle));
          along=vec2(-across.y,across.x);
        }
        xy=position.xy;
        eye.xy+=across*extent.x*xy.x+along*extent.y*xy.y;
        opacity*=mix(1.,.78,highView);
        gl_Position=projectionMatrix*vec4(eye*span,1.);
      }`,
    fragmentShader:`
      varying float opacity,softness;
      varying vec2 xy;
      uniform float cover,night;
      void main(){
        float a;
        vec3 color;
        if(cover>1.5){
          float r=min(length(xy),.21+length(xy-vec2(.23,-.19)));
          a=1.-smoothstep(.32-.31*softness,1.,r);
          color=mix(vec3(.97,.99,1.),vec3(.74,.85,1.),night);
        }else{
          a=.43*(1.-smoothstep(.06,1.,abs(xy.x)))*(1.-smoothstep(.32,1.,abs(xy.y)));
          color=mix(vec3(.74,.878,1.),vec3(.53,.714,.933),night);
        }
        gl_FragColor=vec4(color,a*opacity);
        #include <colorspace_fragment>
      }`
  })
  const spray=new T.Mesh(g,m)
  spray.name='雨雪'
  spray.visible=false
  spray.frustumCulled=false
  spray.renderOrder=13
  scene.add(spray)
  return spray
}

export const climates={
  clear:{cover:0,fog:'#d7e8f4',shade:'#e2f2ff',sand:'#ddc8b7',beam:'#fff1d6',ambient:2.02,sun:1.93,mist:1},
  sunset:{cover:0,fog:'#f6ad91',shade:'#e4d9ff',sand:'#e5a07d',beam:'#ffac63',ambient:1.55,sun:2.64,mist:1.12},
  rain:{cover:1,flakes:5400,fog:'#a0b3c4',shade:'#c2d5e8',sand:'#adbac9',beam:'#dae5ee',ambient:2.29,sun:.55,mist:1.67},
  snow:{cover:2,flakes:6800,depth:.45,fog:'#dce8f3',shade:'#e6f4ff',sand:'#cddcef',beam:'#edf5ff',ambient:2.42,sun:.93,mist:1.55},
  heavySnow:{cover:3,flakes:22500,depth:1,fog:'#c9d7e4',shade:'#d8e5f3',sand:'#e2ecf7',beam:'#f3f7ff',ambient:2.3,sun:.46,mist:2.85}
}
export function buildWeather(scene,sky,noise,beam){
  const hemi=scene.children.find(o=>o.isHemisphereLight)
  const sun=scene.children.find(o=>o.isDirectionalLight)
  const u=sky.material.uniforms
  const snowAtlas={value:null},campusSnow={value:0}
  const surfaces=weatherSurfaces(scene,sky,noise,{snowAtlas,campusSnow},beam)
  const particles=precipitation(scene,sky,snowAtlas)
  const fireworks=fireworkShow(scene,noise)
  const {light}=fireworks
  u.burstColors.value=light.bands.map(b=>b.color)
  u.burstCenters.value=light.bands.map(b=>b.position)
  // Keep the light count stable across flashes to avoid recompiling every
  // lit material on the first break. The existing sun still owns shadows.
  const flash=new T.PointLight(0,0,680)
  flash.name='烟花 · 校园照明'
  scene.add(flash)
  const skyBase=new T.Color(),groundBase=new T.Color(),horizonBase=new T.Color(),bounce=new T.Color()
  const courtLights=scene.getObjectByName('棕榈天井 · 夜间照明')
  const landmarkGroups=['行政楼 · 临湖门厅夜灯','行政楼 · 车道夜灯','西区饭堂 · 夜灯',
    '文化活动中心 · 门厅夜灯','文化活动中心 · 广场夜灯','广工天桥 · 桥面与桥下夜灯',
    '教三 · 庭院夜灯','创谷棕榈园 · 庭院夜灯','工大创谷 · 题名石夜灯','创谷 · 草坪夜灯','创谷 · 自习夜灯','教一教二 · 自习夜灯']
    .map(name=>scene.getObjectByName(name)).filter(Boolean)
  const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  const skyFps=12
  let active,night,skyInView=true,followShow=true,inside=false,preset
  function illuminate(force=false){
    const color=u.fireworkColor.value
    const lit=night&&!inside&&(light.color.r>0||light.color.g>0||light.color.b>0)
    if(!lit&&!flash.intensity&&!force)return
    if(lit)color.copy(light.color)
    else color.set(0)
    u.fireworkPosition.value.copy(light.position)
    flash.position.copy(light.position)
    flash.color.copy(color)
    flash.intensity=lit?280000:0
    // Diffuse skylight reaches walls facing away from the shell. Always
    // start from the preset so back-to-back breaks never accumulate.
    hemi.color.copy(skyBase).add(bounce.copy(color).multiplyScalar(2.32))
    hemi.groundColor.copy(groundBase).add(bounce.copy(color).multiplyScalar(.58))
    u.horizon.value.copy(horizonBase).add(bounce.copy(color).multiplyScalar(.082))
    scene.background.copy(u.horizon.value)
    scene.fog.color.copy(u.horizon.value)
    surfaces(preset,night,bounce.copy(color).multiplyScalar(.33))
  }
  function set(mode='clear',afterDark=false){
    const previous=active
    preset=mode
    active=Object.hasOwn(climates,mode)?climates[mode]:climates.clear
    particles.geometry.instanceCount=active.flakes??0
    if(active.depth)snowAtlas.value??=snowMap(scene)
    // Give each preset a visible base coat on arrival, then let snow
    // settle. Switching the time of day must not restart the buildup.
    if(active!==previous)campusSnow.value=active.depth?active.depth*.73:0
    night=!!afterDark
    if(!night)fireworks.stop()
    for(const lights of landmarkGroups)lights.visible=night
    u.night.value=night?1:0
    const sunset=active===climates.sunset
    u.sunset.value=sunset?1:0
    u.cover.value=active.cover
    const nightFog=sunset?'#684e72':['#253959','#263850','#394f70','#506580'][active.cover]
    horizonBase.set(night?nightFog:active.fog)
    skyBase.set(night?(sunset?'#c9c6ff':'#afccf8'):active.shade)
    groundBase.set(night?'#9da9cc':active.sand)
    sun.color.set(night?'#afc8ff':active.beam)
    sun.intensity=night?.237:active.sun
    sky.visible=true
    illuminate(true)
  }
  function canFollowShow(view){
    return !view.flight&&!view.skydive&&(!view.aerial||!!view.freeFlight)&&!view.showcase
  }
  function prepare(view,camera,indoors=false){
    if(courtLights)courtLights.visible=night&&Math.hypot(view.x-1295,view.z-1060)<125
    const air=!!view.aerial,sheltered=!air&&indoors
    if(inside!==sheltered){
      inside=sheltered
      illuminate()
    }
    followShow=canFollowShow(view)
    skyInView=!inside&&(view.pitch??0)>-T.MathUtils.degToRad(camera.fov/2)
    // Keep the far side of campus in view as the last shot pulls back.
    const flightDensity=.00076/(1+Math.max(0,view.y-140)*(view.model?.009:.004))
    const density=view.flight||view.skydive?flightDensity:air?(view.culture?.00104:view.local?.00076:.000047):night?.0071:.0041
    scene.fog.density=density*(inside?1:air?1+(active.mist-1)*.68:active.mist)
    hemi.intensity=night?(inside?1.56:.65):active.ambient
    particles.visible=!!active.cover&&!inside
    if(particles.visible){
      const u=particles.material.uniforms
      u.span.value=air?Math.max(camera.near/2,Math.abs(camera.position.y)*.008,2.6):1
      u.highView.value=air?1:0
    }
  }
  function updateSky(dt){
    if(!active.cover&&reducedMotion?.matches)return false
    const previous=u.time.value
    u.time.value+=dt
    if(active.depth)campusSnow.value=Math.min(active.depth,campusSnow.value+dt*active.depth*.006)
    if(active.cover)return particles.visible
    // Clouds and stars share the real-time clock, even during flight capture.
    // Limit extra draws at rest to views where the sky can be seen.
    return skyInView&&Math.floor(previous*skyFps)!==Math.floor(u.time.value*skyFps)
  }
  function toggleFireworks(camera,onEnd,riding=false){
    if(!night)return
    if(fireworks.playing){
      fireworks.stop()
      illuminate()
      return
    }
    if(!skyInView||camera.rotation.x+T.MathUtils.degToRad(camera.fov/2)<(riding&&followShow?0:.33))
      return '请到室外，抬头看向夜空再放烟花'
    fireworks.start(camera,reducedMotion?.matches,onEnd,followShow)
  }
  function fireworkPitch(angle,view){
    return (view?canFollowShow(view):followShow)?fireworks.pitch(angle):angle
  }
  function update(dt){
    const skyMoving=updateSky(dt)
    const showing=fireworks.update(dt)
    if(showing)illuminate()
    return showing||skyMoving
  }
  set()
  return {set,prepare,update,get clearNight(){return night&&active===climates.clear},toggleFireworks,fireworkPitch,get showingFireworks(){return fireworks.playing},
    get lowSun(){return active===climates.sunset&&!night?u.sunsetDir.value:null}}
}
