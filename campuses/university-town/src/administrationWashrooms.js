import * as T from 'three'
import {paint} from './materials.js'
import {flowerRoom,northHall,pierSpacing} from './administrationPlan.js'

// The two rooms meet on a column line, one bay on either side.
// A stall extends from its door into the room in the direction of 'side'.
const north=-14.44,front=-9.725,pitch=1.06,leafWidth=.84
// Fit the ground-floor layout between the rear glazing and the straight
// upper hall. Keep the X axes of the entrances and the stall partitions.
// The upper rear wall and stall dividers end at the inside face of the piers.
const groundEntry=-9.65,groundBack=-14.58,upperBack=flowerRoom.back+.65
const depthScale=(northHall.north-upperBack)/(groundEntry-groundBack)
export const washroomZ=(level,z)=>level===1?z:northHall.north+(z-groundEntry)*depthScale
const porcelain=0xfffef9,chrome=0xb4c8c8,steel=0x687c81,dark=0x354c52
const wall=0xf6f5ee,jade=0x77a89f,trim=0x487974
const rooms=[
  {name:'男卫生间',side:1,accent:'#23607b',en:'MEN'},
  {name:'女卫生间',side:-1,accent:'#914956',en:'WOMEN'}
]
const rowCenter=i=>north+(i+.5)*pitch
let doorMap
function laminate(){
  if(typeof document==='undefined')return null
  // Both sides of each moving leaf use the same recessed panel and vent.
  return doorMap??=paint(192,384,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#e7e7e7');g.addColorStop(.22,'#fff')
    g.addColorStop(.76,'#f4f4f4');g.addColorStop(1,'#c2c2c2')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.strokeStyle='#838383';c.lineWidth=3;c.strokeRect(1,1,w-2,h-2)
    c.strokeStyle='#ffffff';c.lineWidth=2;c.strokeRect(9,9,w-18,h-18)
    c.strokeStyle='#bbb';c.strokeRect(7,7,w-14,h-14)
    for(let i=0;i<5;i++){
      c.fillStyle='#717171';c.fillRect(42,290+i*10,108,5)
      c.fillStyle='#fff';c.fillRect(42,295+i*10,108,2)
    }
  })
}

export function buildAdministrationWashrooms(k,level,y,h){
  const doors=[],taps=[]
  const scale=level===1?1:depthScale,Z=z=>washroomZ(level,z)
  const shape=put=>(color,x,t,z,w,height,d,...angles)=>put(color,x,t,Z(z),w,height,d*scale,...angles)
  const box=shape(k.box),cyl=shape(k.cyl),ell=shape(k.ell)
  const solid=(x,z,w,d)=>k.solid(x,Z(z),w,d*scale)
  const shadow=(x,t,z,w,d)=>k.shadow(x,t,Z(z),w,d*scale)
  const sign=(x,t,z,w,height,yaw,...label)=>k.sign(x,t,Z(z),yaw===0||yaw===Math.PI?w:w*scale,height,yaw,...label)
  function partition(x,z,w,d){
    box(wall,x,y+h/2,z,w,h,d)
    box(0x849795,x,y+.093,z,w+.012,.156,d+.012)
    solid(x,z,w,d)
  }
  // Pale terrazzo, small non-slip tiles, glazed kick strips and inset lights.
  const inside=pierSpacing-.16,width=inside*2
  box(0xe6e6dd,0,y+.011,-12.1,width,.018,4.74)
  for(let i=1;i<28;i++)box(0xc3cac4,-inside+i*width/28,y+.021,-12.1,.008,.002,4.74)
  for(let i=0;i<8;i++)box(0xc3cac4,0,y+.021,-14.14+i*.6,width,.002,.008)
  for(const x of [-pierSpacing+.08,0,pierSpacing-.08])partition(x,-12.1,.16,4.9)
  for(const {side,name,accent,en} of rooms){
    const entry=-side*pierSpacing/2,edge=-side*inside
    const west=side>0?edge:.08,east=side>0?-.08:edge
    for(const [a,b] of [[west,entry-.79],[entry+.79,east]]){
      partition((a+b)/2,front,b-a,.15)
    }
    box(wall,entry,y+(2.34+h)/2,front,1.58,h-2.34,.15)
    for(const s of [-1,1])box(trim,entry+s*.77,y+1.17,front,.055,2.34,.176)
    box(trim,entry,y+2.34,front,1.595,.068,.176)
    box(steel,entry,y+.023,front,1.5,.01,.19)
    box(0xbbab83,entry,y+2.625,front+.087,1.88,.439,.022)
    sign(entry,y+2.625,front+.1,1.84,.402,0,name,level+'F    /    '+en,accent,'#fffef3')
    sign(entry,y+2.63,front-.08,1.5,.31,Math.PI,'出口　·　走廊','EXIT', '#345e5a')
    // The lower plaque stays readable from directly under the lintel.
    sign(entry+1.38,y+1.58,front+.079,.88,.31,0,name,'',accent,'#fffef3')
    const aisle=entry
    for(const z of [-10.55,-12.28,-13.83]){
      box(0xd3d6cc,aisle,y+h-.038,z,1.72,.062,.39)
      box(0xfffdec,aisle,y+h-.081,z,1.61,.027,.326)
    }
    for(const x of [west+.016,east-.016]){
      box(0xc9ded9,x,y+.655,-12.13,.03,.974,4.63)
      box(jade,x,y+1.15,-12.13,.034,.055,4.63)
    }
    // High privacy glass over a washable backsplash lining the north wall.
    const center=(west+east)/2
    box(wall,center,y+1.06,-14.51,east-west,2.12,.048)
    box(0xb7d4cd,center,y+.61,-14.48,east-west,1.18,.02)
    box(trim,center,y+.095,-14.46,east-west,.14,.045)
    box(jade,center,y+1.2,-14.46,east-west,.047,.022)
    for(let i=1;i<11;i++)box(0x9eb7b1,west+i*(east-west)/11,y+.67,-14.466,.007,1,.012)
    for(let i=1;i<4;i++)box(0x9eb7b1,center,y+.3*i,-14.466,east-west,.007,.012)
    box(trim,center,y+2.125,-14.47,east-west,.072,.104)
    box(0xc9e4e6,center,y+(h+2.15)/2,-14.51,east-west,h-2.15,.03)
    for(let i=1;i<5;i++)box(steel,west+i*(east-west)/5,y+(h+2.15)/2,-14.46,.038,h-2.15,.053)
    box(steel,aisle,y+1.954,-14.477,.777,.238,.036)
    for(let i=0;i<7;i++)box(0xeaf4f1,aisle,y+1.86+i*.032,-14.45,.73,.018,.045)
    sign(aisle,y+1.527,-14.477,1.154,.263,0,'请保持清洁','PLEASE KEEP CLEAN','#42766e')
    solid(center,-14.51,east-west,.065)
    sink(edge,side)
    box(steel,aisle,y+.024,-13.92,.21,.006,.21)
    for(let i=-3;i<=3;i++)box(dark,aisle,y+.028,-13.92+i*.022,.17,.003,.012)
  }

  function sink(edge,s){
    const x=edge+s*.38,z=-10.53
    solid(x,z,.758,1.34)
    shadow(x,y+.026,z,1.05,1.69)
    box(0xa98d70,edge+.305*s,y+.464,z,.61,.69,1.29)
    for(const dz of [-.32,.32])box(0xd3b595,edge+.62*s,y+.47,z+dz,.027,.64,.627)
    box(0xeee4d4,x,y+.82,z,.755,.105,1.34)
    box(0x737f7c,edge+s*.046,y+1.657,z,.085,1.02,1.318)
    box(0xb6d6da,edge+s*.098,y+1.657,z,.023,.94,1.245)
    for(const [offset,width] of [[-.324,.096],[-.178,.034],[.431,.048]])
      box(0xd4ebea,edge+s*.111,y+1.656,z+offset,.002,.932,width,0,.27)
    box(0xfffcdb,edge+s*.119,y+2.2,z,.11,.043,1.31)
    for(const dz of [-.324,.324]){
      const u=x+.074*s,v=z+dz
      ell(porcelain,u,y+.867,v,.484,.154,.52)
      ell(0xcddee0,u,y+.927,v,.369,.056,.41)
      cyl(steel,u,y+.952,v,.047,.01,.047)
      cyl(chrome,edge+.178*s,y+1.023,v,.051,.318,.051)
      box(chrome,edge+.308*s,y+1.184,v,.303,.047,.046)
      cyl(steel,u,y+1.15,v,.041,.054,.041)
      taps.push({x:u,z:Z(v)})
    }
    cyl(0x609a8d,edge+.28*s,y+.988,z,.114,.216,.114)
    box(porcelain,edge+.329*s,y+1.121,z,.143,.065,.028)
    sign(edge+s*.113,y+1.32,z,.75,.166,s*Math.PI/2,'节约用水','','#34746c')
    box(porcelain,edge+.166*s,y+1.49,-11.39,.238,.364,.276)
    box(steel,edge+.29*s,y+1.49,-11.39,.012,.204,.038)
    box(porcelain,edge+.21*s,y+1.25,-11.39,.017,.131,.176)
  }

  // Men's three wall urinals and privacy fins.
  for(let i=0;i<3;i++){
    const z=rowCenter(i)
    box(porcelain,-inside+.139,y+.874,z,.211,.934,.393)
    ell(porcelain,-inside+.305,y+.527,z,.535,.376,.432)
    ell(0xbed4d3,-inside+.351,y+.656,z,.394,.139,.318)
    box(chrome,-inside+.249,y+1.215,z,.027,.099,.089)
    box(dark,-inside+.274,y+1.223,z,.03,.031,.049)
    if(i<2){
      box(0xb1cec7,-inside+.4,y+1.046,z+pitch/2,.766,1.303,.038)
      box(trim,-inside+.4,y+1.701,z+pitch/2,.77,.029,.046)
      box(steel,-inside+.786,y+1.046,z+pitch/2,.028,1.309,.044)
    }
  }
  solid(-inside+.39,north+pitch*1.5,.79,pitch*3)

  function stalls(x,back,firstOpen,seated=false){
    const s=Math.sign(back-x),mid=(x+back)/2,depth=Math.abs(back-x)
    const length=pitch*3,center=north+length/2
    box(trim,x,y+2.105,center,.107,.084,length+.16)
    for(let i=0;i<=3;i++){
      const z=north+i*pitch
      box(0xc1d8d1,mid,y+1.12,z,depth,1.897,.044)
      box(trim,mid,y+2.071,z,depth,.035,.053)
      solid(mid,z,depth,.044)
      box(jade,x,y+1.12,z,.078,1.896,.197)
      box(0x536968,x,y+1.46,z,.092,.17,.092)
      box(0xe6f1da,x,y+1.47,z,.098,.081,.052)
      solid(x,z,.083,.197)
      for(const u of [x+s*.06,back-s*.13]){
        cyl(chrome,u,y+.103,z,.054,.168,.054)
        cyl(steel,u,y+.043,z,.102,.042,.102)
      }
      if(i===3)continue
      const v=rowCenter(i),u=back-s*.578
      doors.push({x,z:Z(v),s,progress:0,open:i===firstOpen})
      for(const dy of [.39,1.79])cyl(steel,x,y+dy,v-leafWidth/2,.048,.114,.048)
      shadow(u,y+.025,v,1.14,.846)
      if(seated&&i===0){
        box(porcelain,back-.155*s,y+.64,v,.256,.628,.492)
        cyl(chrome,back-.155*s,y+.958,v,.071,.018,.071)
        ell(porcelain,back-.436*s,y+.246,v,.56,.47,.407)
        ell(0xe0e7e4,back-.436*s,y+.457,v,.573,.071,.455)
        ell(0x91abae,back-.436*s,y+.469,v,.421,.064,.257)
        solid(back-.367*s,v,.734,.485)
      }else{
        box(porcelain,u,y+.05,v,.816,.056,.519)
        ell(0xb4cbc9,u,y+.078,v,.627,.047,.259)
        ell(steel,u+s*.17,y+.099,v,.116,.017,.116)
        for(const dz of [-.19,.19]){
          for(let j=-3;j<=3;j++)box(0xd2d9d5,u+j*.088,y+.089,v+dz,.031,.022,.092)
        }
        cyl(chrome,back-.159*s,y+.492,v,.041,.913,.041)
        box(chrome,back-.091*s,y+.986,v,.161,.095,.108)
        box(steel,back-.177*s,y+.986,v,.029,.05,.059)
      }
      box(porcelain,mid,y+.85,v+.452,.269,.202,.116)
      box(steel,mid,y+.782,v+.391,.185,.026,.011)
      box(porcelain,mid,y+.716,v+.385,.15,.12,.011)
    }
  }
  stalls(-2.27,-.1,1,true)
  stalls(2.06,.1,2)
  stalls(inside-1.97,inside-.02,0)

  // Each hinged door and its pull share one transform and one draw call.
  // The flight system uses a closed-door snapshot until the leaf is open.
  const leaf=leafWidth*scale,pull=.306*scale
  const leaves=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({map:laminate()}),doors.length*2)
  leaves.name='行政楼 · 卫生间隔间门'
  const pose=new T.Object3D(),tint=new T.Color()
  function setDoor(d,i){
    const theta=d.s*d.progress*Math.PI/2
    d.sine=Math.sin(theta);d.cosine=Math.cos(theta)
    d.cx=d.x+d.sine*leaf/2
    d.cz=d.z+(d.cosine-1)*leaf/2
    pose.rotation.y=theta
    pose.position.set(d.cx,y+1.102,d.cz)
    pose.scale.set(.042,1.777,leaf)
    pose.updateMatrix()
    leaves.setMatrixAt(2*i,pose.matrix)
    pose.position.set(d.cx+pull*d.sine,y+1.078,d.cz+pull*d.cosine)
    pose.scale.set(.126,.117,.069)
    pose.updateMatrix()
    leaves.setMatrixAt(2*i+1,pose.matrix)
    leaves.instanceMatrix.needsUpdate=true
  }
  doors.forEach((d,i)=>{
    leaves.setColorAt(i*2,tint.setHex(i%2?0x9abeb3:0x93b7ad))
    leaves.setColorAt(i*2+1,tint.setHex(0x405d5b))
    setDoor(d,i)
  })
  leaves.userData.flightDoors=doors
  leaves.userData.closedMatrices=leaves.instanceMatrix.array.slice()
  doors.forEach((d,i)=>{d.progress=+d.open;setDoor(d,i)})
  k.group.add(leaves)
  const stream=new T.Mesh(new T.CylinderGeometry(.01,.015,.174,7),
    new T.MeshBasicMaterial({color:0x8bd4f2,transparent:true,opacity:.8,depthWrite:false}))
  stream.name='行政楼 · 洗手池水流'
  stream.visible=false
  k.group.add(stream)
  let remaining=0
  function update(dt){
    for(let i=0;i<doors.length;i++){
      const d=doors[i]
      if(d.progress===+d.open)continue
      d.progress=T.MathUtils.clamp(d.progress+dt*(d.open?4:-4),0,1)
      setDoor(d,i)
    }
    if(stream.visible){
      remaining-=dt
      stream.scale.x=stream.scale.z=1+.141*Math.sin(remaining*26)
      stream.visible=remaining>0
    }
  }
  function location(x,z){
    if(z<=Z(-14.55)||z>=Z(front)||Math.abs(x)>=pierSpacing)return ''
    return rooms[+(x>0)].name
  }
  function blocked(x,z,r=.235){
    if(!location(x,z))return false
    for(const d of doors){
      const dx=x-d.cx,dz=z-d.cz
      if(Math.abs(dx*d.cosine-dz*d.sine)<r+.03&&Math.abs(dx*d.sine+dz*d.cosine)<leaf/2+r)return true
    }
    return false
  }
  function action(x,z,show,message){
    if(!location(x,z))return false
    const tap=taps.find(t=>Math.abs(x-t.x)<1.228&&Math.abs(z-t.z)<.388*scale)
    if(tap){
      show('洗手',()=>{
        stream.position.set(tap.x,y+1.039,tap.z)
        stream.visible=true
        remaining=1.8
        message('双手洗净了，感应水龙头会自动关闭。')
      })
      return true
    }
    const d=doors.find(a=>{
      const offset=(x-a.x)*a.s
      return offset>-1.28&&offset<2.16&&Math.abs(z-a.z)<pitch*scale/2
    })
    if(!d||d.progress!==+d.open)return false
    show(d.open?'关闭隔间门':'打开隔间门',()=>{
      const depth=(x-d.x)*d.s
      if(depth>-.255&&Math.hypot(depth,z-d.z+leaf/2)<leaf+.265)
        return message('请稍退一步，留出开门空间。')
      d.open=!d.open
    })
    return true
  }
  return {location,blocked,action,update}
}
