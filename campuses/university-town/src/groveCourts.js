import * as T from 'three'
import {groveBasket,groveVolley} from './westRoads.js'
import {hallKit} from './campusHallKit.js'
import {buildCourts} from './hoopsCourt.js'
import {grain,paint,randomSource} from './materials.js'

// Centre offsets, painted length and whether the long axis runs east–west.
export const practice=[[0,-18.5,28,true],[-8,12,26,false],[8,12,26,false]]
export const pitches=[[0,-11],[15,-11],[-15,11],[0,11],[15,11]]

function volleyballMap(c,w,h){
  c.fillStyle='#425ba3'
  c.fillRect(0,0,w,h)
  c.save()
  c.translate(w/2,h/2)
  c.scale(w/groveVolley[2],h/groveVolley[3])
  c.lineWidth=.09
  c.strokeStyle='#fffce7'
  for(const [x,z] of pitches){
    c.fillStyle='#6a83c9'
    c.fillRect(x-6.9,z-10.55,13.8,21.1)
    c.fillStyle='#e2b27b'
    c.fillRect(x-4.5,z-9,9,18)
    c.fillStyle='#efc997'
    c.fillRect(x-4.5,z-3,9,6)
    c.strokeRect(x-4.5,z-9,9,18)
    for(const offset of [-3,0,3]){
      c.beginPath();c.moveTo(x-4.5,z+offset);c.lineTo(x+4.5,z+offset);c.stroke()
    }
    for(const s of [-1,1])for(const t of [-1,1]){
      c.fillStyle=c.strokeStyle
      c.fillRect(x+s*4.5,z+t*9.22,.09,t*.22)
      for(let j=0;j<5;j++)c.fillRect(x+s*(4.7+j*.32),z+t*3,s*.16,.09)
    }
  }
  // Blue marked practice area at the short end of the western lane.
  c.strokeStyle='#adbfec';c.strokeRect(-21,-21,12,20)
  for(let j=1;j<4;j++)c.strokeRect(-21,-21,3*j,20)
  c.strokeRect(-21,-16,12,10)
  c.strokeRect(-21,-11,12,5)
  c.restore()
  grain(c,w,h,randomSource(771),19)
}

export function buildGroveCourts(scene){
  const k=hallKit(scene,'南亭门 · 林间球场',0,0)
  const [x,z,width,depth]=groveBasket
  const {blocked:basketball}=buildCourts(k.group,[{name:'grove',x,z,width,depth,practice}])
  const [vx,vz,w,d]=groveVolley
  const surface=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),
    new T.MeshLambertMaterial({map:typeof document==='undefined'?null:paint(1536,1408,volleyballMap),
      polygonOffset:true,polygonOffsetUnits:-2}))
  surface.position.set(vx,.046,vz)
  surface.name='排球场 · 蓝色缓冲区与五片场地'
  surface.receiveShadow=true
  k.group.add(surface)
  const grid=[]
  for(const [dx,dz] of pitches){
    const u=vx+dx,v=vz+dz
    for(const s of [-1,1]){
      k.cyl(0x263e56,u+s*5.45,1.35,v,.106,2.7,.106)
      k.cyl(0x2965a0,u+s*5.45,1,v,.24,2,.24)
      k.line(0xf3f0df,[u+s*4.5,1.48,v],[u+s*4.5,3.24,v],.026)
      for(let j=0;j<4;j++)k.cyl(0xdc4134,u+s*4.5,2.54+j*.2,v,.055,.1,.055)
    }
    for(const y of [1.48,2.48])k.box(0xfffef3,u,y,v,10.9,.059,.046)
    for(let i=-48;i<=48;i++)grid.push(u+i*.1,1.48,v,u+i*.1,2.48,v)
    for(let j=1;j<10;j++)grid.push(u-4.8,1.48+j*.1,v,u+4.8,1.48+j*.1,v)
    k.solid(u,v,11.14,.22)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(grid,3))
  const nets=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0x1c2d3b}))
  nets.name='排球网'
  k.group.add(nets)
  for(const [a,b,width,depth,name] of [groveBasket,groveVolley]){
    for(const s of [-1,1]){
      const u=a+s*(width/2-.8)
      for(const t of [-1,1]){
        const v=b+t*(depth/2-1)
        k.cyl(0x365663,u,3.95,v,.15,7.9,.15)
        k.box(0x405161,u,7.9,v,1.22,.19,.59)
        k.box(0xfff7da,u,7.79,v,1.16,.05,.53)
        k.solid(u,v,.22,.22)
      }
      const v=b+depth/2-.65
      k.box(0xb67f4c,a+6*s,.49,v,2.6,.1,.55)
      for(const t of [-1,1])k.box(0x414c50,a+6*s+t,.26,v,.1,.44,.41)
      k.solid(a+6*s,v,2.6,.55)
    }
    const u=a-11,v=b+depth/2-.45
    k.box(0x235756,u,1.4,v,3.1,.82,.09)
    k.sign(u,1.4,v+.05,3,.77,0,name,a===vx?'VOLLEYBALL':'BASKETBALL')
    for(const s of [-1,1])k.box(0x344748,u+s*1.3,.52,v,.08,1,.08)
    k.solid(u,v,3.1,.12)
  }
  k.finish()
  return (x,z,r=.235)=>x>435-r&&x<562+r&&z>575-r&&z<682+r&&(basketball(x,z,r)||k.blocked(x,z,r,0))
}
