import * as T from 'three'
import {promoLabels} from './promoLabels.js'
import {boundary} from './campusPlan.js'

// Project the campus footprint onto the live view. This preserves all of
// the model detail without rendering the campus a second time.
function footprint(){
  const canvas=document.createElement('canvas')
  canvas.width=2048
  canvas.height=1536
  const ctx=canvas.getContext('2d')
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.lineWidth=30
  ctx.lineJoin='round'
  ctx.fillStyle=ctx.strokeStyle='white'
  for(const [x,z] of boundary)ctx.lineTo(x+120,z+120)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  const mask=new T.CanvasTexture(canvas)
  mask.flipY=false
  return mask
}

const fragmentShader=`
  uniform sampler2D mask, lettering;
  uniform mat4 unproject;
  uniform vec3 eye;
  uniform float isolate, ink, aspect;
  varying vec2 point;
  float campus(vec2 p){
    vec4 world=unproject*vec4(p*2.-1.,0.,1.);
    vec3 ray=world.xyz/world.w-eye;
    vec2 xz=eye.xz-eye.y*ray.xz/ray.y;
    return texture2D(mask,(xz+120.)/vec2(2048.,1536.)).r;
  }
  vec3 sea(vec2 uv){
    vec2 v=(uv-vec2(.64,.52))*vec2(aspect,1.);
    float d=length(v);
    vec3 sky=mix(vec3(.027,.067,.135),vec3(.116,.303,.37),exp(-1.58*d*d));
    float h=length(v*vec2(.77,1.))+.046*sin(6.*v.x-3.*v.y)+.022*cos(12.*v.y+3.*v.x);
    float lines=abs(fract(h*24.)-.5);
    return sky+.016*(1.-smoothstep(0.,.05,lines));
  }
  void main(){
    vec3 bg=vec3(0.);
    float alpha=0.;
    if(isolate>0.){
      vec2 down=vec2(0.,min(.003,.003*aspect));
      float island=campus(point);
      float edge=campus(point+down);
      float side=campus(point+4.*down);
      float shadow=(campus(point+7.*down)+campus(point+10.*down))*.5;
      bg=sea(point)*(1.-.29*shadow);
      bg=mix(bg,vec3(.16,.27,.31),side);
      bg=mix(bg,vec3(.95,.82,.57),edge);
      alpha=isolate*(1.-island);
    }
    vec4 title=texture2D(lettering,point);
    title.a*=ink;
    alpha*=1.-title.a;
    gl_FragColor=vec4((title.rgb*title.a+bg*alpha)/max(.00001,title.a+alpha),title.a+alpha);
  }
`

const gold='#ffda94'
const serif='"Kaiti SC",STKaiti,KaiTi,"Songti SC",SimSun,serif'
const roman='Georgia,"Times New Roman",serif'

// Two brush letters for the closing card, independent of installed fonts.
function signature(ctx){
  ctx.save()
  ctx.translate(-195,-130)
  ctx.transform(1,-.045,-.075,1,8,10)
  ctx.fill(new Path2D(`
    M94 2 Q133 6 134 22 Q135 28 122 42 Q111 22 91 10Z
    M37 64 Q40 60 56 61 Q113 48 158 34 Q179 27 192 40
    Q195 47 181 48 Q133 51 62 75 Q49 79 37 64Z
    M47 72 L67 70 Q72 76 64 99 Q48 155 2 183 Q35 139 44 99 Q49 80 47 72Z
    M50 121 Q35 161 9 174 Q29 158 50 121Z
    M238 62 Q253 62 273 57 L340 38 Q362 31 373 46
    Q376 51 357 52 Q322 55 275 70 Q254 78 238 62Z
    M291 64 L310 58 Q320 63 314 77 Q306 108 303 130 L284 135
    Q295 80 291 64Z
    M208 143 Q224 145 250 139 Q344 121 369 121 Q392 120 401 138
    Q402 143 390 141 Q320 133 248 156 Q221 167 208 143Z
    M217 156 Q230 163 261 152 Q226 167 217 156Z
  `))
  ctx.restore()
}

function drawText(canvas,w,h,caption){
  canvas.width=w
  canvas.height=h
  const c=canvas.getContext('2d')
  c.fillStyle='#fffdf7'
  c.textAlign='center'
  c.shadowColor='#00152477'
  c.shadowBlur=5
  c.shadowOffsetY=2
  function text(label,y,font,spacing=0,max=600){
    c.font=font
    c.letterSpacing=spacing+'px'
    c.fillText(label,0,y,max)
  }
  if(caption.english===undefined){
    const {stacked,end}=caption
    const scale=(stacked?Math.min(w*.79,h*.5):Math.min(w*.322,h*.67))/600
    // A nearly square frame leaves less sky above the model than a phone.
    const titleY=stacked?Math.min(.25,.17+.21*Math.max(0,.96-w/h)):.49
    c.translate(stacked?w*.5:w*.2,h*titleY)
    c.scale(scale,scale)
    if(end){
      signature(c)
      text('广东工业大学',109,'600 36px '+serif,10)
      text('GUANGDONG UNIVERSITY OF TECHNOLOGY',150,'19px '+roman,3.6)
    }else{
      text('广东工业大学',-12,'bold 96px '+serif,4)
      text('GUANGDONG UNIVERSITY OF TECHNOLOGY',44,'20px '+roman,3.5)
      c.fillStyle=gold
      c.fillRect(-235,106,76,1.8)
      c.fillRect(159,106,76,1.8)
      text('云端漫游  ·  大学城校区',116,'26px '+serif,3)
    }
    return
  }

  // Only the bottom corner is shaded, so the flight stays bright.
  const scale=Math.min(w/700,h/880)
  c.save()
  c.translate(0,h)
  c.scale(scale,scale*.66)
  const g=c.createRadialGradient(0,0,0,0,0,760)
  g.addColorStop(0,'#031423c7')
  g.addColorStop(1,'#04142300')
  c.fillStyle=g
  c.fillRect(0,-760,760,760)
  c.restore()
  c.translate(w*.061,h*.84)
  c.scale(scale,scale)
  c.textAlign='left'
  c.fillStyle=gold
  c.fillRect(2,-124,59,3)
  c.fillStyle='#fffdf7'
  if(caption.english)text('广东工业大学  ·  大学城校区',-86,'19px sans-serif',2)
  text(caption.title,-9,'64px "Songti SC",SimSun,serif',4)
  if(caption.english)text(caption.english,30,'19px '+roman,4)
}

export function promoFilm(){
  const canvas=document.createElement('canvas')
  const scene=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const uniforms={
    mask:{value:footprint()},lettering:{value:null},
    unproject:{value:new T.Matrix4()},eye:{value:new T.Vector3()},
    aspect:{value:1},isolate:{value:0},ink:{value:0}
  }
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthTest:false,depthWrite:false,fragmentShader,
    vertexShader:`
      varying vec2 point;
      void main(){point=uv;gl_Position=vec4(position.xy,0.,1.);}
    `
  })
  const plane=new T.PlaneGeometry(2,2)
  const titles=new T.Mesh(plane,material)
  scene.add(titles)
  const names=promoLabels(scene)
  const viewport=new T.Vector2()
  let lastKey
  function draw(renderer,camera,{caption,model,filmTime,showNames=true}){
    // The player has just updated the scrubber. Avoid forcing a browser
    // layout to read the canvas size on every animation frame.
    renderer.getSize(viewport)
    names.update(camera,caption?filmTime:null,viewport.x,viewport.y,showNames)
    titles.visible=!!caption
    if(caption)updateTitle(renderer,camera,caption,model)
    const clear=renderer.autoClear
    renderer.autoClear=false
    renderer.render(scene,screen)
    renderer.autoClear=clear
  }
  function updateTitle(renderer,camera,caption,model){
    const {width,height}=renderer.domElement
    if(lastKey!==caption.key||canvas.width!==width||canvas.height!==height){
      // WebGL texture storage has fixed dimensions. Reallocate on rotation.
      const resized=canvas.width!==width||canvas.height!==height
      drawText(canvas,width,height,caption)
      if(resized||!uniforms.lettering.value){
        uniforms.lettering.value?.dispose()
        const texture=new T.CanvasTexture(canvas)
        texture.generateMipmaps=false
        texture.minFilter=T.LinearFilter
        uniforms.lettering.value=texture
      }else uniforms.lettering.value.needsUpdate=true
      lastKey=caption.key
    }
    uniforms.ink.value=caption.opacity
    uniforms.isolate.value=model?.opacity??0
    if(model){
      uniforms.aspect.value=camera.aspect
      uniforms.eye.value.copy(camera.position)
      uniforms.unproject.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
    }
  }
  function dispose(){
    names.dispose()
    plane.dispose()
    material.dispose()
    uniforms.mask.value.dispose()
    uniforms.lettering.value?.dispose()
  }
  return {draw,dispose}
}
