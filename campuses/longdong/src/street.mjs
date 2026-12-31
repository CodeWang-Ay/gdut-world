import {pi,TAU,sin,cos,atan2,arc,hypot} from './mesh.mjs'
import {mainGate} from './gate.mjs'
const angle=atan2(46.82,232.86)
const tile='#e5e2d6',ivory='#fff6e2',edge='#c7bda9',iron='#2e3c40',silver='#aebbb8',rubber='#32393d',paint='#f5edde'
export function avenue(api){
 const {group,frame,box,beam,rod,disc,ring,quad,tri}=api
 function globe(x,y,z,r){
   for(let j=-2;j<2;j++){
     let q=j*pi/4,t=q+pi/4
     rod(x,y+.5*r*(sin(q)+sin(t)),z,Math.max(.001,r*cos(q)),(sin(t)-sin(q))*r,ivory,9,Math.max(.001,r*cos(t)))
   }
 }
 function lantern(x,z){
   frame(x,0,angle*0,()=>{
     rod(0,.46,z,.25,.34,tile,10,.15)
     rod(0,.89,z,.126,.68,ivory,10,.089);rod(0,2.62,z,.073,3.06,tile,9,.049)
     for(let y of [.63,1.25,3.37,3.74,4.25])rod(0,y,z,.113,.091,ivory,10,.096)
     for(let j=0;j<6;j++){
       let a=TAU*j/6,u=cos(a),v=sin(a)
       beam([0,3.55,z],[.39*u,3.74,z+.39*v],.035,tile)
       beam([.39*u,3.74,z+.39*v],[.5*u,4.02,z+.5*v],.032,tile)
       rod(.5*u,4.035,z+.5*v,.088,.084,edge,8,.115)
       globe(.5*u,4.22,z+.5*v,.171)
     }
     globe(0,4.44,z,.218)
   })
 }
 function rail(x1,x2,z){
   const n=Math.round((x2-x1)/4.13),pitch=(x2-x1)/n
   box((x1+x2)/2,.49,z,x2-x1,.53,.32,tile)
   for(let j=0;j<=n;j++){
     let x=x1+j*pitch
     box(x,1.4,z,.43,2.35,.5,tile);box(x,2.6,z,.53,.09,.58,edge)
     for(let s of [-1,1])box(x+s*.296,1.31,z,.17,2.2,.37,'#d5d3c7')
     if(j===n)continue
     for(let y of [.78,2.11,2.26])box(x+pitch/2,y,z,pitch,.044,.04,iron)
     const posts=Math.round((pitch-.72)/.164)
     for(let k=0;k<posts;k++){
       let u=x+.36+(pitch-.72)*(k+.5)/posts
       box(u,1.54,z,.028,1.62,.028,iron)
       tri([u-.046,2.34,z],[u,2.46,z],[u+.046,2.34,z],iron)
     }
   }
 }
 function retract(x,z,n,direction){
   for(let j=0;j<n;j++){
     let u=x+direction*j*.32,v=u+direction*.32
     box(u,.91,z,.048,1.48,.062,silver)
     box(u,1.652,z,.23,.066,.09,silver)
     if(j<n-1){
       beam([u,.35,z],[v,1.29,z],.026,silver,5)
       beam([u,1.29,z+.025],[v,.35,z+.025],.026,silver,5)
       beam([u,.68,z+.04],[v,1.56,z+.04],.023,iron,5)
       beam([u,1.56,z],[v,.68,z],.023,silver,5)
     }
     if(j%3===0)beam([u,.26,z-.12],[u,.26,z+.12],.095,rubber,8)
   }
   box(x+(n-1)*.32*direction,.97,z,.34,1.6,.53,'#809698')
   box(x+(n-1)*.32*direction,1.38,z+.275,.23,.37,.035,iron)
 }
 function booth(x,z,col,roof){
   frame(x,z,0,()=>{
     box(0,.72,0,3.85,1.32,3.76,col)
     box(0,1.97,0,3.72,1.26,3.63,'#354f5a')
     for(let j of [-1,1])for(let k of [-1,0,1]){
       box(1.86*j,1.97,k*1.81,.075,1.41,.078,iron)
       box(1.85*k,1.97,j*1.82,.096,1.39,.08,iron)
     }
     box(0,1.33,0,3.98,.12,3.88,edge)
     box(0,2.81,0,3.91,.42,3.82,col)
     box(0,3.09,0,4.84,.21,4.79,roof)
     box(0,3.29,0,4.22,.22,4.17,col)
     box(0,3.43,0,4.35,.1,4.29,ivory)
   })
 }
 function cone(x,z){
   frame(x,z,.21,()=>{
     box(0,.2,0,.4,.088,.41,rubber)
     for(let j=0;j<=5;j++){
       let r=.171-.022*j
       const pt=(a,R,y)=>[cos(a)*R,.246+y+.035*cos(a+.27)*Math.min(1,y*8),sin(a)*R]
       for(let k=0;k<8;k++){
         let a=k*pi/4,b=a+pi/4
         quad(pt(a,r,.106*j),pt(b,r,.106*j),pt(b,r-.022,.106*(j+1)),pt(a,r-.022,.106*(j+1)),j===0||j===5?iron:j%2?'#af3549':paint)
       }
     }
     rod(0,.884,0,.053,.054,iron,8)
   })
 }
 function drain(x,z){
   box(x,.166,z,.51,.015,.31,iron)
   for(let i=0;i<=7;i++)box(x-.24+i*.067,.183,z,.036,.018,.29,silver)
 }
 function speedHump(x){
   for(let j=0;j<20;j++){
     let z=(j-9.5)*.47,col=j%2?rubber:'#e6b447'
     box(x,.19,z,.24,.067,.47,col)
     for(let i of [-1,1])quad([x+i*.12,.224,z-.234],[x+i*.26,.16,z-.234],[x+i*.26,.16,z+.234],[x+i*.12,.224,z+.234],col)
   }
 }
 function paving(x1,x2,s){
   let x=(x1+x2)/2,w=x2-x1
   box(x,.122,7.12*s,w,.246,3.82,'#b58b72')
   for(let i=x1;i<x2-.01;i+=1.02){
     let l=Math.min(1.02,x2-i)
     box(i+l/2,.195,5.32*s,l-.012,.166,.23,i%3<1?'#a99d8e':edge)
   }
   for(let u=x1+3;u<x2;u+=17.4)drain(u,5*s)
 }
 function bike(x,z,a,col){
   frame(x,z,a,()=>{
     for(let u of [-.54,.54]){
       for(let i=0;i<16;i++){
         let p=j=>[u+.31*cos(j*pi/8),.61+.31*sin(j*pi/8),0]
         beam(p(i),p(i+1),.025,rubber,5)
         if(i%2===0)beam([u,.61,0],p(i),.007,silver,3)
       }
     }
     const A=[-.55,.61,0],B=[-.18,1.05,0],C=[-.04,.57,0],D=[.37,.97,0]
     for(let [p,q] of [[A,B],[A,C],[B,C],[C,D],[B,D],[D,[.54,.61,0]]])beam(p,q,.026,col,6)
     beam([.54,.61,0],[.31,1.32,0],.024,iron)
     beam([.31,1.32,-.31],[.31,1.32,.31],.032,iron)
     box(-.19,1.12,0,.29,.07,.17,rubber)
     box(.59,1.16,0,.32,.23,.34,'#526063')
   })
 }
 group('芒果树大道 · 步道与围墙')
 frame(195,-33,angle,()=>{
   for(let s of [-1,1]){
     const sections=s===1?[[9,226]]:[[11,118.5],[132,225]]
     for(let [a,b] of sections){
       paving(a,b,s);rail(a,b,9.06*s)
     }
     for(let x=16;x<225;x+=21.6)if(Math.abs(x-125)>8)lantern(x,5.72*s)
     for(let i=0;i<22;i++){
       let x=15+i*9.67
       if(Math.abs(x-125)>6)cone(x,4.06*s)
     }
     for(let x of [46,95,151,198]){
       box(x,.82,7.47*s,.73,1.16,.48,'#425555')
       box(x,1.45,7.47*s,.79,.1,.58,'#374c4c')
       box(x,1.2,7.2*s,.53,.18,.06,'#23363d')
       box(x,.93,7.19*s,.47,.18,.05,'#638e7d')
     }
   }
   for(let x of [21,76,133,182,218]){
     disc(x,2.07,.376,.164,'#4b5050',22)
     ring(x,2.07,.38,.043,.168,'#b0ada3',22)
     for(let r of [.13,.21,.31])ring(x,2.07,r,.014,.17,'#747575',20)
   }
   for(let j=0;j<3;j++)bike(49+2.05*j,7.9,.07,['#dd9b3e','#218f99','#528199'][j])
   for(let j=0;j<5;j++)bike(152+j*.98,-8,.97,['#d6a141','#528b92','#dd9b3e','#828e76','#d7a245'][j])
   group('原外区入口 · 门亭和花灯')
   frame(125,-6,0,()=>{
     box(0,.121,-2,13.4,.2,7.6,'#b8ab98')
     for(let j of [-1,1]){
       let x=j*5.89
       rod(x,1.535,-1.43,.63,2.68,tile,4,.94)
       box(x,2.905,-1.43,1.43,.115,1.43,edge)
       box(x,1.73,-.61,.49,.36,.1,'#658f80')
     }
     lantern(-5.64,-.23)
     retract(5.12,-1.42,16,-1)
     booth(4.75,-5.12,'#ede9d9','#5586a4')
   })
   group('正门 · 减速带')
   speedHump(209.65)
   mainGate(api)
 })
}
export function treePits(api){
  const {group,frame,box}=api
  group('校道 · 树池')
  for(const [x,z,r,kind] of api.trees){
    if(kind!=='main')continue
    frame(x,z,angle,()=>{
      box(0,.246,0,1.33,.034,1.34,'#73543c')
      for(let i of [-1,1]){
        box(i*.718,.276,0,.093,.112,1.51,'#a99580')
        box(0,.276,i*.718,1.47,.112,.093,'#a99580')
      }
    })
  }
}
