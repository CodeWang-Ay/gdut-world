import * as T from 'three'
import {paint,randomSource} from './materials.js'

// One distant cutout per flowering tip, at the exact centre of the 3D
// cluster. The darker, less open heads show the tubes from underneath.
function flowerAtlas(){
  const rnd=randomSource(49582)
  const map=paint(768,768,c=>{
    c.fillStyle='rgba(251,98,154,.02)'
    c.fillRect(0,0,768,768)
    for(let tile=0;tile<9;tile++){
      c.setTransform(1,0,0,1,128+256*(tile%3),128+256*Math.floor(tile/3))
      const under=tile%3===2,side=tile%3===1
      const count=under?11:side?18:23
      for(let i=0;i<count;i++){
        const a=i*2.4+.99*rnd(),dist=(.56+.47*rnd())*Math.sqrt(1-i/(count+1))
        const r=under?71+21*rnd():dist*96,opening=under?.13+.21*rnd():1-dist*dist*.84
        c.save()
        c.rotate(a)
        const grad=c.createLinearGradient(0,0,0,r)
        grad.addColorStop(0,'#461128')
        grad.addColorStop(.69,'#d83d52')
        grad.addColorStop(1,'#ff988b')
        c.fillStyle=grad
        c.beginPath()
        c.moveTo(-3,0)
        c.lineTo(-11,r)
        c.lineTo(11,r)
        c.lineTo(3,0)
        c.fill()
        c.translate(0,r)
        c.scale(.78+.37*rnd(),opening)
        c.rotate(6*rnd())
        const light=(!side||Math.cos(a)>0)&&rnd()<.61
        const petal=c.createRadialGradient(0,0,4,0,0,31)
        petal.addColorStop(0,'#ffae39')
        petal.addColorStop(.26,light?'#e72e64':'#991940')
        petal.addColorStop(.85,light?'#ffadc8':'#fb5089')
        petal.addColorStop(1,'#ffdaeb')
        c.fillStyle=petal
        for(let j=0;j<5;j++){
          c.rotate(2*Math.PI/5)
          c.beginPath()
          c.moveTo(-3,0)
          c.bezierCurveTo(-5,11,-22,13,-14,26)
          c.quadraticCurveTo(-7,34,1,28+5*rnd())
          c.bezierCurveTo(13,33,20,21,13,16)
          c.lineTo(2,0)
          c.fill()
        }
        c.fillStyle=rnd()<.52?'#ffcb51':'#ef7e36'
        c.beginPath()
        c.arc(0,0,6,0,Math.PI*2)
        c.fill()
        c.restore()
      }
    }
  })
  map.anisotropy=2
  return map
}

export function buildDistantBlooms(group,flowers,night){
  const map=flowerAtlas()
  const material=new T.MeshLambertMaterial({map,alphaTest:.35})
  material.shadowSide=T.DoubleSide
  const geo=new T.PlaneGeometry()
  const mesh=new T.InstancedMesh(geo,material,flowers.length)
  const uv=new T.InstancedBufferAttribute(new Float32Array(flowers.length*4),4)
  geo.setAttribute('headUV',uv)
  const mat=new T.Matrix4(),color=new T.Color()
  flowers.forEach(({p,size,light,tint,seed},i)=>{
    const tile=size<.2?2+3*(seed%3):3*(seed%3)+(seed%5===0?2:seed%2)
    uv.setXYZW(i,tile%3,Math.floor(tile/3),Math.cos(seed),Math.sin(seed))
    mesh.setMatrixAt(i,mat.makeScale(size,size,size).setPosition(p))
    mesh.setColorAt(i,color.copy(tint).multiplyScalar(light))
  })
  const eye={value:new T.Vector3()},cutoff={value:0}
  // The depth pass faces the sun and always includes every flower. Its
  // cached shadow stays put when the player steps across the detail radius.
  function orient(shader,depth){
    shader.uniforms.groveEye=eye
    shader.uniforms.groveRange=cutoff
    shader.vertexShader=`
      attribute vec4 headUV;
      uniform vec3 groveEye;
      uniform float groveRange;
    `+shader.vertexShader
      .replace('#include <uv_vertex>',`#include <uv_vertex>
        vMapUv=(uv+headUV.xy)/3.;
      `)
      .replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(headUV.z,.6,headUV.w));')
      .replace('#include <begin_vertex>',`
        vec2 turn=mat2(headUV.z,headUV.w,-headUV.w,headUV.z)*position.xy;
        vec3 transformed=transpose(mat3(viewMatrix))*vec3(turn,0.);
        ${depth?'':'if(distance(instanceMatrix[3].xyz,groveEye)<=groveRange)transformed=vec3(0.);'}
      `)
  }
  material.onBeforeCompile=shader=>orient(shader,false)
  mesh.customDepthMaterial=new T.MeshDepthMaterial({map,alphaTest:.35,depthPacking:T.RGBADepthPacking})
  mesh.customDepthMaterial.onBeforeCompile=shader=>orient(shader,true)
  mesh.name='教六 · 紫花风铃木树冠 · 远景花球'
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
  return (camera,range)=>{
    eye.value.copy(camera)
    cutoff.value=range
    material.color.setScalar(1.27+.17*(night?.value??0))
  }
}
