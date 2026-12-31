import * as T from 'three'
import {labBuildings,labLobby} from './labPlan.js'
import {academicPostOffsets,labPierRadius} from './academicPlan.js'
import {hallKit} from './campusHallKit.js'
import {labSigns} from './labInterior.js'
import {buildLabCore} from './labCore.js'
import {labWells} from './labSlabs.js'
import {furnishLab} from './labFurniture.js'
import {finishLab} from './labFinishes.js'
import {leaveLab} from './labExit.js'
import {secondFloor} from './thirdGallery.js'
import {thirdFlightHeight,thirdFlights} from './thirdFlights.js'

const wells=new Map(labBuildings.map(b=>[b,labWells(b)]))
const atLevel=(b,h)=>b.levels.find(l=>Math.abs(l.y-h)<.055)
const roomAt=(b,l,x,z)=>l?.rooms.find(r=>(z-b.z)*r.side>0&&Math.abs(x-r.x)<r.width/2)
const thirdHall=labBuildings.find(b=>b.key==='工三')
const westLimit=Math.min(...labBuildings.map(b=>Math.min(b.start,b.west)))

function buildingAt(x,z,h){
  if(Number.isFinite(thirdFlightHeight(x,z,h,0)))return thirdHall
  if(!(h>=secondFloor-.15)||x<westLimit-.8||x>1708||z<673||z>1016)return
  for(const b of labBuildings){
    const d=Math.abs(z-b.z)
    if(d>b.d/2+.1||h>b.roof+.1)continue
    if((b.science||b.office)&&x>b.east&&x<=b.x+b.w/2&&Math.abs(h-secondFloor)<.055)return b
    if(x>b.east+1.12)continue
    if(b.first){
      // The existing lobby, lift and garden still own the western half.
      if(x<b.start||x<b.west-.27&&d<b.wall-.69)continue
    }else if(x<b.west-.8)continue
    // Take over the last few centimetres of the bridge at the whole
    // opening. The bridge's own perimeter guard ends at this join.
    if(!b.first&&x<b.west||x>b.east){
      const side=x>b.east?1:-1
      const lobby=labLobby(b,side,atLevel(b,h)?.floor)
      const half=lobby?.half??(side===1&&!b.eng&&!b.office&&!b.science?2.41:1.48)
      if(d>half)continue
    }
    return b
  }
}

function release(group){
  if(!group)return
  group.removeFromParent()
  const records=new Set()
  group.traverse(node=>{
    if(node.isInstancedMesh)node.dispose()
    if(node.geometry)records.add(node.geometry)
    if(node.material){
      records.add(node.material)
      if(node.material.map)records.add(node.material.map)
    }
  })
  for(const asset of records)asset.dispose()
}

function roomDetail(parent,r){
  const k=hallKit(parent,r.building+' · '+r.code+' '+r.name,r.x,r.z)
  k.group.position.y=r.y
  k.group.rotation.y=r.side===1?0:Math.PI
  const seats=furnishLab(k,r).map(({x,z})=>({x:r.x+r.side*x,z:r.z+r.side*z,y:r.y+1.255,
    yaw:r.side===1?Math.PI:0,pitch:-.144}))
  finishLab(k,r)
  k.finish()
  return {group:k.group,seats,blocked:(x,z,radius)=>k.blocked((x-r.x)*r.side,(z-r.z)*r.side,radius)}
}

export function buildLabInteriors(parent){
  // Static envelopes remain visible from the air. Limit the detailed
  // equipment, generated maps and animated lift to the visitor's vicinity.
  const root=new T.Group(),loaded=new Map()
  root.name='实验区 · 室内细节'
  root.userData.skipFlightCollision=true
  parent.add(root)
  let active,core,level,labels
  function select(b){
    if(b===active)return
    for(const child of [...root.children])release(child)
    loaded.clear()
    level=labels=undefined
    active=b
    core=b&&!b.first&&!b.highBay?buildLabCore(root,b):null
  }
  function detail(r){
    if(!loaded.has(r)){
      // Height probes may precede the next draw, including after a jump.
      if(loaded.size>=10){
        const first=loaded.keys().next().value
        release(loaded.get(first).group)
        loaded.delete(first)
      }
      loaded.set(r,roomDetail(root,r))
    }
    return loaded.get(r)
  }
  function prepare(p){
    if(p.flight||p.aerial&&!p.freeFlight)return
    const {x,z,ground:h}=p
    // A drone can hover at any height between a floor and its ceiling.
    // Select the slab below it, never the next floor up or one above the roof.
    let b=buildingAt(x,z,p.freeFlight?p.y:h)
    if(!p.freeFlight&&!b&&h>=secondFloor-.1&&x>=westLimit-13&&x<1715){
      b=labBuildings.find(t=>x>Math.min(t.start,t.west)-13&&x<t.east+10&&Math.abs(z-t.z)<t.wall+.3)
    }
    select(b)
    if(!b)return
    const l=p.freeFlight?b.levels.findLast(l=>l.y<=p.y)??b.levels[0]:
      atLevel(b,h)??b.levels.find(l=>l.y>h)??b.levels.at(-1)
    if(level!==l){
      release(labels)
      labels=labSigns(root,b,l)
      level=l
    }
    for(const [r,d] of loaded){
      if(r.y!==l.y||Math.abs(x-r.x)>21){
        release(d.group)
        loaded.delete(r)
      }
    }
    for(const room of l.rooms)if(Math.abs(x-room.x)<15)detail(room)
  }
  function height(x,z,h,r=.235){
    const third=thirdFlightHeight(x,z,h,r)
    if(third!==undefined)return third
    const b=buildingAt(x,z,h)
    if(!b)return
    const dz=z-b.z,d=Math.abs(dz)
    const l=atLevel(b,h)
    select(b)
    if(core){
      const stair=core.stairHeight(x,z,h,r)
      if(stair!==undefined)return stair
    }
    if(!l)return null
    const i=l.floor-2
    if(!b.first&&x<b.west+.21+r){
      const clear=labLobby(b,-1,l.floor)?.clear??(i===0?1.51:0)
      if(!clear||d>clear-r)return null
    }
    if(x>b.east-.21-r){
      if(i!==0)return null
      if(b.office||b.science){
        // Three rails enclose the recessed east landing. The two leaves
        // swing out onto it, either side of the corridor centreline.
        if(x>=b.x+b.w/2-.28-r||d>4.45-r)return null
        if(x<=b.east+1.55+r&&d>1.48-r)return null
      }else if(d>(labLobby(b,1,l.floor)?.clear??2.41)-r)return null
    }
    if(!i&&b.office&&x<b.west+1.28+r&&Math.abs(d-1.54)<.09+r)return null
    if(!b.eng&&!b.office&&!b.science&&x>b.x+b.w/2-2.6-r){
      if(!i&&d>=2.41-r&&d<3+r)return null
      const dx=x-(b.x+b.w/2-labPierRadius)
      if(dx*dx+(d-academicPostOffsets(b.d,true)[0])**2<(labPierRadius+r)**2)return null
    }
    if(i&&wells.get(b).some(([a,c,n,s])=>x>a-r-.09&&x<c+r+.09&&dz>n-r-.09&&dz<s+r+.09))return null
    if(core?.lift.blocked(x,z,r,i))return null
    if(d>b.wall-.2-r){
      const room=roomAt(b,l,x,z)
      if(!room||d>=l.rear-.32-r)return null
      const dx=Math.abs(room.x-x)
      if(dx>=room.width/2-.13-r||d<=b.wall+.21+r&&dx>1.065-r)return null
      if(d>b.wall&&detail(room).blocked(x,z,r))return null
    }
    return l.y
  }
  const here=p=>buildingAt(p.x,p.z,p.ground)
  function location(p){
    const b=here(p)
    if(!b)return
    if(b===thirdHall&&p.ground<secondFloor&&p.x<=thirdFlights.end){
      return p.ground===0?'工三 · 一楼梯厅':'工三 · 中央楼梯'
    }
    const l=atLevel(b,p.ground)
    if(!l)return b.key+' · '+(core?.lift.moving?'电梯':'楼梯')
    const room=Math.abs(p.z-b.z)>b.wall&&roomAt(b,l,p.x,p.z)
    return b.key+' · '+(room?room.code+' '+room.name:l.floor+'F '+(b.highBay?'实验大厅':'实验室回廊'))
  }
  function seat(p){
    const b=here(p)
    if(!b||Math.abs(p.z-b.z)<b.wall)return
    const room=roomAt(b,atLevel(b,p.ground),p.x,p.z)
    if(!room)return
    select(b)
    let nearest,reach=1.24
    for(const chair of detail(room).seats){
      // A user can sit from the side or behind, not across a desk.
      const distance=Math.hypot(p.x-chair.x,p.z-chair.z)
      if(distance<reach&&(p.z-chair.z)*room.side<.35){
        reach=distance
        nearest=chair
      }
    }
    return nearest
  }
  function exit(p){
    const b=here(p)
    if(!b)return
    select(b)
    return leaveLab(b,core,p,height)
  }
  function reset(p){
    select(p&&here(p))
    core?.lift.reset(p)
  }
  function action(p,show,choose){
    const b=here(p)
    if(!b)return false
    select(b)
    return core?.lift.action(p,show,choose)
  }
  return {prepare,height,location,seat,exit,reset,action,owns:p=>!!here(p),
    get moving(){return !!core?.lift.moving},
    insideLift:p=>!!core&&here(p)===active&&core.lift.inside(p),
    update(p,dt,message){core?.lift.update(p,dt,message)}}
}
