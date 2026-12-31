// Longdong branch library. Local +Z faces the entrance. Floor heights, spans
// and furniture positions are estimates based on the atrium photographs.
// Each level is split into walkable surfaces, obstacles and non-solid detail.
import {pi,sin,cos,arc} from './mesh.mjs'

export const libraryLevels=['1F','1M','2F','3F','4F','5F','6F','7F','8F']
export const libraryUses=['服务大厅','夹层自习室','信息共享空间','综合类书库','图书借阅区','图书借阅区','图书借阅区','悦读空间','书库与自习室']
export function libraryInterior(api){
 const {group,frame,box,beam,rod,poly,prism,quad,disc}=api
 const tile='#cbcabe',slate='#b4b6b5',ivory='#f4f2ea',white='#fffefa',lamp='#fffcee',grey='#b2b8b8'
 const rail='#f2f4f0',mint='#487c74',glass='#386368',ink='#20343d',teal='#155b5a',gold='#ecb44f'
 const oak='#dfb482',wood='#b48357',walnut='#895c38',blue='#416ea9',navy='#273665',yellow='#edbb31',red='#b72d3b'
 const books=['#893b32','#495c81','#e9dbb6','#b65a50','#e9e0cc','#375057','#80a491','#cc8549','#c7c2b9','#929cab','#c55446']
 const cols=[yellow,red,'#1d807c','#d8c6a9','#1d4076','#9eaa50',red,'#417c94']
 const side=[-1,1],step=3.93,base=.98
 let seed=46190
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const choose=a=>a[Math.floor(rand()*a.length)]
 const label=(...a)=>api.label?.(...a)
 const plant=(...a)=>api.indoorPlant?.(...a)
 // Slender canes and arching pinnate fronds at the recessed gallery edges.
 function palm(x,y,z,s){
   plant(x,y,z,s*.86)
   const colors=['#32644a','#52864b','#387542','#66945a','#39674a']
   for(let j=0;j<3;j++){
     const u=x+.124*s*cos(j*2.1),v=z+.124*s*sin(j*2.1),h=y+s*(1.26+.24*j)
     beam([x,y+.31*s,z],[u,h,v],.021*s,'#607245',5)
     for(let k=0;k<6;k++){
       const a=pi*k/3+j*1.78+x,cs=cos(a),sn=sin(a)
       const p=(t,w,b)=>[u+s*(t*.68*cs-sn*w),h+s*((.83+.14*cos(k))*t-.91*t*t-b),v+s*(.68*t*sn+cs*w)]
       for(let n=0;n<6;n++){
         const t=n/6
         beam(p(t,0,0),p(t+1/6,0,0),s*.006,'#68814c',3)
         for(let side of [-1,1]){
           const w=side*(.144+.04*cos(t*pi))
           quad(p(t,0,0),p(t+.11,w*.7,.04),p(t+.25,w,.123),p(t+.18,w*.6,.06),colors[(n+j+k)%5])
         }
       }
     }
   }
 }
 const section=(i,k)=>group('馆内·'+k+'·'+libraryLevels[i])
 const solid=i=>section(i,'设施'),floor=i=>section(i,'地面'),decor=i=>section(i,'装饰')
 const rect=(x1,x2,z1,z2)=>[[x1,z1],[x2,z1],[x2,z2],[x1,z2]]
 function sheet(x,y,z,w,h,c){quad([x-w*.5,y,z],[x+w*.5,y,z],[x+w*.5,y+h,z],[x-w*.5,y+h,z],c)}
 function facing(x,z,a,fn){frame(x,z,a,fn)}
 function up(x,y,z,h,c,r=.023,n=6){rod(x,y+h/2,z,r,h,c,n)}
 function band(x,z,r1,r2,a,b,N){return [...arc(x,z,r1,a,b,N),...arc(x,z,r2,b,a,N)]}
 function rounded(x,z,w,d,r){
   return [[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([u,v],k)=>arc(x+u*(w*.5-r),z+v*(d*.5-r),r,k*pi*.5,(k+1)*pi*.5,6))
 }
 function strip(p,y0,y1,c){
   for(let k=1;k<p.length;k++){
     const [x,z]=p[k-1],[X,Z]=p[k]
     quad([x,y0,z],[X,y0,Z],[X,y1,Z],[x,y1,z],c)
   }
 }
 // Balustrade with a broad cap and four parallel tubes. The cap is solid
 // and inset from the slab perimeter to prevent a step into the atrium.
 function railing(i,p,y,dy=0){
   const count=p.length-1
   solid(i)
   for(let k=0;k<count;k++){
     const [x,z]=p[k],[X,Z]=p[k+1],a=y+dy*k/count,b=y+dy*(k+1)/count
     const d=Math.hypot(X-x,Z-z),n=Math.ceil(d/1.35)
     const yx=t=>a+(b-a)*t
     for(let j=0;j<n;j++){
       let t=j/n
       box(x+t*(X-x),yx(t)+.55,z+t*(Z-z),.044,1.1,.044,rail)
     }
     if(k===count-1)box(X,b+.55,Z,.044,1.1,.044,rail)
     beam([x,a+1.12,z],[X,b+1.12,Z],.044,rail,4)
     decor(i)
     for(let h of [.18,.41,.64,.87]){
       quad([x,a+h,z],[X,b+h,Z],[X,b+h+.035,Z],[x,a+h+.035,z],rail)
     }
     solid(i)
   }
 }
 const sx=7.18,ex=10.9,zc=-14.26,rad=2.08,za=zc+rad,zb=zc-rad
 const half=step*.5
 function stairs(i,y){
   // Cantilevered semicircle with a straight neck over the inside flight.
   const curve=(r)=>[[sx,zc+r],...arc(5.73,zc,r,pi/2,1.5*pi,20),[sx,zc-r]]
   const bent=curve(rad)
   floor(i)
   prism(bent,y+half-.32,y+half,ivory)
   decor(i)
   poly(bent,y+half-.322,white)
   strip(curve(rad+.004),y+half-.34,y+half-.03,gold)
   railing(i,bent,y+half)
   solid(i)
   up(5.27,y,zc,step+.02,tile,.291,20)
   for(let k=0;k<2;k++){
     const x0=k?sx:ex,x1=k?ex:sx,z0=k?zc-1.04:zc+1.04
     const y0=y+k*half,y1=y0+half,dx=(x1-x0)/12
     const A=z0-.99,B=z0+.99
     floor(i)
     for(let j=0;j<12;j++){
       const x=x0+(j+.5)*dx,h=y0+half*(j+1)/12
       box(x,h-.114,z0,.31,.228,1.98,'#c6c3bb')
       decor(i)
       box(x-.41*dx,h+.002,z0,.032,.005,1.93,'#757470')
       floor(i)
     }
     decor(i)
     quad([x0,y0-.21,A],[x1,y1-.21,A],[x1,y1-.21,B],[x0,y0-.21,B],white)
     for(let s of [A,B]){
       quad([x0,y0-.22,s],[x1,y1-.22,s],[x1,y1-.07,s],[x0,y0-.07,s],gold)
       for(let j=0;j<12;j++){
         const x=x0+j*dx,h=y0+j*half/12,v=s+(s===A?-.003:.003)
         quad([x,h-.16,v],[x+dx,h+.003,v],[x+dx,h+.163,v],[x,h+.163,v],gold)
       }
       railing(i,[[x0,s],[x1,s]],y0,half)
     }
   }
 }
 // The entrance end of the gallery has stepped returns. Along both sides
 // of the central void, curved aprons wrap around the white round columns.
 const gallery=[[ex,za],[7.53,za],[7.53,-10.73],[-3.5,-10.73]]
 for(let j=0;j<4;j++)gallery.push([-3.5-.99*j,-11.41-.68*j],[-4.49-.99*j,-11.41-.68*j])
 for(let j=0;j<=14;j++)gallery.push([-7.46+1.62*sin(j*pi/14),-16.8-j*13/14])
 for(let j=0;j<=10;j++)gallery.push([-6.8+j*1.36,-30.55+1.08*sin(j*pi/10)])
 for(let j=14;j>=0;j--)gallery.push([7.46-1.62*sin(j*pi/14),-16.8-j*13/14])
 gallery.push([7.46,zb],[ex,zb])
 const outside=rect(-13.95,13.95,-43.93,-.12)
 function slab(i,y){
   const h=i===8?2.98:step-.27
   floor(i)
   if(i===0){
     box(0,y-.121,-22.02,27.9,.242,43.8,slate)
     box(0,y-.121,.66,14.46,.242,1.56,slate)
   }else{
     // The mezzanine wraps both side aisles, leaving the main lobby two storeys high.
     const cut=i===1?[[ex,za],[7.24,za],[7.24,-.18],[-7.24,-.18],[-7.24,za],[-9.3,za],[-9.3,-33.6],[10.9,-33.6],[10.9,zb]]:gallery
     prism(outside,y-.25,y,i===2?'#c4b9a7':slate,[cut])
     decor(i)
     poly(outside,y-.252,ivory,[cut])
     strip(cut,y-.65,y+.001,tile)
     // Fascia thickness and a narrow shadow gap conceal the gallery joists.
     strip(cut,y-.696,y-.65,'#a8a9a3')
     if(i===2)strip(cut,y-1.33,y-.69,white)
     // Interior spandrel returns meet the soffit when observed from below.
     for(let k=1;k<cut.length;k++){
       const [x,z]=cut[k-1],[X,Z]=cut[k]
       const L=Math.hypot(X-x,Z-z)
       const w=i===2?1.075:.431
       const u=(Z-z)*.091/L,v=(x-X)*.091/L
       box((x+X)*.5+u,y-.25-w/2,(z+Z)*.5+v,L+.019,w,.178,i===2?white:tile,Math.atan2(Z-z,X-x))
     }
     railing(i,cut,y)
     if(i===8)railing(i,[[ex,za],[ex,zc]],y)
   }
   solid(i)
   for(let s of side){
     if(i<=1){
       box(s*7.215,y+h/2,.66,.076,h,1.59,ivory)
       if(i===1)box(s*7.25,y+.21,-5.89,.04,.42,11.58,white)
     }
     if(i>0)box(s*6.98,y+h/2,-.17,13.97,h,.094,ivory)
     if(!i)box(s*10.6,y+h/2,-.17,6.71,h,.094,ivory)
     // Pale inner sill, perimeter glazing and fine green aluminium mullions.
     for(let k=0;k<6;k++)facing(s*13.82,-3.81-k*7.25,s*pi/2,()=>windowRun(0,y,0,7.246,h,i===2))
   }
   for(let j=-1;j<=1;j++)windowRun(j*9.24,y,-43.84,9.22,h,i===2)
   if(i===8){
     decor(i)
     poly(outside,35.42,white,[rect(-7.9,7.9,-31.6,-10.6)])
   }
   if(i>1){
     // Gallery looks towards the central atrium from behind glazed partitions.
     for(const s of side){
       solid(i)
       facing(s*10.28,-24,s*pi/2,()=>windowRun(0,y,0,13.93,h))
       for(let z of [-18.1,-28.7])up(7.64*s,y,z,h,tile,.417,18)
       for(let z of [-21,-26]){
         decor(i);palm(6.55*s,y,z,1+.112*sin(i*2.3+s+z))
       }
     }
     solid(i)
     for(let z of [-7.72,-33.81]){
       for(let s of side){
         facing(s*5.07,z,z<-10?0:pi,()=>windowRun(0,y,0,7.02,h))
         up(s*4.3,y,z+(z<-10?.34:-.34),h,tile,.38,16)
       }
       for(let s of side){
         box(s*1.337,y+1.287,z,.444,2.57,.049,glass)
         box(s*1.109,y+1.299,z,.057,2.61,.123,mint)
         box(s*1.337,y+1.24,z,.448,.043,.121,mint)
       }
       box(0,y+2.82,z,3.15,.54,.16,tile)
       decor(i)
       label(0,y+2.83,z+(z<-10?.09:-.09),2.81,.42,libraryUses[i],teal,white,z<-10?0:pi)
     }
     decor(i)
     for(let s of side){
       for(let z of [-9.04,-31.73])box(4.34*s,y+h-.19,z,.29,.38,3.09,white)
       for(let z of [-20,-25])box(8.12*s,y+h-.12,z,4.22,.24,.26,white)
     }
   }
   decor(i)
   if(i===8){
     for(let s of side)for(let z of [-32,-10])box(0,35.24,z,27.8,.34,.36,white)
   }
   for(let z of [-3.2,-6.8,-36.9,-40.96])for(let x of [-11,-5.7,0,5.7,11]){
     if(i===0&&z>-10&&Math.abs(x)<7.3)continue
     box(x,y+h-.143,z,2.28,.068,.29,'#d9ddd8')
     box(x,y+h-.181,z,2.15,.029,.225,lamp)
   }
   for(let s of side)for(let z of [-18.4,-23.6,-28.3])if(i>=2)up(8.93*s,y+h-.07,z,.085,lamp,.145,10)
   for(let z of [-9.15,-31.7])if(i>=2)up(0,y+h-.073,z,.08,lamp,.16,12)
   if(i<8)stairs(i,y)
   solid(i)
   box(13.71,y+1.67,-14.28,.2,1.54,1.05,white)
   decor(i)
   label(13.593,y+1.96,-14.28,.86,.72,libraryLevels[i],teal,white,pi/2)
   label(13.59,y+1.32,-14.28,.94,.36,libraryUses[i],white,teal,pi/2)
 }
 function windowRun(x,y,z,w,h,bright=false){
   const wall=bright?blue:tile
   box(x,y+.37,z,w,.74,.125,wall)
   box(x,y+h-.22,z,w,.44,.125,wall)
   box(x,y+(h+.27)/2,z,w,h-1.12,.058,bright?'#b1cacc':glass)
   box(x,y+h-1.1,z,w,.074,.13,mint)
   box(x,y+.791,z,w,.095,.15,mint)
   const n=Math.ceil(w/1.57)
   for(let k=0;k<=n;k++)box(x+(k/n-.5)*w,y+(h+.28)*.5,z,.055,h-1.07,.136,mint)
 }
 function chair(i,x,y,z,a,c,kind='task'){
   frame(x,z,a,()=>{
     const tall=kind==='high',old=kind==='wood',s=tall?.73:.464
     solid(i)
     // Slightly splayed powder-coated legs. +Z points towards the sitter's back.
     for(let u of side)for(let v of side){
       const w=old?.038:.021
       if(old)box(u*.19,y+s/2,v*.185,w,s,w,walnut)
       else beam([u*.213,y,v*.203],[u*.167,y+s,v*.168],.014,ink,4)
     }
     if(kind==='arc'){
       const pad=rounded(0,0,.459,.439,.064)
       prism(pad,y+s-.035,y+s+.035,c)
       poly(pad,y+s-.036,'#424443')
       const back=band(0,-.071,.332,.287,.63,pi-.63,9)
       prism(back,y+s+.075,y+s+.409,c)
       poly(back,y+s+.074,c)
       for(let u of side){
         beam([u*.175,y+s,.138],[u*.177,y+s+.222,.193],.012,ink,5)
         beam([u*.209,y+.019,.204],[u*.209,y+.019,-.204],.013,ink,4)
       }
       return
     }
     box(0,y+s,0,.454,.058,.439,old?wood:c)
     if(old){
       box(0,y+s+.45,.192,.469,.09,.044,walnut)
       for(let j=-2;j<=2;j++)box(.103*j,y+s+.22,.19,.049,.445,.035,walnut)
     }else{
       box(0,y+s+.231,.218,.452,tall?.292:.384,.057,c)
       for(let u of side)box(.169*u,y+s+.118,.192,.019,.226,.021,ink)
       if(tall)box(0,y+.267,-.177,.366,.031,.031,ink)
     }
   })
 }
 function pendant(x,y,z,h,dark=false){
   const r=dark?.15:.226
   up(x,y+2.68,z,h-2.69,ink,.009,4)
   rod(x,y+2.493,z,r,.365,dark?'#25262a':navy,12,dark?.022:.103)
   if(!dark)rod(x,y+2.71,z,.103,.086,navy,12,.015)
   disc(x,z,r*.95,y+2.309,dark?'#ffd388':lamp,12)
 }
 function fan(x,y,z,h){
   up(x,y+h-.77,z,.77,mint,.022,5)
   rod(x,y+h-.8,z,.127,.13,mint,9)
   for(let j=0;j<3;j++)frame(x,z,j*2*pi/3+.27,()=>{
     quad([0,y+h-.798,-.032],[.76,y+h-.827,-.111],[.79,y+h-.789,.036],[0,y+h-.799,.064],mint)
   })
   box(x+.91,y+h-.113,z,.86,.224,.86,'#eae5d7')
   for(let j=-2;j<=2;j++)box(x+.91,y+h-.232,z+.122*j,.657,.024,.045,'#888886')
 }
 function readingTable(i,x,y,z,a,kind='study'){
   const old=kind==='wood',divider=kind==='carrel',w=2.28,d=1.13
   frame(x,z,a,()=>{
     solid(i)
     box(0,y+.742,0,w,.062,d,old?'#d9b692':oak)
     for(const s of side){
       box(s*(w/2-.102),y+.362,0,.072,.715,d-.182,old?'#c9c0a9':oak)
       box(s*(w/2-.102),y+.027,0,.112,.053,d-.057,grey)
     }
     if(divider){
       box(0,y+1.017,0,w,.529,.058,oak)
       box(0,y+1.017,0,.044,.529,d,oak)
     }
     for(const s of side)for(const t of side){
       chair(i,s*.564,y,t*.842,t<0?pi:0,rand()<.48?red:yellow,old?'wood':'task')
       decor(i)
       if(rand()<.57){
         let c=choose(books),k=s*.54+.078*rand(),l=t*.273
         box(k,y+.796,l,.238,.043,.287,c)
         box(k,y+.795,l+t*.008,.226,.031,.292,'#f0e8d5')
         if(rand()<.24){
           box(k+.27,y+.791,l,.32,.025,.222,'#606970')
           box(k+.27,y+.9,l-t*.1,.32,.236,.018,ink)
         }
       }
     }
     decor(i)
     if(divider)for(let j of side)pendant(j*.57,y,0,3.66)
   })
 }
 // Use broad shelf panels and coloured spine strips to keep the model small.
 function shelving(i,x,y,z,a,width=2.6,newBooks=false,full=false){
   const c=newBooks?white:'#b9b9ad',w=width*.5
   frame(x,z,a,()=>{
     solid(i)
     for(let j of [-1,0,1])box(j*(w-.024),y+1.145,0,.048,2.29,.612,c)
     box(0,y+1.134,0,width,2.216,.056,newBooks?'#4979a8':'#92958c')
     for(let k=0;k<=6;k++)box(0,y+.089+k*.36,0,width,.041,.62,c)
     decor(i)
     for(let k=0;k<6;k++)for(let s of side){
       const Y=y+.11+k*.36
       const depth=.26*s
       for(let j of [-1,0]){
         let edge=w*j+.045,stop=w*(j+1)-.05-rand()*(newBooks?.37:.14)
         while(edge<stop-.074){
           const len=Math.min(stop-edge,(full?.038:.073)+rand()*(full?.044:.109))
           const h=.217+.096*rand()
           sheet(edge+len/2,Y,depth,len-.003,h,rand()<.27?'#ebe7db':choose(books))
           if(full||newBooks)sheet(edge+len/2,Y+.034,depth+s*.003,len*.82,.044,'#f5f0e8')
           edge+=len
         }
       }
     }
   })
 }
 function ringTable(){
   const y=base
   for(let j=0;j<2;j++){
     const start=j*pi+.182,end=(j+1)*pi-.182
     solid(0)
     const p=band(0,-24,3.69,2.94,start,end,52)
     prism(p,y+.762,y+.837,white);poly(p,y+.761,white)
     const apron=band(0,-24,3.675,3.574,start,end,52)
     prism(apron,y,y+.77,'#efefed')
     for(let k=0;k<=14;k++){
       const a=start+k*(end-start)/14
       box(3.297*cos(a),y+.399,-24+3.297*sin(a),.704,.76,.049,white,a)
     }
     for(let k=0;k<7;k++){
       const a=start+.291+k*(end-start-.582)/6,d=2.49+rand()*.2
       chair(0,d*cos(a),y,-24+d*sin(a),a+pi/2,cols[(k+3*j)%cols.length],'arc')
     }
     decor(0)
     // A few circulating books leave the characteristic white arcs visible.
     for(let k=0;k<2;k++){
       let a=start+.83+k*.68
       for(let l=0;l<3;l++)box(3.32*cos(a),y+.852+l*.032,-24+3.32*sin(a),.215,.032,.258,choose(books),a+.09*l)
     }
   }
   solid(0)
   box(0,y+.161,-24,1.17,.321,1.17,'#4b5257')
   box(0,y+.35,-24,1.4,.073,1.4,white)
   decor(0)
   plant(0,y+.391,-24,.53)
   for(let k=0;k<6;k++){
     const a=k*pi/3
     const point=(u,v,t)=>[u*cos(a)-v*sin(a),y+t,-24+u*sin(a)+v*cos(a)]
     quad(point(0,0,.645),point(.217,.101,.724),point(.376,0,.54),point(.217,-.097,.709),k%3?'#528049':'#3d6745')
   }
 }
 function frontDesk(){
   const y=base
   solid(0)
   // Low angled service counter, at left when entering.
   frame(-5.28,-6.85,-.081,()=>{
     const p=[[-2.73,-.75],[2.24,-.75],[2.98,.3],[2.48,.8],[-2.69,.8]]
     prism(p,y,y+.91,oak)
     prism(p,y+.91,y+1.028,white)
     box(-.1,y+.48,.81,5.17,.84,.052,ivory)
     decor(0)
     label(-.08,y+.58,.842,2.12,.355,'总 服 务 台',ivory,teal)
     for(let j of side){
       box(j*1.27,y+1.175,-.224,.046,.297,.053,ink)
       box(j*1.27,y+1.38,-.224,.633,.373,.046,'#40484c')
       box(j*1.27,y+1.049,-.224,.302,.034,.142,ink)
     }
     plant(-2.28,y+1.03,-.17,.344)
   })
   solid(0)
   for(let s of side)for(let j=0;j<2;j++){
     const x=s*(1.21+j*1.12)
     box(x,y+.463,-3.51,.179,.923,1.55,'#9fa8a5')
     box(x,y+.974,-3.51,.197,.112,1.608,'#475458')
     box(x,y+1.042,-3.11,.094,.026,.261,'#76cdad')
   }
   for(let j of [-1,1]){
     frame(-9.02,-8.35+.81*j,pi*1.5,()=>{
       box(0,y+.812,0,.763,1.628,.47,white)
       box(0,y+1.27,.24,.621,.484,.069,ink)
       sheet(0,y+1.084,.279,.543,.378,'#77b8cb')
       box(0,y+.899,.368,.643,.107,.47,grey)
       box(0,y+.35,.24,.694,.573,.082,blue)
       decor(0)
       label(0,y+1.72,.224,.674,.158,'自助借还',white,teal)
       solid(0)
     })
   }
   box(4.74,y+1.27,-6.91,2.276,2.556,.174,walnut)
   decor(0)
   label(4.74,y+2.253,-6.812,2.227,.445,'龙洞校区图书馆',teal,white)
   for(let k=0;k<9;k++){
     label(4.74,y+1.892-.197*k,-6.811,2.227,.192,libraryLevels[8-k]+'  '+libraryUses[8-k],k%2?'#e6e4da':white,teal)
   }
   plant(6.44,y,-6.17,.92)
   plant(-3.32,y,-4.49,.78)
 }
 function lobby(){
   const y=base
   solid(0)
   for(let s of side){
     for(let z of [-17.98,-28.46]){
       const x=7.64*s
       up(x,y,z,step*2,ivory,.568,32)
       up(x,y,z,.46,'#ebebe3',1.076,30)
       up(x,y+.46,z,.104,white,1.139,30)
       up(x,y+.565,z,.174,ivory,.788,30)
       decor(0)
       for(let k=0;k<330;k++){
         const a=rand()*2*pi,t=rand(),h=6.865-2.8*t*t,r=.572
         const w=.008+rand()*.018
         const P=(b,d)=>[x+r*cos(b),y+h+d,z+r*sin(b)]
         quad(P(a,0),P(a+w,0),P(a+w,w*.6),P(a,w*.6),'#99958d')
       }
       solid(0)
       const curved=band(x,z,1.676,.772,(s>0?pi:0)-1.03,(s>0?pi:0)+1.03,26)
       prism(curved,y+.41,y+.52,oak)
       prism(band(x,z,1.39,.914,(s>0?pi:0)-.84,(s>0?pi:0)+.84,19),y,y+.414,'#bd9264')
     }
     up(s*3.54,y,-9.37,step*2,ivory,.613,26)
     decor(0)
     plant(s*1.89,y,-32.85,1.1)
     palm(s*9.56,y,-29.33,.94)
     solid(0)
   }
   // Opening to the round table. Slatted oak soffits meet the underside of
   // the second-floor gallery, with narrow banks of recessed downlights.
   decor(0)
   const H=y+step*2-1.315
   box(0,H+.13,-5.4,14.45,.177,10.49,'#886342')
   for(let j=-51;j<=51;j++)box(j*.14,H,-5.4,.062,.142,10.47,'#b67e4c')
   for(let j=-66;j<=66;j++){
     const x=j*.14
     const rear=-30.55+(Math.abs(x)<6.81?1.09*cos(x*pi/13.6):0)
     box(x,H,(-33.58+rear)/2,.062,.142,33.58+rear,walnut)
   }
   for(let j of side)for(let k=0;k<15;k++){
     if(j===1&&k<5)continue
     const x=(7.49+k*.124)*j
     box(x,H,-23.58,.052,.154,13.98,walnut)
   }
   for(let x of [-6,-3,0,3,6])for(let z of [-32.45,-30.83,-8.3,-4.8,-1.7])up(x,H-.106,z,.06,lamp,.079,9)
   for(let z of [-28,-23,-19])for(let s of side)up(8.66*s,H-.106,z,.066,lamp,.082,8)
   solid(0)
   // Balustrades facing the entrance and exhibition wall.
   for(let s of side){
     frame(7.29*s,-5.94,s*pi/2,()=>windowRun(0,y+step,0,11.14,step-.3))
   }
   for(let s of side){
     box(s*5.06,y+1.714,-33.53,7.28,3.43,.24,ivory)
     box(s*11.92,y+1.714,-33.53,3.94,3.43,.24,ivory)
     box(s*9.3,y+3.109,-33.53,1.447,.664,.24,ivory)
     box(0,y+3.11,-33.53,2.93,.67,.24,ivory)
     box(s*7.13,y+3.862,-33.53,5.61,.91,.24,ivory)
     windowRun(s*7.13,y+step,-33.53,5.58,step-.29)
     for(let x of [1.47,8.66,9.954])box(s*x,y+1.4,-33.375,.087,2.8,.145,walnut)
   }
   box(0,y+5.2,-33.53,8.73,3.68,.254,ivory)
   decor(0)
   box(0,y+4.87,-33.346,5.34,3.41,.15,ink)
   label(0,y+4.91,-33.261,5.15,3.22,'老师您辛苦了！','#2767a5','#ecf7ff')
   for(let s of side)for(let j=0;j<6;j++){
      const x=s*(2.015+1.149*j)
      box(x,y+1.521,-33.356,1.136,2.535,.079,j%3?'#ddc7a9':'#e9e1cf')
      label(x,y+1.692,-33.305,.978,1.53,['书香广工','知行合一','阅读推广','馆藏精选','经典研读','新书推荐'][j],'#f2eadb','#835e41')
      box(x,y+2.786,-33.139,1.15,.069,.559,oak)
      up(x,y+2.72,-32.987,.041,lamp,.082,9)
   }
   for(let j=0;j<7;j++)(j%3===1?palm:plant)(4.76+j*.726,y,-16.77-.32*rand(),.824+rand()*.562)
   for(let j=0;j<3;j++)plant(3.81+.22*rand(),y,-15.81+j*.637,.824+rand()*.47)
   ringTable()
   frontDesk()
   decor(0)
   for(let x of [-11.49,11.49])for(let z of [-35.79,-38.11,-41.55])pendant(x,y,z,3.68)
   for(let x of [-5.32,5.32])for(let z of [-36.44,-40.53])readingTable(0,x,y,z,0)
   for(let j of side)for(let x of [-10.11,-2.68,2.68,10.11])pendant(x,y,-39.15,step-.25,true)
   label(0,y+2.98,-33.385,2.81,.274,'24 小时自助式信息共享空间',teal,white)
   for(let k=0;k<4;k++){
     shelving(0,-13.22,y,-17.4-k*3.92,-pi*.5,2.18,true,true)
     pendant(-11.56,y,-17.4-k*3.92,step-.26,k%2>0)
   }
   for(let z of [-18.99,-23.6,-28.35]){
     readingTable(0,-10.96,y,z,pi/2)
     readingTable(0,11.83,y,z,pi/2)
     decor(0)
     pendant(11.83,y,z,step-.27)
   }
   label(-11.36,y+2.72,-16.19,3.15,.45,'新书借阅区',teal,white)
 }
 function sharedRoom(y){
   // Cobalt piers, blue shades, pine carrels and a raised collaboration
   // table are the distinctive furniture of the second-floor shared space.
   const i=2
   for(let s of side){
     solid(i)
     for(let j=0;j<3;j++){
       up(s*1.643,y,-35.4-j*3.41,step-.21,blue,.349,18)
       box(s*11.46,y+1.72,-34.49-j*3.25,3.92,3.43,.103,blue)
     }
     for(let z of [-36.36,-39.11,-41.85]){
       for(let x of [3.61,7.29])readingTable(i,s*x,y,z,0,'carrel')
     }
     for(let z of [-36.9,-40.7]){
       solid(i)
       box(s*13.4,y+.24,z,.65,.48,3.53,white)
       for(let j=-2;j<=2;j++)box(s*13.063,y+.25,z+j*.671,.026,.287,.529,'#c9c9bf')
     }
   }
   decor(i)
   for(let j of side)for(let z of [-37.95,-41.52]){
     fan(10.84*j,y,z,3.64)
   }
   // Group study table below a broad, suspended, round-corner light tray.
   solid(i)
   let q=rounded(0,-4.1,8.14,2.06,.57)
   prism(rounded(0,-4.1,7.48,1.62,.43),y,y+.954,wood)
   prism(q,y+.95,y+1.056,oak)
   for(let s of side)for(let j=-3;j<=3;j++){
     chair(i,j*1.06,y,-4.1+1.374*s,s>0?0:pi,'#3a648d','high')
   }
   decor(i)
   q=rounded(0,-4.1,9.73,4.88,1.23)
   prism(q,y+2.925,y+3.306,white)
   poly(q,y+2.917,lamp)
   for(let s of side)for(let j=-3;j<=3;j++){
     up(j*1.09,y+2.877,-4.1+s*1.166,.038,lamp,.071,9)
   }
   for(let x of [-7.62,7.62]){
     readingTable(i,x,y,-4.32,0)
     for(let t of [-1,0,1])pendant(x+t*.834,y,-4.54,step-.27,true)
   }
   for(let s of side){
     solid(i)
     box(s*6.99,y+1.47,-.311,13.94,2.926,.089,blue)
     for(let j=-1;j<=1;j++)box(s*6.99+1.88*j,y+2.16,-.398,1.861,1.126,.069,'#c0d3da')
     shelving(i,13.18*s,y,-4.26,s*pi/2,3.36,true)
   }
 }
 function studyRoom(i,y){
   const h=i===8?2.98:step-.27
   if(i===2){sharedRoom(y);return}
   const old=i===1||i===3||i===8
   for(let s of side){
     if(i===1||i===8||i===7){
       const kind=old?'wood':'study'
       for(let x of [2.39,5.896,9.426])for(let z of [-36.46,-39.42,-42.38]){
         readingTable(i,x*s,y,z,0,kind)
       }
       for(let z of [-36.46,-39.42,-42.38]){
         decor(i)
         fan(s*3.51,y,z,h);fan(s*9.57,y,z,h)
       }
       if(old){
         solid(i)
         for(let j=0;j<5;j++){
           const z=-36.57-j*1.57
           box(s*13.28,y+.942,z,.75,1.884,1.567,'#d2d6ce')
           for(let k=0;k<4;k++)for(let l of [-1,1]){
             box(s*12.861,y+.256+k*.457,z+l*.372,.135,.39,.68,'#c0c8c5')
             box(s*12.779,y+.34+k*.457,z+l*.372,.04,.054,.31,'#545f60')
           }
         }
       }
     }else{
       for(let j=0;j<4;j++){
         const x=(1.37+j*2.295)*s
         for(let z of [-37.13,-40.19])shelving(i,x,y,z,pi*.5,3.045,false,i===3&&j===0)
       }
       for(let z of [-36.33,-39.02,-41.74])readingTable(i,11.44*s,y,z,0,'wood')
       decor(i)
       for(let z of [-37.24,-40.95])fan(s*9.74,y,z,h)
     }
     decor(i)
     if(old){
       for(let k=0;k<6;k++){
         const x=s*(1.11+k*2.23)
         const len=1.01+rand()*.97
         box(x,y+h-.47-len/2,-43.712,2.17,len,.03,'#cac9ba')
         box(x,y+h-.47-len,-43.707,2.188,.036,.047,grey)
       }
     }
   }
   decor(i)
   for(let x of [-12.86,-5.96,6.87,12.87]){
     box(x,y+h-.33,-38.86,.046,.043,9.74,'#985547')
   }
   if(i===1){
     for(let z of [-17.84,-22,-26,-30.23])readingTable(i,-11.98,y,z,pi/2,'wood')
     for(let x of [-10.64,10.64])for(let z of [-4.18,-8.02])readingTable(i,x,y,z,0,'wood')
     label(.01,y+2.91,-33.416,2.33,.42,'夹层自习室',teal,white)
     return
   }
   if(i===7){
     solid(i)
     const q=rounded(0,-3.924,10.4,1.83,.63)
     prism(q,y+.703,y+.792,walnut)
     for(let s of side){
       box(s*3.619,y+.381,-3.924,.214,.748,1.459,wood)
       for(let j=-4;j<=4;j++)chair(i,j*1.085,y,-3.924+s*1.285,s>0?0:pi,'#3a627b')
     }
     box(0,y+1.97,-.368,5.57,2.73,.205,ink)
     label(0,y+1.97,-.487,5.37,2.55,'悦享经典  ·  书香研途\n\n龙洞校区馆',teal,white,pi)
   }else{
     for(let s of side){
       for(let x of [2.58,6.57,10.76])for(let z of [-2.1,-5.473])readingTable(i,s*x,y,z,0,old?'wood':'study')
     }
   }
 }
 // Assemble the shell first so that the optional detailing does not affect
 // the geometry used for movement and collision at level transitions.
 for(let i=0;i<libraryLevels.length;i++)slab(i,base+i*step)
 lobby()
 for(let i=1;i<libraryLevels.length;i++)studyRoom(i,base+i*step)
}
