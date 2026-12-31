import * as T from 'three'
import {paint} from './materials.js'
import {northField} from './skydive.js'
import {createSkydiveModels} from './skydiveModels.js'

function targetArt(c){
  c.translate(512,512);c.scale(42,42)
  const circle=(r,color)=>{
    c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
  }
  circle(10.15,'#fff')
  circle(10,'#e93e31')
  circle(5,'#fff9e8')
  circle(3,'#e93e31')
  circle(1,'#ffda54')
  c.fillStyle='#fff';c.textAlign='center';c.font='bold 1px Arial'
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/2)
    c.fillRect(-.085,9,.17,2.8)
    c.fillText('10 m',0,-7.15)
    c.fillRect(-1.22,-10.1,2.44,.12)
    for(let j=0;j<8;j++){
      c.rotate(Math.PI/16)
      c.fillRect(-.08,9.52,.16,.45)
    }
    c.rotate(-Math.PI/2)
  }
}

// Wisps slide past below the plane. Leave a break in the cloud deck over
// the flight path, with denser banks over the distant edges of the map.
function cloudDeck(noise,horizon,course){
  const [x0,x1,z0,z1]=course.bounds
  const center=new T.Vector2((x0+x1)/2,(z0+z1)/2)
  const extent=new T.Vector2((x1-x0)/2,(z1-z0)/2)
  const uniforms={center:{value:center},extent:{value:extent},noiseMap:{value:noise},mist:{value:horizon},age:{value:0},amount:{value:1}}
  const layer=new T.Mesh(new T.PlaneGeometry(12000,12000),new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 at;
      void main(){
        vec4 cloud=modelMatrix*vec4(position,1.);
        at=cloud.xz;
        gl_Position=projectionMatrix*viewMatrix*cloud;
      }`,
    fragmentShader:`
      varying vec2 at;
      uniform sampler2D noiseMap;
      uniform vec3 mist;
      uniform vec2 center,extent;
      uniform float age,amount;
      void main(){
        vec2 uv=(at+vec2(age*3.,age))/vec2(1100.,820.);
        float n=texture2D(noiseMap,uv).r*.74+texture2D(noiseMap,uv*3.1).r*.26;
        float edge=length((at-center)/extent);
        float bank=smoothstep(.62,1.32,edge);
        float alpha=smoothstep(.66,1.04,n+bank*.51);
        float light=.91+.4*smoothstep(.24,.76,n);
        gl_FragColor=vec4(mist*light,amount*mix(.05*alpha,.23+.7*alpha,bank));
        #include <colorspace_fragment>
      }`
  }))
  layer.rotation.x=-Math.PI/2
  layer.position.set(center.x,Math.min(275,course.route.altitude*.54),center.y)
  return layer
}

export function skydiveScene(scene,noise,course=northField){
  const {bullseye,route,heading}=course
  const {plane,jumper,animate}=createSkydiveModels()
  const actors=new T.Group(),marks=new T.Group()
  actors.userData.skipFlightCollision=marks.userData.skipFlightCollision=true
  actors.add(plane,jumper)
  scene.add(marks)
  const target=new T.Mesh(new T.PlaneGeometry(1024/42,1024/42),
    new T.MeshBasicMaterial({map:paint(1024,1024,targetArt),alphaTest:.25,polygonOffset:true,polygonOffsetFactor:-2}))
  target.rotation.x=-Math.PI/2
  target.position.set(bullseye.x,bullseye.y+.025,bullseye.z)
  const shadow=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshBasicMaterial({
    color:0x101f32,transparent:true,depthWrite:false}))
  shadow.rotation.x=-Math.PI/2
  const clouds=cloudDeck(noise,scene.fog.color,course)
  const cloudY=clouds.position.y
  marks.add(target,shadow,clouds)
  return function update(s,parent){
    marks.visible=actors.visible=!!s
    if(!s)return
    if(actors.parent!==parent)parent.add(actors)
    clouds.visible=s.y>cloudY+85
    clouds.material.uniforms.amount.value=T.MathUtils.smoothstep(s.y,cloudY+85,Math.min(route.altitude,cloudY+295))
    clouds.material.uniforms.age.value=s.time
    const aboard=s.phase==='plane'
    plane.visible=aboard||s.time-s.exitTime<2
    if(plane.visible){
      const along=aboard?0:route.speed*(s.time-s.exitTime)
      plane.position.set(aboard?s.x:s.exitX-along*Math.sin(heading),route.altitude,
        aboard?s.z:s.exitZ-along*Math.cos(heading))
      plane.rotation.y=heading
    }
    jumper.visible=!aboard
    jumper.position.set(s.x,s.y,s.z)
    jumper.rotation.y=s.yaw
    shadow.visible=s.y<45&&Math.abs(s.x-bullseye.x)<24&&Math.abs(s.z-bullseye.z)<39
    if(shadow.visible){
      shadow.position.set(s.x,bullseye.y+.05,s.z)
      const size=.43+Math.min(1,s.y/7)*1.18
      shadow.scale.set(size,size*.77,1)
      shadow.material.opacity=.38*(1-s.y/45)
    }
    animate(s)
  }
}
