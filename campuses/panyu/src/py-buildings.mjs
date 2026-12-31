import {pi,sin,cos} from './mesh.mjs'

const ivory='#f2efe8',stone='#b7afa3',charcoal='#38515b',red='#9e392a',blue='#3f86b4'
const glass=['#446373','#627e8a','#405f6a','#79969c','#66858b','#354f59']
export function buildings(api,place){
 const {box,beam,rod,group,frame,local,label,block,quad,tri,pick,palm,indoorPlant}=api

 function pane(x,y,z,w,h,door=false){
   box(x,y,z,w+.104,h+.127,.093,'#deddd5')
   const cols=Math.max(2,Math.round(w/.92)),dx=w/cols
   for(let i=0;i<cols;i++){
     const u=x+(i+.5-cols*.5)*dx
     box(u,y,z+.057,dx-.044,h,.074,pick(glass))
     box(u,y+.37*h,z+.099,dx-.052,h*.205,.02,'#839796')
     if(door)box(u,y-.178,z+.144,.036,.38,.074,ivory)
   }
   box(x,y+.247*h,z+.109,w,.041,.026,'#cccac5')
   if(!door)box(x,y-h/2-.047,z+.084,w+.24,.106,.211,stone)
 }

 function plant(x,z,y,r,c){
   const [X,Z]=local(x,z)
   api.crowns.push([X,y+r*.45,Z,r,r*.71,'#537d3a',true])
   rod(x,y+.24*r,z,.7*r,.43*r,'#3e6136',9,r)
   rod(x,y+.68*r,z,r,.51*r,'#557e3d',9,.68*r)
   if(!c)return
   for(let k=0;k<22;k++){
     const a=k*2.41,u=r*Math.sqrt((k+1)/23),h=r*(.92-.58*(u/r)**3)
     rod(x+cos(a)*u,y+h,z+sin(a)*u,r*.209,r*.21,k%4?c:'#e6bfcc',6,r*.12)
   }
 }
 // Rectangular wings with inset doors, covered access balconies and perforated rails.
 function wing(w,d,n,{base=.1,storey=3.58,bays=Math.max(2,Math.round(w/3.69)),lane=2.03,rail=charcoal,
        color=ivory,solid=false,open=false,ac=false,low=false}={}){
   block(0,0,w,d)
   const L=d/2,C=w/bays,H=storey*n,Z=L-lane
   const lift=open?storey:0
   box(0,base+(H+lift)/2,-lane/2,w,H-lift,d-lane,color)
   box(0,base-.04,0,w+.22,.19,d+.285,stone)
   box(0,base+H+.183,0,w+.72,.411,d+.81,ivory)
   box(0,base+H+.396,0,w-.14,.044,d-.16,'#aaa9a0')
   for(const side of [-1,1]){
     box(0,base+H+.524,side*L,w+.23,.746,.236,ivory)
     box(side*w*.5,base+H+.524,0,.226,.746,d+.07,ivory)
     if(lane>0)box(side*(w*.5-.112),base+H*.5,L-.5*lane,.224,H,lane,ivory)
     frame(side*w*.5,-lane*.43,-side*pi/2,()=>{
       for(let j=open?1:0;j<n;j++){
         pane(0,base+storey*(j+.54),.03,Math.min(3.35,d*.446),1.51)
         box(0,base+storey*(j+.996),.052,d-lane,.208,.154,'#e3ded5')
       }
     })
   }
   if(lane>0)for(let i=0;i<=bays;i++){
     box(-w/2+C*i,base+H/2,L-.168,.285,H,.367,color)
   }
   for(let j=0;j<n;j++){
     const y=base+j*storey
     if(lane>0){
       box(0,y+.088,L-lane*.5,w+.07,.215,lane+.393,ivory)
       if(j>0){
         box(0,y+.396,L,.72+w,.492,.21,color)
         if(solid)box(0,y+.88,L,w,.738,.21,'#e9e5dc')
         else for(const h of [.683,.846,1.09,1.218])box(0,y+h,L,w,.032,.052,rail)
       }
     }
     for(let i=0;i<bays;i++){
       const x=(i+.5)*C-w/2
       if(lane>0&&j&& !solid)for(const dx of [-C/4,0,C/4])box(x+dx,y+.895,L,.043,.621,.053,rail)
       if(open&&j===0){
         box(x,y+storey*.51,-L+.222,.335,storey,.405,color)
         continue
       }
       const door=i%3===0
       pane(x,y+(door?1.33:1.858),Z+.028,C*(door?.432:.673),door?2.43:1.576,door)
       frame(x,0,pi,()=>{
         pane(0,y+storey*.53,L+.018,C*.684,1.71)
         if(ac&&(i+j)%3!==0){
           box(C*.318,y+.932,L+.225,.794,.49,.42,'#f4efdf')
           for(let l=0;l<4;l++)box(C*.318,y+.77+l*.103,L+.447,.697,.021,.018,'#a7a599')
         }
       })
     }
     box(0,y+storey-.114,-L-.036,w,.256,.192,low?'#c2d1d4':'#dedfdc')
   }
   for(const side of [-1,1]){
     const u=side*w*.327
     box(u,base+H+1.394,-.376,3.52,2.168,3.62,color)
     box(u,base+H+2.522,-.376,3.86,.27,3.958,ivory)
     box(u,base+H+1.365,1.471,1.57,1.868,.111,'#779093')
   }
 }
 function stairs(x,z,n,w,h,d,c){
   for(let i=0;i<n;i++){
     const y=.118+h*(i+1)/n,v=z+(n-i-.5)*d
     box(x,y*.5,v,w,y,d+.004,c)
     box(x,y-.027,v+d*.49,w+.008,.044,.054,ivory)
     if(c==='#ca9077')for(let j=-w/2+.127;j<w/2;j+=.196)box(x+j,y+.004,v,.008,.007,d,'#946557')
   }
 }

 group('教学楼 · 三面白廊')
 place(629,405,.866,()=>{
   const floor=.898
   box(0,.363,0,46,.773,47.7,'#ad8970')
   box(0,.803,0,46,.181,47.7,'#e5bd9e')
   block(0,0,45.8,47.7)
   for(const d of [-1,1])frame(d*17.192,4,d*pi/2,()=>{
     wing(39.9,11.6,3,{base:floor,storey:3.66,lane:2.354,bays:11})
   })
   frame(0,-19.98,0,()=>wing(45.92,8.09,3,{base:floor,open:true,bays:13,lane:1.98}))
   stairs(0,23.85,6,43.1,.78,.42,'#ca9077')
   group('学院牌坊 · 琉璃瓦与砖阶')
   const z=21.18
   for(const [x,w,h] of [[-7.16,4.56,5.26],[0,9.96,7.35],[7.16,4.56,5.26]]){
     box(x,floor+(h+3.879)/2,z,w,h-3.879,.606,'#f7eddb')
     box(x,floor+h+.023,z,w+.156,.116,.777,'#b77046')
     for(let i=0;i<w/.132;i++){
       const u=x-w/2+i*.132
       for(const d of [-1,1])beam([u,floor+h+.106,z+d*.451],[u,floor+h+.21,z],.056,'#d48e53',6)
     }
   }
   for(const x of [-8.974,-4.48,4.48,8.974]){
     box(x,floor+2.426,z,.929,4.852,.676,'#f7eddb')
     box(x,floor+3.397,z+.45,.143,.69,.185,'#544335')
     rod(x,floor+3.42,z+.612,.119,.414,'#d2ba93',6,.17)
     rod(x,floor+3.703,z+.612,.211,.15,'#554638',6,.048)
   }
   for(let i=-3;i<=3;i++)box(i*1.226,floor+6.12,z+.31,.272,.272,.043,'#c0a795')
   box(0,floor+4.49,z+.339,7.73,1.204,.09,'#e8e8e7')
   label(0,floor+4.49,z+.397,7.64,1.14,'廣東工學院番禺隆輝分院','#e7e5e4','#aa7e28')
   for(const d of [-1,1]){
     for(const v of [18,8,-6,-12]){
       palm(...local(d*9.38,v),7.64)
     }
     box(5*d,floor+.16,z+1.16,3.1,.32,1.078,'#d8c0a7')
     for(let i=-4;i<=4;i++)plant(5*d+i*.312,z+1.186,floor+.314,.339,i%2?'#c53d49':'#efb5ce')
     box(d*6.19,floor+.039,1,7.85,.12,28,'#829d52')
     for(let i=-5;i<=5;i++)plant(3.07*d,2.5*i+.53,1,.744,i%4===0?'#ab3982':null)
     for(let i=0;i<5;i++)plant(d*(4.4+i*.97),12.59,1,.916,i%2?'#ec9fc2':'#b22878')
     api.tree(...local(d*6.53,4.17),3.53)
     api.tree(...local(d*5.21,-5.96),3.76)
   }
   box(0,.938,1,3.54,.104,31.48,'#c7b7a6')
   // The memorial stone appears in the SIE prospectus. Its precise spot
   // is unlabelled on the map, so leave it beside the teaching forecourt.
   frame(9.33,30.73,.729,()=>{
     block(0,0,2.51,1.42)
     const outline=[[-1.09,.04],[-.91,1.46],[-.55,1.97],[.12,2.18],[.57,2.11],[.943,1.77],[.85,.81],[.96,.04]]
     const colors=['#bba983','#d8caa6','#dfceab','#d3bc94','#c3ad88','#a18f74','#ac9877','#d4c29c']
     for(let i=0;i<outline.length;i++){
       const [x,y]=outline[i],[u,v]=outline[(i+1)%outline.length]
       const front=[x*.812,.17+y*.841,.47],next=[u*.812,.17+v*.841,.47]
       quad(front,next,[u,v,-.106],[x,y,-.106],colors[i])
       tri(front,next,[.03,1.17,.472],i%3?'#cfbe9b':'#d1c09e')
       tri([x,y,-.106],[u,v,-.106],[.167,1.05,-.871],colors[(i+3)%8])
     }
     label(.021,1.106,.479,.419,1.386,'师\n恩\n如\n山','#cfbe9b','#5e4839')
   })
 })
 group('实验楼 · 图书馆 · 中庭')
 place(463,366,0,()=>{
   block(0,0,85,43.5)
   // Low white courtyard with crimson rails along its upper walkways.
   frame(0,-14.53,0,()=>wing(78.4,12.6,2,{rail:red,bays:19,storey:4.02,lane:2.8}))
   frame(28.15,0,pi/2,()=>wing(18.5,10.53,2,{rail:red,bays:5,storey:4.02}))
   frame(-33.74,0,-pi/2,()=>wing(20.8,13.44,2,{rail:red,bays:5,storey:4.02,open:true}))
   for(const [x,w] of [[-19,36],[21.57,23.8]])frame(x,15.13,pi,()=>wing(w,11.5,2,{rail:red,storey:4.02,lane:2.18}))
   box(4.335,.479,15.15,11.75,.934,11.604,'#c5baab')
   box(4.335,4.8,15.16,11.66,.28,11.574,ivory)
   box(4.335,8.357,15.16,11.90,.55,11.719,ivory)
   for(const u of [-.91,2.63,6.04,9.61]){
     box(u,4.6,20.827,.365,7.72,.541,blue)
     if(u<9) {
       pane(u+1.71,6.57,20.669,3.016,2.87)
       if(u!==2.63)pane(u+1.71,2.792,20.671,3.014,3.407,true)
     }
   }
   box(4.36,4.734,20.967,11,.354,.288,blue)
   label(-2.406,4.222,21.031,.914,3.302,'实\n验\n楼','#efefea','#1172a1')
   stairs(4.33,20.969,6,10.73,.831,.396,'#998d85')
   box(12.325,3.349,20.981,3.784,3.78,.19,'#344152')
   label(12.325,3.48,21.098,3.316,2.15,'国际教育学院\n实验中心','#263d54','#f9eabf')
   for(let i=0;i<5;i++)box(4.335,.82-i*.154,8.883-i*.35,5.35,.177,.362,'#c8baaa')
   box(-2,.103,.092,44,.192,12,'#82a24e')
   for(let i=0;i<7;i++){
     const x=-21+5.876*i
     if(Math.abs(x-4)>2.8)palm(...local(x,-3),7.32)
     plant(x,4.15,.22,1.12,i%2?'#d17788':null)
   }
   frame(-39.7,-3.71,pi/2,()=>{
     box(0,.25,1.5,9.42,.47,7.664,'#daccb4')
     for(const d of [-1,1]){
       box(4.329*d,2.851,2.357,.883,4.867,4.81,'#d9caab')
       box(3.895*d,2.45,2.378,.074,4.1,4.775,'#303b69')
       indoorPlant(2.85*d,.495,1.83,1.59)
     }
     box(0,4.91,2.426,9.53,1.085,4.917,'#e0c9a0')
     box(0,4.401,2.392,7.88,.18,4.93,'#283e71')
     label(0,4.893,4.915,5.7,.983,'图书馆  LIBRARY','#deceaa','#b94923')
     stairs(0,5.33,3,8.6,.372,.31,'#c9bca6')
   })
 })
 group('北侧生活区 · 宿舍')
 for(const [x,z,w,d,n,rot] of [[544,294,65.5,8.7,6,-.036],[270,294,40.9,9.24,5,-.012],
   [153,270,60.1,9.5,8,0],[145,312,40.7,8.8,8,.778],[203,292,14.2,9.4,7,pi*.5]]){
   place(x,z,rot,()=>wing(w,d,n,{lane:1.61,storey:3.05,solid:true,ac:true,color:'#eee9e7'}))
 }
 group('生活服务部 · 教师休息楼')
 for(const [x,z,w,d,n] of [[410,298,38.42,8.25,3],[399,270,25.5,8.24,2],[551,266,58.06,6.1,3]])place(x,z,-.033,()=>wing(w,d,n,{lane:1.37,bays:Math.round(w/3.01),color:'#e3ebe8'}))
 place(450,267,0,()=>{
   block(0,0,18.78,8.24)
   box(0,.33,0,18.58,.61,8.26,stone)
   box(0,.64,0,17.55,.063,7.38,'#6998a4')
 })
 group('学生食堂')
 place(165,299,-pi/2,()=>{
   wing(15.03,12.84,2,{lane:1.47,open:true,storey:3.69})
   label(0,4.132,6.57,5.79,.936,'学生食堂','#9e4234','#f9ead4')
   for(let x=-5;x<=5;x+=3.3)for(let z=-3;z<=4;z+=3.1){
     box(x,.82,z,1.92,.086,.87,ivory)
     box(x,.396,z,.14,.803,.188,charcoal)
     for(const d of [-1,1])box(x,.446,z+.79*d,1.71,.17,.33,'#bc8552')
   }
 })
}
