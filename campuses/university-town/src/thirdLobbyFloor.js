import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {randomSource} from './materials.js'

const shader={
  name:'工三 · 磨光砖',
  uniforms:Reflector.ReflectorShader.uniforms,
  vertexShader:`
    uniform mat4 textureMatrix;
    varying vec4 reflected;
    varying vec2 p;
    void main(){
      p=vec2(position.x,-position.y);
      reflected=textureMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    uniform sampler2D tDiffuse,speckle;
    uniform vec3 eye;
    uniform float gloss;
    varying vec4 reflected;
    varying vec2 p;
    void main(){
      float outside=step(0.,p.y);
      vec2 tile=p/mix(vec2(.73,.8125),vec2(.82,.56),outside);
      vec2 edge=abs(fract(tile+.5)-.5),width=max(fwidth(tile),vec2(.001));
      vec2 seam=1.-smoothstep(vec2(.001),.005+width*.75,edge);
      float grout=max(seam.x,seam.y);
      vec3 slab=texture2D(speckle,(floor(tile)+.5)/128.).rgb-.5;
      vec3 grit=texture2D(speckle,p*1.82).rgb-.5;
      vec3 cloud=texture2D(speckle,p*vec2(.044,.084)+slab.xy).rgb-.5;
      float grain=dot(grit,vec3(.035,.025,.025))+.038*cloud.b;

      // Warm reflected spill in the opening and narrow contact shadows at the jambs.
      float x=abs(p.x),z=abs(p.y);
      float wash=exp(-.18*x*x-.29*z);
      vec3 ivory=vec3(.766,.565,.309)*(.77+.28*wash);
      vec3 dark=vec3(.015,.012,.011)+vec3(.076,.047,.021)*wash;
      vec3 stone=mix(ivory,dark,outside)*(1.+1.5*grain+.091*slab.x+.032*slab.y);
      stone*=1.-.45*exp(-5.*z)*smoothstep(2.,3.,x);
      stone*=1.-.31*smoothstep(3.8,4.41,p.x)*(1.-outside);
      float stripe=(1.-smoothstep(.031,.036+fwidth(p.x),abs(p.x-.218)))*
        (1.-smoothstep(.285,.291+fwidth(p.y),abs(mod(p.y-.37,2.37)-.71)))*step(.37,p.y);
      stone=mix(stone,vec3(.55,.367,.056)*(1.+grain),.85*stripe);

      if(gloss>0.){
        vec2 uv=reflected.xy/reflected.w;
        float grazing=1.-normalize(eye-vec3(p.x,0.,p.y)).y;
        vec2 radius=vec2(.0014,.0026)*(.74+2.5*outside+.28*slab.y);
        uv+=radius*(grit.rg*1.25+cloud.rg*.67+slab.zy*.26);
        vec3 light=texture2D(tDiffuse,uv).rgb*2.;
        light+=texture2D(tDiffuse,uv+radius).rgb+texture2D(tDiffuse,uv-radius).rgb;
        radius.x=-radius.x;
        light+=texture2D(tDiffuse,uv+radius).rgb+texture2D(tDiffuse,uv-radius).rgb;
        light/=6.;
        float strength=.186-.045*outside+.29*grazing*grazing;
        // Retain the narrow fluorescent highlights after blurring the glazing.
        light*=vec3(1.07,.98,.83)*(1.+1.62*smoothstep(.64,.94,light.g));
        stone=mix(stone,light,strength*gloss*(1.-.64*stripe));
        // The long bright streaks follow the viewer along the polished walk.
        vec2 ray=(p-eye.xz)/max(eye.y,.1);
        float column=abs(fract((p.x+ray.x*3.7)/3.1+.5)-.5);
        float gleam=exp(-column*column*38.)*exp(-.82*z);
        stone+=vec3(.64,.42,.18)*gleam*outside*gloss*(1.+grain);
      }
      stone*=1.-grout*(.096+.28*outside);
      gl_FragColor=vec4(stone,1.);
      #include <colorspace_fragment>
    }`
}

function glaze(group,geometry){
  const floor=new Reflector(geometry,{textureWidth:448,textureHeight:320,multisample:0,clipBias:.0001,shader})
  const random=randomSource(337),data=Uint8Array.from({length:128*128*4},()=>random()*256)
  const grain=new T.DataTexture(data,128,128)
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.magFilter=T.LinearFilter
  grain.minFilter=T.LinearMipmapLinearFilter
  grain.generateMipmaps=grain.needsUpdate=true
  const eye=new T.Vector3(),gloss={value:0}
  Object.assign(floor.material.uniforms,{eye:{value:eye},gloss,speckle:{value:grain}})

  // Snapshot only the finished entrance, before inserting the reflective floor.
  // The detached copy shares all geometries and materials with the original.
  const room=group.clone(),reflection=new T.Scene()
  room.matrixAutoUpdate=false
  reflection.background=new T.Color(0x806e5a)
  reflection.add(room,new T.AmbientLight(0xfff7ea,2.85))
  const reflect=floor.onBeforeRender,pose=new T.Matrix4(),projection=new T.Matrix4()
  floor.onBeforeRender=function(renderer,scene,camera){
    group.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld))
    gloss.value=0
    if(renderer.getRenderTarget()||eye.y<=.012||eye.y>=4.8||eye.lengthSq()>=100)return
    gloss.value=(1.-T.MathUtils.smoothstep(eye.lengthSq(),64,100))*(1.-T.MathUtils.smoothstep(eye.y,4,4.8))
    if(pose.equals(camera.matrixWorld)&&projection.equals(camera.projectionMatrix)&&room.matrix.equals(group.matrixWorld))return
    room.matrix.copy(group.matrixWorld)
    reflect.call(this,renderer,reflection,camera)
    pose.copy(camera.matrixWorld)
    projection.copy(camera.projectionMatrix)
  }
  return floor
}

export function buildLobbyFloor(group,left){
  const shape=new T.Shape([[-4.5,-6.4],[4.5,-6.4],[4.5,0],[4.38,0],[4.38,6.5],
    [left,6.5],[left,0],[-4.5,0]].map(([x,y])=>new T.Vector2(x,y)))
  const geometry=new T.ShapeGeometry(shape)
  const floor=typeof document==='undefined'?new T.Mesh(geometry,new T.MeshBasicMaterial({color:0xcbb59a})):glaze(group,geometry)
  floor.name='工三 · 门厅地砖'
  floor.rotation.x=-Math.PI/2
  // Draw the finish over the bridge paving without raising the threshold.
  Object.assign(floor.material,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  group.add(floor)
}
