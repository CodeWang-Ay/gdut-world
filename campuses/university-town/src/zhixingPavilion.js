import * as T from 'three'
import {buildPavilionGarden} from './zhixingGarden.js'
import {pavilion,toGarden,gardenHeight,nearPavilion} from './zhixingPlan.js'
import {hallKit} from './campusHallKit.js'
import {onPromenade,promenadeLevel} from './shorePromenade.js'

export {nearPavilion}
const {x:X,z:Z,yaw,turn,rise}=pavilion
const faces=Array.from({length:6},(_,i)=>{
  const angle=i*Math.PI/3,c=Math.cos(angle),s=Math.sin(angle)
  return {angle,c,s,open:i%3===0,at:(x,y,z)=>[x*c+z*s,y,z*c-x*s]}
})
const apothem=Math.sqrt(3)/2
export function pavilionSurface(x,z,r=0){
  if(!nearPavilion(x,z,43))return onPromenade(x,z)?promenadeLevel(x,z):0
  if(x>=1106&&Math.abs(z-1079)<=2)return 0
  const [a,b]=toGarden(x,z)
  if(Math.hypot(a,b)>5+r)return gardenHeight(a,b)||(onPromenade(x,z)?promenadeLevel(x,z):0)
  const u=a*Math.cos(turn)-b*Math.sin(turn),v=a*Math.sin(turn)+b*Math.cos(turn)
  let edge=0
  for(const {c,s,open} of faces){
    const side=Math.abs(u*c-v*s),depth=u*s+v*c
    edge=Math.max(edge,depth)
    if(!open&&Math.abs(depth-2.6*apothem)<.18+r&&side<1.3+r)return null
  }
  if(edge<=2.85*apothem)return rise+.51
  if(Math.abs(u)<1.12&&Math.abs(v)<3.49)return rise+(Math.abs(v)<2.98?.36:.21)
  return edge<=4.8*apothem?rise+.06:gardenHeight(a,b)
}

function tiledRoof(k){
  const vertices=[],colors=[]
  // Six concave slopes with progressively higher corners and rolled tile ends.
  for(const {at} of faces){
    const point=(t,u)=>at(1.94*t*u,4.68+2.43*(1-t)**1.85+.54*t**4*u**4,3.88*apothem*t)
    for(let j=0;j<=22;j++){
      const u=j/11-1,edge=j===0||j===22
      for(let i=0;i<10;i++){
        const t=i/10,h=(i+1)/10,a=point(t,u),b=point(h,u)
        if(j<22){
          const d=point(t,u+1/11),e=point(h,u+1/11)
          vertices.push(...a,...b,...e,...a,...e,...d)
          const color=new T.Color(j%2?0xd97829:0xe88832)
          for(let n=0;n<6;n++)colors.push(color.r,color.g,color.b)
        }
        if(j!==22)k.line(edge?0xffc46a:0xffad4c,a,b,edge?.092:.044*h)
      }
      const end=point(1,u)
      k.ell(0xffc254,...end,.135,.16,.159)
      k.ell(0xaf1810,end[0]*.982,end[1]-.115,end[2]*.982,.17,.165,.18)
      if(j<22)k.line(0xb74b19,end,point(1,u+1/11),.085)
      if(j===0){
        const tip=at(-2.06,5.37,3.568)
        k.line(0xffbd60,end,tip,.081)
        k.line(0xffcb76,tip,at(-2.13,5.64,3.69),.053)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const roof=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  roof.castShadow=true
  k.group.add(roof)
  for(let i=0;i<4;i++)k.cyl(0xe99a32,0,7.1+i*.115,0,.54-i*.08,.13,.54-i*.08)
  k.ell(0xffb635,0,7.65,0,.42,.45,.42)
}

export function buildPavilion(scene){
  const k=hallKit(scene,'知行亭',X,Z)
  const blocked=buildPavilionGarden(scene)
  k.group.rotation.y=yaw+turn
  k.group.position.y=rise
  const stone=0xf4f1e9,red=0xe31b19,gold=0xf5b548
  function plinth(radius,top,color){
    const mesh=new T.Mesh(new T.CylinderGeometry(radius,radius,top+.24,6,1,false,Math.PI/6),new T.MeshLambertMaterial({color}))
    mesh.position.y=(top-.24)/2
    mesh.receiveShadow=true
    k.group.add(mesh)
  }
  plinth(4.8,.06,0xf3efe8)
  plinth(2.85,.51,stone)
  k.shadow(0,.518,0,7,7)
  for(const {angle,at,open} of faces){
    const d=2.6*apothem
    const bar=(color,y,w,h,z,depth)=>k.out(color,...at(0,y,z),w,h,depth,angle)
    k.column(stone,...at(-1.3,.66,d),.56,.3,.56)
    k.column(red,...at(-1.3,2.55,d),.39,3.56,.39)
    for(const y of [.84,3.97,4.15])k.cyl(gold,...at(-1.3,y,d),.426,.066,.426)
    bar(0x961914,4.2,2.72,.34,d,.32)
    bar(gold,4.07,2.64,.04,d+.17,.036)
    for(let i=0;i<3;i++)k.out(red,...at(-1.3,4.32+i*.15,d),.56+i*.22,.16,.52+i*.22,angle)
    for(let i=-4;i<=4;i++)k.line(0x982716,at(i*.31,4.33,d),at(i*.455,4.62+.47*(i/4)**4,3.32),.069)
    if(open){
      bar(stone,.135,2.24,.15,3.22,.54)
      bar(stone,.285,2.24,.15,2.72,.52)
      bar(gold,3.93,1.94,.57,d+.21,.105)
      k.sign(...at(0,3.93,d+.268),1.87,.5,angle,'知 行 亭','','#321917','#ffda79')
    }else{
      bar(stone,.94,2.54,.13,d-.09,.42)
      bar(stone,1.47,2.54,.11,d,.16)
      for(let i=-5;i<=5;i++)k.out(stone,...at(i*.2,1.21,d),.066,.47,.08,angle)
      for(const x of [-.88,.88])k.out(stone,...at(x,.71,d),.15,.4,.32,angle)
    }
  }
  tiledRoof(k)
  k.finish()
  return blocked
}
