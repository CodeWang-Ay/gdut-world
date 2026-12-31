import * as T from 'three'
import {adminDriveAxis as axis,plazaWing} from './administrationPlan.js'
import {waterfront} from './administrationWaterfront.js'
import {teachingNodes} from './teachingRoads.js'
import {paint} from './materials.js'
import {secondLandings} from './thirdGallery.js'

// Looking north from the lake: the west bay exits, the east bay enters.
export const drivePiers=[1051,1070+waterfront.pierZ]
export const driveDiameter=z=>z===drivePiers[1]?waterfront.diameter:1.26
export const outsidePiers={
  x:1207+plazaWing.edge,z:[drivePiers[0],1060.45,1079.55,drivePiers[1]],diameter:waterfront.diameter
}
const radius=.89,lane=2.25
const north=drivePiers[0]-6,south=teachingNodes.adminExit[1]
const turns=[north,drivePiers[0]+6,drivePiers[1]-6,south]

export function atDrivePier(x,z,r){
  if(Math.abs(x-axis)<radius+r&&drivePiers.some(v=>Math.hypot(x-axis,z-v)<radius+r))return true
  const dx=x-outsidePiers.x,limit=outsidePiers.diameter/2+r
  return Math.abs(dx)<limit&&outsidePiers.z.some(v=>Math.hypot(dx,z-v)<limit)
}

export function alignDriveVehicle(p){
  if(Math.abs(p.x-axis)>4.5||p.z<north||p.z>south)return
  const side=Math.abs(p.x-axis)>1?Math.sign(p.x-axis):Math.cos(p.yaw)>=0?1:-1
  p.x=axis+side*lane
  p.yaw=side>0?0:Math.PI
}

// Preserve the shared road graph. Offset its ground-level guidance before
// the two columns and return to the centreline beyond the far portal.
export function driveRoute(p,path){
  const result=[]
  let {x,z}=p
  for(let i=0;i<path.length;i++){
    const point=path[i],[u,v,h]=point
    if(u===axis&&!h&&Math.abs(x-axis)<7&&Math.max(v,z)>=north&&Math.min(v,z)<=south){
      if(v===z&&path[i+1]?.[1]===v)continue
      const dir=Math.sign(z-v)||Math.sign(v-path[i+1]?.[1])||1
      // A player already beside a pier should clear it on the same side.
      let side=Math.abs(x-axis)>.75&&drivePiers.some(a=>Math.abs(z-a)<6)?Math.sign(x-axis):dir
      for(const edge of dir>0?turns.toReversed():turns){
        if((edge-z)*(edge-v)<0){
          result.push([axis+side*lane,edge])
          side=dir
        }
      }
      if(v>=north&&v<=south){
        const a=axis+side*lane
        if(Math.hypot(x-a,z-v)>.1)result.push([a,v])
        x=a;z=v
        continue
      }
    }
    result.push(point);x=u;z=v
  }
  return result
}

function entranceSigns(k,deck){
  const red='#bc202d',metal=0x8d989c
  function disc(name,x,y,z,r,draw){
    // The back of the metal plate sits on the lintel or the face of the post.
    k.column(metal,x,y,z+.018,r*2,.036,r*2,0,Math.PI/2)
    const map=typeof document==='undefined'?null:paint(512,512,c=>{
      c.fillStyle=red;c.fillRect(0,0,512,512)
      c.fillStyle='#fcfbf6';c.beginPath();c.arc(256,256,213,0,2*Math.PI);c.fill()
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#191f27'
      draw(c)
    })
    const face=new T.Mesh(new T.CircleGeometry(r,48),new T.MeshBasicMaterial({map}))
    face.name='行政楼 · '+name
    face.position.set(x,y,z+.04)
    k.group.add(face)
  }
  const [,admin]=secondLandings
  disc('限高 3.8m',axis+lane,deck-.4,admin.south,.276,c=>{
    c.font='bold 181px Arial,sans-serif';c.fillText('3.8',213,267,257)
    c.font='bold 87px Arial,sans-serif';c.fillText('m',383,296,75)
    c.fillStyle=red
    for(const s of [-1,1]){
      c.beginPath();c.moveTo(189,256+s*209);c.lineTo(323,256+s*209)
      c.lineTo(256,256+s*137);c.closePath();c.fill()
    }
  })
  // The speed sign stands on the east verge outside the entrance lane.
  const x=axis+5.11,z=1090.82
  k.column(metal,x,1.24,z,.078,2.48,.078)
  k.column(0x727d81,x,.095,z,.18,.14,.18)
  k.solid(x,z,.18,.18,0)
  disc('校园路段 15',x,2.38,z+.039,.365,c=>{
    c.font='bold 258px Arial,sans-serif';c.fillText('15',256,224,300)
    c.font='bold 59px "PingFang SC","Microsoft YaHei",sans-serif'
    c.fillText('校园路段',256,371)
  })
}

export function driveArrow(x,z,s){
  const points=[[-.17,-2.16],[.17,-2.16],[.17,.68],[.72,.68],[0,2.16],[-.72,.68],[-.17,.68]]
  return new T.Shape(points.map(([dx,dz])=>new T.Vector2(x+dx,-z+s*dz)))
}

export function buildAdministrationDrive(k,deck){
  entranceSigns(k,deck)
  for(const z of drivePiers){
    const diameter=driveDiameter(z)
    k.column(0xe1d6c8,axis,deck/2,z,diameter,deck,diameter)
    for(const h of [1.07,2.47,3.87])k.column(0x948a81,axis,h,z,diameter+.02,.032,diameter+.02)
    k.column(0xd9d0bf,axis,.12,z,2*radius,.24,2*radius)
    k.cyl(0x988d79,axis,.38,z,1.49,.28,1.49)
    k.cyl(0xe2c787,axis,.54,z,diameter+.11,.07,diameter+.11)
    k.shadow(axis,.061,z,3.15,3.15)
  }
  const shapes=[]
  for(const s of [-1,1])for(const z of [north,1070,south-1]){
    const x=axis+s*lane
    shapes.push(driveArrow(x,z,s))
  }
  const arrows=new T.Mesh(new T.ShapeGeometry(shapes).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({color:0xf7f4e4}))
  arrows.position.y=.055
  arrows.name='行政楼 · 创新大道双向箭头'
  k.group.add(arrows)
}
