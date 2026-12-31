import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {grain,randomSource,sharedPaint} from './materials.js'

// Elevation in the plane of the steel trim. The jambs and lintel share
// one sheet so the hairline finish carries across the mitred joints.
const width=7.68,height=4.04,jamb=.69,clear=height-.66
const inner=width/2-jamb
function steel(c,w,h){
  c.scale(w/800,h/420)
  const rand=randomSource(513)
  function band(x,y,b,d,stops,vertical=false){
    const g=c.createLinearGradient(x,y,x+(vertical?0:b),y+(vertical?d:0))
    for(const [t,col] of stops)g.addColorStop(t,col)
    c.fillStyle=g;c.fillRect(x,y,b,d)
  }
  band(0,0,800,420,[[0,'#645e56'],[.22,'#a39e90'],[.41,'#c3bfad'],[.45,'#afa994'],
    [.49,'#858073'],[.72,'#ada999'],[.91,'#c3c1b6'],[1,'#817e75']])
  band(0,0,800,69,[[0,'#403e38a6'],[.33,'#55544b19'],[.94,'#f9f4df3b'],[1,'#19171797']],true)
  for(const right of [false,true]){
    c.save()
    if(right){c.translate(800,0);c.scale(-1,1)}
    c.beginPath();c.moveTo(0,0);c.lineTo(72,69);c.lineTo(72,420);c.lineTo(0,420);c.closePath();c.clip()
    band(0,0,72,420,[[0,'#514c40'],[.15,'#8f8a80'],[.18,'#dacdbb'],[.23,'#dfd3c5'],
      [.37,'#8a8881'],[.43,'#c2c3bb'],[.54,'#918e82'],[.59,'#d1d6d2'],[.63,'#f0f2ef'],
      [.68,'#a5a8a6'],[.71,'#f7f6ef'],[.77,'#938f8d'],[.91,'#797672'],[1,'#676562']],true)
    band(0,0,72,420,[[0,'#1313189f'],[.05,'#ffffff44'],[.25,'#51402b19'],
      [.61,'#e7f6ff38'],[.93,'#e3e1de39'],[1,'#191a1ac2']])
    for(let i=0;i<24;i++){
      c.fillStyle=i%2?'#fff8e838':'#2829222e'
      c.fillRect(0,rand()*420,72,rand()*3)
    }
    c.restore()
    const u=right?800:0,v=right?728:72
    for(const [offset,color] of [[1.7,'#35342e9c'],[0,'#f5f4ea']]){
      c.strokeStyle=color;c.lineWidth=.89;c.beginPath()
      c.moveTo(u,offset);c.lineTo(v,69+offset);c.stroke()
    }
  }
  for(let i=0;i<1700;i++){
    c.fillStyle=i%2?'#fffded0c':'#342f2a0c'
    c.fillRect(rand()*900-150,420*rand(),rand()*220,.42)
  }
  grain(c,w,h,rand,14)
  c.textBaseline='middle';c.textAlign='center'
  c.shadowOffsetX=1.5;c.shadowOffsetY=2.2;c.shadowBlur=1;c.shadowColor='#f0efe999'
  c.fillStyle='#0c092c'
  c.font='900 39px "PingFang SC","Microsoft YaHei",sans-serif'
  Array.from('工学三号馆').forEach((s,i)=>c.fillText(s,211+41*i,37))
  c.fillRect(403,16,1.9,40)
  c.textAlign='left';c.font='bold 18px Arial,sans-serif'
  for(const [line,y] of [['Engineering Facility',25],['Building No. 3',48]]){
    let x=415
    for(const ch of line){c.fillText(ch,x,y);x+=c.measureText(ch).width+.91}
  }
  c.fillStyle='#0f1011'
  for(const [x,title,english] of [[0,'材料与能源学院','School of Materials and Energy'],
    [728,'环境科学与工程学院','School of Environmental Science and Engineering']]){
    c.textAlign='center'
    c.font='900 31px "Songti SC","STSong","Noto Serif CJK SC",serif'
    c.lineWidth=.95;c.strokeStyle=c.fillStyle
    Array.from(title).forEach((s,i)=>{
      const y=81+i*241/(title.length-1)
      c.fillText(s,x+44,y,30);c.strokeText(s,x+44,y,30)
    })
    c.save();c.translate(x+15,76);c.rotate(Math.PI/2)
    c.font='bold 10px Georgia,serif';c.textAlign='left'
    let u=0
    for(const ch of english){c.fillText(ch,u,0);u+=c.measureText(ch).width+.96}
    c.restore()
  }
}

function glassLight(c,w,h){
  // Reflected gallery windows, stainless balustrade and sky on the
  // stacked transparent panes. Keep sight lines into the lobby clear.
  const g=c.createLinearGradient(0,0,0,h)
  for(const [p,v] of [[0,'#fff5e211'],[.28,'#fff5ed2a'],[.46,'#cdd5d345'],[.65,'#f2eecc39'],[1,'#49373210']])g.addColorStop(p,v)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  const sheen=c.createLinearGradient(0,0,w,.07*h)
  for(const [p,v] of [[0,'#edd2ad20'],[.25,'#b6d7ec21'],[.62,'#fff9f417'],[.84,'#f8f4ed40'],[.99,'#c79c671c']])sheen.addColorStop(p,v)
  c.fillStyle=sheen;c.fillRect(0,0,w,h)
  // A broad band of light from the open side of the bridge.
  for(const x of [161,1199]){
    const reflection=c.createLinearGradient(x,0,x+338,0)
    reflection.addColorStop(0,'#ebf4f511');reflection.addColorStop(.52,'#f8f3e622')
    reflection.addColorStop(.53,'#becacc11');reflection.addColorStop(1,'#f9fbf928')
    c.fillStyle=reflection;c.fillRect(x,165,338,765)
  }
  for(const x of [18,244,620,1300,1504]){
    c.fillStyle='#fefae72c';c.fillRect(x,90,6,690)
    c.fillStyle='#4537331c';c.fillRect(x+5,90,3,690)
  }
  c.save();c.translate(1150,98)
  for(let i=0;i<7;i++){
    c.strokeStyle=i%2?'#fffefc98':'#ffe9d55c';c.lineWidth=2+i*.5
    c.beginPath();c.moveTo(0,-12+i*16);c.lineTo(550,192+i*9);c.stroke()
  }
  for(let i=0;i<5;i++){
    c.fillStyle='#eef6ff91';c.fillRect(-95,265+i*17,510,5)
    c.fillStyle='#51514c33';c.fillRect(-95,270+i*17,510,3)
  }
  c.restore()
}

function facing(k,half,left){
  const {box,group}=k
  const faces=[],panes=[],edge=width/2
  function plane(array,a,b,l,h,z){
    const g=new T.PlaneGeometry(b-a,h-l).translate((a+b)/2,(l+h)/2,z)
    const {position,uv}=g.attributes
    for(let i=0;i<4;i++)uv.setXY(i,.5+position.getX(i)/width,position.getY(i)/height)
    array.push(g)
  }
  function mount(name,parts,map,transparent=false){
    if(map)map.wrapS=map.wrapT=T.ClampToEdgeWrapping
    const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshBasicMaterial({
      map,transparent,depthWrite:!transparent,side:transparent?T.DoubleSide:T.FrontSide,forceSinglePass:true}))
    mesh.name='工三 · '+name
    group.add(mesh)
  }
  box(0x827965,0,(height+clear)/2,-.113,width,height-clear,.31)
  plane(faces,-edge,edge,clear,height,.046)
  for(const s of [-1,1]){
    const x=s*(edge-jamb/2)
    box(0x8b867d,x,clear/2,-.033,jamb,clear,.15)
    plane(faces,x-jamb/2,x+jamb/2,0,clear,.046)
    box(0x2e2f29,s*(edge+.035),height/2,-.09,.07,height,.129)
    box(0xe4ded0,s*(inner-.012),clear/2,-.041,.024,clear,.135)
    box(0x413c35,s*(inner-.024),clear/2,-.044,.01,clear,.023)
    const mid=s*(inner+half)/2,span=inner-half
    plane(panes,mid-span/2,mid+span/2,.034,clear,-.042)
    for(const y of [1.815,2.028]){
      box(0x235289,mid,y,-.043,span,.036,.007)
      box(0x7a9fcd,mid,y+.017,-.043,span,.006,.009)
    }
    // Stop the track at each parked leaf, leaving the opening flush.
    box(0x716955,mid,.018,-.034,span,.011,.116)
    box(0xc0c4ac,half*s,clear/2,-.042,.012,clear-.052,.016)
    for(const y of [.04,clear-.033])box(0xa7a190,mid,y,-.04,span,.041,.072)
    for(const u of [half+.09,inner-.08])box(0x66665f,u*s,.056,-.043,.089,.063,.082)
    const side=s*(4.49+edge)/2
    plane(panes,side-.325,side+.325,0,height,-.052)
    box(0x161716,side,.093,-.099,.65,.163,.132)
    box(0x1d1c18,s*4.463,2.47,-.11,.092,4.94,.133)
  }
  plane(panes,-4.5,4.5,height,4.86,-.103)
  const centre=(left-4.5)/2,span=-4.5-left
  plane(panes,left,-4.5,0,3.76,-.061)
  for(const x of [left,centre])box(0x191d1b,x,1.89,-.08,.081,3.78,.139)
  for(const y of [.096,3.727])box(0x171a18,centre,y,-.08,span,.155,.143)
  box(0xbbaa8b,centre,4.31,-.102,span,1.13,.193)
  mount('双语门楣与两院竖牌',faces,sharedPaint('工三不锈钢',2400,1260,steel))
  mount('平移玻璃门与高窗',panes,sharedPaint('工三门玻璃',1600,960,glassLight),true)
  for(const y of [height+.026,4.839])box(0x171a18,0,y,-.077,9,.083,.123)
  for(const x of [-3.866,-1.238,1.282,3.866])box(0x151817,x,4.45,-.068,.096,.813,.138)
  box(0x6b6456,0,clear-.018,-.109,2*inner,.04,.282)
  box(0xc7baa2,0,clear-.045,-.121,2*inner,.018,.21)
}

export function buildThirdPortal(k,half,soffit,left){
  const {box,cyl,ell,line}=k
  facing(k,half,left)
  // Recessed burnt-orange fascia just below the covered walk.
  const h=soffit-4.87
  const span=4.5-left,centre=(4.5+left)/2
  box(0x934622,centre,4.87+h/2,-.14,span,h,.23)
  const enamel=sharedPaint('工三陶红檐板',128,160,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#57210c');g.addColorStop(.48,'#7b3213');g.addColorStop(1,'#944625')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    grain(c,w,h,randomSource(82),6)
  })
  const fascia=new T.Mesh(new T.PlaneGeometry(span,h),new T.MeshBasicMaterial({map:enamel}))
  fascia.position.set(centre,4.87+h/2,.045)
  fascia.name='工三 · 橙色檐板'
  k.group.add(fascia)
  box(0x90877a,centre,soffit-.04,.106,span,.08,.25)
  box(0x412e20,centre,4.889,.048,span,.024,.031)
  cyl(0x232021,.057,3.555,.11,.158,.044,.146)
  ell(0x17171b,.057,3.514,.11,.136,.097,.128)
  ell(0x666e78,.047,3.509,.17,.038,.028,.025)
  box(0x1b1917,.057,3.551,.061,.092,.04,.103)
  line(0x30271a,[-3.61,4.062,-.015],[-3.405,4.192,-.01],.01)
  line(0x30271a,[-3.405,4.192,-.01],[-3.31,4.193,-.01],.01)
  box(0x24221f,-3.299,4.15,-.017,.089,.053,.094,0,-.37)
}
