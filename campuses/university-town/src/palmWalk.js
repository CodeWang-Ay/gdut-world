import * as T from 'three'
import {grain,randomSource} from './materials.js'
import {gardenLayers} from './gardenLayers.js'

// Register the overhead plan to the gallery edges. Use the same coordinates
// for the timber, edge lights, seat supports, trees and their footprints.
const X=u=>1148+(u-385)*.03,Z=v=>532+(v-125)*.04
const beds=[
  [[752,150],[891,179],[901,219],[754,272]],
  [[1040,229],[1165,175],[1138,269],[1047,270]],
  [[1244,266],[1298,144],[1457,140]]
]
const benches=[[[754,272],[901,219]],[[1040,229],[1165,175]],[[1165,175],[1138,269]],
  [[1244,266],[1298,144]],[[1244,266],[1457,140]]]
const plaza=[[385,125],[1535,125],[1535,231],[1412,304],[1380,328],[385,344]]
const terrace=[[385,344],[1380,328],[1412,304],[1535,231],[1535,255],
  [1436,317],[1400,372],[1305,376],[1120,409],[785,363],[675,382],[385,349]]
const trail=[
  [575,370.6],[616,375.3],[629,491],[731,542],[848,609],[1059,587],[1276,571],
  [1295,450],[1400,372],[1436,317],[1479,291],[1479,360],[1351,475],[1331,583],
  [1535,645],[1535,687],[1281,630],[1120,643],[1071,780],[758,621],[713,589],
  [570,641],[385,641],[385,605],[555,604],[630,570],[582,511]
]
const pocket=[[937,658],[1068,644],[1041,713]]
const lamps=[[829,198],[1110,210],[1382,152],[604,565],[848,595],[935,522],
  [1040,664],[1184,499],[1346,577],[1439,448],[700,652],[774,419],[1510,637]]
const trees=[
  [438,379,.8],[399,466,.69],[513,470,.82],[684,462,.74],[765,392,.66],
  [829,501,.81],[940,440,.88],[1054,538,.84],[1233,469,.76],[1261,550,.62],
  [459,575,.79],[454,717,.85],[547,681,.66],[630,762,.89],[639,662,.58],
  [747,710,.79],[782,821,.77],[906,865,.64],[999,854,.85],[1197,849,.79],
  [1014,675,.73],[1157,686,.7],[1266,743,.88],[1129,810,.64],
  [876,742,.65],[674,694,.6],[1150,486,.53]
]
function polygon(c,points){
  c.beginPath()
  for(const [u,v] of points)c.lineTo(u,v)
  c.closePath()
}
function stroke(c,color,width){
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function ground(c,w,h){
  const rnd=randomSource(582)
  c.save();c.translate(-385,-125)
  c.lineJoin='round'
  c.fillStyle='#3e713d';c.fillRect(385,125,w,h)
  for(let i=0;i<2600;i++){
    const u=385+rnd()*w,v=340+rnd()*585
    c.beginPath();c.arc(u,v,rnd()*21,0,2*Math.PI)
    c.fillStyle=u>1320&&v>665&&v<853&&rnd()<.37?'#9769443c':i%2?'#99b94b1c':'#11301c24'
    c.fill()
  }
  polygon(c,plaza);c.fillStyle='#919497';c.fill()
  c.save();c.clip()
  c.fillStyle='#575e661c'
  for(let i=0;i<25;i++)c.fillRect(385+i*48,125,1,240)
  for(let i=0;i<7;i++)c.fillRect(385,125+i*36,w,1)
  c.restore()
  for(const bed of beds){
    polygon(c,bed);c.fillStyle='#558435';c.fill();stroke(c,'#706956',3)
  }
  for(const shape of [trail,terrace]){
    polygon(c,shape)
    c.save();c.clip()
    for(let u=385;u<1535;u+=7){
      c.fillStyle=['#996747','#ad7853','#a77352','#a36f4f'][Math.floor(4*rnd())]
      c.fillRect(u,220,7,610)
      c.fillStyle='#563a3099';c.fillRect(u,220,.9,610)
      for(let v=220+rnd()*90;v<820;v+=95)c.fillRect(u,v,7,.9)
    }
    c.restore();stroke(c,'#765036',6);stroke(c,'#eed5a5',2)
  }
  polygon(c,pocket);c.fillStyle='#46723b';c.fill();stroke(c,'#f2d7a9',3)
  c.beginPath();c.moveTo(385,344);c.lineTo(1380,328);c.lineTo(1412,304);c.lineTo(1535,231)
  stroke(c,'#595d60',9);stroke(c,'#c8bfb0',4)
  for(let i=1;i<=7;i++){
    c.strokeStyle='#17342712';c.lineWidth=i*5;c.strokeRect(385,125,w,h)
  }
  c.restore();grain(c,w,h,rnd,20)
}
function illumination(c){
  c.save();c.translate(-385,-125);c.lineJoin='round'
  c.shadowBlur=13;c.shadowColor='#ffa949'
  for(const shape of [trail,terrace,pocket]){
    polygon(c,shape);stroke(c,'#ffb77855',7);stroke(c,'#fff1d9',2.3)
  }
  c.shadowBlur=0
  for(const [x,z] of lamps){
    const g=c.createRadialGradient(x,z,0,x,z,83)
    g.addColorStop(0,'#fffadc');g.addColorStop(.09,'#ffe4afcc')
    g.addColorStop(.48,'#ffb95a55');g.addColorStop(1,'#ffba4800')
    c.fillStyle=g;c.fillRect(x-83,z-83,166,166)
    if(z<300){
      c.beginPath();c.moveTo(x-45,z-72);c.lineTo(x+45,z+72)
      c.lineTo(x-45,z+72);c.lineTo(x+45,z-72);c.fill()
    }
  }
  c.restore()
}
function bench(k,[[u,v],[a,b]]){
  const dx=X(a)-X(u),dz=Z(b)-Z(v),angle=-Math.atan2(dz,dx)
  const length=Math.hypot(dx,dz),n=Math.ceil(length/1.75)
  for(let j=0;j<n;j++){
    const x=X(u)+dx*(j+.5)/n,z=Z(v)+dz*(j+.5)/n
    for(const t of [-.18,0,.18]){
      k.box(0xa87246,x+t*Math.sin(angle),.54,z+t*Math.cos(angle),length/n-.025,.095,.165,angle)
    }
    for(const f of [-.36,.36])k.box(0x4c514d,x+f*dx/n,.29,z+f*dz/n,.09,.42,.45,angle)
    k.shadow(x,.11,z,2,1.3)
  }
  // Short intervals follow the angled seats without closing the adjacent walk.
  const count=Math.ceil(length/.32)
  for(let i=0;i<count;i++)k.solid(X(u)+dx*(i+.5)/count,Z(v)+dz*(i+.5)/count,.58,.58)
}

export function palmWalk(k,grove){
  const pools=[]
  for(let i=0;i<5;i++)pools.push([1160+i*5.35,530.6])
  for(let i=0;i<6;i++)pools.push([1147.3,534.5+i*5.4],[1183.1,534.5+i*5.4])
  const {nightGroup,glow}=gardenLayers(k,{
    name:'创谷棕榈园',title:'创谷棕榈园 · 折线木栈道',x:1165.25,z:548,w:34.5,h:32,
    width:1150,height:800,ground,illumination,pools
  })
  for(const [u,v,s] of trees)grove.push([X(u),Z(v),s])
  for(const seat of benches)bench(k,seat)
  for(const [u,v] of lamps){
    const x=X(u),z=Z(v),h=v<300?.92:.32
    k.cyl(0x484036,x,h/2+.08,z,.17,h,.17)
    k.cyl(0xffefd0,x,h+.07,z,.2,.14,.2)
  }
  // Flower boxes sit on the gallery side, clear of the timber ramp.
  for(const [v,color] of [[143,0xcc512f],[185,0xe7a03e],[231,0xb8444d]]){
    const z=Z(v)
    k.box(0x985736,1183,.34,z,.57,.53,1.13)
    k.solid(1183,z,.57,1.13)
    for(let i=-2;i<=2;i++){
      k.ell(0x517636,1183,.65,z+i*.2,.53,.4,.32)
      k.ell(color,1183,.81,z+i*.2,.31,.27,.26)
    }
  }
  // The east side has slender, branching trees with small fans of leaves.
  const rnd=randomSource(42),bulbs=[]
  for(const [u,v] of [[1480,416],[1476,496],[1454,577],[1394,490],[1498,607]]){
    const x=X(u),z=Z(v)
    k.solid(x,z,.48,.48);k.shadow(x,.1,z,4.7,4.5)
    const fork=[x-.4,2.4+rnd(),z+.3]
    k.line(0x907551,[x,.08,z],fork,.125)
    for(let i=0;i<6;i++){
      const a=2.4*i+rnd(),r=1.2+rnd()*1.55
      const tip=[x+Math.cos(a)*r,4.2+rnd()*2.8,z+Math.sin(a)*r]
      k.line(0x998467,fork,tip,.055)
      for(let j=0;j<6;j++){
        const t=a+j*1.04
        k.ell(j%2?0x5f8733:0x416b2d,tip[0]+.39*Math.cos(t),tip[1],tip[2]+.39*Math.sin(t),1.22,.33,.34,-t)
      }
      for(const f of [.41,.77])bulbs.push(...tip.map((p,j)=>p*f+fork[j]*(1-f)))
    }
  }
  // Low strings connect palms on the planted side of the boardwalk.
  for(const row of [[0,1,2],[4,3,5,6,7,26,8,9],[11,12,14,25,15,16,17,18,19]]){
    for(let i=1;i<row.length;i++){
      const [u,v]=trees[row[i-1]],[a,b]=trees[row[i]]
      const point=t=>[X(u+t*(a-u)),4.2-.54*Math.sin(Math.PI*t),Z(v+t*(b-v))]
      for(let j=0;j<5;j++){
        k.line(0x514a40,point(j/5),point((j+1)/5),.012)
        bulbs.push(...point((j+.5)/5))
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(bulbs,3))
  nightGroup.add(new T.Points(g,new T.PointsMaterial({map:glow,color:0xffdfad,size:1.4,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending})))
}
