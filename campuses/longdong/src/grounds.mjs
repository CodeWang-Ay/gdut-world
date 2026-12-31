import {pi,TAU,sin,cos,abs,min,max,hypot,round,atan2,arc,offset,edge,easePath,boundary,way,outline,close,inside,howFar} from './mesh.mjs'
import {avenue as mainAvenue} from './street.mjs'
import {roadPlan} from './roads.mjs'
import {sign} from './architecture.mjs'
const white='#fff8e6',pave='#dfd8c7',stone='#e4dfcf',silver='#9aa9ac',pine='#3e7251',ochre='#d9a775',steel='#476370',asphalt='#817e78'
export const lakes=[303272380,303272379,64730].map(k=>easePath(way(k),.19,2).slice(0,-1))
export const waterLevel=-.63
// The north pier crosses the existing diagonal boardwalk. Both rails
// need a matching opening, including the one facing the hill.
export const northDock={x:-102,z:-65,length:8.58,dockHeight:.75}
const northWalk=[[-178,-73],[-159,-82],[-117,-79],[-86,-70],[-73,-53],[-68,-39],[-42,-12],[-14,6],[0,19],[24,19]]
// The rendered walks and their pilings also bound the navigable lake.
export const lakeWalks=[
  [way(64738),3.55],
  [[[-178,-14],[-158,-9],[-141,-5],[-130,8]],4.3,false],
  [northWalk,3.32]
]
export const viewingPlatform=[-150,-9,.39]
const hill=[-19,-123,72,57]
export function height(x,z){
  const [u,v,w,h]=hill
  let r=hypot((x-u)/w,(z-v)/h)
  return r>=1?0:17.8*(.5+.5*cos(pi*r))*(1+.107*sin(x*.13+z*.09))
}
export function grounds(api){
  const {group,frame,local,box,beam,tri,quad,rod,poly,prism,walls,path,ring,disc,block,keep,lanes,rnd,pick,free}=api
  const palms=[],avenue=[]
  group('校界 · 沙盘底座')
  prism(boundary,-12.6,-10.9,'#809991')
  prism(boundary,-10.95,-10.28,'#f2ddac')
  prism(boundary,-10.3,-1.28,'#e4deca')
  walls(boundary,-1.29,-.06,'#98a576')
  poly(boundary,0,'#a1bb76',lakes)
  path(close(boundary),.46,.062,'#eee1bc')
  group('洞平湖与西侧水塘')
  for(let [i,p] of lakes.entries()){
    walls(p,-.76,.05,'#a7a985')
    poly(p,waterLevel,i?'#5caaa5':'#54b3bb')
    path(close(p),2.38,.047,i?'#91ae75':'#d4c5a0')
    path(close(p),.54,.09,'#f1dec0')
    keep(p,.9)
    let X=p.map(([x,z])=>x),Z=p.map(([x,z])=>z)
    for(let k=0;k<(i?110:370);k++){
      let x=min(...X)+rnd()*(max(...X)-min(...X)),z=min(...Z)+rnd()*(max(...Z)-min(...Z))
      if(!inside([x,z],p)||howFar([x,z],close(p))<3)continue
      let c=pick(['#96d5d0','#a5dbd8','#68bdba','#67babb']),w=rnd()*4+.73
      poly([[x-w*.5,z],[x+w*.1,z-.16],[x+w*.5,z-.08],[x,z+.12]],-.58,c)
      if(k%6===0)path([[x-.7,z+.59],[x+.87,z+.49]],.13,-.57,'#b2e4dd')
    }
  }
  group('山顶公园 · 林丘')
  const [u,v,w,h]=hill
  const pt=(i,j)=>{let x=u+w*i/25*cos(j*TAU/72),z=v+h*i/25*sin(j*TAU/72);return [x,.012+height(x,z),z]}
  for(let i=0;i<25;i++)for(let j=0;j<72;j++){
    let c=pick(['#a1b872','#a2b872','#a3ba75','#aabb75'])
    quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),c)
  }
  function hillpath(points,width){
    let p=easePath(points,.22,2),q=[]
    for(let i=0;i<p.length-1;i++)edge(p,i,(x,z,l,a)=>{
      let n=Math.ceil(l/1.08)
      for(let j=0;j<n;j++)q.push([p[i][0]+l*j/n*cos(a),p[i][1]+l*j/n*sin(a)])
    })
    q.push(p.at(-1))
    // Blend the clearance over the triangulated hill into the flat walk.
    // A constant 31 cm lift leaves a step across the road at the trailheads.
    let sides=[offset(q,width/2),offset(q,-width/2)].map(p=>p.map(([x,z])=>{
      const h=height(x,z)
      return [x,h+.11+min(.2,h*.1),z]
    }))
    let [a,b]=sides
    for(let i=1;i<q.length;i++)quad(a[i],a[i-1],b[i-1],b[i],i%3?pave:'#cfbb99')
    lanes.push([q,width*.5+.3])
  }
  hillpath([...way(80937).slice(0,10),[-5,-142],...way(80940).slice(1),[69,-114]],2.86)
  hillpath([[-42,-132],[-52,-151],[-61,-166],[-56,-193]],2.22)
  hillpath([[-15,-120],[-9,-137],[-5,-142],[16,-160],[24,-179]],2.3)
  hillpath([[-66,-123],[-78,-117],[-94,-100]],2.34)
  hillpath([[-13,-73],[-30,-59],[-43,-45]],1.85)
  group('校道 · 芒果树大道')
  const roads=roadPlan()
  for(const {p,width,walk,tree,mark,crossings} of roads){
    path(p,width+2*walk+.66,.058,'#b2b593')
    path(p,width+2*walk,.089,pave)
    path(p,width+.54,.118,'#f5e7ca')
    path(p,width,.155,asphalt)
    // Navigation uses the usable half-width. Only roads have an asphalt width.
    lanes.push([p,width*.5+walk-.6,width])
    if(tree)avenue.push([p,width*.5+walk+1.27,width>9?7.85:10.5])
    if(mark){
      // Break the edge lines where a branch enters the carriageway.
      for(const s of [-1,1]){
        const side=offset(p,s*(width/2-.44))
        let line=[]
        const flush=()=>{path(line,.112,.17,white);line=[]}
        for(let i=1;i<side.length;i++){
          const [x,z]=side[i-1],dx=side[i][0]-x,dz=side[i][1]-z
          const n=Math.ceil(hypot(dx,dz)/.5)
          for(let k=i===1?0:1;k<=n;k++){
            const pt=[x+dx*k/n,z+dz*k/n]
            if(roads.some(r=>r.p!==p&&howFar(pt,r.p)<r.width/2+.15))flush()
            else line.push(pt)
          }
        }
        flush()
      }
      path(p,.134,.174,'#efb148')
    }
    const stripes=Math.floor((width-.5)/.84)
    for(const {point,angle} of crossings)frame(...point,angle,()=>{
      for(let i=0;i<stripes;i++)box(0,.181,(i-(stripes-1)/2)*.84,3.52,.014,.43,white)
    })
  }
  // The broken white lines stop just inside the sliding gate.
  frame(195,-33,atan2(46.82,232.86),()=>{
    for(const s of [-1,1])for(let u=11;u<229;u+=4.25)box(u,.164,3.87*s,1.86,.014,.113,white)
    path([[0,0],[223.8,0]],.134,.174,'#efb148')
  })
  poly([[428,14],[429.5,7.6],[440,3.32],[440,-4],[427,1],[421,9]],.16,asphalt)
  function walk(p,w=2.5){
    // Lay both strips above the sidewalk (.089) and below the kerb (.118).
    path(p,w+.44,.1,'#c4b99d');path(p,w,.11,'#ece1cb');lanes.push([p,w*.5])
  }
  walk([[-164,118],[-151,118],[-152,75]],3)
  walk([[-223,164],[-223,73]],3.65)
  walk([[-271,120],[-306,120]],3.3)
  walk([[-363,-159],[-364,-169],[-371,-169]],2.5)
  walk([[-355,-161],[-355,-152.3]],2.5)
  walk([[-312,-111],[-309,-99],[-305,-99]],2.5)
  walk([[-247,-135],[-247,-119],[-249,-110],[-249,-76]],3.87)
  walk([[-227,-132],[-230,-115],[-208,-102]],3.9)
  walk([[89,-180],[101,-193],[124,-217]],3.4)
  walk([[115,-268],[90,-272],[86,-207],[75,-196]])
  walk([[104,-238],[146,-235],[176,-241]],3.8)
  walk([[34,-9],[17,-32],[4,-43]],3.3)
  walk([[8,-21],[35,-33],[51,-36],[58,-21]],2.4)
  walk([[139,-16],[115,-20],[99,-36]],4.86)
  walk([[111,10],[117,-8],[120,-22]],3.25)
  walk([[111,-7],[117,-10],[127,-18]],7.3)
  walk([[170,-96],[170,-85],[166,-81]],8)
  walk([[237,-34],[216,-37],[200,-42]],3.3)
  walk([[-38,-37],[-56,-47],[-75,-61],[-92,-77],[-144,-90],[-180,-85],[-192,-53]],2.54)
  walk([[-143,73],[-129,56],[-139,18],[-151,4],[-179,3],[-205,10]],3.7)
  walk([[-4,71],[0,63],[26,53],[38,51]],4)
  roundPlaza()
  waterfront()
  gateways()
  group('道路设施 · 路灯与座椅')
  function lamp(x,z,a){
    frame(x,z,a,()=>{
      rod(0,3.38,0,.135,6.76,'#566666',7,.079)
      rod(0,.41,0,.22,.82,'#a9b6ac',8,.17)
      beam([0,6.29,0],[0,6.89,1.75],.076,silver,6)
      box(0,6.86,1.5,.4,.14,1,'#eae0bf')
    })
  }
  for(const {p,width:d} of roads){
    if(d<5.66||d>10)continue
    let count=0
    along(p,30,11,(x,z,a)=>{
      let s=count++%2?-1:1,X=x-sin(a)*(d/2+.54)*s,Z=z+cos(a)*(d/2+.54)*s
      if(roads.some(r=>r.p!==p&&howFar([X,Z],r.p)<r.width/2+.25))return
      if(inside([X,Z],boundary)&&hypot(X-162,Z+46)>35)lamp(X,Z,s===1?a+pi:a)
    })
  }
  for(let i=0;i<9;i++)frame(-99+10*i,68,0,()=>{
    for(let s of [-1,1])box(.87*s,.36,0,.24,.71,.67,steel)
    for(let s of [-1,0,1])box(0,.78,s*.235,2.34,.18,.18,'#ad7349')
    box(0,1.06,.36,2.34,.48,.11,'#97603d')
  })
  group('校园通行 · 车辆')
  function car(x,z,a,col){
    frame(x,z,a,()=>{
      block(0,0,4.5,2)
      box(0,.76,0,4.6,.82,1.95,col);box(.15,1.42,0,2.73,.8,1.82,'#557283');box(.14,1.84,0,2.34,.09,1.76,col)
      box(-2.19,.88,0,.34,.28,1.82,white);box(2.21,.87,0,.25,.3,1.79,'#ce5142')
      for(let i of [-1,1])for(let j of [-1,1])beam([1.46*i,.5,.79*j],[1.46*i,.5,1.04*j],.36,'#43494d',10)
    })
  }
  for(let [x,z,a,c] of [[89,-42.6,-.51,'#faf8ee'],[-184,68.7,3.1,'#4c7d8a'],[-149,-96.4,0,'#eac070'],[-153.2,204,1.51,'#ecede4'],[102.3,-270,-1.4,'#f2efdf']])car(x,z,a,c)
  for(let [x,z,a,n] of [[121,-299,.15,8],[-293,130,.02,5],[199,-74,.21,4],[-206,117,1.57,5]]){
    frame(x,z,a,()=>{
      box(0,.065,0,6.2,.12,2.85*n,asphalt);block(0,0,6.5,3*n)
      for(let i=0;i<=n;i++){
        let d=(i-n/2)*2.85
        box(0,.155,d,5.97,.05,.1,white)
        if(i<n&&rnd()>.24)car(0,d+1.39,0,pick(['#f7f3e9','#54808b','#eed8a1','#6c7277','#c96048']))
      }
    })
  }
  return {palms,avenue}
  function roundPlaza(){
    group('圆形广场 · 铺装与花坛')
    frame(162,-46,-.929,()=>{
      const r=28.42
      block(0,0,59,59)
      disc(0,0,41,.13,'#a99d8e',120)
      ring(0,0,40.63,.33,.158,white,128)
      rod(0,.2,0,r,.4,pave,120)
      ring(0,0,r-.25,.38,.46,'#b19475',112)
      for(let j=0;j<5;j++)rod(0,.44+j*.135,0,22.75-j*.6,.18,white,120)
      disc(0,0,19.67,1.105,'#eadfcf',120)
      for(let i=0;i<3;i++)ring(0,0,[10.46,17.42,19.48][i],.44,1.14,'#807877',108)
      disc(0,0,10.23,1.136,'#897d78',88)
      for(let a of [pi/4,-pi/4])frame(0,0,a,()=>{
        for(let i=-9;i<=9;i+=1.8)box(0,1.164,i,2*Math.sqrt(104-i*i),.025,.24,white)
      })
      for(let j=0;j<10;j++){
        let x=13.33*cos(j*pi/5),z=13.33*sin(j*pi/5)
        for(let i=0;i<5;i++)disc(x,z,3.15-i*.57,1.14+i*.023,['#aaa291','#e7be87','#fffae5','#acc4c4','#ffedc8'][i],36)
      }
      ring(0,0,25.13,1.27,.432,'#92a3a1',120)
      for(let j=0;j<32;j++)frame(0,0,j*TAU/32,()=>{
        box(0,.445,26.92,.89,.048,.89,'#bdafa1');box(0,.478,26.92,.54,.034,.54,white)
      })
      for(let s of [-1,1]){
        for(let i=0;i<4;i++){
          let a=(i-1.5)*.236+(s>0?0:pi)
          let [x,z]=local(23.9*cos(a),23.9*sin(a));palms.push([x,z,11+i%2,.9])
        }
        let a=s>0?0:pi
        for(let [r,w,c,y] of [[24,6,pine,.59],[21.9,1.7,'#90a43a',1.33],[25.95,1.2,'#8da642',1.06]]){
          let q=arc(0,0,r,a-.47,a+.47,28)
          path(q,w,y,c)
          for(let dr of [-w/2,w/2]){
            let p=arc(0,0,r+dr,a-.47,a+.47,28)
            for(let i=1;i<p.length;i++)quad([p[i-1][0],.4,p[i-1][1]],[p[i][0],.4,p[i][1]],[p[i][0],y,p[i][1]],[p[i-1][0],y,p[i-1][1]],'#71933a')
          }
        }
        frame(0,0,s*.38,()=>{
          box(0,.55,23,6.4,.33,5.5,'#e0d5b9')
          box(0,.98,23,6.27,.77,5.34,'#587431')
          for(let j=-5;j<=5;j++){
            for(let k of [-1,1])rod(j*.536,1.253,23+2*k,.587,.49,j%3?'#83a437':'#91aa44',7,.465)
            rod(j*.51,1.366,23,.84,.75,j%3?'#4d7833':'#5f853b',7,.575)
          }
        })
      }
      for(let i=0;i<20;i++){if(i%10===5)continue;let x=26.9*cos(i*pi/10),z=26.9*sin(i*pi/10);rod(x,.8,z,.53,.84,'#d8cca6',9,.84);rod(x,1.42,z,.88,.56,'#749334',9,.56)}
      box(0,.54,25.3,5.35,.28,2.65,'#968e84')
      box(0,.8,25.3,4.64,.28,2.17,stone)
      box(0,.98,25.3,3.88,.13,1.86,'#b1aeaa')
      rod(0,9.04,25.3,.124,16.72,silver,12,.078)
      quad([0,17.16,25.3],[1.7,16.76,25],[1.7,14.82,25],[0,15.19,25.3],'#df3625')
      quad([1.7,16.76,25],[3.12,16.8,25.21],[3.12,14.82,25.21],[1.7,14.82,25],'#f14426')
      // Fold the stars along the same two planes as the flag.
      function star(u,v,r,a){
        function point(j){
          let angle=a+j*pi/5,dx=u+r*cos(angle)*(j%2?.382:1),dy=v-r*sin(angle)*(j%2?.382:1)
          return [dx,17.16-.4*dx/1.7-dy*(1.97-.03*dx/1.7)/2,25.3-.3*dx/1.7+.008]
        }
        for(let k=0;k<10;k++)tri([u,17.16-.4*u/1.7-v*(1.97-.03*u/1.7)/2,25.3-.3*u/1.7+.008],point(k),point(k+1),'#ffed5b')
      }
      star(.5,.5,.3,pi/2)
      for(let [x,y] of [[1,.2],[1.2,.4],[1.2,.7],[1,.9]])star(x,y,.1,atan2(y-.5,.5-x))
      disc(0,25.3,.22,17.44,'#e3bf6d')
      // The two small signs just inside the palm bed, facing the approach.
      frame(14.5,17.9,0,()=>{
        rod(0,2.33,0,.046,3.85,silver,9)
        function medallion(y,r,z,color){
          beam([0,y,z],[0,y,z+.037],r,color,32)
        }
        medallion(3.08,.56,.026,'#bf332e')
        medallion(3.08,.472,.067,white)
        medallion(4.23,.55,.026,'#3356a0')
        const black='#34363d'
        box(-.19,3.08,.12,.075,.56,.04,black)
        for(let i of [-1,0,1])box(.164,3.08+.248*i,.12,.29,.072,.04,black)
        box(.055,3.202,.12,.068,.24,.04,black)
        box(.27,2.958,.12,.068,.24,.04,black)
        for(let j=0;j<3;j++){
          const a=j*TAU/3
          const pt=(t,r)=>[r*cos(a+t),4.23+r*sin(a+t),.085]
          for(let k=0;k<6;k++)beam(pt(.216*k,.297),pt(.216*(k+1),.297),.038,white,5)
          tri(pt(1.66,.3),pt(1.19,.14),pt(1.19,.454),white)
        }
      })
    })
    frame(89,-98,-.929,()=>{
      block(0,46.7,22.8,19)
      box(0,.117,42,16.5,.2,15,'#dfdbcc')
      for(let k=-7;k<=7;k++)box(k*1.08,.22,42,.035,.019,15.1,'#b0aa96')
      for(let k=0;k<13;k++)box(0,.22,35+k*1.13,16.5,.019,.03,'#b0aa96')
      for(let i of [-1,1]){
        box(i*12,.16,42,6.9,.2,12,pave)
        box(i*12,.51,42,6.35,.81,11.3,'#7f9f3c')
        for(let k=-2;k<=2;k++)rod(i*12,1.12,42+k*2,1.08,.8,k%2?'#b56962':'#d5b437',8,.92)
        let [x,z]=local(i*12,38.8);palms.push([x,z,7.3,.68])
      }
      for(let i of [-1,1])for(let j=0;j<3;j++){
        let [x,z]=local(i*13.26,13+6.1*j)
        palms.push([x,z,6+j,.98])
      }
    })
  }
  function waterfront(){
    group('湖滨栈道 · 九曲桥与观景台')
    const half=1.65
    const platform=(p,w,rails=true)=>{
      lanes.push([p,w*.5])
      path(p,w,.74,'#ce9c68')
      for(let s of [-1,1]){
        const side=offset(p,s*(w*.5-.1))
        const section=(start,end)=>edge([start,end],0,(x,z,l,a)=>frame(x,z,a,()=>{
          box(0,.46,0,l+.11,.5,.22,'#9c7047')
          let n=Math.ceil(l/3.5)
          for(let j=0;j<=n;j++){
            let u=l*(j/n-.5)
            if(rails)box(u,1.27,0,.11,1.17,.11,steel)
            if(j%2===0)rod(u,-.14,0,.176,1.54,'#6c5d4a',8)
          }
          for(let h of rails?[1.14,1.49,1.86]:[.87])box(0,h,0,l+.14,.067,.087,steel)
        }))
        for(let i=1;i<side.length;i++){
          const from=side[i-1],to=side[i]
          if(p!==northWalk||from[0]>northDock.x-half||to[0]<northDock.x+half){
            section(from,to)
            continue
          }
          const crossing=x=>[x,from[1]+(to[1]-from[1])*(x-from[0])/(to[0]-from[0])]
          const left=crossing(northDock.x-half),right=crossing(northDock.x+half)
          section(from,left)
          section(right,to)
          // Join the oblique handrails to the straight steps and pier.
          const end=s<0?-78.45:northDock.z-northDock.length+1
          for(const [x,z] of [left,right]){
            if(abs(z-end)<.08)continue
            for(const y of [1.14,1.49,1.76])beam([x,y,z],[x,y,end],.04,steel)
            if(s<0)rod(x,.57,end,.073,2.4,steel)
          }
        }
      }
      for(let i=0;i<p.length-1;i++)edge(p,i,(x,z,l,a)=>frame(x,z,a,()=>{
        for(let j=.52;j<l;j+=.72)box(-l/2+j,.759,0,.044,.021,w*.94,'#b6855d')
      }))
    }
    function landing([x,z],a,w){
      frame(x,z,a,()=>{
        for(let j=0;j<4;j++)box(-1.61+j*.465,.12+.085*j,0,.49,.23+j*.17,w,'#cfac7b')
      })
    }
    landing([-172.91,-65.09],.405,3.55)
    landing([-178,-73],-.43,3.32)
    landing([24,19],pi,3.32)
    landing([-130,8],pi+.81,4.3)
    for(const walk of lakeWalks)platform(...walk)
    // A short staircase connects the pier to the path below the hill.
    // Keep every tread over open water above the walkable water threshold.
    const northX=northDock.x
    block(northX,-77.75,half*2,4.1)
    box(northX,.62,-77,half*2,.22,2.74,'#9c7047')
    for(let i=0;i<11;i++)box(northX,.734,-78.25+i*.25,half*2,.024,.242,'#ce9c68')
    for(let i=0;i<3;i++){
      const y=.27+i*.16,z=-79.55+i*.47
      box(northX,y/2,z,half*2,y,.47,'#cfac7b')
      box(northX,y+.005,z-.2,half*2,.01,.037,white)
    }
    frame(...viewingPlatform,()=>{
      box(0,.21,6,46,.35,17,pave);block(0,6,47,18)
      for(let i=0;i<6;i++)box(0,.51-.15*i,-2.47-.73*i,35-i*1.25,.2,.84,white)
      for(let j=-2;j<=2;j++)for(let i of [2,10]){let [x,z]=local(j*7.84,i);palms.push([x,z,7+rnd()*2,.88])}
    })
    function gazebo(x,z,y){
      frame(x,z,.35,()=>{
        block(0,0,12,12)
        rod(0,y+.13,0,5.56,.62,stone,8)
        for(let i=0;i<8;i++){
          let a=i*pi/4,b=a+pi/4
          rod(4.25*cos(a),y+2.12,4.25*sin(a),.16,4.13,white,8)
          tri([5.65*cos(a),y+4.2,5.65*sin(a)],[5.65*cos(b),y+4.2,5.65*sin(b)],[0,y+6.45,0],i%2?'#dcdcca':'#eee9da')
          beam([5.65*cos(a),y+4.2,5.65*sin(a)],[0,y+6.45,0],.094,white)
        }
      })
    }
    gazebo(-171,5,.2);gazebo(-48,-113,height(-48,-113))
    frame(-346,33,.965,()=>{box(0,.28,0,43,.52,5,pave);block(0,0,45,5)})
  }
  function gateways(){
    mainAvenue(api)
    group('南门与北门')
    function gate(x,z,a,label){
      frame(x,z,a,()=>{
        block(0,0,20,13)
        for(let i of [-1,1]){
          let X=i*5.3
          box(X,1.92,0,1.39,3.84,1.82,'#a54c36')
          box(X,3.9,0,1.55,.15,2,white)
          box(X,2,.95,1.14,3.48,.12,'#7f4532')
          if(label)sign(api,label,X,2,1.04,.78,'#ffd592',true,1.16)
            box(X,1.54,-5,2.82,2.96,3.6,stone)
            box(X,1.98,-5,2.91,1.24,3.68,'#55828c')
            box(X,3.04,-5,3.5,.28,4.21,white)
          rod(i*2.3,.62,-2,.13,1.1,silver)
        }
      })
    }
    gate(-87,302,-.59,'南门')
    gate(119,-345,pi+.18,'北门')
  }
}
export function along(p,step,initial,cb){
  let d=initial
  for(let i=0;i<p.length-1;i++)edge(p,i,(x,z,l,a)=>{
    while(d<l){cb(p[i][0]+d*cos(a),p[i][1]+d*sin(a),a);d+=step}
    d-=l
  })
}
