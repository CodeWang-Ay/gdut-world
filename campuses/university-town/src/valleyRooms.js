import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'
import {rooms as valleyList,roomAt,schoolName} from './valleyPlan.js'
import {classroom} from './valleyClassroom.js'

const atlas=(w,h,draw)=>typeof document==='undefined'?null:paint(w,h,draw)
const frame=0x223338,wall=0xe8e5da
function numbers(k,rooms,name){
  // One atlas for every entrance. Both ends of a room have the same plate.
  const cols=16,width=cols*192,height=Math.max(1,Math.ceil(rooms.length/cols))*64
  const map=atlas(width,height,c=>{
    rooms.forEach(({id,number,kind},i)=>{
      c.save();c.translate((i%cols)*192,Math.floor(i/cols)*64)
      c.fillStyle='#154b55';c.fillRect(0,0,192,64)
      c.fillStyle='#ebbf65';c.fillRect(4,5,4,54)
      c.textBaseline='middle';c.fillStyle='#e5f9f6'
      c.font='bold 20px sans-serif';c.fillText(schoolName(id),15,19)
      c.font='16px sans-serif';c.fillText(kind,15,44,73)
      c.font='bold 46px sans-serif';c.fillText(String(number),95,34)
      c.restore()
    })
  })
  const pos=[],uv=[],indices=[]
  rooms.forEach(({doors,z,y},i)=>{
    for(const x of doors)for(const s of [-1,1]){
      const n=pos.length/3
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
        pos.push(x+s*(u-.5)*1.22,y+2.72+v*.403,z+s*5.647)
        uv.push(((i%cols)*192+2+188*u)/width,1-(Math.floor(i/cols)*64+62-60*v)/height)
      }
      indices.push(n,n+1,n+2,n,n+2,n+3)
    }
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  const plates=new T.Mesh(g,new T.MeshBasicMaterial({map}))
  plates.name=name+' · 门牌'
  k.group.add(plates)
}
function tiledFloors(k,rooms){
  const map=atlas(512,512,(c,w,h)=>{
    const rnd=randomSource(301)
    c.fillStyle='#8b8e8f';c.fillRect(0,0,w,h)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      c.fillStyle=['#838888','#818587','#878a8b','#83878a'][Math.floor(rnd()*4)]
      c.fillRect(i*64,j*64,63,63)
      c.fillStyle='#636964';c.fillRect(i*64,j*64,64,1)
      c.fillRect(i*64,j*64,1,64)
    }
    grain(c,w,h,rnd,13)
  })
  map?.repeat.set(3.5,2.3)
  const material=new T.MeshBasicMaterial({map,color:map?0xffffff:0x858586})
  const floor=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),material,rooms.length)
  rooms.forEach(({x,y,z,width},i)=>floor.setMatrixAt(i,new T.Matrix4().makeScale(width,1,11).setPosition(x,y+.041,z)))
  floor.name='教学楼 · 教室地砖'
  k.group.add(floor)
}

// Keep the door apertures, end walls, glazing and circulation geometry in
// place even when no detailed furniture is being drawn behind the windows.
function shells(k,rooms){
  const {box,out}=k
  for(const {x,y,z,width:w,doors,last} of rooms){
    const span=w-5.22
    box(wall,x-w/2,y+1.84,z,.16,3.68,11)
    if(last)box(wall,x+w/2,y+1.84,z,.16,3.68,11)
    // Keep the ceiling finish below the slab (3.64) and above the fitted panels (3.611).
    box(0xdad9d2,x,y+3.65,z,w,.05,11)
    for(const sign of [-1,1]){
      const v=z+5.5*sign
      for(const t of [-1,1]){
        out(wall,x+t*(w/2-.42),y+1.81,v,.84,3.62,.24)
        const u=doors[t>0?1:0]
        for(const j of [-1,1])box(frame,u+j*.811,y+1.33,v,.084,2.66,.22)
        box(0x154778,u,y+3.14,v,1.65,1.02,.14)
        box(frame,u,y+2.611,v,1.68,.084,.21)
        box(frame,u,y+3.18,v,1.68,.043,.21)
        box(0x174652,u,y+2.92,v+sign*.1,1.265,.445,.08)
        // Open door leaf folded back against the window reveal.
        box(0x336875,u-t*.824,y+1.31,v-sign*.44,.078,2.55,.83)
        box(0xb5c3c5,u-t*.77,y+1.06,v-sign*.77,.065,.29,.042)
      }
      box(wall,x,y+.263,v,span+.34,.53,.25)
      box(wall,x,y+3.52,v,span+.34,.28,.25)
      box(0xa4a99e,x,y+.54,v,span+.24,.072,.39)
      for(let j=-6;j<=6;j++){
        box(frame,x+span*j/12,y+1.96,v,j%3===0?.094:.048,2.85,.085)
      }
      for(const dy of [.58,1.12,1.64,2.72,3.37])box(frame,x,y+dy,v,span+.19,.062,.094)
      for(const t of [-1,1])out(wall,x+t*(span/2+.061),y+1.82,v,.18,3.64,.23)
      out(wall,x,y+1.82,v,.41,3.64,.32)
      for(const off of [-4,4])box(0xf6f7e8,x+off,y+3.54,v+sign*1.03,1.85,.067,.148)
    }
  }
  numbers(k,rooms,rooms===valleyList?'教三至教六':'教一教二')
  tiledFloors(k,rooms)
}

// Give each building a stable evening timetable. Round cumulative totals
// across its floors so the smaller rows do not accumulate a rounding bias.
function eveningClasses(rooms){
  const buildings=new Map(),lit=new Set()
  for(const room of rooms){
    if(!buildings.has(room.id))buildings.set(room.id,new Map())
    const floors=buildings.get(room.id)
    if(!floors.has(room.level))floors.set(room.level,[])
    floors.get(room.level).push(room)
  }
  for(const [id,floors] of buildings){
    const rnd=randomSource(1875+id)
    let total=0,occupied=0
    for(const floor of floors.values()){
      total+=floor.length
      const order=floor.map(room=>({room,rank:room.kind==='公共自习室'?-1:rnd()}))
      order.sort((a,b)=>a.rank-b.rank)
      for(const {room} of order.slice(0,Math.round(total*2/3)-occupied)){
        lit.add(room)
        occupied++
      }
    }
  }
  return lit
}

// The distant classroom blinds sit behind the real steel grid. Near an
// entrance they give way to the actual curtains, seats and teaching wall.
function backdrop(k,rooms,indices){
  const map=atlas(512,128,(c,w,h)=>{
    const rnd=randomSource(614)
    const sky=c.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#193046');sky.addColorStop(.74,'#7599b8');sky.addColorStop(1,'#233a46')
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    for(let i=0;i<12;i++){
      c.fillStyle=i%3?'#527eb4':'#436998'
      c.fillRect(42.67*i,3,41,55+rnd()*27)
    }
    for(let i=0;i<11;i++){
      c.fillStyle='#37291ebb';c.fillRect(37*i+48,101+rnd()*4,32,21)
    }
    grain(c,w,h,rnd,15)
  })
  const pane=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map,side:T.DoubleSide}),rooms.length*2)
  const hidden=new T.Matrix4().makeScale(0,0,0)
  function set(room,visible){
    const i=indices.get(room)
    for(const j of [0,1]){
      const {x,y,z,width}=room
      pane.setMatrixAt(2*i+j,visible?new T.Matrix4().makeScale(width-5.16,2.85,1).setPosition(x,y+1.974,z+(j?5.42:-5.42)):hidden)
    }
    pane.instanceMatrix.needsUpdate=true
  }
  for(const room of rooms)set(room,true)
  pane.computeBoundingSphere()
  pane.name='教学楼 · 蓝色卷帘'
  // Share the moving window mask. At night the lamp glow then disappears
  // at precisely the distance where the furnished classroom becomes visible.
  const glow=atlas(512,128,(c,w,h)=>{
    const wall=c.createLinearGradient(0,0,0,h),rnd=randomSource(219)
    wall.addColorStop(0,'#8e837a');wall.addColorStop(.24,'#ffefd8')
    wall.addColorStop(.66,'#e4caa8');wall.addColorStop(1,'#4d4241')
    c.fillStyle=wall;c.fillRect(0,0,w,h)
    for(let i=0;i<5;i++){
      const x=i*106+43
      const halo=c.createRadialGradient(x,26,0,x,26,47)
      halo.addColorStop(0,'#fffde7ec');halo.addColorStop(1,'#fff0cb00')
      c.fillStyle=halo;c.fillRect(x-47,0,94,73)
      c.fillStyle='#ffffff';c.fillRect(x-23,21,46,5)
      c.fillStyle='#fff8e3';c.fillRect(x-17,37,34,3)
    }
    for(let i=0;i<12;i++){
      if(i%3===0)continue
      c.fillStyle=i%2?'#44689260':'#3051787a'
      c.fillRect(42.67*i,0,41,16+rnd()*42)
    }
    for(let i=0;i<15;i++){
      c.fillStyle='#1a1b29bd';c.fillRect(36*i,100+rnd()*4,34,25)
      if(rnd()>.48)continue
      c.beginPath();c.arc(36*i+15,95,7,0,Math.PI*2);c.fill()
    }
  })
  // Leave a little of the blue reflection visible through the warm interior.
  const lights=new T.InstancedMesh(pane.geometry,new T.MeshBasicMaterial({map:glow,side:T.DoubleSide,
    transparent:true,depthWrite:false,forceSinglePass:true,opacity:.9}),pane.count)
  lights.instanceMatrix=pane.instanceMatrix
  lights.boundingSphere=pane.boundingSphere
  lights.name=rooms===valleyList?'创谷 · 自习夜灯':'教一教二 · 自习夜灯'
  lights.visible=false
  const lit=eveningClasses(rooms),rnd=randomSource(743)
  rooms.forEach((room,i)=>{
    const color=lit.has(room)?new T.Color(rnd()>.4?0xffefda:0xf7f5f1).multiplyScalar(.58+.26*rnd()):new T.Color(0x233856)
    for(const side of [0,1])lights.setColorAt(2*i+side,color)
  })
  k.group.add(pane,lights)
  return set
}

export function valleyRooms(k,rooms=valleyList,lookup=roomAt){
  shells(k,rooms)
  const indices=new Map(rooms.map((room,i)=>[room,i]))
  const setBlinds=backdrop(k,rooms,indices)
  // Shared templates for classroom bays. Lazy construction keeps the startup and
  // the distant campus view independent of the number of furnished rooms.
  const templates=new Map()
  function model(room){
    const key=room.width+'/'+room.variant
    if(!templates.has(key))templates.set(key,classroom(room.width,room.variant))
    return templates.get(key)
  }
  const active=new Map(),free=new Map()
  // Match the coarse check to the actual wings and top floor of each site.
  const dx=o=>Math.max(16.25,o.width/2+7.75),dy=3.12,dz=13.6
  const bounds=new T.Box3().setFromPoints(rooms),eye=new T.Vector3()
  bounds.expandByVector(new T.Vector3(Math.max(0,...rooms.map(dx)),dy,dz))
  function prepare(p){
    eye.set(p.x,(p.y??((p.ground||0)+1.62))-1.8,p.z)
    const nearby=(!p.aerial||p.freeFlight||p.flight)&&bounds.containsPoint(eye)
    if(!nearby&&!active.size)return
    const visible=nearby?rooms.filter(o=>Math.abs(o.y-eye.y)<dy&&Math.abs(o.z-eye.z)<dz&&Math.abs(o.x-eye.x)<dx(o)):[]
    for(const [o,group] of active){
      if(visible.includes(o))continue
      group.visible=false
      active.delete(o);setBlinds(o,true)
      free.get(model(o)).push(group)
    }
    for(const o of visible){
      if(active.has(o))continue
      const template=model(o)
      let pool=free.get(template)
      if(!pool){pool=[template.group];free.set(template,pool)}
      const group=pool.pop()||template.group.clone()
      if(!group.parent)k.group.add(group)
      group.name=o.label+' · '+o.kind
      group.visible=true;group.position.set(o.x,o.y,o.z)
      active.set(o,group);setBlinds(o,false)
    }
  }
  function height(room,x,z,r,prev){
    const m=model(room),u=x-room.x,v=z-room.z
    if(m.blocked(u,v,r))return null
    const h=room.y+m.height(u,v)
    return Math.abs(h-prev)<.28?h:null
  }
  function seat(p){
    const room=lookup(p.x,p.z,p.ground)
    if(!indices.has(room))return
    const m=model(room),chair=m.seat(p.x-room.x,p.z-room.z)
    if(!chair)return
    const ground=room.y+m.height(chair.x,chair.z)
    return {x:chair.x+room.x,z:chair.z+room.z,ground,y:ground+1.17,yaw:Math.PI/2,pitch:-.18}
  }
  return {prepare,height,seat}
}
