import {buildProps} from './props.js'
import {hallKit} from './campusHallKit.js'
import {marketSite} from './eastDirectory.js'
import {MathUtils} from 'three'

// South-facing shopfront. The local axes now match the north-up campus
// map: u increases eastwards and v increases towards the street.
const [cx,cz,width,depth]=marketSite
const upper=4.62,top=-2.2,foot=9,half=1.93
const up=z=>upper*MathUtils.clamp((foot-z)/(foot-top),0,1)
const point=(u,v,y=0)=>[cx+u,cz+v,y]
export {point as marketPoint}
const local=(x,z)=>[x-cx,z-cz]
const inside=(x,z)=>Math.abs(x-cx)<=width/2&&Math.abs(z-cz)<=depth/2
export const marketEntrance={label:'东区商业中心 · 超市',x:cx,z:cz+22.7,yaw:0,pitch:.17,ground:0,area:'campus'}
export const marketCounter={label:'超市 · 二楼货架',x:cx-3.6,z:cz-6.5,yaw:-.93,pitch:-.18,ground:upper,area:'campus'}
const dark=0x263744,linen=0xece6d7,rail=0xdedfd6,gold=0xeaab31,red=0xaf2333,orange=0xe08733
const gymSign={y:4.22,h:1.04,face:.95,color:red,bg:'#b32337',fg:'#ffffff',title:'鸿 星 健 身 连 锁'}
const shopSign={y:8.63,h:1.27,face:1.15,color:linen,bg:'#e58d36',fg:'#fffaf2',title:'SUNSHINE  西亚兴安生活超市'}
const items=[
  [-11,'文具','广工笔记本',6,0x467077],[-5,'零食','海盐苏打饼',4,0xc24d2c],
  [4.7,'饮料','冻柠檬茶',3,0xd89b23],[11,'日用','洗衣液',12,0x307b87]
]

export function buildEastMarket(scene){
  const k=hallKit(scene,'东区商业中心',cx,cz)
  const {out,box,floor,person,sign,cyl,line,shadow}=k
  const walls=[],groundWalls=[]
  function solid(x,z,w,d,level=-1){
    k.solid(x,z,w,d,level)
    if(level!==1)groundWalls.push([x-w/2,x+w/2,z-d/2,z+d/2])
    if(level!==0)walls.push([x-w/2,x+w/2,z-d/2,z+d/2])
  }
  const wall=(x,y,z,w,h,d,level=-1)=>{
    out(linen,x,y,z,w,h,d);solid(x,z,w,d,level)
  }
  floor([[-16,-14],[16,-14],[16,19],[-16,19]],.095,'#c8c6bd')
  // Cut through the ground-floor shop only. The cold cases upstairs still
  // back onto an uninterrupted wall above the east passage.
  const passage=1.68
  wall(15.88,6.9,-.1,.24,4.58,27.8,1)
  wall(15.88,2.28,12.225,.24,4.56,3.15,0)
  for(const [a,b] of [[-14,-passage],[passage,10.65]])wall(10.5,2.28,(a+b)/2,11,4.56,b-a,0)
  out(linen,10.5,3.9,0,11,1,passage*2)
  for(const x of [6.5,10.5,14.5])box(0xfff4c9,x,3.36,0,.36,.08,1.62)
  sign(2.18,1.89,0,3.08,.62,Math.PI/2,'← 二楼超市  2F','','#285159')

  // Continue each fascia around the outer edge of the gallery. Keep the
  // lettering at shopfront scale and fill the ends with the same paint.
  function cornerSign({y,h,face,color,bg,fg,title},start,z,d){
    const end=17.9,w=end-start,back=-14
    box(color,start+w/2,y,z,w,h,d)
    sign(start+w/2,y,z+d/2+.02,w-.12,face,0,title,'',bg,fg)
    const front=z-d/2
    box(color,end-d/2,y,(front+back)/2,d,h,front-back)
    sign(end+.02,y,0,w-.12,face,Math.PI/2,title,'',bg,fg)
    for(const [a,b] of [[back+.06,-w/2+.06],[w/2-.06,z+d/2-.06]]){
      sign(end+.02,y,(a+b)/2,b-a,face,Math.PI/2,'','',bg,fg)
    }
  }
  cornerSign(gymSign,4.74,14.1,.48)
  cornerSign(shopSign,-.44,14.04,.44)
  box(red,-10.3,gymSign.y,14.1,11.12,gymSign.h,.48)
  sign(-10.3,gymSign.y,14.36,11,gymSign.face,0,gymSign.title,'',gymSign.bg,gymSign.fg)
  wall(-15.88,4.6,-.1,.24,9.18,27.8)
  wall(-10.48,2.28,-1.65,10.96,4.56,24.6,0)
  for(const s of [-1,1]){
    wall(2.07*s,2.3,3.4,.19,4.6,11.2,0)
    box(0x244154,10.36*s,2,10.71,9.4,3.48,.18)
    for(let i=-4;i<=4;i++){
      k.windowBox(10+s,(i+4)/3,1/3,0x54717b,10.36*s+i,2.05,10.83,.91,3.02,.1)
      box(dark,10.36*s+i,2.91,10.9,1,.092,.09)
    }
    for(const x of [4.95,15.6]){
      out(linen,x*s,4.55,13.57,.55,9.1,.6);solid(x*s,13.57,.55,.6)
      box(x===4.95?gold:linen,x*s,2.11,13.59,.59,4.2,.66)
    }
    // The gym is behind the red fascia. The two outside strips carry the
    // upper floor past the open stairwell to the street gallery.
    out(0xd0c8b8,s*9.01,upper-.16,0,14.02,.32,28.2)
    floor([[2*s,-13.9],[16*s,-13.9],[16*s,14],[2*s,14]],upper+.012,'#e5e1d4')
    for(const h of [.3,.62,.97])box(rail,2.04*s,upper+h,3.4,.083,.08,11.45)
    for(let i=0;i<=9;i++)cyl(rail,s*2.04,upper+.51,top+i*1.25,.089,1.02,.089)
    solid(s*2.04,3.4,.14,11.2,1)
    line(rail,[s*1.85,upper+.9,top],[s*1.85,.9,foot],.048)
    for(let i=0;i<=8;i++){
      const z=top+(foot-top)*i/8
      cyl(rail,s*1.85,up(z)+.48,z,.068,.96,.068)
    }
  }
  wall(0,4.56,-13.88,32,9.12,.24)
  wall(0,2.24,-2.44,10,4.48,.29,0)
  solid(0,-8.2,10,11.4,0)
  for(const [a,b] of [[-14,top],[foot,14]]){
    out(0xd0c8b8,0,upper-.16,(a+b)/2,4,.32,b-a)
    floor([[-2,a],[2,a],[2,b],[-2,b]],upper+.012,'#e5e1d4')
  }
  solid(0,foot,4,.125,1)
  for(const h of [.3,.62,.97])box(rail,0,upper+h,foot,4,.072,.075)
  for(let i=0;i<30;i++){
    const t=(foot-top)/30,z=foot-(i+.5)*t,y=up(z-t/2)
    out(0xaea99d,0,y/2,z,4,y,t+.003)
    box(0xded9ca,0,y,z+t/2-.025,3.99,.025,.07)
  }
  box(gold,0,4.24,14.18,9.99,1.24,.58)
  sign(0,4.24,14.49,9.88,1.16,0,'东 区 商 业 中 心','','#e6a127','#fffbe7')
  sign(0,3.22,12.32,4.6,.64,0,'↑  二楼超市  2F','','#285159')
  for(const x of [-4,4])box(dark,x,3.53,12.3,.083,1.58,.09)
  box(dark,0,3.25,12.25,8.08,.74,.1)

  // Glazed shop windows and the open door from the upstairs gallery.
  for(const [a,b] of [[-15.8,-3.85],[3.85,8.4],[11.6,15.8]]){
    const w=b-a,m=(a+b)/2
    solid(m,10.3,w,.2,1)
    box(linen,m,upper+1.99,10.3,w,4,.22)
    box(dark,m,upper+1.94,10.45,w-.31,2.31,.18)
    const n=Math.round(w/1.25)
    for(let j=0;j<n;j++){
      const x=a+(j+.5)*w/n
      k.windowBox(20+Math.round(m),j/2,.5,m<0?0x3c687f:0xd8b55b,x,upper+1.95,10.57,w/n-.13,2.08,.13)
      box(dark,x,upper+2.32,10.66,w/n,.11,.08)
    }
  }
  for(const x of [-3.85,3.85])wall(x,upper+2,4.55,.18,4,11.5,1)
  box(0x425258,0,upper+1.23,10.3,7.7,2.5,.23);solid(0,10.3,7.7,.25,1)
  for(let i=0;i<17;i++)box(0x6e7978,0,upper+.12+i*.14,10.44,7.66,.041,.038)
  for(const [x,w,title,bg] of [[-13,5.6,'图文快印','#176595'],[-7.35,5.55,'飞 达 眼 镜','#275c97'],[-2.5,4,'学生服务','#ad4d35']]){
    box(linen,x,shopSign.y,14,w,shopSign.h,.44)
    sign(x,shopSign.y,14.24,w-.12,shopSign.face,0,title,'',bg,shopSign.fg)
  }
  out(0xb7b2a6,0,9.34,0,32.6,.36,28.5)
  for(const y of [upper,9.52]){
    for(const h of [.22,.52,.84,1.12])box(rail,0,y+h,13.9,32,.061,.063)
    for(let j=-8;j<=8;j++)box(rail,j*2,y+.57,13.9,.074,1.14,.074)
  }
  for(const s of [-1,1]){
    for(const h of [.22,.52,.84,1.12])box(rail,s*16,9.52+h,0,.06,.06,28)
    box(linen,s*15.8,9.56,0,.26,.36,28.48)
  }
  // Weathered roof courts, separated by raised coping. The north-west
  // diagonal leaves a maintenance walk around the upper mechanical bay.
  const outline=[[-15.7,-1],[-6.2,-13.6],[15.62,-13.6],[15.62,13.5],[-15.7,13.5]]
  floor(outline,9.56,'#8e7060')
  for(const [i,[x,z]] of outline.entries()){
    const [u,v]=outline[(i+1)%outline.length]
    out(0xe0cfac,(x+u)/2,9.82,(z+v)/2,Math.hypot(u-x,v-z)+.23,.58,.41,Math.atan2(z-v,u-x))
  }
  for(const z of [-4.85,5.7]){
    const start=z<0?-12.8:-15.6
    out(0xdcc5a0,(start+15.6)/2,9.78,z,15.6-start,.44,.38)
  }
  out(0xdcc5a0,.24,9.81,-3.9,.41,.51,19.5)
  for(const x of [-6.1,5.62])out(0xdcc5a0,x,9.78,9.6,.34,.43,7.71)
  out(0x7f7462,-3.1,10.46,-9.1,5.9,1.8,7.38)
  out(0x524e49,-3.1,11.43,-9.1,6.14,.21,7.6)
  for(let i=0;i<10;i++)box(0x746f64,-3.1,11.56,-12.46+i*.74,5.94,.045,.085)
  // East return facing the canteen. The gallery wraps around the corner
  // over the service windows, keeping the existing pavement clear below.
  out(linen,16.83,upper-.22,0,1.72,.46,28.1)
  out(linen,17.09,9.34,0,1.58,.38,28.5)
  for(const y of [upper,9.52]){
    for(const h of [.25,.5,.76,1.02]){
      box(rail,17.61,y+h,0,.066,.06,28)
      for(const s of [-1,1])box(rail,16.78,y+h,s*13.96,1.69,.06,.068)
    }
    for(let i=-7;i<=7;i++)box(rail,17.61,y+.53,i*2,.07,1.06,.07)
  }
  // Sliding glass leaves parked to either side of the clear opening.
  for(const s of [-1,1]){
    solid(16,s*1.36,.38,.72,0)
    box(dark,16.08,1.47,s*1.36,.22,2.8,.72)
    box(0x71969e,16.2,1.47,s*1.36,.05,2.61,.55)
    box(gold,16.24,1.19,s*1.36,.04,.11,.56)
    box(rail,16.28,1.3,s*1.16,.06,.54,.05)
  }
  box(dark,16.08,3.12,0,.31,.62,3.46)
  sign(16.25,3.12,0,3.32,.53,Math.PI/2,'二楼超市  2F','',shopSign.bg,shopSign.fg)
  box(0x425258,15.49,.102,0,1.38,.014,1.98)
  for(let i=-3;i<=3;i++){
    const z=4*i
    for(const y of [2.19,6.8]){
      if(i===0&&y<upper)continue
      out(dark,16.04,y,z,.104,2.41,3.37)
      for(const a of [-1,0,1])k.windowWall(y>4?42:41,i+3+(1-a)/3,1/3,y>4?0x627374:0x34474b,16.11,y,z+a*1.09,.08,2.24,1.02)
      out(dark,16.18,y+.55,z,.065,.08,3.39)
      out(linen,16.19,y-1.24,z,.4,.11,3.54)
    }
    if(i%2===0){
      out(0xd6d2c4,16.29,8.46,z,.51,.71,1.25)
      for(let j=-3;j<=3;j++)box(0x717578,16.56,8.46+j*.074,z,.03,.047,1.05)
    }
  }
  out(linen,-.23,9.96,9.53,10.2,.86,7.57)
  for(let j=0;j<28;j++)out(0xd4c5a1,-.23,10.41+j*.083,9.53,10.48-j*.37,.09,7.82-j*.275)
  for(const x of [-12,-6,0,6,12])for(const z of [-10,-5,1,6,12]){
    box(0xfff4c9,x,9.12,z,2.52,.13,.34)
    if(z===12)box(0xfff4c9,x,upper-.19,z,2.06,.14,.32)
  }
  // Retail detail is instanced and only drawn near the building.
  const aisle=hallKit(k.group,'超市 · 商品与顾客',0,0)
  const stock=[0xd34c3f,0x2e7467,0xffbc4e,0xe6e2c9,0x4a7cb1,0x9a5844]
  for(const [x,title,,price,color] of items){
    const z=-8.5
    solid(x,z,4.34,1.3,1)
    aisle.box(color,x,upper+1,z,4.25,2,.57)
    for(let i=0;i<4;i++){
      const y=upper+.21+.428*i
      aisle.box(linen,x,y,z,4.35,.092,1.31)
      aisle.box(color,x,y,z+.65,4.34,.093,.08)
      for(let j=0;j<15;j++)for(const s of [-1,1]){
        const px=x-1.95+j*.278,tint=stock[(i+Math.floor(j/3)+s+3)%stock.length]
        if(title==='饮料'){
          aisle.cyl(tint,px,y+.21,z+s*.46,.22,.34,.22)
          aisle.cyl(linen,px,y+.392,z+s*.46,.124,.056,.124)
        }else aisle.box(tint,px,y+.203,z+s*.46,.241,.31,.235)
        aisle.box(0xfaf3cb,px,y+.212,z+s*.59,.163,.092,.018)
      }
    }
    aisle.sign(x,upper+2.17,z+.32,3.93,.58,0,title+'   ¥'+price,'','#236764')
    aisle.sign(x,upper+2.17,z-.32,3.93,.58,Math.PI,title,'','#236764')
  }
  // Front aisles run perpendicular to the four bays at the checkout.
  const bands=[0x417970,0xba4930,0xe59a29,0x37709b]
  for(const [i,x] of [-11.7,-6.5,6.5,11.7].entries()){
    const [,title,,price]=items[i]
    solid(x,4,1.35,7.6,1)
    aisle.box(bands[i],x,upper+.93,4,.26,1.82,7.5)
    for(const side of [-1,1]){
      const z=4+side*3.77
      aisle.box(bands[i],x,upper+.95,z,1.34,1.86,.106)
      aisle.sign(x,upper+1.45,z+side*.065,1.31,.42,side>0?0:Math.PI,title,'','#21565b')
      for(let j=0;j<3;j++)aisle.box(linen,x,upper+.51+j*.15,z+side*.062,.66,.058,.029)
      for(let j=0;j<4;j++){
        const y=upper+.18+j*.43
        aisle.box(linen,x+side*.34,y,4,.66,.09,7.49)
        aisle.box(bands[i],x+side*.67,y,4,.035,.081,7.49)
        for(let n=0;n<22;n++){
          const color=stock[(Math.floor(n/3)+i+j)%stock.length]
          const z=.47+n*.334
          aisle.box(color,x+side*.445,y+.216,z,.365,.328,.287)
          aisle.box(0xffead1,x+side*.636,y+.23,z,.025,.1,.214)
        }
        for(let n=0;n<6;n++)aisle.box(0xffe99b,x+side*.692,y,.98+n*1.16,.02,.069,.26)
      }
    }
    aisle.sign(x,upper+2.76,.21,2.7,.55,Math.PI,title+'区  ¥'+price,'','#b04b2d')
    for(const side of [-1,1])aisle.box(dark,x+side*.95,upper+3.73,.21,.032,1.59,.032)
  }
  for(let i=-2;i<=2;i++){
    const x=3.734*i
    aisle.box(0x798488,x,9.13,-7.16,.071,.075,12.21)
    for(let j=0;j<4;j++)aisle.box(0x798488,x,9.135,-12.7+j*3.81,3.75,.073,.062)
  }
  for(const s of [-1,1]){
    solid(s*15.44,-.6,.69,22,1)
    aisle.box(dark,s*15.45,upper+1.32,-.6,.6,2.61,22)
    for(let i=0;i<14;i++){
      const z=-10.8+i*1.57
      aisle.box(0x88a5aa,s*15.13,upper+1.24,z,.067,2.09,1.42)
      aisle.box(0xfcecca,s*15.11,upper+2.43,z,.082,.12,1.52)
      aisle.box(rail,s*15,upper+1.28,z+.49,.085,.7,.06)
      for(let h=0;h<4;h++)aisle.box(0x546c74,s*15.06,upper+.38+.479*h,z,.07,.066,1.4)
    }
    aisle.box(orange,s*15.48,upper+3.34,-.7,.2,.32,26)
    aisle.sign(s*15.32,upper+3.34,-1,6,.86,-s*Math.PI/2,'西亚兴安生活超市','SUNSHINE','#cc711e')
    // Stairwell wall stripe and wayfinding facing the returning shopper.
    for(const h of [.14,.26])aisle.box(bands[0],s*3.742,upper+h,4.55,.032,.065,11.5)
    aisle.sign(s*3.735,upper+1.8,5.2,3.14,.7,-s*Math.PI/2,'中央楼梯','STAIRS','#266860')
    const start=s>0?passage:-1.82,count=s>0?4:5,span=9.82-start
    box(dark,s*4.88,1.03,start+span/2,.095,2.01,span)
    for(let i=0;i<count;i++)box(0x708382,s*4.82,1.03,start+(i+.5)*span/count,.04,1.8,span/count-.1)
    shadow(s*4.95,.108,13.57,2.41,3.7)
  }
  for(const x of [-11,-5,5,11]){
    box(0x52686b,x,upper+1.34,-13.6,5.86,2.68,.51)
    for(let j=-2;j<=2;j++)box(0x9cbbc3,x+j*1.14,upper+1.39,-13.29,1.03,2.32,.1)
  }
  const till=[0,-11.85]
  box(0x397968,0,upper+.53,till[1],4.1,1.06,.93)
  box(linen,0,upper+1.08,till[1],4.17,.13,1.04)
  box(dark,.46,upper+1.42,till[1],.62,.48,.17)
  box(0x77bac6,.46,upper+1.42,till[1]+.095,.55,.37,.04)
  sign(0,upper+2.93,till[1],3.22,.69,0,'收银台','CHECKOUT')
  sign(0,upper+2.72,top+.1,3.06,.63,Math.PI,'↓  一楼出口','EXIT')
  person(0,upper,-12.63,0,0xf6b442);solid(...till,4.2,1.08,1)
  person(12.2,upper,-6.87,Math.PI,0xe7845a);solid(12.2,-6.87,.56,.54,1)
  person(-9.86,upper,-10.1,0,0x77b798);solid(-9.86,-10.1,.56,.54,1)
  // Forecourt, drainage strip and a pair of bike racks framing the entrance.
  for(let i=0;i<42;i++)box(0x787d7c,(i-20.5)*.75,.102,18.73,.66,.02,.23)
  const bikes=[]
  for(const side of [-1,1])for(let j=0;j<3;j++){
    const x=side*(7.7+j*1.12),z=16.7
    bikes.push({x,y:.095,z,yaw:-Math.PI/2,blue:j===1})
    k.parkedSolid('bike',x,z,.55,1.82,0)
    groundWalls.push([x-.275,x+.275,z-.91,z+.91])
  }
  buildProps(k.group,{bikes})
  person(3.31,.095,16.8,-.55,0x4f8197);solid(3.31,16.8,.52,.52,0)
  k.finish();aisle.finish()

  function height(x,z,prev=0,r=.235){
    const [u,v]=local(x,z)
    if(u< -16-r||u>16.19+r||v>19+r||v< -14-r)return
    if(k.blocked(u,v,r,prev>upper-.15?1:0))return null
    if(Math.abs(u)<half&&v<=foot&&v>=top){
      const y=up(v)
      return Math.abs(y-prev)<.27?y:null
    }
    if(prev>upper-.25)return v>13.64||v< -13.5||Math.abs(u)>15.68?null:upper
    return prev>.28?null:0
  }
  let basket=''
  function action(p,show,message){
    if(!inside(p.x,p.z)||p.ground<upper-.1)return false
    const [u,v]=local(p.x,p.z)
    if(Math.abs(u)<2.42&&Math.abs(v-till[1])<2.2){
      show(basket?'结账 · '+basket:'询问收银员',()=>{
        message(basket?'已用校园卡结账，收好你的'+basket:'可以到零食、文具、饮料或日用货架挑选商品')
        basket=''
      })
      return true
    }
    const item=items.find(([x],i)=>Math.abs(x-u)<2.49&&Math.abs(v+8.5)<2.47||
      v>-.95&&v<8.85&&Math.abs([-11.7,-6.5,6.5,11.7][i]-u)<1.98)
    if(!item)return false
    const [,,name,price]=item
    show((basket===name?'放回':basket?'换成':'拿取')+name+' · ¥'+price,()=>{
      basket=basket===name?'':name
      message(basket?'已选'+basket+'，到货架后方收银台按 E 结账':'已放回货架')
    })
    return true
  }
  const path=shopExit(walls,groundWalls)
  return {inside,height,action,path,prepare(p){
    aisle.group.visible=!p.aerial&&Math.hypot(p.x-cx,p.z-cz)<54
  }}
}

// The passages beside the stairs open towards the street on the ground
// floor and towards the checkout upstairs. Build a route for each level
// from its own solid rectangles, including the racks on the forecourt.
function shopExit(walls,groundWalls){
  const street=point(0,22.7),down=[point(0,foot),street]
  const stairwell=[-half,half,top,foot]
  function plan(obstacles,goal,y,tail){
    const boxes=[...obstacles,stairwell]
    const clearance=([x,z],[l,r,t,b])=>Math.max(l-x,x-r,t-z,z-b)
    const nodes=[goal],penalties=[0]
    // Give each turn room for a player's stride. Only tighten the turn in
    // the narrow gaps between the racks, the customers and the stair rails.
    for(const [l,r,t,b] of boxes)for(const [x,s] of [[l,-1],[r,1]])for(const [z,d] of [[t,-1],[b,1]]){
      for(const [dx,dz] of [[.88,.88],[1.03,.54],[.54,.88],[.54,.54],[.88,.3],[.3,.88],[.3,.3]]){
        const corner=[x+s*dx,z+d*dz],pad=Math.min(dx,dz)
        if(Math.abs(corner[0])>15.45||corner[1]<-13.4||corner[1]>(y?13.55:19.7))continue
        if(boxes.some(box=>clearance(corner,box)<pad-.001))continue
        nodes.push(corner)
        penalties.push(pad<.5?6:pad<.8?2:0)
        break
      }
    }
    // Test the whole segment against the expanded rectangles. A walker
    // already beside a wall may move away without first backing up.
    function visible(a,b,margin=.7){
      const [x,z]=a,[u,v]=b
      for(const box of boxes){
        const [l,r,t,end]=box
        const pad=Math.min(margin,clearance(a,box)-.0001,clearance(b,box)-.0001)
        if(Math.max(x,u)<l-pad||Math.min(x,u)>r+pad||Math.max(z,v)<t-pad||Math.min(z,v)>end+pad)continue
        const left=x===u?0:(l-pad-x)/(u-x),right=x===u?1:(r+pad-x)/(u-x)
        const front=z===v?0:(t-pad-z)/(v-z),back=z===v?1:(end+pad-z)/(v-z)
        if(Math.max(0,Math.min(left,right),Math.min(front,back))<=Math.min(1,Math.max(left,right),Math.max(front,back)))return false
      }
      return true
    }
    const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
    // Single-destination Dijkstra. Only the first segment changes while walking.
    const cost=nodes.map(()=>Infinity),next=[],done=[]
    cost[0]=0
    for(;;){
      let k=-1
      for(let i=0;i<nodes.length;i++)if(!done[i]&&cost[i]<(k<0?Infinity:cost[k]))k=i
      if(k<0)break
      done[k]=true
      nodes.forEach((node,i)=>{
        if(done[i])return
        const d=cost[k]+dist(node,nodes[k])+penalties[i]
        if(d<cost[i]&&visible(node,nodes[k])){cost[i]=d;next[i]=k}
      })
    }
    const waypoints=nodes.map(([u,v])=>point(u,v,y))
    return start=>{
      let best=Infinity,k
      for(const margin of [.7,.3]){
        nodes.forEach((node,i)=>{
          const d=cost[i]+dist(start,node)
          if(d<best&&visible(start,node,margin)){best=d;k=i}
        })
        if(k!==undefined)break
      }
      // Between two parked bicycles there may be too little space to turn.
      // Walk straight out of the rack before aiming for the street.
      if(k===undefined){
        const end=[start[0],18.9]
        if(!y&&start[1]>14&&visible(start,end,.24))return [point(...end),street]
        return
      }
      // Drop a corner when the turn is already complete, including walkers
      // a little off the centre line. Avoid pointing back at the last bend.
      while(next[k]!==undefined&&dist(start,nodes[k])<.8&&visible(start,nodes[next[k]],.45))k=next[k]
      const route=[]
      for(;k!==undefined;k=next[k])route.push(waypoints[k])
      return [...route,...tail]
    }
  }
  const upstairs=plan(walls,[0,top-.88],upper,down)
  const ground=plan(groundWalls,[0,22.7],0,[])
  return p=>{
    const [u,v]=local(p.x,p.z)
    if(!inside(p.x,p.z)&&!(v>14&&v<19.7&&Math.abs(u)<16))return
    if(p.ground>0){
      if(p.ground<upper-.05||Math.abs(u)<1.65&&v>=top-1&&v<foot)return down
      return upstairs([u,v])
    }
    if(v>=foot&&Math.abs(u)<half)return [street]
    return ground([u,v])
  }
}
