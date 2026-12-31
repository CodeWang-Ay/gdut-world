import {Vector3} from 'three'
import {parkingBays} from './parkingBays.js'
import {crossingHeight} from './eastGrade.js'
import {vehicleFits,parkedSize} from './rides.js'
import {finishes,stock} from './vehicleFinish.js'
import {collectParkedBikes,renderParkedBikes} from './parkedBikes.js'
import {renderParkedCars} from './parkedCars.js'
import {raidGuest,roamStore} from './raidInstance.js'

const {abs,sin,cos,hypot}=Math
const storageKey='gdut.parking.v1'
const models=['a5','m4','e300','su7','a5','e300','ae86','mx5']
const keyAt=v=>[v.id,v.x.toFixed(2),v.z.toFixed(2),v.y.toFixed(1)].join('/')
const garageKey=id=>'garage/'+id
const vehicleType=id=>id==='bike'?'bike':'car'
const carKeys=Object.keys(finishes).filter(id=>id!=='bike').map(garageKey)

// v1 save keys and plate numbers use the old spawn coordinates. Keep those
// identifiers for borrowed vehicles, even when their new bay is on another street.
function originalPose(s,i,bike,lift){
  const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length
  const side=(i%3===1?-1:1)*(bike?-1:1)
  // Four original spots used a fallback because their first choice was blocked.
  const midBike=bike&&['n7','road4','southC'].includes(s.a)
  const opposite=!bike&&s.a==='canteen'
  const t=bike?(midBike?.5:.36):(opposite?.32:.63),sign=opposite?-side:side
  const d=s.width/2+(bike?.86:-.63)
  const x=s.x+(s.u-s.x)*t-dz*sign*d,z=s.z+(s.v-s.z)*t+dx*sign*d
  const yaw=Math.atan2(-dx*sign,-dz*sign)+(bike?.21*sin(i):0)
  return {x,z,y:crossingHeight(x,z)+lift(x,z,sin(yaw),cos(yaw))}
}

function roadside(add,clear,lift){
  parkingBays.forEach(({original,car,bike},i)=>{
    for(const bay of [car,bike]){
      const {x,z,yaw,sx,sz}=bay
      const id=bay.bike?'bike':i===0?'m4':models[(i*5+3)%models.length]
      const pose={x,z,yaw,ground:crossingHeight(x,z)},allowed=clear(id)
      if(!vehicleFits(id,pose,allowed)||!vehicleFits(id,pose,allowed,1.8))continue
      const paint=finishes[id].paint
      const v=decorate({...originalPose(original,i,bay.bike,lift),id,blue:bay.bike&&i%3===0,
        color:parseInt(paint[i%paint.length],16)})
      add({...v,...pose,y:pose.ground+lift(x,z,sx,sz)})
    }
  })
}

function collectCars(scene){
  const cars=[]
  scene.traverse(group=>{
    group.userData.releaseCarSolids?.()
    const list=group.userData.parkedCars
    if(!list)return
    group.updateWorldMatrix(true,false)
    for(const v of list){
      const {x,y,z}=new Vector3(v.x,v.y,v.z).applyMatrix4(group.matrixWorld)
      const dir=new Vector3(-sin(v.yaw),0,-cos(v.yaw)).transformDirection(group.matrixWorld)
      const id=v.id??models[Math.abs(Math.round(x*27+z*11))%models.length]
      cars.push({x,y,z,yaw:Math.atan2(-dir.x,-dir.z),id,color:v.color,ground:y>.3?y:0})
    }
  })
  return cars
}

function decorate(v){
  const bike=v.id==='bike',finish=stock(v.id)
  if(bike)v.color=v.blue?0x099ce5:0xffcc00
  v.color??=parseInt(finish.color,16)
  finish.color=v.color.toString(16).padStart(6,'0')
  const n=Math.abs(Math.round(v.x*971+v.z*131))
  finish.plate=bike?String(n%1000).padStart(3,'0'):
    (finish.green?'粤AD':'粤A')+String(n%100000).padStart(5,'0')
  return {...v,finish,key:keyAt(v),ground:v.ground??(v.y>.3?v.y:0)}
}

// One bucket lookup for each pedestrian or tyre probe. The margin also covers
// reaching the front of a car from the next grid cell.
const cell=x=>Math.floor(x/8)
const bucket=(x,z)=>x*4096+z
function distance(v,x,z){
  const dx=x-v.x,dz=z-v.z
  const across=abs(dx*v.cos-dz*v.sin)-v.halfWidth
  const along=abs(dx*v.sin+dz*v.cos)-v.halfLength
  return Math.max(across,along)
}
export function parkingIndex(){
  const grid=new Map(),parked=new Map()
  const empty=[],around=(x,z)=>grid.get(bucket(cell(x),cell(z)))??empty
  function eachCell(v,apply){
    for(let i=cell(v.x-8);i<=cell(v.x+8);i++)for(let j=cell(v.z-8);j<=cell(v.z+8);j++)apply(bucket(i,j))
  }
  let taking=null,recent=null
  function insert(v,justParked=false){
    if(justParked)recent=v
    Object.assign(v,parkedSize(v.id),{cos:cos(v.yaw),sin:sin(v.yaw)})
    parked.set(v.key,v)
    eachCell(v,k=>{
      if(!grid.has(k))grid.set(k,new Set())
      grid.get(k).add(v)
    })
  }
  function blocked(x,z,r,ground=0){
    for(const v of around(x,z)){
      if(v!==taking&&abs(ground-v.ground)<1.2&&distance(v,x,z)<r)return true
    }
    return false
  }
  function nearest(p,carOnly=false){
    let best=null,score=Infinity
    for(const v of around(p.x,p.z)){
      if(carOnly&&v.id==='bike')continue
      if(abs(v.ground-p.ground)>.95)continue
      const d=distance(v,p.x,p.z)
      if(d>(carOnly?4.5:v.id==='bike'?1.6:1.48))continue
      const dx=v.x-p.x,dz=v.z-p.z,l=hypot(dx,dz)
      const facing=(sin(p.yaw)*dx+cos(p.yaw)*dz)/(l||1)
      const next=d+l*.08+.56*facing-(v===recent&&d<.8?.45:0)
      if(next<score){best=v;score=next}
    }
    return best
  }
  // Temporarily exclude just this vehicle from footprint checks. A failed
  // mount leaves the old model, contact shadows and collisions untouched.
  function take(key,mount){
    const v=parked.get(key)
    taking=v
    try{if(!mount())return false}finally{taking=null}
    if(v){
      eachCell(v,k=>grid.get(k).delete(v))
      parked.delete(key)
      v.hide?.()
    }
    return true
  }
  return {parked,insert,blocked,nearest,take}
}

export function streetParking(scene,rides,allowed,lift,store=roamStore){
  const index=parkingIndex(),changes=new Map()
  const {insert,blocked,nearest,parked}=index
  let active=null,preview=null,view=null,racing=false
  function personal(type){
    if(active?.owned&&vehicleType(active.id)===type)return active
    return parked.get(type==='bike'?garageKey('bike'):carKeys.find(key=>parked.has(key)))
  }
  function save(){
    try{store.setItem(storageKey,JSON.stringify(Object.fromEntries(changes)));return true}
    catch{return false}
  }
  const cars=collectCars(scene)
  for(const v of cars)insert(decorate({...v,lot:true}))
  for(const v of collectParkedBikes(scene))insert(decorate({...v,id:'bike'}))
  const clear=id=>(x,z,r,h)=>!blocked(x,z,r,h)&&allowed(id==='bike'?'bike':'car',x,z,r,h)
  roadside(insert,clear,lift)
  // Only write poses that differ from scenery. The original spot determines
  // the model and livery, so a reload cannot create arbitrary extra vehicles.
  if(!raidGuest)try{
    const saved=JSON.parse(store.getItem(storageKey))
    let consolidated=false
    for(const [key,pose] of Object.entries(saved??{})){
      const v=parked.get(key),id=v?.id??key.split('/')[1]
      if(!v&&(!Object.hasOwn(finishes,id)||key!==garageKey(id)))continue
      if(id==='fsae'&&!rides.canSelectCar(id))continue
      const {x,y,z,ground,yaw,pitch,roll}=pose??{}
      if(![x,y,z,ground,yaw,pitch,roll].every(Number.isFinite)||abs(x)>3000||abs(z)>3000||abs(y)>50)continue
      if(v)index.take(key,()=>true)
      else{
        // Older saves could have a car per model. Keep the last valid entry.
        const previous=personal(vehicleType(id))
        if(previous){
          index.take(previous.key,()=>true)
          changes.delete(previous.key)
          consolidated=true
        }
      }
      const change={x,y,z,ground,yaw,pitch,roll}
      changes.set(key,change)
      const finish=v?.finish??stock(id)
      insert({key,id,owned:!v,finish,color:parseInt(finish.color,16),blue:v?.blue,...change})
    }
    if(consolidated)save()
  }catch{}
  const records=bikes=>Array.from(parked.values()).filter(v=>
    (v.id==='bike')===bikes&&!v.hide&&v!==preview&&(!racing||v.lot)&&
    (bikes||!view||abs(v.x-view.x)<300&&abs(v.z-view.z)<300))
  const drawCars=renderParkedCars(scene,records(false))
  const drawBikes=renderParkedBikes(scene,records(true))
  const redraw=id=>id==='bike'?drawBikes(records(true)):drawCars(records(false))
  function prepare(p,race){
    // Cull car instances by neighbourhood. Overview shots use the whole batch.
    // Timed races keep the road clear regardless of local parking history.
    const all=p.aerial||p.flight||p.freeFlight
    const moved=all?!!view:!view||abs(p.x-view.x)>50||abs(p.z-view.z)>50
    if(!moved&&race===racing)return
    view=all?null:{x:p.x,z:p.z}
    const changed=race!==racing
    racing=race
    drawCars(records(false))
    if(changed)drawBikes(records(true))
  }
  function focus(p){
    const v=p&&!rides.kind&&!raidGuest?nearest(p,true):null
    if(v===preview)return
    preview=v
    rides.previewCar(v)
    drawCars(records(false))
    return true
  }
  function take(v,id,mount){
    if(raidGuest)return mount()
    if(v&&parked.get(v.key)!==v)return false
    focus(null)
    // Temporarily free the outgoing car's space. A failed swap leaves it intact.
    const key=v?.key??garageKey(id),old=v??personal(vehicleType(id))
    if(!index.take(old?.key??key,mount))return false
    active=v??{key,id,owned:true}
    if(old?.owned&&changes.delete(old.key))save()
    if(old&&!old.hide)redraw(id)
    return true
  }
  function recall(type){
    const v=personal(type)
    if(!v||v===active)return false
    if(v===preview)focus(null)
    index.take(v.key,()=>true)
    changes.delete(v.key)
    redraw(v.id)
    return save()?'saved':'session'
  }
  function park(p,pose){
    if(!active||!pose)return
    const {x,z,ground,yaw}=p,{id,y,pitch,roll,finish}=pose
    const change={x,y,z,ground,yaw,pitch,roll}
    changes.set(active.key,change)
    insert({key:active.key,id,owned:active.owned,blue:active.blue,finish,
      color:parseInt(finish.color,16),...change},true)
    active=null
    redraw(id)
    save()
  }
  function customize(finishes){
    for(const [id,finish] of Object.entries(finishes)){
      const v=parked.get(garageKey(id))
      if(!v)continue
      v.finish=finish;v.color=parseInt(finish.color,16)
    }
    if(preview?.owned)rides.previewCar(preview)
    drawCars(records(false));drawBikes(records(true))
  }
  return {nearest,focus,blocked,take,park,prepare,customize,personal,recall,get current(){return active}}
}
