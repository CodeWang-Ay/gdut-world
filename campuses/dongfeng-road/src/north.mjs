// 北苑生活区. Mapped shells and shared walls are kept separate from the
// illustrative elevations. +Z in each façade frame points out of the building.
import {edge,inside,outline,pi,cos,sin} from './mesh.mjs'
import meta from './osm_metadata.json' with {type:'json'}

const ivory='#fffae9', stone='#d6ccbb', dark='#314a4f', steel='#718889'
const brick='#af5944', ivy='#285a50', brass='#eac786', water='#88a6ad'
const glass=['#526d77','#66878c','#759196','#618288','#61767a','#47656a']
const fabrics=['#a9bbbe','#e8e3d3','#c36d61','#e5b555','#85a2b4','#719295']
const dorm='学生宿舍 1–4 栋',west='学生宿舍 5–7 栋',tower='学生公寓 8 栋'
const hall1='北苑一食堂',hall2='北苑二食堂',clinic='校医院门诊部'
const street='环市东路沿街楼',annex='综合楼',staff='教工住宅',gate='生活区入口'

function shells(){
  const list=[]
  for(const id of meta.ways.north_buildings){
    let p=outline(id),name=staff,floors=4+id%3,wall=['#e7c9a7','#e3d8c3','#e4c4ae','#eee1cb'][id%4]
    if(id===526804825){name=street;floors=5;wall='#e8c397'}
    if(id===526804826){
      // The OSM outline includes the taller, stepped northern wing of block 8.
      const cut=[-123.07,-320.87]
      list.push({id,name:tower,p:[...p.slice(0,29),cut,...p.slice(40)],floors:9,wall:'#e6d8c8'})
      p=[...p.slice(28,40),cut]
      name=west;floors=6;wall='#f0cfad'
    }
    if(id>=526804827&&id<=526804829){name=annex;floors=9;wall='#e9d6c2'}
    if(id>=526804830&&id<=526804838){
      name=dorm;floors=id<526804832?8:6;wall=id<526804832?'#efdbce':'#e9c5aa'
    }
    if(id===860894837||id===860894838){
      name=id===860894837?hall1:hall2;floors=2;wall=id===860894837?'#eddfbf':'#efccae'
    }
    if(id===860897606){name=clinic;floors=3;wall='#e8e4d4'}
    if(id===1313631698||id===860897610)floors=8
    list.push({id,name,p,floors,wall})
  }
  return list
}

// Intersect the two dormitory wings with a horizontal plane through the
// pedestrian arcade. This keeps both sides of the passage walkable.
function sliceAt(p,z,side){
  const points=[]
  p.forEach(([u,v],i)=>{
    const [a,b]=p[(i+1)%p.length]
    if((v-z)*side>=0)points.push([u,v])
    if((v-z)*(b-z)<0)points.push([u+(a-u)*(z-v)/(b-v),z])
  })
  return points
}

export function northBuildings(api){
  const {frame,box,quad,rod,beam,tri,poly,local,group,label,keep,block,indoorPlant}=api
  const list=shells(),walls=new Map()
  const key=(p,i)=>[p[i].join(','),p[(i+1)%p.length].join(',')].sort().join('/')
  for(const {p} of list)p.forEach((_,i)=>walls.set(key(p,i),(walls.get(key(p,i))||0)+1))
  // A local random sequence allows planting and the rest of the campus to be
  // regenerated independently of changes to windows or balconies.
  let seed=5624
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const choose=colors=>colors[Math.floor(rand()*colors.length)]
  function pane(x,y,z,w,h,col){
    quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col)
  }
  function sign(x,y,z,w,h,t,bg=ivy,fg=ivory){
    box(x,y,z,w+.1,h+.09,.12,bg)
    label(x,y,z+.067,w,h,t,bg,fg)
  }
  function sash(x,y,w,h,rich){
    pane(x,y,.027,w+.12,h+.12,dark)
    pane(x,y,.055,w,h,choose(glass))
    pane(x,y+.37*h,.066,w,.22*h,rand()>.7?'#96afab':'#83a09e')
    pane(x,y,.094,.053,h,stone)
    if(rich){
      pane(x,y+.251*h,.086,w,.047,ivory)
      for(let s of [-1,1])pane(x+s*w*.5,y,.092,.052,h+.07,ivory)
      if(rand()<.29)pane(x+w*.31,y-h*.119,.077,w*.31,h*.71,choose(fabrics))
    }
  }
  function condenser(x,y,rich){
    box(x,y,.235,.79,.51,.41,'#d4d6c9')
    pane(x+.261,y+.114,.452,.137,.059,'#468c93')
    if(rich){
      const t=i=>[x-.087+.191*cos(i*pi/5),y+.191*sin(i*pi/5),.453]
      for(let i=0;i<10;i++)tri([x-.087,y,.453],t(i),t(i+1),'#455456')
      for(let j=-2;j<=2;j++)pane(x-.087,y+.06*j,.461,.348,.017,stone)
    }else pane(x-.081,y,.45,.4,.32,steel)
  }
  function door(w,h=2.9){
    box(0,h/2+.108,.11,w+.34,h+.16,.26,dark)
    const count=w>4?6:4
    for(let i=0;i<count;i++){
      let x=w*((i+.5)/count-.5)
      pane(x,1.21,.251,w/count-.05,2.16,'#385857')
      pane(x,1.89,.27,w/count-.08,.6,'#507270')
      pane(x,1.19,.27,w/count-.04,.11,'#dbc895')
      pane(x,2.28+(h-2.19)*.5,.27,w/count-.05,h-2.23,'#779692')
      if(i===count/2-1||i===count/2)box(Math.sign(x)*.137,1.26,.337,.05,.76,.062,ivory)
    }
    for(let j=0;j<=count;j++)box((j/count-.5)*w,1.52,.28,.048,h,.064,'#a4ac9f')
  }
  function portal(title,col=ivy,big=false,depth=1.64){
    const w=big?7.5:4.8,d=depth
    block(0,.78,w+.3,1.65)
    const run=title.includes('门诊')?17:title===hall2?13:title===hall1?3.6:title===tower?5:4
    api.lanes.push([[local(0,0),local(0,run)],w*.47])
    // The paving reaches the kerb but should never cover the carriageway.
    box(0,.032,run/2,w+.52,.131,run,'#d9cdb6')
    for(let s of [-1,1])box(s*(w/2+.035),.098,run/2,.119,.013,run,'#b4856b')
    for(let i=2;i<run;i++)box(0,.097,i,w-.05,.008,.021,'#978f81')
    for(let i=0;i<2;i++)box(0,.085+i*.07,.8-i*.205,w+.46-i*.18,.16,1.72-i*.37,stone)
    door(w-.91,big?3:2.71)
    for(let s of [-1,1]){
      box(s*(w*.5-.1),1.56,.28,.35,3.13,.53,col)
      box(s*(w*.5-.12),1.54,d-.36,.16,2.96,.16,dark)
      indoorPlant(s*(w*.5+.44),.09,1.11,1.23)
    }
    box(0,3.15,d*.5,w+.88,.19,d,stone)
    box(0,3.29,d*.47,w+.96,.091,d+.22,dark)
    sign(0,3.1,d+.08,w+.68,big?.83:.66,title,col)
    for(let j=-2;j<=2;j++)box(j*w*.19,3.036,d*.61,.17,.035,.16,'#ffedb9')
  }
  function roof(x,z,l,a,p,H,name){
    if(l<9)return
    frame(x,z,a,()=>{
      const w=Math.min(l*.49,name===staff?5.9:7.2)
      const pts=[-1,1].flatMap(s=>[-6.15,-1.67].map(d=>local(s*w/2,d)))
      if(!pts.every(t=>inside(t,p)))return
      box(0,H+1.08,-3.86,w,2.18,4.12,'#e2d5bf')
      box(0,H+2.25,-3.86,w+.42,.23,4.45,'#f7eedc')
      pane(.42,1.12+H,-1.78,1.17,1.95,'#718989')
      for(let j=-1;j<=1;j++)pane(-.94,1.41+H+j*.14,-1.779,.89,.081,dark)
      if(name===hall1||name===hall2){
        for(let k of [-1,1]){
          box(k*1.61,H+3.02,-3.81,1.45,1.4,1.61,'#9eaead')
          for(let j=0;j<4;j++)pane(k*1.61,H+2.74+j*.23,-2.98,1.28,.12,steel)
          box(k*1.61,H+3.74,-3.81,1.72,.125,1.83,'#d0d8cf')
        }
      }else if(rand()>.23){
        for(let s of [-1,1]){
          rod(s*1.03,H+3.02,-3.79,.78,1.36,water,10)
          for(let y of [2.52,3.29,3.7])rod(s*1.03,H+y,-3.79,.8,.067,stone,10)
        }
      }
      if(l>24&&name!==hall1&&name!==hall2&&rand()>.36){
        const count=Math.min(6,Math.floor((l-13)/3.1))
        for(let i=0;i<count;i++){
          const x=(i%2?-1:1)*(5.12+Math.floor(i/2)*2.48)
          if(![-1.14,1.14].every(s=>[-6.01,-2.23].every(d=>inside(local(x+s,d),p))))continue
          // Solar water heaters on the flat roof, south-facing when possible.
          frame(x,-4,cos(a)<0?pi:0,()=>{
            beam([-1.08,H+1.41,-1.33],[1.08,H+1.41,-1.33],.258,'#ced9db',8)
            for(let side of [-1,1])box(.85*side,H+.7,-1.33,.063,1.39,.09,steel)
            for(let j=0;j<7;j++){
              const a=j*.256-.884,b=a+.234
              quad([a,H+.13,1.13],[b,H+.13,1.13],[b,H+1.38,-1.28],[a,H+1.38,-1.28],'#597588')
            }
          })
        }
      }
    })
  }
  function dining(w,levels,story,name,i){
    const main=name===hall1&&i===6||name===hall2&&i===3
    const col=name===hall1?'#934934':'#246257',n=Math.max(1,Math.round(w/3.75)),dx=(w-.47)/n
    for(let f=0;f<levels;f++){
      const y=f*story
      for(let j=0;j<n;j++){
        const x=(j+.5-n/2)*dx
        sash(x,y+2.04,dx-.28,2.64,true)
        pane(x,y+1.04,.122,dx-.29,.49,'#617570')
        for(let s of [-1,1])pane(x+s*dx*.214,y+2.04,.101,.05,2.6,'#dbcaa8')
      }
      box(0,y+story-.26,.268,w+.12,.35,.71,ivory)
      box(0,y+story-.47,.353,w,.12,.79,col)
      for(let j=0;j<=n;j++)box((j-n/2)*dx,y+story*.5,.26,.205,story-.17,.52,'#f6e6c9')
    }
    if(main){
      const dx=name===hall1?5.29:0
      const width=name===hall1?19.8:10.42
      box(dx,3.734,.724,width,.104,1.628,stone)
      box(dx,3.716,1.54,width+.17,.147,.13,col)
      frame(dx,0,0,()=>portal(name,col,true,name===hall1?2.34:2.58))
      for(let s of [-1,1]){
        if(name===hall1){
          frame(dx+s*6.55,0,0,()=>{
            box(0,1.52,.33,2.94,2.65,.28,'#c8bca3')
            sign(0,2.32,.51,2.74,.64,s<0?'广式点心':'岭南小炒',col)
            sign(0,1.29,.51,2.64,1.31,s<0?'鲜虾饺   ·   糯米鸡\n艇仔粥   ·   蒸肠粉':'白切鸡   ·   叉烧饭\n干炒牛河   ·   云吞面','#f0e0c4','#803e30')
            for(let k=-2;k<=2;k++)indoorPlant(k*.57,.01,.94,.81)
          })
        }
        for(let j=0;j<(name===hall1?4:1);j++){
          const u=dx+s*(4.74+j*1.27)
          if(Math.abs(u)>w/2-.3)continue
          box(u,3.481,1.22,.035,.41,.035,dark)
          rod(u,3.095,1.22,.24,.414,'#bf452b',12,.231)
          for(let h of [2.869,3.319])rod(u,h,1.22,.162,.069,brass,8)
          rod(u,2.738,1.22,.037,.184,'#c9582c',7)
        }
      }
    }
  }
  function elevation(shell,i,w,x,z,a,story,H){
    const {id,name,wall,floors}=shell
    const residential=name===staff,food=name===hall1||name===hall2
    const facade=name===street,medical=name===clinic
    const detail=!residential&&(x>-103||name===tower)
    const main=(id===526804829&&i===0)||(id===526804826&&name===west&&i===1)||
      (id===526804832&&i===7)||(name===tower&&i===31)||(medical&&i===0)
    const porch=(id===526804832||id===526804834)
    const balcony=w>11&&!facade&&!medical&&!food&&name!==west&&(
      (residential&&cos(a)>.61)||(name===annex&&(cos(a)>.5||main))||
      (name===dorm&&(cos(a)>.7||main||i===0&&id===526804830))||name===tower)
    box(0,H+.26,-.015,w+.06,.52,.224,wall)
    box(0,H+.56,0,w+.18,.095,.315,'#f0e8da')
    if(w<1.7)return
    if(food){dining(w,floors,story,name,i);return}
    const n=Math.max(1,Math.round((w-.46)/(facade?4.2:3.57))),dx=(w-.49)/n
    // Two long wings beside the courtyard are lifted one storey here.
    if(!porch)box(0,.365,.043,w,.73,.093,medical?'#6f928b':'#ab9e91')
    const belt=medical?'#4a8b84':facade?'#bb704d':name===tower?'#587a7c':residential?'#e2c9af':brick
    for(let f=porch?1:0;f<floors;f++){
      const y=f*story
      if(w>2.9){
        if(balcony||facade||medical||main){
          box(0,y+story-.095,.33,w,.195,balcony?1.04:.82,ivory)
          if(detail||medical)box(0,y+story-.084,.777,w,.136,.14,belt)
        }else if(w>5.7)box(0,y+story-.075,.09,w,.139,.28,stone)
      }
      const gallery=balcony&&f>0
      if(gallery){
        pane(0,y+1.47,.012,w-.38,2.64,'#5e6261')
        box(0,y+.48,.711,w-.25,.83,.161,wall)
        box(0,y+.949,.714,w-.24,.092,.16,ivory)
        box(0,y+1.284,.72,w-.31,.048,.076,dark)
      }
      for(let k=0;k<n;k++){
        const u=(k+.5-n/2)*dx
        if(!f&&main&&Math.abs(u)<3.1)continue
        if(w<4.65&&name!==tower&&f%2)continue
        const height=gallery?2.28:facade||medical?2.02:1.69
        const width=Math.max(.47,dx*(gallery?.78:facade?.839:w<6?.53:.704))
        sash(u,y+(gallery?1.584:1.77),width,height,detail)
        if(gallery){
          for(let j of [-1,0,1])pane(u+j*dx/3,y+1.12,.727,.033,.34,steel)
          if(detail&&rand()<.32){
            pane(u,y+2.41,.504,width+.13,.032,ivory)
            for(let l of [-1,1]){
              const cloth=choose(fabrics)
              pane(u+l*.39,y+2.106,.511,.471,.58,cloth)
              pane(u+l*.39,y+2.237,.523,.647,.202,cloth)
            }
          }
        }
        if(f&&k%3===f%3&&dx>2.6&&!medical&&w>5.5)condenser(u+dx*.262,y+(gallery?1.37:.496),detail&&f<4)
        if(detail&&!gallery&&width>1.5)box(u,y+1.76-height*.5,.121,width+.21,.097,.27,ivory)
      }
    }
    if(w>4.75&&(main||facade||balcony||medical)){
      const depth=balcony?.73:facade?.445:.254,post=main||facade?.235:.144
      for(let k=0;k<=n;k++){
        const u=(k-n/2)*dx,base=porch||main&&Math.abs(u)<2.82?story:0
        box(u,(H+base)/2,depth*.49,post,H-base,depth,medical||facade?ivory:wall)
      }
    }
    if(detail&&w>8.5){
      box(w/2-.25,H*.5,.247,.131,H,.139,'#aeb8ad')
      if(!porch)for(let j=0;j<floors;j++)box(w/2-.25,j*story+.43,.238,.17,.091,.19,steel)
    }
    if(main){
      if(id===526804832){
        // West-facing edge. +X points south, the opening is slightly north of centre.
        const c=(-278.38-z)/sin(a)
        sign(c,3.43,.86,6.18,.68,'学生宿舍   1 – 4 栋')
      }else if(name===tower)portal(tower,ivy)
      else if(medical)portal('校医院  ·  东风路门诊部','#3c756b')
      else portal(name,brick)
    }
    if(residential&&w>16&&cos(a)>.76){
      box(0,1.468,.22,2.5,2.97,.46,'#a99380')
      pane(0,1.373,.469,1.7,2.56,dark)
      pane(0,1.367,.488,.058,2.48,steel)
      box(0,2.93,.481,3.41,.173,1.02,'#f5eddd')
      const num=meta.tags[id].name
      if(num)sign(1.54,2.18,.27,.82,.473,num)
    }
    if(facade&&i===5){
      box(0,.02,2.171,w,.102,4.39,'#d2c3ad')
      block(0,2.08,w,4.22)
      for(let k=0;k<5;k++){
        frame((k-2)*10.86,0,0,()=>{
          door(8.72)
          const colour=['#3c6c66','#a44335','#9c5335','#45636a','#617f63'][k]
          box(0,3.11,.7,10.69,.205,1.49,stone)
          sign(0,3.11,1.43,10.59,.798,['校 园 便 利 店','文 印 服 务','面 包 坊','图 文 设 计','生 活 服 务'][k],colour)
          for(let j=0;j<21;j++){
            const u=(j-10)*.491,c=j%2?ivory:colour
            quad([u-.245,2.84,.133],[u+.245,2.84,.133],[u+.245,2.48,1.32],[u-.245,2.48,1.32],c)
            pane(u,2.414,1.32,.49,.143,c)
          }
        })
      }
    }
  }

  for(const shell of list){
    const {p,id,name,floors,wall}=shell
    group('北苑 · '+name)
    const story=name===hall1||name===hall2?4.28:name===staff?3.03:name===street?3.81:3.43
    const H=floors*story,porch=id===526804832||id===526804834
    if(porch){
      const center=id===526804832?-278.38:-279.59
      for(let s of [-1,1]){
        const part=sliceAt(p,center+s*3.33,s)
        keep(part,1)
        api.walls(part,0,story,'#cebea9')
        // Narrow windows on both street and courtyard, leaving the arcade clear.
        part.forEach((_,i)=>edge(part,i,(x,z,l,a)=>{
          if(l<6||Math.abs(sin(a))<.83)return
          frame(x,z,a+pi,()=>{
            const n=Math.max(1,Math.round(l/3.82))
            for(let k=0;k<n;k++)sash(((k+.5)/n-.5)*l,1.789,Math.min(2.54,l/n-.5),1.75,true)
          })
        }))
      }
      const x=id===526804832?-24.42:22.34
      for(let k=-1;k<=1;k++)box(x+k*3.5,story-.061,center,.33,.105,2.34,ivory)
      poly(p,story,'#e6d9c4')
    }else keep(p,1.3)
    api.walls(p,porch?story:0,H,wall)
    poly(p,H,'#a5a8a1')
    const clockwise=p.reduce((v,[x,z],i)=>v+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)>0
    let top
    p.forEach((_,i)=>{
      if(walls.get(key(p,i))>1)return
      edge(p,i,(x,z,l,a)=>{
        a+=clockwise?pi:0
        frame(x,z,a,()=>elevation(shell,i,l,x,z,a,story,H))
        if(!top||top[2]<l)top=[x,z,l,a]
      })
    })
    if(top)roof(...top,p,H,name)
  }

  // A few everyday objects at eye level along the main lane. The wheels are
  // flat annuli with open centres rather than cylinders.
  function bikeRack(x,z,a,count){
    frame(x,z,a,()=>{
      block(0,0,count*.76+1,2.22)
      box(0,.042,0,count*.76+1,.132,2.22,'#beaf9c')
      box(0,.364,-.87,count*.76+.05,.064,.071,steel)
      for(let i=0;i<=count;i++){
        const u=(i-count*.5)*.76
        box(u,.255,-.87,.048,.307,.06,steel)
        box(u,.113,0,.044,.012,1.62,ivory)
        if(i===count||i===count-2)continue
        frame(u+.38,.066*sin(i+3),-pi*.5+.082*sin(i*5),()=>{
          const paint=choose(['#daa431','#5b9eaa','#b7584a','#328776','#b5cbd0'])
          for(let s of [-1,1]){
            const point=(j,r)=>[s*.529+cos(j*pi/8)*r,.44+sin(j*pi/8)*r,0]
            for(let j=0;j<16;j++){
              quad(point(j,.328),point(j+1,.328),point(j+1,.285),point(j,.285),'#363e43')
              if(j%2===0)tri(point(j,.289),point(j+.147,.289),point(j,0),steel)
            }
          }
          const hub=[0,.46,0],seat=[-.172,.923,0],front=[.41,.911,0]
          for(const [u,v] of [[[.529,.44,0],front],[front,hub],[hub,seat],[seat,[-.529,.44,0]],[[-.529,.44,0],hub]]){
            beam(u,v,.031,paint,5)
          }
          box(-.176,.954,0,.238,.074,.132,dark)
          box(.406,.972,0,.043,.172,.045,steel)
          box(.406,1.059,0,.042,.044,.535,dark)
          box(.582,.814,0,.259,.179,.285,paint)
          box(.582,.902,0,.212,.012,.255,dark)
        })
      }
    })
  }
  group('北苑 · 单车停放区')
  bikeRack(-31.62,-292.3,pi/2-.024,9)
  bikeRack(-11.3,-323.83,0,8)
  bikeRack(-68.2,-280.93,-.047,8)

  group('北苑 · '+gate)
  frame(-40.61,-205.3,-.025,()=>{
    // Independent roadside piers leave an opening of more than 9 m.
    for(let s of [-1,1]){
      block(s*5.28,0,.94,1.41)
      box(s*5.28,2.411,0,.91,4.82,1.24,'#ba8062')
      box(s*5.28,.39,0,1.08,.78,1.34,'#796a60')
      for(let j=0;j<13;j++)pane(s*5.28,1.13+.239*j,.63,.89,.013,'#8e604e')
      box(s*5.28,4.767,0,1.24,.31,1.61,stone)
      box(s*5.28,2.72,.662,.429,1.45,.122,ivy)
      for(let k of [-1,0,1])box(s*5.28,2.72+k*.275,.728,.27,.041,.067,brass)
      indoorPlant(s*5.44,.1,1.092,1.72)
    }
    box(0,4.52,0,11.69,.34,1.52,'#dfcfb6')
    for(let s of [-1,1])frame(0,0,s<0?pi:0,()=>{
      sign(0,4.45,.787,9.4,1.025,s>0?'广东工业大学   ·   北苑生活区':'北苑   ·   环市东路',ivy,'#ffeac2')
    })
    box(0,5.037,0,11.46,.129,1.924,'#4d6e66')
    box(0,5.14,0,11.76,.105,2.024,steel)
    for(let k=-2;k<=2;k++)box(k*1.82,4.319,0,.293,.074,.58,'#f8e4ae')
  })
}
