import * as T from 'three'
import {modelAPI,cos,sin,edge,inside,close,howFar} from './mesh.mjs'
import {boundary,entry} from './layout.mjs'
// The horizon and adjacent blocks only appear at street level. The exported campus retains its mapped perimeter.
export function surroundings(){
  const api=modelAPI(),{group,box,poly,frame,rod,rnd,pick,beam}=api
  group('漫游远景 · 林地')
  poly([[-1600,-1600],[1600,-1600],[1600,1600],[-1600,1600]],-.08,'#91a875',[boundary])

  const q=close(boundary)
  // A wooded ridge beyond University Road, seen through the north gateway.
  function crest(i,j){
    const x=i*17,z=-374-j*28
    const H=74+20*sin(i*.12)+12*sin(i*.19+j*.39)+4*sin(i*.71+j)+5*cos(i*1.9-j)
    return [x,Math.sin(j*.24)*H-1,z]
  }
  for(let i=-61;i<61;i++)for(let j=0;j<13;j++){
    const c=pick(['#658962','#597f5e','#698558','#65895a','#709159'])
    api.quad(crest(i,j),crest(i+1,j),crest(i+1,j+1),crest(i,j+1),c)
  }
  const crowns=[]
  function tree(x,z,r){
    const dx=x-entry.x,dz=z-entry.z
    if(Math.abs(dx*cos(entry.a)+dz*sin(entry.a))<48 && dz*cos(entry.a)-dx*sin(entry.a)>-6)return
    if(inside([x,z],boundary)||howFar([x,z],q)<4.5)return
    rod(x,r*.69,z,.32,r*1.61,'#694d39',6,.19)
    const color=pick(['#628858','#4d8255','#4d7653','#829c53','#5c8950','#6a914d'])
    crowns.push([x,r*1.85,z,r,r*.97,color,false],[x+r*.51,r*1.97,z-r*.52,r*.64,r*.58,'#537e50',false])
    rod(x,r*1.42,z,.67*r,r*.91,color,7,r)
    rod(x,r*2.19,z,r,r*.64,color,7,.54*r)
    rod(x+r*.51,r*1.97,z-r*.52,r*.64,.91*r,'#537e50',6,r*.21)
  }
  for(let i=0;i<q.length-1;i++)edge(q,i,(x,z,l,a)=>{
    for(let j=-l/2;j<l/2;j+=6.21){
      for(let k of [-1,1]){
        const d=k*(8+rnd()*12),u=x+j*cos(a)-sin(a)*d,v=z+j*sin(a)+cos(a)*d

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
      // Looking south through the gate, the coastline has a lower horizon.
      ridge*=1.-.62*smoothstep(.42,.88,d.z);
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
if(abs(fieldPos.y-.031)<.0006 && vColor.b>vColor.r*1.8 && vColor.g>vColor.r*1.9){
  vec2 uv=fieldPos.xz;
  vec3 ray=normalize(cameraPosition-fieldPos);
  float mist=pow(1.-max(ray.y,0.),3.);
  float broad=mottle(uv*.063);
  float ripple=mottle(uv*vec2(1.3,8.7)+broad*.6);
  float detail=1.-smoothstep(40.,210.,distance(cameraPosition,fieldPos));
  diffuseColor.rgb=mix(diffuseColor.rgb*(.86+.27*broad),vec3(.29,.52,.63),mist*.69);
  diffuseColor.rgb+=detail*((ripple-.52)*.074+smoothstep(.79,.96,ripple)*.23);
}else if(walkLevel>.5){
  vec3 N=normalize(cross(dFdx(fieldPos),dFdy(fieldPos)));
  vec3 rgb=vColor.rgb;
  float dist=distance(cameraPosition,fieldPos);
  vec2 xz=fieldPos.xz;
  float seed=cellGrain(xz*74.)-.5;
  if(rgb.g>rgb.r*1.35&&rgb.g>rgb.b*1.23&&fieldPos.y>1.5&&dist<115.){
    vec2 g=xz+fieldPos.y*vec2(.46,1.2);
    diffuseColor.rgb*=mix(.55+.72*mottle(g*4.4)+.27*mottle(g*20.)+seed*.16,1.,smoothstep(80.,115.,dist));
  }else if(N.y>.78&&fieldPos.y<1.45){
    if(rgb.g>rgb.r*1.13&&rgb.g>rgb.b*1.25){
      diffuseColor.rgb*=lawn(xz,seed);
    }else if(rgb.r>.42&&rgb.g>.36&&abs(rgb.r-rgb.g)<.24){
      diffuseColor.rgb*=.98+seed*.06-.13*lineMask(xz/.62,vec2(.004));
    }else{
      float stain=mottle(xz*vec2(.75,2.8))*.4+mottle(xz*.37)*.6;
      diffuseColor.rgb*=.83+stain*.35+seed*.22;
    }
  }else if(abs(N.y)<.25&&dist<145.){
    vec2 uv=vec2(dot(xz,normalize(vec2(N.z,-N.x))),fieldPos.y);
    if(rgb.b>rgb.g*.91&&rgb.b>rgb.r*1.38&&rgb.g>rgb.r*1.24&&rgb.r<.31){
      vec3 r=reflect(normalize(fieldPos-cameraPosition),N);
      float skyAmount=smoothstep(-.15,.37,r.y);
      float fleck=mottle(r.xz*11.+fieldPos.xy*.06);
      float variation=cellGrain(uv/vec2(.96,3.7));
      diffuseColor.rgb=mix(diffuseColor.rgb*.72,vec3(.33,.56,.69),.42*skyAmount+.085*fleck)*(.82+.31*variation);
    }else if(rgb.r>.51&&rgb.g>.47&&abs(rgb.r-rgb.g)<.27){
      diffuseColor.rgb*=1.-.19*lineMask(uv/vec2(.171,.089),vec2(.009,.019))+.042*(cellGrain(uv/.17)-.5);
    }else if(rgb.r>.19&&rgb.g<.107&&rgb.b<.089){
      diffuseColor.rgb*=.94+.13*mottle(uv*36.)-.21*lineMask(uv/vec2(1.07,.58),vec2(.0016,.003));
    }
  }
}
`
