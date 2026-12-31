import * as T from 'three'
import {onEmblemLoad} from './gdutEmblem.js'
import {randomSource} from './materials.js'

// Read the red ink once. Partial coverage keeps thin brush strokes intact.
// Each cell becomes an independent spark in the plane of the burst.
export function emblemSparks(rgba,side){
  const random=randomSource(1958),targets=[],grains=[]
  for(let row=0;row<side;row++)for(let col=0;col<side;col++){
    const i=4*(row*side+col)
    const ink=(1-rgba[i+1]/255)*rgba[i+3]/255
    if(ink<.18)continue
    const x=(col+.5)*2/side-1,y=1-(row+.5)*2/side
    // Separate the two inscriptions from the monogram and the petals.
    const english=x*x+y*y<.56&&(Math.abs(x)>.42||y>.5)
    const chinese=y<-.49&&y>-.77&&Math.abs(x)<.6
    targets.push(x+(random()-.5)/side,y+(random()-.5)/side,(random()-.5)*.009)
    grains.push(random(),ink,english||chinese?1:0)
  }
  return {targets,grains}
}

function loadEmblem(geometry){
  onEmblemLoad(image=>{
    const canvas=document.createElement('canvas'),side=300
    canvas.width=canvas.height=side
    const ctx=canvas.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(image,0,0,side,side)
    const {targets,grains}=emblemSparks(ctx.getImageData(0,0,side,side).data,side)
    geometry.setAttribute('target',new T.InstancedBufferAttribute(new Float32Array(targets),3))
    geometry.setAttribute('grain',new T.InstancedBufferAttribute(new Float32Array(grains),3))
    geometry.instanceCount=targets.length/3
  })
}

// The dense emblem needs only one quad per spark. Keep it out of the
// ribbon draw so the rest of the show pays no per-frame cost for it.
export function fireworkEmblem({strength}){
  const geometry=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(2,2)
  geometry.setIndex(quad.index)
  geometry.setAttribute('position',quad.attributes.position)
  geometry.instanceCount=0
  loadEmblem(geometry)
  const material=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{age:{value:0},strength},
    vertexShader:`
      attribute vec3 target,grain;
      uniform float age;
      varying vec2 uvSpark;
      varying vec3 colorSpark;
      void main(){
        float seed=grain.x,ink=grain.y,letter=grain.z;
        float r=length(target.xy),phase=seed*159.;
        float t=max(0.,age-.18*seed);
        float drag=exp(-(3.8+1.6*seed)*t);
        // A few red grains peel away early. Keep the lettering intact
        // until the whole crest rains down, with no synchronized cutoff.
        float release=3.85+.75*seed;
        if(letter<.5&&seed<.075)release=1.1+seed*36.;
        float fall=max(0.,age-release);
        vec3 p=target*(1.-drag);
        p.xy+=vec2(sin(phase),cos(phase))*(t*drag*.68+.002*sin(t*3.+phase));
        p.x+=(.07*sin(phase)+.04)*fall;
        p.y-=.001*t*t+(.19+.14*seed)*fall*fall;
        float light=smoothstep(.14,.78,t)*(1.-smoothstep(.04,1.05,fall));
        float pulse=.5+.5*sin(phase+(8.+11.*seed)*t);
        float flare=pow(pulse,8.)*smoothstep(.75,1.,seed);
        vec3 red=mix(vec3(1.,.08,.105),vec3(1.,.29,.055),seed);
        vec3 gold=mix(vec3(1.,.55,.14),vec3(1.,.93,.62),seed);
        vec3 tint=mix(red,gold,max(letter,smoothstep(.0,.75,fall)));
        float wave=age-.53-.81*r;
        float flash=exp(-22.*wave*wave);
        colorSpark=mix(tint,vec3(1.,.8,.4),.65*flare+.55*flash)
          *light*sqrt(ink)*(.56+.64*pulse+flare+flash);
        uvSpark=position.xy;
        float size=.014+.003*letter+.011*flare;
        vec4 eye=modelViewMatrix*vec4(p,1.);
        eye.xy+=position.xy*size*length(modelViewMatrix[0].xyz);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float strength;
      varying vec2 uvSpark;
      varying vec3 colorSpark;
      void main(){
        float r=dot(uvSpark,uvSpark);
        gl_FragColor=vec4(colorSpark*strength*(1.4*exp(-25.*r)+.17*exp(-5.*r)),1.);
      }`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.name='广东工业大学 · 校徽烟花'
  mesh.renderOrder=11
  mesh.frustumCulled=false
  mesh.visible=false
  return mesh
}
