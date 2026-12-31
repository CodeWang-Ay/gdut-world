import {westFence} from './dormFence.js'
import {hallKit} from './campusHallKit.js'
import * as T from 'three'
import {boxKit,paint,grain,randomSource} from './materials.js'
import {FIFTH,STOREY,EAST_DECK,within} from './eastPaths.js'
import {WEST as w,columns,roomLocal,restroomSide,isTerrace} from './westPaths.js'
import {buildQuilt,buildDryingRack} from './drying.js'
import {buildWashroom} from './publicWashroom.js'

function ceramic(base,nx,nz,grout,edge){
  const rnd=randomSource(581)
  const map=paint(512,512,(c,W,H)=>{
    c.fillStyle=grout;c.fillRect(0,0,W,H)
    const tile=64
    for(let x=0;x<W;x+=tile)for(let y=0;y<H;y+=tile){
      c.fillStyle=base;c.fillRect(x+edge,y+edge,tile-edge,tile-edge)
      c.fillStyle='rgba(77,52,36,'+rnd()*.16+')'
      c.fillRect(x+edge,y+edge,tile-edge,tile-edge)
      c.fillStyle='#fffef256';c.fillRect(x+edge,y+edge,1,tile-edge)
      c.fillRect(x+edge,y+edge,tile-edge,1)
      c.fillStyle='#342b2533';c.fillRect(x+tile-1,y+edge,1,tile-edge)
    }
    grain(c,W,H,rnd,21)
  })
  map.repeat.set(nx/8,nz/8)
  return new T.MeshStandardMaterial({map,roughness:.76})
}

function balconyRail(b,line,rail,y){
  const depth=2*w.mid,end=w.center-2.35,mid=(end+w.edge)/2
  const ends=[.13,depth-.13]
  const spans=Math.ceil((ends[1]-ends[0])/2.3)
  const posts=Array.from({length:spans+1},(_,i)=>ends[0]+(ends[1]-ends[0])*i/spans)
  for(const h of [.35,.61,.88,1.145]){
    const r=h>1?.056:.042
    line(rail,[w.rail,y+h,ends[0]],[w.rail,y+h,ends[1]],r)
    for(const z of ends)line(rail,[w.rail,y+h,z],[end,y+h,z],r)
  }
  for(const [x,z] of [
    ...posts.map(z=>[w.rail,z]),
    ...ends.flatMap(z=>[[mid,z],[end-.07,z]])
  ]){
    b(rail,x,y+.64,z,.075,1.004,.091)
    b(rail,x,y+.174,z,.126,.026,.144)
  }
}

// The ground panels fit the soffit or the lower edge of the bridge beam.
export function westGroundRail({sharedDeck=true}={}){
  const group=new T.Group()
  const kit=hallKit(group,'东八 · 西侧一楼通顶围栏',0,0)
  // Free flight skips individual thin bars. Sweep one panel per side.
  const panels=hallKit(group,'西侧围栏碰撞',0,0)
  panels.group.visible=false
  westFence(kit.out,{sharedDeck,barrier:(...args)=>panels.out(0,...args)})
  panels.finish()
  kit.finish()
  return group
}

export function buildWestWing(dorm,sharedDeck=false,interiors=true){
  const group=new T.Group()
  group.name='东八 · 西端公厕与公共阳台'
  dorm.add(group)
  const {box:b,line,done}=boxKit(group,20)
  // The gallery only spans the gap between the two washrooms. The balcony
  // continues past both exterior walls to the north and south façades.
  const end=w.center-2.35,mid=(end+w.edge)/2,width=end-w.edge
  const hallDepth=w.oddWall-w.evenWall,depth=2*w.mid
  const tileCount=Math.round(depth/.16)
  const hall=ceramic('#e3dfd6',8,19,'#a29d92',1.05)
  const tiles=ceramic('#d2bfae',15,tileCount,'#514942',3.3)
  const curb=ceramic('#d0bba6',2,tileCount,'#514942',3.4)
  const face=ceramic('#c6b099',tileCount,1,'#544941',3.6)
  const rail=new T.MeshStandardMaterial({color:'#346158',metalness:.33,roughness:.29})
  const tube='#b6b0a1',cream='#ece0bf',clay='#bd8771'
  const panel=new T.MeshBasicMaterial({color:'#fff4da'})
  // The paired rooms and their exported copies share geometry, including signs.
  const washTemplate=new T.Group(),water=new T.Group()
  const wash=interiors&&buildWashroom(washTemplate,water),rooms=[]
  if(interiors)group.add(water)
  else for(const z of [w.evenWall/2,depth-w.evenWall/2])
    b(cream,w.center,11.55,z,4.7,23.1,w.evenWall)
  for(let i=0;i<7;i++){
    const y=i*STOREY
    if(interiors)for(const side of [0,1]){
      const room=washTemplate.clone()
      room.position.set(w.center,y,side*2*w.mid)
      room.rotation.y=Math.PI*side
      room.name=(i+1)+'F · '+(side?'单':'双')+'号侧公共卫生间'
      rooms.push(room)
      group.add(room)
    }
    b('#cec9bb',w.center,y-.123,w.mid,4.7,.237,hallDepth)
    b(hall,w.center,y-.005,w.mid,4.7,.015,hallDepth)
    // The third floor opens directly onto the full-width shared deck.
    if(!sharedDeck||y!==EAST_DECK){
      b(clay,mid,y-.124,w.mid,width,.224,depth)
      b(tiles,mid,y-.006,w.mid,width,.02,depth)
      b(curb,w.rail,y+.081,w.mid,.32,.162,depth)
      b(face,w.rail+.16,y+.081,w.mid,.006,.16,depth)
      for(const z of [.13,depth-.13])b('#c4ac96',mid,y+.079,z,width,.158,.23)
      if(i)balconyRail(b,line,rail,y)
    }
    for(const [x,z] of columns){
      line(cream,[x,y,z],[x,y+3.12,z],.246)
      for(const h of [.076,2.945])line(tube,[x,y+h-.074,z],[x,y+h+.074,z],.262)
    }
    for(const x of [-39.59,-35.76])b('#d6cab7',x,y+3.013,w.mid,.45,.265,hallDepth)
    for(const s of [-1,1]){
      const z=w.mid+s*5.44
      for(const x of [-39.77,-35.44]){
        line(x< -39?'#af7966':'#e2ddd2',[x,y,z],[x,y+3.18,z],.068)
        for(const h of [.18,1.14,2.92])line(tube,[x,y+h-.036,z],[x,y+h+.036,z],.081)
      }
      b('#d6cab7',w.center,y+3.012,w.mid+s*2.79,4.7,.269,.432)
      // Riser and clips stay flush to the outside of the washroom wall.
      const riser=end-.036,drainZ=w.mid+s*(w.mid-.54)
      line(tube,[riser,y-.18,drainZ],[riser,y+3.12,drainZ],.036)
      for(const h of [.28,1.85,2.87])line(cream,[riser,y+h-.03,drainZ],[riser,y+h+.03,drainZ],.043)
      line(tube,[riser,y+2.96,drainZ],[riser,y+2.96,z],.032)
      line(tube,[riser,y+2.96,z],[-39.77,y+2.96,z],.032)
      const lightZ=w.mid+s*(w.mid-w.evenWall/2)
      b(tube,mid,y+3.01,lightZ,.196,.086,1.19)
      b(panel,mid,y+2.951,lightZ,.145,.036,1.12)
    }
    for(const z of [9.61,13.7,17.79]){
      b(tube,w.center,y+3.005,z,.191,.093,1.215)
      b(panel,w.center,y+2.938,z,.136,.051,1.14)
    }
  }
  const roofWidth=w.flight-w.edge,roofMid=(w.flight+w.edge)/2
  b('#cec9bb',roofMid,23.16,w.mid,roofWidth,.45,depth)
  b('#968e7f',roofMid,23.423,w.mid,roofWidth,.092,depth)
  // Wrap the roof parapet and its pale cap continuously around the west end.
  for(const [color,y,h,t] of [['#c9c2b2',23.765,.612,.161],[cream,24.084,.052,.205]]){
    b(color,w.edge+.081,y,w.mid,t,h,depth)
    for(const z of [.082,depth-.082])b(color,roofMid+.081,y,z,roofWidth-.162,h,t)
  }
  done()
  if(!interiors)return
  group.add(westGroundRail({sharedDeck}))
  const quilt=buildQuilt(),rack=buildDryingRack()
  quilt.position.set(w.rail,FIFTH,w.quilt)
  rack.position.set(-41.6,FIFTH,w.rack)
  group.add(quilt,rack)

  const spots=[
    {label:'五楼西阳台',x:-41.32,z:15.36,yaw:.773,pitch:-.49},
    {label:'西楼梯',x:-38.74,z:13.21,yaw:-1.64,pitch:.045},
    {label:'双号侧公厕',x:w.center,z:10.72,yaw:0,pitch:.015},
    {label:'单号侧公厕',x:w.center,z:16.68,yaw:Math.PI,pitch:.015}
  ].map(p=>({...p,ground:FIFTH}))
  let running=false
  const closeTap=()=>{running=false;wash.setWater(false)}
  function nearTap({x,z}){
    const side=restroomSide(x,z)
    if(!side)return false
    const local=roomLocal(x,z,side)
    return local.z>=5.76&&Math.hypot(local.x-wash.sink.x,local.z-wash.sink.z)<1.22
  }
  function action(p,show){
    if(nearTap(p)){
      return show(running?'关水龙头':'开水龙头',()=>{
        if(running)return closeTap()
        const odd=restroomSide(p.x,p.z)==='odd'
        water.position.set(w.center,p.ground,odd?w.mid*2:0)
        water.rotation.y=odd?Math.PI:0
        wash.setWater(true)
        running=true
      })
    }
    if(p.ground===FIFTH&&isTerrace(p.x,p.z)&&Math.abs(p.z-w.quilt)<1.91&&p.x<w.rail+1.78){
      show(quilt.visible?'收被子':'晾被子',()=>{quilt.visible=!quilt.visible})
    }
  }
  function update(p){
    // Interior fixtures are hidden by the floors and solid party walls.
    for(const room of rooms){
      room.visible=!p.caption&&(p.aerial||p.z<0||p.z>depth||p.x<end||
        Math.abs(p.ground-room.position.y)<STOREY)
    }
    if(!running)return
    if(!nearTap(p)||p.ground!==water.position.y||p.aerial)return closeTap()
    wash.update(performance.now()/1000)
  }
  return {spots,rooms,washTemplate,action,update,closeTap,get running(){return running},
    get airing(){return quilt.visible},
    blocked:(x,z)=>within(x,z,wash.colliders,.18)}
}
