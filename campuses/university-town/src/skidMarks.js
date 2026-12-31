import * as T from 'three'
import {randomSource} from './materials.js'
import {onRing} from './ringDeck.js'

// A strip of scuffed rubber with soft shoulders and three worn grooves.
function tread(){
  const w=64,h=128,data=new Uint8Array(w*h*4).fill(255),random=randomSource(96)
  for(let x=0;x<w;x++){
    const edge=Math.min(1,x/7,(w-1-x)/7)
    const groove=Math.abs(x%16-8)<1.5&&x>10&&x<54
    const stripe=edge*(groove ? .37 : .84+.16*random())
    for(let y=0;y<h;y++){
      const notch=(y+Math.abs(x-32)*.65)%13<2
      data[(y*w+x)*4+3]=255*stripe*(.68+.32*random())*(notch ? .78 : 1)
    }
  }
  const map=new T.DataTexture(data,w,h)
  map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

// Both tyres share a bounded ring of quads in world space. Sampling in the
// physics loop keeps a curved skid smooth even on a slow display.
export function skidMarks(scene,tyreSurface){
  const capacity=1024,vertices=capacity*8
  const geometry=new T.BufferGeometry(),indices=[]
  const positions=new T.BufferAttribute(new Float32Array(vertices*3),3)
  const uv=new T.BufferAttribute(new Float32Array(vertices*2),2)
  const color=new T.BufferAttribute(new Uint8Array(vertices*4).fill(255),4,true)
  for(const [name,buffer] of Object.entries({position:positions,uv,color}))
    geometry.setAttribute(name,buffer.setUsage(T.DynamicDrawUsage))
  for(let i=0;i<vertices;i+=8)for(const a of [i,i+2])
    indices.push(a,a+1,a+4,a+4,a+1,a+5)
  geometry.setIndex(indices)
  geometry.setDrawRange(0,0)
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({
    color:0x101115,map:tread(),vertexColors:true,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  }))
  mesh.name='急刹轮胎印'
  mesh.frustumCulled=false
  mesh.visible=false
  scene.add(mesh)

  const born=new Float32Array(capacity),strength=new Float32Array(capacity*2)
  let clock=0,next=0,count=0,last=null
  function section(i,point,halfTrack){
    const {x,z,yaw,ground,distance,alpha}=point
    const sx=Math.sin(yaw),sz=Math.cos(yaw)
    for(let j=0;j<4;j++){
      const offset=(j<2?-halfTrack:halfTrack)+(j%2 ? .105 : -.105)
      const u=x+offset*sz,v=z-offset*sx
      // The upper ring has taller lane paint than ordinary streets.
      const y=tyreSurface(u,v,ground,0,0)+(onRing(u,v,ground) ? .072 : .005)
      positions.setXYZ(i+j,u,y,v)
      uv.setXY(i+j,j%2,distance/.52)
      color.setW(i+j,alpha)
    }
  }
  function sample(p,axle,amount){
    const {yaw,ground}=p
    const x=p.x+axle.z*Math.sin(yaw),z=p.z+axle.z*Math.cos(yaw)
    const travel=last?Math.hypot(x-last.x,z-last.z):0
    if(last&&travel<.09)return
    if(!last||travel>.5||Math.abs(ground-last.ground)>.35){
      last={x,z,yaw,ground,distance:0,alpha:0}
      return
    }
    const distance=last.distance+travel
    const alpha=amount*Math.min(1,distance/.48)*(.86+.09*Math.sin(distance*18))
    const end={x,z,yaw,ground,distance,alpha}
    section(next*8,last,axle.halfTrack)
    section(next*8+4,end,axle.halfTrack)
    born[next]=clock
    strength[next*2]=last.alpha
    strength[next*2+1]=alpha
    last=end
    next=(next+1)%capacity
    count=Math.min(capacity,count+1)
    geometry.setDrawRange(0,count*12)
    positions.needsUpdate=uv.needsUpdate=color.needsUpdate=true
    mesh.visible=true
  }
  function fade(dt){
    if(!count)return false
    clock+=dt
    let changed=false,visible=false
    for(let i=0;i<count;i++){
      const age=clock-born[i]
      if(age<18)visible=true
      if(age<=8||age>=18+dt)continue
      const opacity=1-T.MathUtils.smoothstep(age,8,18)
      for(let j=0;j<8;j++)color.setW(i*8+j,strength[i*2+(j>>2)]*opacity)
      changed=true
    }
    if(changed)color.needsUpdate=true
    if(!visible){
      mesh.visible=false
      geometry.setDrawRange(0,0)
      next=count=clock=0
    }
    return changed
  }
  return {sample,fade,end(){last=null}}
}
