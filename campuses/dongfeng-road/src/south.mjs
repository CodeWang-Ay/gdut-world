// The smaller South Campus buildings retain their OSM footprints. The open
// court between No. 1 and No. 2 follows the university photo archive (1972.htm).
import {edge,outline,pi,cos,sin} from './mesh.mjs'
const cream='#f3e8cf',stone='#beae98',tile='#ebdeca',brick='#b85e3e',brown='#7f392a'
const frames='#4e5553',iron='#44585d',glass=['#456675','#61838a','#548087','#719699','#45646c']

export function southBuildings(api){
  const {box,frame,quad,rod,group,keep,prism,label}=api
  const plane=(x,y,z,w,h,c)=>quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c)
  // Outward +Z on every street elevation, and the reverse inside a courtyard.
  function side(p,i,callback,court=false){
    edge(p,i,(x,z,w,a)=>frame(x,z,court?a:a+pi,()=>callback(w)))
  }
  function shell(id,title,h,c,court=[]){
    group(title)
    const p=outline(id)
    keep(p,1.35)
    prism(p,0,h,c,court)
    prism(p,h,h+.18,'#c0b5a7',court)
    for(const ring of [p,...court]){
      for(let i=0;i<ring.length;i++)edge(ring,i,(x,z,w,a)=>{
        box(x,h+.28,z,w+.09,.39,.21,c,a)
        box(x,h+.49,z,w+.15,.082,.31,cream,a)
        box(x,.26,z,w,.46,.15,stone,a)
      })
    }
    return p
  }
  function window(x,y,w,h,seed,sash=frames,z=0){
    plane(x,y,z+.038,w,h,sash)
    plane(x,y,z+.062,w-.13,h-.14,glass[seed%glass.length])
    plane(x,y+.29*h,z+.078,w,.058,sash)
    const n=w>2.1?3:2
    for(let i=1;i<n;i++)plane(x+w*(i/n-.5),y,z+.081,.048,h,sash)
    box(x,y-h*.5,z+.073,w+.13,.087,.244,sash===brown?'#8a503a':cream)
  }
  function condenser(x,y,z=.29){
    box(x,y,z,.88,.58,.37,'#e1dace')
    const face=z+.197
    plane(x-.12,y,face,.484,.438,'#a19d90')
    for(let j=-3;j<=3;j++)plane(x-.12,y+j*.054,face+.008,.44,.021,'#c6baaa')
    plane(x+.315,y+.15,face+.01,.105,.05,'#547895')
    box(x,y-.34,z,.99,.061,.48,'#7c7568')
  }
  function entrance(name,width=5.4,accent='#40635f',porch=1.92){
    const n=width>7?6:4
    for(let j=0;j<3;j++)box(0,.113+j*.122,porch*.5,width+.56-j*.14,.155,porch+.95-.493*j,stone)
    box(0,1.79,.07,width-.4,2.94,.151,frames)
    const w=(width-.58)/n
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*w
      plane(x,1.598,.154,w-.064,2.25,i%2?'#3d6269':'#446f75')
      plane(x,2.98,.155,w-.055,.381,'#62868a')
      plane(x,1.48,.17,w-.045,.124,'#9db3ae')
    }
    for(let s of [-1,1]){
      box(s*.14,1.43,.243,.036,.53,.08,'#d2c9ad')
      box(s*(width/2-.175),1.84,porch-.24,.36,3.08,.36,cream)
      api.indoorPlant(s*(width/2-.86),.44,porch-.42,.92)
    }
    box(0,3.356,porch*.5,width+.41,.196,porch+.24,cream)
    box(0,3.556,porch+.083,width+.42,.48,.189,accent)
    label(0,3.556,porch+.181,Math.min(width-.08,name.length*.52),.471,name,accent,cream)
  }
  function penthouse(x,z,w,d,h,a,c){
    frame(x,z,a,()=>{
      box(0,h+1.37,0,w,2.72,d,c)
      box(0,h+2.79,0,w+.44,.24,d+.44,cream)
      for(let s of [-1,1]){
        box(0,h+1.55,s*(d/2+.041),w*.72,.82,.089,iron)
        for(let j=0;j<4;j++)box(0,h+1.25+j*.188,s*(d/2+.097),w*.78,.073,.085,'#a8aca3')
      }
    })
  }

  // No. 4, the twelve-storey block immediately north of the brick school.
  {
    const h=42.85,p=shell(526804803,'四号楼',h,'#ede8de')
    for(let i=0;i<4;i++)side(p,i,w=>{
      const long=i%2===0,n=long?17:4,bay=(w-.94)/n
      for(let k=0;k<12;k++){
        const y=2.15+k*3.54
        box(0,y-1.306,.137,w,.158,.37,'#d3d4c7')
        for(let j=0;j<n;j++){
          const x=(j-(n-1)/2)*bay
          if(long&&Math.abs(x)<bay*1.42)continue
          window(x,y,bay*.76,2.02,k+j*2,'#879999')
          if(long&&k>0&&(k+j*2)%4===0)condenser(x+.52,y-1.36,.38)
        }
      }
      if(!long)return
      const span=bay*2.38
      box(0,h*.5,.265,span,h,.56,'#416278')
      for(let k=0;k<12;k++)box(0,k*3.54+.73,.598,span,.206,.18,'#729a9d')
      for(let j=-3;j<=3;j++)box(j*span/6,h/2,.644,j%3?.11:.45,h,.248,j%3?'#b4cecc':cream)
      for(let s of [-1,1])box(s*(span/2+1.08),h*.5,.39,1.78,h,.91,'#ead3be')
      box(0,h+.127,.65,span+4.93,.73,1.42,cream)
      if(i===2)frame(0,.79,0,()=>entrance('四号楼',8.8,'#516d74',2.31))
    })
    penthouse(-144,3.73,13,7.8,h,-.095,tile)
  }

  // Continuing Education, with brick piers, deep loggia and timber windows.
  {
    const h=11.66,p=shell(526804804,'三号楼 · 继续教育学院',h,brick)
    for(let i=0;i<4;i++)side(p,i,w=>{
      const long=i%2===0,n=long?12:3,bay=(w-.81)/n,front=i===2
      for(let j=0;j<=n;j++){
        const x=(j-n*.5)*bay
        box(x,h*.5,front?1.65:.19,.56,h,.46,brick)
        if(j===n)continue
        const mid=x+bay/2
        for(let k=0;k<3;k++){
          const y=2.04+k*3.85
          if(front&&k===0&&j%2){
            const u=mid+.89
            box(u,1.74,.062,1.18,3.12,.14,brown)
            for(let h of [.83,2.02])plane(u,h,.142,1,1.02,'#9c4634')
            plane(u,2.945,.14,.992,.552,glass[4])
            box(u+.4,1.4,.205,.145,.053,.107,'#dcb574')
            window(mid-.76,2.01,1.43,2.34,j,brown)
          }else{
            for(let s of [-1,1])window(mid+s*.835,y,1.42,2.35,k+j,brown)
          }
          if(k&&long&&!front&&(j+k)%3!==0)condenser(mid+(j%2?.73:-.79),y-1.51,.42)
        }
        if(front){
          box(mid,4.47,1.66,bay,1.064,.32,brick)
          box(mid,5.03,1.67,bay,.105,.48,'#734539')
          box(mid,8.1,1.65,bay,.68,.35,brick)
          if(j%3!==0){
            box(mid,5.204,1.53,bay-.68,.29,.385,'#997159')
            for(let t=0;t<6;t++)rod(mid+(t-2.5)*.47,5.436,1.515,.239,.35+.17*cos(t*3+j),'#638249',6,.165)
          }
        }
      }
      if(front){
        for(let y of [.216,3.963,7.815,11.578])box(0,y,.93,w,.25,1.99,y<1?'#d1bda7':cream)
        for(let j of [-1,1]){
          const text=j===1?'广东工业大学继续教育学院':'广 东 工 业 大 学'
          const x=j*bay
          box(x,2.11,1.904,.43,2.94,.09,'#f9f5de')
          Array.from(text.replaceAll(' ','')).forEach((ch,k,a)=>label(x,2.1+((a.length-1)/2-k)*2.67/a.length,1.956,.363,2.67/a.length,ch,'#f9f5de','#363738'))
        }
      }
      box(0,h-.03,front?.94:.156,w+.39,.249,front?2.33:.82,cream)
      box(0,h+.145,front?1.99:.467,w+.39,.135,.273,'#7a5d4f')
    })
  }

  // An open, planted court with cantilevered galleries, facing inner rails and
  // end bridges. The fronts remain closed to street-level visitors.
  {
    const h=14.91,a=-.1212,origin=[-164.74,67.19]
    const world=(x,z)=>[origin[0]+cos(a)*x-sin(a)*z,origin[1]+sin(a)*x+cos(a)*z]
    const inner=[[5.58,10.23],[48.7,10.23],[48.7,26.48],[5.58,26.48]].map(p=>world(...p))
    const p=shell(526804805,'一、二号楼 · 建筑与城市规划学院',h,'#ebdfc9',[inner])
    for(let i=0;i<p.length;i++)side(p,i,w=>{
      if(w<4.8)return
      const n=Math.floor(w/3.52),bay=(w-.72)/n
      for(let k=0;k<4;k++){
        const y=2.24+k*3.66
        box(0,y-1.31,.106,w,.158,.31,'#c4ae94')
        for(let j=0;j<n;j++){
          const x=bay*(j-(n-1)/2)
          if(k===0&&[0,6].includes(i)&&Math.abs(x)<4.09)continue
          window(x,y,bay*.73,2.22,j*2+k)
          if(k>0&&(j+k)%5===0)condenser(x+.58,y-1.391,.32)
        }
      }
      if(i===0||i===6){
        for(let j=1;j<n;j++){
          const x=(j-n/2)*bay
          const overDoor=Math.abs(x)<4.04
          box(x,overDoor?9.267:7.39,.322,.33,overDoor?11.05:14.8,.704,'#e2c7aa')
        }
        entrance(i===0?'二号楼 · 建筑与城市规划学院':'一号楼',7.82,'#705444',2.6)
      }
    })
    for(let i=0;i<4;i++)side(inner,i,w=>{
      const n=Math.floor(w/3.66),bay=w/n
      for(let k=0;k<=4;k++){
        const y=.18+3.677*k
        box(0,y,.975,w,.29,2.1,cream)
        if(k>0){
          const span=w-3.9
          for(let j=0;j<4;j++)box(0,y+.38+j*.258,1.95,span,.044,.05,iron)
          for(let j=0;j<n*2;j++)box((j-n)*span/(2*n),y+.587,1.95,.053,1.134,.065,iron)
        }
        if(k===4)continue
        for(let j=0;j<n;j++){
          const x=(j-(n-1)/2)*bay
          window(x-.48,y+2.03,bay*.52,1.81,j+k)
          if(j%2===0)box(x+bay*.305,y+1.317,.05,.944,2.383,.119,'#705141')
        }
      }
    },true)
    frame(...origin,a,()=>{
      box(27,.085,18.35,44,.164,16.33,'#d7c8b0')
      box(25,.274,18.35,28.6,.32,7.1,stone)
      box(25,.455,18.35,28.1,.115,6.6,'#73934b')
      for(let x of [14.1,24.1,35.7]){
        const H=x===24.1?18.1:11.71
        rod(x,H*.5,18.35,.303,H,'#896546',8,.098)
        for(let k=0;k<11;k++){
          const r=3.03-.235*k,y=H*(.26+.072*k)
          const tone=k%2?'#406e4d':'#497b55'
          rod(x,y,18.35,r,1.383,tone,9,.196)
          for(let j=0;j<7;j++){
            const v=j*2*pi/7+k*.88
            const X=x+.826*r*cos(v),Z=18.35+.826*r*sin(v)
            rod(X,y-.47,Z,.373*r,.956,tone,5,.053)
          }
        }
      }
      for(let x of [4.5,48.4])penthouse(x,18.36,5.04,7.54,h,0,tile)
    })
  }

  // Residences, kitchen wing, auxiliary block and the old workshop.
  for(const [id,name,levels,step,col,front] of [
    [526804806,'六号楼',4,3.54,'#c47755',0],
    [526804840,'南苑食堂',2,4.29,'#f2d8ac',0],
    [526804841,'外教宿舍',5,3.21,'#ecd6bd',2],
    [526804801,'职工宿舍',3,3.32,'#eae1c9',2],
    [526804844,'运动场附楼',2,3.28,'#e7ad62',2],
    [524438378,'旧机电厂',2,4.14,'#d8b394',2]
  ]){
    const h=levels*step+.41,p=shell(id,name,h,col)
    const home=name.endsWith('宿舍'),factory=id===524438378,canteen=id===526804840
    for(let i=0;i<p.length;i++)side(p,i,w=>{
      if(w<5)return
      const n=Math.max(1,Math.round(w/(factory?4.25:3.41))),bay=(w-.65)/n
      box(0,h-.028,.208,w+.34,.273,.59,cream)
      for(let j=0;j<n;j++){
        const x=bay*(j-(n-1)/2)
        if(factory||id===526804844)box(x-bay/2,h*.5,.16,.203,h,.332,factory?'#a87359':'#c48f55')
        for(let k=0;k<levels;k++){
          const y=.38+(k+.53)*step
          if(i===front&&!k&&Math.abs(x)<(canteen?5.29:3.56))continue
          window(x,y,bay*(canteen?.839:.675),step*.564,j+k,factory?iron:frames)
          if(home&&i===2&&k){
            box(x,y-1.447,.574,bay,.178,1.244,cream)
            box(x,y-1.057,1.102,bay,.784,.17,col)
            box(x,y-.632,1.102,bay,.073,.233,iron)
            box(x-bay/2,y,.568,.2,step,1.244,cream)
          }else if((home||id===526804806)&&k&&(j+k)%3===1)condenser(x+.287,y-step*.38)
        }
      }
      if(i===front)entrance(name,canteen?8.61:5.91,canteen?'#99462f':'#526d68',canteen?2.66:1.53)
      if(canteen)box(0,4.485,.309,w+.16,.39,.68,'#cb7853')
    })
    if(canteen){
      penthouse(38,-106,7,6,h,.014,'#eabf90')
      for(let j=0;j<4;j++){
        const x=14+j*2.65
        rod(x,h+.985,-109,.413,1.74,'#829595',12)
        rod(x,h+1.944,-109,.723,.36,'#b8c7c0',12,.21)
      }
    }
    if(factory)frame(50.7,37.1,-.185,()=>{
      for(let j=-2;j<=2;j++){
        const x=j*7.83
        box(x,h+.685,0,3.65,1.03,11.26,'#67828b')
        box(x,h+1.22,0,3.94,.16,11.48,cream)
        for(let k=-4;k<=4;k++)box(x,h+.684,k*1.23,3.802,.991,.097,'#abc1bb')
      }
    })
  }
}
