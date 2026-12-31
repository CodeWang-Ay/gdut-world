import * as T from 'three'
import {randomSource} from './materials.js'

const sides=[-1,1],pi=Math.PI
const ivory=0xfffaf1,oak=0xe4b784,bronze=0x9a6d4b,steel=0x2d2c30
const shirts=[0xe5d5bf,0x435580,0x343237,0xe1ab43,0x986762,0xf2ece8,0x527c76]
const bays=[-10.5,-3.7,3.7,10.5],rows=[-14,-6,2,10]

// The two ceiling treatments share the same column grid. Downstairs a
// timber arch is inset in the white shaft. Upstairs the lit seams continue
// through a flared capital into the gaps between rounded ceiling panels.
function canopy({group,solid,shadow,box,cyl},level,y){
  for(const x of bays)for(const z of rows)solid(x,z,1,1,level)
  if(!group)return
  const xyz=[],rgb=[],indices=[],tint=new T.Color()
  function ring(points,previous,closed=true){
    const start=xyz.length/3
    points.forEach(([x,h,z,c],i)=>{
      xyz.push(x,y+h,z)
      rgb.push(...tint.set(c).toArray())
      if(previous===undefined||!closed&&i===points.length-1)return
      const j=(i+1)%points.length
      indices.push(previous+i,previous+j,start+i,start+i,previous+j,start+j)
    })
    return start
  }
  function panel(x1,x2,z1,z2){
    const r=Math.min(.93,(z2-z1)*.42),cx=(x1+x2)/2,cz=(z1+z2)/2
    let last
    for(const [inset,h,c] of [[.045,3.777,0xffbb73],[.14,3.68,0xffdfb8],[.36,3.64,0xf9f2e8],[.62,3.64,0xf5f1eb]]){
      const points=[]
      for(let corner=0;corner<4;corner++){
        const x=corner===0||corner===3?x2-r:x1+r,z=corner<2?z2-r:z1+r
        for(let i=0;i<=6;i++){
          const a=(corner+i/6)*pi/2
          points.push([x+(r-inset)*Math.cos(a),h,z+(r-inset)*Math.sin(a),c])
        }
      }
      last=ring(points,last)
    }
    for(let i=last+1;i<xyz.length/3-1;i++)indices.push(last,i,i+1)
    for(const dx of [-1.48,1.48])for(const dz of [-.14,.14]){
      cyl(0xa79e90,cx+dx,y+3.637,cz+dz,.1,.014,.1)
      cyl(0xffffff,cx+dx,y+3.624,cz+dz,.076,.014,.076)
    }
  }
  if(level){
    const xs=[-17.7,...bays,17.7],zs=[-22.7,...rows,12.7]
    box(0xffca80,0,y+3.804,-5,35.4,.052,35.4)
    for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++)panel(xs[i-1],xs[i],zs[j-1],zs[j])
  }else{
    // Centre strip stops before the opening above the stair.
    for(const x of [-7.1,0,7.1]){
      const z=x?-4:-8,d=x?30:23
      box(steel,x,y+3.798,z,4.4,.08,d+.24)
      const n=ring([[x-2.08,3.75,z-d/2,0xe8f6ff],[x+2.08,3.75,z-d/2,0xf6fbff],
        [x+2.08,3.75,z+d/2,0xe8f6ff],[x-2.08,3.75,z+d/2,0xf6fbff]])
      indices.push(n,n+1,n+2,n,n+2,n+3)
      box(steel,x,y+3.743,z,.067,.021,d)
    }
    for(const x of [-12.3,-2.8,2.8,12.3]){
      box(steel,x,y+3.79,-5,.2,.06,34)
      for(let z=-21;z<12;z+=1.35)cyl(0xfff9d9,x,y+3.747,z,.102,.03,.102)
    }
  }
  for(const x of bays)for(const z of rows){
    shadow(x,y+.009,z,1.85,1.85)
    cyl(bronze,x,y+.063,z,1.03,.126,1.03)
    let last
    for(let j=-1;j<=8;j++){
      const arc=Math.max(0,j)*pi/16,r=.49+.73*(1-Math.cos(arc))
      const h=j<0?.12:(level?2.95:3.11)+.73*Math.sin(arc)
      const points=[]
      for(let i=0;i<40;i++){
        const a=i*pi/20,edge=Math.min(i%10,10-i%10)
        const shade=.891+.094*Math.cos(a+.64)-.08*Math.max(0,j)/8
        const lit=level&&edge<3
        const c=lit?[0xffedb8,0xffbd78,0xffe3c4][edge]:new T.Color(ivory).multiplyScalar(shade)
        points.push([x+r*Math.cos(a),h,z+r*Math.sin(a),c])
      }
      last=ring(points,last)
    }
    if(!level)for(const dir of sides){
      // Independent curved faces keep the arch flush with the cylinder.
      let edge
      for(const top of [false,true]){
        const points=[]
        for(let i=-8;i<=8;i++){
          const a=i*.073,h=top?2.67+.32*Math.sqrt(1-(i/8)**2):.13
          points.push([x+.493*Math.sin(a),h,z+dir*.493*Math.cos(a),i%3?0xb9885e:0xcf9f71])
        }
        edge=ring(points,edge,false)
      }
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setIndex(indices)
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.name=level?'四饭 · 树形灯柱与弧面灯槽':'四饭 · 木拱柱与长条天幕'
  group.add(mesh)
}

const kitchens=[
  ['手工东北水饺','鸭血粉丝汤','套餐王','广式烧腊','隆江猪脚饭','潮汕牛肉粿条'],
  ['包子铺','特色小炒','潮汕牛肉饭','铁板饭','广式烧腊','大众风味']
]

function kitchen(k,level,y,side){
  const {box:b,solid,person,sign}=k
  const names=kitchens[side===1?1:0],yaw=-side*pi/2
  const aisle=(color,x,h,z,w,height,d)=>b(color,x*side,y+h,z,w,height,d)
  solid(15.8*side,-3,3.6,29.4,level)
  for(let i=level;i<names.length;i+=2){
    const mid=-15.25+4.9*i
    for(let n=0;n<=(i===2?1:0);n++){
      const x=side*(13.4-n*.76)
      solid(x,mid,.53,.55,level)
      if(k.group)person(x,y,mid,-yaw,shirts[(i+n+side+2)%shirts.length])
    }
  }
  if(!k.group)return
  aisle(0xa7adb1,17.53,1.8,-3,.18,3.6,29.4)
  aisle(0x797876,14.57,.49,-3,.86,.98,29.4)
  aisle(0x878d8d,17.08,.49,-3,.84,.98,29.4)
  aisle(0xefe3d5,14.14,.52,-3,.18,.91,29.4)
  aisle(0xfffdf7,14.48,.99,-3,1.02,.088,29.4)
  aisle(level?0xb6825d:0xc69160,15.67,2.97,-3,3.37,1.29,29.4)
  aisle(0xffd492,13.98,3.564,-3,.055,.08,29.4)
  aisle(0xfff5cd,14.23,2.31,-3,.36,.052,29.4)
  for(let i=0;i<=names.length;i++){
    const z=-17.7+4.9*i
    aisle(0xbca088,15.8,1.67,z,3.5,1.38,.15)
    if(i===names.length)break
    const mid=z+2.45,title=names[i],red=!level&&i<2
    k.shadow(14*side,y+.012,mid,1.9,6.8)
    aisle(0xfbf1dd,13.972,2.89,mid,.118,.49,2.56)
    sign(side*13.904,y+2.89,mid,2.52,.463,yaw,title,'','#fffcee','#824d29')
    if(red){
      aisle(steel,14.005,2.15,mid,.173,.83,4.65)
      sign(side*13.91,y+2.15,mid,4.59,.79,yaw,title,'鲜制热食　　堂食 · 打包','#c63c28','#fff8da')
    }else{
      for(const s of sides){
        aisle(steel,14.71,2.15,mid+s*1.25,.1,.56,.97)
        aisle(0x537387,14.648,2.15,mid+s*1.25,.025,.48,.89)
        for(let j=0;j<3;j++)aisle(0xffecd4,14.624,2.28-j*.112,mid+s*1.25,.024,.03,.59-j*.11)
      }
    }
    for(const dz of [-.72,0,.72]){
      aisle(0xc6c8bd,14.56,1.09,mid+dz,.46,.12,.65)
      aisle(dz>0?0x739541:dz<0?0xcf7132:0xffe8a7,14.56,1.157,mid+dz,.4,.03,.56)
    }
    aisle(steel,14.2,1.21,mid+1.6,.24,.38,.32)
    aisle(0x64999d,14.066,1.273,mid+1.6,.037,.174,.232)
    if((i+level)%2===0)person(side*15.42,y,mid,yaw,ivory,'cook')
  }
}

// The upstairs island has a low row of warmers, a suspended menu, and a
// perforated screen on the kitchen side, leaving both ends open.
function buffet({group,box:b,cyl,sign,solid,shadow},y){
  const x=-6.73,z=-4,sx=x-1.52
  solid(x,z,1.58,7.8,1)
  solid(sx,z,.14,5.51,1)
  if(!group)return
  shadow(x,y+.008,z,3.1,9.1)
  const glass=new T.InstancedMesh(new T.PlaneGeometry(.945,.303),
    new T.MeshBasicMaterial({color:0xc4effc,transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false}),7)
  glass.name='四饭 · 自选区保温灯罩'
  group.add(glass)
  b(bronze,x,y+.073,z,1.31,.146,7.6)
  b(0xc5a48b,x,y+.515,z,1.43,.78,7.69)
  b(ivory,x,y+.94,z,1.58,.082,7.8)
  for(let i=-3;i<=3;i++){
    const p=z+i*1.08
    b(0x604c40,x,y+1.049,p,.8,.14,.94)
    b(0xcecdca,x,y+1.185,p,.73,.165,.89)
    b([0xb25329,0xe6b942,0x85934b][(i+3)%3],x,y+1.268,p,.65,.046,.79)
    for(const dz of [-.46,.46]){
      cyl(steel,x-.36,y+1.318,p+dz,.058,.686,.058)
      b(steel,x,y+1.652,p+dz,.79,.05,.054)
    }
    b(steel,x,y+1.704,p,.87,.083,.994)
    b(0xfff4c5,x+.25,y+1.648,p,.23,.042,.85)
    glass.setMatrixAt(i+3,new T.Matrix4().makeRotationY(pi/2).setPosition(x+.376,y+1.511,p))
    b(0xc9dee1,x+.376,y+1.36,p,.022,.019,.948)
    b(0x8c725e,x+.72,y+.531,p-.54,.015,.727,.012)
  }
  for(const d of sides)cyl(bronze,x+.4,y+3.1,z+d,.025,1.119,.025)
  b(bronze,x+.4,y+2.47,z,.101,.543,2.89)
  sign(x+.456,y+2.47,z,2.85,.51,pi/2,'小碗菜　自选区','','#fffaec','#835331')
  for(let i=-6;i<=6;i++){
    b(steel,sx,y+1.145,z+i*.45,.038,2.29,.029)
    if(i===6)break
    for(let j=0;j<4;j++)b(0xe5dbcc,sx,y+.61+j*.465,z+i*.45+.225,.046,.395,.36)
  }
  for(const h of [.343,2.292])b(steel,sx,y+h,z,.061,.067,5.48)
  b(0xb03924,sx+.048,y+1.51,z,.038,1.31,1.05)
  sign(sx+.074,y+1.51,z,1.02,1.27,pi/2,'福','','#b03924','#ffe693',.175)
}

function planter({group,box:b,ell,solid,shadow},x,y,z,d,level,rand){
  solid(x,z,.61,d,level)
  if(!group)return
  shadow(x,y+.01,z,1.38,d+.83)
  b(ivory,x,y+.486,z,.56,.972,d)
  b(0x76513b,x,y+1.012,z,.61,.128,d+.02)
  for(let i=0;i<d*3.2;i++){
    const at=z-d/2+.146+i*.3
    for(const s of sides){
      const angle=rand()*.88+s*1.18
      ell(rand()<.5?0x476237:0x7f9a48,x+s*.115,y+1.17+rand()*.097,at,.29,.092,.52,angle,.54)
      ell(rand()<.5?0x5f813a:0x93a952,x+s*.084,y+1.265,at,.183,.07,.46,angle+.76,1.02)
    }
    if(level&&i%3===0)ell(i%2?0xe4b4ce:0xf7e2f0,x,y+1.402,at,.17,.155,.149)
  }
}

function seating(k,x,y,z,level,rand,bench=false){
  const {box:b,ell,cyl,person,solid,shadow}=k
  // On the lower floor leave at least 0.87 m between each table end
  // and the flanking columns. Otherwise the cross aisle at z=-6 closes.
  const width=level?1.69:4.04
  solid(x,z,width,2.1,level)
  if(!k.group)return
  shadow(x,y+.009,z,width+.92,2.93)
  b(level?ivory:oak,x,y+.782,z,width,.075,.892)
  for(const side of sides){
    const dx=x+side*width*.35
    b(level?bronze:steel,dx,y+.389,z,.115,.736,.195)
    b(level?bronze:steel,dx,y+.042,z,.286,.064,.737)
    const seat=z+side*.727
    if(bench){
      b(0xeac891,x,y+.456,seat,width,.091,.385)
      for(const t of sides)b(steel,x+t*width*.39,y+.223,seat,.108,.446,.23)
    }
    const count=level?2:5
    for(let i=0;i<count;i++){
      const u=x+((i+.5)/count-.5)*width
      if(!bench){
        const color=level?0xad7855:0xf5d798,frame=level?steel:0x914539
        b(color,u,y+.461,seat,.479,.097,.457)
        for(const t of sides)for(const f of sides)
          b(frame,u+t*.186,y+.246,seat+f*.178,.032,.43,.032,0,-f*.13)
        for(const t of sides)b(frame,u+t*.173,y+.664,seat+side*.213,.034,.435,.036,0,side*.159)
        if(level)b(color,u,y+.739,seat+side*.235,.48,.433,.092,0,side*.159)
        else ell(color,u,y+.848,seat+side*.228,.528,.345,.091,0,side*.154)
      }
      if(rand()>(level?.21:.31))continue
      person(u,y,seat,side>0?pi:0,shirts[Math.floor(rand()*shirts.length)],'',true)
      const p=z+side*.195
      b(0x543930,u,y+.848,p,.473,.043,.342)
      cyl(ivory,u,y+.909,p,.296,.089,.296)
      ell(0xce753a,u,y+.962,p,.275,.058,.243)
      cyl(0xc3dfe3,u+.274,y+.924,p,.099,.208,.099)
    }
  }
}

// The ground-floor shop signs on the street side align with these three
// counters on the hall side. The queue stays clear of the kitchen ends.
function coffeeBar({group,solid,box:b,cyl,sign,person,ell},x,y,w,name,color){
  solid(x,-20.93,w,3.57,0)
  if(!group)return
  b(bronze,x,y+.464,-19.64,w-.02,.928,.86)
  b(ivory,x,y+.949,-19.64,w,.09,.991)
  b(color,x,y+.743,-19.2,w-.08,.088,.055)
  b(color,x,y+2.847,-19.59,w-.025,.68,.678)
  b(0xffeabb,x,y+2.493,-19.565,w-.15,.039,.245)
  for(const s of sides)b(steel,x+s*w*.414,y+3.437,-19.59,.038,.59,.044)
  sign(x,y+2.847,-19.245,2.68,.612,0,name,'',color,'#ffffff')
  b(steel,x+w*.26,y+1.204,-19.538,.381,.43,.251)
  b(0x78949c,x+w*.26,y+1.245,-19.399,.323,.217,.038)
  if(name==='必胜客'){
    for(const dx of [-1.57,-.86,-.15]){
      cyl(0x573933,x+dx,y+1.035,-19.61,.57,.077,.57)
      cyl(0xefba65,x+dx,y+1.098,-19.61,.526,.069,.526)
      for(let i=0;i<6;i++)cyl(0xbf4c2c,x+dx+.149*Math.sin(i),y+1.133,-19.61+.149*Math.cos(i),.119,.021,.119)
    }
  }else{
    b(steel,x-w*.31,y+1.403,-19.8,.782,.818,.484)
    b(0xbcc6c5,x-w*.31,y+1.652,-19.531,.78,.294,.133)
    for(const s of sides){
      cyl(steel,x-w*.31+s*.166,y+1.453,-19.501,.076,.114,.076)
      cyl(ivory,x-w*.31+s*.166,y+1.12,-19.485,.138,.199,.138)
      const u=x-.18+s*.19
      cyl(ivory,u,y+1.222,-19.625,.183,.45,.183)
      for(let i=0;i<5;i++)cyl(color,u,y+1.216+i*.056,-19.625,.194,.012,.194)
    }
  }
  person(x+.65,y,-20.65,0,color)
  ell(color,x+.65,y+1.778,-20.59,.372,.146,.438)
}

function lounge({group,solid,box:b,cyl,shadow},x,y){
  solid(x,-21.09,4.68,2.98,1)
  if(!group)return
  shadow(x,y+.013,-21.05,5.79,4.06)
  b(bronze,x,y+.212,-22.1,4.64,.424,.834)
  b(0x6b8371,x,y+.777,-22.396,4.68,.63,.259,0,-.091)
  for(const s of sides){
    const u=x+s*1.157
    b(0x96ab94,u,y+.449,-22.034,2.263,.165,.712)
    cyl(bronze,u,y+.063,-21.094,.72,.126,.72)
    cyl(bronze,u,y+.418,-21.094,.172,.689,.172)
    cyl(ivory,u,y+.782,-21.094,1.289,.081,1.289)
    b(0xad7855,u,y+.461,-20.135,.522,.101,.478)
    b(0xad7855,u,y+.71,-19.916,.522,.487,.101,0,.144)
    for(const i of sides)for(const j of sides)
      b(steel,u+i*.19,y+.215,-20.132+j*.167,.043,.43,.043,0,-j*.12)
  }
}

export function fourthDiningRoom(k,level,y){
  const rand=randomSource(420+level)
  canopy(k,level,y)
  kitchen(k,level,y,-1)
  if(level){
    buffet(k,y)
    for(const x of [-13.85,-7.64,7.64,13.85])lounge(k,x,y)
  }else{
    kitchen(k,level,y,1)
    coffeeBar(k,-12.8,y,6.5,'瑞幸咖啡','#153782')
    coffeeBar(k,-7.2,y,4.61,'必胜客','#972123')
    coffeeBar(k,10.8,y,7.8,'蜜雪冰城','#d3322a')
  }
  for(const side of sides){
    for(const z of [-10,-2,7.4])planter(k,side*10.5,y,z,z>0?3.3:5.72,level,rand)
  }
  // Keep both landings and the full cross aisle at z=3.7 clear.
  for(const z of [-12,-8,-4,0,6.2,10.2]){
    if(!level){
      for(const side of sides)seating(k,side*7.1,y,z,0,rand,(z===-8||z===0||z===6.2))
    }else{
      for(const x of [5.67,8.55,14.15])seating(k,x,y,z,1,rand)
      if(z===-12||z>0)for(const x of [-5.67,-8.55])seating(k,x,y,z,1,rand)
    }
  }
}
