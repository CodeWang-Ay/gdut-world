import * as T from 'three'

// The campus fits the same 2048 x 1536 metre rectangle as its terrain.
// R holds the selection, G the gold line. Repaint only on region changes.
function paintRegion(ctx,outline){
  const {width,height}=ctx.canvas
  ctx.fillStyle='#000'
  ctx.fillRect(0,0,width,height)
  ctx.save()
  ctx.translate(120,120)
  ctx.beginPath()
  for(const [x,z] of outline)ctx.lineTo(x,z)
  ctx.closePath()
  ctx.fillStyle='#f00'
  ctx.fill()
  ctx.lineJoin='round'
  ctx.lineWidth=4
  ctx.shadowColor='#ff0'
  ctx.shadowBlur=9
  ctx.strokeStyle='#ff0'
  ctx.stroke()
  ctx.restore()
}

// Recover the actual surface position, so a roof, the road below it and
// the far bank of the lake stay correctly tinted as the camera turns.
export function regionHighlight(renderer){
  const canvas=document.createElement('canvas')
  canvas.width=2048;canvas.height=1536
  const ctx=canvas.getContext('2d',{alpha:false})
  const mask=new T.CanvasTexture(canvas)
  mask.flipY=false
  const size=new T.Vector2()
  const target=new T.WebGLRenderTarget(1,1,{
    colorSpace:T.SRGBColorSpace,
    samples:2,
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
  })
  const projectionToWorld=new T.Matrix4()
  const quad=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const material=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,
    uniforms:{
      mapColor:{value:target.texture},mapDepth:{value:target.depthTexture},
      regionMask:{value:mask},projectionToWorld:{value:projectionToWorld}
    },
    vertexShader:`
      varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader:`
      uniform sampler2D mapColor, mapDepth, regionMask;
      uniform mat4 projectionToWorld;
      varying vec2 coord;
      void main(){
        float depth=texture2D(mapDepth,coord).r;
        vec4 world=projectionToWorld*vec4(vec3(coord,depth)*2.-1.,1.);
        vec2 xz=world.xz/world.w;
        vec2 mask=texture2D(regionMask,(xz+120.)/vec2(2048.,1536.)).rg;
        vec3 color=texture2D(mapColor,coord).rgb;
        float light=dot(color,vec3(.2126,.7152,.0722));
        vec3 context=(.55*light+.034)*vec3(.90,.98,1.05);
        vec3 selected=max(vec3(0.),mix(vec3(light),color,1.16))*1.06;
        vec3 result=mix(context,selected,mask.r);
        gl_FragColor=vec4(mix(result,vec3(1.,.69,.15),mask.g),1.);
        #include <colorspace_fragment>
      }`
  })
  quad.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
  let active
  return {
    draw(scene,view,region){
      if(active!==region){
        paintRegion(ctx,region.outline)
        mask.needsUpdate=true
        active=region
      }
      renderer.getDrawingBufferSize(size)
      target.setSize(size.x,size.y)
      projectionToWorld.multiplyMatrices(view.matrixWorld,view.projectionMatrixInverse)
      renderer.setRenderTarget(target)
      renderer.render(scene,view)
      renderer.setRenderTarget(null)
      renderer.render(quad,camera)
    },
    dispose(){
      target.dispose();mask.dispose()
      quad.children[0].geometry.dispose()
      material.dispose()
    }
  }
}
