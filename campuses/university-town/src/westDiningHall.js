import * as T from 'three'
import {hallKit,PI} from './campusHallKit.js'
import {buildSwitchback} from './hallSwitchback.js'
import {paint,randomSource} from './materials.js'
import {westDiningFloors} from './westDiningPlan.js'

const [base,top]=westDiningFloors
const rail=0x224946,brass=0xb1814e,ink=0x273538

// The perimeter runs clockwise, starting on the east jamb of the north
// entrance. Slabs, curved glazing and spandrels use the same chord ends.
export function perimeter({north,south,w,corner:r=0}){
  const a=w/2
  const path=[[2.3,north],[a,north],[a,south-r]]
  if(r){
    for(const side of [1,-1]){
      for(let i=side>0?1:0;i<=10;i++){
        const theta=(i+(side<0?10:0))*PI/20
        path.push([side*(a-r)+r*Math.cos(theta),south-r+r*Math.sin(theta)])
      }
    }
  }else path.push([-a,south])
  path.push([-a,north],[-2.3,north])
  return path
}

function tiles(third,level){
  if(typeof document==='undefined')return null
  const rand=randomSource(739)
  const patterned=!third&&level
  return paint(512,512,c=>{
    const size=patterned?64:128
    for(let i=0;i<512;i+=size)for(let j=0;j<512;j+=size){
      c.fillStyle=third?'#dcd6c9':level?'#f3efea':'#e5d9c9'
      c.fillRect(i,j,size,size)
      c.fillStyle='rgba(96,76,63,'+rand()*.045+')'
      c.fillRect(i,j,size,size)
      c.lineWidth=patterned?.65:1.2
      c.strokeStyle=patterned?'#d5d0ca':'#c2b9ad'
      c.strokeRect(i,j,size,size)
      if(patterned){
        c.fillStyle='#342f2e'
        for(const [x,z] of [[i,j],[i+size,j],[i,j+size],[i+size,j+size]]){
          const dx=x===i?1:-1,dz=z===j?1:-1
          c.beginPath();c.moveTo(x,z);c.lineTo(x+dx*9,z)
          c.quadraticCurveTo(x+dx*.8,z+dz*.8,x,z+dz*9)
          c.fill()
        }
      }
    }
  })
}

function slabs(group,p){
  const s=p.stair,third=!!p.corner
  const loop=points=>points.map(([x,z])=>new T.Vector2(x,-z))
  for(let i=0;i<3;i++){
    const shape=new T.Shape(loop(perimeter(p))),a=s.w/2
    if(i===1)shape.holes.push(new T.Path(loop([[-a,-s.foot],[a,-s.foot],[a,-s.z],[-a,-s.z]])))
    const y=base+i*p.floorHeight
    const slab=new T.ExtrudeGeometry(shape,{depth:.22,bevelEnabled:false}).rotateX(-PI/2)
    const color=i===0?0x918579:third?(i===1?0x33363e:0xbfb7a9):0xfff9f0
    const soffit=new T.Mesh(slab,new T.MeshBasicMaterial({color}))
    soffit.name=p.title+(i?' · '+i+'F 顶板':' · 基座')
    soffit.position.y=y-.224;soffit.castShadow=true
    group.add(soffit)
    if(i===2)continue
    const geo=new T.ShapeGeometry(shape).rotateX(-PI/2)
    const uv=geo.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)/4,uv.getY(j)/4)
    const floor=new T.Mesh(geo,new T.MeshBasicMaterial({map:tiles(third,i)}))
    floor.position.y=y;floor.name=p.title+' · '+(i+1)+'F 地砖'
    group.add(floor)
  }
}

// Stair-local axes point west and north. Rotate the mesh exactly as the
// movement code rotates its samples, including the shared half landing.
function stairwell(parent,p){
  const k=hallKit(parent,p.title+' · 折返楼梯',0,0)
  k.group.rotation.y=PI
  const {box,line,sign}=k,s=p.stair
  const {w,foot,z,mid,bend,run,count}=s
  const metal=p.corner?rail:brass
  function guard(x,z,u,v,h,end=h){
    for(const y of [.15,.59,.99])line(y>.9?metal:ink,[x,h+y,z],[u,end+y,v],y>.9?.043:.018)
    const n=Math.ceil(Math.hypot(u-x,v-z)/.81)
    for(let i=0;i<=n;i++){
      const t=i/n,a=x+(u-x)*t,b=z+(v-z)*t,y=h+(end-h)*t
      line(ink,[a,y,b],[a,y+1,b],.026)
    }
  }
  buildSwitchback(k,s,guard)
  // Wall upstands enclose the otherwise exposed sides and the space below.
  for(const dir of [-1,1]){
    box(0xe3dacf,dir*(w/2+.055),(base+top)/2,(foot+z)/2,.12,top-base,foot-z)
    for(let i=0;i<count;i++){
      const h=mid-dir*(i+.5)*(top-mid)/count
      box(0xffe4aa,dir*w/4,h-.046,bend+(i+.5)*run/count+dir*(run/count/2+.003),w/2-.2,.028,.015)
    }
  }
  guard(-w/2,z,-w/2,foot,top)
  guard(-w/2,z,w/2,z,top)
  box(0xb89a79,0,(base+mid)/2,z,w,mid-base,.15)
  box(0xaf8e6d,-w/4,(base+top)/2,foot-.05,w/2,top-base,.09)
  const bg=p.corner?'#224946':'#985631'
  for(const [y,dir,label] of [[base,1,'↑  二楼餐厅'],[top,-1,'↓  一楼出口']]){
    box(metal,dir*.98,y+2.99,foot+.08,1.88,.49,.1)
    sign(dir*.98,y+2.99,foot+.138,1.85,.46,0,label,'',bg,'#fff8dd')
    for(const dx of [-.62,.62])line(ink,[dir*.98+dx,y+3.23,foot+.08],[dir*.98+dx,y+3.88,foot+.08],.012)
  }
  box(0x9a4435,-.97,top+.007,foot+1.03,1.83,.014,1.22)
  k.finish()
}

export function westDiningHall(parent,p){
  slabs(parent,p)
  stairwell(parent,p)
  const details=new T.Group()
  details.name=p.title+' · 近景'
  for(const [level,y] of westDiningFloors.entries()){
    const k=hallKit(details,p.title+' · '+(level+1)+'F 餐厅',0,0)
    p.room(k,level,y)
    k.finish()
  }
  const lod=new T.LOD()
  lod.addLevel(details,0)
  lod.addLevel(new T.Group(),98,.1)
  parent.add(lod)
  return details
}
