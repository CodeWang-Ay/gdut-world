import * as T from 'three'
import {randomSource} from './materials.js'
import {hallKit} from './campusHallKit.js'
import {DEPTH} from './galleries.js'
import {buildingRoomAt,FLOORS,STOREY} from './eastPaths.js'
import {isSplitDorm,northBayLimit,splitBays} from './eastDirectory.js'
import {westLayouts} from './westDirectory.js'

// hallKit normally labels unlit props as indoor furniture. Here the same
// batch holds roofs and railings, which should follow the outdoor sky tint.
export function dormExterior(...args){
  const kit=hallKit(...args)
  return {...kit,finish(){
    kit.finish()
    for(const mesh of kit.group.children){
      if(mesh.isInstancedMesh&&mesh.material.isMeshBasicMaterial&&mesh.geometry.type==='BoxGeometry')
        mesh.name=kit.group.name+' · 室外构件'
    }
  }}
}

// Distant buildings use a single strip of glass for each row. Mark those
// instances in place, preserving the batch and its original daytime colours.
export function dormOutline(parent,name,x,z){
  const kit=dormExterior(parent,name,x,z),parts=[]
  const box=kind=>(...args)=>{
    parts.push(kind)
    kit.out(...args)
  }
  return {...kit,out:box(0),glass:box(2),finish(){
    kit.finish()
    const mesh=kit.group.getObjectByName(name+' · 建筑')
    mesh.geometry.setAttribute('dormPanel',new T.InstancedBufferAttribute(new Uint8Array(parts),1))
  }}
}

// One texel per bay, in building space. Both levels of detail use the same
// room map, even across mirrored courts, half-bay offsets and bridge gaps.
export function dormLighting(building,night){
  const limit=westLayouts.get(building)?.limit??northBayLimit(building)??(isSplitDorm(building)?splitBays.at(-1):7)
  const width=2*limit+1,rows=2*(FLOORS-1)
  const data=new Uint8Array(width*rows*4),offsets=new Map()
  const rnd=randomSource([...building].reduce((seed,c)=>Math.imul(seed,31)+c.charCodeAt(0),8532))
  let lit=0
  for(let row=0;row<rows;row++){
    const ground=(row%(FLOORS-1)+1)*STOREY,z=row<FLOORS-1?1:DEPTH-1
    const rooms=[]
    for(let j=0;j<width;j++){
      const bay=buildingRoomAt({building,x:(j-limit)*4.7,z,ground})
      if(!bay)continue
      const i=(row*width+j)*4
      offsets.set(bay.number,i)
      // R: night switch, G: warmth, B: intensity, A: daytime switch.
      data.set([0,rnd()*255,rnd()*255,255],i)
      const home=building==='东八'&&bay.number===532
      rooms.push({i,rank:home?-1:rnd()})
    }
    rooms.sort((a,b)=>a.rank-b.rank)
    const target=Math.round(offsets.size*2/3)
    for(let j=0;j<target-lit;j++)data[rooms[j].i]=255
    lit=target
  }
  const map=new T.DataTexture(data,width,rows)
  map.needsUpdate=true
  function lightOn(number){
    const i=offsets.get(number)
    return i===undefined||data[i+(night.value?0:3)]!==0
  }
  function setLight(number,on){
    const i=offsets.get(number)
    if(i===undefined)return
    data[i]=data[i+3]=on?255:0
    map.needsUpdate=true
  }
  function bind(group){
    group.traverse(mesh=>{
      if(!mesh.geometry?.hasAttribute('dormPanel'))return
      // Cloned shells share their geometry, but each address has its own map.
      mesh.material=new DormPanelMaterial().copy(mesh.material)
      mesh.material.dormLights={value:map}
      mesh.material.dormNight=night
    })
  }
  return {bind,lightOn,setLight}
}

// Keep the hook on the prototype. The standalone exporter treats a Lambert
// material with its own compile hook as the library's mirrored curtain wall.
class DormPanelMaterial extends T.MeshLambertMaterial {
  onBeforeCompile(shader){
    shader.uniforms.dormLights=this.dormLights
    shader.uniforms.dormNight=this.dormNight
    shader.vertexShader='attribute float dormPanel; varying vec4 dormSurface;\n'+
      shader.vertexShader.replace('#include <project_vertex>',`
        dormSurface=vec4((instanceMatrix*vec4(transformed,1.)).xyz,dormPanel);
        #include <project_vertex>
      `)
    shader.fragmentShader='uniform sampler2D dormLights; uniform float dormNight; varying vec4 dormSurface;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',lighting+'\n#include <opaque_fragment>')
  }
}

const lighting=`
  if(dormNight>.5&&dormSurface.w>.5){
    float width=float(textureSize(dormLights,0).x);
    float across=clamp(dormSurface.x/4.7+.5*width,0.,width-.001);
    float level=dormSurface.y/${STOREY};
    float row=clamp(floor(level)-1.,0.,${FLOORS-2}.)+step(${DEPTH/2},dormSurface.z)*${FLOORS-1}.;
    vec3 lamp=texelFetch(dormLights,ivec2(floor(across),row),0).rgb;
    float x=(fract(across)-.5)*4.7;
    float h=fract(level)*${STOREY};
    vec3 glow=mix(vec3(1.,.81,.58),vec3(1.,.61,.29),lamp.g)*(.36+.33*lamp.b)*lamp.r;
    // A soft falloff below the transom and one slightly shaded curtain.
    float shade=.52+.48*smoothstep(.8,2.1,h);
    shade*=1.-.26*smoothstep(.49,.99,(x-.32)*sign(lamp.g-.5));
    if(dormSurface.w>2.5){
      // Borrowed light on the balcony stops short of the inner corridor.
      float depth=min(dormSurface.z,${DEPTH}-dormSurface.z);
      shade=.16*(1.-smoothstep(.05,1.65,abs(depth-1.59)));
    }else if(dormSurface.w>1.5){
      // Reinstate the opening, three sashes and door on the distant strip.
      float pane=1.-smoothstep(1.14,1.24,abs(x-.32));
      pane*=1.-smoothstep(.6,.74,abs(h-1.49));
      pane*=.46+.54*smoothstep(.018,.065,abs(abs(x-.32)-.395));
      float door=(1.-smoothstep(.3,.39,abs(x+1.48)))*(1.-smoothstep(.4,.49,abs(h-1.71)));
      shade=.07+shade*max(pane,door);
    }
    outgoingLight+=glow*shade;
  }
`
