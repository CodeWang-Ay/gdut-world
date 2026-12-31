import * as T from 'three'
import {paint,randomSource} from './materials.js'

const pi=Math.PI,sides=[-1,1]
const black=0x292b30,steel=0x657076,cream=0xfffaee,oak=0xe9c28b,light=0xfffdfa
const menus=[
  ['茶香鸡','潮州牛肉饭','大众风味','港式烧腊','鸡腿饭','猪肚鸡','干蒸排骨','土耳其烤肉饭','蒸蒸日上','蒸旺早餐','水饺','面食','现炒','德瑞克汉堡','COTTI COFFEE','正新鸡排','面包店','大众风味','面食','现炒'],
  ['瓦罐汤','广式点心','客家蒸菜','煲仔饭','竹升面','砂锅粥','自选快餐','特色小炒','铁板饭','手工云吞','轻食','糖水']
]

// Thin lettering, the ribbed panels, dish illustrations and maple leaves
// share a single atlas. Cut-outs keep the garlands light over the long aisles.
function prints(group,level){
  const width=1536,height=2048,scale=.75,rand=randomSource(348)
  const map=typeof document==='undefined'?null:paint(width*scale,height*scale,c=>{
    c.scale(scale,scale)
    function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
    function dot(color,x,y,r){
      c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()
    }
    for(const [i,name] of menus[level].entries()){
      c.save();c.translate(i%2*768,Math.floor(i/2)*168)
      rect('#fffbeb',0,0,768,168)
      rect('#413f38',104,19,560,130)
      for(let j=0;j<35;j++){
        rect(level?'#706052':'#706960',107+16*j,22,12,124)
        rect('#918677',108+16*j,22,2,124)
      }
      c.font='bold 67px "PingFang SC","Microsoft YaHei",sans-serif'
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fffef3'
      c.shadowColor='#fff7d9';c.shadowBlur=11;c.fillText(name,384,87,516)
      c.shadowBlur=0
      for(const x of [49,719]){
        rect(i%2?'#437185':'#c99b54',x-44,0,88,168)
        for(const y of [44,125]){
          dot('#fffbf2',x,y,40);dot('#edd399',x,y,34)
          for(let j=0;j<54;j++){
            const a=rand()*2*pi,r=rand()*27
            dot(['#599231','#f5961b','#8e381a','#ffe9be','#bc5624'][j%5],x+r*Math.cos(a),y+r*Math.sin(a),3+rand()*6)
          }
        }
      }
      c.restore()
    }
    c.save();c.translate(0,672)
    if(!level){
      for(let j=0;j<700;j++){
        const x=10+rand()*748,fall=110+70*Math.sin(x*.026)+50*Math.cos(x*.056)
        c.save();c.translate(x,1030+fall*rand()**2);c.rotate(rand()*pi)
        c.fillStyle=['#ad3721','#ef6c29','#ce4124','#9a231b','#ffaf42'][j%5]
        c.beginPath()
        for(let m=0;m<14;m++){
          const r=m%2?6:13,a=m*pi/7
          c.lineTo(r*Math.sin(a),r*Math.cos(a))
        }
        c.fill();c.restore()
      }
    }
    // Campus display beside the drinks fridge.
    rect('#427ca7',768,1010,768,270)
    for(let j=0;j<5;j++){
      rect('#3b4b52',822,1106+j*26,654,24)
      rect('#f9efda',813,1106+j*26,672,6)
    }
    for(let j=0;j<=20;j++)rect('#f2e6ce',819+j*33,1106,6,135)
    rect('#84acbf',1098,1106,106,141)
    for(let j=0;j<5;j++)rect('#fff3dd',1104+j*22,1106,6,141)
    rect('#7d9745',768,1240,768,40)
    for(let j=0;j<38;j++){
      const x=820+rand()*660
      if(Math.abs(x-1152)>92)dot(j%2?'#507034':'#76a954',x,1220,rand()*25+10)
    }
    c.font='bold 47px STKaiti,KaiTi,serif'
    c.textAlign='center';c.fillStyle='#ffffff';c.fillText('广东工业大学',1152,1080)
    c.restore()
    const sky=c.createLinearGradient(0,1952,0,2048)
    sky.addColorStop(0,'#252949');sky.addColorStop(.45,'#5e5ca8');sky.addColorStop(1,'#8dcae7')
    rect(sky,0,1952,1536,96)
    for(let j=0;j<710;j++){
      const x=rand()*1536
      dot(j%3?'#f5f6ff':'#b6edff',x,1998+22*Math.sin(x*.014)+(rand()-.5)*56,.3+rand()*1.6)
    }
  })
  const pos=[],uv=[],indices=[]
  function panel(i,x,y,z,w,h,yaw){
    const n=pos.length/3,px=i%2*768,py=Math.floor(i/2)*168,dy=i<20?168:272
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      pos.push(x+(u-.5)*w*Math.cos(yaw),y+(v-.5)*h,z-(u-.5)*w*Math.sin(yaw))
      uv.push((px+4+760*u)/width,1-(py+4+(dy-8)*(1-v))/height)
    }
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  // Arc a continuous strip out from the lintels, curving up to meet the ducts.
  function canopy(x,y,z,len,yaw){
    const n=pos.length/3
    for(let j=0;j<=6;j++){
      const a=j*pi/12,d=.51+2.04*j/6
      for(const u of [-.5,.5]){
        pos.push(x+u*len*Math.cos(yaw)+d*Math.sin(yaw),y+.38*(1-Math.cos(a)),
          z-u*len*Math.sin(yaw)+d*Math.cos(yaw))
        uv.push(.5+.99*u,1-(2044-88*j/6)/height)
      }
      const m=n+j*2
      if(j)indices.push(m-2,m-1,m,m,m-1,m+1)
    }
  }
  // Four luminous trapezoids form a continuous collar without stepped edges.
  function collar(x,y,z){
    const n=pos.length/3
    for(let i=0;i<4;i++){
      const dx=i<2?1:-1,dz=i===1||i===2?1:-1
      pos.push(x+.49*dx,y+2.77,z+.49*dz,x+.77*dx,y+3.26,z+.77*dz)
      // Sample the white border of the first menu panel.
      uv.push(.25,1-9/height,.25,1-9/height)
      const a=n+2*i,b=n+2*((i+1)%4)
      indices.push(a,b,b+1,a,b+1,a+1)
    }
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map,alphaTest:.35,side:T.DoubleSide}))
    mesh.name='三饭 · 菜牌与装饰'
    group.add(mesh)
  }
  return {panel,canopy,collar,finish}
}

// The two short runs face the entrance. The longer runs turn down the sides.
// Distances along each counter use its own frame; positive depth faces diners.
function counter(k,art,y,level,x,z,yaw,count,depth,first){
  const cos=Math.cos(yaw),sin=Math.sin(yaw),length=4.6*count
  const at=(u,h,d)=>[x+u*cos+d*sin,y+h,z-u*sin+d*cos]
  const b=(color,u,h,d,w,t,l)=>k.box(color,...at(u,h,d),w,t,l,yaw)
  const [cx,,cz]=at(0,0,-depth/2),side=Math.abs(sin)>.5
  k.solid(cx,cz,side?depth:length,side?length:depth,level)
  for(let i=0;i<count;i++)if((first+i)%4===0){
    const [px,py,pz]=at((i+.5)*4.6-length/2+.48,0,.7)
    k.solid(px,pz,.55,.55,level)
    if(art)k.person(px,py,pz,yaw+pi,shirts[(first+i)%shirts.length])
  }
  if(!art)return
  b(0xcec1a7,0,1.91,.09-depth,length,3.82,.18)
  b(0x505454,0,1.56,.21-depth,length,1.47,.08)
  b(0x999789,0,.5,.52-depth,length,1,.62)
  b(0x34373a,0,.09,-.52,length,.18,.93)
  b(0xe9d3ac,0,.5,-.52,length,.75,.92)
  b(0xffb74f,0,.83,-.032,length,.064,.05)
  b(cream,0,.94,-.5,length,.135,1.02)
  b(0xf6e5c6,0,2.69,-depth/2+.09,length,1.06,depth-.18)
  b(0x3d3a3b,0,3.45,-depth/2+.09,length,.46,depth-.18)
  b(light,0,2.11,-.24,length,.055,.23)
  b(light,0,3.232,.257,length,.034,.514)
  b(black,0,3.22,.508,length,.05,.045)
  b(black,0,3.604,2.55,length,.05,.045)
  art.canopy(x,y+3.22,z,length,yaw)
  for(const s of sides)b(0xe8d7b8,s*(length/2-.07),1.923,-depth/2,.18,3.846,depth+.022)
  if(!side){
    // The return stations are south of both counters, beside the stairs.
    const s=Math.sign(x),u=s*(length/2+.035)
    b(0x73533d,u,1.91,-depth/2,.028,3.82,depth-.06)
    for(let i=-8;i<=8;i++)b(0xbb9166,u+s*.027,1.91,-depth/2+i*.154,.032,3.79,.091)
    for(const h of [.17,3.57])b(0xffdb91,u+s*.049,h,-depth/2,.023,.046,depth-.09)
    b(0xb68b5f,u+s*.07,2.08,-depth/2,.059,.56,2.29)
    k.sign(...at(u+s*.104,2.08,-depth/2),2.2,.48,-s*pi/2,
      s>0?'餐具回收  →':'←  餐具回收','','#245448','#fffae7')
  }
  for(let i=0;i<count;i++){
    const u=(i+.5)*4.6-length/2,index=first+i
    const [px,,pz]=at(u,0,0)
    k.shadow(px,y+.009,pz,side?1.27:6,side?6:1.27)
    art.panel(index%menus[level].length,...at(u,2.69,.018),4.56,1,yaw)
    b(0xd9bf94,u-2.23,1.59,-.41,.125,1.18,.74)
    for(let j=-9;j<=9;j++)b(0xc5a67f,u+j*.232,.45,-.034,.097,.64,.056)
    b(0x698846,u+1.54,.45,-.006,1.08,.66,.044)
    b(black,u+1.44,1.178,-.145,.265,.343,.146)
    b(0x9aded0,u+1.44,1.22,-.062,.209,.154,.023)
    for(const s of sides){
      const v=u+s*1.11
      k.cyl(black,...at(v,1.987,-.61),.029,.34,.029)
      k.cyl(0x923e2e,...at(v,1.861,-.61),.32,.145,.32)
      k.cyl(0xffe3b9,...at(v,1.786,-.61),.293,.021,.293)
    }
    for(let j=-1;j<=1;j++){
      const v=u+.76*j-.29
      b(0xb4c1c3,v,1.083,-.49,.71,.148,.54)
      b([0x83a459,0xb56837,0xe6b469][j+1],v,1.159,-.49,.642,.021,.48)
      for(const s of sides)k.ell([0x9ab55e,0xce884c,0xf3cc73][j+1],...at(v+s*.132,1.18,-.492),.31,.097,.27,yaw)
    }
    if(index%3===1||index===3)k.person(...at(u-.16,0,-1.53),yaw,cream,'cook')
  }
}

const shirts=[0x465f7f,0xb2574e,0xf8f2e3,0x40564d,0x2f323c,0xd7c69a,0x8cb3c5]
function table(k,y,level,x,z,color,rand){
  const {box:b,cyl}=k,frame=level?0x535c5c:0xe3dcc4
  k.solid(x,z,2.01,1.98,level)
  if(!k.group)return
  k.shadow(x,y+.012,z,3.12,2.86)
  b(level?0xe7b17d:0xffe0ab,x,y+.773,z,2,.072,.846)
  b(0xd0a772,x,y+.721,z,1.95,.04,.803)
  for(const s of sides){
    const leg=x+s*.65
    b(frame,leg,y+.405,z,.08,.643,.17)
    b(frame,leg,y+.085,z,.095,.09,1.57)
    b(frame,x,y+.345,z+s*.73,1.53,.082,.088)
    b(frame,leg,y+.23,z+s*.73,.082,.34,.083)
    for(const t of sides){
      const px=x+t*.484,pz=z+s*.73
      b(color,px,y+.451,pz,.498,.065,.434)
      b(frame,px,y+.607,pz+s*.201,.068,.48,.06,0,s*.112)
      b(color,px,y+.781,pz+s*.205,.488,.237,.069,0,s*.112)
      if(rand()<.078){
        k.person(px,y,pz,s>0?pi:0,shirts[Math.floor(rand()*shirts.length)],'',true)
        const tz=z+s*.201
        b(0x535d61,px,y+.833,tz,.565,.047,.356)
        cyl(cream,px,y+.873,tz,.262,.064,.262)
        k.ell(0xefcb81,px,y+.913,tz,.228,.083,.22)
        cyl(0xaec6ba,px+.188,y+.951,tz-.057,.081,.189,.081)
        b(0x973f32,px-.182,y+.865,tz,.017,.019,.271)
      }
    }
  }
  if(rand()<.25){
    b(0xd4a257,x+.85,y+.898,z,.182,.172,.233)
    b(cream,x+.85,y+1.006,z,.023,.068,.136)
  }
}

function pillar(k,art,y,level,x,z,ac){
  const {box:b}=k
  const side=Math.sign(x)
  k.solid(x,z,.88,.88,level)
  if(ac)k.solid(x-side*.71,z,.54,1.08,level)
  if(!k.group)return
  b(level?0xbd8966:0xcfc4ae,x,y+1.92,z,.83,3.84,.83)
  b(steel,x,y+.11,z,.89,.22,.89)
  for(const s of sides){
    b(0xffdb87,x+s*.39,y+1.44,z-.42,.05,2.81,.028)
    b(0xffdb87,x+s*.39,y+1.44,z+.42,.05,2.81,.028)
  }
  const base=2.77,top=3.26
  art.collar(x,y,z)
  for(let j=0;j<4;j++){
    const a=pi*j/2,sin=Math.sin(a),cos=Math.cos(a)
    k.line(black,[x+.49*(cos+sin),y+base,z+.49*(cos-sin)],
      [x+.77*(cos+sin),y+top,z+.77*(cos-sin)],.036)
  }
  b(black,x,y+base,z,1.08,.065,1.08)
  b(black,x,y+top,z,1.62,.087,1.62)
  k.shadow(x,y+.013,z,1.88,1.88)
  if(!ac)return
  const panel=(color,u,v,w,h)=>b(color,x-side*u,y+v,z,.033,h,w)
  b(0xf1f0e9,x-side*.71,y+1.1,z,.54,2.2,1.08)
  panel(black,1,2,.96,.35)
  for(let i=0;i<5;i++)panel(steel,1.019,1.86+.065*i,.91,.023)
  panel(0x88c9dc,1,1.73,.127,.035)
  panel(0xa7aaa9,1,.81,.91,1.22)
  for(let i=0;i<12;i++)panel(cream,1.019,.27+.1*i,.94,.026)
}

function fittings(k,y,level,art){
  const {box:b,cyl}=k,beam=level?0xd9c7ac:0x41424a
  for(const x of [-18,-10,0,10,18]){
    const end=x?27.85:19.9
    b(beam,x,y+3.675,(end-29)/2,.41,.32,end+29)
    b(level?oak:0x813729,x+.318,y+3.63,(end-29)/2,.087,.089,end+29)
  }
  for(const z of [-25,-20,-5,0,5,10,15,20,25]){
    for(const s of sides){
      const length=z>20?17:z<-18?24:20
      const x=s*(length/2+(z>20?3:0))
      b(beam,x,y+3.683,z,length,.371,.36)
      b(black,x,y+3.379,z+.83,length,.072,.076)
      for(let i=0;i<5;i++){
        const u=x+(i-2)*length/5
        b(level?steel:black,u,y+3.57,z+.83,.022,.354,.026)
        b(cream,u,y+3.314,z+.83,2.49,.077,.107)
      }
      if(!level&&z%10===0){
        b(black,x,y+3.424,z-1.06,length,.105,.084)
        for(let i=0;i<6;i++)art.panel(20,x+(i-2.5)*length/6,y+3.151,z-1.06,length/6,.607,0)
      }
    }
  }
  // Teal three-bladed fans between the cassettes and small pendant lights.
  for(const z of [-22.6,-2.6,7.4,17.4]){
    for(const x of [-16,-8,0,8,16]){
      const fan=level?0x836348:0x387778
      cyl(black,x,y+3.379,z,.046,.834,.046)
      cyl(fan,x,y+2.971,z,.26,.183,.26)
      for(let j=0;j<3;j++){
        const a=j*2*pi/3+x*.43
        b(fan,x+.46*Math.cos(a),y+2.983,z-.46*Math.sin(a),.77,.037,.158,a,.14)
      }
    }
    for(const x of [-12,12]){
      b(0xe3e5e4,x,y+3.656,z,1.42,.38,1.42)
      b(steel,x,y+3.457,z,1.31,.04,1.31)
      b(cream,x,y+3.418,z,1.095,.066,1.095)
      for(let i=-4;i<=4;i++)b(0xabb2b1,x,y+3.375,z+i*.093,.93,.031,.027)
    }
    for(const x of [-18,-5,5,18]){
      cyl(black,x,y+3.263,z,.021,.96,.021)
      for(let i=0;i<4;i++){
        const w=.47-i*.098
        cyl(level?0xf4c077:cream,x,y+2.678+.061*i,z,w,.067,w)
      }
      cyl(cream,x,y+2.636,z,.4,.025,.4)
    }
  }
}

function entrance(k,art,y,level){
  const {box:b,sign}=k
  if(!level){
    k.solid(8.6,-25.7,10,1.62,level)
    if(art){
      b(oak,8.6,y+1.65,-25.38,10,3.3,.95)
      b(black,6.61,y+1.89,-25.93,5.54,2.134,.18)
      art.panel(21,6.61,y+1.89,-26.04,5.39,1.99,pi)
      b(cream,6.61,y+.35,-26.18,5.64,.7,.66)
      b(0xffda7b,6.61,y+.117,-26.514,5.6,.086,.022)
      for(let i=0;i<28;i++){
        const x=4.11+i*.185
        k.ell(0x547436,x,y+.768,-26.19,.344,.27,.361)
        k.ell(i%3?0xce4241:cream,x,y+.907+.038*Math.sin(i),-26.25,.135,.112,.132)
      }
      b(cream,11.61,y+2.496,-26,3.75,.72,.375)
      sign(11.61,y+2.496,-26.201,3.74,.7,pi,'小 卖 部','','#fff8ec','#be3431')
      for(let i=0;i<3;i++){
        const x=10.44+i*1.16
        b(steel,x,y+1.072,-26.1,1.15,2.13,.732)
        b(black,x,y+1.16,-26.465,1.024,1.762,.04)
        for(let j=0;j<5;j++){
          const h=y+.334+j*.339
          b(cream,x,h,-26.503,1.02,.035,.096)
          for(let a=-3;a<=3;a++)b([0xd84738,0xf1aa42,0xb6dfde,0x659c6b][(i+j)%4],
            x+a*.135,h+.139,-26.524,.111,.217,.132)
        }
      }
    }
  }
  for(const s of sides){
    const x=6*s,z=22.49
    k.solid(x,z,3.88,1.14,level)
    if(!art)continue
    b(0x779e88,x,y+.5,z,3.84,1,1.11)
    b(0xc3c9c6,x,y+1,z,3.88,.078,1.14)
    for(const side of sides){
      b(steel,x+side*1.83,y+1.71,z,.064,1.52,.071)
      for(let j=0;j<5;j++)b(j%2?cream:0xa9b8b5,x+.94*side,y+1.074+j*.049,z,.56,.045,.418)
    }
    b(0x416e60,x,y+2.36,z,3.84,.66,.094)
    for(const dir of sides)sign(x,y+2.36,z+dir*.06,3.83,.645,dir>0?0:pi,'餐具回收','','#416e60','#fff9e7')
  }
}

export function thirdDiningRoom(k,level,y){
  const art=k.group?prints(k.group,level):null,rand=randomSource(391+level)
  const palette=level?[0x80aab5,0xf5b569]:[0xa2d39c,0xffe393]
  entrance(k,art,y,level)
  for(const s of sides){
    counter(k,art,y,level,12.6*s,level?-10.8:-14.8,pi,4,2.8,s===1?0:4)
    counter(k,art,y,level,21.4*s,level?7.6:3.4,-s*pi/2,6,4.3,s===1?8:14)
    pillar(k,art,y,level,s*4.48,-20,true)
    for(const z of [-5,5,15,25]){
      if(z<25)pillar(k,art,y,level,s*4.48,z,z!==5)
      pillar(k,art,y,level,s*13.91,z,z===5)
    }
    const row=(z,xs)=>xs.forEach((x,i)=>table(k,y,level,x*s,z,palette[i%2],rand))
    for(const z of level?[-26,-22.3,-18.6,-15]:[-22.3,-18.6])row(z,[8,11.45,14.9,18.35,21.8])
    if(!level&&s<0)row(-26,[8,11.45,14.9,18.35,21.8])
    if(!level)row(-8.62,[5.1,8.55,12,15.45])
    for(const z of [-3,0,3,7,10,13,17,20])row(z,[5.1,8.55,12,15.45])
    row(23,[10,13.45,16.9,20.35])
    row(27,[5.1,8.55,12,15.45,18.9])
  }
  if(art){
    fittings(k,y,level,art)
    art.finish()
  }
}
