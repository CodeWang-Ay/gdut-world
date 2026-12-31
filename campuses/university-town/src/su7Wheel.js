import * as T from 'three'
import {node,parts,patch,finish} from './vehicleParts.js'

const {PI,sin,cos}=Math
const black=0x101114,graphite=0x29292d,steel=0x77787e,silver=0xc2c4c8

// A short repeat follows the rim instead of being projected onto its face.
// The twill crosses two tows at a time. The grips use a fine matte grain.
function trimMap(carbon){
  const n=128,data=new Uint8Array(n*n*4)
  let seed=71
  for(let i=0;i<n*n;i++){
    const x=i%n,y=Math.floor(i/n)
    const u=x+y,v=x-y
    const over=((Math.floor(u/8)+Math.floor(v/8))&3)<2
    const across=over?u:v
    seed=seed*16807%2147483647
    const grain=seed/2147483647-.5
    const value=carbon?(over?32:23)-6*cos(across*PI/4)+4*grain:52+19*grain
    data.set([value,value,value+2,255],4*i)
  }
  const map=new T.DataTexture(data,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.colorSpace=T.SRGBColorSpace
  map.minFilter=T.LinearMipMapLinearFilter
  map.magFilter=T.LinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

function rim(wheel,trim){
  // Right half, from the centre mark to the flat base. The third component
  // controls the thumb rests and palm swell, independent of the grip depth.
  const half=[[0,.168,.018],[.069,.164,.018],[.115,.152,.018],
    [.143,.131,.018],[.157,.108,.019],[.168,.08,.021],[.174,.046,.02],
    [.176,.01,.0185],[.174,-.027,.0185],[.164,-.064,.019],[.148,-.094,.02],
    [.13,-.117,.019],[.112,-.134,.018],[.08,-.144,.0175],[0,-.147,.017]]
  const path=[...half,...half.slice(1,-1).reverse().map(([x,y,r])=>[-x,y,r])]
  const arc=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)),true)
  const steps=path.length*5,sides=22
  const xyz=[],uv=[],normals=[],indices=[[],[]]
  let length=0,prev
  const frame=t=>{
    const p=arc.getPoint(t),d=arc.getTangent(t)
    return {p,angle:Math.atan2(d.y,d.x)}
  }
  for(let i=0;i<=steps;i++){
    const {p,angle}=frame(i/steps)
    const x=-sin(angle),y=cos(angle)
    if(i)length+=p.distanceTo(prev)
    prev=p
    const station=Math.min(i,steps-i)/5
    const mid=Math.min(i+.5,steps-i-.5)/5
    const index=indices[mid>=3&&mid<11?1:0]
    for(let j=0;j<=sides;j++){
      const t=j*2*PI/sides,r=p.z*cos(t)
      xyz.push(p.x+x*r,p.y+y*r,.019*sin(t))
      normals.push(x*cos(t),y*cos(t),sin(t))
      uv.push(length/.046,3*j/sides)
      if(i===steps||j===sides)continue
      const k=i*(sides+1)+j,b=k+sides+1
      index.push(k,k+1,b,k+1,b+1,b)
    }
    if(station===3||station===11)
      trim.ring(black,p.x,p.y,0,.019,.0008,[0,PI/2,angle,'ZXY'])
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices.flat())
  g.addGroup(0,indices[0].length,0)
  g.addGroup(indices[0].length,indices[1].length,1)
  const mesh=new T.Mesh(g,[
    new T.MeshStandardMaterial({map:trimMap(true),roughness:.27,metalness:.14}),
    new T.MeshStandardMaterial({map:trimMap(false),roughness:.88})
  ])
  mesh.name='碳纤维与翻毛皮轮圈'
  wheel.add(mesh)
  patch(trim,0xff1519,1,sides,(u,v)=>[(u-.5)*.0074,.168+.01844*cos(2*PI*v),.01945*sin(2*PI*v)])
}

// Rounded outlines in the wheel plane. A small bevel catches the studio
// light on the spoke edges, switch bezels and recessed airbag surround.
function pad(batch,color,points,z,h,r){
  const shape=new T.Shape()
  let [x,y]=points.at(-1)
  shape.moveTo((x+points[0][0])/2,(y+points[0][1])/2)
  for(const [i,[a,b]] of points.entries()){
    const [u,v]=points[(i+1)%points.length]
    shape.quadraticCurveTo(a,b,(a+u)/2,(b+v)/2)
  }
  const geo=new T.ExtrudeGeometry(shape,{depth:h-2*r,bevelSize:r,bevelThickness:r,bevelSegments:2,curveSegments:3})
  batch.add(geo,color,0,0,z-h+r)
}

function centre(trim,metal){
  const outline=[[0,.051],[.029,.051],[.042,.046],[.059,.027],[.07,.001],
    [.068,-.028],[.054,-.06],[.035,-.08],[0,-.084]]
  const contour=[...outline,...outline.slice(1,-1).reverse().map(([x,y])=>[-x,y])]
  const inset=f=>contour.map(([x,y])=>[x*f,(y+.016)*f-.016])
  pad(metal,steel,inset(1),.003,.015,.004)
  pad(trim,black,inset(1.01),.02,.026,.006)
  pad(trim,graphite,inset(.96),.037,.026,.007)
  pad(trim,black,inset(.755),.04,.01,.002)
  pad(metal,silver,inset(.733),.042,.008,.0018)
  pad(trim,black,inset(.716),.043,.008,.0015)
  pad(trim,0x303033,inset(.68),.046,.012,.0027)
  const crest=[[-.04,.05],[-.018,.071],[.018,.071],[.04,.05]]
  pad(metal,silver,crest,.015,.012,.003)
  pad(trim,black,crest,.017,.009,.0018)

  // Open lower spoke with a polished U-shaped return at the flat rim.
  for(const side of [-1,1]){
    const rail=[[.016,-.063],[.036,-.067],[.021,-.149],[.013,-.147]]
    const edge=rail.map(([x,y])=>[x*side,y])
    pad(trim,black,edge,.012,.026,.0035)
    pad(metal,steel,edge,.014,.013,.0015)
    metal.line(silver,[side*.023,-.073,.016],[side*.014,-.145,.016],.0013,.0009)
  }
  metal.box(steel,0,-.145,.006,.039,.014,.018,.004)
  metal.box(silver,0,-.14,.015,.028,.002,.002,.0007)
}

function controls(trim,metal,s){
  const side=points=>points.map(([x,y])=>[s*x,y])
  const spoke=side([[.045,.038],[.16,.032],[.169,.019],[.16,-.023],[.045,-.02]])
  pad(trim,black,spoke,.011,.028,.005)
  pad(metal,steel,side([[.043,.038],[.154,.032],[.155,.028],[.055,.029]]),.014,.008,.0015)
  const panel=[[.081,.026],[.144,.024],[.155,.011],[.16,-.016],[.101,-.018],[.091,-.011]]
  pad(trim,black,side(panel),.021,.016,.003)
  pad(trim,0x303035,side(panel),.023,.008,.001)
  const x=s*.121
  trim.box(black,x,0,.024,.023,.016,.005,.002)
  metal.line(steel,[x-.009,0,.025],[x+.009,0,.025],.006,.006,18)
  for(let i=-3;i<=3;i++){
    const y=.00145*i,z=.025+Math.sqrt(.006**2-y*y)
    metal.line(i===0?silver:0xabb0b5,[x-.008,y,z],[x+.008,y,z],.0004,.0004,6)
  }
  for(const dir of [-1,1]){
    const u=x+.019*dir
    patch(trim,0xd1d1d3,1,1,(a,b)=>[u+.0022*dir*a,(b-.5)*.0029*(1-a),.0234])
  }

  // Independent rotary controls below the switch packs.
  const u=s*.083,y=-.069
  trim.line(black,[s*.067,-.031,-.006],[u,y,-.005],.011,.013,16)
  trim.line(black,[u,y,-.012],[u,y,.013],.016,.0155,30)
  metal.ring(steel,u,y,.013,.0146,.0014,[0,0,0])
  trim.line(s<0?0x191a1d:0xe30b12,[u,y,.013],[u,y,.016],.0132,.0127,32)
  metal.ring(s<0?0x96989d:0xff796f,u,y,.016,.0118,.00045,[0,0,0])
}

// One atlas for the debossed wordmark and both thumb switches. Their
// faces lie at different depths and rotate with the rest of the wheel.
function lettering(wheel){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const c=canvas.getContext('2d')
  c.textAlign='center';c.textBaseline='middle'
  c.font='600 98px sans-serif'
  for(const [dy,color] of [[5,'#77777a'],[-5,'#101012'],[0,'#37373b']]){
    c.fillStyle=color
    c.fillText('xiaomi',256,104+dy,342)
  }
  c.font='bold 34px sans-serif';c.fillStyle='#141416'
  c.fillText('AIRBAG',256,283)
  c.fillStyle=c.strokeStyle='#fafafa';c.lineWidth=7;c.lineCap='round'
  c.beginPath();c.arc(84,431,53,PI*.75,PI*2.25);c.stroke()
  c.beginPath();c.moveTo(66,448);c.lineTo(93,401);c.lineTo(85,424)
  c.lineTo(102,424);c.lineTo(75,465);c.lineTo(82,448);c.closePath();c.fill()
  c.font='bold 30px sans-serif'
  c.fillText('DRIVE',428,411);c.fillText('MODE',428,448)
  const xyz=[],uv=[],indices=[]
  function decal(x,y,z,l,t,w,h,width){
    const i=xyz.length/3
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      xyz.push(x+(a-.5)*width,y+(.5-b)*width*h/w,z)
      uv.push((l+a*w)/512,1-(t+b*h)/512)
    }
    indices.push(i,i+2,i+1,i,i+3,i+2)
  }
  decal(0,-.023,.04635,0,0,512,340,.07)
  for(const s of [-1,1])decal(s*.083,-.069,.01635,s<0?0:344,344,168,168,.022)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}))
  mesh.name='xiaomi'
  wheel.add(mesh)
}

export function su7Wheel(mount){
  const wheel=node(mount,'方向盘')
  const trim=parts(wheel,'真皮气囊与多功能按键',.05)
  const metal=parts(wheel,'金属辐条与滚轮',.51)
  rim(wheel,trim)
  centre(trim,metal)
  for(const side of [-1,1])controls(trim,metal,side)
  const switches=finish(trim).material
  switches.roughness=.59
  switches.envMapIntensity=.35
  finish(metal).material.roughness=.29
  lettering(wheel)
  return wheel
}
