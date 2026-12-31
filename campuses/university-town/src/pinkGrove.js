import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'
import {hallKit} from './campusHallKit.js'
import {buildPinkGroveTrees} from './pinkGroveTrees.js'
import {groveSunlight} from './pinkGroveLight.js'
import {buildPinkGroveProps} from './pinkGroveProps.js'
import {bankHeight,west,east,north,south,edgeAt,flights,stepLevel,stepYaw,entrance,grovePath,pinkTrees,mouth,sidePath,sideFlights,groveBackdrop} from './pinkGrovePlan.js'

// The grass and the walk are independent receivers so the sunlight through
// the crowns lands on the stone as well as the sloping shoulders.
function surface(group,name,positions,uv,indices,map,cutout=false){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map,alphaTest:cutout?.42:0}))
  mesh.name=name
  mesh.receiveShadow=true
  group.add(mesh)
}

function lawn(group){
  const rnd=randomSource(2176)
  const map=paint(2048,1024,(c,w,h)=>{
    c.fillStyle='#bdb26e';c.fillRect(0,0,w,h)
    for(let i=0;i<1100;i++){
      const x=w*rnd(),y=h*rnd(),r=16+102*rnd()
      const g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,['#6a842b58','#77633246','#edd79066','#f6deb16b'][i%4])
      g.addColorStop(1,'#baa37200')
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
    }
    c.scale(w/(east-west),h/28);c.translate(-west,28-south)
    for(const {x,z,r} of pinkTrees){
      const shadow=c.createRadialGradient(x,z,0,x,z,r*.88)
      shadow.addColorStop(0,'#594428a8');shadow.addColorStop(.26,'#76523254');shadow.addColorStop(1,'#7f754200')
      c.fillStyle=shadow;c.fillRect(x-r,z-r,r*2,r*2)
      for(let j=0;j<150;j++){
        const a=rnd()*Math.PI*2,d=rnd()*r*1.18
        c.fillStyle=['#ee9cb4','#f8c1d4','#cb7890','#967240','#ece2b3'][j%5]
        c.fillRect(x+d*Math.cos(a),z+d*Math.sin(a),.026+rnd()*.046,.035)
      }
    }
    c.resetTransform()
    grain(c,w,h,rnd,51)
  })
  const v=[],uv=[],tri=[],nx=208,nz=88
  for(let i=0;i<=nx;i++){
    const x=west+(east-west)*i/nx
    for(let j=0;j<=nz;j++){
      const z=north(x)+(south-north(x))*j/nz,n=v.length/3
      const u=Math.min(x,edgeAt(z))
      v.push(u,bankHeight(u,z)+.065,z)
      uv.push((u-west)/(east-west),(south-z)/28)
      if(i&&j)tri.push(n-nz-2,n-nz-1,n,n-nz-2,n,n-1)
    }
  }
  surface(group,'粉花林 · 草坡与落花',v,uv,tri,map)
}

function steps(k,point,yaw,run,half,length){
  // Side kerbs follow the pitch of each separate flight, ending level
  // with the inset landing. The middle strip is clear for pedestrians.
  const level=s=>stepLevel(s,run)
  function edges(a,b){
    const dh=level(b)-level(a)
    for(const side of [-1,1]){
      const [x,z]=point((a+b)/2,side*(half+.083))
      k.out(0xb9b3a5,x,.09+(level(a)+level(b))/2,z,.17,.27,Math.hypot(b-a,dh)+.02,yaw,Math.atan2(dh,b-a))
    }
  }
  function flat(a,b){
    const n=Math.ceil((b-a)/.79),d=(b-a)/n
    for(let j=0;j<n;j++){
      const [x,z]=point(a+d*(j+.5))
      k.out(j%2?0xc0b9ad:0xc7c1b6,x,level(a)+.056,z,half*2,.139,d-.01,yaw)
    }
    edges(a,b)
  }
  let end=0
  for(const {s,tread,count,rise} of run){
    flat(end,s)
    const base=level(s)
    end=s+count*tread
    for(let i=0;i<count;i++){
      const u=s+i*tread,top=base+(i+1)*rise+.126
      const [x,z]=point(u+tread/2)
      k.out(i%3?0xc2bcaf:0xbcb6aa,x,top-.118,z,2*half,.236,tread+.003,yaw)
      const [a,b]=point(u+.037)
      k.box(0x8f8980,a,top+.002,b,2*half-.07,.006,.022,yaw)
    }
    edges(s,end)
  }
  flat(end,length)
}

function stoneWalk(group,points,angle,scale){
  const tile=paint(512,1024,(c,w,h)=>{
    const rnd=randomSource(7602)
    c.fillStyle='#8b847c';c.fillRect(0,0,w,h)
    for(let i=0;i<8;i++)for(let j=-1;j<3;j++){
      c.fillStyle=['#c3bcb0','#bcb6ab','#cac4bb','#c7bfb5'][Math.floor(rnd()*4)]
      c.fillRect((j+i%2/2)*w/3+1,i*h/8+1,w/3-2,h/8-2)
    }
    for(let i=0;i<78;i++){
      c.fillStyle=['#dc879b','#f6bdd1','#ffe4ef','#a18353'][i%4]
      c.beginPath();c.ellipse(w*(rnd()<.5?rnd()**2:1-rnd()**2),h*rnd(),3,6,rnd()*3,0,6.29);c.fill()
    }
    grain(c,w,h,rnd,29)
  })
  const v=[],uv=[],tri=[]
  let distance=0
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i],prev=points[i-1],next=points[i+1]??grovePath[i]
    const yaw=i===1?angle:Math.atan2(prev[0]-next[0],prev[1]-next[1])
    if(i>1)distance+=Math.hypot(x-prev[0],z-prev[1])
    for(const [j,d] of [-1.26,-1.105,1.105,1.26].entries()){
      const a=x+d*scale*Math.cos(yaw),b=z-d*scale*Math.sin(yaw),n=v.length/3
      v.push(a,bankHeight(a,b)+.126,b)
      uv.push(d/2.52+.5,distance/5.04)
      if(i>1&&j)tri.push(n-5,n-4,n,n-5,n,n-1)
    }
  }
  surface(group,'粉花林 · 林下弯道',v,uv,tri,tile)
}

// Carry the tiled pavement into the curved landing, including the
// triangle of paving between the last complete slab and the kerb.
function sidewalk(k){
  const tile=paint(768,128,(c,w,h)=>{
    const rnd=randomSource(2988)
    c.fillStyle='#a69f90';c.fillRect(0,0,w,h)
    for(let i=0;i<17;i++)for(let j=0;j<5;j++){
      c.fillStyle=['#cfcac0','#d5cec2','#cec8bd','#c8c4b8'][Math.floor(rnd()*4)]
      c.fillRect(w*i/17+.5,h*j/5+.5,w/17-1,h/5-1)
    }
    grain(c,w,h,rnd,22)
  })
  const l=1042,a=mouth.x,b=1087.15,top=south,edge=447.14
  surface(k.group,'教六 · 桥下人行道',[l,.104,top,l,.104,edge,a,.104,edge,b,.104,top],
    [0,1,0,0,(a-l)/17,0,(b-l)/17,1],[0,1,2,0,2,3],tile)
  const corner=[b,.104,top,a,.104,edge],uv=[(b-l)/17,1,(a-l)/17,0],idx=[]
  for(let i=1;i<=9;i++){
    const theta=Math.PI/2-i*.049
    const x=mouth.x+(mouth.r-.045)*Math.cos(theta),z=mouth.z+(mouth.r-.045)*Math.sin(theta)
    corner.push(x,.104,z);uv.push((x-l)/17,(edge-z)/(edge-top));idx.push(0,i,i+1)
  }
  surface(k.group,'粉花林 · 转角铺地',corner,uv,idx,tile)
  for(let i=0;i<42;i++)k.out(0xc8c1b3,l+.5+i,.078,447.08,.988,.096,.23)
  for(let i=0;i<45;i++)k.out(0xc5bcae,l+.5+i,.074,top,.989,.096,.119)
}

// Paint the approach once, with no zebra crossing across the driveway.
function fireAccess(k){
  const lane=paint(2048,256,(c,w,h)=>{
    c.scale(w/59.6,h/7.6)
    c.fillStyle='#696b70';c.fillRect(0,0,59.6,7.6)
    c.fillStyle='#f6d87c'
    c.fillRect(0,.083,41.95,.155)
    for(let x=2.6;x<58;x+=6)c.fillRect(x,3.74,2.75,.115)
    c.fillStyle='#e8e7dc';c.fillRect(0,7.055,59.6,.105)
    c.resetTransform()
    grain(c,w,h,randomSource(9821),23)
  })
  surface(k.group,'环教北路 · 观景台桥下车道',[1042,.075,447.2,1042,.075,454.8,1101.6,.075,454.8,1101.6,.075,447.2],
    [0,1,0,0,1,0,1,1],[0,1,2,0,2,3],lane)
  // Follow the northbound vehicle path around the research building.
  const map=paint(1024,2048,(c,w,h)=>{
    c.scale(w/32,h/46);c.translate(-1082,-403)
    const pavement=new Path2D('M1083.95 447.2 A7.6 7.6 0 0 0 1091.55 439.6 V423.5 Q1091.55 414.8 1099 410 Q1106 404.2 1109.6 402.9 L1110.4 408.25 Q1107.5 408.75 1101.55 414.1 Q1096.35 417.5 1096.35 423.5 V442.7 Q1096.35 447.2 1100.85 447.2 V447.7 H1083.95 Z')
    // Clip the two lawn corners at the curved granite border.
    c.fillStyle='#bdb26e'
    c.fill(new Path2D('M1083.95 447.2 A7.6 7.6 0 0 0 1091.55 439.6 V444.05 H1083.95 Z'))
    c.fillStyle='#c8c2b5';c.fillRect(1091.55,416,5.35,31.2)
    c.fillRect(1096,444,5.4,3.2)
    const fade=c.createLinearGradient(1096,415,1109,405)
    fade.addColorStop(0,'#696b70');fade.addColorStop(.84,'#718087');fade.addColorStop(1,'#71808700')
    c.fillStyle=fade;c.fill(pavement)
    c.save()
    const yellow='#ffda69'
    c.strokeStyle=yellow;c.lineWidth=.155
    c.stroke(new Path2D('M1083.85 447.36 H1083.95 A7.76 7.76 0 0 0 1091.71 439.6 V423.5 Q1091.71 414.8 1099 410.2 L1104 407.1 M1099 416.6 Q1096.19 419.3 1096.19 423.5 V442.7 Q1096.19 447.36 1100.85 447.36'))
    c.clip(pavement)
    c.strokeRect(1092.43,435.05,3.04,4.28)
    c.fillStyle=yellow;c.textAlign='center';c.textBaseline='middle'
    c.font='bold 63px sans-serif'
    c.save();c.translate(1093.95,437.19);c.scale(.01,.0136)
    c.fillText('消防车道',0,-58,273);c.fillText('禁止占用',0,58,273);c.restore()
    c.fillRect(1093.89,439.33,.12,2.28)
    c.setLineDash([1.28,1.7]);c.lineWidth=.105;c.strokeStyle='#fdf7dc'
    c.stroke(new Path2D('M1093.95 433.4 V423.5 Q1093.95 416.5 1100.6 412'))
    c.restore()
    c.resetTransform()
    grain(c,w,h,randomSource(673),23)
  })
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping
  surface(k.group,'研究院 · 弧形消防通道',[1082,.085,403,1082,.085,449,1114,.085,449,1114,.085,403],
    [0,1,0,0,1,0,1,1],[0,1,2,0,2,3],map,true)
  for(let i=0;i<24;i++){
    const a=Math.PI/2*(i+.5)/24,r=mouth.r-.044
    k.out(0xcac2b5,mouth.x+r*Math.cos(a),.074,mouth.z+r*Math.sin(a),.497,.116,.094,Math.PI/2-a)
  }
  for(let i=0;i<16;i++){
    if(i!==1&&i!==2)k.out(0xbfb9ae,east-.026,.074,424+i,.092,.118,.99)
    k.out(0xc9c2b7,1096.4,.074,424+i,.092,.118,.99)
  }
}

export function buildPinkGrove(scene,sky,camera){
  const k=hallKit(scene,'教六 · 花海步道',0,0)
  lawn(k.group)
  steps(k,entrance,stepYaw,flights,1.11,11.45)
  steps(k,(s,off=0)=>[east-s,425.5-off],Math.PI/2,sideFlights,.91,8.1)
  stoneWalk(k.group,grovePath,stepYaw,1)
  stoneWalk(k.group,sidePath,Math.PI/2,.845)
  sidewalk(k)
  fireAccess(k)
  buildPinkGroveProps(k,(x,z)=>bankHeight(x,z)+.065)
  for(const {x,z} of [...pinkTrees,...groveBackdrop])k.solid(x,z,.235,.235)
  k.finish()
  const grove=buildPinkGroveTrees(scene,pinkTrees,sky.night,camera)
  const sunlight=groveSunlight(k.group,sky)
  return {
    prepare(view){grove.prepare(view);sunlight(view)},
    blocked:(x,z,r)=>x>1028&&x<1094&&z>402&&z<446&&(k.blocked(x,z,r)||grove.blocked(x,z,r))
  }
}
