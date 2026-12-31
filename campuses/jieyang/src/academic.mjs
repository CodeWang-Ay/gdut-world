// Plan coordinates follow the university's raster map. The facade layouts,
// window depths and floor heights are estimates from the GDUT photo archive.
import {at, map} from './plan.mjs'

const angle=.061, pi=Math.PI, B=4.7, level=4.2, H=B+3*level
const white='#f0ede9', cap='#fcfaf5', stone='#665f5e', concrete='#c6c0b6'
const rail='#454951', dark='#413f42', glass=['#577798','#4f6c81','#42617c','#6587a4','#4a5f77']
const signs='#1f5057', paving='#ddd5c6', two=[-1,1]
function rect(x,z,w,d){
  return [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
}
export function academic(api){
  const {group,box,quad,poly,prism,block,label,frame,local,rod,path}=api
  function plant(x,z,r){api.tree(...local(x,z),r)}
  function panel(x,y,z,w,h,c){
    quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c)
  }
  function panes(x,y,z,w,h,i){
    panel(x,y,z,w,h,dark)
    panel(x,y,z+.017,w-.13,h-.14,glass[i%glass.length])
    panel(x,y,z+.03,.051,h,rail)
    panel(x,y+h*.24,z+.032,w,.054,rail)
  }
  function roof(x,z,w,d,y){
    box(x,y-.16,z,w,.32,d,concrete)
    for(const s of two){
      box(x,y+.32,z+s*(d/2-.11),w,.65,.22,white)
      box(x+s*(w/2-.11),y+.32,z,.22,.65,d-.44,white)
    }
  }
  function inscription(x,y,z,name){
    box(x,y,z,5.15,.85,.12,signs)
    label(x,y,z+.074,5,.79,name,signs,'#fff7e7')
  }
  // Horizontal gallery rails, deep vertical sunscreen blades and recessed windows.
  function grid(x,w,narrow=false,bays){
    const n=bays??Math.max(1,Math.round(w/(narrow?1.56:3.08))),unit=w/n
    for(let i=0;i<n;i++){
      let u=x-w/2+unit*(i+.5)
      for(let k=0;k<3;k++){
        const y=B+level*k
        panes(u,y+2.05,.024,unit*(narrow?.81:.70),2.97,i*3+k)
        if(narrow){
          panel(u,y+.84,.91,unit-.12,1.43,'#535e6a')
          for(let j=1;j<=6;j++)panel(u,y+.17+j*.22,.93,unit-.12,.057,'#899299')
        }
      }
    }
    for(let k=0;k<3;k++){
      const y=B+level*k
      box(x,y+.06,.52,w,.24,1.12,white)
      if(!narrow){
        for(let j=1;j<=5;j++)panel(x,y+.20*j+.1,.88,w,.048,rail)
        for(let j=0;j<n;j++)panel(x-w/2+(j+.5)*unit,y+.64,.879,.047,1,rail)
        panel(x,y+.6,.86,w,.88,'#70757c')
      }
    }
    for(let i=0;i<=n;i++)box(x-w/2+i*unit,B+(H-B)/2,.58,narrow?.16:.35,H-B,1.15,white)
  }
  // On the classroom side of the court, long ribbon windows replace the fins.
  function ribbon(w){
    const n=Math.round(w/5.2),span=w/n
    for(let k=0;k<3;k++){
      const y=B+k*level
      box(0,y+.74,.39,w,1.58,.85,white)
      box(0,y+3.78,.39,w,.85,.85,white)
      for(let i=0;i<n;i++){
        const u=-w/2+(i+.5)*span
        for(let s of two)panes(u+s*span*.23,y+2.43,.038,span*.46,1.96,i+k)
        box(u-span/2,y+2.43,.37,.38,1.93,.82,white)
      }
    }
  }
  function classroomBay(x){
    const w=16.4,y=B+level*1.5,rust='#864f3b'
    box(x,y,1.19,w,level,.18,stone)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
      panes(x+i*5.17+j*1.59,y+.52,1.29,1.59,2.46,4+i+j)
    box(x,y-1.16,1.57,w-.68,1.28,.71,white)
    for(let s of two){
      box(x,y+s*2,1.85,w,.47,1.58,rust)
      box(x+s*(w/2-.26),y,1.85,.51,3.57,1.58,rust)
      box(x+s*2.59,y+.48,1.61,.38,2.53,.78,white)
    }
  }
  // Laboratory 2 has a fully glazed bay, unlike the recessed teaching galleries.
  function bay(x,w,colour){
    box(x,B+6.4,1.45,w,4.45,1.6,colour)
    const n=Math.round(w/1.65),dx=(w-1.15)/n
    for(let i=0;i<n;i++)panes(x+(i-(n-1)/2)*dx,B+6.4,2.275,dx,3.33,i)
    for(let s of two)box(x,B+6.4+2*s,2.24,w,.48,.71,colour)
  }
  function stairCore(x,w){
    box(x,H/2+.15,1.22,w,H+.3,2.4,stone)
    for(let k=0;k<3;k++)for(let s of two)
      panes(x+s*w*.21,B+level*k+2.2,2.45,w*.31,1.07,k)
  }
  function openStair(){
    block(0,3,12,6)
    box(0,H*.5,.82,12,H,1.68,stone)
    for(let k=0;k<3;k++){
      const y0=[.12,B,B+level][k], rise=(B+k*level-y0)/2
      for(let j=0;j<2;j++){
        let s=j===0?1:-1,y=y0+j*rise,z=2.7+j*1.98
        for(let i=0;i<14;i++){
          box(s*(-3.5+(i+.5)*.5),y+(i+1)*rise/14-.16,z,.504,.32,1.87,concrete)
        }
        for(let side of two){
          const h=z+side*.97
          quad([-3.5*s,y-.42,h],[3.5*s,y+rise-.42,h],[3.5*s,y+rise+1,h],[-3.5*s,y+1,h],white)
          api.beam([-3.5*s,y+1,h],[3.5*s,y+rise+1,h],.063,cap,5)
        }
        box(s*4.7,y+rise-.16,3.68,2.4,.32,4.05,white)
        box(s*4.7,y+rise+.47,5.65,2.4,1.05,.17,white)
        box(s*5.84,y+rise+.47,3.7,.17,1.05,4.04,white)
      }
    }
    box(0,H-.33,3.04,12.3,.72,6.1,white)
  }
  function entryLights(depth,gap){
    for(let s of two){
      for(let i=0;i<3;i++){
        const z=-depth*(i+.5)/3
        box(s*1.9,B-.59,z,1.11,.088,.32,'#fff8d7')
      }
      box(s*(gap*.5-.5),.113,-depth*.5,.22,.026,depth+4,'#afa598')
      box(s*(gap*.5-.45),1.7,.0,.24,.57,.24,rail)
      box(s*(gap*.5-.45),1.7,.134,.19,.38,.08,'#fff5c8')
    }
  }
  // Laboratory 1's north entrance occupies a full-height grid break with
  // a continuous roof above. Its dark shaft borders the opening on the west.
  function northLab(w,d){
    const slot=-w*.24,core=-w*.09,end=-.65
    for(const [from,to] of [[-w/2,slot],[core,w/2]]){
      const x=(from+to)/2,span=to-from
      box(x,(H+B)/2,-d/2,span,H-B,d,'#dfd9cd')
      box(x,B-.14,-d/2,span,.82,d+2.4,white)
      frame(0,-d,pi,()=>grid(-x,span))
    }
    grid((-w/2+slot)/2,w/2+slot,false,6)
    grid((end+w/2)/2,w/2-end,false,11)
    box((core+end)/2,(B+H)/2,.23,end-core,H-B,.69,dark)
    for(const x of [core+.23,end-.23])box(x,(B+H)/2,.84,.45,H-B,.72,stone)
    for(let k=0;k<3;k++){
      const y=B+k*level
      panes((core+end)/2,y+2.09,.59,end-core-1.3,3.34,k+2)
      box((core+end)/2,y+.28,.85,end-core,.62,.82,stone)
      frame(slot,-d/2,-pi/2,()=>panes(0,y+2.08,.029,4.6,2.68,k))
    }
    for(let z of [-d+.62,-d/2,-.46])box(core+.4,2.27,z,.75,4.54,.77,stone)
  }
  // The two layers of the facade have distinct footprints. Each wing has
  // a covered walk at ground level which opens into the landscaped court.
  function wing(w,d,style,name,insideRibbon=false){
    const gap=style==='main'?10:7.6
    block(0,-d/2,w,d)
    if(style==='east')northLab(w,d)
    else {
      box(0,(H+B)/2,-d/2,w,H-B,d,'#dfd9cd')
      box(0,B-.14,-d/2,w+.02,.82,d+2.4,white)
      frame(0,-d,pi,()=>insideRibbon?ribbon(w):grid(0,w))
    }
    box(0,H-.18,-d/2,w+.02,.45,d+2.46,cap)
    box(0,H+.33,1.04,w,.68,.33,white)
    box(0,H+.33,-d-1.03,w,.68,.33,white)
    poly(rect(0,-d/2,w-.05,d+1.7),H+.069,concrete)
    for(let s of two){
      const edge=style==='east'&&s<0?w*.24:gap/2
      const span=w/2-edge,x=s*(span/2+edge)
      box(x,B*.5,-d/2,span,B,d-.64,stone)
      for(let i=0,n=Math.round(span/3.25);i<n;i++){
        const u=s*(edge+(i+.5)*span/n)
        panes(u,2.27,-.29,span/n*.72,3.43,i)
        if((i+(s>0?2:0))%4===1){
          const r=span/n*.32
          quad([u-r,.69,-.021],[u+r,.69,-.021],[u+r,1.94,-.24],[u-r,1.94,-.24],'#587c9c')
          panel(u,1.96,-.237,r*2,.071,rail)
        }
        frame(u,-d+.309,pi,()=>panes(0,2.35,.035,span/n*.69,3.06,i+1))
      }
      for(let z of [-d+.6,-d/2,-.42])box(s*(edge-.44),2.29,z,.63,4.58,.65,stone)
      frame(s*edge,-d/2,s*pi/2,()=>{
        for(let i=0;i<4;i++)panes((i-1.5)*1.06,1.86,.03,1.06,3.46,i)
        box(0,1.13,.1,4.3,.07,.1,'#afbcbe')
      })
    }
    if(name){
      inscription(0,B-.15,1.3,name)
      entryLights(d,gap)
    }
    if(style==='east')return
    if(style==='main'){
      const core=w*.21,c=-w*.315
      grid(-w*.46,w*.08)
      grid(w*.1625,w*.675)
      stairCore(c,core)
      for(let s of two){
        for(let i=0;i<4;i++)panes(s*(gap*.5+1.19+i*1.62),2.19,-.19,1.62,4.13,i)
        for(let i=0;i<3;i++){
          box(s*(gap*.5+3.7),.123+i*.07,3.16-i*.71,6.51,.15+i*.14,.71,concrete)
        }
        box(s*(gap*.5+3.7),.28,.58,6.51,.4,1.66,concrete)
      }
    }else if(['school','school2','public'].includes(style)){
      grid(0,w-4,true)
      for(let s of two)box(s*(w/2-1),B+(H-B)/2,.6,2,H-B,1.2,white)
      if(style!=='public')classroomBay((style==='school2'?1:-1)*w*.237)
    }else if(style==='lab'){
      grid(-w*.105,w*.79)
      for(let i=0;i<4;i++)for(let k=0;k<3;k++)
        panes(w*.49-i*w*.049,B+2+level*k,.05,1.04,2.13,k)
      bay(-w*.18,17,'#4e4a4a')
      box(w*.337,3.73,1.48,6.6,.36,3.84,'#584e48')
      for(let s of two)box(w*.337+s*3.12,1.94,1.46,.34,3.75,3.84,'#584e48')
      for(let i=-1;i<=1;i++)panes(w*.337+i*1.7,1.82,-.11,1.7,3.41,i+1)
    }else if(style==='end'){
      grid(0,w*.68)
      for(let s of two)box(s*w*.421,B+(H-B)/2,.55,w*.158,H-B,1.1,white)
    }else grid(0,w)
  }
  function machines(w,d,lab){
    for(let s of two){
      let x=s*(w/2-9.5),z=s*(d/2-6.2)
      box(x,H+1.27,z,7,2.48,4.25,white)
      box(x,H+2.62,z,7.36,.28,4.56,cap)
      for(let j=0;j<2;j++)panes(x-1.52+3*j,H+1.29,z+2.14,1.56,1.25,j)
      for(let i=0;i<7;i++){
        let u=(i-3)*4.8
        box(u,H+.4,z-2.4,.81,.69,.83,'#c2c1b6')
        box(u,H+.76,z-2.4,.9,.08,.9,white)
        rod(u,H+.2,z,.075,1.39,concrete,5)
      }
      if(lab){
        // The two equipment banks share the north roof, on either side of the ducts.
        const u=s>0?w*.416:-w*.08,v=-d/2+7
        box(u+4,H+.43,v,1.32,.69,11.8,'#979992')
        for(let j=-1;j<=1;j++){
          const z=v+3.73*j
          box(u-4.55,H+.72,z,2,1.34,2.04,'#2b74bb')
          box(u-4.55,H+1.43,z,2.08,.16,2.13,'#538dc2')
          box(u+1,H+.52,z,6.64,.48,.63,'#bdc4c1')
          for(let t of two){
            const x=u+1.38*t
            rod(x,H+.96,z,1.04,1.85,'#32837f',8,1.25)
            rod(x,H+1.96,z,1.25,.19,'#73b3a7',8)
            rod(x,H+2.1,z,.83,.12,'#c3d8d1',8)
          }
        }
      }
    }
  }
  function bench(x,z){
    for(let s of two)box(x+s*.76,.29,z,.24,.41,.53,'#aa9986')
    for(let i=-1;i<=1;i++)box(x,.54,z+i*.19,2.23,.095,.17,'#986545')
  }
  function court(w,d,offsetEntry){
    for(let s of two)for(let t of two){
      // Keep the path from Laboratory 1's offset north portal free of trees and benches.
      const inset=offsetEntry&&s>0&&t<0?8:0
      const x=s*w/4-inset/2,z=t*d/4,l=w/2-4-inset,h=d/2-4
      prism(rect(x,z,l,h),.08,.26,'#aca698')
      poly(rect(x,z,l-.34,h-.34),.27,(s===t?'#8ca85e':'#95ae62'))
      plant(x,z,Math.min(3.5,h*.48))
      bench(x,z-t*(h*.5+.58))
      for(let k=0;k<4;k++)rod(x+(k-1.5)*1.12,.56,z+t*(h/2-.57),.56,.63,'#63804a',7,.39)
    }
  }
  function glazedCorner(width){
    box(0,B*.5,.2,width-.6,B,.45,stone)
    for(let i=0;i<5;i++)panes((i-2)*width*.18,2.2,.45,width*.145,3.58,i)
    box(0,B-.19,.58,width,.73,1.18,white)
    grid(0,width-.32)
    box(0,H+.18,.58,width,.97,1.25,white)
  }
  function courtyardBuilding(name,u,v,w,d,a,b,type){
    group(name)
    frame(...at(u,v),angle,()=>{
      poly(rect(0,0,w+6,d+6),.098,paving)
      const classrooms=['school','school2','public'].includes(type)
      const south=type==='school2'||type==='public'?'school2':type==='school'?'public':'grid'
      frame(0,-d/2,pi,()=>wing(w,a,type,null,classrooms))
      frame(0,d/2,0,()=>wing(w,a,south,name,classrooms))
      frame(-w/2,0,pi/2,()=>wing(d-2*a,b,type==='lab'?'grid':'end',null,classrooms))
      frame(w/2,0,-pi/2,()=>wing(d-2*a,b,type==='east'?'main':'grid',['lab','east'].includes(type)?name:null,classrooms))
      for(let s of two)for(let t of two){
        frame(-s*w/2,t*(d-a)/2,s*pi/2,()=>{
          if(classrooms&&s===1&&(t===-1||type!=='school'))openStair()
          else if(type==='lab'&&s===1&&t===-1){
            // Solid west gable with a narrow recessed landing at the south edge.
            box(0,B/2,.27,a-.6,B,.58,stone)
            box(-1.54,(H+B)/2,.55,a-3.08,H-B,1.17,white)
            panel(a/2-1.54,(H+B)/2,.019,3.08,H-B,stone)
            for(let k=0;k<3;k++)box(a/2-1.54,B+k*level+.41,.39,3.08,.83,.83,white)
            box(0,H+.21,.58,a,.94,1.28,white)
          }
          else if((type==='east'&&s===-1)||(type==='grid'&&s===-t))glazedCorner(a)
          else {
            box(0,B/2,.27,a-.6,B,.58,stone)
            box(0,(B+H)/2,.56,a,H-B,1.16,white)
            for(let i=-1;i<=1;i++)for(let k=0;k<3;k++)
              panes(i*a*.23,B+2+level*k,1.17,a*.13,2.35,i+2*k+1)
            box(0,H+.21,.58,a,.94,1.28,white)
          }
        })
      }
      machines(w,d,type==='lab')
      // Narrow stone bands break up the paving below the overhang.
      for(let s of two){
        for(let i=0;i<2;i++){
          const u=1.41+i*.91
          poly(rect(0,s*(d/2+u),w+2*u,.092),.11,'#bdb4a5')
          poly(rect(s*(w/2+u),0,.092,d+2*u-.092),.11,'#bdb4a5')
        }
      }
      if(type==='east')poly(rect(w*.165,-d/4-6,w*.09,d/2+12),.114,'#d2c9ba')
      court(w-2*b-3,d-2*a-3,type==='east')
    })
  }

  courtyardBuilding('教学1号楼',1080,312,54,49,12,10,'school')
  courtyardBuilding('教学2号楼',1074,414,54,43,12,10,'school2')
  courtyardBuilding('公共实验楼',1183,389,54,49,11,10,'public')
  courtyardBuilding('实验1号楼',847,314,71,63,16,14,'east')
  courtyardBuilding('实验2号楼',713,311,72,69,16,15,'lab')
  courtyardBuilding('实验3号楼',707,434,69,50,13,12,'grid')

  group('阶梯讲堂')
  frame(...at(1170,312),angle,()=>{
    const w=29,d=20
    block(0,0,w,d)
    poly(rect(0,0,w+9,d+9),.1,paving)
    box(0,3.56,0,w,7.06,d,'#d1c7b6')
    roof(0,0,w+.8,d+.8,7.7)
    for(let s of two)for(let k=0;k<2;k++){
      let width=k?w:d
      frame(k?0:-s*w/2,k?s*d/2:0,k?(s===1?0:pi):s*pi/2,()=>{
        const n=k?10:7
        for(let i=0;i<n;i++)panes(width*((i+.5)/n-.5),2.48,.024,width/n-.21,4.13,i)
        for(let i=0;i<=n;i++)box(width*(i/n-.5),2.48,2.48,.38,4.91,.47,white)
      })
    }
    box(0,5.12,0,w+5.7,.49,d+5.7,white)
    box(0,5.43,0,w+5.76,.14,d+5.76,'#c1ad89')
    frame(-w/2-2.92,4.44,pi/2,()=>inscription(0,5.05,0,'阶梯讲堂'))
    // Covered link from the teaching block. Columns flank the cross path.
    box(-28,4.94,-3.1,22,.47,4.6,white)
    for(let x of [-18,-24,-31,-37])for(let s of two)box(x,2.39,-3.1+2*s,.38,4.74,.38,white)
  })

  group('会议中心')
  frame(...at(845,438),angle,()=>{
    poly(rect(0,0,54,56),.107,paving)
    block(0,11.8,45,24)
    block(0,-20,47,9)
    block(-20,-8,6,16)
    block(18,-8,10,16)
    box(0,2.24,10.7,40,4.43,21.7,stone)
    box(0,7.77,11.8,45,6.94,24,white)
    roof(0,11.8,45.4,24.4,11.4)
    // The north facade overlooks the small court between the two wings.
    frame(0,-.2,pi,()=>{
      for(let i=0;i<14;i++)panes(1.5+(i-6.5)*1.68,7.75,.04,1.68,3.88,i)
      for(let i=0;i<4;i++)panes(-19.6+2.36*i,7.75,.04,.97,1.44,i)
      for(let i=0;i<3;i++)panes(15.15+2.36*i,7.75,.04,.97,1.44,i)
    })
    for(let i=0;i<18;i++){
      panes((i-8.5)*2.15,2.28,21.59,2.15,4.09,i)
      panes((i-8.5)*1.72,7.64,23.84,1.72,4.05,i)
    }
    box(0,3.75,22.39,8.91,.21,2.41,concrete)
    for(let i=-2;i<=2;i++){
      panes(i*1.42,1.93,21.74,1.42,3.33,i+2)
      box(i*1.42+.53,1.47,21.88,.05,.71,.079,'#edf3f3')
    }
    for(let k=0;k<3;k++)box(0,.162+k*.122,23.55-k*.48,9.75-k*.42,.124,.48,'#c2b6a4')
    for(let s of two){
      box(15.62*s,2.25,22.75,.87,4.47,.96,concrete)
      frame(-s*22.5,11.8,s*pi/2,()=>{
        for(let i=-6;i<=6;i++)panes(i*1.57,7.61,.04,Math.abs(i)>3?.81:1.57,Math.abs(i)>3?1.64:4,i+6)
      })
    }
    inscription(0,4.52,23.89,'会议中心')
    box(0,4.41,-20,47,8.69,9,white)
    roof(0,-20,47.2,9.2,8.91)
    for(let s of two){
      frame(0,-20+s*4.5,s===1?0:pi,()=>{
        for(let k=0;k<2;k++)for(let i=0;i<16;i++)panes((i-7.5)*2.76,2.2+k*4.25,.025,2.03,2.55,i)
      })
    }
    box(18,3.37,-7.83,10,6.67,15.5,white)
    roof(18,-7.83,10.4,15.64,6.88)
    box(-20,4.46,-8,6,.51,16,white)
    for(let z of [-14,-8,-2])for(let x of [-22.5,-17.5])box(x,2.17,z,.39,4.32,.39,white)
    prism(rect(-2,-8,19,7),.11,.31,'#89ab60')
    for(let x of [-8,4])plant(x,-8,2.78)
  })

  group('教学区步道')
  // Keep the east forecourt of laboratory 1 open to the road.
  const forecourt=map([[893,306],[911,307],[910,327],[892,326]])
  api.keep(forecourt,.5)
  poly(forecourt,.1,paving)
  api.keep(map([[1062,441],[1081,442],[1070,470],[1058,470]]),.5)
  api.keep(map([[699,466],[714,466],[700,486],[689,486]]),.5)
  // Beds follow the strips of lawn between each courtyard and the shared walks.
  function lawn(u,v,w,d){
    frame(...at(u,v),angle,()=>{
      poly(rect(0,0,w+.47,d+.47),.061,'#bdb7aa')
      poly(rect(0,0,w,d),.068,'#90ad66')
    })
  }
  for(let site of [
    [1053,354,21,5.3],[1102,357,19,4.8],[1050,372,20,4.6],[1096,375,20,5],
    [1124,297,4.2,27],[1120,338,4.1,21],[1133,396,5.7,32],[1166,336,35,7],
    [1050,452,17,5],[1096,452,21,5],[1160,435,19,6.2],[1205,438,20,6.7],
    [680,363,31,3],[744,366,31,3],[681,379,32,6.3],[741,382,29,6.3],
    [819,368,29,6.8],[877,372,28,6.8],[813,390,29,6.6],[874,393,29,6.6],
    [779,285,4.4,33],[775,344,4,28],[772,408,3.9,31],
    [793,285,4,33],[790,345,4,28],[795,418,7.9,45],[889,441,6.5,46]
  ])lawn(...site)
  function walk(p,w=5,c=paving,y=.077){path(map(p),w,y,c)}
  walk([[1030,359],[1080,362],[1130,365],[1185,347]],7)
  walk([[1074,475],[1075,416],[1077,364],[1080,312],[1081,270]],9,'#d6cbb9',.081)
  walk([[1139,279],[1130,367],[1127,423],[1217,432]],6,'#ddd1be',.086)
  walk([[1032,307],[1080,312],[1170,312]],5,'#e0d3c0',.083)
  walk([[1030,411],[1074,414],[1134,416],[1183,389],[1181,445]],6,'#d8cbbc',.085)
  walk([[1039,452],[1107,456],[1127,423]],3)
  walk([[639,368],[712,371],[780,375],[847,381],[903,384]],6)
  walk([[789,252],[780,375],[772,478]],7,'#dacbb9',.081)
  walk([[643,307],[713,311],[779,315],[847,314],[903,318]],6,'#dcd1be',.084)
  walk([[711,254],[713,311],[709,376],[707,434],[704,479]],7,'#d7cab9',.085)
  walk([[848,256],[847,314],[845,438],[843,479]],7,'#d8cfc2',.087)
  walk([[641,430],[707,434],[776,438],[845,438],[906,442]],4,'#ddd7c5',.088)
  for(let [u,v,du,dv,n] of [
    [1049,354,14,.7,2],[1092,355,14,.7,2],[1045,372,13,.8,2],[1089,375,14,.8,2],
    [1041,463,13,.54,2],[1087,465,13,.58,2],[1152,437,20,.7,1],[1193,440,12,.7,3],
    [1124,279,-.83,13,3],[1145,330,14,.5,5],[1139,376,-.81,12,3],
    [658,363,12,.67,4],[726,365,12,.67,4],[658,378,11,.67,4],[723,382,12,.67,4],
    [778,262,-.66,11,5],[775,324,0,0,1],[772,353,0,0,1],[771,389,-.66,11,4],
    [795,275,-.71,12,3],[792,326,-.71,12,3],[789,388,-.71,12,4],
    [805,369,12,.78,3],[862,371,12,.78,3],[805,389,12,.78,3],[862,394,12,.78,3],
    [800,409,-.67,13,5],[891,412,-.68,13,5]
  ])for(let i=0;i<n;i++)api.tree(...at(u+i*du,v+i*dv),2.18+i%3*.29)
  for(let p of [[1062,353],[1090,355],[1123,289],[1120,346],[1101,451],[1142,336],[1153,436],
    [697,378],[726,381],[780,274],[773,350],[791,397],[859,393],[808,368],[891,416]]){
    const [x,z]=at(...p)
    rod(x,1.79,z,.075,3.53,'#838888',7,.055)
    rod(x,3.61,z,.28,.14,'#fff9dd',10,.42)
    rod(x,3.71,z,.43,.08,'#727e82',10)
  }
}
