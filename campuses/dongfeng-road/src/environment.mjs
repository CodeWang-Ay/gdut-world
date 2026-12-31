import * as T from 'three'
import {modelAPI,pi,TAU,cos,sin,edge,boundary,inside,close} from './mesh.mjs'
// The horizon and adjacent blocks only appear at street level. The exported campus retains its mapped perimeter.
export function surroundings(){
  const api=modelAPI(),{group,box,poly,frame,rod,rnd,pick,beam}=api
  group('漫游远景 · 东风东路与相邻街区')
  poly([[-1600,-1600],[1600,-1600],[1600,1600],[-1600,1600]],-.08,'#91a875',[boundary])

  // Dongfeng East Road and the city skyline are scenery, not surveyed facades.
  frame(-12,171,-.177,()=>{
    box(0,.012,0,880,.19,19,'#767c7d')
    for(let i=-40;i<=40;i++)for(let s of [-1,1])box(i*10,.119,4.55*s,4,.015,.125,'#eee6d5')
    box(0,.2,0,880,.27,.64,'#b9ae98')
  })
  function city(x,z,w,d,h,a){
    frame(x,z,a,()=>{
      box(0,h/2-.18,0,w,h,d,pick(['#e4decb','#e8dccb','#b9c7c5','#f2eadb']))
      box(0,h,0,w+.67,.44,d+.78,'#eee7d7')
      for(let side of [-1,1]){
        for(let j=2.3;j<h-1;j+=3.31){
          box(0,j,side*(d/2+.07),w-1.64,1.77,.16,'#68818a')
          box(0,j-.95,side*(d/2+.18),w-.2,.19,.77,'#efe3d3')
          box(side*(w/2+.07),j,0,.16,1.68,d*.64,'#80959b')
        }
        for(let k=0;k<w/3-1;k++){
          let u=-w/2+2.43+k*3.04
          box(u,h/2,side*(d/2+.2),k%3?.13:.67,h,.26,'#e4e6e0')
        }
      }
      box(0,h+1.18,0,5.41,2.12,4.21,'#dedccc')
    })
  }

  for(const [x,z,w,d,h,a] of [[-143,149,32,15,53,-.18],[-89,145,32,16,20,-.18],[55,121,43,19,23,-.18],[123,84,40,26,39,-.18],[-140,-66,34,17,35,-.27],[-125,-125,34,17,47,-.12]])city(x,z,w,d,h,a)
  for(let j=-7;j<=7;j++)city(35*j,211-6*j,29,21,22+rnd()*61,-.17)
  for(let j=-5;j<=5;j++)city(212+j*2.8,-28+j*34,27,22,23+rnd()*52,1.45)
  for(let j=-4;j<=4;j++)city(-218+j*2,-21+j*39,29,17,27+rnd()*43,1.5)
  for(let j=-1;j<=4;j++)city(121+j*33,-231,28,21,24+rnd()*39,0)
  const crowns=[]
  function tree(x,z,r){
    if(inside([x,z],boundary))return
    rod(x,r*.69,z,.32,r*1.61,'#694d39',6,.19)
    const color=pick(['#628858','#4d8255','#4d7653','#829c53','#5c8950','#6a914d'])
    crowns.push([x,r*1.85,z,r,r*.97,color,false],[x+r*.51,r*1.97,z-r*.52,r*.64,r*.58,'#537e50',false])
    rod(x,r*1.42,z,.67*r,r*.91,color,7,r)
    rod(x,r*2.19,z,r,r*.64,color,7,.54*r)
    rod(x+r*.51,r*1.97,z-r*.52,r*.64,.91*r,'#537e50',6,r*.21)
  }
  const q=close(boundary)
  for(let i=0;i<q.length-1;i++)edge(q,i,(x,z,l,a)=>{
    for(let j=-l/2;j<l/2;j+=6.21){
      for(let k of [-1,1]){
        const d=k*(8+rnd()*12),u=x+j*cos(a)-sin(a)*d,v=z+j*sin(a)+cos(a)*d

        if(v>137&&v<197||v< -151&&v> -204)continue
        tree(u,v,3.2+rnd()*3.2)
      }
    }
  })
  const extra=api.finish()
  extra.children[0].renderOrder=54
  const sky=new T.Mesh(new T.SphereGeometry(1450,44,26),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,fog:false,
    vertexShader:`varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 ray;
    float rand(vec2 p){
      vec3 u=fract(p.xyx*.1031);u+=dot(u,u.yzx+33.33);return fract((u.x+u.y)*u.z);
    }
    float n(vec2 p){
      vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
      return mix(mix(rand(i),rand(i+vec2(1.,0.)),u.x),mix(rand(i+vec2(0.,1.)),rand(i+vec2(1.)),u.x),u.y);
    }
    float cloud(vec2 p){
      float a=.54,s=0.;
      for(int i=0;i<6;i++){s+=n(p)*a;p=mat2(1.74,1.35,-1.35,1.74)*p+3.6;a*=.48;}
      return s;
    }
    void main(){
      vec3 d=normalize(ray);float y=max(d.y,.001);
      vec3 c=mix(vec3(.86,.925,.922),vec3(.092,.395,.764),smoothstep(0.,.76,pow(y,.68)));
      float s=max(dot(d,normalize(vec3(-.53,1.,.62))),0.);
      vec2 uv=d.xz/(y+.1)*2.15+4.6;
      float f=cloud(uv*vec2(.74,1.1));float alpha=smoothstep(.48,.75,f)*smoothstep(.01,.22,y);
      c=mix(c,mix(vec3(.82,.88,.92),vec3(1.),smoothstep(.54,.71,f)),alpha*.96);
      c+=vec3(1.,.81,.52)*(.65*pow(s,25.)+3.8*pow(s,750.));
      float ridge=.029+cloud(vec2(atan(d.z,d.x)*2.1,15.))*.101;
      if(d.y<ridge)c=mix(vec3(.24,.425,.36),vec3(.54,.69,.68),smoothstep(.0,.1,d.y)+.03*rand(d.xz*209.));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  }))
  sky.renderOrder=10000;sky.frustumCulled=false
  extra.add(sky);extra.userData.sky=sky;extra.userData.crowns=crowns
  return extra
}
export {textureCode} from '../../../packages/atlas/surface.mjs'
export const surfaceCode=`
if(walkLevel>.5){
  vec3 dx=dFdx(fieldPos),dy=dFdy(fieldPos),N=normalize(cross(dx,dy));
  vec3 rgb=vColor.rgb;
  float dist=distance(cameraPosition,fieldPos);
  vec2 xz=fieldPos.xz;
  vec2 lane=mat2(.99188,.12715,-.12715,.99188)*(xz-vec2(-18.11,144.77));
  float seed=cellGrain(xz*74.)-.5;
  bool atGate=abs(lane.x)<14.03 && lane.y> -3.2 && lane.y<18.;
  bool granite=atGate && abs(lane.x)<11.95 && lane.y<1.31 && abs(N.y)<.25 &&
    rgb.r>.16 && rgb.r<.30 && rgb.g<.092 && rgb.b<.076;

  if(rgb.g>rgb.r*1.35&&rgb.g>rgb.b*1.23&&fieldPos.y>1.5&&dist<115.){
    vec2 g=fieldPos.xz+fieldPos.y*vec2(.46,1.2);
    diffuseColor.rgb*=mix(.55+.72*mottle(g*4.4)+.27*mottle(g*20.)+seed*.16,1.,smoothstep(80.,115.,dist));
  }else if(N.y>.78&&fieldPos.y<1.45){
    if(atGate && lane.y>0. && fieldPos.y<.14){
      float flecks=cellGrain(lane*151.);
      float wear=mottle(lane*29.)*.41+flecks*.59;
      if(fieldPos.y>.123 && rgb.r>.45)diffuseColor.rgb=mix(vec3(.147,.143,.135),rgb,smoothstep(.08,.32,wear));
      diffuseColor.rgb*=.81+.17*mottle(lane*1.7)+.2*mottle(lane*13.)+seed*.26+(.5-flecks)*.24;
    }else if(atGate && fieldPos.y>.195 && fieldPos.y<.21 && lane.y>0.){
      vec2 uv=lane*vec2(2.,4.); uv.x+=floor(uv.y)*.5;
      diffuseColor.rgb*=.89+cellGrain(uv)*.18-lineMask(uv,vec2(.009,.018))*.31+seed*.12;
    }else if(distance(rgb,vec3(.220,.209,.188))<.013||distance(rgb,vec3(.337,.292,.246))<.012||distance(rgb,vec3(.397,.337,.271))<.019){
      vec2 u=(fieldPos.z>50.&&abs(lane.x)<6.)?lane:xz;
      float stain=mottle(u*vec2(.75,2.8))*.4+mottle(u*.37)*.6;
      float joints=lineMask(u*vec2(.189,.243),vec2(.0015));
      diffuseColor.rgb*=.83+stain*.35+seed*.21-.21*joints;
    }else if(distance(rgb,vec3(.462,.258,.168))<.019){
      vec2 uv=lane*vec2(3.6,7.2);uv.x+=floor(uv.y)*.5;
      diffuseColor.rgb*=.9+cellGrain(uv)*.19-lineMask(uv,vec2(.017,.033))*.37+seed*.07;
    }else if(rgb.g>rgb.r*1.14&&rgb.g>rgb.b*1.25){
      diffuseColor.rgb*=lawn(xz,seed);
    }else if(rgb.r>.46&&rgb.g>.41&&abs(rgb.r-rgb.g)<.24){
      diffuseColor.rgb*=.98+seed*.06-.15*lineMask(xz/.62,vec2(.003));
    }
  }else if(abs(N.y)<.25&&dist<145.){
    if(atGate && fieldPos.y<.585 && lane.y>.14 && rgb.r>.375 && rgb.g>.30 && rgb.b>.23){
      vec2 uv=vec2(lane.x+lane.y,fieldPos.y);
      diffuseColor.rgb*=.77+.28*mottle(uv*vec2(15.,34.))+.16*mottle(uv*65.)+.31*(cellGrain(uv*135.)-.5);
    }else if(granite){
      // Glossy stone. A reflected sky and tree silhouette follows the view
      // direction, while the mineral grain stays fixed on each slab.
      vec3 r=reflect(normalize(fieldPos-cameraPosition),N);
      vec2 uv=vec2(dot(fieldPos.xz,normalize(vec2(N.z,-N.x))),fieldPos.y);
      vec2 t=r.xy*vec2(10.,14.)+uv*.27;
      float tree=mottle(t)*.56+mottle(t*3.3)*.23+mottle(t*11.)*.14+mottle(t*34.)*.07;
      float light=smoothstep(.49,.61,tree+.19*r.y);
      float fleck=cellGrain(uv*121.)-.5;
      diffuseColor.rgb*=.81+.26*mottle(uv*33.)+.32*fleck;
      diffuseColor.rgb+=vec3(.084,.099,.113)*light*(.19+smoothstep(-.14,.44,r.y)*.81);
    }else if(atGate && lane.y<.65 && rgb.r>.78 && rgb.g>.75 && rgb.b>.68){
      vec2 uv=vec2(dot(fieldPos.xz,normalize(vec2(N.z,-N.x))),fieldPos.y);
      if(fieldPos.y>4.35)diffuseColor.rgb*=.99-.11*lineMask(uv/vec2(.83,6.),vec2(.002));
      else diffuseColor.rgb*=.97-.26*lineMask(uv/.079,vec2(.017))+.07*(cellGrain(uv/.079)-.5);
    }else if(atGate && abs(lane.x-5.16)<.42 && abs(fieldPos.y-3.503)<.26 && lane.y>.57){
      // Keep the blue enamel distinct from the window glass.
      diffuseColor.rgb*=vec3(1.,1.12,1.22);
    }else if(rgb.b>rgb.g*.91&&rgb.b>rgb.r*1.38&&rgb.g>rgb.r*1.24&&rgb.r<.31){
      vec3 r=reflect(normalize(fieldPos-cameraPosition),N);
      float skyAmount=smoothstep(-.15,.37,r.y);
      float fleck=mottle(r.xz*11.+fieldPos.xy*.06);
      float variation=cellGrain(vec2(dot(fieldPos.xz,vec2(.78,.61))/.96,fieldPos.y/3.7));
      diffuseColor.rgb=mix(diffuseColor.rgb*.72,vec3(.33,.56,.69),.41*skyAmount+.085*fleck)*(.8+.33*variation);
    }else if(rgb.r>.51&&rgb.g>.47&&abs(rgb.r-rgb.g)<.27){
      vec2 uv=vec2(dot(fieldPos.xz,normalize(vec2(N.z,-N.x))),fieldPos.y);
      diffuseColor.rgb*=1.-.27*lineMask(uv/vec2(.171,.089),vec2(.009,.019))+.042*(cellGrain(uv/.17)-.5);
    }else if(rgb.r>.19&&rgb.g<.107&&rgb.b<.089){
      vec2 uv=vec2(dot(fieldPos.xz,normalize(vec2(N.z,-N.x))),fieldPos.y);
      diffuseColor.rgb*=.94+.13*mottle(uv*36.)-.23*lineMask(uv/vec2(1.07,.58),vec2(.0016,.003));
    }
  }
  // Project broken sunlight onto the entrance along the same direction
  // as the shadow camera. The pattern is stationary when the visitor moves.
  if(atGate && fieldPos.y<6.22 && lane.y> -1. && lane.y<14.){
    vec2 p=lane+fieldPos.y*vec2(.60,-.547);
    float leaves=.52*mottle(p*.56)+.27*mottle(p*1.67)+.145*mottle(p*4.83)+.065*mottle(p*12.);
    float shade=(1.-smoothstep(.434,.536,leaves+.092*smoothstep(-4.,7.,p.x)))*
      smoothstep(-1.,.22,lane.y)*(1.-smoothstep(9.,14.,lane.y));
    diffuseColor.rgb*=1.-vec3(.53,.46,.35)*shade;
  }
}
`
