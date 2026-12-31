import * as T from 'three'
import {tennisRows,tennisWidth,tennisDepth,terraceTennis,paintedCourt} from './campusPlan.js'
import {paint,grain,randomSource} from './materials.js'
import {wireMesh} from './sportsFence.js'

const steel=0x225447,white=0xf6f3dd
// All the tennis courts use the same regulation doubles and service lines.
// Keep the paint in one texture so the thin lines filter cleanly from above.
function tennisPaint(c,w,h,sunken=false){
  c.fillStyle=sunken?'#039e71':'#3e7968';c.fillRect(0,0,w,h)
  c.save()
  c.translate(w/2,h/2);c.scale(w/tennisWidth,h/tennisDepth)
  c.fillStyle=sunken?'#087fd5':'#446f98';c.fillRect(-5.485,-11.885,10.97,23.77)
  c.strokeStyle='#f2f1db';c.lineWidth=.085
  c.strokeRect(-5.485,-11.885,10.97,23.77)
  c.strokeRect(-4.115,-11.885,8.23,23.77)
  c.strokeRect(-4.115,-6.4,8.23,12.8)
  c.fillStyle=c.strokeStyle;c.fillRect(-.04,-6.4,.08,12.8)
  for(const end of [-1,1])c.fillRect(-.04,end*11.885,.08,-end*.23)
  c.restore()
  grain(c,w,h,randomSource(39),12)
}

// The south well has a red apron, centre circle and painted keys.
function basketballPaint(c,w,h){
  c.fillStyle='#c54d56';c.fillRect(0,0,w,h)
  c.save()
  c.translate(w/2,h/2);c.scale(w/paintedCourt[2],h/paintedCourt[3])
  c.fillStyle='#339879';c.fillRect(-7.5,-14,15,28)
  c.fillStyle='#c94f58';c.strokeStyle='#fff8df';c.lineWidth=.075
  c.beginPath();c.arc(0,0,1.8,0,2*Math.PI);c.fill();c.stroke()
  c.strokeRect(-7.5,-14,15,28)
  c.beginPath();c.moveTo(-7.5,0);c.lineTo(7.5,0);c.stroke()
  for(let i=0;i<2;i++){
    c.rotate(Math.PI)
    c.fillRect(-2.45,-14,4.9,5.8);c.strokeRect(-2.45,-14,4.9,5.8)
    c.beginPath();c.arc(0,-8.2,1.8,0,Math.PI);c.stroke()
    c.setLineDash([.28,.23])
    c.beginPath();c.arc(0,-8.2,1.8,Math.PI,2*Math.PI);c.stroke()
    c.setLineDash([])
    const angle=Math.acos(6.6/6.75)
    c.beginPath();c.moveTo(6.6,-14);c.arc(0,-12.425,6.75,angle,Math.PI-angle)
    c.lineTo(-6.6,-14);c.stroke()
    c.beginPath();c.arc(0,-12.425,1.25,0,Math.PI);c.stroke()
  }
  c.restore()
  grain(c,w,h,randomSource(68),16)
}

export function buildGymCourts(k){
  const {box,cyl,line}=k
  const positions=[],uv=[],indices=[],courts=[]
  function panel(x,z,u,v){
    const y=0
    const dx=u-x,dz=v-z,w=Math.hypot(dx,dz),h=3.65
    const i=positions.length/3,n=Math.ceil(w/3.5)
    positions.push(x,y,z,u,y,v,u,y+h,v,x,y+h,z)
    uv.push(0,0,w*7,0,w*7,h*7,0,h*7)
    indices.push(i,i+1,i+2,i,i+2,i+3)
    for(let i=0;i<=n;i++)cyl(steel,x+dx*i/n,y+1.85,z+dz*i/n,.103,3.7,.103)
    for(const dh of [.12,1.87,3.65])line(steel,[x,y+dh,z],[u,y+dh,v],.039)
    k.solid((x+u)/2,(z+v)/2,Math.abs(dx)+.1,Math.abs(dz)+.1)
  }
  function bank([x,z,w,d],previousWest){
    const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2
    // Adjacent banks share a single divider. The wider south bank has
    // a short return at its northwest corner.
    const end=previousWest??b
    if(a<end)panel(a,c,end,c)
    panel(a,e,b,e)
    for(const side of [a,b]){
      if(side===a)panel(a,c,a,e)
      else{
        panel(side,c,side,z+2)
        panel(side,z+4.6,side,e)
        box(steel,side,3.36,z+3.3,.11,.58,2.6)
        for(const face of [-1,1])k.sign(side+face*.063,3.36,z+3.3,2.54,.53,face*Math.PI/2,'网 球 场','TENNIS')
      }
    }
    for(let i=0;i<w/tennisWidth;i++){
      const p=a+(i+.5)*tennisWidth
      courts.push([p,.034,z])
      for(const s of [-1,1])cyl(steel,p+6.4*s,.57,z,.116,1.14,.116)
      k.solid(p,z,12.94,.13)
      if(p+tennisWidth/2<b){
        const u=p+tennisWidth/2
        cyl(steel,u,4.1,z,.147,8.2,.147)
        box(steel,u,8,z,.19,.16,1.64)
        for(const dir of [-1,1])box(white,u,8.13,z+dir*.58,.51,.19,.58,0,dir*.34)
        k.solid(u,z,.22,.22)
      }
    }
  }
  let edge
  for(const row of tennisRows){
    bank(row,edge)
    edge=row[0]-row[2]/2
  }
  function batch(name,locations,geometry,material){
    const mesh=new T.InstancedMesh(geometry,material,locations.length)
    locations.forEach((pos,i)=>mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(...pos)))
    mesh.name=name;mesh.receiveShadow=true;k.group.add(mesh)
  }
  function surface(name,locations,w,d,draw,color){
    const map=typeof document==='undefined'?null:paint(512,1024,draw)
    const mat=new T.MeshLambertMaterial({map,color:map?0xffffff:color})
    batch(name,locations,new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),mat)
  }
  // A tennis net has a much denser weave than the perimeter fence. Lower
  // the top tape at the centre strap and keep the bottom hem level.
  const net=new T.PlaneGeometry(12.8,1,24,1)
  const points=net.attributes.position
  for(let i=0;i<points.count;i++)
    points.setY(i,points.getY(i)>0?.914+.156*(points.getX(i)/6.4)**2:.012)
  const weave=typeof document==='undefined'?null:paint(2048,160,(c,w,h)=>{
    c.fillStyle='#132626'
    for(let x=0;x<w;x+=7)c.fillRect(x,0,1.55,h)
    for(let y=0;y<h;y+=7)c.fillRect(0,y,w,1.55)
    c.fillRect(0,h-4,w,4)
    c.fillStyle='#fffcec';c.fillRect(0,0,w,12);c.fillRect(w/2-4,0,8,h)
  })
  const cloth=new T.MeshBasicMaterial({map:weave,transparent:true,side:T.DoubleSide,depthWrite:false})
  cloth.forceSinglePass=true
  const [tx,tz]=terraceTennis
  const tennis=[tx,.034,tz]
  for(const s of [-1,1])cyl(steel,tx+6.4*s,.57,tz,.116,1.14,.116)
  k.solid(tx,tz,12.94,.13)
  batch('体育馆 · 网球中网',[...courts,tennis],net,cloth)
  surface('体育馆 · 下沉网球场',[tennis],tennisWidth,tennisDepth,
    (c,w,h)=>tennisPaint(c,w,h,true),0x087fd5)
  surface('体育馆 · 网球场',courts,tennisWidth,tennisDepth,tennisPaint,0x446f98)
  const [cx,cz,w,d]=paintedCourt
  surface('体育馆 · 下沉篮球场',[[cx,.034,cz]],w,d,basketballPaint,0x339879)
  for(const s of [-1,1]){
    const z=cz+s*(d/2-.55),back=cz+s*12.8
    box(steel,cx,1.68,z,.2,3.36,.2)
    box(steel,cx,3.25,(z+back)/2,.14,.14,Math.abs(z-back))
    line(steel,[cx,2.1,z],[cx,3.2,back+s*.55],.07)
    box(white,cx,3.47,back,1.81,1.07,.08)
    box(0xc55338,cx,3.12,back-s*.05,.62,.065,.07)
    for(let i=0;i<12;i++){
      const p=t=>[cx+.235*Math.cos(t),3.08,back-s*.375+.235*Math.sin(t)]
      line(0xbb4024,p(i*Math.PI/6),p((i+1)*Math.PI/6),.022)
    }
    k.solid(cx,z,.3,.3)
  }
  wireMesh(k.group,positions,uv,indices)
}
