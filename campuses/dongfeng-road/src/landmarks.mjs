// Central teaching precinct. All dimensions are in metres. Local +Z faces
// the principal entrance. The two accessible blocks share this doorway
// contract with the floor plans: walls .25 m thick, 5 m clear at (0,d/2).
import {pi,cos,sin,abs,round,outline,edge} from './mesh.mjs'
import letters from './letters.json' with {type:'json'}

export const landmarks=[
  {id:'teaching',way:524438379,name:'七号楼',x:-36.67,z:-1.01,a:-.1145,w:37.6,d:22.4,floors:13},
  {id:'library',way:526804839,name:'图书馆',x:-47.97,z:-69.3,a:3.0128,w:56,d:55.8,floors:8},
  {id:'art',way:526804822,name:'五号楼 · 艺术与设计学院',x:-36.3,z:-134.2,a:-.0134,w:87.6,d:18.4,floors:8},
  {id:'museum',way:526804818,name:'浩泽莱德设计博物馆',x:-90.4,z:-61.9,a:1.4498,w:54.7,d:11.6,floors:4}
].map(s=>({...s,base:.18,dy:3.8}))

const warm='#f2eee2',rose='#ebccc0',roseShadow='#d2a7a0',cream='#eee0c6',
      sandstone='#d8c5ac',ink='#253940',frameWhite='#eae8d9',metal='#94a5a4',
      rust='#945439',wine='#7c4039',navy='#315770',shadow='#415457',
      roof='#b6b6a9',charcoal='#292e32',glass=['#53767c','#5e878c','#677f84','#4b6977','#78938f']
const both=[-1,1]

export function landmark(api,s){
  const {id,x,z,a,w,d,base,dy,floors,name}=s
  const {group,frame,box,quad,tri,rod,poly,beam,walls,block,keep,prism,label,indoorPlant}=api
  const H=base+dy*floors,teaching=id==='teaching',lib=id==='library',art=id==='art'
  const pane=(u,y,t,l,h,c)=>quad([u-l/2,y-h/2,t],[u+l/2,y-h/2,t],[u+l/2,y+h/2,t],[u-l/2,y+h/2,t],c)

  // Windows are layered indexed quads. Each curtain, sill and AC grille
  // also survives a static GLB export, without a runtime texture dependency.
  function window(u,y,l,h,n,offset=.035,colour=glass[0],detailed=false){
    pane(u,y,offset,l,h,ink)
    pane(u,y,offset+.019,l-.1,h-.13,colour)
    pane(u,y+h*.36,offset+.025,l-.14,h*.18,'#96a9a6')
    pane(u,y+h*.204,offset+.032,l,.055,frameWhite)
    for(let j=0;j<=n;j++){
      const X=u+(j/n-.5)*(l-.08)
      if(j<n && detailed && (j+round(y))%7===1)
        pane(X+l/n/2,y-h*.132,offset+.031,l/n-.07,.56*h,'#aebeb0')
      pane(X,y,offset+.047,j===0||j===n?.068:.045,h,frameWhite)
    }
    if(detailed)box(u,y-h/2-.046,offset+.069,l+.12,.091,.25,frameWhite)
  }
  function air(u,y,t=.27){
    box(u,y,t,.94,.58,.42,'#e6dece')
    pane(u+.24,y+.14,t+.22,.23,.085,'#6d939c')
    for(const k of both)box(u+k*.295,y-.315,t,.055,.06,.52,shadow)
    for(let j=0;j<10;j++){
      const fan=k=>[u-.078+cos(k*pi/5)*.238,y+sin(k*pi/5)*.238,t+.224]
      tri([u-.078,y,t+.224],fan(j),fan(j+1),'#5c6566')
    }
    for(let j=-2;j<=2;j++)pane(u-.078,y+j*.077,t+.235,.405,.017,'#adb6b1')
  }
  function trim(u,y,t,l,h,labelText,bg,fg){
    box(u,y,t,l+.056,h+.056,.065,ink)
    label(u,y,t+.038,l,h,labelText,bg,fg)
  }
  function doorLeaves(t){
    for(const k of both){
      const u=k*1.115
      pane(u,1.245,t,2.226,.101,'#729b9f')
      pane(u,.26,t,2.226,.183,metal)
      for(let j=0;j<2;j++){
        const x=k*(.13+1.84*j)
        box(x,1.33,t+.103,.054,.88,.059,frameWhite)
        for(const q of both)box(x,1.33+q*.393,t+.046,.052,.051,.105,metal)
      }
    }
  }
  function roofKit(u,v,y=H){
    box(u,y+.82,v,4,1.64,3.5,'#d4c9b3')
    box(u,y+1.72,v,4.28,.18,3.76,warm)
    for(const k of both){
      box(u+k*.99,y+.81,v+1.768,1.23,1.15,.06,shadow)
      for(let j=-3;j<=3;j++)pane(u+k*.99,y+.82+j*.145,v+1.817,1.22,.053,metal)
      rod(u+k*.96,y+2.29,v,.685,1,metal,12)
      for(let j=0;j<3;j++)rod(u+k*.96,y+1.91+j*.415,v,.702,.066,frameWhite,12)
    }
  }
  function cornice(l,y,t=.05){
    box(0,y+.36,t,l,.73,.2,sandstone)
    box(0,y+.755,t,l+.042,.086,.255,warm)
  }
  function shell(){
    // Four independent walls. No obstruction crosses either threshold.
    block(0,0,w,d)
    const wall=teaching?rose:cream
    for(const k of both) {
      box(k*(w/2-.125),H/2,0,.25,H,d-.5,wall)
      box(k*(w+5)/4,H/2,d/2-.125,(w-5)/2,H,.25,wall)
    }
    box(0,H/2,-d/2+.125,w,H,.25,wall)
    const lintel=2.72+base
    box(0,(H+lintel)/2,d/2-.125,5,H-lintel,.25,wall)
    box(0,base/2,d/2+.40,5,base,1.16,'#cfc0a8')
    for(let j=0;j<3;j++)pane(0,.055+.047*j,d/2+.991,5,.016,'#82766a')
    if(teaching)box(0,H+.1,0,w,.2,d,roof)
    else{
      // Atrium light well and its four triangulated louvred roof edges.
      for(const k of both){
        box(0,H+.1,k*(d/2+8.5)/2,w,.2,d/2-8.5,roof)
        box(k*(w/2+10)/2,H+.1,0,w/2-10,.2,17,roof)
      }
      for(let i=0;i<4;i++){
        const a=i*pi/2,l=i%2?17:20,r=i%2?10:8.5,n=round(l/1.4)
        frame(-sin(a)*r,cos(a)*r,a,()=>{
          box(0,H+.27,.125,l,.28,.25,cream)
          const pt=(j,h=0)=>[l*(j/n-.5),H+.43+h,h?1.08:0]
          beam(pt(0),pt(n),.058,metal)
          beam(pt(0,.84),pt(n,.84),.058,metal)
          for(let j=0;j<n;j++){
            beam(pt(j),pt(j,.84),.043,shadow)
            beam(pt(j),pt(j+1,.84),.032,metal)
            beam(pt(j,.84),pt(j+1),.032,metal)
          }
        })
      }
    }
  }
  function entrance(){
    // Lift the canopy clear of the headroom and keep both jambs at x=±2.5.
    const post=teaching?'#666761':'#d4c3ad',fascia=teaching?'#a45847':'#73463d'
    for(const k of both){
      const l=teaching?6.5:8.7
      window(k*(2.5+l/2),base+1.37,l,2.74,round(l/1.25),.03,'#35595d',true)
      box(k*2.56,base+1.35,.142,.117,2.7,.22,metal)
      box(k*2.66,base+1.31,.219,.044,.74,.059,frameWhite)
      for(const X of [3.7,teaching?8.15:10.15]){
        rod(k*X,1.63,2.11,.48,3.24,post,20)
        rod(k*X,3.045,2.11,.485,.42,post,20,.84)
        rod(k*X,.22,2.11,.51,.19,shadow,20)
        rod(k*X,3.259,2.11,.85,.048,metal,20)
      }
      indoorPlant(k*5.15,base,.85,1.28)
    }
    window(0,base+2.91,5,.37,5,.019,'#506769')
    const width=teaching?20.7:24
    box(0,3.365,1.72,width,.24,3.65,warm)
    box(0,3.733,3.52,width+.04,.85,.37,fascia)
    box(0,4.171,3.52,width+.09,.064,.403,'#dbb084')
    for(let j=-4;j<=4;j++)rod(j*2.13,3.24,1.16,.138,.045,'#fff4cb',12)
    if(teaching){
      trim(0,3.742,3.707,7.1,.725,'七 号 楼    ·    07',fascia,'#fff1cc')
      trim(6.26,1.52,.17,1.02,.69,'教学区\n07','#1d6863',warm)
    }else{
      // Actual geometry for the gold characters on the oxblood canopy.
      Array.from('图书馆').forEach((c,i)=>{
        for(const [a,b,c1,d,e,f] of letters[c]){
          const p=(u,v)=>[(i-1)*1.16+(u-.5)*.85,3.73+(v-.5)*.85,3.72]
          tri(p(a,b),p(c1,d),p(e,f),'#ffd873')
        }
      })
      trim(6.5,1.38,.156,1.86,.55,'图书馆  LIBRARY','#6d453f',warm)
    }
  }
  // Seventh teaching building, photographed from the south. The two
  // semicircular stair towers stay entirely outside the interior envelope.
  function tower(u){
    const R=2.985,T=H+7.04,L=base+dy
    const p=[[u-R,0],[u-R,.13]]
    for(let j=1;j<=24;j++)p.push([u-R*cos(pi*j/24),.13+R*sin(pi*j/24)])
    p.push([u+R,0])
    prism(p,0,T,rose)
    prism(p,T,T+.14,warm)
    const joint=p.map(([x,z])=>[u+(x-u)*1.003,z*1.003])
    for(let k=1;k<floors+2;k++)walls(joint,k*dy,k*dy+.03,roseShadow)
    // Vertical strip with a semicircular head and a separate round light.
    const point=(x,y,z=.03)=>[u+x,y,.13+Math.sqrt(R*R-x*x)+z]
    for(let i=0;i<6;i++){
      const left=(i-3)*.23,right=left+.23
      quad(point(left,L),point(right,L),point(right,H+1.05),point(left,H+1.05),navy)
    }
    for(let k=1;k<=floors;k++){
      const y=base+k*dy
      for(let j=0;j<6;j++){
        const left=(j-3)*.23,right=left+.23
        quad(point(left,y,.055),point(right,y,.055),point(right,y+.13,.055),point(left,y+.13,.055),ink)
      }
    }
    for(let j=0;j<24;j++){
      const arc=(k,h)=>point(cos(k*pi/12)*.69,h+sin(k*pi/12)*.69,.04)
      for(const h of [H+1.05,H+3.95])tri(point(0,h,.04),arc(j,h),arc(j+1,h),navy)
    }
    for(const k of both)box(u+k*.71,(H+1.05+L)/2,R+.085,.093,H+1.05-L,.13,shadow)
  }
  function crown(){
    // Three through-openings above the central strip of windows.
    const y=H+2.89,r=1.12,t=.79,c=rose
    box(0,H+.885,t/2,26,1.77,t,c)
    box(0,H+5.03,t/2,26,2.04,t,c)
    for(const u of [-12.2125,-4,4,12.2125])box(u,y,t/2,abs(u)>8?1.575:1.15,r*2,t,c)
    for(const u of [-8,0,8])for(const side of both){
      // End caps above and below each half-circle.
      const X=u+side*2.305
      for(const v of both){
        const arc=(j,z)=>[X+side*r*cos(j*pi/20),y+v*r*sin(j*pi/20),z]
        for(let j=0;j<10;j++){
          tri([X+side*r,y+v*r,t],arc(j,t),arc(j+1,t),c)
          tri([X+side*r,y+v*r,0],arc(j,0),arc(j+1,0),c)
          quad(arc(j,0),arc(j,t),arc(j+1,t),arc(j+1,0),roseShadow)
        }
      }
    }
    box(0,H+6.088,t/2,26.11,.078,t+.13,warm)
    box(0,H+2.685,-.074,24,.095,.091,metal)
    for(let i=-28;i<=28;i++)box(i*.427,H+2.25,-.062,.035,.86,.041,metal)
  }
  function seven(){
    frame(0,d/2,0,()=>{
      for(const k of both){
        tower(k*15.63)
        pane(k*11.56,(H+dy)/2,.029,2.26,H-dy,ink)
        for(let j=1;j<floors;j++)pane(k*11.56,base+dy*j+1.9,.055,2.02,3.52,shadow)
      }
      for(let j=1;j<floors;j++){
        const y=base+j*dy
        window(0,y+1.94,21.05,2.06,15,.039,glass[(j+2)%5],true)
        for(let k of [-1,1])pane(0,y+1.92+k*1.38,.026,21,.035,roseShadow)
        for(let k=-4;k<=4;k++)pane(k*2.33,y+.13,.027,.035,1.49,roseShadow)
        if(j>=floors-2)for(let k=-36;k<=36;k++)pane(k*.29,y+1.94,.24,.026,2.03,metal)
      }
      for(const k of both)window(k*10.77,1.81,2.83,2.32,2,.048,glass[0])
      crown()
      entrance()
    })
    frame(0,-d/2,pi,()=>{
      for(let j=0;j<floors;j++){
        const y=base+j*dy
        for(let n=-4;n<=4;n++){
          window(n*4.02,y+1.94,3.38,2.13,3,.055,glass[(j+n+9)%5])
          if((j*2+n+15)%5===0 && j>0)air(n*4.02+.73,y+.45)
        }
        box(0,y+3.52,.12,w,.19,.43,warm)
      }
      cornice(w,H+.2,-.1)
    })
    for(const k of both){
      frame(k*w/2,0,-k*pi/2,()=>{
        for(let j=0;j<floors;j++)for(let n=-2;n<=2;n++) {
          if(j<10 && abs(n)<1.5)continue
          window(n*3.95,base+dy*j+1.89,1.92,2.14,2,.054,glass[(j+n+2)%5])
        }
        for(let n of both)box(n*9.62,H/2,.06,.4,H,.27,roseShadow)
        cornice(d,H+.2,-.12)
      })
      // Asymmetric wing footprints follow way 524438379.
      const left=k<0,u=left?-29.8:30.05,v=left?-2.12:-.81,
            l=left?22:22.5,depth=left?8.95:7.46,h=base+dy*10
      frame(u,v,0,()=>{
        block(0,0,l,depth)
        box(0,h/2,0,l,h,depth,rose)
        box(0,h+.075,0,l,.15,depth,roof)
        for(const side of both)frame(0,side*depth/2,side===1?0:pi,()=>{
          for(let j=0;j<10;j++){
            const y=base+j*dy
            for(let n=-2;n<=2;n++){
              const u=n*4.01
              window(u,y+1.94,3.36,2.03,3,.039,glass[(n+j+2)%5],side===1)
              if((n+j)%4===0&&j>0)air(u+.72,y+.49)
            }
            if(side===1&&j>0&&j<9){
              box(0,y,.69,l,.27,1.48,warm)
              box(0,y+.53,1.34,l,1.09,.22,rose)
              box(0,y+1.12,1.34,l,.13,.265,warm)
              for(let n=-2;n<=2;n++)pane(n*4.01,y+.52,1.467,.038,1.02,roseShadow)
            }
          }
          if(side===1)for(const u of both)box(u*(l/2-.28),h/2,.56,.53,h,1.34,rose)
          cornice(l,h+.15,-.09)
        })
        frame(k*l/2,0,-k*pi/2,()=>{
          for(let j=0;j<10;j++)for(const jx of both)window(jx*1.54,j*dy+2.14,1.45,2.1,2)
          cornice(depth,h+.15,-.1)
        })
        roofKit(k*5,0,h+.15)
      })
      roofKit(k*10.4,-3.35,H+.2)
      box(k*14.12,H+3.05,8.8,3,5.95,5,rose)
      box(k*14.12,H+6.07,8.8,3.22,.15,5.24,warm)
    }
  }
  function library(){
    frame(0,d/2,0,()=>{
      // Shallow pitched gable, green ribbon windows, two cantilevered ends.
      const green=['#42665c','#557968','#557466','#738d7e']
      for(let j=1;j<floors;j++){
        let y=base+j*dy
        window(0,y+1.91,12.85,2.08,10,.055,green[j%4],true)
        box(0,y+3.26,.25,13.05,.19,.63,cream)
        for(let k of both){
          window(k*11.94,y+1.93,7.04,2.11,6,.048,green[(j+1)%4],true)
          box(k*11.94,y+3.24,.18,7.09,.17,.53,warm)
          if(j>1)for(let n=0;n<4;n++){
            if((n+j*3)%7===0)continue
            air(k*(9.29+n*1.74),y+.455,.34)
          }
          if(j<7)for(let n=0;n<2;n++){
            window(k*(18.4+n*4),y+1.86,1.88,2.44,2,.07,green[(j+n)%4])
            if(j>1)air(k*(18.4+n*4),y+.47)
          }
        }
      }
      for(const k of both){
        box(k*7.51,H/2,.57,2.12,H,1.15,cream)
        box(k*7.51,H/2,1.16,1.94,H,.09,'#ebdcc7')
        box(k*19.97,H-1.11,.42,8.81,6.59,.97,cream)
        box(k*25.98,H-1.11,.82,4.12,6.59,1.69,cream)
        for(let j=0;j<4;j++)window(k*(17.44+1.84*j),H-1.06,.88,2.6,1,1.017,navy)
        for(let j=0;j<3;j++)box(k*20.76,H-1.41+j*.326,1.009,10.1,.06,.068,sandstone)
        for(let j=0;j<5;j++){
          const u=k*(12.61+3.23*j)
          window(u,1.96,2.44,2.39,2,.045,'#456962')
        }
        box(k*7.51,H+1.72,.57,2.12,3.46,1.15,cream)
        box(k*21.78,H+2.26,.82,12.5,.22,1.87,warm)
        box(k*20.01,H+2.16,-.088,8.84,.26,.4,sandstone)
      }
      box(0,H+1.79,.62,17.13,3.59,1.24,cream)
      tri([-8.56,H+3.58,1.24],[8.56,H+3.58,1.24],[0,H+5.18,1.24],cream)
      tri([-8.56,H+3.58,0],[8.56,H+3.58,0],[0,H+5.18,0],cream)
      for(const k of both){
        quad([0,H+5.18,0],[k*8.56,H+3.58,0],[k*8.56,H+3.58,1.24],[0,H+5.18,1.24],warm)
      }
      window(0,H+1.64,12.84,2.96,4,1.256,green[2])
      for(let j=-1;j<=1;j++)box(j*3.21,H+1.66,1.37,.195,3.12,.2,warm)
      box(0,H+1.6,1.37,13,.194,.197,warm)
      entrance()
    })
    for(let i=1;i<4;i++){
      const a=i*pi/2,l=i===2?w:d,r=i===2?d:w
      frame(-sin(a)*r/2,cos(a)*r/2,a,()=>{
        for(let j=0;j<floors;j++){
          const y=base+j*dy
          for(let n=-6;n<=6;n++){
            const u=n*(l-3)/13
            window(u,y+1.89,3.41,2.06,3,.041,glass[(j+n+6)%5])
            if(j&&(j*2+n+11)%5===1)air(u+.61,y+.393)
          }
          box(0,y+3.12,.17,l,.18,.51,warm)
        }
        for(let j=-2;j<=2;j++)box(j*(l-3)/5,H/2,.24,.53,H,.59,cream)
        cornice(l,H+.2,-.1)
      })
    }
    for(const k of both)for(const side of both)roofKit(k*19,side*16,H+.22)
  }
  // Artwork, closure and OSM perimeter for the two exhibition buildings.
  function exhibition(){
    // Keep the surveyed stepped footprint rather than enclosing it in a box.
    const p=outline(s.way).map(([X,Z])=>[(X-x)*cos(a)+(Z-z)*sin(a),(Z-z)*cos(a)-(X-x)*sin(a)])
    keep(p,1.2)
    prism(p,.005,H,art?'#ead3c9':warm)
    poly(p,H+.02,roof)
    p.forEach((pt,i)=>edge(p,i,(u,v,l,A)=>frame(u,v,A+pi,()=>{
      const front=abs(v-d/2)<.12&&l>35
      cornice(l,H,-.135)
      const n=Math.max(1,round(l/(art?4.3:3.8))),pitch=l/n
      if(l<2.8)return
      for(let j=0;j<floors;j++){
        const y=base+dy*j
        for(let k=0;k<n;k++){
          const U=(k+.5-n/2)*pitch
          if(front&&Math.abs(u+U)<(art?9:8)&&j<(art?2:1))continue
          window(U,y+1.91,pitch*.845,2.15,3,.053,glass[(j+2*k)%5],front)
          if(art&&j>0&&(k+j*3)%4===0)air(U+.47,y+.45)
          if(art)box(U,y+3.08,.21,pitch*.94,.19,.52,warm)
        }
      }
      for(let j=0;j<=n;j++){
        const X=(j/n-.5)*(l-.39)
        if(art){
          box(X,H/2,.24,.42,H,.59,frameWhite)
        }else{
          box(X,H/2,.16,.65,H,.53,wine)
          for(const k of both)box(X+k*.366,H/2,.29,.053,H,.19,warm)
          box(X,H/2,.448,.07,H,.03,'#9d5e56')
        }
      }
      box(0,.335,.13,l,.47,.272,art?rust:'#383332')
      if(art){
        box(0,H-.07,.34,l,.28,.93,frameWhite)
        for(let j=0;j<n;j++){
          const U=(j+.5-n/2)*pitch
          pane(U,H+.382,.016,1.22,.37,'#434950')
        }
      }
    })))
    frame(0,d/2,0,()=>{
      if(art){
        // Folded weathering-steel surround with a double-height glass lobby.
        box(0,3.47,1.04,19.1,6.89,1.93,charcoal)
        window(0,3.61,17.87,6.57,10,2.036,ink)
        for(const k of both)box(k*9.39,3.81,1.47,.51,7.57,2.65,rust)
        box(0,7.07,1.54,19.28,1.75,2.55,rust)
        box(-9.48,6.93,1.01,5.94,1.44,1.69,'#a35636')
        for(const k of both)box(k*2.33,1.65,2.34,.115,3.12,.185,ink)
        box(0,3.19,2.34,4.79,.19,.185,ink)
        window(0,1.65,4.53,2.94,4,2.39,'#324b52')
        doorLeaves(2.456)
        label(-.32,7.05,2.83,7.43,1.41,'艺术与设计学院\nSCHOOL OF ART & DESIGN',rust,warm)
        for(const k of both){
          box(k*6.06,3.25,2.21,2.33,5.09,.26,ink)
          label(k*6.06,3.25,2.36,2.22,4.92,k<0?'设计教育\n论坛\n\nDesign\nForum':'艺术\n与设计\n\nART\nDESIGN',k<0?'#163797':'#dd832f',warm)
        }
      }else{
        // Original dark steel projecting canopy and terracotta pilasters.
        box(0,1.82,.39,16.2,3.62,.91,charcoal)
        window(0,1.68,15.95,3.11,12,.884,ink)
        window(0,1.51,4.53,2.74,4,.963,'#2e464a')
        doorLeaves(1.028)
        box(0,3.62,1.43,17,.72,3.18,charcoal)
        for(let j=-6;j<=6;j++)box(1.275*j,3.24,1.87,1.18,.057,2.14,'#fff6df')
        label(0,3.62,3.034,12.5,.62,'GDUT HZReindl Design Museum',charcoal,warm)
        for(const k of both){
          box(k*9.53,8.53,.713,2.76,8.47,.077,charcoal)
          label(k*9.53,8.53,.776,2.64,8.35,k>0?'设计\n博物馆\n\nMUSEUM\nDESIGN':'浩泽\n莱德\n\nGDUT\nDESIGN',k>0?'#ad3136':warm,k>0?warm:'#b1302f')
        }
      }
      box(0,.079,1.84,art?20:17.7,.158,3.77,'#cdc4b0')
      block(0,1.51,art?20:17.7,3.08)
    })
    for(const k of both)roofKit(k*(art?29:16),0,H+.022)
    if(art){
      box(-19,H+1.24,0,4.94,2.45,12.8,'#d9c3a8')
      box(-19,H+2.49,0,5.15,.17,13.07,warm)
      for(let k=-3;k<=3;k++)pane(-19,H+1.21+k*.244,6.428,3.25,.12,metal)
    }
  }
  group(name)
  frame(x,z,a,()=>{
    if(teaching||lib){
      shell()
      if(teaching)seven()
      else library()
    }else exhibition()
  })
}
