import * as T from 'three'
import {lightWindows} from './campusWindows.js'
import {snowUV} from './snowMap.js'
import {headlightUniforms,headlightDeclarations,projectHeadlights} from './headlightBeam.js'

// Apply weather before the material's usual fog and colour-space conversion.
// Camera-independent coordinates keep puddles and patches fixed as we move.
function coat(material,uniforms,variation){
  const before=material.onBeforeCompile,key=material.customProgramCacheKey()
  const foliage=variation==='foliage',terrain=variation==='terrain'
  material.customProgramCacheKey=()=>key+'-campus-'+variation
  material.onBeforeCompile=function(shader,renderer){
    before.call(this,shader,renderer)
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader='varying vec3 campusPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      vec4 campusV=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        campusV=instanceMatrix*campusV;
      #endif
      campusPos=(modelMatrix*campusV).xyz;
      #include <project_vertex>
    `)
    const surface=`
      if(campusCover>${foliage||variation==='paving'?'1.5':'.5'}){
        vec3 n=cross(dFdx(campusPos),dFdy(campusPos));
        float slope=n.y*inversesqrt(max(dot(n,n),1e-23));
        float up=${foliage?'smoothstep(.03,.78,abs(slope))':'smoothstep(.27,.89,slope)'};
        if(up>.001){
          vec2 q=campusPos.xz;
          float frost=texture2D(campusNoise,q*.009).r*.54+texture2D(campusNoise,q*.058).r*.46;
          float fine=texture2D(campusNoise,q*.76).r;
          if(campusCover>1.5){
            vec2 site=texture2D(snowAtlas,snowUV(campusPos)).rg;
            float exposed=1.-smoothstep(.36,1.22,site.r*127.5-campusPos.y);
            float clump=texture2D(campusNoise,q*.244+campusPos.y*.16).r;
            float grain=texture2D(campusNoise,q*3.68).r;
            float drift=.56*frost+.22*clump+.14*fine+.08*grain;
            // Grass and leaves catch snow sooner than warm pavement.
            float grass=smoothstep(.015,.066,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
            float amount=drift+.39*(campusSnow-.33)+grass*.112;
            float wear=0.;
            ${terrain?`
            // Resolve the two compacted wheel paths in each lane. Leave open
            // water clear and keep bridges above the same lake independent.
            exposed*=smoothstep(.01,.23,site.g);
            float lane=(site.g*255.-64.)/56.;
            float road=1.-smoothstep(.91,.99,site.g);
            float tire=abs(abs(fract(lane+.075*(frost-.5)+.036*(clump-.5))-.5)-.232);
            wear=road*(.31+.49*(1.-smoothstep(.026,.113,tire)));
            amount-=.215*wear;`:''}
            float depth=smoothstep(.45,.632,amount);
            float snow=mix(.12,.97,depth)*(1.-.68*wear);
            ${foliage?'snow*=.89*smoothstep(.32,.67,clump+.165*campusSnow);':''}
            vec3 powder=mix(vec3(.868,.933,.994),vec3(.139,.215,.341),campusNight);
            powder*=.915+.21*(frost-.5)+.12*(clump-.5)+.17*(fine-.5)+.206*(grain-.5);
            // Preserve illumination differences on shaded stair treads.
            #ifdef LAMBERT
              float light=dot(outgoingLight,vec3(.3,.59,.11))/max(.01,dot(diffuseColor.rgb,vec3(.3,.59,.11)));
              powder*=mix(.69,1.,smoothstep(.1,.88,light*mix(1.,4.,campusNight)));
            #endif
            vec3 damp=outgoingLight*(.78+.22*depth);
            outgoingLight=mix(outgoingLight,mix(damp,powder,snow),up*exposed);
          }else{
            float gloss=smoothstep(.52,.63,frost+.038*fine);
            vec3 v=normalize(cameraPosition-campusPos);
            vec2 ripple=q*vec2(.068,.42);
            float cloud=texture2D(campusNoise,ripple*.61).r;
            float fresnel=pow(1.-clamp(v.y,.0,1.),4.);
            vec3 tint=mix(vec3(.504,.654,.798),vec3(.038,.088,.173),campusNight);
            vec3 sheen=tint*(.41+.65*cloud);
            vec3 wet=mix(outgoingLight*.616,sheen,(.11+.65*gloss)*(.27+.68*fresnel));
            outgoingLight=mix(outgoingLight,wet,up);
          }
        }
      }`
    shader.fragmentShader=`varying vec3 campusPos;
      ${headlightDeclarations}
      uniform sampler2D campusNoise,snowAtlas;
      uniform float campusCover,campusNight,campusSnow;
      ${snowUV}
    `+shader.fragmentShader.replace('#include <opaque_fragment>',surface+projectHeadlights+'\n#include <opaque_fragment>')
  }
}

export function weatherSurfaces(scene,sky,noise,snow,beam){
  const {night,cover}=sky.material.uniforms
  const uniforms={campusNight:night,campusCover:cover,campusNoise:{value:noise},...snow,...headlightUniforms(beam)}
  const baked=new Map(),visited=new Set(),lamps=[]
  const lamp=new T.Matrix4()
  // Many campus meshes use baked colours. Match these to the changing
  // illumination too, but keep signs, meal prompts and interiors legible.
  function outdoor(mesh){
    for(let p=mesh;p;p=p.parent){
      if(p.isCamera||p.userData.isPlayerVehicle||p.userData.flightLazy)return false
      // A road can be named after an adjacent building (综合楼梯前减速带).
      if(p===mesh&&mesh.material?.userData?.campusRoad)continue
      if(/东区八栋|东区商业中心|东区第一饭堂|综合楼|第二饭堂|图书馆 · (架空层|正门闸机)|图书馆近景 · 标识|西侧围栏与大门 · 标识|中庭与阅览室|家具与人物/.test(p.name))return false
    }
    return true
  }
  function prepareMaterial(mesh,m,outside){
    // Explicit glazing also includes transparent dining halls and mixed
    // sign atlases, which intentionally skip the outdoor weather treatment.
    if(m?.userData.campusWindows){
      if(!visited.has(m)){
        visited.add(m)
        if(outside&&m.isMeshBasicMaterial&&!m.transparent)baked.set(m,m.color.clone())
        lightWindows(mesh.geometry,m,night)
      }
      return
    }
    if(!outside)return
    if(!m?.color||m.transparent)return
    if(mesh.isInstancedMesh&&m.color.getHex()===0xfff0c8&&mesh.parent===scene){
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,lamp)
        const [x,y,z]=lamp.elements.slice(12,15)
        if(Math.abs(y-6.5)<.1)lamps.push(x,y,z)
      }
    }
    if(visited.has(m))return
    if(m.isMeshBasicMaterial)baked.set(m,m.color.clone())
    if(!m.isMeshBasicMaterial&&!m.isMeshLambertMaterial)return
    const {type,parameters}=mesh.geometry
    const large=type==='PlaneGeometry'&&parameters.width>6&&parameters.height>6
    const foliage=/树冠|林缘灌木/.test(mesh.name)
    const paving=m.userData.campusRoad||type==='BufferGeometry'&&/拼色花岗岩|彩叶花坛|步道|石径|西北广场|路缘与标线|六车道|桥面|骑行道|斑马线|草坡|草坪|铺地|地砖|屋面/.test(mesh.name)
    const regular=large||type==='IcosahedronGeometry'||type==='ShapeGeometry'||mesh.isInstancedMesh&&type==='BoxGeometry'&&mesh.count>=12
    const variant=m.userData.campusTerrain?'terrain':foliage?'foliage':regular?'surfaces':paving?'paving':null
    if(!variant)return
    visited.add(m)
    coat(m,uniforms,variant)
  }
  scene.traverse(mesh=>{
    if(mesh.userData.outdoorLamps)lamps.push(...mesh.userData.outdoorLamps)
    if(!mesh.isMesh)return
    const outside=outdoor(mesh)
    if(mesh.userData.flightMaterial)prepareMaterial(mesh,mesh.userData.flightMaterial,outside)
    if(Array.isArray(mesh.material))for(const m of mesh.material)prepareMaterial(mesh,m,outside)
    else prepareMaterial(mesh,mesh.material,outside)
  })
  const lights=lampGlow(scene,lamps)
  const tint=new T.Color()
  return (mode,night,bounce)=>{
    if(mode==='sunset'&&night)tint.setRGB(.198,.187,.33)
    else if(night)tint.setRGB(.132,.193,.315)
    else if(mode==='sunset')tint.setRGB(.92,.633,.56)
    else if(mode==='rain')tint.setRGB(.6,.714,.826)
    else if(cover.value>1.5)tint.setRGB(.864,.935,1.)
    else tint.setRGB(1,1,1)
    if(bounce)tint.add(bounce)
    for(const [m,c] of baked)m.color.copy(c).multiply(tint)
    lights.visible=night
  }
}

// One instanced draw for all existing street lamps and one for their
// pools of light. The falloff is in world units at walking distance.
function lampGlow(scene,lamps){
  const lights=new T.Group()
  lights.name='校园路灯 · 灯晕'
  scene.add(lights)
  for(const floor of [false,true]){
    const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2))
    g.setAttribute('head',new T.InstancedBufferAttribute(new Float32Array(lamps),3))
    g.instanceCount=lamps.length/3
    const m=new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        attribute vec3 head;
        varying vec2 xy;
        varying float alpha;
        void main(){
          xy=position.xy;
          vec4 v=viewMatrix*vec4(head,1.);
          float d=length(v.xyz);
          ${floor?`
            v=viewMatrix*vec4(head.x+xy.x*5.3,.137,head.z-xy.y*5.3,1.);
            alpha=.33*(1.-smoothstep(75.,160.,d));
          `:`
            float size=1.58+min(19.,d*.006);
            v.xy+=xy*size;
            v.z+=.38;
            alpha=.97;
          `}
          gl_Position=projectionMatrix*v;
        }`,
      fragmentShader:`
        varying vec2 xy;
        varying float alpha;
        void main(){
          float r=dot(xy,xy);
          float glow=${floor?'pow(max(0.,1.-r),2.6)':'exp(-r*90.)+.51*exp(-r*11.)+.127*exp(-r*4.)'};
          gl_FragColor=vec4(1.,.544,.151,alpha*glow);
          #include <colorspace_fragment>
        }`
    })
    const mesh=new T.Mesh(g,m);mesh.frustumCulled=false
    lights.add(mesh)
  }
  return lights
}
