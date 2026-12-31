import {distantCampus} from './distance.js'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {buildTrees} from './trees.js'
import {parkingObstacles} from './campusHallKit.js'
import {buildProps} from './props.js'
import {boxKit,randomSource,stone} from './materials.js'

export {skyDome} from './campusSky.js'

// Project the actual architecture onto a thin, irregular film of rainwater.
function wetPaving(group,noise) {
  const base=Reflector.ReflectorShader
  const mirror=new Reflector(new T.PlaneGeometry(106,116),{
    textureWidth:768,textureHeight:488,multisample:0,clipBias:.0001,
    shader:{...base,
      vertexShader:'varying vec2 pos;\n'+base.vertexShader.replace('void main() {','void main() { pos=position.xy;'),
      fragmentShader:`
      uniform sampler2D tDiffuse;
      uniform sampler2D mist;
      varying vec2 pos;
      varying vec4 vUv;
      void main(){
        float n=texture2D(mist,pos*vec2(.016,.039)).r;
        float fine=texture2D(mist,pos*vec2(.39,.72)).r;
        float pool=smoothstep(.592,.641,n+fine*.073);
        vec2 uv=vUv.xy/vUv.w;
        uv+=vec2(.004,.012)*(fine-.5)*(1.2-pool*.98);
        vec3 reflected=texture2D(tDiffuse,uv).rgb;
        gl_FragColor=vec4(reflected*.91,.085+.44*pool);
        #include <colorspace_fragment>
      }`}
  })
  mirror.material.uniforms.mist={value:noise};mirror.material.transparent=true;mirror.material.depthWrite=false
  mirror.position.set(0,.006,58);mirror.rotation.x=-Math.PI/2;mirror.renderOrder=1
  group.add(mirror)
  return mirror
}

export function buildPlaza(group,noise) {
  const {box,done}=boxKit(group)
  const rnd=randomSource(832)
  const trees=[],shrubs=[],bikes=[],benches=[],lamps=[],colliders=[]
  const tile=stone('#c2beb4',10,.12); tile.repeat.set(106/9,116/9)
  const paving=new T.Mesh(new T.PlaneGeometry(106,116).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map:tile}))
  paving.receiveShadow=true; paving.position.z=58;group.add(paving)
  const mirror=wetPaving(group,noise)
  const granite='#7b8182'
  box('#759353',0,-.75,0,1400,.51,1400)
  for(const x of [-44,-32,-18,-6,6,18,32,44]) box(granite,x,.0025,58,.23,.005,116)
  for(let z=26;z<115;z+=14) {
    box(granite,0,.002,z,106,.004,.23)
    for(let i=0;i<4;i++) box('#929491',0,.001,z+.4+i*.24,106,.004,.11)
  }

  // Tree islands frame the pedestrian approach. The centre stays open to the steps.
  function island(x,z,h,w,d){
    box('#bebbb0',x,.2,z,w,.4,d)
    box('#705a44',x,.404,z,w-.39,.02,d-.39)
    trees.push({x,z,h,y:.41})
    for(let i=0;i<24;i++) {
      const a=i*Math.PI/12
      shrubs.push({x:x+Math.sin(a)*(w/2-.72),z:z+Math.cos(a)*(d/2-.72),h:.82+rnd()*.34,y:.41})
    }
    colliders.push([x-w/2,x+w/2,z-d/2,z+d/2])
  }
  for(const s of [-1,1]) island(s*12.1,s<0?69:70.8,s<0?15.4:16.1,5.5,7.5)
  for(const s of [-1,1]) island(s*26,52,13.4,6.6,7)
  for(const s of [-1,1]) {
    for(let i=0;i<16;i++) trees.push({x:s*(53+rnd()*7),z:-11+i*8.9,h:10+rnd()*9})
    for(let i=0;i<10;i++) trees.push({x:s*(65+rnd()*9),z:3+i*12,h:13+rnd()*9})
    for(let i=0;i<62;i++) shrubs.push({x:s*(53+rnd()),z:2*i,h:1.4+rnd()*.95})
    for(const z of [28,48,76,92]) lamps.push({x:s*(z===76?17:36),z,yaw:-s*Math.PI/2})
    benches.push({x:s*10.8,z:65.32+s*.9,yaw:Math.PI},{x:s*21.88,z:52,yaw:-s*Math.PI/2})
    for (const [n,base,z] of [[5,8.5,25.5],[7,31.1,23.7]]) for(let i=0;i<n;i++) {
      bikes.push({x:(base+.85*i)*s,z:z+rnd()*.7,yaw:1.1+rnd()*.55,blue:rnd()<.2})
    }
  }
  for(let i=0;i<11;i++) for(const s of [-1,1]) trees.push({x:s*(69+rnd()*6),z:-10-i*6,h:16+rnd()*6})
  for(let i=0;i<12;i++) trees.push({x:i*10-54,z:106+rnd()*4,h:12+rnd()*8})
  for(let i=0;i<6;i++) bikes.push({x:8.9+i*.88,z:63.9+rnd()*.7,yaw:1+rnd()*.3,blue:i===3})
  const bikeObstacle=parkingObstacles(group,'bike',colliders)
  for(const b of bikes) bikeObstacle([b.x-.33,b.x+.33,b.z-.87,b.z+.87])
  for(const a of [...lamps,...benches]) {
    const w=lamps.includes(a)?.24:Math.abs(Math.sin(a.yaw))>.5?.37:.95
    const d=lamps.includes(a)?.24:1.32-w
    colliders.push([a.x-w,a.x+w,a.z-d,a.z+d])
  }
  distantCampus(group)
  done()
  buildProps(group,{bikes,benches,lamps})
  buildTrees(group,trees,shrubs)
  return {mirror,benches,bikes,colliders}
}
