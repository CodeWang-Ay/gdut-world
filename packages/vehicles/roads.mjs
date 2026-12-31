// A gate's local +Z faces out of campus. Its car lanes need not coincide
// with pedestrian starts or the nearest driver's heading.
const {abs,cos,sin,min,max,hypot,floor,PI}=Math
function gateFrame({x,z,a}){
 const c=cos(a),s=sin(a)
 return {
   local:p=>[(p.x-x)*c+(p.z-z)*s,(p.z-z)*c-(p.x-x)*s],
   world:(u,v)=>[x+u*c-v*s,z+u*s+v*c]
 }
}

function outdoor(name){
 if(!/沙盘底座|绿化 ·/.test(name))return {top:3,floorTop:1.3}
}

// Bin the just-created geometry once. The walker's horizontal radius is 27 cm.
// Slab heights and vertical obstructions come from different faces of the same mesh.
export function atlasNavigation(camp,{
  entry,gate,extraLanes,inside,boundary,pickupRange=85,waters=[],classify=outdoor,where,exclude,walkable
}){
 const cells=new Map()
 const frame=gateFrame(entry)
 const water=waters.map(loop=>{
   const xs=loop.map(p=>p[0]),zs=loop.map(p=>p[1])
   return {loop,x0:min(...xs)-2,x1:max(...xs)+2,z0:min(...zs)-2,z1:max(...zs)+2}
 })
 function gatePose(p){
   const [u,v]=frame.local(p)
   if(abs(u)>gate.range||v< -3||v>30)return
   const lane=typeof gate.lane==='function'?gate.lane(u):gate.lane
   return [...frame.world(lane,min(gate.start,max(v,4))),-entry.a+(gate.turn||0)]
 }
 function indoors(p){
   return p.y>.38||!!where?.(p.x,p.y,p.z)
 }
 // Keep the original pedestrian dimensions. The largest car probe (SU7)
 // needs the adjacent cell's wall and tree even across a grid boundary.
 const maxRadius=1.12
 let parked
 const key=(i,j)=>i+j*1024,bin=x=>floor(x/5)
 const query=(x,z)=>cells.get(key(bin(x),bin(z)))
 function put(x0,z0,x1,z1,kind,item){
   for(let j=bin(z0);j<=bin(z1);j++)for(let i=bin(x0);i<=bin(x1);i++){
     const k=key(i,j)
     if(!cells.has(k))cells.set(k,{h:[],v:[],t:[],lanes:[]})
     cells.get(k)[kind].push(item)
   }
 }
 for(let [x,z,r] of camp.userData.trees){
    const dist=r<2?min(.95,r*.72):r*.085+.26
    const margin=dist+maxRadius
    put(x-margin,z-margin,x+margin,z+margin,'t',[x,z,dist])
 }
 // The rendered road and path centrelines also define where a vehicle
 // can travel. Keep this index separate from the walkable triangles.
 const segments=[]
 const lanes=[...camp.userData.lanes,...extraLanes(frame.world)]
 for(const [path,width] of lanes)for(let j=1;j<path.length;j++){
   const [x,z]=path[j-1],[a,b]=path[j],dx=a-x,dz=b-z,L=dx*dx+dz*dz
   if(L<1e-8||exclude?.(path,width))continue
   const lane={x,z,dx,dz,L,width}
   segments.push(lane)
   put(min(x,a)-width,min(z,b)-width,max(x,a)+width,max(z,b)+width,'lanes',lane)
 }
 for(const obj of camp.children){
   const part=classify(obj.name)
   if(!part)continue
   const {top,floorTop,slab=false,floorBottom=-2}=part
   const {index,attributes}=obj.geometry,idx=index.array,p=attributes.position.array
   for(let k=0;k<idx.length;k+=3){
     const a=idx[k]*3,b=idx[k+1]*3,c=idx[k+2]*3
     const y=p[a+1],Y=p[b+1],H=p[c+1],lo=min(y,Y,H),hi=max(y,Y,H)
     if(lo>top||hi<.012||lo< -2)continue
     const x=p[a],z=p[a+2],X=p[b],Z=p[b+2],U=p[c],V=p[c+2]
     const x0=min(x,X,U),x1=max(x,X,U),z0=min(z,Z,V),z1=max(z,Z,V)
     const u=X-x,v=Z-z,q=U-x,r=V-z,D=u*r-q*v
     if(abs(D)>1e-5&&abs(D)>hypot(v*(H-y)-r*(Y-y),q*(Y-y)-u*(H-y))*.94){
       if(hi>floorTop||lo<floorBottom)continue
       put(x0,z0,x1,z1,'h',{x,z,u,v,q,r,D,y,dy:Y-y,dh:H-y})
     }else if(!slab&&hi>.38&&hi-lo>.036){
       let ax=x,az=z,bx=X,bz=Z,d1=u*u+v*v,d2=q*q+r*r,d3=(q-u)**2+(r-v)**2
       if(d2>d1||d3>d1){bx=U;bz=V;if(d3>d2){ax=X;az=Z}}
       let dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz
       if(L<1e-8)continue
       put(x0-maxRadius,z0-maxRadius,x1+maxRadius,z1+maxRadius,'v',{ax,az,dx,dz,L,lo,hi})
     }
   }
 }
 function level(x,z,old=undefined,radius=.27,vehicle=false){
   if(parked&&!vehicle&&(old===undefined||abs(parked.ground-old)<1.65)){
     const dx=x-parked.x,dz=z-parked.z
     if(abs(dx*parked.c-dz*parked.s)<parked.halfWidth+radius&&
        abs(dx*parked.s+dz*parked.c)<parked.halfLength+radius)return null
   }
   if(!inside([x,z],boundary))return null
   const cell=query(x,z),limit=old===undefined?1.26:old+.405
   let path=0
   if(cell)for(let t of cell.h){
     const a=((x-t.x)*t.r-(z-t.z)*t.q)/t.D
     if(a<-.0001||a>1.0001)continue
     const b=(t.u*(z-t.z)-t.v*(x-t.x))/t.D
     if(b<-.0001||a+b>1.0001)continue
     const h=t.y+t.dy*a+t.dh*b
     if(h<=limit&&h>path)path=h
   }
   if(walkable&&!walkable(x,z,path))return null
   if(path<.12||vehicle)for(const w of water){
     if(x<w.x0||x>w.x1||z<w.z0||z>w.z1)continue
     if(inside([x,z],w.loop)||vehicle&&touches(x,z,radius,w.loop))return null
   }
   if(path>limit||old!==undefined&&old-path>.81)return null
   if(cell){
     for(let [u,v,d] of cell.t)if((x-u)**2+(z-v)**2<max(0,d+(radius-.27))**2)return null
     for(let wall of cell.v){
       if(wall.hi<=path+(vehicle ? .18 : .41)||wall.lo>path+1.77)continue
       let X=x-wall.ax,Z=z-wall.az,t=max(0,min(1,(X*wall.dx+Z*wall.dz)/wall.L))
       if((X-wall.dx*t)**2+(Z-wall.dz*t)**2<radius**2)return null
     }
   }
   return path
 }

 // A vehicle's centre can be on dry pavement while its mirrors or
 // wheels extend over the shoreline or outside the campus perimeter.
 function touches(x,z,r,loop){
   for(let i=0,j=loop.length-1;i<loop.length;j=i++){
     const [a,b]=loop[i],[u,v]=loop[j]
     if(x<min(a,u)-r||x>max(a,u)+r||z<min(b,v)-r||z>max(b,v)+r)continue
     const dx=u-a,dz=v-b,t=max(0,min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
     if((x-a-t*dx)**2+(z-b-t*dz)**2<r*r)return true
   }
   return false
 }
 function onRoad(x,z,radius){
   const cell=query(x,z)
   if(!cell)return false
   for(const lane of cell.lanes){
     // Cars stay off the narrow footpaths, bicycles may use them.
     if(radius>.5&&lane.width<2.25)continue
     const dx=x-lane.x,dz=z-lane.z,t=max(0,min(1,(dx*lane.dx+dz*lane.dz)/lane.L))
     if((dx-t*lane.dx)**2+(dz-t*lane.dz)**2<(lane.width-radius)**2)return true
   }
   return false
 }
 function driveLevel(x,z,old,radius,offroad=false){
   if(!offroad&&!onRoad(x,z,radius))return null
   const floor=level(x,z,old,radius,true)
   if(floor===null||floor>.31||where?.(x,floor,z)||touches(x,z,radius,boundary))return null
   // Allow painted markings and speed bumps, not stairs or an upper floor.
   if(old!==undefined&&abs(floor-old)>(offroad?.24:.125))return null
   return floor
 }
 function park(pose){
   parked=pose?{...pose,c:cos(pose.yaw),s:sin(pose.yaw)}:null
 }
 function spawn([x,z,yaw,pitch,yHint]){
   for(let r=0;r<16;r+=.45)for(let a=0;a<2*PI;a+=.383){
     let X=x+r*cos(a),Z=z+r*sin(a),y=level(X,Z,yHint)
     if(y!==null)return {x:X,z:Z,y,yaw,pitch}
   }
   throw Error('No walkable space near '+x+','+z)
 }
 function move(player,dx,dz){
   let count=max(1,Math.ceil(hypot(dx,dz)/.12)),moved=0
   const step=(a,b)=>{
     const y=level(player.x+a,player.z+b,player.y)
     if(y===null)return false
     player.x+=a;player.z+=b;player.y=y;moved+=hypot(a,b)
     return true
   }
   dx/=count;dz/=count
   for(let i=0;i<count;i++){
     if(step(dx,dz))continue
     if(abs(dx)>abs(dz)){if(!step(dx,0))step(0,dz)}
     else if(!step(0,dz))step(dx,0)
   }
   return moved
 }
 return {level,spawn,move,driveLevel,segments,park,gatePose,indoors,pickupRange}
}
