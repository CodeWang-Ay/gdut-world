import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'
import {hallKit} from './campusHallKit.js'
import {buildTwinGarden,innerPaths} from './twinGarden.js'
import {twinWest,twinWalks,twinBuildings,twinEntryHalf,twinAt,twinRooms,twinRoomAt} from './twinPlan.js'
import {buildTwinStair,twinStairHeight} from './twinStairs.js'
import {valleyRooms} from './valleyRooms.js'

const ivory=0xece2ca,trim=0xf4eddb,jade=0x808e62,steel=0x455d55,stone=0xc9c3b4
const sides=[-1,1]

// Single tile mesh for both buildings. The fixed world-space pattern lines
// up across the stairs, split slabs and covered approaches to the garden.
function paving(k){
  const positions=[],uv=[],indices=[]
  function tile(a,b,n,s,y){
    const i=positions.length/3
    for(const [x,z] of [[a,n],[a,s],[b,s],[b,n]]){
      positions.push(x,y+.026,z)
      uv.push(x/6,z/6)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  function finish(){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    const map=typeof document==='undefined'?null:paint(512,512,(c,w,h)=>{
      const rnd=randomSource(503)
      c.fillStyle='#a29d91';c.fillRect(0,0,w,h)
      for(let i=0;i<8;i++)for(let j=0;j<8;j++){
        c.fillStyle=['#d2cec0','#cec9bb','#d6d2c6','#cfcbbf'][Math.floor(rnd()*4)]
        c.fillRect(i*64,j*64,63,63)
      }
      grain(c,w,h,rnd,13)
    })
    const floor=new T.Mesh(geometry,new T.MeshLambertMaterial({map}))
    floor.receiveShadow=true
    floor.name='教一教二 · 廊道地砖'
    k.group.add(floor)
  }
  return {tile,finish}
}

// Rail breaks and walkable slabs use the same tower extents.
function guard(k,a,b,y,v,turn=false){
  const length=b-a
  if(length<.06)return
  const along=(color,h,offset,size,width,depth)=>turn
    ?k.box(color,v,y+h,offset,depth,width,size)
    :k.box(color,offset,y+h,v,size,width,depth)
  along(jade,-.19,(a+b)/2,length,.32,.16)
  for(const h of [.3,.56,.8,1.04])along(steel,h,(a+b)/2,length,.054,.06)
  const n=Math.ceil(length/2.65)
  for(let i=0;i<=n;i++)along(steel,.52,a+length*i/n,.064,1.04,.064)
}

function wing(k,building,row,tile){
  const {a,b,towers,axes,id}=building,{z,side}=row
  const {box,out}=k,x=(a+b)/2,w=b-a
  const accent=id===1?0x849868:0xada371
  for(let floor=1;floor<=5;floor++){
    const y=4*floor
    out(ivory,x,y-.18,z,w,.36,16)
    for(const s of sides){
      out(accent,x,y-.29,z+s*7.97,w,.18,.18)
      out(trim,s<0?a:b,y-.27,z,.17,.33,16)
      if(floor<5)guard(k,z-8,z+8,y,s<0?a+.07:b-.07,true)
    }
    if(floor===5)continue
    tile(a,b,z-8,z+8,y)
    guard(k,a,b,y,z+side*7.94)
    for(let j=1;j<towers.length;j++)guard(k,towers[j-1].b,towers[j].a,y,z-side*7.94)
  }
  // The end elevations are largely pale panels, recessed under the eaves.
  // The return at each corner remains a passage to the other gallery.
  for(const s of sides){
    const end=s<0?a:b
    for(let i=1;i<5;i++){
      const u=end-s*.21
      out(trim,u,i*4+1.83,z,.32,3.66,9.4)
      box(accent,end+s*.04,i*4+.12,z,.15,.24,10.4)
      for(const t of sides){
        box(0x344751,end-s*.14,i*4+2.03,z+t*4.27,.25,2.52,.72)
        box(0x889a95,end+s*.01,i*4+2.57,z+t*4.27,.08,.072,.76)
      }
      k.solid(u,z,.32,9.4,i)
    }
  }
  // Outer columns stop above the two vehicle lanes and the garden entrance.
  const n=Math.ceil((w-1.1)/7)
  for(let i=0;i<=n;i++){
    const center=a+.55+(w-1.1)*i/n
    for(const s of sides){
      const tower=s===-side&&towers.find(t=>Math.abs(center-t.x)<5.45)
      // Put the inner supports on the stair piers or the outer jambs.
      let u=center
      if(tower){
        const offset=center-tower.x
        u=tower.x+(offset<0?-1:1)*(Math.abs(offset)<3?2.04:5.45)
      }
      const raised=axes.some(v=>Math.abs(v-u)<6.35)||Math.abs(u-twinWalks[0])<3.15
      const v=z+s*7.62
      out(ivory,u,raised?12:10,v,.48,raised?16:20,.48)
      if(!raised){
        box(0x9d9586,u,.29,v,.51,.58,.51)
        k.solid(u,v,.5,.5)
      }else for(let f=1;f<5;f++)k.solid(u,v,.5,.5,f)
    }
  }
  // Two continuous roofs, with narrow coping, service runs and expansion joints.
  box(0xd5ccbc,x,20.025,z,w,.05,16)
  for(const s of sides){
    box(trim,x,20.235,z+s*7.9,w,.4,.2)
    box(trim,x+s*(w/2-.1),20.235,z,.2,.4,15.7)
    for(const dz of [6.8,7.17])box(0x928f82,x,20.11,z+s*dz,w-.5,.1,.082)
  }
  for(let i=1;i<n*2;i++)box(i%6===0?0x9b9487:0xb9b1a5,a+w*i/(2*n),20.06,z,i%6===0?.135:.035,.02,15.65)
  for(const dz of [-4,0,4])box(0xb7afa1,x,20.06,z+dz,w-.4,.02,.04)
}

function crossDeck(k,building,tower,tile){
  const {x,z,a,b}=tower,{entry}=building
  buildTwinStair(k,tower)
  for(let level=1;level<=5;level++){
    const y=4*level
    // Never bridge the stair opening with a solid floor plate.
    for(const [l,r] of [[a,x-2.15],[x+2.15,b]]){
      k.out(stone,(l+r)/2,y-.18,z,r-l,.36,17)
      if(level<5)tile(l,r,z-8.5,z+8.5,y)
    }
    for(const s of sides){
      k.out(stone,x,y-.18,z+s*6.875,4.3,.36,3.25)
      if(level<5)tile(x-2.15,x+2.15,z+s*6.875-1.625,z+s*6.875+1.625,y)
      const edge=s<0?a+.06:b-.06
      if(level===5){
        k.out(jade,edge,y-.16,z,.2,.42,17)
        k.box(trim,edge,y+.12,z,.2,.22,17)
      }else if(level===2&&s<0&&a===building.a){
        guard(k,z-8.5,entry-twinEntryHalf,y,edge,true)
        guard(k,entry+twinEntryHalf,z+8.5,y,edge,true)
      }else guard(k,z-8.5,z+8.5,y,edge,true)
    }
  }
  k.box(0x3e6253,x,2.95,z+5.17,3.3,.56,.13)
  k.sign(x,2.95,z+5.25,3.24,.52,0,'← 楼梯入口','','#3e6253')
  if(a===building.a){
    k.box(jade,a-.1,15.52,z,.22,.86,16.86)
    k.sign(a-.22,15.53,z,5.3,.8,-Math.PI/2,building.id===1?'第一教学楼':'第二教学楼','','#727f59')
  }
}

function garden(k,building,trees,tile){
  const {a,b,z,axes,towers}=building
  let start=a
  for(const end of [...axes.map(x=>x-6),b]){
    tile(start,end,z-24.5,z+24.5,0)
    start=end+12
  }
  for(let i=1;i<towers.length;i++){
    // Keep both underpasses clear, including the narrow last bay of 教一.
    const left=towers[i-1].b+1,right=towers[i].a-1
    let u=left
    for(const edge of [...axes.filter(x=>x>left&&x<right).map(x=>x-6.3),right]){
      const w=edge-u,center=(edge+u)/2
      if(building.id===1&&w>20&&i>=2&&i<=3){
        innerPaths(k,trees,center,z,w,i===3)
      }else if(w>4){
        k.box(0xb3ad9a,center,.105,z,w,.19,10.3)
        k.out(0x738745,center,.21,z,w-.38,.05,9.92)
        const n=Math.ceil(w/9)
        for(let j=0;j<n;j++){
          const tx=u+(j+.5)*w/n,tz=z+(j%2===0?1.35:-1.35)
          trees.push({x:tx,z:tz,h:10.8+(i+j)%3*1.55,y:.23})
          k.shadow(tx,.25,tz,8,7)
        }
        k.solid(center,z,w,10.3,0)
        for(const s of sides){
          k.box(0x867359,center,.46,z+s*5.04,Math.min(4.6,w-.8),.14,.48)
          for(const dir of sides)k.box(stone,center+dir*(Math.min(4.6,w-.8)/2-.32),.28,z+s*5.04,.23,.38,.4)
        }
      }
      u=edge+12.6
    }
  }
  for(const s of sides){
    const v=z+s*24.48
    k.box(0x3e6253,twinWalks[0],3.18,v,5.8,.81,.27)
    k.sign(twinWalks[0],3.18,v+s*.154,5.45,.69,s<0?Math.PI:0,building.name+'   中庭楼梯','','#3e6253')
  }
}

export function buildTwinTeaching(scene){
  const k=hallKit(scene,'教一教二 · 五层教学楼与中庭',0,0)
  const courtyardTrees=[],floors=paving(k)
  for(const x of twinWalks)floors.tile(x-2.5,x+2.5,521.5,578.5,0)
  buildTwinGarden(k,courtyardTrees)
  for(const building of twinBuildings){
    for(const row of building.wings)wing(k,building,row,floors.tile)
    for(const t of building.towers)crossDeck(k,building,t,floors.tile)
    garden(k,building,courtyardTrees,floors.tile)
  }
  floors.finish()
  const rooms=valleyRooms(k,twinRooms,twinRoomAt)
  k.finish()
  function height(x,z,prev=0,r=.235){
    const building=twinAt(x,z)
    if(!building){
      // Let pedestrians cross the radius of the outdoor vehicle footprint.
      if(prev<.25&&twinAt(x,z,r))
        return k.blocked(x,z,r,0)?null:0
      return
    }
    const {towers,wings,a,b,entry}=building,dz=Math.abs(z-building.z)
    if(dz<=5.25+r){
      for(const t of towers){
        const h=twinStairHeight(t,x,z,prev,r)
        if(h!==undefined)return h
      }
    }
    const level=Math.round(prev/4),y=level*4,margin=r+.125
    if(level<0||level>=5||k.blocked(x,z,r,level))return null
    if(level>0){
      const bridge=level===2&&Math.abs(z-entry)<twinEntryHalf-margin&&x<a+1
      if(!bridge&&(x<=a+margin||x>=b-margin))return null
      if(dz>=24.5-margin)return null
      if(dz<=8.5+margin&&!bridge&&!towers.some(t=>x>t.a+margin&&x<t.b-margin))return null
    }
    const row=wings[z<building.z?0:1],depth=Math.abs(z-row.z)
    if(depth<=5.63+r){
      const room=row.levels[level].find(o=>Math.abs(x-o.x)<=o.width/2+.09+r)
      if(room){
        if(Math.abs(x-room.x)>=room.width/2-.09-r)return null
        if(depth>=5.37-r&&!room.doors.some(door=>Math.abs(door-x)<.755-r))return null
        if(depth<=5.5)return rooms.height(room,x,z,r,prev)
      }
    }
    return Math.abs(prev-y)<.26?y:null
  }
  function location({x,z,ground=0}){
    const building=twinAt(x,z)
    if(!building||ground>16.8)return
    const room=twinRoomAt(x,z,ground)
    if(room)return room.label+' · '+room.kind
    const floor=Math.round(ground/4)+1
    const inside=Math.abs(z-building.z)<8.5
    const onStair=inside&&Math.abs(z-building.z)<=5.25&&building.towers.some(t=>Math.abs(x-t.x)<=2.15)
    const from=Math.floor(ground/4)+1
    if(onStair&&Math.abs(ground%4-2)<1.9)return building.name+' · '+from+'–'+(from+1)+' 层楼梯'
    return building.name+' · '+floor+' 楼'+(onStair?'楼梯平台':inside?'中庭':'走廊')
  }
  function hint(p){
    const b=twinAt(p.x,p.z)
    if(!b)return
    if(twinRoomAt(p.x,p.z,p.ground))return p.y!=null?'按 E 起身，回到过道':'沿中间通道走，靠近空位按 E 自习'
    if(p.z>b.z+5&&p.z<b.z+9)return '沿楼梯侧面绕到北侧，面向楼梯靠右上楼'
    if(Math.abs(p.z-b.z)<9)return '楼梯入口在北侧。面向楼梯，靠右上楼，半层平台折返，靠左下楼'
    return '蓝色门牌下可进教室，穿过内廊到中庭楼梯'
  }
  return {height,location,hint,courtyardTrees,prepare:rooms.prepare,seat:rooms.seat}
}

// Share the existing campus controls, seating and location HUD with 教三至教六.
export function teachingAccess(valley,twins){
  const at=p=>p.x>=twinWest?twins:valley
  return {...valley,courtyardTrees:[...valley.courtyardTrees,...twins.courtyardTrees],
    height:(x,z,y,r)=>x>twinWest-3?twins.height(x,z,y,r):valley.height(x,z,y,r),
    prepare(p){valley.prepare(p);twins.prepare(p)},
    hint:p=>at(p).hint(p),location:p=>at(p).location(p),seat:p=>at(p).seat(p)}
}
