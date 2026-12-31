// Compact indexed meshes. Measurements in metres. X east, Y up, Z south.
import {ShapeUtils,Vector2,Color,BufferGeometry,BufferAttribute,Mesh,MeshStandardMaterial,Group,DoubleSide} from 'three';
import plan from './plan.json' with {type:'json'}
export const TAU=2*Math.PI,pi=Math.PI,{cos,sin,hypot,abs,min,max,sqrt,atan2,round}=Math
export function way(k){return plan[k].map(p=>p.slice())}
export function outline(k){return way(k).slice(0,-1)}
// Keep mapped outlines intact. Join the two plinths with the boulevard and
// extend the base to include the north frontage and the main gate forecourt.
export const south=outline(504346999),north=outline(679584676)
export const boundary=[
  ...south.slice(3,10),[27,153],[-62,169],...south.slice(12),south[0],
  [-106,-152.33],[-106,-201],north[11],...north.slice(0,11).reverse(),
  ...north.slice(15).reverse(),[57,-201],[161,-201]
]
export function close(p){return [...p,p[0]]}
export function howFar([x,z],p){
  let d=Infinity
  for(let i=1;i<p.length;i++){
    let [a,b]=p[i-1],dx=p[i][0]-a,dz=p[i][1]-b,
        t=min(1,max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
    d=min(d,(a+t*dx-x)**2+(b+t*dz-z)**2)
  }
  return sqrt(d)
}
export function inside([x,y],pts){
  let t=false
  for(let i=0,j=pts.length-1;i<pts.length;j=i++){
    const [a,b]=pts[i],[c,d]=pts[j]
    if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)t=!t
  }
  return t
}
export function arc(x,z,r,a=0,b=TAU,n=64){return Array.from({length:n+1},(_,i)=>[x+r*cos(a+(b-a)*i/n),z+r*sin(a+(b-a)*i/n)])}
export function offset(p,r){
  return p.map(([x,z],i)=>{
    let [a,b]=p[max(i-1,0)],[c,d]=p[min(i+1,p.length-1)]
    let l=hypot(c-a,d-b)||1
    return [x-r*(d-b)/l,z+r*(c-a)/l]
  })
}
export function edge(p,i,fn){
  let [x,z]=p[i],[a,b]=p[(i+1)%p.length],l=hypot(a-x,b-z)
  if(l>0.001)fn((x+a)*.5,(z+b)*.5,l,atan2(b-z,a-x))
}
export function easePath(p,s=.2,loops=2){
  if(!loops)return p
  let q=[p[0]]
  for(let i=1;i<p.length-1;i++){
    for(let e of [-1,1])q.push(p[i].map((v,j)=>v*(1-s)+s*p[i+e][j]))
  }
  q.push(p.at(-1))
  return easePath(q,s,loops-1)
}
export function modelAPI(){
  let seed=99032
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const trees=[];const root=new Group(),parts=new Map(),colors=new Map(),foot=[],lanes=[]
  root.name='广东工业大学 · 东风路校区'
  let category,part,tx=0,tz=0,C=1,S=0
  function group(name){
    if(!parts.has(name))parts.set(name,{pos:[],idx:[],rgb:[]})
    category=name;part=parts.get(name)
  }
  function local(x,z){return [tx+x*C-z*S,tz+x*S+z*C]}
  function frame(x,z,a,callback){
    let old=[tx,tz,C,S]
    ;[tx,tz]=local(x,z)
    ;[C,S]=[C*cos(a)-S*sin(a),C*sin(a)+S*cos(a)]
    callback()
    ;[tx,tz,C,S]=old
  }
  function tint(c){
    if(!colors.has(c)){
      const t=new Color(c)
      colors.set(c,[round(t.r*255),round(t.g*255),round(t.b*255)])
    }
    return colors.get(c)
  }
  function vtx(x,y,z,col){
    let p=part.pos
    p.push(tx+C*x-S*z,y,tz+S*x+C*z)
    part.rgb.push(col[0],col[1],col[2])
    return p.length/3-1
  }
  function vert(v,t){return vtx(v[0],v[1],v[2],t)}
  function face(a,b,c,d){part.idx.push(a,b,c,a,c,d)}
  function tri(a,b,c,color){
    let t=tint(color)
    part.idx.push(vert(a,t),vert(b,t),vert(c,t))
  }
  function quad(a,b,c,d,color){
    let t=tint(color)
    face(vert(a,t),vert(b,t),vert(c,t),vert(d,t))
  }
  function box(x,y,z,w,h,d,color,a=0){
    let t=tint(color),c=cos(a),s=sin(a),i=part.pos.length/3
    let u=w*c/2,v=w*s/2,f=-d*s/2,g=d*c/2
    for(let Y of [y-h/2,y+h/2]){
      vtx(x-u-f,Y,z-v-g,t);vtx(x+u-f,Y,z+v-g,t);vtx(x+u+f,Y,z+v+g,t);vtx(x-u+f,Y,z-v+g,t)
    }
    face(i,i+1,i+2,i+3);face(i+7,i+6,i+5,i+4)
    for(let k=0;k<4;k++)face(i+k,i+k+4,i+4+(k+1)%4,i+(k+1)%4)
  }
  function beam(a,b,r,color,n=6,R=r){
    const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z
    let l=hypot(dx,dy,dz),h=hypot(dx,dz)
    if(l<.0001)return
    let u=h?dz/h:1,v=h?-dx/h:0,t=tint(color),i=part.pos.length/3
    for(let k=0;k<n;k++){
      let c=cos(k*TAU/n),s=sin(k*TAU/n),X=u*c+dy*v*s/l,Y=s*h/l,Z=v*c-dy*u*s/l
      vtx(x+r*X,y+r*Y,z+r*Z,t);vtx(b[0]+R*X,b[1]+R*Y,b[2]+R*Z,t)
    }
    for(let k=0;k<n;k++){
      let j=i+2*k,m=i+2*((k+1)%n)
      face(j,m,m+1,j+1)
      if(k>0&&k<n-1){part.idx.push(i,m,j);if(R)part.idx.push(i+1,j+1,m+1)}
    }
  }
  function rod(x,y,z,r,h,color,n=12,R=r){beam([x,y-h/2,z],[x,y+h/2,z],r,color,n,R)}
  function poly(p,y,color,holes=[]){
    let pts=[p,...holes].map(arr=>{
      let q=arr.map(([x,z])=>new Vector2(x,z))
      if(q[0].equals(q.at(-1)))q.pop()
      return q
    })
    let t=tint(color),i=part.pos.length/3
    const faces=ShapeUtils.triangulateShape(pts[0],pts.slice(1))
    for(let a of pts)for(let v of a)vtx(v.x,y,v.y,t)
    for(let [a,b,c] of faces)part.idx.push(i+c,i+b,i+a)
  }
  function walls(p,y0,y1,color){
    for(let i=0;i<p.length;i++){
      let [x,z]=p[i],[a,b]=p[(i+1)%p.length]
      quad([x,y0,z],[x,y1,z],[a,y1,b],[a,y0,b],color)
    }
  }
  function prism(p,y0,y1,color,holes=[]){
    walls(p,y0,y1,color)
    for(let h of holes)walls(h,y0,y1,color)
    poly(p,y1,color,holes)
  }
  function path(p,w,y,color){
    if(p.length<2)return
    let loop=p.length>2&&hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<.001
    let t=tint(color)
    for(let i=0;i<p.length;i++){
      let [x,z]=p[i],[a,b]=p[i===0?(loop?p.length-2:0):i-1],[c,d]=p[i===p.length-1?(loop?1:i):i+1]
      let u=atan2(z-b,x-a),v=atan2(d-z,c-x)
      if(i===0&&!loop)u=v
      if(i===p.length-1&&!loop)v=u
      let dx=-sin(u)-sin(v),dz=cos(u)+cos(v),m=.5*w/max(.4,1+cos(u-v))
      let n=vtx(x+dx*m,y,z+dz*m,t)
      vtx(x-dx*m,y,z-dz*m,t)
      if(i>0)face(n-2,n,n+1,n-1)
    }
  }
  function disc(x,z,r,y,color,n=64){poly(arc(x,z,r,0,TAU,n).slice(0,-1),y,color)}
  function ring(x,z,r,w,y,color,n=64){path(arc(x,z,r,0,TAU,n),w,y,color)}
  function keep(p,pad=1){
    const pts=p.map(([x,z])=>local(x,z)),X=pts.map(v=>v[0]),Z=pts.map(v=>v[1])
    foot.push({name:category,p:pts,loop:close(pts),pad,x0:min(...X)-pad,x1:max(...X)+pad,z0:min(...Z)-pad,z1:max(...Z)+pad})
  }
  function block(x,z,w,d,a=0){frame(x,z,a,()=>keep([[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]],1.5))}
  function free(x,z,r=1){
    let v=[x,z]
    for(let {p,loop,pad,x0,x1,z0,z1} of foot){
      if(x<x0-r||x>x1+r||z<z0-r||z>z1+r)continue
      if(inside(v,p)||howFar(v,loop)<pad+r)return false
    }
    for(let [p,w] of lanes)if(howFar(v,p)<w+r)return false
    return true
  }
  const labels=[]
  function label(x,y,z,w,h,text,bg,fg,a=0){
    const [u,v]=local(x,z)
    labels.push({x:u,y,z:v,w,h,text:String(text),bg,fg,a:a+atan2(S,C),group:category})
  }
  function indoorPlant(x,y,z,s=1){
    rod(x,y+.21*s,z,.17*s,.42*s,'#cfbca3',10,.236*s)
    rod(x,y+.414*s,z,.238*s,.051*s,'#e9ddca',10)
    disc(x,z,.219*s,y+.444*s,'#5f4835',10)
    for(let k=0;k<12;k++){
      let a=k*2.399+x+z,r=(.27+.16*cos(k*2.7))*s,H=(.57+.25*sin(k*1.1))*s
      const pt=(t,f)=>[x+r*t*cos(a)+f*sin(a)*s,y+.42*s+H*(1.8*t-t*t)-.19*s*t**5,z+r*t*sin(a)-f*cos(a)*s]
      const leaf=['#497a42','#76a255','#43693b','#548b45'][k%4]
      quad(pt(0,0),pt(.46,.065),pt(1,0),pt(.46,-.065),leaf)
    }
  }
  function finish(){
    const mat=new MeshStandardMaterial({vertexColors:true,flatShading:true,side:DoubleSide,roughness:.87})
    mat.name='日光 · 建筑与景观'
    for(let [name,{pos,idx,rgb}] of parts){
      if(!idx.length)continue
      const g=new BufferGeometry()
      g.setAttribute('position',new BufferAttribute(new Float32Array(pos),3))
      g.setAttribute('color',new BufferAttribute(new Uint8Array(rgb),3,true))
      g.setIndex(new BufferAttribute(new Uint32Array(idx),1))
      g.computeBoundingBox(); g.computeBoundingSphere()
      g.computeVertexNormals()
      const normals=g.attributes.normal
      for(let i=0;i<normals.count;i++)if(!normals.getX(i)&&!normals.getY(i)&&!normals.getZ(i))normals.setY(i,1)
      const mesh=new Mesh(g,mat)
      mesh.name=name;mesh.castShadow=mesh.receiveShadow=true
      root.add(mesh)
      parts.delete(name)
    }
    root.userData={trees,foot,lanes,labels};return root
  }
  return {trees,label,indoorPlant,group,frame,local,box,beam,tri,quad,rod,poly,prism,walls,path,ring,disc,block,keep,free,lanes,rnd,pick,finish}
}
