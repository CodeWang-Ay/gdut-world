import * as T from 'three'
import {hallKit,PI} from './campusHallKit.js'
import {randomSource} from './materials.js'
import {diningX as X,diningZ as Z,plinth,balcony,galleryHeight,inUpperDining,outline,curve,north,bayAngle,openBay,inAisle,wingEnd,southEnd} from './secondDiningPlan.js'
import {buildDiningService} from './secondDiningService.js'
import {displayKit} from './secondDiningSigns.js'
import {buildDiningFront} from './secondDiningFront.js'
import {diningRoom,setTable} from './secondDiningRoom.js'
import {upperOpening,upperWindow,buildUpperPortals} from './secondDiningPortals.js'
import {buildDiningStair,stairHole} from './secondDiningStair.js'
import {upperMenu,trayReturn} from './secondDiningLayout.js'
import {buildUpperDining} from './secondDiningUpper.js'

const menu=[
  {name:'豉油鸡饭',shop:'岭南烧味',price:12,color:0xc26432,bg:'#983928'},
  {name:'牛腩河粉',shop:'广府粉面',price:11,color:0xa54b28,bg:'#13695e'},
  {name:'番茄滑蛋饭',shop:'家常小炒',price:9,color:0xf14a2b,bg:'#ae551d'}
]
const cream=0xe3dbc7,white=0xfff8e9,steel=0x3e5050,rail=0x264d47
const dark=0x181e20,east=PI/2

export function dining(parent){
  const k=hallKit(parent,'东二食堂',X,Z)
  const {box:b,out,cyl,ell,person,solid,sign,group,shadow}=k
  const rand=randomSource(857),tables=[]
  group.position.y=plinth
  const displays=displayKit(group)
  k.floor(outline(26),.035,'#d6d5d2')
  // Keep the foundation, balcony and overhang tangent to the same facade.
  for(const [y,r,depth] of [[-plinth,26,.54],[5.43,28.95,.45],[11.28,28.95,.45]]){
    const roof=new T.Shape(outline(r).map(([x,z])=>new T.Vector2(x,-z)))
    if(y===5.43)roof.holes.push(new T.Path(stairHole.map(([x,z])=>new T.Vector2(x,-z))))
    const geo=new T.ExtrudeGeometry(roof,{depth,bevelEnabled:false}).rotateX(-east)
    const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:y<0?0x928978:cream}))
    mesh.name=y<0?'二饭 · 地台':'二饭 · 弧形挑檐'
    mesh.position.y=y;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
  }
  buildDiningService(k)
  function bay(x,z,w,a,i,flare=0){
    const door=openBay(x,z)
    const sn=Math.sin(a),cs=Math.cos(a)
    function tile(color,y,h,depth,d=0,dx=0,width=w+d*flare,inside=false){
      const place=inside?b:out
      place(color,x+d*sn+dx*cs,y,z+d*cs-dx*sn,width,h,depth,a)
    }
    for(const y of [5.62,11.43]){
      tile(cream,y,.87,.21,2.96)
      tile(white,y-.412,.204,.25,2.99)
      tile(rail,y+.987,1.036,.066,2.96,0,.059)
      for(let j=0;j<4;j++)tile(rail,y+.69+j*.243,.062,.07,2.96)
      tile(0xbfb498,y-.46,.22,2.96,1.47,0,.145)
      for(let j=-5;j<=5;j++)tile(j===-4?0xab754d:0xded2be,y-.406,.077,2.85,1.42,w*j/11,.069)
      tile(0xfff4cc,y-.596,.04,1.87,1.55,w*.09,.137,true)
    }
    for(const y of [2.74,8.54]){
      if(y<5?door:(a===east&&z<north.glass)||upperOpening(x,z))continue
      if(y>5)upperWindow(k,x,z,w,a)
      else tile(i%4===2?0x445963:0x374b52,y,5.4,.136)
      displays.add('pane'+(i%6),x+.071*sn,y,z+.071*cs,w,5.4,a)
      for(let j=0;j<4;j++)tile(dark,y-2.04+j*1.36,.078,.24)
      tile(dark,y,5.4,.18,0,-w/2,.074)
      if(i%5===1)tile(cream,y,5.47,.48,.073,0,.297)
      if(y<5){
        tile(0x66818c,y+.14,3.68,.044,-.128,0,w-.112,true)
        tile(cream,.52,1,.46)
        for(const dy of [-1.36,0,1.36])tile(0x30434a,y+dy,.062,.072,-.17)
      }
    }
  }
  const da=bayAngle
  for(let i=0;i<24;i++){
    const a=(i+.5)*da
    bay(...curve(26,a),52*Math.tan(da/2),a,i,2*Math.tan(da/2))
  }
  const southLength=7-southEnd
  for(let i=0;i<10;i++)bay(southEnd+(i+.5)*southLength/10,31,southLength/10,0,i)
  for(let i=0;i<16;i++)bay(33,4-i*2,2,east,i)
  solid((7+southEnd)/2,31,southLength,.38)
  for(const [x,z,w,d] of [[-33,(wingEnd-30)/2,.45,30+wingEnd],[(north.back-33)/2,-30,north.back+33,.45],
    [(-33+southEnd)/2,wingEnd,33+southEnd,.45],[southEnd,(31+wingEnd)/2,.45,31-wingEnd]]){
    solid(x,z,w,d);out(cream,x,5.71,z,w,11.42,d)
  }
  // The west return supports the landing. Only the ground floor extends
  // beneath the north gallery. Its upper windows are recessed four metres.
  const corner=north.corner
  out(cream,(north.back+corner)/2,2.71,-30,corner-north.back,5.42,.42)
  solid((north.back+corner)/2,-30,corner-north.back,.42)
  out(cream,corner,2.71,(-30+north.edge)/2,.42,5.42,30+north.edge)
  solid(corner,(-30+north.edge)/2,.42,30+north.edge)
  out(cream,(corner+33)/2,2.71,north.edge,33-corner,5.42,.42)
  solid((corner+33)/2,north.edge,33-corner,.42)
  const front=buildDiningFront(k,displays)
  buildUpperPortals(k)
  buildDiningStair(k)
  const upper=buildUpperDining(group,displays)
  const room=hallKit(group,'二饭 · 一楼用餐区',0,0)
  diningRoom(room,displays)
  function prepare(p){
    front.prepare(p)
    room.group.visible=(!p.aerial||p.y<16)&&Math.abs(p.x-X)<102&&Math.abs(p.z-Z)<102
    upper.group.visible=room.group.visible
  }

  // Kitchen, warm counter lamps, three staffed service windows.
  b(0xbab6b1,-12,2.719,-16.48,41.8,5.37,26.69)
  solid(-12,-16.48,41.8,26.69)
  sign(8.92,3.62,-26.5,5.33,1.2,east,'餐具回收','请循黄色地标')
  for(const [index,dish] of menu.entries()){
    const z=-22+index*7.3
    dish.z=z
    b(0x74716e,9.1,2.318,z,.45,4.55,7.21)
    b(0x39484a,9.357,1.83,z,.16,2.17,6.86)
    sign(9.465,3.88,z,6.84,1.363,east,dish.shop,dish.name+'     ¥ '+dish.price,'#595859','#ffffff')
    b(0xdad5cf,10.91,.517,z,1.03,1.01,7.155)
    b(white,10.89,1.04,z,1.23,.12,7.197)
    solid(10.13,z,2.76,7.18)
    b(0xffe695,11.442,.124,z,.043,.098,7.16)
    for(let j=-2;j<=2;j++)b(0xb6b3ac,11.432,.568,z+j*1.34,.029,.785,.019)
    b(0xfff9e6,9.45,4.55,z,.135,.076,7.16)
    for(const j of [-1,1]){
      b(steel,10.88,1.77,z+j*3.32,.071,1.42,.08)
      b(0xeab752,10.32,2.374,z+j*1.55,.34,.18,.34)
      b(white,10.32,2.271,z+j*1.55,.28,.04,.28)
      cyl(steel,10.32,2.81,z+j*1.55,.032,.72,.032)
      b(0xc6c6b6,9.513,1.785,z+j*2.61,.19,1.527,.82)
      b(0x273a42,9.637,1.864,z+j*2.61,.067,.682,.657)
    }
    b(white,10.67,2.23,z,.225,.072,6.76)
    b(0xfffab8,10.67,2.18,z,.19,.035,6.62)
    b(steel,11.15,1.29,z-2.86,.21,.37,.35)
    b(0x90e0cc,11.277,1.34,z-2.86,.051,.191,.28)
    for(let j=-2;j<=2;j++){
      const pz=z+j*1.066
      b(0x99a6a0,10.968,1.149,pz,.764,.123,.977)
      b(0x525854,10.968,1.213,pz,.695,.029,.911)
      for(let n=0;n<12;n++)ell([dish.color,0xe8c989,0x609640,0xe69d34,0x944127][j+2],
        10.71+rand()*.52,1.257+rand()*.036,pz-.346+rand()*.691,.179,.106,.181,rand()*PI)
    }
    sign(11.49,.531,z,2.59,.541,east,dish.name+'　¥'+dish.price,'',dish.bg)
    person(9.98,.04,z,east,white,'cook')
    shadow(11.29,.046,z,1.467,9.83)
  }
  b(0x498177,10.16,.68,-26.62,2.21,1.31,1.78)
  solid(10.16,-26.62,2.21,1.78)
  for(const q of [-1,1])for(let i=0;i<8;i++)
    b(i%2?0xa3baba:0xe2ece6,10.59,1.36+i*.041,-26.62+q*.41,.439,.046,.58)
  sign(11.28,.769,-26.62,1.55,.429,east,'餐具归还')
  function table(x,z){
    if(x< -21.5&&z<4)return
    if(z>wingEnd-1.1&&x<southEnd+1.1||inAisle(x,z))return
    if(setTable(room,x,z,rand))tables.push({x,z})
  }
  for(const z of [-24,-20,-16,-8,-4,0])for(const x of [15.5,18.05,22.6,25.17,29.6])table(x,z)
  for(const z of [3.52,6.64,9.76,13.32,16.55,19.78,23.46,26.59])for(const x of [-29.85,-25.9,-23.35,-17.85,-15.3,-9.8,-7.25,-2.06,2.03,6.35,9.66,15.5,18.05,22.6,25.17,29.6]){
    if(Math.hypot(Math.max(0,x-7),Math.max(0,z-5))<23.5)table(x,z)
  }
  person(26.3,.04,-9.89,2.32,0x5089ab)
  solid(26.3,-9.89,.49,.49)
  for(const [x,z,shirt] of [[12.14,-19.8,0xe8d5bc],[12.13,-16.44,0x364057],[12.04,-5.87,0xa05453]]){
    room.person(x,.04,z,-east,shirt)
    room.solid(x,z,.39,.48)
  }
  room.finish()
  displays.finish()
  k.finish()

  const tray=new T.Group()
  group.add(tray)
  const food=hallKit(tray,'二饭餐盘',0,0)
  food.box(0x22252a,0,.851,0,.58,.034,.411)
  for(const s of [-1,1])food.box(0x3b4148,0,.873,.198*s,.58,.042,.022)
  food.cyl(0xb5bdbc,.128,.9,0,.179,.075,.272)
  for(let i=0;i<16;i++)food.ell(i%2?0x659433:0xe89839,.13+rand()*.109-.05,.94+rand()*.02,.105-rand()*.21,.04,.038,.064)
  for(const x of [.247,.266])food.line(0x714733,[x,.893,-.17],[x,.893,.17],.005)
  food.finish()
  const meals=menu.map((choice,i)=>{
    const m=hallKit(tray,choice.name,-.089,0)
    if(i===1){
      m.cyl(0x212526,0,.929,0,.306,.129,.306)
      m.cyl(white,0,.996,0,.309,.015,.309)
      m.cyl(0xc89949,0,1.004,0,.28,.008,.28)
      for(let j=0;j<14;j++)m.ell(0xffe9b3,(rand()-.5)*.11,1.01+rand()*.014,(rand()-.5)*.08,.135,.014,.028,rand()*PI)
      for(let j=0;j<5;j++)m.box(0x9b4c25,Math.sin(j*1.28)*.08,1.031,Math.cos(j*1.28)*.08,.047,.041,.044,j*2)
    }else{
      m.cyl(0xb4babb,0,.902,0,.301,.071,.301)
      m.ell(0xfff1d2,0,.937,0,.248,.121,.248)
      if(i===0)for(let j=-2;j<=2;j++){
        m.ell(0x9d4527,j*.034,.999,-.018,.065,.029,.127,-.254)
        m.ell(0xf0b281,j*.034,1.012,-.018,.043,.021,.111,-.254)
      }
      else for(let j=0;j<16;j++)m.ell(j%2?choice.color:0xffc126,(rand()-.5)*.153,1+rand()*.017,(rand()-.5)*.139,.059,.038,.043,j*2)
    }
    for(let j=-2;j<=2;j++)m.ell(j%2?0x438345:0x699e34,.019*j,i===1?1.039:.988,.082,.026,.018,.065,j*.38)
    m.finish()
    return m.group
  })
  tray.visible=false
  let dish=null,seat=null,empty=false
  function reset(){dish=null;seat=null;empty=false;tray.visible=false}
  function blocked(x,z,r,ground=plinth){
    if(seat)return true
    const level=galleryHeight(x,z,ground,r)
    if(level!==undefined)return level===null
    x-=X;z-=Z
    if(x>=7&&z>=north.edge-r&&Math.abs(Math.hypot(x-7,Math.max(0,z-5))-26)<r+.2&&!openBay(x,z))return true
    if(front.blocked(x,z,r))return true
    return k.blocked(x,z,r,0)||room.blocked(x,z,r,0)
  }
  function action(p,show,message){
    const x=p.x-X,z=p.z-Z,upstairs=inUpperDining(p.x,p.z,p.ground)
    const drop=upstairs?trayReturn:{x:11.32,z:-26.62}
    if(seat){
      show('用餐完毕，起身',()=>{
        Object.assign(p,seat)
        seat=null;empty=true;tray.visible=false
        message(upstairs?'吃饱了！请把餐盘送到窗口左边的回收台。':'吃饱了！请把餐盘送到窗口最右侧。')
      })
    }else if(empty&&Math.hypot(x-drop.x,z-drop.z)<2.56){
      show('归还餐盘',()=>{reset();message('餐盘已归还，谢谢参与光盘行动！')})
    }else if(!dish&&(upstairs?z>-1.1&&z<2.3:x>11&&x<14.8)){
      const choice=(upstairs?upperMenu:menu).find(meal=>Math.abs(upstairs?x-meal.x:z-meal.z)<3.49)
      if(choice)show('点一份'+choice.name+' · ¥'+choice.price,()=>{
        dish=choice
        message(choice.name+'做好了，靠近空位就能入座。')
      })
    }else if(dish&&!empty){
      const t=(upstairs?upper.tables:tables).find(t=>Math.hypot(x-t.x,z-t.z)<2.34)
      if(t)show('坐下吃'+dish.name,()=>{
        seat={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch}
        const side=z<t.z?-1:1
        Object.assign(p,{x:X+t.x+.456,z:Z+t.z+side*.721,yaw:side===1?0:PI,pitch:-.705})
        tray.position.set(t.x+.456,upstairs?balcony-plinth:0,t.z+side*.071)
        tray.visible=true
        meals.forEach((meal,i)=>{meal.visible=menu[i]===dish||upperMenu[i]===dish})
        message('开饭！'+dish.name+'，慢慢享用。')
      })
    }else if(!upstairs&&Math.hypot(x-26.3,z+9.89)<2.5){
      show('和同学聊二饭',()=>message('同学说「直走就能点餐。我今天选牛腩河粉，吃完记得还餐盘。」'))
    }
  }
  function hud(p){
    const upstairs=inUpperDining(p.x,p.z,p.ground)
    if(seat)return '正在享用'+dish.name+'　·　用餐后按 E 起身'
    if(empty)return upstairs?'请到粤式烧腊左侧归还餐盘':'请到点餐区最右端归还餐盘'
    if(dish)return '已取餐 · '+dish.name+'　靠近空位'
    return upstairs?'走近窗口按 E 点餐　·　回收台旁的楼梯通往一楼':'走近窗口按 E 点餐　·　沿大厅往西可上二楼'
  }
  return {blocked,action,hud,reset,prepare,seated:()=>!!seat}
}
