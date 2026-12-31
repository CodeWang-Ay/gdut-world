import {parts,patch,finish} from './vehicleParts.js'

// Low tops in ankle space, nose towards -Z. Stations are in millimetres:
// z, inward offset, half width, outsole, top of the foam, top of the upper.
const profile=[
  [-204,9,8,-74,-49,-43],[-201,9,23,-77,-52,-37],
  [-192,8,41,-82,-55,-27],[-177,7,54,-87,-59,-20],
  [-157,6,60,-90,-62,-15],[-140,5,62,-90,-63,-13],
  [-122,4,62,-90,-63,-8],[-105,3,60,-90,-62,1],
  [-87,2,58,-90,-61,12],[-69,1,56,-89,-59,24],
  [-50,0,55,-87,-57,33],[-32,0,55,-88,-55,27],
  [-14,0,56,-90,-54,19],[5,0,57,-90,-53,18],
  [24,0,58,-90,-53,22],[43,0,56,-90,-53,28],
  [57,0,51,-89,-52,30],[67,0,42,-87,-51,28],
  [73,0,32,-85,-50,23]
]
const white=0xfafcff,pearl=0xe2e8ee,grey=0xc1cedb,navy=0x112955
const red=0xe91643,rubber=0x1b2a44,ink=0x0d172b
const xyz=(x,y,z)=>[x*.001,y*.001,z*.001]

// A closed section from the flat tread up to the padded collar. Keep the
// same lateral profile on both feet, but turn each toe towards the inside.
function section([z,c,w,b,m,t]){
  return [[0,b+1],[w-5,b+1],[w-1,b+3],[w,b+10],[w+1,b+12],[w+1,m-3],
    [w-1,m],[w-2,m+3],[w-2,m+.51*(t-m)],[w-5,m+.73*(t-m)],
    [w*.75,m+.9*(t-m)],[w*.46,t-1],[0,t]]
}
const sections=profile.map(section)
const point=(i,j,s,side)=>{
  const [z,c]=profile[i],[x,y]=sections[i][j]
  return xyz(x*s-c*side,y,z)
}

// Follow the curved quarter panel all the way from the hook to the heel.
const swoosh=[
  [-125,-34,-33],[-124,-41,-28],[-121,-46,-24],[-116,-50,-20],
  [-112,-51,-17],[-111,-51,-24],[-108,-51,-29],[-102,-50,-32],
  [-95,-49,-33],[-86,-46,-31],[-69,-40,-26],[-50,-33,-21],
  [-32,-26,-15],[-14,-19,-10],[5,-11,-4],[24,-4,1],[43,4,7],[56,10,10]
]
function symbol(batch,s,side){
  patch(batch,navy,swoosh.length-1,6,(u,v)=>{
    const [z,lo,hi]=swoosh[Math.round(u*(swoosh.length-1))],y=lo+(hi-lo)*v
    const i=profile.findIndex(row=>row[0]>=z)
    const edge=k=>{
      const contour=sections[k]
      const j=contour.findIndex(p=>p[1]>=y)
      const [a,b]=contour[j-1],[x,h]=contour[j]
      return s*(a+(x-a)*(y-b)/(h-b)+2)-side*profile[k][1]
    }
    const start=profile[i-1][0],f=(z-start)/(profile[i][0]-start)
    return xyz(edge(i-1)*(1-f)+edge(i)*f,y,z)
  })
}

// Italic NIKE lettering on the rear leather tab, readable from the chase
// camera and in the offline game without textures or installed fonts.
function heel(batch){
  const bar=(x,y,w,h,dx=0)=>patch(batch,white,1,1,(u,v)=>
    xyz(x+w*u+dx*v+.24*(y+h*v+15),y+h*v,74))
  bar(-25,-24,4,16);bar(-17,-24,4,16);bar(-17,-24,4,16,-8)
  bar(-10,-24,4,16)
  bar(-3,-24,4,16);bar(-2,-17,5,9,6);bar(4,-24,5,9,-6)
  bar(12,-24,4,16)
  for(const y of [-24,-17.5,-11])bar(14,y,10,3)
  const stripe=[[-21,-26,-26],[-24,-30,-28],[-23,-32,-30],
    [-19,-34,-31],[-13,-34,-31],[21,-26,-26]]
  patch(batch,white,stripe.length-1,1,(u,v)=>{
    const [x,a,b]=stripe[Math.round(u*(stripe.length-1))]
    return xyz(x,a+(b-a)*v,74)
  })
}

function laces(batch,side){
  for(const z of [-150,-140,-131]){
    const height=z<=-140?-13+(z+140)*2/17:-13+(z+140)*5/18
    for(let i=-2;i<=2;i++){
      const x=i*10-5*side,y=height-Math.abs(i)*.36
      batch.line(0x8599b0,xyz(x,y-1,z),xyz(x,y+.55,z),.0014,.0014,6)
    }
  }
  for(let i=6;i<10;i++){
    const tip=(j,s)=>{
      const [z,c,w,,,y]=profile[j]
      return xyz(s*w*.52-side*c,y-1,z)
    }
    for(const s of [-1,1]){
      const a=tip(i,s),b=tip(i+1,-s)
      const mid=a.map((v,k)=>(v+b[k])*.5)
      mid[1]+=.005+.001*s
      batch.line(white,a,mid,.003,.003,6)
      batch.line(white,mid,b,.003,.003,6)
    }
  }
}

// Share the two static meshes' geometry between the walking, cycling,
// rowing and skydiving poses. Each ankle has its own transform.
const templates=new Map()
export function studentSneaker(parent,side){
  if(templates.has(side)){
    const shoe=templates.get(side).clone()
    shoe.material=shoe.material.clone()
    parent.add(shoe)
    return shoe
  }
  const batch=parts(parent,'Nike · '+(side<0?'左':'右')+'脚运动鞋',0)
  for(const s of [-1,1]){
    const panel=(color,a,b,l,r)=>patch(batch,color,b-a,r-l,(u,v)=>
      point(a+Math.round((b-a)*u),l+Math.round((r-l)*v),s,side))
    panel(rubber,0,18,0,3)
    panel(grey,0,18,3,4)
    panel(white,0,18,4,6)
    panel(pearl,0,18,6,7)
    panel(pearl,0,4,7,12)
    panel(white,4,14,7,9)
    panel(white,4,6,9,12)
    panel(pearl,6,11,9,11)
    panel(grey,6,11,11,12)
    panel(navy,11,14,9,12)
    panel(pearl,14,18,7,8)
    panel(red,14,18,8,11)
    panel(navy,14,18,11,12)
    symbol(batch,s,side)
  }
  const cap=(i,color,l,r)=>patch(batch,color,1,r-l,(u,v)=>
    point(i,l+Math.round(v*(r-l)),2*u-1,side))
  for(const i of [0,18]){
    cap(i,rubber,0,3);cap(i,white,3,6);cap(i,pearl,6,7)
    cap(i,i?red:pearl,7,12)
  }
  for(const z of [-148,-133,-117,-101,-28,-13,2,17,32,50])
    batch.box(ink,0,-.0885,z*.001,.092,.003,.007)
  laces(batch,side)
  heel(batch)
  const mesh=finish(batch)
  mesh.material.roughness=.84
  templates.set(side,mesh.clone())
  return mesh
}
