import letters from './letters.json' with {type:'json'}
import {pi,TAU,cos,sin,abs,round,max,min,outline,close,edge,arc,inside,howFar} from './mesh.mjs'
const white='#fff9e9',porcelain='#f1f2e8',stone='#dfded1',metal='#789097',dark='#435b62',sand='#edcead',teal='#437685'
const rect=(w,d)=>[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]]
function orient(p,hole=false){
  let a=p.reduce((v,[x,z],i)=>v+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)
  return (a>0)!==hole?p.slice().reverse():p
}
export function sign(api,str,x,y,z,s,color,vertical=false,spacing=1.09){
  const l=(str.length-1)*.5
  Array.from(str).forEach((k,i)=>{
    let X=x+s*((vertical?0:(i-l)*spacing)-.5),Y=y+s*((vertical?(l-i)*spacing:0)-.5)
    for(const [a,b,c,d,e,f] of letters[k]||[])api.tri([X+a*s,Y+b*s,z],[X+c*s,Y+d*s,z],[X+e*s,Y+f*s,z],color)
  })
}
export function buildings(api){
  const {group,frame,box,beam,tri,quad,rod,poly,prism,path,disc,ring,block,keep,rnd,pick}=api
  const pane=(x,y,z,w,h,col)=>quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col)
  const text=(...args)=>sign(api,...args)
  // Details are opaque geometry so they remain visible in exported GLB files.
  const alloy='#d0dad8', shadow='#283b42', brass='#d5ae61', granite='#a3a9a6'
  const glazes=['#4d8289','#396e7a','#568b95','#437880','#52838a','#749b9a']
  function glazing(x,y,z,w,h,n=4,colour=teal){
    const sash=.053
    pane(x,y,z+.015,w,h,shadow)
    pane(x,y,z+.038,w-.11,h-.11,colour)
    pane(x,y+h*.35,z+.048,w-.09,h*.205,'#84a8aa')
    pane(x,y-h*.43,z+.048,w-.09,h*.105,'#345963')
    for(let k=0;k<=n;k++)pane(x+(k/n-.5)*(w-.054),y,z+.067,sash,h,alloy)
    for(let k of [-.48,.235,.48])pane(x,y+h*k,z+.077,w,sash,alloy)
  }
  function vent(x,y,z,w,h){
    pane(x,y,z,w,h,'#435358')
    for(let i=-2;i<=2;i++)pane(x,y+h*i*.182,z+.02,w,.037,'#96a3a4')
  }
  function air(x,y,z,s=1){
    // Outdoor condenser with steel wall brackets and circular grille.
    box(x,y,z+.218*s,.94*s,.65*s,.4*s,'#d7d4c6')
    const u=x-.086*s,v=z+.43*s
    const fan=arc(0,0,.243*s,0,TAU,12)
    for(let j=1;j<fan.length;j++){
      let pt=i=>[u+fan[i][0],y+fan[i][1],v]
      tri([u,y,v],pt(j-1),pt(j),'#4e5d5d')
    }
    for(let i=-3;i<=3;i++)pane(u,y+i*.06*s,v+.012,.46*s,.017*s,'#aeb9b6')
    pane(x+.298*s,y+.14*s,v,.178*s,.06*s,'#728f98')
    for(let i of [-1,1])box(x+i*.285*s,y-.348*s,z+.22*s,.058*s,.061*s,.48*s,'#646e70')
  }
  function door(x,y,z,w,h,n=4){
    box(x,y+h/2,z,w,h,.26,shadow)
    let dx=(w-.19)/n,top=h-.72
    for(let i=0;i<n;i++){
      const u=x+(i+.5-n/2)*dx,side=i%2===0?1:-1
      pane(u,y+top/2,z+.15,dx-.045,top-.11,'#2e505b')
      pane(u,y+top*.79,z+.16,dx-.08,top*.37,'#48727b')
      pane(u,y+top*.17,z+.16,dx-.08,top*.25,'#29414a')
      pane(u,y+h-.37,z+.16,dx-.08,.58,'#52757d')
      pane(u,y+1.15,z+.173,dx,.09,'#8eb8b7')
      pane(u,y+.16,z+.17,dx-.035,.21,'#a8b3b4')
      box(u+side*(dx/2-.15),y+1.1,z+.237,.048,.66,.05,alloy)
      for(let j of [-1,1])box(u+side*(dx/2-.15),y+1.1+.28*j,z+.193,.044,.05,.11,alloy)
    }
    for(let i=0;i<=n;i++)box(x+(i-n/2)*dx,y+h/2,z+.164,.073,h,.087,'#afbabc')
    for(let k of [0,top,h])box(x,y+k,z+.17,w,.101,.104,'#a4b1af')
  }
  function tiledWall(x,y,z,w,h,colour){
    const cols=max(1,round(w/1.24)),rows=max(1,round(h/1.1))
    for(let i=1;i<cols;i++)pane(x+w*(i/cols-.5),y,z,.015,h,colour)
    for(let i=1;i<rows;i++)pane(x,y+h*(i/rows-.5),z,w,.015,colour)
  }
  function downpipe(x,z,y0,y1){
    rod(x,(y1+y0)/2,z,.088,y1-y0,'#c6c9bc',8)
    for(let y=y0+.34;y<y1;y+=3.55){
      rod(x,y,z,.11,.1,'#85928a',8)
      box(x,y,z-.42,.095,.092,.8,'#798481')
    }
  }
  function plaque(str,x,y,z,s,d=1.28){
    text(str,x+.036*s,y-.033*s,z,s,'#655039',true,d)
    text(str,x,y,z+.036,s,brass,true,d)
  }
  function greens(x,y,z,r,h=1.2){
    const browns=['#487a40','#5a8a40','#3e713f','#6b913c']
    for(let i=0;i<5;i++){
      const a=TAU*i/5,dx=x+r*.47*cos(a),dz=z+r*.47*sin(a)
      rod(dx,y+h*.48,dz,r*.63,h*.85,browns[i%4],6,r*.42)
    }
    rod(x,y+h*.72,z,r*.59,h*.63,'#729849',8,r*.38)
  }
  function parapet(x,y,z,width){
    for(let k=0;k<4;k++)box(x,y+.27+.24*k,z,width,.043,.045,'#435556')
    for(let k=0;k<=4;k++)box(x+width*(k/4-.5),y+.51,z,.054,1,.055,dark)
  }
  // Window mullions, floor lines, balcony parapets and shadow recesses.
  function facade(w,n,dy,base,kind,wall,detail=false,front=false,open=false){
    if(w<2.1)return
    const dorm=kind==='dorm', academic=kind==='school',ribbon=kind==='ribbon',villas=kind==='flats'
    const cols=max(1,round((w-.7)/(dorm?3.45:academic?4.35:ribbon?3.7:3.25))),pitch=(w-1)/cols
    let depth=dorm?.69:academic?.45:ribbon?.39:.16
    for(let j=0;j<n;j++){
      let y=base+dy*j,ph=dy*(academic?.69:ribbon?.52:dorm?.73:.56),cy=y+ph*.5+(dorm?.22:.87)
      let c=pick(['#5b8890','#567b86','#4c7480','#68949b','#527c86'])
      if(dorm)c=pick(['#516973','#5a7379','#6b8688','#5b6e74'])
      if(dorm||academic||ribbon){
        pane(0,cy,.035,w-.78,ph+.2,dorm?'#384d58':'#3f6873')
        box(0,y+dy-.14,depth*.47,w+.08,.2,depth+.17,white)
      }
      for(let k=0;k<cols;k++){
        let x=(k+.5-cols/2)*pitch,gw=pitch*(ribbon?.98:dorm?.8:academic?.85:.76)
        let col=rnd()>.21?c:pick(['#7ea2a5','#395563','#6b969a','#498495'])
        if(!front&&!detail){
          pane(x,cy,.07,gw,ph,col)
          pane(x,cy-ph*.35,.092,gw,ph*.17,'#7f9fa5')
        }
        if(detail){
          glazing(x,cy,.09,gw,ph,academic?4:3,col)
          if(academic)box(x,cy+ph/2+.083,.29,gw+.21,.18,.63,porcelain)
          if((j*3+k)%7===0&&pitch>2.54&&j>0)air(x+pitch*.25,y+.38,.23,.88)
        }else if(!dorm)pane(x,cy,.114,.085,ph,'#d0dad4')
        if(front){
          glazing(x,cy,.09,gw,ph,3,col)
          if((k+j*3)%4===0&&j>0)air(x+.71,y+1.46,.28,.89)
          for(let m of [-1,1])pane(x+pitch*.28*m,y+1.29,.627,.046,.54,'#5c7276')
        }
        if(!detail&&(academic||ribbon))pane(x,cy+ph*.26,.12,gw,.092,'#dbebe7')
        if(!detail&&academic)pane(x,cy,.128,.11,ph,'#d3e1d9')
        if(dorm&&!front){
          pane(x,cy,.112,.063,ph,alloy)
          pane(x,cy+ph*.29,.117,gw,.061,alloy)
          for(const d of [-1,1])pane(x+d*pitch*.269,y+1.405,.643,.043,.638,metal)
          if((k+j*3)%7===1&&j>0&&pitch>2.68)air(x+.58,y+1.49,.201,.79)
        }
        if(dorm&&rnd()>.75)pane(x+.34*gw,y+1.24,.18,.62,.66,'#b9c5c0')
      }
      if(front){
        box(0,y+1.53,.64,w-.56,.063,.084,dark)
        box(0,y+1.06,.64,w-.56,.073,.083,'#acbcb9')
      }
      if(dorm){
        box(0,y+.6,.57,w-.55,.86,.18,j%3===0?'#ddd8c9':wall)
        box(0,y+1.19,.59,w-.51,.075,.115,metal)
        if(!front)box(0,y+1.72,.637,w-.51,.058,.083,dark)
      }else if(ribbon||academic)box(0,cy-ph/2-.11,.14,w-.7,.18,.41,white)
      if(villas)box(0,cy+ph/2+.12,.12,w-.78,.18,.46,white)
    }
    if((detail||front)&&base<=.52){
      box(0,.36,.098,w,.53,.23,'#a0a9a7')
      pane(0,.7,.251,w,.115,'#aab0a9')
    }
    if(academic||dorm||ribbon){
      for(let i=0;i<=cols;i++){
        let x=(i-cols*.5)*pitch
        if(ribbon&&i%3)continue
        box(x,base+dy*n/2,depth*.42,academic?.58:ribbon?.17:.28,dy*n,depth+.15,wall)
      }
    }
    if(base>2.2&&!open)for(let i=0;i<=cols;i+=2)box((i-cols*.5)*pitch,base*.5,-.4,.7,base,.73,stone)
  }
  function roofKit(x,z,h,a){
    frame(x,z,a,()=>{
      box(0,h+.94,0,4.5,1.85,3.16,stone);box(0,h+1.91,0,4.82,.21,3.38,white)
      box(0,h+1,-1.61,1.12,1.7,.074,metal)
      for(let i of [-1,1]){rod(i*1.1,h+2.47,0,.76,1.01,'#c0cfcd',10);disc(i*1.1,0,.68,h+3.01,white,10)}
    })
  }
  function build(pts,n,kind='school',op={}){
    let {dy=kind==='dorm'?3.13:3.82,base=.28,wall=porcelain,holes=[],roof='#c3c9bf',equipment=true,skip=[]}=op
    let p=orient(pts),hh=holes.map(q=>orient(q,true)),H=base+dy*n
    keep(p,1.3)
    if(base<=2.2)prism(p,.01,base+.07,'#a8ada7',hh)
    if(op.openEdges){
      // Leave the party walls open where the corridors cross adjoining wings.
      poly(p,H,wall,hh)
      p.forEach((v,i)=>edge(p,i,(x,z,L,a)=>frame(x,z,a,()=>{
        const lo=op.openEdges.includes(i)?(op.above||H):base
        if(lo<H)pane(0,(H+lo)*.5,0,L,H-lo,wall)
      })))
    }else{
      prism(p,base,H,wall,hh)
      if(base>2.2)poly(p,base,stone,hh)
    }
    poly(p,H+.043,roof,hh)
    let placed=[]
    for(let q of op.openEdges?[p]:[p,...hh]){
      q.forEach((v,i)=>edge(q,i,(x,z,L,a)=>frame(x,z,a,()=>{
        if(op.openEdges?.includes(i)){
          if(op.above&&op.above+dy<H)facade(L,Math.floor((H-op.above)/dy),dy,op.above,kind,wall,false,false,true)
        }else if(!skip.includes(i))facade(L,n,dy,base,kind,wall,op.detail&&q===p,op.front&&q===p&&i>0&&i<7&&L>8,!!op.openEdges)
        box(0,H+.34,0,L+.25,.69,.31,wall)
        box(0,H+.72,0,L+.29,.13,.43,white)
        if(L>4)box(0,H+.09,-.56,L,.09,.74,'#aab6b0')
        if(base<2.2&&L>3)box(0,.147,0,L,.16,op.apronWidth??2.35,'#d4d1c2')
        if(equipment&&L>9){
          let u=x+sin(a)*3.6,v=z-cos(a)*3.6
          if(inside([u,v],p)&&!hh.some(g=>inside([u,v],g))&&howFar([u,v],close(p))>2.4&&placed.every(([m,o])=>(m-u)**2+(o-v)**2>260)){
            placed.push([u,v]);roofKit(0,-3.6,H,a*0)
          }
          if(kind==='dorm'&&L>13){
            for(let j=0;j<5;j++){
              box(-L*.42+j*.99,H+.38,-1.78,.88,.21,1.38,'#5b7f94')
              rod(-L*.42+j*.99,H+.51,-2.45,.12,.09,white,6)
            }
          }
        }
      })))
    }
    return H
  }
  function wing(x,z,w,d,a,n,kind='school',op={}){frame(x,z,a,()=>build(rect(w,d),n,kind,op))}
  function arcade(x,z,w,d,a,h,n){
    frame(x,z,a,()=>{
      block(0,0,w,d)
      for(let j=0;j<n;j++)box(0,.28+(j+1)*h,0,w,.32,d,porcelain)
      for(let i of [-1,1])for(let j of [-1,1])rod(i*(w/2-.64),n*h/2,j*(d/2-.53),.35,n*h,white)
    })
  }
  group('教学大楼 · 弧形主楼')
  // The five-bay tower and paired side wings face the flagstaff on the plaza.
  frame(89,-98,-.929,()=>{
    const wr='#eeeee8',concrete='#dfdfd8'
    for(let i of [-1,1]){
      wing(i*12.78,0,9.96,12,0,7,'school',{wall:wr,equipment:false,detail:true,openEdges:[1,3,0],above:22.65})
      wing(i*23.1,8.4,10.8,27.6,0,6,'school',{wall:wr,equipment:false,skip:[0],detail:true,openEdges:[i>0?3:1]})
      box(i*23.1,11.82,22.29,10.96,23.6,.46,wr)
      box(i*22.53,5.87,22.58,8.45,11.68,.55,concrete)
      box(i*23.1,.58,22.68,10.91,1,.5,granite)
      tiledWall(i*22.53,6.3,22.87,8.42,10.44,'#c8c8bc')
      for(let j=0;j<3;j++)glazing(i*18.99,j*3.68+2.45,22.88,1.04,3.35,1,teal)
      box(i*19.73,5.93,22.86,.2,11.65,.4,wr)
      box(i*23.1,19.87,22.56,10.97,.11,.19,'#d2d4cf')
      box(i*23.1,23.88,22.39,11.33,.33,.82,white)
      // Stepped stone retaining walls and clipped hedges beside the staircase.
      for(let k=0;k<6;k++){
        let top=3.41-.41*k,z=8.14+2.92*k
        box(i*13.25,top/2,z,8.48,top,2.96,'#adb2ac')
        box(i*13.25,top+.064,z,8.57,.128,2.96,'#c8cdc2')
        box(i*13.25,top+.17,z,8.06,.1,2.78,'#7d9247')
        for(let j=0;j<3;j++)greens(i*(10.18+2.69*j),top+.19,z,1.36,.63+((j+k)%2)*.13)
      }
      for(let j=0;j<3;j++){
        const u=i*13.25,z=9.1+6.12*j
        rod(u,2.17,z,1.16,1.21,'#566c42',10,1.66)
        greens(u,2.6,z,1.93,1.35)
      }
      for(let k=0;k<4;k++){
        const x=i*(9.16+k*1.9)
        box(x,.54,25.68,1.94,1,3.04,'#c5c9be')
        greens(x,1.02,25.68,1.13,.75)
      }
      box(i*14.1,.43,29.33,9.8,.42,2.27,granite)
      box(i*14.1,.67,29.33,9.55,.11,2.08,'#788b41')
      for(let k=0;k<6;k++)greens(i*(10.14+1.57*k),.69,29.33,.97,.61)
      downpipe(i*17.43,6.63,.5,22.73)
    }
    wing(0,.38,17.5,16.2,0,7,'school',{base:8.24,dy:3.86,equipment:false,skip:[0],openEdges:[1,3],above:22.655})
    // Slightly recessed sky-blue panes, sunshades and outdoor air-conditioning units.
    for(let j=0;j<6;j++){
      let y=10.88+3.57*j
      for(let k=-2;k<=2;k++){
        let x=k*3.39
        glazing(x,y+1.38,8.5,2.88,2.27,4,glazes[(j+k+4)%6])
        if(abs(k)===2)vent(x,y+2.76,8.58,2.8,.34)
        if(abs(k)===1)air(x+.88*Math.sign(k),y-.13,8.6)
      }
      box(0,y+3.4,8.75,17.45,.62,.56,wr)
      box(0,y+.15,8.82,17.37,.14,.69,white)
    }
    for(let k=0;k<6;k++)box((k-2.5)*3.39,22.51,8.86,.49,24.49,.87,wr)
    for(let i of [-1,1]){
      for(let j of [5.98,7.62])pane(i*j,33.57,8.62,1.08,2.24,shadow)
      box(i*7,4.2,7.2,3.3,8.4,2.56,stone)
      box(i*7,5.58,9.1,3.04,4.77,1.5,'#d9dad2')
      box(i*7,4.08,9.39,3.28,1.72,1.72,'#bfc5bf')
      tiledWall(i*7,4.08,10.27,3.2,1.64,'#99a49f')
      pane(i*7,6.7,9.9,.69,.23,'#827854')
      box(i*8.37,21.83,9.02,.59,27.81,.64,white)
      pane(i*6.45,9.91,8.64,3.16,.92,shadow)
    }
    vent(0,33.56,8.63,9.26,2.26)
    for(let k of [32.57,33.64,34.72])box(0,k,8.79,9.41,.17,.58,white)
    box(0,35.89,8.72,17.84,.32,1.28,white)
    box(0,9.81,8.59,9.39,1.05,.35,'#444a4a')
    box(0,8.39,9.52,18.58,1.44,2.89,'#e3d7cc')
    box(0,9.18,9.53,19.08,.2,3.09,white)
    box(0,7.62,9.52,18.71,.22,3.01,'#bcbbb7')
    tiledWall(0,8.4,10.98,18.58,1.36,'#bdb8af')
    text('广东工业大学',0,8.44,11.04,.86,'#86552c',false,1.88)
    text('教学大楼',22.99,8.12,22.96,1.92,'#754828',true,1.34)
    // The portal and its open door leaves are built with the interior.
    box(0,1.694,1,17,3.388,15.9,'#c7c6ba')
    box(0,7.26,6,10.73,.28,.53,dark)
    for(let k of [-3.3,0,3.3])rod(k,7.58,8.93,.166,.095,'#fff0c6')
    for(let j=-4;j<=4;j++)box(j*1.11,3.394,7.45,.031,.012,2.97,granite)
    for(let j=0;j<22;j++){
      const top=.24+(j+1)*.143,z=23.04-j*.68
      box(0,top/2,z,16,top,.68,'#bcbab1')
      box(0,top-.027,z+.02,16.04,.055,.72,'#d2d0c7')
      pane(0,top-.079,z+.346,15.98,.028,'#92938c')
      for(let k=1;k<10;k++)box(k*1.6-8,top+.003,z,.015,.007,.65,'#abaca8')
    }
    for(let d of [-1,1])for(let i=0;i<6;i++){
      let y=.91+i*.557,z=22.25-i*2.62
      box(d*8.45,y/2,z,.89,y,2.67,'#bbbeb8')
      box(d*8.45,y+.07,z,.99,.14,2.76,stone)
    }
    box(0,.169,29,43,.14,13.1,'#d5d4cb')
    for(let j=-17;j<=17;j++)box(j*1.18,.242,29,.018,.009,13.1,'#aaa9a2')
    for(let j=-5;j<=5;j++)box(0,.242,29+j*1.18,42,.009,.018,'#aaa9a2')
    for(let k of [-8.31,8.31])box(k,.249,29,.33,.024,13.1,'#868781')
    block(0,20,40,40)
    box(0,35.96,.1,14,.95,9.2,stone);roofKit(0,0,36.42,0)
    for(let i of [-1,1])rod(i*6.8,38.7,-3,.075,5.7,metal,8)
  })
  group('教学大楼 · 两翼与阶梯教室')
  wing(54,-59.55,32,11.3,-.66,5,'school',{detail:true})
  wing(29,-50,33,10.5,-.205,4)
  wing(47,-43,10.7,19.4,-.24,5)
  wing(115.37,-138.50,34.63,11.45,-1.2,5,'school',{detail:true})
  wing(120.2,-165,34,11.4,-1.4,4)
  wing(130,-151,27,10.8,.17,5)
  build(outline(64748),3,'ribbon',{wall:'#ece1d1',equipment:false})
  for(let x of [-1,1])frame(70,-113,-.929,()=>{
    frame(0,0,x*.59,()=>{let q=[[0,0],...arc(0,0,18,-2.12,-1.02,12)];build(q,2,'ribbon',{base:.42,dy:4.8,equipment:false});path(arc(0,0,12,-2.12,-1.02,12),.36,10.16,white)})
  })
  group('图书馆')
  frame(83.54,1.67,-.569,()=>{
    const h=35.68
    const body=[[-28,14],[15.9,14],[15.9,-14],[-28,-14]]
    build(body,9,'ribbon',{openEdges:[1],above:4.58,holes:[[[-15.6,7.9],[5.4,7.9],[5.4,-7.9],[-15.6,-7.9]]],dy:3.93,base:.31,equipment:false,wall:'#edf0ea',detail:true,skip:[1]})
    // Atrium roof, vertical fins, service balconies and condensers on the long walls.
    for(let i of [-1,1]){
      for(let j=0;j<=17;j++)box(-26+j*2.42,h+.68,i*10.5,.22,.32,7,white)
      for(let j=0;j<3;j++)box(-5,h+.71,i*(7.3+j*3.14),42,.23,.16,white)
      for(let j=0;j<7;j++)box(-26+j*6.5,17.9,i*14.42,.73,35.3,.92,white)
      frame(7.46,14.11*i,i<0?pi:0,()=>{
        for(let j=1;j<8;j++){
          let y=.31+j*3.93
          box(0,y,1,3.54,.51,2.16,stone)
          parapet(0,y+.26,2.04,3.53)
          air(-.8,y+.56,.31)
          for(let s of [-1,1])for(let n=0;n<4;n++)box(s*1.7,y+.54+.25*n,1,.05,.055,2,'#42595e')
        }
        downpipe(2.38,.73,.2,35.3)
      })
    }
    // Glazed light well above the continuous atrium. Sunlight is drawn on the floor in the viewer.
    for(let i=0;i<10;i++){
      box(-14.55+i*2.1,h-.22,0,2.1,.114,15.84,i%2?'#a1c7cb':'#a7cbd3')
      box(-14.55+i*2.1,h-.309,0,2.05,.046,15.78,i%2?'#2c4856':'#2b4351')
      box(-15.6+i*2.1,h-.24,0,.112,.36,15.9,'#556c73')
    }
    for(let i=-4;i<=4;i++)box(-5.1,h-.24,i*1.94,21,.31,.115,'#536975')
    frame(16,0,-pi/2,()=>{
      const wall='#e0e5df'
      for(let side of [-1,1]){
        // Twin stair towers to either side of a deep recessed lobby.
        wing(10.77*side,5.55,6.45,11.09,0,9,'ribbon',{dy:3.93,base:.31,skip:[0],detail:true,equipment:false})
        box(10.77*side,17.96,11.2,6.53,35.62,.42,wall)
        box(10.77*side,.48,11.21,6.58,.8,.57,'#939e9d')
        box(13.88*side,17.94,11.46,.53,35.73,.59,white)
        for(let i=1;i<=8;i++){
          let y=i*3.93
          const X=side*9.28
          glazing(X,y+1.92,11.44,3.26,2,4,glazes[(i+1)%5])
          vent(X,y+3.43,11.47,3.24,.44)
          box(X,y+3.04,11.68,3.31,.14,.57,porcelain)
          box(X,y+.85,11.55,3.3,.12,.29,granite)
          if(i%3===1)air(X-.7*side,y+1.16,11.64,.86)
          pane(10.78*side,y+.24,11.46,6.33,.025,'#b2bbb7')
        }
        tiledWall(side*12.2,18.1,11.44,2.47,35.24,'#c2ccc6')
        for(let i of [0,1,2])rod(side*7.02,4.23,1.31+i*4.08,.415,8.35,'#c5c9be',16)
        // Paired cylindrical supports below the broad rectangular hanging screen.
        rod(side*3.54,8.17,11.59,.443,16.29,wall,20)
        rod(side*3.54,1.21,11.59,.491,.59,'#a9a7a0',20)
        for(let v of [3.8,7.98,11.91,15.74])rod(side*3.54,v,11.59,.454,.054,'#a7aea8',20)
        for(let j=2;j<8;j++){
          frame(side*7.52,5.69,side*pi/2,()=>glazing(0,j*3.93+2.13,.11,7.87,2.13,7,glazes[(j+2)%6]))
        }
      }
      for(let j=2;j<=9;j++){
        let y=j*3.93+.2
        box(0,y,5.02,15.49,.5,10.37,'#dbdfd7')
        if(j<9){
          let near=j<4
          box(0,y+.58,10.06,15.32,.75,.43,wall)
          if(near){
            box(0,y+1.96,9.63,15.25,3.57,.36,'#36576a')
            glazing(0,y+2.17,9.81,15.21,2.63,17,j===2?'#6fa9ae':'#51848b')
            pane(0,y+2.12,9.92,15.31,.061,alloy)
          }else{
            parapet(0,y+.46,10.16,15.31)
            glazing(0,y+2.17,.11,15.24,2.37,16,'#46818b')
            for(let s of [-1,1])rod(s*3.55,y+1.97,9.83,.306,3.99,wall,12)
          }
        }
      }
      box(0,23.83,11.53,10.3,15.48,1.12,'#c0c9c7')
      tiledWall(0,23.83,12.103,10.3,15.46,'#aebbb8')
      for(let j=0;j<4;j++)box(0,16.1+3.86*j,10.65,10.3,.29,1.46,'#9ca8a7')
      box(0,34.28,10.96,15.63,3.54,1.13,wall)
      box(0,36.04,10.93,15.85,.24,1.27,white)
      plaque('图书馆',-12.08,13.68,11.55,2.15,1.59)
      for(let i=-2;i<=2;i++){
        box(i*2.95,7.56,5.11,.47,.61,10.93,'#bec6c1')
        rod(i*2.95,7.19,8.37,.143,.083,'#fff8da',12)
      }
      box(0,6.27,.72,15.33,3.58,1.47,'#233d45')
      for(let sign of [-1,1])box(sign*10.65,2.4,-.05,6.8,4.8,.18,wall)
      glazing(0,5.7,1.48,12.63,2.14,12,'#38575e')
      box(0,4.5,2.13,14.91,.31,1.77,wall)
      box(0,.489,7.46,15.62,.956,13.73,'#bcbcb2')
      for(let i=0;i<6;i++){
        let top=.966-(5-i)*.133,z=17.07-i*.5
        box(0,top/2,z,15.39,top,.51,'#acb2b0')
        box(0,top-.027,z+.028,15.43,.054,.56,'#d2d4cd')
      }
      for(let i=-6;i<=6;i++)box(i*1.19,.971,7.89,.025,.008,12.79,'#919b9b')
      for(let i=0;i<11;i++)box(0,.971,2.12+1.15*i,15.33,.008,.027,'#919b9b')
      // The footpath ends obliquely at the paving in front of these steps.
      box(0,.115,19.76,16,.228,4.97,'#c3c3b8')
      for(let j=-7;j<=7;j++)box(j,.235,19.76,.023,.01,4.93,'#9aa09b')
      for(let j=-2;j<=2;j++)box(0,.235,19.76+j,15.96,.01,.023,'#9aa09b')
      block(0,15.7,28.54,12.48)
      for(let s of [-1,1]){
        for(let i=0;i<2;i++){
          const X=s*(9.52+i*2.36),Z=14.63+i
          box(X,.35,Z,2.76,.7,4.3,'#b4b5a3')
          greens(X,.68,Z,1.56,1.2)
          rod(X,1.97,Z,.121,2.64,'#846346',8)
          greens(X,2.7,Z,1.47,1.21)
        }
      }
    })
    block(0,0,57,30)
    for(let i of [-1,1])roofKit(-21,3*i,h,0)
    for(let i=-1;i<=1;i++)rod(21,37.5,10*i,.11,4.4,'#688591',8)
    box(0,.09,0,62,.12,34,'#cccab9')
  })
  group('行政楼')
  frame(184.37,-121.4,.173,()=>{
    // Horizontal ribbons follow the radius of the administration block.
    const arcPts=arc(20,-16,41,pi,pi/2,28)
    const body=[...arcPts,[20,12],...arc(20,-16,28,pi/2,pi,28).slice(1)]
    const beige='#e8d8ca', peach='#e9ccb6'
    build(body,7,'ribbon',{base:3.7,dy:3.63,wall:beige,equipment:false,skip:Array.from({length:28},(_,j)=>j)})
    for(let i=0;i<8;i++){
      let y=3.7+i*3.63
      path(arc(20,-16,41.23,pi,pi/2,56),i===7?2.54:1.1,y+.05,white)
      path(arc(20,-16,41.12,pi,pi/2,56),.36,y+.63,stone)
    }
    for(let j=0;j<28;j++)edge(arcPts,j,(x,z,w,a)=>frame(x,z,a,()=>{
      if(j%3===0&&j<18){
        box(0,1.93,-.4,.67,3.86,.93,'#e0dbd4')
        box(0,.53,-.4,.74,.72,1,'#8f9089')
      }
      for(let k=0;k<7;k++){
        const y=3.7+3.63*k
        glazing(0,y+1.92,.015,w+.03,1.91,2,glazes[(k*5+Math.floor(j/3))%6])
        box(0,y+.35,.13,w+.06,.67,.62,beige)
        box(0,y+2.97,.11,w+.06,.095,.49,porcelain)
        if((j+k*2)%5===0&&(j<=14||k>1))air(0,y+.88,.43,.91)
        if(k===6)box(0,y+3.37,.37,w+.12,.44,1.89,beige)
      }
    }))
    wing(13,-6,13.77,39,0,6,'ribbon',{wall:'#f0decf',detail:true})
    wing(2,-18.67,35,12,0,4,'ribbon',{wall:'#efdaca',detail:true})
    // Pink-tiled rectangular projection at the east end, set above the entrance.
    wing(7.6,19.28,26.76,15.1,0,2,'ribbon',{wall:peach,base:3.5,skip:[0,1,2,3],equipment:false})
    for(let j=0;j<2;j++){
      glazing(4.42,5.53+3.82*j,26.86,20.13,1.79,18,j?'#65979c':'#538389')
      box(4.42,4.59+3.82*j,26.97,20.28,.085,.37,'#c3b1a1')
      frame(21,19.3,-pi/2,()=>glazing(0,5.53+3.82*j,.031,11.08,1.79,10,teal))
      frame(-5.79,19.3,pi/2,()=>glazing(0,5.53+3.82*j,.031,11.07,1.79,10,teal))
    }
    tiledWall(7.6,7.49,26.852,26.72,7.95,'#cbb39f')
    plaque('行政楼',17.24,7.62,26.97,1.64,1.35)
    for(let i of [-4.87,1.31,7.53,13.75,19.93]){
      box(i,1.78,24.37,.62,3.56,.71,'#ddc2af')
      box(i,.51,24.37,.75,.79,.84,'#92938f')
    }
    box(6.35,1.79,18.43,26.12,3.57,6.33,'#c6b09e')
    frame(0,21.63,0,()=>{
      door(-1.87,.51,0,8.21,2.85,8)
      for(let j=0;j<2;j++)glazing(6.14+j*8.31,1.93,0,7.56,1.93,6,'#3b6169')
    })
    box(-1.7,.26,24.19,10.48,.5,5.42,'#bfb8ac')
    for(let i=0;i<2;i++)box(-1.7,.126+.09*i,27.75-.54*i,10.46,.25+.18*i,.56,'#dad4ca')
    for(let i of [-6.94,4.63,11.84,17.42]){
      box(i,.36,28.51,4.21,.71,2.74,'#b2b5a9')
      for(let j of [-1,0,1])greens(i+j*1.36,.71,28.51,.987,1.11)
    }
    frame(20.44,-4,-pi/2,()=>downpipe(0,0,.24,22.53))
    box(0,.09,0,48,.15,54,'#d8d4c7')
    block(0,0,46,52)
  })
  group('实验楼 · A B 区及 C D 区')
  build(outline(1569578441),5,'school',{holes:[outline(1569578442)],wall:'#f1eee1',dy:3.96})
  wing(161,-291,20,19,-.62,4,'ribbon')
  wing(182,-337,62,9,.118,3,'school')
  wing(143,-300,25,11,-1.43,3,'ribbon')
  arcade(145,-283,15,6,.18,4,2)
  group('岚园 · 学生公寓 A 区')
  build(outline(64729),9,'dorm',{wall:'#f1e6cf'})
  frame(-248.6,-74.49,pi+.135,()=>{
    box(0,1.71,.63,6.7,3.3,.45,'#dfd7bc')
    door(0,.36,.89,5.58,2.84,6)
    box(0,3.52,1.77,7.76,.38,3.37,white)
    for(let s of [-1,1])box(s*3.42,1.74,2.89,.36,3.48,.39,stone)
    for(let j=0;j<2;j++)box(0,.124+.106*j,2.49,7.63,.23+.061*j,4.16-j*.89,'#b1ada6')
  })
  group('岚园 · 学生公寓 B 区')
  build(outline(64724),8,'dorm',{wall:'#f2ead8'})
  group('岚园 · 学生公寓 C 区')
  build(outline(64723),9,'dorm',{wall:'#ebdfc8'})
  group('乔园 · 学生公寓 G 区')
  build(outline(80941),7,'dorm',{wall:'#ead5ba',holes:[outline(80938),outline(80939)]})
  group('沁园 · 学生公寓 D E 栋')
  for(let k of [64740,64733])build(outline(k),6,'dorm',{base:3.83,wall:'#f4ebda',dy:3.33})
  group('门诊部')
  // Leave a lane between the clinic and the west edge of the model.
  build(outline(64745).map(([x,z])=>[x+5.59,z]),3,'flats')
  group('教师公寓')
  for(let k of [64735,64741,64737])build(outline(k),k===64737?5:8,'flats',{wall:'#eee0cc',dy:3.1})
  group('校道北侧 · 原外区楼群')
  frame(387,-36,.164,()=>{
    let p=[[-47,-20],[-47,20],[-10,20],[-10,-9],[10,-9],[10,20],[47,20],[47,-20]]
    let holes=[-1,1].map(s=>rect(17,17).map(([x,z])=>[x+28*s,z]))
    const dy=3.23,H=build(p,7,'dorm',{holes,dy,wall:'#e8e3d6',front:true})
    for(let i=0;i<24;i++)box(i*3.75-43,23.79,-15.2,.22,.53,10,white)
    for(let s of [-1,1]){
      const x=28.5*s
      if(s<0){
        for(let i of [-1,1])downpipe(x+i*17.88,20.83,.22,22.85)
        box(x,.56,20.76,36.98,.82,.34,'#a7a696')
      }else downpipe(10.14,20.83,.22,22.85)
      box(s*10.7,.59,5.7,.52,.71,28.58,'#a3a598')
    }
    // The east wing has cantilevered access galleries in front of the room windows.
    const tile='#f6f6f2',rail='#738589'
    frame(27.25,20,0,()=>{
      for(let j=0;j<=7;j++){
        const y=.28+j*dy
        box(0,y-.07,1.45,34.5,.20,2.94,tile)
        for(const h of [.27,.52,.77,1.04]){
          box(0,y+h,2.78,34.46,.042,.054,rail)
          box(-17.2,y+h,1.39,.054,.042,2.78,rail)
        }
        for(let i=-10;i<=10;i++)box(i*1.72,y+.53,2.78,.053,1.06,.059,rail)
        if(j===7)break
        for(let i=-5;i<=5;i++){
          const x=.16+i*36/11
          box(x,y+1.53,.73,1.34,3.0,.18,tile)
          pane(x,y+1.19,.84,.9,2.32,shadow)
          pane(x,y+2.57,.84,.9,.31,metal)
        }
      }
    })
    // Recessed square breeze blocks screen the stair at the Yinglong Road corner.
    box(46.2,H/2,19.1,3.4,H,6.8,tile)
    pane(46.2,H/2,22.52,3.38,H,shadow)
    for(const s of [-1,1])box(46.2+s*1.49,H/2,22.7,.42,H,.42,tile)
    for(let j=0;j<=7;j++){
      const y=.28+j*dy
      box(46.2,y,22.7,2.57,.71,.42,tile)
      if(j===7)break
      for(let k=-2.5;k<=2.5;k++){
        box(46.2+k*.36,y+dy/2,22.77,.094,2.54,.24,tile)
        box(46.2,y+dy/2+k*.36,22.77,2.58,.094,.22,tile)
      }
    }
    box(46.2,H+1.78,19.29,3.4,3.56,7.18,'#c6cbd3')
    box(42.95,H+1.04,19.29,3.1,2.08,7.18,'#d7dbe0')
    for(let k=0;k<3;k++)box(45.34,H+2.35+k*.39,23.78,3.52,.12,1.9,tile)
    for(let i=0;i<=5;i++)box(47.86,H/2,15.6-i*7.09,1.74,H,.18,tile)
    for(let j=0;j<7;j++){
      const y=.28+j*dy
      box(47.8,y-.065,-2.12,1.6,.19,35.44,tile)
      for(const h of [.29,.65,1.03])box(48.46,y+h,-2.12,.05,.046,35.44,rail)
    }
    // Entrances are on the recessed court, leaving the tree-lined main drive clear.
    frame(0,-7.96,0,()=>{
      box(0,1.89,.1,17.45,3.45,.69,'#d1cabb')
      door(0,.31,.49,7.5,2.9,6)
      for(let i of [-1,1])glazing(6.27*i,1.99,.47,3.85,1.87,4,teal)
      box(0,3.48,1.33,18.68,.39,4.21,porcelain)
      for(let i of [-1,1])rod(7.82*i,1.74,2.69,.23,3.36,white,12)
      box(0,.16,2.44,18.99,.31,6,'#c7c5b6')
      box(0,.15,16.93,6.87,.265,23.09,'#d5d1c0')
      block(0,16.93,7,23.09)
    })
  })
  frame(271,-52,.163,()=>{
    let p=[[-37,-19],[37,-19],[37,18],[-26,18],[-36,12]]
    let holes=[[[-22,-10],[7,-10],[7,8],[-18,8],[-22,5]],[[16,-9],[28,-9],[28,9],[16,9]]]
    build(p,5,'flats',{wall:'#ecdfcf',holes,dy:3.43,detail:true})
    for(let x of [-23.17,-5,10.54,35.27])downpipe(x,18.5,.06,17.56)
    frame(3,18.4,0,()=>{
      box(0,1.93,.01,13.05,3.62,.42,'#c9bca9')
      door(0,.395,.26,8.2,2.81,8)
      box(0,3.46,1.53,13.18,.33,4.13,'#e7dfce')
      box(0,.2,1.76,13.04,.38,3.88,granite)
      box(0,.124,3.97,13.42,.246,.65,stone)
      box(0,.105,7.26,7.91,.207,6.12,'#d0cbbb')
      block(0,5.15,15.6,10.45)
      for(let k=-3;k<=3;k++)box(k,.213,7.26,.027,.007,6.12,'#aab0a6')
      for(let k=-2;k<=2;k++)box(0,.213,7.26+k,7.91,.007,.027,'#aab0a6')
      for(let x of [-5.39,5.39])rod(x,1.8,2.86,.31,3.32,porcelain,12)
      for(let k=1;k<=7;k++)box(-6.59+1.64*k,3.62,1.5,.12,.18,4.16,white)
    })
  })
  group('内区食堂 · 学术报告厅')
  frame(-242,-172,.143,()=>{
    let p=[[-37,0],...arc(0,0,37,pi,0,42).slice(1),[30,-12],[-30,-12]]
    build(p,2,'ribbon',{wall:'#f7e1c9',dy:4.65,equipment:false})
    for(let i=0;i<3;i++)path(arc(0,0,37,.02,pi-.02,64),1.45,.48+i*4.65,white)
    for(let j=0;j<19;j++){let a=pi*j/18;rod(37*cos(a),5,37*sin(a),.49,10,porcelain,8)}
    let q=[[0,-1],...arc(0,0,31,pi*1.04,-.04*pi,48)]
    prism(q,9.65,13.6,'#eacdb4')
    for(let i=1;i<q.length-1;i++){
      let pt=j=>[q[j][0],13.6,q[j][1]]
      tri([0,18,0],pt(i),pt(i+1),i%2?'#b46848':'#bd7053')
      if(i%3===0)beam([0,18,0],pt(i),.12,'#f7d2a8',5)
    }
    rod(0,17.95,0,3.25,1.21,porcelain,16)
    disc(0,0,2.8,18.6,metal,16)
    box(0,2.42,37.36,11.64,4.56,.84,'#dfd4bd')
    door(0,.57,37.85,9.95,3.8,10)
    box(0,4.78,38.87,13.02,.42,4.63,porcelain)
    for(let i of [-1,1])rod(5.63*i,2.58,40,.235,4.86,'#eedbc5',12)
    for(let j=0;j<3;j++)box(0,.15+j*.11,39.13,12.58,.23+j*.079,6.14-j*.81,'#c1b8a7')
    text('食堂',0,11.5,31.12,1.91,'#8b3f1e')
  })
  build(outline(64725),3,'flats',{wall:'#edd1b1'})
  arcade(-269,-180,4.6,10,0,4.4,2)
  group('水上餐厅')
  frame(9,59,-.2,()=>{
    let p=[...arc(0,9,32,-2.82,-.21,32),...arc(0,9,14,-.21,-2.82,24)]
    // The end wall meets the narrow sidewalk along the ring road.
    build(p,2,'ribbon',{dy:4.11,wall:'#fff1dd',equipment:false,apronWidth:.32})
    path(arc(0,9,23,-2.82,-.21,32),7.3,8.64,'#81b1b9')
    path(arc(0,9,31.95,-2.82,-.21,32),1.1,8.67,white)
    for(let j=0;j<17;j++){
      let a=-2.82+j*2.61/16
      rod(32*cos(a),4,9+32*sin(a),.38,9.6,white)
      beam([19*cos(a),8.68,9+19*sin(a)],[27*cos(a),8.68,9+27*sin(a)],.1,white)
    }
  })
}
