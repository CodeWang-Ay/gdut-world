import * as T from 'three'
import {modelAPI,pi,TAU,cos,sin,edge,boundary,inside,close} from './mesh.mjs'
import {avenueAngle} from './navigation.mjs'
import {gateStation} from './gate.mjs'
// The horizon and adjacent blocks only appear at street level. The exported campus retains its mapped perimeter.
export function surroundings(){
  const api=modelAPI(),{group,box,poly,frame,rod,rnd,pick,beam,path}=api
  group('漫游远景 · 迎龙路与相邻街区')
  poly([[-1600,-1600],[1600,-1600],[1600,1600],[-1600,1600]],-.08,'#91a875',[boundary])
  frame(195,-33,avenueAngle,()=>{
    box(232,-.042,0,28,.268,42,'#c7bba5')
    for(let s of [-1,1])box(233,.023,s*12.52,14,.218,14.56,'#be9b84')
    frame(gateStation,0,-pi/2,()=>{
      // Forecourt, box marking, crosswalk and the tiled outbuilding beside the iron gate.
      poly([[-19,6],[-6,0],[5,0],[19,7],[19,31],[-19,38]],.143,'#9d9388')
      const yellow='#ddab5c',A=[-5.74,2.23],B=[6.59,1.94],C=[8.35,22.87],D=[-8.25,24.49]
      for(let line of [[A,B,C,D,A],[A,C],[B,D]])path(line,.153,.181,yellow)
      for(let j=-7;j<=7;j++)box(j*1.04,.158,26.62-j*.09,.46,.012,3.78,'#f4eddc')
      box(19.17,1.77,.25,5.26,3.44,6.04,'#ecece6')
      box(19.17,3.53,.25,5.69,.31,6.37,'#824048')
      box(19.17,3.29,.25,5.54,.16,6.26,'#dedbd5')
      for(let z of [-1.28,.84])box(16.53,2.64,z,.102,.58,1.26,'#495358')
      for(let i=0;i<3;i++){
        box(18.99,.337,4.16+i*.55,5.64,.39,.58,'#aca79d')
        for(let j=0;j<14;j++)rod(16.36+j*.399,.766+.063*sin(j),4.16+i*.55,.33,.593,j%3?'#6c883a':'#547234',7,.284)
      }
    })
    box(158,.014,35,162,.12,43,'#cac4af')
    box(174,.096,39,64,.07,29,'#4c819a')
    for(let j of [-1,1]){
      box(174,.142,39+j*14,63,.018,.15,'#ebdfcc')
      box(174+31*j,.142,39,.13,.018,28,'#ebdfcc')
    }
  })
  box(459,.013,2,18,.17,410,'#787a77',-.039)
  for(let i=-17;i<=17;i++){
    for(let k of [-1,1])box(459+i*.39+k*4.4,.113,2+i*10,.132,.01,4,'#eddecb',-.039)
  }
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
  for(let j=0;j<13;j++)city(486+rnd()*7,-177+j*27,25,14,16+rnd()*16,pi/2)
  for(let j=0;j<4;j++)city(365+j*21,86+5*j,19,15,j===0?28:17,.21)
  for(let j=0;j<6;j++)city(197+j*25,47+j*3.5,22,13,15+rnd()*18,.15)
  for(let j=0;j<4;j++)city(39+j*36,119,32,13,21+rnd()*12,-.35)
  for(let j=0;j<5;j++)city(-60+j*33,300-j*22,27,14,15+rnd()*19,-.48)
  for(let j=0;j<7;j++)city(320+j*18,-164-j*24,23,17,15+rnd()*16,-.65)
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
        if(u>406&&Math.abs(v-14)<18)continue
        if(u>205&&v>0&&v<70)continue
        tree(u,v,3.5+rnd()*4.9)
      }
    }
  })
  for(let i=0;i<34;i++)tree(226+i*5.65,8+i*1.1,2.6+rnd()*2)
  for(let i=0;i<5;i++)tree(413+rnd()*2,24+i*3.6,3+rnd()*2)
  tree(420,31,3.18)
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
  vec2 lane=mat2(.98038,-.19712,.19712,.98038)*(xz-vec2(195.,-33.));
  float seed=cellGrain(xz*74.)-.5;
  if(rgb.g>rgb.r*1.35&&rgb.g>rgb.b*1.23&&fieldPos.y>1.5&&dist<115.){
    vec2 g=fieldPos.xz+fieldPos.y*vec2(.46,1.2);
    diffuseColor.rgb*=mix(.55+.72*mottle(g*4.4)+.27*mottle(g*20.)+seed*.16,1.,smoothstep(80.,115.,dist));
  }else if(N.y>.78&&fieldPos.y<1.45){
    if(distance(rgb,vec3(.220,.209,.188))<.013||distance(rgb,vec3(.337,.292,.246))<.012||distance(rgb,vec3(.397,.337,.271))<.019){
      vec2 u=(fieldPos.x>200.&&abs(lane.y)<6.)?lane:xz;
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
    if(rgb.b>rgb.g*.91&&rgb.b>rgb.r*1.38&&rgb.g>rgb.r*1.24&&rgb.r<.31){
      vec3 r=reflect(normalize(fieldPos-cameraPosition),N);
      float skyAmount=smoothstep(-.15,.37,r.y);
      float fleck=mottle(r.xz*11.+fieldPos.xy*.06);
      float variation=cellGrain(vec2(dot(fieldPos.xz,vec2(.78,.61))/.96,fieldPos.y/3.7));
      diffuseColor.rgb=mix(diffuseColor.rgb*.72,vec3(.33,.56,.69),.41*skyAmount+.085*fleck)*(.8+.33*variation);
    }else if(rgb.r>.51&&rgb.g>.47&&abs(rgb.r-rgb.g)<.27){
      vec2 uv=vec2(dot(fieldPos.xz,normalize(vec2(N.z,-N.x))),fieldPos.y);
      diffuseColor.rgb*=1.-.27*lineMask(uv/vec2(.171,.089),vec2(.009,.019))+.042*(cellGrain(uv/.17)-.5);
    }else if(lane.x>226.&&lane.x<234.&&abs(lane.y)<16.&&rgb.r>.119&&rgb.g<.10&&rgb.b<.10){
      vec2 uv=vec2(dot(fieldPos.xz,normalize(vec2(N.z,-N.x))),fieldPos.y);
      diffuseColor.rgb*=.91+.17*mottle(uv*4.)+.25*(cellGrain(uv*185.)-.5)-.16*lineMask(uv/vec2(1.31,.859),vec2(.003));
    }else if(rgb.r>.19&&rgb.g<.107&&rgb.b<.089){
      vec2 uv=vec2(dot(fieldPos.xz,normalize(vec2(N.z,-N.x))),fieldPos.y);
      diffuseColor.rgb*=.94+.13*mottle(uv*36.)-.23*lineMask(uv/vec2(1.07,.58),vec2(.0016,.003));
    }
  }
}
`
