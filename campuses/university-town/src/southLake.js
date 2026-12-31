import {apron,westBank,westStair} from './complexPlan.js'
import * as T from 'three'
import {sunsetWater,sunsetWaterUniforms} from './sunsetWater.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {ponds} from './campusPlan.js'
import {promenadeBank} from './shorePromenade.js'
import {noiseTexture,randomSource} from './materials.js'
import {northVoids,complexWell} from './thirdGallery.js'
import {buildFountains,fountainSite,bridgeFountainSite,jets,reach,wakeRadius} from './lakeFountain.js'
import {buildPondSurfaces} from './pondSurfaces.js'

const {x:X,z:Z,y:waterY}=fountainSite
const {smoothstep}=T.MathUtils
const bounds=[864,1250,704,1180]
const campusBank=[X,Z],gardenBank=[1116,794],inletBank=[974,1117]

// Keep the geometry local to the nozzle so ripples remain stable even
// when viewed from the footbridge. Include the canal round the south bend.
function lakeGeometry(){
  return new T.ShapeGeometry(new T.Shape(ponds[0].map(([x,z])=>new T.Vector2(x-X,Z-z))))
}

// Loose groups of floating leaves to either side of the spray. Each fan
// has a small notch and rocks gently while its centre follows the water.
function floatingPads(clock){
  const rnd=randomSource(212),points=[],colors=[],indices=[]
  for(const [u,v,w,d] of [[1116,1047,5,4],[1126,1055,4,2],[1124,1026,7,3],
    [1158,1036,4,3],[1165,1039,5,4],[1154,1028,6,4]]){
    for(let j=0;j<12;j++){
      const a=j*2.4,r=Math.sqrt(rnd()),cx=u+w*r*Math.cos(a),cz=v+d*r*Math.sin(a)
      for(let k=0;k<15;k++){
        const x=cx+(rnd()-rnd())*2.35,z=cz+(rnd()-rnd())*1.9
        if(Math.hypot(x-X,z-Z)<reach+1.65)continue
        const n=points.length/3,angle=rnd()*Math.PI*2,size=.067+.163*rnd(),h=waterY+.018+rnd()*.012
        const tint=new T.Color().setHSL(.18+.083*rnd(),.39,.22+.24*rnd())
        points.push(x,h,z)
        colors.push(tint.r*.71,tint.g*.71,tint.b*.71)
        for(let i=0;i<=10;i++){
          const t=angle+i*.591
          points.push(x+size*Math.cos(t),h+.008,z+size*Math.sin(t))
          colors.push(tint.r,tint.g,tint.b)
          if(i)indices.push(n,n+i+1,n+i)
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({vertexColors:true})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.clock=clock
    shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.y+=.012*sin(dot(position.xz,vec2(2.8,4.1))-clock*3.);
    `)
  }
  const pads=new T.Mesh(g,mat)
  pads.name='综合楼 · 湖面浮叶'
  pads.receiveShadow=true
  return pads
}

// Reflections reach the promenade's stone curb. Keep the broader painted
// shallows on the opposite bank, even across the narrow western inlet.
function shoreMask(){
  const [left,right,top,bottom]=bounds,w=right-left,h=bottom-top
  const data=new Uint8Array(w*h),outline=ponds[0]
  // Only rasterise a narrow band around each segment. The interior is
  // fully covered, and the geometry itself clips the exterior.
  const distances=new Float32Array(w*h).fill(49),paved=new Uint8Array(w*h)
  for(let i=0;i<outline.length;i++){
    const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length]
    const stone=promenadeBank.has(outline[i])
    const dx=u-x,dz=v-z,k=1/(dx*dx+dz*dz||1)
    const a=Math.max(0,Math.floor(Math.min(x,u)-left-7)),b=Math.min(w,Math.ceil(Math.max(x,u)-left+7))
    const c=Math.max(0,Math.floor(Math.min(z,v)-top-7)),d=Math.min(h,Math.ceil(Math.max(z,v)-top+7))
    for(let j=c;j<d;j++)for(let l=a;l<b;l++){
      const rx=left+l+.5-x,rz=top+j+.5-z,t=T.MathUtils.clamp((rx*dx+rz*dz)*k,0,1)
      const idx=j*w+l
      const distanceSq=(rx-t*dx)**2+(rz-t*dz)**2
      if(distanceSq<distances[idx]){
        distances[idx]=distanceSq
        paved[idx]=stone
      }
    }
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=left+i+.5,z=top+j+.5
    const shore=distances[j*w+i]
    // Only the ground arcade masks the water. Reflections continue between
    // the raised walk's piles all the way back to the foot of the stairs.
    const arcade=Math.max(1207+westBank(z-997)-x,979-z,z-997-apron.back,
      Math.min(1207+westStair.inner-x,z-997-westStair.foot),
      Math.min(1207+apron.corner-x,z-997-apron.window))
    const opening=Math.min(complexWell.half-Math.abs(x-1207-complexWell.center),complexWell.depth-Math.abs(z-997))
    const inlet=Math.min(1207+northVoids[0].right-x,997+northVoids[0].back-z)
    const building=Math.max(arcade,opening,inlet)
    const margin=paved[j*w+i]?0:smoothstep(z,864,940)*smoothstep(Math.hypot(x-1095,z-1075),30,43)
    data[j*w+i]=255*smoothstep(Math.sqrt(shore),.18+2.2*margin,1.35+3.45*margin)*smoothstep(building,-.12,.42)
  }
  const tex=new T.DataTexture(data,w,h,T.RedFormat)
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}

const waterShader={
  name:'行政楼 · 湖面',
  uniforms:Reflector.ReflectorShader.uniforms,
  vertexShader:`
    uniform mat4 textureMatrix;
    varying vec4 reflected;
    varying vec2 surface;
    void main(){
      surface=vec2(position.x,-position.y);
      reflected=textureMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform sampler2D wave;
    uniform sampler2D bank;
    uniform float clock,fade,night;
    ${sunsetWater}
    uniform vec4 area;
    uniform vec2 bridgeOffset;
    varying vec4 reflected;
    varying vec2 surface;
    const float reach=${reach};
    const float wakeRadius=${wakeRadius.toFixed(1)};
    const float count=${jets.toFixed(1)};
    void main(){
      vec2 world=surface+vec2(${X.toFixed(2)},${Z.toFixed(2)});
      float coverage=texture2D(bank,(world-area.xy)/area.zw).r;
      if(coverage<.003)discard;
      vec3 toEye=cameraPosition-vec3(world.x,.09,world.y);
      float distanceToEye=length(toEye);
      float grazing=1.-abs(toEye.y)/max(.05,distanceToEye);

      // A wind-driven current and crossing short waves. Distort the
      // reflected image in both axes, even when the camera stands still.
      vec2 p=mat2(.844,-.537,.537,.844)*surface;
      vec2 drift=vec2(-.28,.135)*clock;
      vec2 eddy=p+drift;
      float swell=texture2D(wave,eddy*vec2(.023,.057)).r-.5;
      float wind=texture2D(wave,eddy*vec2(.075,.264)+.13*swell).r-.5;
      float chop=texture2D(wave,(p.yx+vec2(.24,.09)*clock)*vec2(.36,.103)+swell*.18).r-.5;
      float fine=texture2D(wave,(p+.61*drift)*vec2(.394,1.27)+vec2(.041*wind,.11*chop)).r-.5;
      vec2 slope=vec2(chop*.49+wind*.27+fine*.22,swell*.46+wind+chop*.68+fine*.87);
      // Fade both wakes before they meet, leaving the wind continuous.
      vec2 bridge=surface-bridgeOffset;
      vec2 radial=dot(bridge,bridge)<dot(surface,surface)?bridge:surface;
      float radius=length(radial);
      float foam=0.,wake=0.;
      if(radius<wakeRadius){
        // A soft continuous ring with faint flecks where each arc lands.
        float sector=6.2831853/count;
        float angle=atan(radial.y,radial.x);
        float d=mod(angle+sector*.5,sector)-sector*.5;
        vec2 local=vec2(radius*cos(d)-reach,radius*sin(d));
        float turbulence=wind+.75*fine+.5*chop;
        float hit=length(local*vec2(.54,1.83)+turbulence*.4);
        float foamSpot=.075*(1.-smoothstep(.09,.89,hit));
        float jetFoam=1.-smoothstep(.65,2.82,(radius+turbulence*.93)*2.7);
        float travel=abs(radius-reach);
        float broken=exp(-.68*travel)*(.42+turbulence*.34)*(.92+.24*grazing);
        float splash=.17*sin(11.*length(local)-6.4*clock+wind*1.67)*exp(-hit*1.34);
        float trains=sin(6.7*travel-4.6*clock+wind*4.6+swell*5.+sin(angle*5.)*.75);
        wake=(trains+.56*sin(10.1*travel-clock*5.97+chop*4.))*exp(-.20*travel);
        wake+=.63*sin(8.2*radius-6.7*clock+chop*2.)*exp(-radius*.24);
        wake*=1.-smoothstep(wakeRadius-5.,wakeRadius,radius);
        vec2 outward=radial/max(.01,radius);
        slope+=outward*(.26*wake+.42*splash)+vec2(chop,wind)*(broken+foamSpot+jetFoam);
        float ring=broken+.8*foamSpot;
        foam=clamp(.84*jetFoam+ring+.13*splash+.026*wake,0.,.99);
      }
      vec2 uv=reflected.xy/reflected.w;
      uv+=slope*mix(.047,.012,smoothstep(6.,85.,distanceToEye));
      vec3 image=texture2D(tDiffuse,clamp(uv,.001,.999)).rgb;
      float grove=1.-smoothstep(20.,64.,min(radius,distance(world,vec2(1095.,1075.))));
      vec3 body=mix(vec3(.026,.126,.12),vec3(.105,.133,.021),grove);
      body+=swell*vec3(.057,.078,.042);
      body*=mix(vec3(1.),vec3(.075,.15,.31),night);
      float fresnel=.087+.63*pow(grazing,3.2);
      vec3 lake=mix(body,image*mix(vec3(.77,.92,.9),vec3(.83,.89,.65),grove),fresnel);
      vec3 froth=mix(vec3(.83,.94,.95),vec3(.18,.33,.43),night);
      float glint=smoothstep(.33,.64,slope.y+.81*fine);
      lake+=((chop+fine)*.072+.019*wake+.19*glint)*mix(1.,.14,night);
      lake=skyWater(lake,toEye,slope,glint);
      lake=mix(lake,froth,foam);
      gl_FragColor=vec4(lake,coverage*fade*.985*(1.-smoothstep(120.,234.,distanceToEye)));
      #include <colorspace_fragment>
    }`
}

// Cache a small reflection scene sharing the actual façade, bridge and tree
// geometries. A separate scene keeps mirrors and the rest of campus out of
// the second pass. Large instance batches are filtered only on first use.
function reflectionScene(scene,fountains,[cx,cz],fleet){
  const reflection=new T.Scene()
  // A boat may have been berthed when the reflection was created.
  // Share its mesh buffers but follow the current oar and rider poses.
  const lamps=[],boats=[]
  fleet?.traverse(source=>{
    if(!source.isMesh)return
    const mirror=new T.Mesh(source.geometry,source.material)
    mirror.matrixAutoUpdate=mirror.matrixWorldAutoUpdate=false
    boats.push([source,mirror])
    reflection.add(mirror)
  })
  reflection.onBeforeRender=()=>{
    for(const [source,mirror] of boats){
      mirror.visible=true
      for(let n=source;n&&n!==scene;n=n.parent)if(!n.visible){mirror.visible=false;break}
      if(mirror.visible)mirror.matrixWorld.copy(source.matrixWorld)
    }
    for(const [source,lamp] of lamps){
      lamp.intensity=source.intensity
      lamp.color.copy(source.color)
      lamp.groundColor?.copy(source.groundColor)
      lamp.matrixWorld.copy(source.matrixWorld)
    }
  }
  reflection.background=scene.background
  reflection.fog=scene.fog
  const instance=new T.Matrix4(),world=new T.Matrix4(),sphere=new T.Sphere()
  const tint=new T.Color()
  function local(g,matrix){
    if(!g.boundingSphere)g.computeBoundingSphere()
    sphere.copy(g.boundingSphere).applyMatrix4(matrix)
    const {x,z}=sphere.center
    return (x-cx)**2+(z-cz)**2<(133+sphere.radius)**2
  }
  scene.traverseVisible(source=>{
    if(source.isHemisphereLight||source.isDirectionalLight||source.isAmbientLight){
      const lamp=source.clone(false)
      if(source.target)lamp.target=source.target
      lamps.push([source,lamp])
      lamp.castShadow=false;reflection.add(lamp)
      return
    }
    if(source.isReflector||source.isSkinnedMesh)return
    // Never bake a passing vehicle or the player's navigation arrows into a
    // static reflection just because they happened to be visible on entry.
    if(source.isInstancedMesh&&!source.frustumCulled)return
    for(let n=source.parent;n&&n!==scene;n=n.parent){
      if(n.userData.isPlayerVehicle||n.name==='广工 · 共享单车')return
    }
    const {geometry,material,matrixWorld}=source
    let proxy
    if(fountains.includes(source.parent)){
      proxy=source.isPoints?new T.Points(geometry,material):new T.Mesh(geometry,material)
      proxy.onBeforeRender=source.onBeforeRender
    }else if(source.isInstancedMesh){
      if(!source.count||source.instanceMatrix.usage===T.DynamicDrawUsage)return
      const selected=[]
      for(let j=0;j<source.count;j++){
        source.getMatrixAt(j,instance)
        if(local(geometry,world.multiplyMatrices(matrixWorld,instance)))selected.push(j)
      }
      if(!selected.length)return
      proxy=new T.InstancedMesh(geometry,material,selected.length)
      selected.forEach((index,i)=>{
        source.getMatrixAt(index,instance)
        proxy.setMatrixAt(i,instance)
        if(source.instanceColor){
          source.getColorAt(index,tint);proxy.setColorAt(i,tint)
        }
      })
    }else if(source.isMesh){
      if(!local(geometry,matrixWorld))return
      proxy=new T.Mesh(geometry,material)
    }else return
    proxy.matrixAutoUpdate=false
    proxy.matrix.copy(matrixWorld)
    proxy.frustumCulled=source.frustumCulled
    proxy.renderOrder=source.renderOrder
    reflection.add(proxy)
  })
  return reflection
}

export function buildSouthLake(scene,night={value:0},noise=noiseTexture(),mainCamera,fleet){
  const clock={value:0},fade={value:0},wave={value:noise}
  const smallPonds=buildPondSurfaces(scene,clock,wave,night)
  const group=new T.Group()
  group.name='行政楼 · 湖面与喷泉'
  group.visible=false
  scene.add(group)
  // Retain a rippled water surface under both roof openings even when
  // the expensive reflection pass is disabled in the atlas.
  const water=new T.ShaderMaterial({
    uniforms:{clock,night,wave},
    vertexShader:`varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float clock,night;uniform sampler2D wave;
      void main(){
        float a=sin(p.y*9.+sin(p.x*2.+clock)+.55*sin(3.*p.x-p.y*5.)+clock);
        float b=sin(p.y*16.+sin(p.x*2.3+clock*.64)+p.x*.7-clock);
        vec3 tint=mix(vec3(.016,.076,.076),vec3(.062,.238,.245),smoothstep(0.,3.,5.9-abs(p.y)));
        float current=texture2D(wave,p*vec2(.08,.28)+clock*vec2(.022,-.045)).r;
        vec3 pool=tint*(.74+.56*current+.058*a+.066*b)+.135*smoothstep(1.75,2.,a+b);
        gl_FragColor=vec4(pool*mix(1.,.26,night),1.);
        #include <colorspace_fragment>
      }`
  })
  for(const [x,z,w,d,name] of [[1207+complexWell.center,997,2*complexWell.half,2*complexWell.depth,'综合楼'],[1202.55,1070,32.24,13.86,'行政楼']]){
    const pool=new T.Mesh(new T.PlaneGeometry(w,d),water)
    pool.name=name+' · 天井水面'
    pool.rotation.x=-Math.PI/2
    pool.position.set(x,waterY-.012,z)
    scene.add(pool)
  }
  const evening=sunsetWaterUniforms(scene)
  const cover=scene.getObjectByName('天空 · 日月星辰')?.material.uniforms.cover
  const fountains=buildFountains(clock,fade,wave,night,evening.sunset,cover)
  const lake=new Reflector(lakeGeometry(),{
    textureWidth:704,textureHeight:448,multisample:0,clipBias:.00005,shader:waterShader
  })
  lake.name='图书馆与行政楼 · 湖水倒影'
  lake.rotation.x=-Math.PI/2
  lake.position.set(X,waterY,Z)
  lake.material.transparent=true
  lake.material.depthWrite=false
  lake.renderOrder=-2
  const [l,r,t,b]=bounds,area={value:new T.Vector4(l,t,r-l,b-t)}
  const bridgeOffset={value:new T.Vector2(bridgeFountainSite.x-X,bridgeFountainSite.z-Z)}
  Object.assign(lake.material.uniforms,{clock,fade,area,wave,night,...evening,bridgeOffset,bank:{value:shoreMask()}})
  group.add(lake,...fountains,floatingPads(clock))

  const banks=new Map()
  let bank=campusBank,rendering=false,stamp=-Infinity,fov=0,aspect=0,dark,sunset
  function reflectedBank(key){
    if(!banks.has(key))banks.set(key,reflectionScene(scene,fountains,key,fleet))
    return banks.get(key)
  }
  // Reflection programs use a linear render target and different lighting.
  // Queue them on the establishing shot, before the drone reaches the water.
  function warmFlight(renderer,camera){
    const target=renderer.getRenderTarget(),visible=group.visible
    try{
      group.visible=true
      renderer.compile(group,camera,scene)
      renderer.setRenderTarget(lake.getRenderTarget())
      for(const key of [campusBank,gardenBank])renderer.compile(reflectedBank(key),camera)
    }finally{
      renderer.setRenderTarget(target)
      group.visible=visible
    }
  }
  const last=new T.Vector3(),angle=new T.Quaternion(),reflect=lake.onBeforeRender
  lake.onBeforeRender=function(renderer,source,camera){
    // A district highlight renders the main view into a texture as well.
    // Only skip secondary cameras such as vehicle mirrors.
    if(rendering||camera===lake.camera||renderer.getRenderTarget()!==null&&camera!==mainCamera)return
    const motion=last.distanceToSquared(camera.position),rotation=angle.angleTo(camera.quaternion)
    // World-projected UVs remain valid between refreshes. Only the spray
    // changes when standing still, while the little waves move every frame.
    const interval=fleet?.userData.underway ? .045 : motion>.06||rotation>.04 ? .076 : .275
    const expired=clock.value<stamp||clock.value-stamp>interval||dark!==night.value||sunset!==evening.sunset.value
    if(!expired&&motion<3&&rotation<.15&&Math.abs(camera.fov-fov)<.15&&camera.aspect===aspect)return
    rendering=true
    try{
      reflect.call(this,renderer,reflectedBank(bank),camera)
      stamp=clock.value;last.copy(camera.position);angle.copy(camera.quaternion)
      fov=camera.fov;aspect=camera.aspect;dark=night.value;sunset=evening.sunset.value
    }finally{rendering=false}
  }

  // Only the currently displayed camera drives the water clock. Keep
  // walking, parked views and manual flight independent of player motion.
  // The full lake wraps round two sides of campus. Reject the sections
  // behind the camera before scheduling any extra draws at rest.
  const reaches=[
    [1008,717,1125,851],[1110,775,1230,922],[1110,922,1245,1052],
    [1048,1035,1238,1172],[967,1080,1050,1156],[872,1058,967,1160]
  ].map(([x,z,u,v])=>new T.Box3(new T.Vector3(x,0,z),new T.Vector3(u,11,v)))
  const frustum=new T.Frustum(),projection=new T.Matrix4(),eye=new T.Vector3()
  let active=false
  function update(dt){
    if(!active)return false
    clock.value+=dt
    return true
  }
  function prepare(view){
    const {x,z,y=(view.ground??0)+1.62}=view
    if(view.flight&&Number.isFinite(view.filmTime))clock.value=view.filmTime
    const atlas=view.aerial&&!view.local&&!view.freeFlight&&!view.flight
    let distance=Infinity
    if(mainCamera&&!atlas){
      mainCamera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(projection.multiplyMatrices(mainCamera.projectionMatrix,mainCamera.matrixWorldInverse))
    }
    if(!atlas&&y>waterY&&y<196){
      eye.set(x,y,z)
      for(const box of reaches)if(!mainCamera||frustum.intersectsBox(box))distance=Math.min(distance,box.distanceToPoint(eye))
    }
    const near=1-smoothstep(distance,70,178)
    const next=z<913?gardenBank:x<1055&&z>1010?inletBank:campusBank
    if(next!==bank){bank=next;stamp=-Infinity}
    fade.value=near
    group.visible=near>0
    active=smallPonds.prepare(view,mainCamera?frustum:null)||group.visible||view.zone==='waterCourts'
  }
  return {update,prepare,warmFlight,get time(){return clock.value}}
}
