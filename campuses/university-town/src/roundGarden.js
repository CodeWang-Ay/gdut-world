import * as T from 'three'
import {gardenLayers} from './gardenLayers.js'
import {grain,randomSource} from './materials.js'

// 教三: a 33 × 22.5 m lawn. The plan uses the north-west lawn corner as
// origin and one unit per 3 cm, so circular paving stays round on the ground.
const width=1100,height=750
const X=u=>1149+u*.03,Z=v=>590.5+v*.03
const lights=[[55,333],[57,650],[223,351],[285,571],[291,663],[432,697],
  [432,505],[600,375],[639,707],[762,506],[971,711],[1064,52],[347,91],
  [521,253],[688,291],[937,222],[1046,558]]
const planters=[[554,407,37],[203,586,49],[316,689,41]]
const grey='#8b9295',ochre='#e6c181',stone='#e3ddc8'
function circle(c,x,z,r,color){
  c.beginPath();c.arc(x,z,r,0,2*Math.PI)
  c.fillStyle=color;c.fill()
}
function edge(c,color,w){
  c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function palmBorder(c){
  c.beginPath();c.arc(485,-29,379,0,Math.PI*.976)
}
function ground(c,w,h){
  const rnd=randomSource(342)
  c.fillStyle='#42773a';c.fillRect(0,0,w,h)
  for(let i=0;i<1400;i++){
    circle(c,rnd()*w,rnd()*h,4+rnd()*42,i%2?'#bbcd630d':'#17391d0c')
  }
  // Wooden deck to the east and the south exit, clipped by the lawn.
  circle(c,1064,450,247,'#ad7650')
  c.save();c.clip()
  for(let i=810;i<w;i+=9){c.fillStyle='#75432277';c.fillRect(i,0,1,h)}
  c.restore()
  circle(c,829,702,109,grey)
  // Two rings at the west entrance and the main loop. The neck broadens
  // into the north-east terrace and is cut back by the curved palm bed.
  circle(c,68,490,138,'#487f3f');edge(c,stone,8)
  circle(c,85,490,88,grey);edge(c,'#e9ede9',8)
  circle(c,85,490,42,'#d5dbb5')
  circle(c,498,441,236,grey)
  c.beginPath();c.moveTo(523,324)
  c.bezierCurveTo(612,249,760,22,895,58)
  c.bezierCurveTo(1036,88,1051,257,915,287)
  c.lineTo(701,354);c.closePath();c.fillStyle=grey;c.fill()
  circle(c,498,441,140,'#417536')
  circle(c,485,-29,379,'#336530')
  palmBorder(c);edge(c,'#938570',20);edge(c,'#eae1cf',14)
  for(const [u,v,r] of [[254,462,93],[768,304,75],[982,39,56],[722,600,58]]){
    circle(c,u,v,r,ochre)
  }
  circle(c,254,442,45,'#514b43')
  circle(c,254,452,27,'#a3553c')
  for(const [u,v,r] of planters){
    circle(c,u,v,r,stone);circle(c,u,v,r-5,'#9c9075')
  }
  c.save();c.beginPath();c.arc(498,441,236,0,2*Math.PI);c.clip()
  for(const r of [29,41]){
    c.beginPath();c.arc(609,619,r,0,2*Math.PI);edge(c,'#62686b',2)
  }
  c.restore()
  for(let i=0;i<8;i++){
    c.strokeStyle='#16332313';c.lineWidth=i*6;c.strokeRect(0,0,w,h)
  }
  edge(c,'#c6bba2',8)
  grain(c,w,h,rnd,22)
}

// One additive light map avoids a shadow pass per garden fixture.
function illumination(c){
  c.shadowColor='#ffc47a';c.shadowBlur=22
  palmBorder(c);edge(c,'#ffdeb9',4)
  c.fillStyle='#fff1cd'
  c.fillRect(942,0,80,6);c.fillRect(782,744,101,6)
  c.shadowBlur=0
  for(const [x,z] of lights){
    const g=c.createRadialGradient(x,z,0,x,z,87)
    g.addColorStop(0,'#fff4d0');g.addColorStop(.08,'#ffda80bb')
    g.addColorStop(.45,'#f4b95042');g.addColorStop(1,'#e8a44800')
    c.globalAlpha=.5;circle(c,x,z,87,g);c.globalAlpha=1
    c.save();c.translate(x,z)
    for(let j=0;j<2;j++){
      c.save();c.beginPath()
      c.moveTo(-76,-56);c.lineTo(76,56);c.lineTo(76,-56);c.lineTo(-76,56);c.clip()
      c.rotate(-j*Math.PI/2);c.translate(-x,-z)
      circle(c,x,z,87,g);c.restore()
      c.rotate(Math.PI/2)
    }
    c.restore()
  }
}

export function roundGarden(k,tree,grove){
  // Cool light pools along the tiled galleries, outside the lawn texture.
  const pools=[]
  for(let i=0;i<6;i++)pools.push([1151.5+5.5*i,613.48])
  for(let i=0;i<5;i++)pools.push([1148,592.7+4.7*i],[1183,592.7+4.7*i])
  for(let i=0;i<4;i++)pools.push([1160+6*i,589.7])
  const {nightGroup,glow}=gardenLayers(k,{
    name:'教三',title:'教三 · 圆环花园',x:X(550),z:Z(375),w:33,h:22.5,
    width,height,ground,illumination,pools,notch:[8,1.94]
  })

  // Stagger both height and spacing along the arc and the east wall.
  const palms=[
    [472,83,.78],[565,98,.89],[646,55,.73],[719,91,.76],
    [439,183,.79],[524,189,.95],[626,174,.84],[692,211,.69],
    [417,261,.65],[509,269,.78],[605,258,.68],
    [1020,215,.77],[1060,296,.65],[1024,391,.78],[1067,477,.66],
    [1003,520,.78],[1067,587,.73],[985,646,.87],[1055,691,.71]
  ]
  for(const [u,v,s] of palms)grove.push([X(u),Z(v),s])

  // Festoon lights strung between the trunks, below the fronds.
  const bulbs=[]
  for(const row of [palms.slice(4,8),palms.slice(8,11),palms.slice(11)]){
    for(let i=1;i<row.length;i++){
      const [a,b]=row[i-1],[u,v]=row[i]
      const point=t=>[X(a+(u-a)*t),5.2-.55*Math.sin(Math.PI*t),Z(b+(v-b)*t)]
      for(let j=0;j<6;j++){
        k.line(0x484637,point(j/6),point((j+1)/6),.012)
        bulbs.push(...point((j+.5)/6))
      }
    }
  }
  const points=new T.BufferGeometry()
  points.setAttribute('position',new T.Float32BufferAttribute(bulbs,3))
  nightGroup.add(new T.Points(points,new T.PointsMaterial({size:1.35,map:glow,color:0xffcf87,
    blending:T.AdditiveBlending,transparent:true,depthWrite:false})))

  tree(X(933),Z(354),11.2);k.solid(X(933),Z(354),1.3,1.3)
  const rnd=randomSource(194)
  for(const [u,v,r] of [[337,95,45],[309,154,69],[180,276,62],[201,641,40]]){
    const x=X(u),z=Z(v)
    k.shadow(x,.12,z,r*.09,r*.09)
    k.cyl(0x735035,x,1.2,z,.28,2.4,.28);k.solid(x,z,.5,.5)
    for(let j=0;j<14;j++){
      const a=j*2.4,d=Math.sqrt(j/14)*r*.022,size=r*(.021+.011*rnd())
      k.ell([0x518035,0x719844,0x406d33,0x83a74d][j%4],x+d*Math.cos(a),3.5-d+rnd()*.6,z+d*Math.sin(a),size,size,size)
    }
  }
  // Low flowering beds and a small deciduous tree on the ochre apron.
  for(const [u,v,r] of planters){
    const x=X(u),z=Z(v)
    k.solid(x,z,r*.039,r*.039)
    for(let j=0;j<26;j++){
      const a=j*2.4,d=Math.sqrt(j/26)*(r-9)*.03
      k.ell(j%3===0?0xffe4cf:j%3===1?0x849b4e:0xf0eae1,
        x+d*Math.cos(a),.41+.21*rnd(),z+d*Math.sin(a),.56,.52,.55,a)
    }
  }
  const x=X(254),z=Z(452)
  k.cyl(0x6a5142,x,1.37,z,.28,2.6,.28);k.solid(x,z,1.45,1.45)
  for(let j=0;j<11;j++){
    const a=j*2.4,r=1.3+1.5*rnd()
    const mid=[x+r*.53*Math.cos(a),3+rnd(),z+r*.53*Math.sin(a)]
    k.line(0x73553f,[x,1.8+rnd()*.8,z],mid,.075)
    for(const s of [-1,1]){
      const end=[x+r*Math.cos(a+s*.28),4.3+rnd(),z+r*Math.sin(a+s*.28)]
      k.line(0x70513b,mid,end,.038)
      k.ell(j%2?0x91a558:0x768d4e,...end,.69,.48,.77,a)
    }
  }
  // Curved seats, stepping stones, red stool and recessed path lamps.
  for(let i=0;i<9;i++){
    const a=1.82+i*.049
    const x=X(485+379*Math.cos(a)),z=Z(-29+379*Math.sin(a))
    k.box(0x975735,x,.325,z,.57,.46,.53,-a-Math.PI/2)
    k.solid(x,z,.51,.51)
  }
  for(let i=0;i<9;i++)k.box(0xd4c3a6,X(408-i*3.7),.103,Z(657+i*10.7),1.03,.075,.256,-.33)
  k.ell(0xcb5234,X(609),.37,Z(623),.91,.64,1.21,.35)
  k.solid(X(609),Z(623),.82,1.04)
  for(const [u,v] of lights){
    k.cyl(0x4a5148,X(u),.174,Z(v),.24,.18,.24)
    k.cyl(0xfff4c9,X(u),.27,Z(v),.2,.04,.2)
  }
}
