import {Quaternion,Vector3} from 'three'

const roof=11.73,ivory=0xeee9db,metal=0x9fa7a9,edge=0x586067
const sides=[-1,1]

// Folded sheet-metal extractors on the kitchen side. Each rectangular
// duct turns through a quarter circle before fanning out to its blower.
function exhaust({out,box,column,line,shadow}){
  function run(a,b,width,height,color){
    const delta=new Vector3(...b).sub(new Vector3(...a))
    const length=delta.length()
    const rotation=new Quaternion().setFromUnitVectors(new Vector3(1,0,0),delta.normalize())
    out(color,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,length+.045,height,width,rotation)
  }
  out(0x515958,-14.4,roof+.09,-7,10.8,.18,14.7)
  for(const s of sides){
    out(edge,-14.4,roof+.31,-7+s*7.34,11,.52,.21)
    out(edge,-14.4+s*5.42,roof+.31,-7,.21,.52,14.8)
    line(0x9fa99a,[-20.14,roof+.51,-14.6],[-20.14,roof+.51,.6],.1)
  }
  for(let i=0;i<6;i++){
    const z=-12.65+i*2.23,x=-18.35+Math.abs(i-2.5)*.33
    const top=roof+3.52+(i%3)*.33,r=1.26,c=i%2?0xb8b9b4:0xd2d1c7
    const base=roof+.23
    shadow(x+1,roof+.2,z,6,3.4)
    out(c,x,(base+top-r)/2,z,1.19,top-r-base,1.32)
    for(const y of [base+.16,top-r-.16])out(edge,x,y,z,1.27,.092,1.39)
    const section=t=>[x+r*(1-Math.cos(t)),top-r+r*Math.sin(t),z]
    for(let j=0;j<6;j++){
      const t=(j+.5)*Math.PI/12
      const [u,y]=section(t)
      out(j%2?c:metal,u,y,z,.54,1.19,1.32,new Quaternion().setFromAxisAngle(new Vector3(0,0,1),Math.PI/2-t))
    }
    const endZ=z+(i-2.5)*.86,endX=-10.5+Math.min(i,5-i)*1.54
    const a=section(Math.PI/2),b=[x+2.9,top,z],d=[endX,top,endZ]
    run(a,b,1.32,1.19,c)
    run(b,d,1.32,1.19,c)
    for(const t of [.08,.59,.94]){
      const u=b[0]+(endX-b[0])*t,v=z+(endZ-z)*t
      out(t===.94?0xbb6a3d:edge,u,top,v,.12,1.27,1.42,-Math.atan2(endZ-z,endX-b[0]))
    }
    out(i%2?0x616768:0x797873,endX,roof+.32,endZ,2.26,.42,1.98)
    out(metal,endX,(roof+top)/2,endZ,1.58,top-roof,1.45)
    out(0xb67045,endX,top,endZ,1.98,1.36,1.62)
    column(0xd8d4c7,endX,top+.76,endZ,1.49,.32,1.49)
    column(edge,endX,top+.94,endZ,1.23,.063,1.23)
    for(let j=-2;j<=2;j++)box(metal,endX+j*.2,top+.99,endZ,.058,.04,.91)
  }
  for(const s of sides){
    const z=-7+s*7.04
    line(0x8d5636,[-15,roof+1.08,z],[-15,roof+1.08,z+s*3.8],.26)
    out(0xc88658,-15,roof+.81,z+s*3.68,1.47,1.49,1.16)
    column(edge,-15,roof+1.61,z+s*3.68,.88,.16,.88)
  }
}

// White beam lattice around the stepped skylight. Shared beams and
// intersections are emitted once, including at the narrow waist.
function lattice({out,column,box}){
  const beams=new Set(),posts=new Set(),pitch=2.55
  // Each band spans a half-open range of columns and rows.
  const bands=[[0,5,4,10],[5,7,4,7],[7,9,3,7],[9,13,0,6]]
  for(const [left,right,start,end] of bands){
    const w=(right-left)*pitch,d=(end-start)*pitch
    out(0x9d9a90,-8.4+left*pitch+w/2,roof+.24,1.6+start*pitch+d/2,w,.46,d)
  }
  for(const [left,right,start,end] of bands)for(let i=left;i<right;i++)for(let j=start;j<end;j++){
    for(const [a,b,horizontal] of [[i,j,1],[i,j+1,1],[i,j,0],[i+1,j,0]]){
      const key=[a,b,horizontal].join()
      if(beams.has(key))continue
      beams.add(key)
      const u=-8.4+a*pitch,v=1.6+b*pitch
      const x=u+horizontal*pitch/2,z=v+(1-horizontal)*pitch/2
      out(0xf3eee2,x,roof+2.51,z,horizontal?pitch+.29:.29,.69,horizontal?.29:pitch+.29)
      box(0xb4a896,x,roof+2.16,z,horizontal?pitch:.2,.075,horizontal?.2:pitch)
      if(!posts.has(a+','+b)){
        posts.add(a+','+b)
        column(0xd1c9b6,u,roof+1.18,v,.165,2.36,.165)
      }
    }
  }
}

export function serviceRoof(k){
  const {out,box,line}=k
  const slab=(color,x,z,w,d,h=.06)=>out(color,x,roof+h/2,z,w,h,d)
  function room(x,z,w,d,h){
    slab(0xe7d8be,x,z,w,d,h)
    const y=roof+h
    out(ivory,x,y,z,w+.19,.18,d+.19)
    k.shadow(x-.43,roof+.085,z+.28,w+2.8,d+2.65)
    out(0x554f49,x,y+.11,z,w-.21,.09,d-.21)
    for(const s of sides){
      out(ivory,x+s*w/2,y+.2,z,.14,.4,d)
      out(ivory,x,y+.2,z+s*d/2,w,.4,.14)
    }
    for(let i=1;i<d;i+=.48)box(0x766c5f,x,y+.18,z-d/2+i,w-.2,.055,.087)
    box(0x403d37,x-w/2-.02,y-1.16,z,.08,1.06,1.28)
    for(let n=-3;n<=3;n++)box(0x817c72,x-w/2-.09,y-1.16+n*.127,z,.11,.045,1.24)
  }
  // Expansion joints and drainage runs on the west flat roof.
  slab(0xc7c4be,-16.5,-11,32.9,37.9)
  for(const x of [-29,-23,-5,0])box(0x808489,x,roof+.083,-11,.14,.044,37.9)
  for(const z of [-24,-15,1,6])box(0x808489,-16.5,roof+.084,z,32.9,.043,.14)
  for(const x of [-22.9,-5.1])for(const z of [-21,-11,-1,5]){
    slab(0x808892,x,z,.74,.74,.12)
    line(metal,[x,roof+.12,z],[x,roof+1.04,z],.091)
  }
  // Galvanised pipe runs and short service rail along the loading court.
  for(const z of [-15.19,1.24]){
    for(const y of [.26,.45])line(0x7f898a,[-27.82,roof+y,z],[-.4,roof+y,z],.073)
    for(let i=-27;i<0;i+=3)out(edge,i,roof+.25,z,.09,.42,.32)
  }
  for(const y of [.7,.96])line(metal,[-32.88,roof+y,7.93],[-12,roof+y,7.93],.044)
  for(let x=-32.8;x< -12;x+=2.05)out(edge,x,roof+.73,7.93,.07,.54,.075)
  for(const z of [-21.5,-11.7]){
    box(0x7c8585,10,roof+.045,z,19.94,.065,.11)
    for(let i=1;i<=4;i++)out(metal,i*3.1,roof+.18,z,.34,.31,.46)
  }
  room(-30.5,-26.3,4.65,6.45,3.02)
  room(-30.5,3.45,4.65,3.51,3.14)
  room(-15.2,-27.8,4.86,3.67,2.87)
  room(19.3,21.35,8.1,7.32,2.42)
  room(27.33,13.1,4.44,4.25,2.54)
  room(25.8,-4.3,6.34,8.05,2.32)
  room(22.6,-18.6,4.66,6.85,2.38)
  room(-6.24,29.36,5.66,5.46,2.48)
  // West laundry gallery, standing-seam red roof and projecting white awning.
  slab(0xe6dbc5,-30.35,-10.4,4.56,18.05,2.16)
  out(0x4b5555,-32.66,roof+1.19,-10.4,.09,1.59,17.91)
  for(let j=0;j<=12;j++){
    const z=-19.4+j*1.5
    out(ivory,-32.74,roof+1.18,z,.26,2.29,.19)
    if(j%3===1)out(0xd8d7cf,-32.96,roof+.57,z+.61,.56,.83,.92)
  }
  for(const s of sides){
    out(0xa34434,-30.35+s*1.28,roof+2.41,-10.4,2.62,.15,18.55,
      new Quaternion().setFromAxisAngle(new Vector3(0,0,1),-s*.119))
    for(let j=0;j<5;j++)box(0xc06950,-30.35+s*j*.55,roof+2.66-j*.066,-10.4,.061,.056,18.53)
  }
  out(ivory,-30.45,roof+2.12,-21.26,4.82,.14,3.14)
  for(const x of [-32.55,-28.4])out(edge,x,roof+1.07,-22.55,.11,2.14,.11)
  for(const z of [-23.2,1.51,5.62]){
    out(0xb74c3e,-30.45,roof+2.02,z,4.43,.12,.93)
    for(const x of [-32.43,-28.47])out(metal,x,roof+1,z,.09,2,.09)
  }
  exhaust(k)
  for(const [x,z,w,d,h] of [[7.3,-.15,13.3,17.6,2.81],[18.45,-9.56,8.95,15.64,2.92],[4.65,10.16,8,3.13,2.8]]){
    slab(0xd2dee1,x,z,w,d,h)
    out(0xfafaf5,x,roof+h,z,w+.18,.18,d+.17)
    for(let j=.55;j<w;j+=.63)box(0xe8eeee,x-w/2+j,roof+h+.12,z,.047,.067,d)
  }
  lattice(k)
  for(const z of [15,17.4,19.8,22.2]){
    slab(0xb5bbc0,-10.5,z,1.04,1.51,1.02)
    box(edge,-11.05,roof+.59,z,.08,.68,1.14)
  }
}
