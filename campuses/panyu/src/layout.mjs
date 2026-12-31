// Zhongcun, Panyu. Control points in the 1039 × 1080 School of International
// Education map. One constant scale from the published area, north arrow up.
import {cos,sin} from './mesh.mjs'
const a=.343, s=.4715
export const entry={x:-44,z:160,a:.46}
const at=(u,v)=>[entry.x+s*((u-551)*cos(a)-(v-839)*sin(a)),entry.z+s*((u-551)*sin(a)+(v-839)*cos(a))]
const map=pts=>pts.map(p=>at(...p))
const gate=(x,z)=>[entry.x+x*cos(entry.a)-z*sin(entry.a),entry.z+x*sin(entry.a)+z*cos(entry.a)]
const fence=map([[356,854],[355,546],[60,254],[824,254],[860,370],[850,441],[805,604],[767,694],[710,761],[639,813],[619,822]])
export const boundary=[gate(-13,23),gate(-99,23),gate(-99,6),...map([[350,850],[349,548],[49,249],[828,249],[866,370],[856,441],[811,606],[773,696],[714,765],[641,818],[629,824]]),gate(34,24),gate(13,24)]
export const groves=[[[188,370],[227,327],[334,323],[353,353],[341,423],[259,425]],[[624,782],[561,817],[570,795],[588,779]],[[744,501],[793,448],[849,376],[806,590],[741,672]],[[366,818],[418,806],[514,805],[523,827],[388,838]]].map(map)
const teachAngle=.866
const teach=(x,z)=>[629+(x*cos(teachAngle)-z*sin(teachAngle))/s,405+(x*sin(teachAngle)+z*cos(teachAngle))/s]
const classFront=teach(0,39)
export const route=[gate(0,18.95),gate(0,0),...map([[564,737],[577,638],[592,510],[577,506],classFront,teach(0,29),teach(0,19),teach(0,10)])]
function place(id,name,u,v,y,x,z,pitch,text){
 const [tx,tz]=at(u,v),[X,Z]=at(x,z)
 return {id,name,target:[tx,y,tz],stop:[X,Z,Math.atan2(X-tx,Z-tz),pitch],text}
}
export const spots=[
 {id:'gate',name:'市广路正门',target:[entry.x,4,entry.z],stop:[...route[0],-entry.a+.092,.164],text:'从市广路进入番禺校区。沿主校道走过运动场和花海，向教学楼前的牌坊前行。'},
 place('arch','学院牌坊',...teach(0,22),4,...classFront,.18,'广东工学院番禺隆辉分院的老牌坊位于教学楼两翼之间。登上砖红色台阶，可从中间穿入庭院。'),
 place('teach','教学楼',629,405,8,...teach(0,14),.17,'教学楼围合出一方绿荫庭院。白色柱廊沿庭院展开，窗外种有棕榈。'),
 place('lab','实验楼',474,402,5,474,429,.14,'蓝色竖线与大玻璃门标出前厅，楼后是围合式绿庭，西侧与图书馆相接。'),
 place('library','图书馆',382,357,5,351,357,.12,'从实验楼西侧的暖色门框进入蓝色门廊。馆藏与阅读空间面向国际教育学院师生。'),
 place('dorm','学生宿舍',546,294,13,516,311,.34,'靠近校园北侧的生活区分布着学生宿舍、教师休息楼和生活服务部。'),
 place('dining','学生食堂',164,296,4,193,322,.14,'沿生活区道路向西，在宿舍旁可到达食堂。'),
 place('field','田径场',448,672,1,521,665,.01,'红色跑道围绕条纹足球场，东侧是看台，西侧延伸出直跑道。'),
 place('basket','篮球场',428,495,2,426,448,.03,'田径场旁三片蓝色篮球场并排展开。主校道另一侧还有两片球场。'),
 place('garden','花海',692,551,2,618,555,.03,'主校道和金山大道西之间，花海与羽毛球场相邻。花带颜色和栽植形式为示意。'),
 place('badminton','羽毛球场',662,666,1,578,667,.01,'从主校道向东看，羽毛球场与南侧篮球场连成一片。'),
 place('tennis','网球场',754,304,1,709,342,.04,'教学楼后方的网球场斜向布置，与临近的活动场地相接。')
]
import {buildings} from './py-buildings.mjs'
import {sports} from './py-sports.mjs'
const cream='#f4eadd',steel='#46565b',rose='#ac493b'
export function layout(api){
 const {group,box,path,rod,tri,quad,lanes,keep,block,frame,poly,rnd,pick}=api
 const place=(x,z,r,fn)=>frame(...at(x,z),a+r,fn)
 group('市广路与林荫校道')
 frame(entry.x,entry.z,entry.a,()=>{
   box(-2.5,.047,-.3,30,.122,10,'#bdb6a9')
   box(-2.5,.051,9,32,.122,26,'#898884')
   box(-32,.046,15.9,124,.12,11.95,'#777d80')
   for(let i=-11;i<4;i++)if(Math.abs(i)>1)box(i*7,.118,16,3.18,.008,.119,'#f7eed3')
   block(-32,15.6,124,12.2)
   block(-2.5,5.7,31,23.1)
   api.tree(...gate(-15.8,-5.5),4.83)
 })
 const avenue=route.slice(1,5)
 path(avenue,10,.112,'#918f87')
 lanes.push([avenue,5])
 for(let i=0;i<avenue.length-1;i++){
   const [x,z]=avenue[i],[X,Z]=avenue[i+1],l=Math.hypot(X-x,Z-z)
   frame(x,z,Math.atan2(X-x,z-Z),()=>{
     // Local +X points across the avenue and −Z points inland.
     for(let j=1.2;j<l-1;j+=5.65)box(0,.123,-j,.117,.009,2.88,'#edbd68')
     for(const side of [-1,1]){
       box(side*4.94,.135,-l/2,.23,.137,l,'#e8dbc4')
       for(let j=2;j<l-2;j+=2.6){
         if((i===0&&j<8)||(i===1&&j<6)||(i===2&&j>l-13)||Math.abs(j-l/2)<3)continue
         const u=4.916*side
         box(u,.717,-j,.155,1.11,.155,rose)
         box(u,1.31,-j,.186,.102,.186,cream)
         for(const h of [.4,.75,1.12])box(u,h,-j-1.3,.084,.086,2.6,h===.75?cream:rose)
       }
       for(let j=11;j<l-6;j+=17){
         const u=side*5.52
         rod(u,1.89,-j,.063,3.78,steel,8,.039)
         rod(u,3.796,-j,.155,.127,steel)
         rod(u,4,-j,.17,.31,'#fff5cd',9,.215)
         rod(u,4.23,-j,.299,.187,steel,10,.027)
       }
     }
   })
 }
 function road(p,w,c='#bfb6a8',h=.1){
   path(p,w,h,c);lanes.push([p,w*.5])
 }
 group('教学区及生活区道路')
 road(map([[593,505],[653,487],[738,448],[764,416],[764,403],[666,312],[393,316],[311,311],[215,319],[177,356]]),5.31)
 road(map([[177,356],[249,422],[322,438],[418,427],[520,427],[550,425],[595,510]]),4.44)
 road(map([[365,315],[359,357],[355,411],[363,425],[385,430]]),4.28)
 road(map([[552,418],[536,419],[475,422],[472,404]]),4.83)
 // Keep the arch approach below both the avenue and the teaching road.
 road(route.slice(4),6,'#d8bdab',.096)
 road(map([[572,531],[570,518],[533,496],[507,456],[487,438],[428,430],[426,465]]),2.2)
 road(map([[575,633],[515,636]]),3.8)
 road(map([[562,735],[617,735],[670,732]]),3.81)
 road(map([[576,630],[623,612],[705,610]]),2.25)
 road(map([[240,314],[252,275],[381,272],[440,280],[581,276]]),2.2)
 group('校园界墙')
 const edges=[gate(-17,0),...fence,gate(12,0)]
 for(let i=1;i<edges.length;i++){
   const [x,z]=edges[i-1],[u,v]=edges[i],L=Math.hypot(u-x,v-z)
   frame(x,z,Math.atan2(v-z,u-x),()=>{
     box(L/2,.32,0,L,.64,.292,'#bfae99')
     for(const h of [.735,1.996])box(L/2,h,0,L,.078,.098,steel)
     const n=Math.ceil(L/.217)
     for(let k=0;k<n;k++)box((k+.5)*L/n,1.357,0,.032,1.47,.034,steel)
     for(let k=0;k<L;k+=5.3){
       box(k,1.068,0,.408,2.136,.397,'#ded0b9')
       box(k,2.168,0,.491,.096,.481,cream)
     }
   })
 }
 group('校道 · 门前铺地')
 for(const [x,z,w,d] of [[358,358,11.5,12.4],[472,429,17.6,10.1]]){
   place(x,z,0,()=>block(0,0,w,d))
 }
 group('花海 · 弧形步道')
 const field=[[613,548],[674,515],[724,504],[763,518],[751,578],[704,607],[634,595],[610,582]]
 keep(map(field));poly(map(field),.034,'#7c9642')
 const bloom=['#cc4e6b','#e27b6f','#f9c251','#eec3d3','#dd729b','#aa6bb7']
 for(let i=0;i<6;i++){
   const strip=[]
   for(let j=0;j<24;j++){
     const u=j/23,x=619+127*u,z=548+i*8.32-29*u+7*sin(6*u)
     strip.push(at(x,z))
     for(let k=0;k<8;k++){
       const [X,Z]=at(x+rnd()*4,z+rnd()*6-3)
       const h=.21+rnd()*.29
       // Fan leaves surround a cluster of five blossoms, with a darker
       // groundcover visible between the individual plants.
       const tint=pick([bloom[i],bloom[i],cream])
       const origin=[X,.084,Z]
       for(let leaf=0;leaf<7;leaf++){
         const a=leaf*2.4+X,bx=X+.27*cos(a),bz=Z+.27*sin(a)
         const edge=s=>[bx+.13*s*sin(a),h*.78,bz-.13*s*cos(a)]
         quad(origin,edge(-1),[X+.48*cos(a),h*.69,Z+.48*sin(a)],edge(1),leaf%2?'#56752e':'#8f9e3d')
       }
       for(let n=0;n<5;n++){
         const t=n*2.4+Z,cx=X+.23*cos(t),cz=Z+.23*sin(t),y=h+.075*sin(X+n)+.1
         const middle=[cx,y,cz]
         tri(origin,[X+.032,.084,Z+.026],middle,'#597435')
         for(let k=0;k<5;k++){
           const a=t+2*Math.PI*k/5
           const pt=(r,dt,dy)=>[cx+r*cos(a+dt),y+dy,cz+r*sin(a+dt)]
           quad(middle,pt(.087,-.71,.015),pt(.136,0,.048),pt(.087,.71,.019),n===2?tint:bloom[i])
         }
         tri([cx-.04,y+.008,cz],[cx+.025,y+.008,cz-.035],[cx+.023,y+.012,cz+.034],'#ffda64')
       }
     }
   }
   path(strip,3.04,.062,'#6c8638');path(strip.map(([x,z])=>[x-.55,z+1.93]),.72,.069,'#e3d4ba')
 }
 buildings(api,place)
 sports(api,place)
}
