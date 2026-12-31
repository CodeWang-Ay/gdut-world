import * as T from 'three'
import {paint} from './materials.js'

// The gates are inside the entrance lobby. Positive local Z faces the stairs.
// The wider middle lane is on the same axis as the atrium navigation route.
const posts=[-3.15,-2.04,-.95,.95,2.04,3.15],width=.25,length=1.78
const swingTime=.36

export function libraryGates(kit,{solid,toLocal,deck,floor,z,portalZ}){
  const lanes=posts.slice(1).map((right,i)=>({
    x:(posts[i]+right)/2,half:(right-posts[i]-width)/2,
    progress:0,open:false,dir:-1,hold:0
  }))
  for(const x of posts)solid(x,z,width,length,1)
  // Join the outer cabinets to the inner face of the jambs. The open
  // lobby on either side must not provide a shortcut around the readers.
  const start=z+length/2,end=portalZ-.32,mid=(start+end)/2
  const sides=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({
    color:0x84b7c5,transparent:true,opacity:.32,depthWrite:false
  }),2)
  sides.name='图书馆 · 正门闸机 · 门厅侧挡'
  kit.group.add(sides)
  for(const [i,s] of [-1,1].entries()){
    const x=s*(posts.at(-1)+.08)
    solid(x,mid,.08,end-start,1)
    sides.setMatrixAt(i,new T.Matrix4().makeScale(.024,.86,end-start).setPosition(x,floor+.56,mid))
    for(const y of [.11,1.015]){
      kit.box(0xb5c6cc,x,floor+y,mid,.062,.055,end-start)
      kit.box(0x80959e,x+s*.08,floor+y,end-.015,.13,.049,.054)
    }
    for(const v of [start+.025,end-.025])kit.box(0x80959e,x,floor+.52,v,.062,1.04,.055)
  }
  const draw=gateModel(kit,lanes,floor,z)

  function approach(p){
    if(!p||Math.abs(p.ground-deck)>.06)return
    const [x,v]=toLocal(p.x,p.z),d=v-z
    if(Math.abs(d)>1.85||Math.abs(x)>3.4)return
    const lane=lanes.find(l=>Math.abs(x-l.x)<l.half)
    return {lane,d}
  }
  function reader(p){
    const at=approach(p)
    return at?.d>0&&at.lane&&!at.lane.open&&at.lane.progress===0?at.lane:null
  }
  function swipe(p){
    const lane=reader(p)
    if(!lane)return false
    lane.open=true
    lane.dir=-1
    lane.hold=3.5
    return true
  }
  // Only the player triggers the exit beam. Neither a map route nor a
  // following camera sampling floor heights should be able to open a gate.
  function tick(dt,p){
    const at=approach(p)
    let changed=false
    for(const [i,lane] of lanes.entries()){
      const here=lane===at?.lane&&Math.abs(at.d)<1.25
      if(here&&at.d<0&&!lane.open&&lane.progress===0){
        lane.open=true
        lane.dir=1
        lane.hold=0
      }
      if(lane.open){
        lane.hold-=dt
        if(here&&at.d*lane.dir>0)lane.hold=0
        if(!here&&(lane.hold<=0||at?.lane!==lane))lane.open=false
      }
      if(lane.progress===Number(lane.open))continue
      lane.progress=T.MathUtils.clamp(lane.progress+(lane.open?dt:-dt)/swingTime,0,1)
      draw(lane,i)
      changed=true
    }
    return changed
  }
  function blocked(x,v,ground,r=.235){
    if(Math.abs(ground-deck)>.06)return false
    const [u,w]=toLocal(x,v)
    if(Math.abs(w-z)>r+.045)return false
    return lanes.some(l=>l.progress<1&&Math.abs(u-l.x)<l.half+r)
  }
  return {reader,swipe,tick,blocked}
}

function gateModel({group,box,cyl,shadow},lanes,base,z){
  const steel=0xc4d2d7,edge=0xe5eff1,trim=0x82969e,ink=0x172936
  for(const x of posts){
    shadow(x,base+.01,z,.91,3.1)
    box(ink,x,base+.063,z,.246,.126,1.75)
    box(trim,x,base+.133,z,.249,.034,1.73)
    box(steel,x,base+.55,z,width,.8,length)
    box(ink,x,base+.978,z,.258,.085,length+.012)
    box(edge,x,base+1.026,z,.254,.016,length-.01)
    box(ink,x,base+1.039,z,.224,.016,length-.04)
    for(const s of [-1,1]){
      const face=z+s*length/2
      box(trim,x,base+.524,face,.217,.74,.012)
      box(ink,x,base+.666,face+s*.009,.198,.555,.015)
      box(steel,x,base+.229,face+s*.01,.195,.15,.012)
      box(trim,x+s*.125,base+.545,z,.01,.766,1.51)
      for(const side of [-1,1]){
        box(edge,x+side*.112,base+.555,face,.014,.79,.016)
        box(steel,x+s*.13,base+.55,z+side*.419,.012,.745,.63)
        box(ink,x+s*.138,base+.737,z+side*.52,.009,.064,.14)
      }
      cyl(ink,x+s*.134,base+.554,z,.069,.88,.069)
      for(const h of [.177,.922])cyl(steel,x+s*.134,base+h,z,.076,.068,.076)
    }
  }
  for(const l of lanes){
    box(0xe4bd61,l.x,base+.006,z+1.035,l.half*2-.08,.008,.051)
  }
  function batch(name,geometry,material){
    const mesh=new T.InstancedMesh(geometry,material,2*lanes.length)
    mesh.name='图书馆 · 正门闸机 · '+name
    group.add(mesh)
    return mesh
  }
  const glass=batch('摆门',new T.BoxGeometry(),new T.MeshBasicMaterial({
    map:glassPattern(),transparent:true,depthWrite:false,side:T.FrontSide
  }))
  const lights=batch('通行灯',new T.BoxGeometry(),new T.MeshBasicMaterial())
  const arrows=batch('方向灯',new T.PlaneGeometry(),new T.MeshBasicMaterial({map:arrowPattern()}))
  const m=new T.Matrix4(),scale=new T.Vector3()
  const idle=new T.Color(0x38ccff),go=new T.Color(0x42ff9c)
  const panel=new T.PlaneGeometry(.203,.322)
  const displays=[false,true].map(ok=>new T.MeshBasicMaterial({map:readerPattern(ok)}))
  const screens=[]
  for(const [i,l] of lanes.entries()){
    for(const s of [-1,1]){
      // The reader is on the right when entering. Only the optical
      // direction indicator is needed on the way back out.
      const x=l.x+s*(l.half+width/2),j=i*2+(s+1)/2
      const yaw=s>0?0:Math.PI
      arrows.setMatrixAt(j,m.makeRotationY(yaw).scale(scale.set(.173,.19,1))
        .setPosition(x,base+.747,z+s*.909))
    }
    const x=posts[i+1]
    box(ink,x,base+1.081,z+.568,.222,.107,.274)
    box(trim,x,base+1.15,z+.615,.235,.057,.355,0,.46)
    box(ink,x,base+1.17,z+.625,.221,.043,.344,0,.46)
    const screen=new T.Mesh(panel,displays[0])
    screen.name='图书馆 · 正门闸机 · 读卡器'
    screen.rotation.x=.46-Math.PI/2
    screen.position.set(x,base+1.193,z+.637)
    group.add(screen)
    screens.push(screen)
  }
  function draw(lane,i){
    const t=lane.progress,angle=lane.dir*t*t*(3-2*t)*Math.PI/2
    const span=lane.half-.041
    screens[i].material=displays[Number(lane.open)]
    for(const s of [-1,1]){
      const j=2*i+(s+1)/2
      const pivot=lane.x+s*(lane.half-.018)
      glass.setMatrixAt(j,m.makeRotationY(s*angle).scale(scale.set(span,.83,.035))
        .setPosition(pivot-s*span*.5*Math.cos(angle),base+.58,z+span*.5*Math.sin(angle)))
      lights.setMatrixAt(j,m.makeScale(.19,.034,.023)
        .setPosition(lane.x+s*(lane.half+width/2),base+.957,z+s*.9))
      const color=s<0||lane.open?go:idle
      lights.setColorAt(j,color)
      arrows.setColorAt(j,color)
    }
    glass.instanceMatrix.needsUpdate=lights.instanceColor.needsUpdate=arrows.instanceColor.needsUpdate=true
  }
  lanes.forEach(draw)
  glass.instanceMatrix.setUsage(T.DynamicDrawUsage)
  glass.userData.flightDoors=lanes
  glass.userData.closedMatrices=glass.instanceMatrix.array.slice()
  glass.computeBoundingSphere()
  return draw
}

function glassPattern(){
  if(typeof document==='undefined')return null
  return paint(256,448,(c,w,h)=>{
    const tint=c.createLinearGradient(0,h,w,0)
    for(const [at,col] of [[0,'#388baca3'],[.49,'#7fcbdb82'],[.55,'#c4eef6ab'],[1,'#72c7d38a']])
      tint.addColorStop(at,col)
    c.fillStyle=tint;c.fillRect(0,0,w,h)
    c.strokeStyle='#278397';c.lineWidth=9;c.strokeRect(0,0,w,h)
    c.fillStyle='#e4ffffdc'
    for(const y of [83,107])c.fillRect(0,y,w,11)
    c.fillRect(4,4,w-8,4)
  })
}

function readerPattern(ok){
  if(typeof document==='undefined')return null
  return paint(192,304,(c,w,h)=>{
    c.fillStyle='#0d2230';c.fillRect(0,0,w,h)
    c.fillStyle=ok?'#00845a':'#105693';c.fillRect(3,3,w-6,73)
    c.fillStyle='#f5feff';c.textAlign='center';c.font='bold 40px sans-serif'
    c.fillText(ok?'请通行':'请刷卡',96,54)
    if(ok){
      c.strokeStyle='#42ff9c';c.lineWidth=14;c.lineCap='round'
      c.beginPath();c.moveTo(45,166);c.lineTo(80,202);c.lineTo(147,128);c.stroke()
      c.font='bold 28px sans-serif';c.fillText('PASS',96,268)
      return
    }
    c.strokeStyle='#76e7ff';c.lineWidth=7
    c.beginPath();c.roundRect(29,120,134,87,13);c.stroke()
    for(const r of [16,31,46]){
      c.beginPath();c.arc(72,164,r,-.72,.72);c.stroke()
    }
    c.font='bold 28px sans-serif';c.fillText('学生卡',96,268)
  })
}
function arrowPattern(){
  if(typeof document==='undefined')return null
  return paint(96,96,(c,w,h)=>{
    c.fillStyle='#111e26';c.fillRect(0,0,w,h)
    c.fillStyle='#fff'
    for(let i=0;i<11;i++)for(let j=0;j<11;j++){
      if(Math.abs(i-5)<=1&&j>=2||Math.abs(Math.abs(i-5)-j)<=1&&j<=5)
        c.fillRect(5+8*i,5+8*j,6,6)
    }
  })
}
