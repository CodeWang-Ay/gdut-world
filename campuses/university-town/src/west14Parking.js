import * as T from 'three'
import {hallKit} from './campusHallKit.js'
import {randomSource} from './materials.js'
import {buildProps} from './props.js'

// Leave an approach to each of the two stair screens and the centre doors.
const bays=[[58,72.8],[76.2,88],[96,107.8],[111.2,126]]
const coneXs=bays.flatMap(([lo,hi])=>[lo+.45,hi-.45])
const centre=92,kerb=204.95

function trafficCones(group){
  // Flat colour per triangle keeps the reflective bands crisp at a distance.
  const shape=new T.CylinderGeometry(.034,.155,.61,10,7).toNonIndexed()
  const pos=shape.attributes.position,colors=[]
  const white=new T.Color(0xfff8ee),red=new T.Color(0xd64a36)
  for(let i=0;i<pos.count;i+=3){
    const y=(pos.getY(i)+pos.getY(i+1)+pos.getY(i+2))/3
    const color=Math.floor((y+.305)*7/.61)%2===1&&y<.30?white:red
    for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b)
  }
  shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const cones=new T.InstancedMesh(shape,new T.MeshLambertMaterial({vertexColors:true}),coneXs.length)
  cones.name='西十四 · 停车区路锥'
  coneXs.forEach((x,i)=>cones.setMatrixAt(i,new T.Matrix4().makeTranslation(x,.365,206.48)))
  group.add(cones)
}

export function buildWest14Parking(scene){
  const k=hallKit(scene,'西十四 · 临街单车停车区',0,0)
  k.out(0xbdb7aa,centre,.01,205.355,70,.02,4.69)
  for(let x=59;x<127;x+=2)k.out(0xaca699,x,.021,205.355,.016,.002,4.69)
  for(const x of coneXs)k.out(0x393f41,x,.04,206.48,.39,.04,.39)
  const bikes=[],random=randomSource(14205)
  for(const [lo,hi] of bays){
    for(const z of [203.79,206.11])k.out(0xf4c453,(lo+hi)/2,.023,z,hi-lo,.006,.065)
    for(const x of [lo,hi])k.out(0xf4c453,x,.023,kerb,.065,.006,2.32)
    for(let x=lo+.65;x<hi-.55;x+=.76){
      if(random()<.07)continue
      bikes.push({
        x:x-centre+.06*(random()-.5),y:.022,z:.094*(random()-.5),
        yaw:(random()<.28?1:-1)*Math.PI/2+.27*(random()-.5),
        blue:random()<(x<74?.62:.15)
      })
    }
  }
  k.finish()
  trafficCones(k.group)
  const parking=new T.LOD(),detail=new T.Group()
  parking.position.set(centre,0,kerb)
  parking.name='西十四 · 停放单车'
  buildProps(detail,{bikes})
  for(const mesh of detail.children)mesh.castShadow=false
  // Reuse the detailed campus bike, with darker paint for private bicycles.
  const dark=detail.getObjectByName('共享单车 · 蓝')
  for(let i=0;i<dark.count;i++)dark.setColorAt(i,new T.Color(i%3?0x446462:0x305052))
  parking.addLevel(detail,0)
  parking.addLevel(new T.Group(),90,.1)
  k.group.add(parking)
  return k.group
}
