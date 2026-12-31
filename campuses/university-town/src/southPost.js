import {gateArm} from './gateArm.js'
import {driveArrow} from './administrationDrive.js'
import {driveAxis as X} from './techPlan.js'
import * as T from 'three'
import {hallKit} from './campusHallKit.js'

// +X is the stair side of the road, -Z is the approach to the flower bridge.
export const shelterX=X-8.5
const Z=1131.5,hinge=1.77,reach=4.58
const white=0xf5f4ec,navy=0x16425b,steel=0x516875,yellow=0xffbd32
export const postStart={area:'campus',x:X+3.95,z:Z+11,ground:0,yaw:.112,pitch:.073}
export const shelterStart={area:'campus',x:X-2.8,z:1201,ground:0,yaw:.65,pitch:.015}

// Keep the road graph on its original centreline but split wayfinding
// arrows around the island, including when starting alongside the booth.
export function postRoute(p,path){
  const result=[]
  let [x,z]=[p.x,p.z]
  for(const point of path){
    const [u,v]=point
    if(Math.abs(x-X)<7&&Math.abs(u-X)<7&&Math.min(z,v)<Z+6&&Math.max(z,v)>Z-6){
      const direction=Math.sign(z-v)||1
      const side=Math.abs(x-X)>2&&Math.abs(z-Z)<7?Math.sign(x-X):direction
      const lane=X+side*4
      for(const h of [Z+direction*6,Z-direction*6]){
        if((h-z)*(h-v)<0)result.push([lane,h])
      }
      if(Math.abs(v-Z)<6&&Math.abs(u-X)<2.9){
        x=lane;z=v
        if(Math.hypot(p.x-lane,p.z-v)>.4)result.push([lane,v])
        continue
      }
    }
    result.push(point);x=u;z=v
  }
  return result
}

function shelter(scene){
  const k=hallKit(scene,'南门 · 湖侧人行雨棚',shelterX,1194.5)
  const {out,box,line,solid}=k
  out(0xd9d4c4,0,.031,0,3.62,.062,8.6)
  const roof=x=>3.04+.46*(1-(x/2)**2)
  for(let i=0;i<12;i++){
    const a=-2+i/3,b=a+1/3,dy=roof(b)-roof(a)
    const r=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.atan2(dy,b-a))
    out(i%2?0x417f89:0x488b96,(a+b)/2,(roof(a)+roof(b))/2,0,Math.hypot(b-a,dy)+.008,.07,9.28,r)
    for(const z of [-4.58,-1.56,1.56,4.58]){
      line(white,[a,roof(a)-.09,z],[b,roof(b)-.09,z],.082)
    }
  }
  for(const s of [-1,1]){
    out(navy,s*1.94,2.975,0,.17,.2,9.34)
    for(const z of [-3.93,0,3.93]){
      const x=s*1.53
      out(white,x,1.53,z,.15,3.06,.15)
      out(steel,x,.23,z,.25,.39,.25)
      line(white,[x,2.42,z],[s*.8,3.26,z],.055)
      solid(x,z,.25,.25)
    }
    box(white,s*.7,2.95,0,.09,.08,8.9)
    box(0xfff8d7,s*.7,2.89,0,.08,.04,8.8)
    k.sign(0,3.03,s*4.68,2.55,.44,s>0?0:Math.PI,'人 行 通 道','PEDESTRIANS')
  }
  k.shadow(0,.069,0,5.8,13)
  k.finish()
  return k
}

function barrier(k,s){
  const x=s*hinge,z=s*1.65
  k.out(yellow,x,.64,z,.43,1.28,.46)
  for(const h of [.11,1.05,1.27])k.box(0x273841,x,h,z,.45,.13,.48)
  k.solid(x,z,.47,.5)
  return gateArm(k,s,{name:s>0?'南门 · 进校闸杆':'南门 · 出校闸杆',hinge,z,reach,height:1.16,inner:.88,outer:7.38})
}

export function buildSouthPost(scene){
  const canopy=shelter(scene)
  const k=hallKit(scene,'南门 · 保安亭',X,Z)
  const {box,out,sign,solid,cyl}=k
  out(0xcac6bb,0,.094,0,2.86,.188,6.2)
  solid(0,0,2.86,6.2)
  for(const s of [-1,1]){
    cyl(0xcac6bb,0,.094,3.1*s,2.86,.188,2.86)
    for(let i=-5;i<=5;i++)box(i%2?0x26323a:yellow,s*1.43,.119,i*.55,.055,.172,.55)
  }
  out(white,0,.69,0,2.35,1.02,3.43)
  box(navy,0,.38,0,2.4,.39,3.48)
  box(steel,0,1.18,0,2.53,.085,3.62)
  out(white,0,2.61,0,2.63,.18,3.71)
  out(navy,0,2.91,0,3.06,.48,4.1)
  out(white,0,3.18,0,3.21,.11,4.25)
  for(const s of [-1,1]){
    sign(0,2.91,s*2.06,2.58,.43,s>0?0:Math.PI,'广 东 工 业 大 学','GDUT  ·  SECURITY','#16425b','#fffdf0')
    sign(s*1.54,2.91,0,2.4,.42,s*Math.PI/2,'南 门  ·  保 安 亭','SECURITY','#16425b')
    for(const z of [-1.65,0,1.65])out(steel,s*1.13,1.87,z,.105,1.33,.102)
    for(const x of [-.69,.69])box(steel,x,1.87,s*1.66,.05,1.33,.08)
    box(steel,0,2.33,s*1.66,2.3,.054,.08)
    box(steel,s*1.13,2.33,0,.08,.054,3.34)
    box(white,s*4.12,.041,s*3.5,4.36,.012,.27)
    for(const dz of [-3.4,3.4]){
      cyl(steel,s*.86,.64,dz,.16,.98,.16)
      for(const y of [.75,.97])cyl(yellow,s*.86,y,dz,.169,.12,.169)
    }
  }
  const markings=[-1,1].map(s=>driveArrow(s*4.12,s*7.35,s))
  const arrows=new T.Mesh(new T.ShapeGeometry(markings).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({color:0xf7f4e4}))
  arrows.name='南门 · 岗亭直行箭头'
  arrows.position.y=.055
  k.group.add(arrows)
  const glass=new T.Mesh(new T.BoxGeometry(2.24,1.32,3.31),new T.MeshPhongMaterial({
    color:0x68b5d5,transparent:true,opacity:.32,shininess:90,depthWrite:false
  }))
  glass.position.y=1.87;k.group.add(glass)
  k.person(0,.19,.51,.43,0x315574)
  cyl(navy,0,1.89,.51,.33,.1,.33)
  box(navy,.04,1.86,.64,.27,.04,.22)
  box(steel,0,1.23,1.26,2.19,.075,.65)
  box(0x19262e,-.65,1.46,1.22,.49,.36,.09)
  k.shadow(0,.027,0,5.7,9.2)
  const gates=[barrier(k,1),barrier(k,-1)]
  k.finish()
  return {
    alignVehicle(point){
      if(Math.abs(point.x-X)>7||Math.abs(point.z-Z)>14)return
      const side=Math.abs(point.x-X)>2.8?Math.sign(point.x-X):Math.cos(point.yaw)>=0?1:-1
      point.x=X+side*4
      point.yaw=side===1?0:Math.PI
    },
    blocked(x,z,r=.235){
      if(x<shelterX-4-r||x>X+7.5+r)return false
      if(z>1188)return canopy.blocked(x-shelterX,z-1194.5,r)
      const dx=x-X,dz=z-Z
      return Math.abs(dz)<5+r&&(k.blocked(dx,dz,r)||Math.hypot(dx,Math.max(0,Math.abs(dz)-3.1))<1.43+r||gates.some(g=>g.blocked(dx,dz,r)))
    },
    reset(){for(const g of gates)g.reset()},
    update(p,dt,speed=0){
      let changed=false
      for(const g of gates)if(g.update(p.x-X,p.z-Z,speed,dt))changed=true
      return changed
    }
  }
}
