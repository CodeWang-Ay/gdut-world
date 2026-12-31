import * as T from 'three'

// Celestial bodies keep a fixed compass direction when walking, orbiting or
// zooming. The dome is always behind the campus regardless of lens length.
export const skyAim={yaw:.326,pitch:.26}
export function skyDome(scene,noise){
  const {yaw,pitch}=skyAim
  const aim=new T.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))
  // NASA / GSFC CGI Moon Kit, LROC near side at 0° longitude.
  const lunar=typeof document==='undefined'?null:
    new T.TextureLoader().load(new URL('./earth/lroc_color_poles_1k.jpg',import.meta.url).href)
  const mat=new T.ShaderMaterial({
    depthWrite:false,side:T.BackSide,
    uniforms:{mist:{value:noise},aim:{value:aim},night:{value:0},cover:{value:0},time:{value:0},
      lunar:{value:lunar},sunset:{value:0},sunsetDir:{value:new T.Vector3(-1,.201,-.32).normalize()},
      fireworkColor:{value:new T.Color(0)},fireworkPosition:{value:new T.Vector3()},
      burstCenters:{value:Array.from({length:3},()=>new T.Vector3())},
      burstColors:{value:Array.from({length:3},()=>new T.Color(0))},
      horizon:{value:new T.Color('#d7e8f4')},groveLight:{value:0}},
    vertexShader:`
      varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:`
      varying vec3 dir;
      uniform sampler2D mist,lunar;
      uniform float night,cover,time,sunset,groveLight;
      uniform vec3 aim,horizon,sunsetDir;
      uniform vec3 fireworkColor,burstCenters[3],burstColors[3];
      const float cloudSpeed=3.;
      // Bright cloud banks catch more light than clear air. The halo is
      // anchored to the shells, independent of camera pitch and field of view.
      vec3 scatteredLight(vec3 d,float cloud){
        vec3 scatter=vec3(0.);
        if(dot(fireworkColor,fireworkColor)>0.){
          for(int i=0;i<3;i++){
            if(dot(burstColors[i],burstColors[i])==0.)continue;
            vec3 delta=d-normalize(burstCenters[i]-cameraPosition);
            float r2=dot(delta,delta);
            scatter+=burstColors[i]*(.11*exp(-15.*r2)+(.085+.29*cloud)*exp(-2.6*r2));
          }
        }
        return scatter*smoothstep(-.02,.18,d.y);
      }
      float n(vec2 p){return texture2D(mist,p).r;}
      float hash(vec2 x){
        vec3 p=fract(x.xyx*vec3(.1031,.1030,.0973));
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      vec3 stars(vec2 pos,float scale){
        // Keep the antialiased footprint fixed in sky space as the camera turns.
        vec2 p=pos*scale,id=floor(p);
        float h=hash(id),temp=hash(id+192.1);
        vec2 jitter=vec2(temp,hash(id+9.19));
        vec2 delta=fract(p)-.2-.6*jitter;
        float aa=max(.009,.57*length(fwidth(p)));
        float radius=.011+.025*pow(h,9.);
        float a=1.-smoothstep(0.,radius+aa,length(delta));
        // Only some stars scintillate. Each gets a different phase and
        // tempo, with a second, slower wave varying the spacing of glints.
        if(a>0. && h>.67 && hash(id+37.8)<.28){
          float t=time*mix(1.4,3.2,jitter.y)+6.283*temp;
          float pulse=.5+.5*sin(t+.65*sin(.73*t+6.283*jitter.y));
          a*=.28+1.92*pulse*pulse;
        }
        return mix(vec3(.63,.77,1.),vec3(1.,.92,.79),temp)*a*min(1.,radius/aa)*smoothstep(.67,.99,h)*1.7;
      }
      vec3 moonlight(vec3 sky,vec3 d,vec3 starlight){
        const float radius=.031;
        float r=length(d-aim);
        float aa=max(.00015,fwidth(r)*.72);
        float disk=1.-smoothstep(radius-aa,radius+aa,r);
        // Scatter light in front of the whole disk. Its unlit side still
        // hides stars but never replaces the atmosphere with a dark cutout.
        sky+=starlight*smoothstep(radius,radius*2.4,r);
        sky+=vec3(.64,.78,1.)*(.048*exp(-r*6.)+.085*exp(-r*19.)+.086*exp(-max(0.,r-.026)*74.));
        if(disk>0.){
          vec3 right=normalize(cross(aim,vec3(0.,1.,0.)));
          vec2 p=vec2(dot(d,right),dot(d,cross(right,aim)))/radius;
          vec3 normal=vec3(p,sqrt(max(0.,1.-dot(p,p))));
          vec2 uv=.5+vec2(atan(p.x,max(.0001,normal.z))/6.2831853,asin(clamp(p.y,-1.,1.))/3.14159265);
          float albedo=clamp(.13+1.15*texture2D(lunar,uv).g,.38,.95);
          float incidence=dot(normal,normalize(vec3(.71,.21,.67)));
          float phase=smoothstep(-.08,.29,incidence);
          vec3 lit=vec3(1.,.96,.85)*albedo*(.62+.38*max(0.,incidence));
          vec3 earthshine=sky+.012*albedo*normal.z;
          sky=mix(sky,mix(earthshine,lit+.18*sky,phase),disk);
        }
        return sky;
      }
      vec3 evening(vec3 d){
        float h=max(d.y,0.);
        float dist=length(d-sunsetDir);
        float west=exp(-1.45*dist*dist);
        float high=smoothstep(.07,.63,h);
        vec3 coral=mix(vec3(.77,.245,.31),vec3(1.,.32,.126),west);
        vec3 sky=mix(horizon,coral,smoothstep(.0,.21,h));
        sky=mix(sky,vec3(.14,.135,.365),high);
        sky=mix(sky,vec3(.025,.051,.188),smoothstep(.4,1.,h));
        vec3 dusk=mix(horizon,vec3(.007,.012,.064),smoothstep(0.,.46,h));
        sky=mix(sky,dusk,night);
        // Long high streaks over a lower bank of clouds. Project both
        // layers onto the horizon in world space so they follow the sun.
        vec2 p=d.xz/(h+.119)*vec2(.164,.084)+vec2(.41,.12);
        vec2 drift=time*cloudSpeed*vec2(-.00042,.00013);
        vec2 q=p+drift+.048*(n(p*.73+drift)-.5);
        float thin=n(p*vec2(1.6,3.3)+.36*drift)*.73+n(p*vec2(4.,9.)+.36*drift)*.27;
        sky+=smoothstep(.49,.74,thin)*vec3(.24,.087,.073)*high*(1.-.92*night);
        float cloud=.59*n(q)+.26*n(q*2.48)+.1*n(q*6.7)+.05*n(q*16.);
        float edge=1.-smoothstep(.466,.57,cloud);
        float alpha=smoothstep(.43,.53,cloud)*smoothstep(.012,.105,h);
        float lit=smoothstep(.31,.68,n(q-sunsetDir.xz*.024));
        vec3 shade=mix(vec3(.385,.088,.172),vec3(.082,.056,.177),high);
        vec3 fire=mix(vec3(1.,.22,.154),vec3(1.52,.56,.134),west);
        vec3 vapor=mix(shade,fire,clamp(.28*lit+.63*edge+.37*west-.18*high,0.,1.));
        vec3 twilight=mix(vec3(.017,.012,.062),vec3(.31,.065,.111),west*(1.-high)*(.42+edge*.58));
        vapor=mix(vapor,twilight,night);
        sky=mix(sky,vapor,alpha*.91);
        sky+=vec3(1.,.265,.062)*exp(-dist*3.8)*mix(.69,.48,night);
        if(night<.5){
          float aa=max(.00015,fwidth(dist)*.72);
          float disk=1.-smoothstep(.035-aa,.035+aa,dist);
          sky+=vec3(1.,.405,.065)*(.76*exp(-dist*11.)+1.42*exp(-dist*32.));
          vec3 sun=mix(vec3(1.5,1.,.47),vec3(1.66,1.32,.89),smoothstep(-.038,.023,d.y-sunsetDir.y));
          sky=mix(sky,max(sky,sun),disk*(1.-alpha*.14));
        }else{
          vec2 s=d.xz/(1.+h);
          vec3 light=stars(s,49.)*smoothstep(.17,.54,h);
          sky=mix(sky,moonlight(sky,d,light),1.-.91*alpha);
        }
        sky+=scatteredLight(d,alpha*(.62+.38*edge));
        return mix(horizon,sky,smoothstep(-.035,.05,d.y));
      }
      vec3 atmosphere(vec3 d){
        float high=smoothstep(-.075,.86,d.y),cloudy=step(.5,cover),snow=step(1.5,cover);
        vec3 zenith=mix(vec3(.039,.275,.73),mix(vec3(.087,.151,.24),vec3(.32,.477,.625),snow),cloudy);
        zenith=mix(zenith,vec3(.12,.638,.96),groveLight);
        vec3 sky=mix(horizon,mix(zenith,vec3(.0015,.004,.023),night),pow(high,.5));
        float delta=length(d-aim);
        vec2 cloud=d.xz/(max(d.y,.0)+.076)*.157+vec2(.14,.29)+time*cloudSpeed*vec2(-.00075,.00032);
        float a=n(cloud)*.72+n(cloud*3.11)*.218+n(8.7*cloud)*.062;
        float mass=smoothstep(.48-.16*cloudy,.642-.11*cloudy,a);
        float haze=smoothstep(-.022,.159,d.y);
        float gap=smoothstep(.056,.27,delta);
        float alpha=mass*haze*mix(mix(.035+.23*cloudy,.32+.27*cloudy,night),.91,gap);
        alpha*=1.-.85*groveLight*high;
        vec3 rim=mix(vec3(1.23,1.046,.725),vec3(.65,.78,1.),night);
        float bright=smoothstep(.3,.638,n(cloud-vec2(.0,.012)));
        vec3 cloudColor=mix(vec3(.62,.782,.917),vec3(1.12,1.096,1.05),bright);
        cloudColor=mix(cloudColor,mix(vec3(.17,.24,.324),vec3(.498,.571,.628),bright)+snow*.34,cloudy);
        cloudColor=mix(cloudColor,mix(vec3(.014,.032,.075),vec3(.067,.1,.172),bright),night);
        cloudColor+=rim*exp(-delta*5.)*(.32-.2*cloudy-.1*night);
        if(night>.5){
          vec2 p=d.xz/(1.+max(d.y,0.));
          vec3 light=haze*(1.-.85*cloudy)*(stars(p,35.)+stars(p+90.7,61.));
          sky=moonlight(sky,d,light);
        }else{
          // Keep the golden limb distinct even against a cloud edge.
          float glow=exp(-max(0.,delta-.025)*13.);
          sky=mix(sky,vec3(1.,.76,.43),glow*(.87-.51*cloudy));
          sky+=vec3(1.,.44,.13)*exp(-delta*7.)*(.3-.17*cloudy);
          float aa=max(fwidth(delta)*.65,.00015);
          float disk=1.-smoothstep(.029-aa,.029+aa,delta);
          vec3 sun=mix(vec3(1.26,.961,.502),vec3(1.14,.606,.034),smoothstep(.03,1.,delta/.029));
          sky=mix(sky,sun,disk);
        }
        vec3 skyColor=mix(sky,cloudColor,alpha);
        // A deep snow cloud deck diffuses sunlight and hides the stars.
        float overcast=snow*mix(.53,.945,step(2.5,cover));
        vec3 stratus=mix(horizon,mix(vec3(.414,.494,.59),vec3(.035,.057,.106),night),high);
        float scatter=mix(alpha*(.64+.36*bright),.35+.38*a,overcast);
        return mix(skyColor,stratus*(.91+.17*a),overcast)+scatteredLight(d,scatter);
      }
      void main(){
        vec3 d=normalize(dir);
        gl_FragColor=vec4(sunset>.5?evening(d):atmosphere(d),1.);
        #include <colorspace_fragment>
      }`
  })
  const sky=new T.Mesh(new T.SphereGeometry(1,28,16),mat)
  sky.name='天空 · 日月星辰'
  sky.frustumCulled=false
  // Render last among opaque objects to avoid shading the hidden hemisphere.
  sky.renderOrder=50
  scene.add(sky)
  return sky
}
