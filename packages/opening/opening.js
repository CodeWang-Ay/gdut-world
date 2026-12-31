import * as T from 'three'
import {orbitPose,coordinates,descentTime,arrivalTime} from './orbit.js'
import {findCampus} from '../travel/campuses.js'
import {preferenceMenu} from '../../campuses/university-town/src/preferenceMenu.js'
import land from '../../campuses/university-town/src/earth/land_ocean_ice_2048.jpg'
import clouds from '../../campuses/university-town/src/earth/cloud_combined_2048.jpg'
import lights from '../../campuses/university-town/src/earth/land_ocean_ice_lights_2048.jpg'

// NASA / GSFC, Blue Marble 2002. Equirectangular land, night and cloud
// observations are sampled on the sphere in geographic coordinates.
function globe(renderer,location){
  const loader=new T.TextureLoader()
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.003,35)
  const uniforms={sun:{value:new T.Vector3(.67,.69,-.26).normalize()},clock:{value:0}}
  // Only a requested opening needs the public release's globe textures.
  const maps=[land,clouds,lights].map(async(source,i)=>{
    const url=typeof source==='string'?source:await source.load()
    const texture=await loader.loadAsync(url)
    texture.wrapS=T.RepeatWrapping
    uniforms[['land','clouds','cities'][i]]={value:texture}
    return texture
  })
  const ready=Promise.all(maps)
  const earth=new T.Mesh(new T.SphereGeometry(1,192,96),new T.ShaderMaterial({
    uniforms,vertexShader:`
      varying vec3 pos;
      void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying vec3 pos;
      uniform sampler2D land,clouds,cities;
      uniform vec3 sun;
      uniform float clock;
      void main(){
        vec3 n=normalize(pos),eye=normalize(cameraPosition-pos);
        vec2 uv=vec2(atan(n.x,n.z)/6.2831853,asin(n.y)/3.14159265)+.5;
        // Keep mip selection continuous across the Pacific date line.
        vec2 dx=dFdx(uv),dy=dFdy(uv);
        dx.x-=floor(dx.x+.5);
        dy.x-=floor(dy.x+.5);
        vec2 cuv=uv+vec2(clock*.00048,0.);
        float light=dot(n,sun),facing=max(0.,dot(n,eye));
        float air=pow(1.-facing,3.);
        float day=smoothstep(-.18,.38,light);
        vec3 ground=textureGrad(land,uv,dx,dy).rgb;
        float ocean=smoothstep(.035,.19,ground.b-ground.r);
        ground=mix(ground*vec3(.92,1.03,1.13),ground*vec3(.96,1.24,1.08)+vec3(.015,.11,.147),ocean);
        float spec=pow(max(0.,dot(reflect(-sun,n),eye)),29.)*ocean;
        float cloud=textureGrad(clouds,cuv,dx,dy).r;
        float shadow=textureGrad(clouds,cuv+vec2(.0008,.0014),dx,dy).r;
        vec3 dayColor=ground*(1.-shadow*.46)+spec*vec3(.8,.78,.59);
        dayColor=mix(dayColor,vec3(1.,1.,.995),smoothstep(.035,.78,cloud));
        vec3 night=textureGrad(cities,uv,dx,dy).rgb;
        night=night*vec3(.145,.18,.31)+vec3(1.,.64,.22)*smoothstep(.23,.67,night.r);
        vec3 col=mix(night,dayColor*(.57+.61*max(light,0.)),day);
        col=mix(col,vec3(.26,.60,.98),(.04+air*.78)*(.21+.79*day));
        col+=pow(1.-facing,7.)*vec3(.38,.65,.88)*(.3+.7*day);
        gl_FragColor=vec4(col,1.);
      }
    `
  }))
  scene.add(earth)
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{...uniforms,scale:{value:new T.Vector2()}},
    depthWrite:false,depthTest:false,
    vertexShader:'varying vec2 screen; void main(){screen=position.xy;gl_Position=vec4(screen,1.,1.);}',
    fragmentShader:`
      varying vec2 screen;
      uniform vec2 scale;
      uniform float clock;
      float noise(vec2 id){
        vec3 p=fract(id.xyx*vec3(.1031,.1030,.0973));
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      void main(){
        vec2 q=screen*scale;
        float edge=length(q)-1., halo=exp(-abs(edge)*17.);
        float light=smoothstep(-.8,.8,q.y*.75-q.x*.8);
        vec2 p=gl_FragCoord.xy/8.+vec2(clock*1.4,clock*.3);
        vec2 id=floor(p);
        float v=noise(id);
        float stars=smoothstep(.921,1.,v)*exp(-length(fract(p)-vec2(noise(id+5.),noise(id-2.)))*15.);
        vec3 color=vec3(.012,.035,.074)+vec3(.035,.074,.12)*light+stars*.99;
        color+=vec3(.19,.54,.96)*(halo+.1*exp(-abs(edge)*3.))*(.22+.67*light);
        gl_FragColor=vec4(color,1.);
      }
    `
  }))
  sky.frustumCulled=false;sky.renderOrder=-1
  scene.add(sky)
  const [longitude,latitude]=location
  const gdut=new T.Vector3().setFromSphericalCoords(1,T.MathUtils.degToRad(90-latitude),T.MathUtils.degToRad(longitude))
  return {ready,draw(t,aspect){
    const {lon,lat,altitude,opacity}=orbitPose(t,aspect,location)
    const radius=altitude+1
    camera.aspect=aspect;camera.updateProjectionMatrix()
    camera.position.setFromSphericalCoords(radius,Math.PI/2-lat,lon)
    camera.lookAt(0,0,0)
    uniforms.clock.value=t
    const ratio=Math.sqrt(radius*radius-1)*Math.tan(camera.fov*Math.PI/360)
    sky.material.uniforms.scale.value.set(ratio*aspect,ratio)
    renderer.render(scene,camera)
    const point=gdut.clone().project(camera)
    return {x:50+50*point.x,y:50-50*point.y,opacity}
  },dispose(){
    for(const mesh of [sky,earth]){mesh.geometry.dispose();mesh.material.dispose()}
    for(const map of maps)map.then(m=>m.dispose(),()=>{})
  }}
}

export function opening({campusId,renderer,arrival,draw,enter,back,redraw}){
  const $=s=>document.querySelector(s),root=$('#opening'),button=$('#launch')
  const atlas=globe(renderer,coordinates[campusId]),marker=$('#earthPin'),screen=$('#mist')
  const skip=$('#skipIntro'),replay=$('#replay'),menu=$('#arrived')
  const campus=findCampus(campusId),city=campus.area.split(' · ')[0]
  const home=$('#openingHome')
  marker.querySelector('span').textContent=city
  $('#arrivalCity').textContent=city
  $('#arrivalCampus').textContent='广东工业大学 · '+campus.name+'校区'
  if(back){
    root.querySelector('.orbital-id').hidden=true
    home.hidden=false
    home.onclick=back
  }
  document.body.classList.add('opening')
  root.classList.add('pending')
  $('#journey').textContent='正在载入片头'
  $('#loading')?.remove()
  preferenceMenu(root)
  // An explicit request from the chooser can always be skipped or replayed.
  const reduced=!back&&matchMedia('(prefers-reduced-motion: reduce)').matches
  let active=true,done=false,elapsed=0,last=0,ready=false,unavailable=false
  function frame(time){
    const aspect=innerWidth/innerHeight
    if(time<descentTime){
      const {x,y,opacity}=atlas.draw(time,aspect)
      marker.style.left=x+'%';marker.style.top=y+'%'
      marker.style.opacity=Math.min(1,time*2.5,Math.max(0,(2.99-time)*2))
      screen.style.opacity=opacity
    }else{
      const pose=arrival(time,aspect)
      marker.style.opacity=0
      screen.style.opacity=pose.opacity
      draw(pose,aspect)
    }
    root.style.setProperty('--distance',Math.min(1,time/arrivalTime))
    $('#journey').textContent=time<1.65?'地球轨道':time<descentTime?'中国 · '+city:campus.name+'校区'
  }
  function arrive(){
    if(!active||done)return
    done=true;last=0
    frame(arrivalTime)
    root.classList.remove('pending')
    root.classList.add('landed')
    skip.hidden=true;menu.hidden=false;replay.hidden=!ready||unavailable
    button.focus({preventScroll:true})
  }
  function start(){
    if(!active||!ready||unavailable)return
    done=false;elapsed=last=0
    root.classList.remove('landed')
    menu.hidden=replay.hidden=true;skip.hidden=false
    frame(0)
    redraw?.()
    skip.focus({preventScroll:true})
  }
  function launch(){
    if(!done||!active)return
    active=false
    window.removeEventListener('resize',resize)
    const spawn=$('#spawn').value
    root.remove();atlas.dispose()
    document.body.classList.remove('opening')
    enter(spawn)
  }
  function resize(){if(ready||done)frame(done?arrivalTime:elapsed)}
  window.addEventListener('resize',resize)
  skip.onclick=arrive;replay.onclick=start;button.onclick=launch
  const show=()=>{
    if(!active)return
    ready=true
    root.classList.remove('pending')
    if(done){replay.hidden=unavailable;return}
    if(reduced||unavailable)arrive()
    else start()
  }
  atlas.ready.then(show,()=>{unavailable=true;show()})
  return {
    get active(){return active},
    step(now){
      if(!ready||done)return
      redraw?.()
      if(document.hidden){last=0;return}
      if(last)elapsed+=Math.min(.16,(now-last)/1000)
      last=now
      if(elapsed>=arrivalTime)arrive()
      else frame(elapsed)
    },
    key(e){
      if(e.repeat||e.target===home)return
      if(!done&&['Escape','Enter','Space'].includes(e.code)){e.preventDefault();arrive()}
      else if(done&&e.code==='Enter'&&e.target!==replay&&e.target!==$('#spawn')){
        e.preventDefault();launch()
      }
    }
  }
}
