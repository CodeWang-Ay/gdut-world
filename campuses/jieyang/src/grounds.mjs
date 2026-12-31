import {lettering} from './gate-lettering.mjs'
import {at,map} from './plan.mjs'
import {cos,sin,pi,edge,offset,easePath,howFar} from './mesh.mjs'

export const promenade=[[669,487],[667,524],[664,572],[652,652],[641,716]]
export const libraryWalk=[[641,716],[690,747],[733,746],[764,723],[793,713],[854,712],[899,716],[943,713]]

export function grounds(api,entry){
  const {group,path,box,poly,keep,lanes,frame,local,beam,rod,tree,block,rnd,quad,tri}=api
  const place=(u,v,a,fn)=>frame(...at(u,v),a,fn)
  // Turf, plazas and pavement are kept below the level of the pedestrian bridges.
  function plot(p,c='#ded8c7',y=.053){
    const q=map(p)
    poly(q,y,c)
    keep(q,.16)
  }
  group('铺地 · 教学区与实验区')
  plot([[640,245],[903,258],[894,482],[640,474]])
  plot([[1030,268],[1196,278],[1227,350],[1222,448],[1026,454]])
  group('校道 · 大学路与科教西路')
  const lamps=[]
  function road(pts,w,style=1,bend=.18,[start=0,end=0]=[]){
    const p=easePath(map(pts),bend,2)
    // The walks and road verges must stay below even the unmarked service roads.
    const y=style===2?.094:style?.092:.09
    lanes.push([p,w*.5+1.5])
    // Round the ends as well as the bends so two roads sharing an endpoint
    // fill the outside of the turn, including the curb.
    function surface(width,height,color){
      path(p,width,height,color)
      for(const pt of [p[0],p.at(-1)])api.disc(...pt,width/2,height,color,24)
    }
    surface(w+3.37,.078,'#dfdaca')
    surface(w+.43,.086,'#f6f3e4')
    surface(w,y,style===2?'#737f86':'#889196')
    if(style){
      // Stop the median and markings short of the intersecting carriageway.
      const marked=p.slice()
      for(const [i,j,d] of [[0,1,start],[p.length-1,p.length-2,end]]){
        if(!d)continue
        const dx=p[j][0]-p[i][0],dz=p[j][1]-p[i][1],t=d/Math.hypot(dx,dz)
        marked[i]=[p[i][0]+t*dx,p[i][1]+t*dz]
      }
      for(const k of [-1,1])path(offset(marked,k*(w/2-.36)),.13,y+.006,'#eceade')
      const offs=style===2?[-w/4,w/4]:[0]
      for(let i=0;i<marked.length-1;i++)edge(marked,i,(x,z,l,a)=>{
        frame(x,z,a,()=>{
          for(let j=-l/2+2;j<l/2-1;j+=6.2)
            for(let t of offs)box(j,y+.009,t,2.71,.005,.124,'#f9f2cc')
          if(style===2&&l>18)box(0,y+.003,0,l,.004,2.8,'#8eaf58')
          if(l>24)for(let j=-l/2+10;j<l/2-2;j+=25.5){
            const dz=w/2+.9
            const [x1,z1]=local(j,dz)
            if(Math.abs(x1-entry.x)<51 && z1<entry.z+8)continue
            lamps.push([x1,z1,a,p])
          }
        })
      })
    }
    return p
  }
  const northwest=[220,17],northeast=[1760,129],southeast=[1655,674]
  const foodEntry=[98,385],westGate=[72,506],exchangeEntry=[61,585],southTurn=[59,675]
  road([northwest,[380,25],[869,51],[994,59],[1141,91],[1276,94],northeast],23.7,2,.095,[12,9])
  // Separate sections leave breaks in the planted median at each entrance.
  road([northwest,[179,158],foodEntry],16,2,.18,[14,7])
  road([foodEntry,[89,408],westGate],16,2,.18,[7,7])
  road([westGate,[61,566],exchangeEntry],16,2,.18,[7,5])
  road([exchangeEntry,southTurn],16,2,.18,[5,6])
  road([northeast,[1698,348],southeast],8,0,.075)
  place(984,63,.065,()=>{
    box(0,.091,0,58,.03,3.61,'#ede6cd')
    box(0,.127,0,57.6,.06,3.16,'#9fae61')
    for(let k=-3;k<=3;k++)tree(...local(k*7.55,0),2.34)
    for(let d of [-48,48]){
      for(let n=-12;n<=12;n++)box(d,.101,n*.89,4.57,.022,.43,'#f6f3e8')
    }
  })
  group('校道 · 教学环路')
  // Keep the long west bend. Its smoothed centreline passes through the
  // dorm junction well before the control point at (288,462).
  const westJunction=[281,436],southwest=[252,673]
  road([foodEntry,[118,393],[288,462],[356,262],[380,228],[502,214],[933,246],[1118,262],[1198,271],[1279,312],[1419,406],[1541,421],[1686,439]],8.6,1,.18,[9,5])
  road([westJunction,[263,590],southwest],8,0)
  road([westGate,[261,584],[450,675],[599,705],[700,760],[834,883],[937,900],[1046,885],[1184,718],[1280,674],[1440,654],southeast],7.6,1,.224,[9,5])
  road([[1549,422],[1540,562],[1527,663]],7.7,1,.18,[5,5])
  road([[1539,568],[1598,574],[1664,610]],6.1,0)
  road([[935,55],[925,230],[916,371],[907,476],[885,505],[743,497],[644,486]],7.95,1,.074,[13,0])
  road([[1037,68],[1026,249],[1009,473]],7.95,1,.056,[13,0])
  // Run between the training hall and the west stand, parallel to the stands.
  road([[1033,136],[1069,142],[1078,113],[1381,135],[1416,139],[1414,185],[1405,339],[1416,397]],5,0)
  road([[1073,130],[1069,257]],4.75,0)
  road([[929,160],[888,158],[879,104],[731,93],[711,144],[653,162],[653,225]],5.22,0)
  road([[1274,311],[1260,368],[1268,418],[1290,454],[1372,494],[1449,503],[1460,517],[1542,527]],4.8,0)
  road([[576,220],[608,241],[658,241],[646,420],[651,487]],4.4,0)
  road([[338,319],[594,333]],4,0)
  road([[305,410],[445,418],[577,414]],4,0)
  road([[482,217],[471,316],[445,380],[430,469]],4.3,0)
  road([westJunction,[319,445],[417,455],[456,501],[535,503],[613,473],[646,486]],4,0)
  road([[623,225],[596,118],[504,96],[413,119],[344,184],[380,233]],3.45,0,.12)
  road([[252,443],[284,368],[319,302],[348,289]],4.3,0)
  // The exchange centre's south facade projects beyond the old driveway.
  road([exchangeEntry,[78,593],[90,613],[230,677],southwest],4.2,0)
  road([southTurn,[154,676],[188,657]],4.2,0)
  // Access between the two teaching blocks and around the public lab.
  const labEntrance=[1212,347]
  road([[1018,358],[1130,364]],4,0)
  road([[1010,455],[1104,461],[1122,455],[1132,342],labEntrance,[1229,351],[1229,433],[1125,427]],4,0,.1)
  road([[1210,278],labEntrance],4,0)
  // Check all intersecting roads, including branches added after the lamp's road.
  for(const [x,z,a,road] of lamps){
    if(lanes.some(([p,w])=>p!==road&&howFar([x,z],p)<w))continue
    frame(x,z,a,()=>{
      rod(0,3.76,0,.097,7.41,'#778984',7,.061)
      beam([0,7.19,0],[0,7.68,-1.33],.058,'#78847d',6)
      box(0,7.67,-1.49,.32,.114,.9,'#ecede2')
    })
  }
  function trail(pts,w=3.2,red=false,s=.23){
    const p=easePath(map(pts),s,2)
    lanes.push([p,w*.5])
    path(p,w+.44,.067,'#f2e7cf')
    path(p,w,red?.073:.07,red?'#cf8271':'#d9cdb2')
    if(red)path(offset(p,w*.37),.1,.075,'#ffeed7')
  }
  group('校道 · 锡坑洋慢行环线')
  trail([[618,221],[578,402],[569,476],[604,453],[653,477],[669,487],...promenade.slice(1)],4.25,true,.12)
  trail(libraryWalk,3.8,true,.12)
  trail([[718,777],[799,709],[943,713],[1032,714],[1106,688],[1188,723]],4.24,true)
  trail([[1125,698],[1174,647],[1181,616],[1269,564],[1284,502],[1245,378],[1224,284]],4.1,true)
  trail([[998,500],[1054,471],[1105,471],[1152,454],[1238,453],[1279,520]],3.28)
  // Continue the lakeside path to the two north-bank gangways. The last
  // half metre of paving sits under the first plank at each landing.
  trail([[1001,499],[1001,554]],2.24,true)
  trail([[830,503],[830,519]],2.24,true)
  trail([[669,490],[627,521],[619,558],[583,561],[544,563],[470,555],[425,517],[396,492],[335,494],[271,522]])
  trail([[264,577],[332,601],[415,637],[566,677],[644,700]])
  trail([[420,660],[447,563],[470,501]])
  trail([[1089,661],[1034,714],[1060,736],[1094,827]])
  trail([[780,834],[817,790],[839,791]])
  trail([[1035,801],[1094,827]])
  trail([[1204,712],[1283,566],[1345,552],[1390,536],[1421,624],[1536,598]])
  trail([[1300,672],[1347,614],[1381,577],[1366,489]])
  trail([[1375,572],[1444,538],[1460,561],[1500,568],[1539,569]])
  trail([[1211,339],[1247,380],[1266,401]])
  trail([[182,147],[221,141],[365,163],[451,178],[538,139],[594,143],[653,170]])
  trail([[420,171],[441,72],[504,66],[577,143],[622,171],[602,220]])
  trail([[387,231],[464,190],[522,202],[612,192]])
  trail([[194,424],[163,461],[132,511],[154,536],[187,551],[224,558],[264,577]])
  trail([[259,554],[267,556]])
  trail([[143,435],[202,455],[275,488]])
  // The slight bends of the central stream and the grass terraces are visible
  // in the photographs taken looking south from the north entrance.
  group('广场 · 中轴草坪与旗台')
  plot([[927,250],[1019,255],[1017,277],[927,271]],'#e9e5d9',.09)
  plot([[904,700],[982,705],[982,724],[903,723]],'#dfd2ba',.103)
  plot([[870,853],[997,858],[996,887],[871,879]],'#ded4bf',.08)
  plot([[928,276],[1015,280],[1003,476],[918,477]],'#9fc35d',.012)
  for(let i=0;i<3;i++){
    path(easePath(map([[931+i*8,321],[937+i*6,366],[959+i*3,390],[923+i*10,455],[931+i*5,483]])),1.45,.027,'#eed7a9')
    path(easePath(map([[967+i*10,321],[985+i*7,381],[970+i*9,458],[979+i*9,478]])),1.45,.027,'#eed7a9')
  }
  trail([[922,275],[938,305],[990,313],[1022,293]])
  trail([[899,487],[927,489]],4)
  trail([[994,489],[997,477],[1015,475],[1061,458]],4)
  for(let k=0;k<6;k++)place(934+k*14.6,263+k*.91,.061,()=>box(0,.093,0,.14,.006,13.1,'#aca492'))
  frame(entry.x,entry.z,entry.a,()=>{
    block(0,0,91,52)
    box(0,.05,6.19,64.7,.1,40.38,'#d8d8d3')
    // The roadway cuts into the middle of the forecourt; the corners return
    // to the two vehicle crossings along short arcs of stainless bollards.
    const lip=[[9.8,26.38],[11,26.69],[14.2,28.02],[15.4,28.23],[26.9,28.23],[28.8,27.9],[30.39,26.96],[31.42,25.62],[32.34,23.4]]
    for(const s of [-1,1]){
      const points=lip.map(([x,z])=>[s*x,z])
      poly([[s*9.8,23.35],...points],.101,'#d8d8d3')
      path(points,.16,.104,'#eeeee9')
      for(let i=0;i<points.length-1;i++)edge(points,i,(x,z,len,a)=>{
        const count=Math.ceil(len/1.23)
        for(let k=0;k<count;k++){
          const u=x+cos(a)*len*(k/count-.5)-s*.18,v=z+sin(a)*len*(k/count-.5)-.26
          rod(u,.398,v,.077,.594,'#849292',9)
          rod(u,.59,v,.081,.053,'#e5d7af',9)
        }
      })
    }
    for(let j=-8;j<=8;j++)box(j*3.76,.103,8,.039,.002,36.5,'#bcbbb6')
    for(let j=-3;j<=6;j++)box(0,.104,j*3.74,64.7,.002,.037,'#bcbbb6')
    block(0,-49.5,64,77)
    box(0,.046,-50,63.7,.092,72,'#b1c972')
    box(0,.047,-50,32.3,.094,72,'#99be51')
    for(const s of [-1,1]){
      const m=s*36.6
      box(m,.048,-26,8.52,.096,105,'#737d85')
      for(let k=-5;k<=5;k++)box(m+.759*k,.106,22.1,.352,.017,3.85,'#f4f0dd')
      for(let k of ends){
        box(m+2.08*k,.106,18.45,3.81,.018,.31,'#f4f0dd')
        box(m+2.08*k,.106,12,.22,.018,3.8,'#f4f0dd')
        for(let t of ends)box(m+2.08*k+.28*t,.107,12+1.37*k,.25,.018,1.19,'#f4f0dd',.56*k*t)
        box(m+4.05*k,.106,-26,.12,.018,91,'#f4f0dd')
      }
      for(let j=0;j<3;j++){
        path([[s*(10.12+j*2.02),-14],[s*16.02,-20.5+j*2.18]],.29,.113,'#ede9d6')
      }
      box(s*17.7,.049,-50,3.65,.098,72,'#e8ddc8')
      box(s*29.8,.049,-50,2.3,.098,72,'#e8ddc8')
      for(let i=0;i<8;i++){
        const z=-18.5-i*8.58
        tree(...local(s*25.6,z),1.75+rnd()*.45)
        tree(...local(s*12.78,z-1),1.36+rnd()*.35)
        box(s*20.5,.31,z,1.51,.52,6,'#7a9a44')
        for(let j=-3;j<=3;j++)rod(s*(20.5+.26*cos(j)),.66,z+j*.85,.44,.38,j%2?'#da6050':'#82a640',5,.21)
      }
      for(let j=0;j<42;j++){
        const x=s*(43.2+3.6*j)
        box(x,1.06,12,.48,2.16,.52,'#f1f1e4')
        box(x+1.8*s,.2,12,3.6,.37,.38,'#dddacc')
        for(let k=1;k<10;k++)box(x+k*s*.36,1.11,12,.053,1.67,.05,'#557077')
        box(x+1.8*s,1.86,12,3.6,.056,.075,'#547075')
      }
    }
    box(0,.052,-86,64,.104,6.25,'#ede8da')
    for(let i=0;i<3;i++)box(0,.18+i*.165,-83,8.3-i*.63,.16,4.2-i*.64,'#b9b8ad')
    rod(0,5.98,-83,.102,11.06,'#adb1b6',12,.063)
    rod(0,11.60,-83,.09,.18,'#eac065',10)
    const flag=(x,y)=>[.584*x,11.41-.584*y-.1*x+.058*cos(x*4),-83+.22*sin(x*3-y*.6)]
    for(let i=0;i<18;i++)quad(flag(i/5,0),flag((i+1)/5,0),flag((i+1)/5,2.4),flag(i/5,2.4),'#d31e1e')
    for(let [x,y,r] of [[.59,.58,.32],[1.19,.22,.093],[1.43,.45,.093],[1.43,.81,.093],[1.2,1.03,.093]]){
      const pt=(a,r)=>{const q=flag(x+r*sin(a),y-r*cos(a));q[2]+=.05;return q}
      for(let i=0;i<5;i++)tri(pt(.4*pi*i,r),pt(.4*pi*i+.797,.395*r),pt(.4*pi*i-.797,.395*r),'#ffde3d')
    }
  })
  group('校道 · 停车区与树池')
  function bays(u,v,a,n,double){
    place(u,v,a,()=>{
      const w=2.55*n
      block(0,0,w+2,double?17.1:10.8)
      box(0,.041,0,w+1.7,.082,double?16.8:10.5,'#979f9d')
      for(const s of double?ends:[-1]){
        const z=s*(double?5.63:2.49)
        for(let k=0;k<=n;k++)box(2.55*(k-n/2),.092,z,.103,.017,5.04,'#e8e9d9')
        box(0,.109,z+s*2.5,w+.11,.038,.13,'#eeeede')
        for(let k=0;k<n;k++)for(let t of ends)box(2.55*(k-n/2+.5)+.67*t,.14,z+1.72*s,.57,.14,.17,'#d1cbad')
      }
    })
  }
  bays(688,189,pi/2+.059,9,true)
  bays(1273,259,.062,22,true)
  bays(1240,126,.063,16,false)
  bays(1330,131,.063,16,false)
  bays(882,870,-1.06,5,false)
  bays(985,872,1.06,5,false)
  bays(336,463,.046,10,false)
  group('西门 · 科教西路题名石')
  place(124,455,pi*.61,()=>{
    block(0,0,46,33)
    box(0,.05,1,41,.1,29,'#d6d1c6')
    for(let i=-13;i<=15;i++)box(0,.105,i,41,.008,.021,'#b4ada3')
    for(let i=-10;i<=10;i++)box(i*2,.106,1,.021,.009,29,'#b4ada3')
    for(const s of ends){
      for(let j=0;j<3;j++)tree(...local(s*16,11-j*10),3.3)
      box(s*15,1.02,-6.1,8,2,.7,'#ccc2b2')
    }
    for(let i=-22;i<=22;i++)rod(i*.5,.74,-6.1,.023,1.42,'#444843',5)
    for(let h of [.25,1.43])box(0,h,-6.1,22,.055,.065,'#424443')

    // The inscription sits on a dressed sloping face within an uneven stone.
    const front=h=>1.04-.13*h
    const outline=[[-4.36,.12],[-4.21,.62],[-3.87,.93],[-3.52,1.75],[-3.07,2.24],
      [-2.25,2.5],[-1.02,2.54],[.17,2.48],[1.36,2.59],[2.68,2.41],[3.16,2.05],
      [3.66,1.29],[3.87,1.22],[4.35,.59],[4.5,.12]]
    const ring=(s,y,z,rough=0)=>outline.map(([x,h],i)=>[x*s,.12+(h-.12)*y,z(h)+rough*sin(i*11)])
    const face=ring(1,1,front),rim=ring(1.099,1.098,()=>.41,.23)
    const back=ring(.95,.98,()=>-.79,.16),heel=ring(.85,.83,()=>-1.13,.17)
    function fan(points,mid,colors){
      points.forEach((p,i)=>tri(p,points[(i+1)%points.length],mid,colors[i%colors.length]))
    }
    fan(face,[0,1.4,front(1.4)],['#b16c37','#b4703b','#b26b35','#af6a35'])
    fan(heel,[0,1,-1.34],['#995930','#915229','#9f6334'])
    for(const [a,b] of [[face,rim],[rim,back],[back,heel]])for(let i=1;i<a.length;i++){
      tri(a[i-1],a[i],b[i],i%2?'#b9743c':'#9a5b33')
      tri(b[i],b[i-1],a[i-1],i%3?'#a85e33':'#bd7c49')
    }
    lettering(api,1.61,front,.883,true)
    api.label(0,.91,front(.91)+.024,4.75,.222,'Guangdong University of Technology','#b16d38','#a52112')
    box(0,.212,0,12.7,.36,4.05,'#465f30')
    for(const s of ends){
      for(let j=-31;j<=31;j++){
        const x=j*.2,z=s*(1.69+.073*cos(15*j))
        rod(x,.42,z,.33,.32+.12*sin(j*3.4),'#355627',6,.219)
        if(j%3===0)rod(x,.61,z+.12,.051,.094,'#c22c38',6,.094)
      }
      box(s*5.54,.358,0,1.64,.51,3.28,'#3a602a')
    }
  })
}
const ends=[-1,1]
