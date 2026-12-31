import {boundary,inside,howFar,close,pi} from './mesh.mjs'
import {landing,branch,teaching,world,local,where} from './indoor-plan.mjs'
import {entryLane,gateStation,islandSetback} from './gate.mjs'
import {height,lakes} from './grounds.mjs'
import {docks} from './rowingDock.mjs'
const {abs,sin,cos,hypot,max,min,floor,atan2}=Math
export const avenueAngle=atan2(46.82,232.86)
export const inward=pi/2-avenueAngle
export function roadPoint(x,lateral=0){
  return [x, (x-195)*Math.tan(avenueAngle)-33+lateral/cos(avenueAngle)]
}
// Pass the security island on the left, merge onto the centre line and
// finally turn towards the teaching block at the flagstaff.
export function routeZ(x){
  const t=max(0,min(1,(178-x)/16))
  const u=max(0,min(1,(x-368)/22))
  return roadPoint(x,entryLane*u*u*(3-2*u))[1]-(46+roadPoint(162)[1])*t*t*(3-2*t)
}
export function towardPlaza({x,z},speed){
  const aim=max(162,x-3.7)
  let target=routeZ(aim)
  if(x>388){
    // Rejoining the tour close to a barrier requires lateral clearance before
    // advancing. Stay on the near side if already beside the central booth.
    const C=cos(avenueAngle),S=sin(avenueAngle),offset=(z-roadPoint(x)[1])*C
    const ahead=(x-195)*C+(z+33)*S-gateStation
    const island=ahead+islandSetback
    if(ahead>0&&ahead<6&&offset<1.65)return [-speed*S,speed*C]
    if(island>3.2&&island<8&&abs(offset)<1.28){
      const side=offset<0?-1:1
      return [-speed*S*side,speed*C*side]
    }
    if(abs(island)<12&&offset<0)target=roadPoint(aim,-entryLane)[1]
  }
  const dz=target-z,dx=aim-x,dist=hypot(dx,dz)||1
  return [speed*dx/dist,speed*dz/dist]
}
export function headingTo(entry,p){
  const [u,v]=local(entry,p.x,p.z)
  return -entry.a+atan2(u,v)
}
// The library approach bends around the planting bed at the edge of the plaza.
export function inwardPath(entry,p,boost){
  const [u,v]=local(entry,p.x,p.z),school=entry===teaching
  const dist=v-(school?2.95:-17.12)
  const targetZ=v-min(3.8,dist)
  const targetX=school?0:3.36*max(0,min(1,(targetZ-40)/11))
  const [tx,tz]=world(entry,targetX,targetZ)
  const speed=min(max(0,dist*4),(boost?1.5:1)*(v>24?4.6:v>7?2.66:2.04))
  const len=max(.001,hypot(tx-p.x,tz-p.z))
  const pitch=school?max(0,min(1,(v-9)/22))*.156:max(0,min(1,(v-6)/23))*.22+max(0,min(1,(-v-5)/12))*.179
  return {dist,vx:speed*(tx-p.x)/len,vz:speed*(tz-p.z)/len,yaw:-entry.a+atan2(u-targetX,9),pitch}
}
export const start=[438,routeZ(438),inward,.215]
export const portraitStart=[447.5,routeZ(447.5),inward,.128]
export const interiorStops={
  plaza:['从圆广出发',landing(teaching,0,86,0,0,.126).slice(0,4)],
  lobby:['教学楼门厅',landing(teaching,0,5.13,0,0,.056)],
  room101:['101 阶梯教室',landing(teaching,-23.064,20,0,0,-.092)],
  room110:['110 阶梯教室',landing(teaching,23.064,20,0,0,-.092)],
  room210:['210 教室',landing(teaching,23.064,20,1,0,-.092)],
  atrium:['图书馆中庭',landing(branch,0,-17.12,0,0,.145)],
  overhead:['回廊俯瞰',landing(branch,0,-29.82,5,Math.PI,-.692)],
  roof:['仰望天窗',landing(branch,0,-14.15,0,0,.9)],
  study:['信息共享空间',landing(branch,5.45,-34.55,2,0,.008)],
  stack:['综合类书库',landing(branch,0,-34.85,3,0,.015)]
}
export const floors={}
for(let i=0;i<7;i++)floors['teach'+i]=landing(teaching,-4.28,.09,i,-1.43,0)
for(let i=0;i<9;i++)floors['lib'+i]=landing(branch,0,i===1?-34.85:i?-31.94:-3.1,i,0,i?0:.094)
export const stops={
  ...Object.fromEntries(Object.entries(interiorStops).map(([k,v])=>[k,v[1]])),
  ...floors,
  gate:start,
  avenue:[...roadPoint(379),inward,.025],
  square:[200.45,-17.26,.929,.182],
  teach:landing(teaching,0,55,0,0,.205).slice(0,4),
  library:landing(branch,0,45,0,0,.361).slice(0,4),
  admin:[154,-82,-.68,.26],
  lake:[-155,-49,-2.17,.025],
  rowing:docks[0].dockStop,
  rowingNorth:docks[1].dockStop,
  rowingCanteen:docks[2].dockStop,
  sport:[-42,-241,.04,.03],
  garden:[-58,-133,-2.49,.276],
  dining:[-247,-112,.027,.214],
  dorm:[-249,-108,pi,.3],
  south:[-201,181,2.85,.036],
  qin:[-222,84,pi,.22],
  qiao:[-290,168,1.5,.18],
  hall:[-160,293,.86,.14],
  lab:[142,-237,-1.58,.18],
  canteen:[-22,2,-2.3,.094],
  north:[114,-311,-.17,.038],
  sgate:[-119,256,-2.56,.01],
}
// Bin the just-created geometry once. The walker's horizontal radius is 27 cm.
// Slab heights and vertical obstructions come from different faces of the same mesh.
export function makeNavigation(camp){
 const cells=new Map(),water=lakes.map(loop=>({loop,border:close(loop)}))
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
 for(const [path,width] of camp.userData.lanes)for(let j=1;j<path.length;j++){
   const [x,z]=path[j-1],[a,b]=path[j],dx=a-x,dz=b-z,L=dx*dx+dz*dz
   if(L<1e-8)continue
   const lane={x,z,dx,dz,L,width}
   segments.push(lane)
   put(min(x,a)-width,min(z,b)-width,max(x,a)+width,max(z,b)+width,'lanes',lane)
 }
 for(const obj of camp.children){
   const name=obj.name
   const indoor=/^(馆内|教内)·/.test(name),slab=indoor&&name.includes('地面')
   if(/沙盘底座|灌木|湖畔与山林|行道树|·装饰·/.test(name))continue
   const {index,attributes}=obj.geometry,idx=index.array,p=attributes.position.array
   const hill=name.includes('林丘'),pier=name.includes('栈道'),green=name.includes('棕榈')
   const top=indoor?36:hill||pier?23:name.includes('教学')?5.5:2.75
   for(let k=0;k<idx.length;k+=3){
     const a=idx[k]*3,b=idx[k+1]*3,c=idx[k+2]*3
     const y=p[a+1],Y=p[b+1],H=p[c+1],lo=min(y,Y,H),hi=max(y,Y,H)
     if(lo>top||hi<.012||lo< -2)continue
     const x=p[a],z=p[a+2],X=p[b],Z=p[b+2],U=p[c],V=p[c+2]
     const x0=min(x,X,U),x1=max(x,X,U),z0=min(z,Z,V),z1=max(z,Z,V)
     const u=X-x,v=Z-z,q=U-x,r=V-z,D=u*r-q*v
     if(abs(D)>1e-5&&abs(D)>hypot(v*(H-y)-r*(Y-y),q*(Y-y)-u*(H-y))*.94){
       if(indoor&&!slab||green||lo<0||(!indoor&&!hill&&!pier&&hi>(name.includes('教学')?4.5:1.27)))continue
       put(x0,z0,x1,z1,'h',{x,z,u,v,q,r,D,y,dy:Y-y,dh:H-y})
     }else if(!slab&&hi>.38&&hi-lo>.036&&!hill){
       let ax=x,az=z,bx=X,bz=Z,d1=u*u+v*v,d2=q*q+r*r,d3=(q-u)**2+(r-v)**2
       if(d2>d1||d3>d1){bx=U;bz=V;if(d3>d2){ax=X;az=Z}}
       let dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz
       if(L<1e-8)continue
       put(x0-maxRadius,z0-maxRadius,x1+maxRadius,z1+maxRadius,'v',{ax,az,dx,dz,L,lo,hi})
     }
   }
 }
 function level(x,z,old=undefined,radius=.27,vehicle=false){
   if(parked&&!vehicle&&abs(parked.ground-old)<1.65){
     const dx=x-parked.x,dz=z-parked.z
     if(abs(dx*parked.c-dz*parked.s)<parked.halfWidth+radius&&
        abs(dx*parked.s+dz*parked.c)<parked.halfLength+radius)return null
   }
   let [_,axis]=roadPoint(x),lateral=(z-axis)*cos(avenueAngle)
   const entry=x>422&&x<=448&&abs(lateral)<(x>443?6.5:x>429?11.5:7.5)
   const street=x>203&&x<=423&&abs(lateral)<8.82
   if(!entry&&!street&&!inside([x,z],boundary))return null
   const cell=query(x,z),terrain=height(x,z),limit=old===undefined?terrain+1.26:old+.405
   const overWater=x<28&&z<90&&z>-90&&water.some(p=>inside([x,z],p.loop))
   if(vehicle&&(overWater||x<30&&z<92&&z>-92&&water.some(w=>howFar([x,z],w.border)<radius)))return null
   let path=entry?.152:overWater?-1:terrain
   if(cell)for(let t of cell.h){
     const a=((x-t.x)*t.r-(z-t.z)*t.q)/t.D
     if(a<-.0001||a>1.0001)continue
     const b=(t.u*(z-t.z)-t.v*(x-t.x))/t.D
     if(b<-.0001||a+b>1.0001)continue
     const h=t.y+t.dy*a+t.dh*b
     if(h<=limit&&h>path)path=h
   }
   if(overWater&&path<.33||path>limit||old!==undefined&&old-path>.81)return null
   if(cell){
     for(let [u,v,d] of cell.t)if((x-u)**2+(z-v)**2<max(0,d+(radius-.27))**2)return null
     for(let wall of cell.v){
       if(wall.hi<=path+(vehicle?.18:.41)||wall.lo>path+1.77)continue
       let X=x-wall.ax,Z=z-wall.az,t=max(0,min(1,(X*wall.dx+Z*wall.dz)/wall.L))
       if((X-wall.dx*t)**2+(Z-wall.dz*t)**2<radius**2)return null
     }
   }
   return path
 }
 // The forecourt extends beyond the mapped centreline. The circular
 // outer pavement stays clear of the plaza's first step and raised beds.
 function onRoad(x,z,radius){
   const d=hypot(x-162,z+46)
   if(d<28.55+radius)return false
   if(d<41-radius)return true
   if(x>422&&x<448-radius&&abs(z-roadPoint(x)[1])*cos(avenueAngle)<5.2-radius)return true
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
   if(floor===null||where(x,floor,z))return null
   // Allow painted markings and speed bumps, not stairs or an upper floor.
   if(old!==undefined&&abs(floor-old)>(offroad?.24:.125))return null
   return floor
 }
 function park(pose){
   parked=pose?{...pose,c:cos(pose.yaw),s:sin(pose.yaw)}:null
 }
 function spawn([x,z,yaw,pitch,yHint]){
   for(let r=0;r<16;r+=.45)for(let a=0;a<2*pi;a+=.383){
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
 return {level,spawn,move,driveLevel,segments,park}
}
