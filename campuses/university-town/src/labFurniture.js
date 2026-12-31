// Coordinates are local metres, looking from the doorway down the +Z aisle.
// The displays and scale models are decorative. Keep the door, windows and
// two crossing aisles clear, including the chair backs and the moving avatar.
const ink=0x233842,black=0x202a31,steel=0x667982,silver=0xc3d0d2,white=0xf4f2e8
const wood=0xe8bc83,amber=0xffb240,orange=0xeb7325,blue=0x6dc7e8,mint=0x74e1ca
const accents={
  computing:0x28759d,electronics:0x137a77,robotics:0xc96729,materials:0x577085,
  chemistry:0x27878b,environment:0x458365,civil:0x3a6785,optics:0x404a85,
  design:0xb65639,medical:0x31839b
}
const sides=[-1,1],half=Math.PI/2

export function furnishLab(k,room){
  const {box:b,cyl,ell,line}=k
  const seats=[]
  const {width,depth,kind}=room,accent=accents[kind]??accents.computing
  const seed=Array.from(String(room.name)+room.code).reduce((n,ch)=>31*n+ch.charCodeAt(0)|0,0)>>>0
  const wall=width/2,span=Math.min(wall-2.03,5),centre=1.37+span/2
  const top=.8
  function base(x,z,w,d){
    k.solid(x,z,w,d)
    k.shadow(x,.019,z,w+.65,d+.58)
  }

  // One room plaque and a pinboard with sketches, a small chart and swatches.
  const u=-wall+.16,v=depth*.42
  b(steel,u,1.71,v,.079,1.65,3.14)
  b(white,u+.044,1.71,v,.02,1.57,3.06)
  k.sign(u+.058,2.21,v,3.06,.56,half,room.name??'实验室',String(room.code??''),'#'+accent.toString(16))
  for(let j=0;j<7;j++){
    const h=.13+((seed>>>(j*2))%5)*.094
    b(j===4?amber:accent,u+.06,1.09+h/2,v-1.27+j*.169,.011,h,.11)
  }
  for(let j=0;j<3;j++){
    const at=v+.14+j*.5
    b(0xd6e3e1,u+.066,1.434,at,.02,.672,.398)
    b(j?accent:amber,u+.08,1.654,at,.012,.082,.32)
    for(let t=0;t<3;t++)b(steel,u+.08,1.5-.112*t,at,.011,.023,.28-.05*t)
  }
  const sx=wall-.369,sz=depth*.72
  base(sx,sz,.46,1.88)
  b(white,sx,1.1,sz,.46,2.2,1.88)
  b(steel,sx-.231,1.41,sz,.012,1.38,1.77)
  for(let j=0;j<3;j++){
    const y=.74+j*.45
    b(silver,sx-.24,y,sz,.03,.043,1.77)
    for(let i=0;i<5;i++){
      const dz=sz-.67+i*.337,h=.27+.043*((i+j)%3)
      b([white,accent,0xd7c6a6,silver][(i+j)%4],sx-.238,y+h/2+.02,dz,.051,h,.29)
      b(ink,sx-.265,y+.22,dz,.01,.044,.13)
    }
  }
  for(const s of sides)b(accent,sx-.24,.38,sz+s*.453,.028,.626,.866)

  function bench(x,z,w,d,drawers=false,finish=wood){
    base(x,z,w,d)
    b(finish,x,top-.04,z,w,.08,d)
    b(steel,x,.68,z,w-.1,.09,d-.14)
    if(drawers){
      b(white,x,.37,z,w-.14,.69,d-.17)
      const n=Math.ceil(w/1.08),bay=(w-.18)/n
      for(let i=0;i<n;i++){
        const a=x+(i-(n-1)/2)*bay
        b(i%2?0xd9e4e1:accent,a,.387,z-d/2+.067,bay-.02,.59,.052)
        b(ink,a,.6,z-d/2+.028,.22,.028,.045)
      }
    }else for(const s of sides)for(const t of sides)
      b(steel,x+s*(w/2-.074),.37,z+t*(d/2-.094),.065,.74,.065)
  }
  function seat(x,z,stool=false,occupied=false){
    if(!occupied)seats.push({x,z})
    base(x,z,.53,.53)
    cyl(black,x,.055,z,.44,.07,.44)
    cyl(silver,x,.264,z,.078,.417,.078)
    if(stool)cyl(ink,x,.488,z,.414,.09,.414)
    else{
      b(ink,x,.474,z,.47,.086,.456)
      b(steel,x,.683,z-.202,.103,.42,.052)
      b(accent,x,.843,z-.222,.468,.343,.08,0,-.1)
    }
  }
  function monitor(x,z,mode){
    b(steel,x,top+.023,z,.29,.044,.18)
    b(steel,x,top+.16,z,.059,.3,.051)
    b(black,x,top+.362,z,.625,.392,.052)
    b(0x132d43,x,top+.367,z-.029,.59,.35,.009)
    if(mode==='scan'){
      for(const s of sides){
        ell(0x9fc6d1,x+s*.117,1.165,z-.036,.197,.276,.008)
        ell(0x405672,x+s*.117,1.17,z-.041,.125,.188,.008)
      }
    }else{
      b(accent,x+.223,1.167,z-.037,.123,.328,.007)
      for(let j=0;j<5;j++){
        const w=.14+((seed+j*3)%5)*.058
        b([blue,mint,white,amber][j%4],x+.115-w/2,1.29-j*.056,z-.039,w,.017,.006)
      }
    }
    b(black,x,.817,z-.375,.405,.034,.142)
    ell(steel,x-.267,.827,z-.373,.062,.04,.105)
  }

  function computers(x,z,mode){
    bench(x,z,span,.92,false,mode==='scan'?white:wood)
    const stations=Math.min(4,Math.floor(span/1.012))
    for(let i=0;i<stations;i++){
      const a=x+span*((i+.5)/stations-.5)
      monitor(a,z+.16,mode)
      b(ink,a+.386,.38,z+.06,.175,.57,.413)
      b(blue,a+.386,.609,z-.152,.113,.018,.011)
      const occupied=kind==='computing'&&stations>2&&i===1&&x>0&&z>depth/2
      seat(a,z-.77,false,occupied)
      if(occupied)k.person(a,.06,z-.77,0,0xb8d4cb,'',true)
    }
  }

  function electronics(x,z){
    bench(x,z,span,1.05,false,0x4a9995)
    const n=Math.min(3,Math.floor(span/1.19))
    for(let i=0;i<n;i++){
      const a=x+span*((i+.5)/n-.5)
      seat(a,z-.83,true)
      b(white,a,.998,z+.182,.75,.396,.35)
      b(black,a+.082,1,z,.466,.296,.025)
      for(let j=0;j<9;j++){
        const point=t=>[a-.12+t*.045,1+.091*Math.sin(t*1.45+i),z-.022]
        line(mint,point(j),point(j+1),.009)
      }
      for(const s of sides)cyl(s<0?ink:amber,a-.241,1+s*.072,z-.019,.078,.066,.078,0,half)
      b(0x256244,a,.82,z-.282,.424,.036,.242)
      b(black,a,.844,z-.282,.117,.029,.11)
      for(const s of sides)b(s<0?amber:silver,a+s*.14,.848,z-.282,.049,.045,.157)
    }
  }

  function robot(x,z,s){
    const w=Math.min(3.28,span)
    bench(x,z,w,1.52,true,black)
    const a=x+s*.39
    cyl(steel,a,.882,z,.63,.164,.63)
    cyl(orange,a,1.05,z,.48,.23,.48)
    const links=[[a,1.22,z],[x+s*.13,2.17,z+.13],[x-s*.51,1.87,z-.15],[x-s*.51,1.52,z-.15]]
    for(let i=0;i<3;i++){
      line(i===2?ink:orange,links[i],links[i+1],i===2?.075:.135)
      const [u,y,v]=links[i],size=i===2?.23:.344
      cyl(ink,u,y,v,size,.355,size,0,half)
      cyl(orange,u,y,v-.185,size*.68,.024,size*.68,0,half)
    }
    for(const t of sides)b(silver,x-s*.51+t*.095,1.476,z-.15,.04,.184,.076)
    b(steel,x-s*.51,.888,z-.15,.315,.173,.28)
    for(const t of sides)b(amber,x,.804,z+t*.706,w-.08,.009,.059)
  }
  function press(x,z){
    const w=Math.min(span,2.8)
    bench(x,z,w,1.31,true,0x99aeaf)
    b(ink,x,.927,z,1.42,.25,.918)
    for(const t of sides){
      cyl(silver,x+t*.52,1.691,z,.123,1.49,.123)
      b(black,x+t*.52,1.144,z,.212,.182,.24)
    }
    b(white,x,2.33,z,1.424,.334,.756)
    b(accent,x,2.33,z-.392,1.387,.125,.036)
    cyl(steel,x,1.99,z,.255,.49,.255)
    for(const y of [1.114,1.735])cyl(black,x,y,z,.482,.136,.482)
    b(0xc18a5d,x,1.426,z,.178,.492,.178)
  }
  function cabinet(x,z,hood){
    const w=Math.min(span,3.48)
    bench(x,z,w,1.36,true,ink)
    if(hood){
      b(0xb7ced2,x,1.47,z+.582,w,1.45,.118)
      for(const s of sides)b(white,x+s*(w/2-.064),1.51,z,.128,1.42,1.31)
      b(white,x,2.19,z,w,.38,1.34)
      b(accent,x,2.17,z-.67,w-.076,.217,.04)
      b(0x93b2be,x,1.848,z-.53,w-.213,.312,.035)
      b(silver,x,1.68,z-.53,w-.18,.038,.075)
      b(black,x+.414-w/2,2.17,z-.699,.348,.127,.022)
    }else{
      for(const s of sides)b(silver,x+s*(w/2-.116),1.228,z,.068,.858,.282)
      b(white,x,1.309,z,w-.136,.05,.41)
    }
    for(let j=0;j<7;j++){
      const u=x+((j%4)-1.5)*(w-.43)/4,t=j<4?top:hood?top:1.335
      const v=z+(j<4?-.207:.092),h=.138+.043*(j%3)
      cyl(j%2?0x9b5522:0xb8dce5,u,t+h/2,v,.128,h,.128)
      cyl(j%2?black:accent,u,t+h+.017,v,.084,.06,.084)
      cyl(white,u,t+.086,v,.131,.065,.131)
    }
  }

  function landscape(x,z){
    const w=Math.min(4,span)
    bench(x,z,w,1.72,true,wood)
    b(0x7dbbbc,x,.857,z,w-.07,.114,1.649)
    for(const s of sides){
      b(0x91b773,x,.921,z+s*.508,w-.071,.235,.619)
      for(let j=0;j<5;j++){
        const u=x+(j-2)*(w-.5)/5,v=z+s*(.39+.17*(j%2))
        const h=.22+((seed+j)%3)*.085
        cyl(0x6e5444,u,1.038+h*.35,v,.033,h*.7,.033)
        ell([0x407655,0x6a9c48,0x79af64][j%3],u,1.038+h*.77,v,.235,h,.251)
      }
    }
    b(white,x,1.053,z,.213,.06,.88)
    for(const t of sides)b(0xa5673c,x+t*.105,1.112,z,.016,.066,.846)
  }

  function survey(x,z){
    const w=Math.min(span,2.55)
    base(x,z,w,1.67)
    b(steel,x,.057,z,w,.114,1.67)
    b(0x96a4a6,x,.126,z,w-.07,.026,1.6)
    for(let i=0;i<3;i++){
      const a=i*2.094,dx=Math.sin(a)*.698,dz=Math.cos(a)*.698
      line(orange,[x+dx,.116,z+dz],[x,1.516,z],.052)
      line(steel,[x+dx,.129,z+dz],[x+dx*.67,.594,z+dz*.67],.055)
    }
    cyl(ink,x,1.523,z,.36,.096,.36)
    b(amber,x,1.681,z,.349,.246,.261)
    cyl(steel,x,1.738,z,.174,.462,.174,0,half)
    cyl(blue,x,1.738,z-.233,.126,.015,.126,0,half)
  }

  function truss(x,z){
    const w=Math.min(4.3,span)
    bench(x,z,w,1.45,true,white)
    const run=w-.18,step=run/6,left=x-run/2,h=.454+run*.111
    b(0x78888c,x,1.092,z,run,.068,.77)
    for(const s of sides){
      b(silver,x+s*(run/2-.156),.935,z,.19,.27,1.2)
      const v=z+s*.382
      b(ink,x,1.122,v,run+.055,.081,.068)
      b(orange,x,1.12+h,v,run+.055,.061,.066)
      for(let j=0;j<=6;j++){
        const p=left+step*j
        b(orange,p,1.12+h/2,v,.045,h,.045)
        if(j<6)line(orange,[p,1.12+h*(j%2),v],[p+step,1.12+h*(1-j%2),v],.028)
        if(s>0)b(ink,p,1.12+h,z,.048,.041,.793)
      }
    }
  }

  function opticalTable(x,z){
    const w=Math.min(span,3.76)
    bench(x,z,w,1.44,false,black)
    for(const d of [-.48,0,.48])b(steel,x,.815,z+d,w-.116,.03,.048)
    for(const t of sides){
      const u=x+t*(w/2-.22)
      b(0xd2d6da,u,.972,z,.251,.31,.64)
      b(accent,u,.973,z-.333,.214,.228,.032)
      b(mint,u,1.01,z-.355,.136,.03,.019)
    }
    for(let i=0;i<3;i++){
      const u=x+(i-1)*(w-.89)/3,v=z+(i%2?.32:-.18)
      cyl(silver,u,1.076,v,.043,.548,.043)
      cyl(black,u,.84,v,.17,.08,.17)
      cyl(black,u,1.372,v,.375,.093,.375,0,half)
      cyl(i===1?0xa49ddd:blue,u,1.372,v,.299,.101,.299,0,half)
      ell(0xddecff,u+.052,1.428,v-.052,.069,.127,.01,.18)
    }
  }

  function studio(x,z){
    const w=Math.min(3.82,span)
    bench(x,z,w,1.266)
    // The plan and the parallel straightedge lie on the same inclined board.
    b(0x8b603f,x,1.04,z,w-.14,.079,1.18,0,0,0,.36)
    b(0x315977,x,1.087,z,w-.25,.022,1.014,0,0,0,.309)
    for(let i=-3;i<=3;i++)b(white,x+i*(w-.46)/7,1.101,z,.01,.008,.759,0,0,0,.232)
    for(const s of sides)b(white,x,1.101+s*.106,z+s*.348,w-.409,.008,.011)
    b(amber,x,1.141,z+.011,w-.11,.04,.043)
    for(const s of sides)b(steel,x+s*(w/2-.198),.941,z+.442,.061,.288,.079)
    for(const s of sides)seat(x+s*w*.216,z-.915,true)
  }

  function skyline(x,z){
    const w=Math.min(span,3.98)
    bench(x,z,w,1.62,false,wood)
    b(0xd2dbbb,x,.86,z,w-.08,.12,1.498)
    for(const s of sides)for(let i=0;i<4;i++){
      const u=x+(i-1.5)*(w-.18)/4,v=z+s*.381,h=.199+.143*((seed+i*3+s+2)%5)
      const size=(w-.23)/5
      b(white,u,.92+h/2,v,size,h,.451)
      for(let j=.137;j<h-.02;j+=.156)b(0x56788b,u,.92+j,v,size+.008,.057,.458)
    }
  }

  function scanner(x,z){
    const w=Math.min(span,2.55),t=Math.min(.77,w*.455)
    base(x,z,w,2.02)
    b(0x9bb3be,x,.069,z,w,.138,2.02)
    b(white,x,.542,z+.46,t*1.75,.837,.772)
    for(const [size,color,d] of [[2,white,.86],[1.76,accent,.881],[1.53,silver,.902],[1.21,ink,.921],[1,black,.937]])
      cyl(color,x,1.199,z+.46,t*size,d,t*size,0,half)
    b(silver,x,.495,z-.599,.414,.714,.621)
    b(white,x,.842,z-.321,.609,.148,1.338)
    b(0xb5dfdd,x,.923,z-.321,.531,.035,1.287)
  }

  function headsets(x,z){
    bench(x,z,span,1.23,true,wood)
    for(const t of sides){
      const a=x+t*span*.23
      b(black,a,.97,z,.45,.235,.29)
      b(white,a,.979,z-.124,.47,.247,.114)
      b(ink,a,.99,z-.183,.402,.151,.032)
      b(silver,a,1.101,z+.107,.087,.081,.41)
      for(const s of sides){
        cyl(blue,a+s*.147,.991,z-.204,.037,.015,.037,0,half)
        b(white,a+s*.186,.998,z+.152,.042,.072,.293)
        cyl(ink,a+s*.315,.957,z-.16,.056,.299,.056,0,-.24)
        ell(white,a+s*.315,1.067,z-.166,.119,.095,.125)
      }
      b(ink,a,.966,z+.289,.391,.098,.051)
    }
  }
  function sensorBench(x,z){
    bench(x,z,span,1.15,true,steel)
    b(white,x,1.402,z+.411,span-.13,1.204,.117)
    for(let i=0;i<4;i++){
      const u=x+(i-1.5)*span*.219
      b(ink,u,1.48,z+.337,span*.187,.742,.076)
      b(0x247467,u,1.436,z+.293,span*.162,.55,.027)
      b(black,u,1.432,z+.251,.158,.145,.067)
      for(let j=-1;j<2;j++)b([amber,mint,blue][j+1],u+j*.062,1.603,z+.254,.035,.039,.073)
      b(white,u,.915,z-.079,.34,.223,.305)
      cyl(steel,u+.123,1.15,z-.079,.024,.334,.024)
      cyl(amber,u+.123,1.322,z-.079,.047,.035,.047)
    }
  }

  // Alternating hands give adjacent rooms different sight lines. Each type
  // has a distinctive first bay and a second bay for models or analysis.
  const computing=(x,z)=>computers(x,z)
  const layouts={
    computing:[computing,computing,computing,computing],
    electronics:[electronics,electronics,computing,electronics],
    robotics:[robot,electronics,computing,robot],
    materials:[press,computing,electronics,press],
    chemistry:[(x,z)=>cabinet(x,z,false),(x,z)=>cabinet(x,z,true),(x,z)=>cabinet(x,z,true),computing],
    environment:[landscape,survey,computing,landscape],
    civil:[truss,survey,skyline,truss],
    optics:[opticalTable,computing,electronics,opticalTable],
    design:[studio,skyline,computing,studio],
    medical:[scanner,(x,z)=>computers(x,z,'scan'),(x,z)=>computers(x,z,'scan'),scanner]
  }
  const special={vr:[headsets,computing,robot,headsets],iot:[sensorBench,computing,electronics,sensorBench],
    testing:[press,opticalTable,computing,press]}
  const layout=special[room.feature]??layouts[kind]??layouts.computing
  const hand=(seed>>>3)%2?1:-1
  for(let i=0;i<4;i++){
    const s=i%2?-hand:hand
    layout[i](centre*s,depth*(i<2?.29:.71),s)
  }
  return seats
}
