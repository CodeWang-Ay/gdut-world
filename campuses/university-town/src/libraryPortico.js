import * as T from 'three'
import {readingRoomShader} from './libraryWindows.js'

// In the library's local frame, v = 0 is the front edge of the stair landing.
// The reading-room window turns outwards to meet the lower right wing.
const left=-14,corner=13.45,face=-.575,recess=-3.95,ledge=9.3,head=12.56

function porticoWindows({group,south,back,deck,night,noise,rooms,b,trim}){
  const mat=new T.MeshBasicMaterial()
  mat.onBeforeCompile=shader=>{
    shader.uniforms.libraryNight=night
    shader.uniforms.mist={value:noise}
    Object.assign(shader.uniforms,rooms)
    shader.vertexShader='varying vec3 pane,eye,localEye;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec4 local=instanceMatrix*vec4(position,1.);
      pane=local.xyz;
      eye=(modelMatrix*local).xyz-cameraPosition;
      localEye=eye*mat3(modelMatrix);
    `)
    shader.fragmentShader='uniform sampler2D mist; uniform float libraryNight; varying vec3 pane,eye,localEye;\n'+readingRoomShader+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float u=pane.x+max(0.,pane.z-${south+recess});
      bool lobby=pane.y<${ledge};
      float h=(pane.y-(lobby?${deck+.12}:${ledge}))/${head-ledge};
      vec3 view=normalize(eye);
      // A single reflection across the metal divisions, with the distant
      // treeline moving more quickly than the sky as the viewer approaches.
      vec2 q=vec2(u*.033+view.z*.52,h*.18-view.y*.34);
      float haze=texture2D(mist,q).r;
      float tree=texture2D(mist,q*2.1).r;
      float ridge=h+.52*(tree-.5)-view.y*.6+.14*(texture2D(mist,q*8.).r-.5);
      float sky=smoothstep(.29,.39,ridge);
      float shade=.34+.66*smoothstep(0.,.48,1.-h);
      vec3 glass=mix(vec3(.006,.017,.022),vec3(.049,.094,.14),sky)*shade*(.44+1.07*haze);
      bool gallery=!lobby&&pane.x<${left}.;
      if(gallery)glass=diffuseColor.rgb*vec3(.0052,.0106,.0162);
      if(lobby)glass*=.3;
      diffuseColor.rgb=glass;
      if(libraryNight>.5){
        vec3 lit=readingRoom(pane,normalize(localEye),lobby?0.:1.,h);
        diffuseColor.rgb=glass*.32+lit*(gallery?.78:1.04);
      }
    `)
  }
  const panels=new T.InstancedMesh(new T.BoxGeometry(),mat,7)
  panels.name='图书馆 · 门厅转角格窗'
  const y=(ledge+head)/2,h=head-ledge
  panels.setMatrixAt(0,new T.Matrix4().makeScale(corner-left,h,.12)
    .setPosition((left+corner)/2,y,south+recess-.06))
  panels.setMatrixAt(1,new T.Matrix4().makeScale(.12,h,face-recess)
    .setPosition(corner+.06,y,south+(face+recess)/2))
  // Recessed window behind the open rail over the left stair.
  panels.setMatrixAt(6,new T.Matrix4().makeScale(17,h,.12)
    .setPosition(-22.5,y,south+back+.34))
  group.add(panels)
  const metal=0x151f28
  for(const [a,b,n] of [[left,-6,6],[-6,6,9],[6,corner,6]]){
    for(let i=0;i<n;i++)trim(metal,a+i*(b-a)/n,y,recess,.065,h,.16)
  }
  for(let i=0;i<=3;i++)trim(metal,corner,y,recess+i*(face-recess)/3,.16,h,.065)
  for(const t of [0,.32,.65,1]){
    trim(metal,(left+corner)/2,ledge+h*t,recess,corner-left,.068,.17)
    trim(metal,corner,ledge+h*t,(recess+face)/2,.17,.068,face-recess)
  }
  // Fixed sidelights, clear of the door leaves and their handles.
  let index=2
  for(const u of [-26.8,-10,10,26.8]){
    const width=Math.abs(u)>20?6.2:5.8
    const v=back+.26
    panels.setMatrixAt(index++,new T.Matrix4().makeScale(width,h,.12)
      .setPosition(u,deck+.12+h/2,south+v-.06))
    for(let i=0;i<=5;i++)trim(0x3c494e,u+(i/5-.5)*width,deck+1.75,v,.066,h,.14)
    for(const y of [.12,1.5,3.38])b(0x455358,u,deck+y,v,width,.07,.14)
  }
}

// The atrium is lazy-loaded. Fade its bright interior into the deep shade
// of the threshold at plaza distances, before the interior is culled.
function doorShade(group,portals,z,deck,night){
  const mat=new T.MeshBasicMaterial({color:0x091621,transparent:true,depthWrite:false})
  const shade=new T.InstancedMesh(new T.PlaneGeometry(),mat,portals.length)
  shade.name='图书馆 · 门厅内阴影'
  portals.forEach(({a,left,right},i)=>{
    shade.setMatrixAt(i,new T.Matrix4().makeScale(right-left,3.23,1).setPosition(a,deck+1.61,z))
  })
  shade.raycast=()=>{}
  const eye=new T.Vector3()
  shade.onBeforeRender=(_,scene,camera)=>{
    group.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld))
    const d=eye.z-z
    const dark=T.MathUtils.lerp(.78,.15,night.value)
    mat.opacity=T.MathUtils.smoothstep(d,2,21)*T.MathUtils.lerp(dark,1,T.MathUtils.smoothstep(d,64,81))
  }
  group.add(shade)
}

export function libraryPortico(options){
  const {group,south,deck,back,night,b,trim,block,fence,lit,portals}=options
  porticoWindows(options)
  doorShade(group,portals,south+back+.08,deck,night)
  // The gallery behind the left stair sits further back than the three
  // glazed bays. Its front rail and its columns can be seen from the plaza.
  const rail=0x687982
  function gallery(a,end,v,edge){
    const w=end-a,u=(a+end)/2
    lit(0xa9a796,u,ledge-.22,(back+v)/2,w,.44,v-back)
    b(edge,u,ledge-.21,v,w,.42,.14)
    fence(u,w,v,ledge,rail,true)
    for(const d of [.6,1.86,3.12]){
      if(v-d<back)break
      trim(0x52616a,u,ledge-.49,v-d,w-.6,.094,.21)
      lit(0xfff4cd,u,ledge-.55,v-d,w-.68,.043,.155)
    }
  }
  gallery(-31,left,-5.28,0x787b77)
  gallery(left,corner,recess+.82,0x253643)
  for(let i=0;i<=10;i++)trim(0x34424a,-31+i*1.7,10.93,back+.41,.061,3.26,.09)
  for(const h of [.27,.52,.77,1.03])trim(rail,left,ledge+h,-4.205,.056,.055,2.15)
  b(0x233440,left,ledge-.21,-4.205,.14,.42,2.15)
  b(0x21303b,left,10.93,(back+recess)/2,.13,head-ledge,recess-back)
  // Secondary supports are on the upstairs landing only. Their centres
  // leave a clear approach to all three doors, including from either side.
  for(const x of [-29.35,-23.68,-14.95,14.95,23.68,29.35]){
    const top=x<0?head:9.14
    lit(0xb8b6ad,x,(deck+top)/2,-5.65,.89,top-deck,.89)
    block(x,-5.65,.89,.89,1)
  }
  for(const side of [-1,1]){
    const x=side*4.85
    lit(0xc5c2b9,x,(deck+ledge)/2,-5.3,.86,ledge-deck,.86)
    block(x,-5.3,.86,.86,1)
    lit(0xaaa999,side*12.62,deck+1.98,-5.78,.85,3.96,.85)
    block(side*12.62,-5.78,.85,.85,1)
    // Keep the opening below each inter-stair span clear all the way to
    // the cross aisle. The railings and beam returns frame the passage.
    b(0xe3e4df,side*10,deck-.44,-.04,7.84,.9,.26)
    for(const a of [6.62,13.35]){
      const u=side*a
      for(const h of [.35,.66,.98])trim(0xe3e4df,u,h,-3.4,.065,.055,6.5)
      for(let i=0;i<=4;i++)trim(0xe3e4df,u,.53,-.15-1.625*i,.065,.96,.065)
      block(u,-3.4,.08,6.5,0)
      b(0x9b9b90,u,3.99,-3.4,.24,.44,6.5)
    }
    for(const v of [-1.75,-4.35,-9.15]){
      trim(0x53636b,side*10,4.12,v,6.18,.13,.24)
      lit(0xfff4cd,side*10,4.035,v,6.11,.05,.18)
    }
  }
  for(const v of [-1.32,-3.25,-5.18]){
    for(const x of [18.2,26.7]){
      trim(0x53636b,x,9.075,v,7.26,.13,.23)
      lit(0xfff4cd,x,8.99,v,7.18,.05,.17)
    }
  }
}
