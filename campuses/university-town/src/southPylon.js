import * as T from 'three'
import {Font} from 'three/addons/loaders/FontLoader.js'
import helvetiker from 'three/examples/fonts/helvetiker_bold.typeface.json' with {type:'json'}
import {hallKit} from './campusHallKit.js'
import {southPylon} from './campusGates.js'
import {onEmblemLoad} from './gdutEmblem.js'
import {grain,paint,randomSource} from './materials.js'
import {inscription} from './southInscription.js'

const {t,d,width,height,depth}=southPylon
const face=depth/2,sealY=height-.64,radius=.416
const english='GUANGDONG UNIVERSITY OF TECHNOLOGY'

// The same hand as the forecourt stone. Undo its perspective shear, then
// fit each character to the spacing on the narrow metal panel.
function calligraphy(){
  const outlines=inscription.match(/M[^Z]+Z/g).map(path=>path.slice(1,-1).split('L').map(pair=>{
    const [x,y]=pair.split(' ').map(Number)
    return new T.Vector2(x-.051*y,-y)
  }))
  const shapes=[]
  // First contour, centre height, width and height of 廣 東 工 業 大 學.
  const layout=[[0,6.33,.55,.81],[4,5.535,.426,.66],[12,4.95,.406,.435],
    [13,4.34,.446,.68],[17,3.65,.51,.49],[19,2.925,.44,.715]]
  for(const [i,[start,y,w,h]] of layout.entries()){
    const paths=outlines.slice(start,layout[i+1]?.[0])
    const bounds=new T.Box2().setFromPoints(paths.flat())
    const centre=bounds.getCenter(new T.Vector2())
    const scale=new T.Vector2(w,h).divide(bounds.getSize(new T.Vector2()))
    const offset=new T.Vector2(.116,y)
    for(const [j,points] of paths.entries()){
      for(const p of points)p.sub(centre).multiply(scale).add(offset)
      if(start+j===3||start+j===20)shapes.at(-1).holes.push(new T.Path(points))
      else shapes.push(new T.Shape(points))
    }
  }
  return shapes
}

// The raised strokes are much finer than a texel in the campus shadow map.
// Bake their contact shadows into the brushed face at the true letter positions.
function panelMap(labels){
  return paint(320,2048,(c,w,h)=>{
    const tint=c.createLinearGradient(0,0,w,h*.025)
    tint.addColorStop(0,'#28303c');tint.addColorStop(.66,'#364050');tint.addColorStop(1,'#424c5a')
    c.fillStyle=tint;c.fillRect(0,0,w,h)
    const rnd=randomSource(1217)
    for(let i=0;i<h;i++){
      c.fillStyle='rgba(211,222,238,'+rnd()*.031+')'
      c.fillRect(0,i,w,1)
    }
    grain(c,w,h,rnd,11)
    c.translate(w/2,h);c.scale(w/width,-h/height)
    c.fillStyle='#0c121cbb'
    c.shadowBlur=6;c.shadowColor='#05070bb8'
    c.beginPath();c.arc(.04,sealY-.1,radius,0,2*Math.PI);c.fill()
    for(const {shapes,x,y,angle,depth} of labels){
      c.save()
      c.translate(x+depth*.55,y-depth*1.18);c.rotate(angle)
      for(const shape of shapes){
        c.beginPath()
        for(const path of [shape,...shape.holes]){
          const [first,...rest]=path.getPoints(5)
          c.moveTo(first.x,first.y)
          for(const p of rest)c.lineTo(p.x,p.y)
          c.closePath()
        }
        c.fill('evenodd')
      }
      c.restore()
    }
  })
}

export function buildSouthPylon(parent){
  const k=hallKit(parent,'南门 · 校名立牌',t,d)
  const {group,out}=k
  group.rotation.y=Math.PI // The front faces out towards 外环西路.
  k.shadow(0,.074,0,3.1,1.95)
  out(0x44454a,0,.045,0,width+.07,.09,depth+.07)
  out(0xff5348,0,height/2,0,width-.072,height-.15,depth-.08)
  for(const side of [-1,1]){
    out(0x252c37,0,height/2,side*(face-.022),width,height,.044)
    out(0x181e27,0,height/2,side*(face-.059),width-.037,height-.074,.032)
  }
  k.finish()

  function add(name,geometry,material,x,y,z){
    const mesh=new T.Mesh(geometry,material)
    mesh.name=name
    mesh.position.set(x,y,z)
    mesh.receiveShadow=true
    group.add(mesh)
    return mesh
  }
  const labels=[
    {name:'广东工业大学',shapes:calligraphy(),x:0,y:0,angle:0,depth:.049},
    {name:english,shapes:new Font(helvetiker).generateShapes(english,.14),x:-.372,y:6.7,angle:-Math.PI/2,depth:.031}
  ]
  const map=typeof document==='undefined'?null:panelMap(labels)
  add('南门 · 深灰金属面板',new T.PlaneGeometry(width,height),
    new T.MeshPhongMaterial({map,color:map?0xffffff:0x303945,specular:0x252932,shininess:36}),0,height/2,face+.001)
  const gold=new T.MeshPhongMaterial({
    color:new T.Color(0xfff2d0).multiplyScalar(1.4),specular:0xffefc8,shininess:25,emissive:0x44351b
  })
  for(const {name,shapes,x,y,angle,depth} of labels){
    const letters=new T.ExtrudeGeometry(shapes,{
      depth,curveSegments:4,bevelSize:.0015,bevelThickness:.002,bevelSegments:1
    })
    add(name,letters,gold,x,y,face+.002).rotation.z=angle
  }

  const rim=new T.CylinderGeometry(radius,radius,.108,64).rotateX(Math.PI/2)
  add('南门 · 校徽红边',rim,new T.MeshPhongMaterial({color:0xcd312b}),0,sealY,face+.055)
  const badge=add('南门 · 校徽',new T.CircleGeometry(radius-.005,64),
    new T.MeshLambertMaterial(),0,sealY,face+.111)
  if(typeof Image!=='undefined'){
    // Leave the red backing visible until the image has decoded.
    badge.visible=false
    const texture=new T.Texture()
    texture.colorSpace=T.SRGBColorSpace
    texture.anisotropy=8
    badge.material.map=texture
    onEmblemLoad(image=>{
      texture.image=image
      texture.needsUpdate=true
      badge.visible=true
    })
  }
}
