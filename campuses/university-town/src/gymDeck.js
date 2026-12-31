import {buildPoolDrive,poolRampWalk} from './poolDrive.js'
import * as T from 'three'
import {gymBridge,buildParkLanding,parkBank} from './gymPark.js'
import {courtStair,courtStairLevel,poolLevel as galleryY,poolWestLevel,poolDecks,poolDeckHeight,trackDecks,trackOpening,trackStairHeight,buildTrackAccess,returnBay} from './trackAccess.js'
import {hallKit} from './campusHallKit.js'
import {buildGymWest,westGallery,westHeight,westOpening} from './gymWest.js'
import {buildGymCourts} from './gymCourts.js'
import {buildPoolFront} from './gymPool.js'
import {wireMesh} from './sportsFence.js'

const top=gymBridge.top, ivory=0xf4eddb, trim=0xbdb8ab, metal=0x869398, glass=0x456575, green=0x215950
const wells=[[635,469.5,1],[635,540.5,1]]
// West, east, north, south. Leave the stair wells open through the east
// deck and share the same perimeter for railings and collision checks.
const slabs=[
  ...westGallery,
  [600,635,462,546],[649,686,462,546],
  [635,649,462,wells[0][1]-2.5],[635,649,wells[0][1]+2.5,wells[1][1]-2.5],[635,649,wells[1][1]+2.5,546],
  [686,691,509,515],[686,691,549,555],[623,629,gymBridge.head,462],
  ...trackDecks
]
const galleryStart=680, galleryEnd=782
const rooms=[693,713,753,773]
const stairFoot=673, stairZ=607.4, halfWidth=1.32
const flights=[[610,549,1],[gymBridge.x+gymBridge.half,396,1],...wells]
const inside=(x,z)=>slabs.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d)
const atLanding=(x,z)=>z<gymBridge.head&&Math.abs(x-gymBridge.x)<gymBridge.half
const atExit=(x,z)=>x>=690&&x<=693&&z>471&&z<593
const stair=(x,z)=>flights.find(([u,v,s])=>Math.abs(z-v)<=2.5&&(x-u)*s>=0&&(x-u)*s<=14)
// The long openings under the pool walk are set back behind a white
// frame. Keep the equipment door and the two through-aisles clear.
function poolWall(k,upper){
  const {box,out,solid}=k,white=0xf6f4ec
  for(const [a,b,bays] of [[573,602.5,4],[624,652,4]]){
    const x=(a+b)/2,w=b-a,pitch=w/bays
    out(0x97948b,x,.29,608.8,w,.58,.44)
    out(white,x,.76,608.76,w,.4,.36)
    out(white,x,2.96,608.78,w,.62,.46)
    for(let i=0;i<bays;i++){
      const u=a+i*pitch
      out(white,u+.23,1.8,608.78,.46,1.76,.46)
      box(0x24363e,u+pitch/2+.23,1.8,608.7,pitch-.46,1.76,.12)
      for(let j=1;j<=3;j++)box(metal,u+.46+(pitch-.46)*j/4,1.8,608.82,.055,1.76,.12)
      box(metal,u+pitch/2+.23,2.19,608.82,pitch-.46,.055,.12)
    }
    solid(x,608.74,w,.55)
  }
  // Continue the white lintel around the corner. The taller openings
  // below it lead to the pool aisle, the service lane and the stairs.
  for(const x of [652.2,657.24,664,669]){
    const h=x<657?3.24:6.54
    out(white,x,h/2,608.78,.48,h,.46)
    out(0xb2aca0,x,.28,608.78,.6,.56,.57)
    solid(x,608.78,.6,.57)
  }
  out(white,668.5,6.02,608.78,23,1.04,.46)
  out(white,668.5,3.39,608.82,23,.27,.64)
  for(const x of [657.24,664,669])upper.solid(x,608.78,.48,.46,galleryY)
  // The front row supports the low gallery above the east bleachers.
  for(let z=567;z<602;z+=5.5){
    out(ivory,652.26,1.62,z,.44,3.24,.44)
    solid(652.26,z,.44,.44)
  }
  // The little white roof frame straddles the promenade. Its dark well
  // is visible from above, and pedestrians can pass beneath it east-west.
  const cx=614.3,w=8.6,h=galleryY+3.13
  for(const z of [603.47,608.53]){
    for(const x of [cx-w/2+.24,cx+w/2-.24])out(white,x,galleryY+1.44,z,.48,2.88,.48)
    out(white,cx,galleryY+.79,z,w,.65,.34)
    box(0x354954,cx,galleryY+1.92,z,w-.5,1.61,.09)
    for(let i=-2;i<=2;i++)out(white,cx+i*1.32,galleryY+1.92,z,.095,1.61,.16)
    upper.solid(cx,z,w,.48)
    out(white,cx,h,z,w,.81,.47)
  }
  for(const x of [cx-w/2+.24,cx+w/2-.24])out(white,x,h,606,.48,.81,4.59)
  box(0x343337,cx,h-.23,606,w-.47,.16,4.67)
  for(let i=-2;i<=2;i++)box(0x514e4c,cx+i*1.45,h-.13,606,.048,.05,4.6)
  box(0xfff5dc,cx,h-.34,606,2.8,.09,.25)
}

function standApron(k,upper,pillar){
  const {box,out}=k
  // Keep the lower west gate, and both the north-south and east-west
  // ground routes open between the supports.
  for(const z of [565,578,590,601]){
    for(const x of [666,676])pillar(x,z)
    out(ivory,671.25,6.24,z,28.5,.6,.46)
    for(const x of [660,671,681])box(0xfff3d2,x,5.91,z,2.36,.06,.22)
  }
  for(const x of [666,676])out(ivory,x,6.35,574,.42,.38,58)

  // Flush drainage strips run along the edge of each tiled walk.
  box(0x887e72,685.55,top+.005,583.5,.14,.01,39)
  box(0x887e72,657.43,top+.005,581.5,.14,.01,43)
  // Cream fascia on the back of the two higher blue seating sections.
  for(const z of [483,581]){
    out(0xf8f6eb,686.29,top+.88,z,.34,1.76,23.6)
    out(ivory,686.28,top+1.79,z,.54,.12,23.76)
    for(let i=-2;i<=2;i++){
      const v=z+i*4.68
      box(0x6c7773,686.09,top+1.17,v,.08,.61,4.18)
      for(const dz of [-1,0,1])box(0xd7d6c9,686.035,top+1.17,v+dz,.055,.62,.055)
      out(0xf6f3e9,686.03,top+.83,v,.22,.1,4.26)
    }
  }
  // Low white rims with recessed louvres, parallel to the grandstand.
  for(const z of [483,526.5]){
    const x=671.85
    out(0xece9df,x,top+.27,z,2.04,.54,10.4)
    box(0x373b3d,x,top+.55,z,1.54,.04,9.88)
    for(const dx of [-.91,.91])out(ivory,x+dx,top+.67,z,.22,.26,10.4)
    for(const dz of [-5.07,5.07])out(ivory,x,top+.67,z+dz,1.6,.26,.26)
    for(let j=-12;j<=12;j++)box(0x666b69,x,top+.6,z+j*.39,1.55,.075,.11,0,.42)
    upper.solid(x,z,2.04,10.4)
  }
}

function trackPortal(k,upper){
  const {out,box,line}=k,red=0xcf2231,cx=725.5,cz=606.2
  // Carry the red piers down the court elevation, outside both walkways.
  for(const x of [723,728]){
    for(const z of [603.8,608.6]){
      out(red,x,top+1.69,z,.66,3.38,.66)
      upper.solid(x,z,.66,.66)
    }
    out(red,x,3.3,609.23,.65,6.6,.5)
    out(ivory,x,.27,609.23,.88,.54,.7)
    k.solid(x,609.23,.88,.7)
  }
  box(0xb5202d,cx,1.61,603.038,5.45,3.07,.06)
  for(let i=-8;i<=8;i++)box(0x912029,cx+i*.304,1.61,602.989,.044,3.07,.045)
  out(red,cx,10.57,cz,5.76,.5,5.56)
  out(0x493e39,cx,10.9,cz,6.28,.22,6.08)
  k.column(0xb5aba2,cx,11.17,cz,2.47,.35,2.47)

  // Contrasting steel facets and raised seams keep the sculpture legible
  // against the sky even when the scene has no reflection environment.
  const radius=2.07,cy=13.32
  const g=new T.IcosahedronGeometry(radius,1),n=g.attributes.normal,colors=[]
  g.computeVertexNormals()
  for(let i=0;i<n.count;i+=3){
    const t=n.getY(i),glint=Math.max(0,n.getZ(i)*.8-n.getX(i)*.54+t*.26)
    const color=new T.Color(t>.42?0xbdddf2:t>0?0xf3f6f5:t>-.46?0x556776:0xa89a81)
      .multiplyScalar(.58+.32*Math.cos(i*1.7)+glint**11)
    for(let j=0;j<3;j++)colors.push(...color.toArray())
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const globe=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,specular:0xffffff,shininess:34,flatShading:true}))
  globe.position.set(cx,cy,cz)
  globe.name='北田径场 · 银色球雕'
  globe.castShadow=true
  k.group.add(globe)
  const edges=new T.EdgesGeometry(g),v=edges.attributes.position
  const point=i=>[cx+v.getX(i),cy+v.getY(i),cz+v.getZ(i)]
  for(let i=0;i<v.count;i+=2)line(0xdde6e6,point(i),point(i+1),.038)
  edges.dispose()
}

export function buildGymDeck(scene){
  const k=hallKit(scene,'体育馆 · 架空连廊',0,0)
  const {box,out,line,cyl,ell,solid,sign}=k
  const upper=hallKit(scene,'体育馆 · 看台平台',0,0)
  buildGymCourts(k)
  buildGymWest(k,rail,pillar)
  function pillar(x,z){
    const deck=poolDeckHeight(x,z)??top
    const height=deck-(deck===galleryY?.37:.48)
    k.column(ivory,x,height/2,z,.61,height,.61)
    cyl(trim,x,.35,z,.75,.7,.75)
    out(trim,x,height-.26,z,1.18,.52,1.18)
    solid(x,z,.78,.78)
  }
  function rail(x,z,u,v,h=top,y=h){
    if(h===top&&y===top&&z===v&&(z===603||z===609)){
      const cx=(x+u)/2,w=u-x
      out(0xf4f2e9,cx,top+.38,z,w,.76,.25)
      box(0xa9a69d,cx,top+.81,z,w,.1,.33)
      line(metal,[x,top+1.07,z],[u,top+1.07,z],.044)
      const count=Math.ceil(w/2.85)
      for(let i=0;i<=count;i++)cyl(metal,x+w*i/count,top+.96,z,.06,.25,.06)
      return
    }
    if(z<462&&v<=462){
      // Weathered coping and a continuous warm metal handrail along the span.
      line(0xab9779,[x,h+.08,z],[u,y+.08,v],.092)
      line(0x957552,[x,h+1.12,z],[u,y+1.12,v],.061)
    }
    const n=Math.ceil(Math.hypot(x-u,z-v)/2.5)
    for(const dh of [.27,.52,.77,1.06])line(0xf2f3ef,[x,h+dh,z],[u,y+dh,v],.037)
    for(let i=0;i<=n;i++)cyl(0xe8ebe8,x+(u-x)*i/n,h+(y-h)*i/n+.54,z+(v-z)*i/n,.083,1.08,.083)
  }
  // The west stair turns off the lower gallery, below the upper flight.
  rail(564,564,573,564,galleryY)
  rail(564,564,564,568,galleryY)
  k.floor([[564,596],[573,596],[573,600],[564,600]],.057,'#c4c1ba')
  for(let i=0;i<4;i++){
    const start=568+i*7.5,end=start+5.5,tread=5.5/6
    for(let j=0;j<6;j++){
      const z=start+j*tread,h=poolWestLevel(568.5,z)
      out(0xc4c1ba,568.5,h/2,z+tread/2,9,h,tread)
      box(ivory,568.5,h,z+tread-.04,9,.012,.07)
    }
    const low=poolWestLevel(568.5,end)
    if(i<3)out(0xc4c1ba,568.5,low/2,end+1,9,low,2)
    for(const x of [564.08,572.92]){
      rail(x,start,x,end,poolWestLevel(x,start),low)
      if(i<3)rail(x,end,x,end+2,low)
    }
  }
  // Both long walks enter the colonnade at the same height.
  const paving=poolDecks.map(([a,b,c,d])=>{
    const x=(a+b)/2,z=(c+d)/2
    out(ivory,x,galleryY-.19,z,b-a,.36,d-c)
    return new T.Shape().moveTo(a,-c).lineTo(b,-c).lineTo(b,-d).lineTo(a,-d)
  })
  k.paveShapes(paving,galleryY,'#b6b3af')
  for(const z of [603.35,608.65])box(0x878079,615,galleryY+.005,z,83,.01,.11)
  for(const z of [564,603])rail(578,z,652,z,galleryY)
  for(const x of [578,652])rail(x,564,x,603,galleryY)
  buildPoolDrive(k,upper,rail)
  rail(573,554,662,554,galleryY)
  rail(573,609,657.24,609,galleryY)
  rail(662,603,669,603,galleryY)
  rail(669,603,669,609,galleryY)
  // Keep the original east stair visible through the open arcade.
  rail(669,609,680,609,galleryY)
  const {left,divider,right,head,foot}=courtStair
  const tread=(foot-head)/20
  for(let j=0;j<20;j++){
    const z=head+j*tread,h=galleryY*(20-j)/20
    out(0xcfc4b3,(left+right)/2,h/2,z+tread/2,right-left,h,tread)
    box(ivory,(left+right)/2,h,z+tread-.026,right-left,.013,.05)
  }
  for(const x of [left,divider,right])rail(x,head,x,foot,galleryY,0)
  for(const [x,a,b] of [[573,559.3,560],[573,568,609],[662,554,603]])rail(x,a,x,b,galleryY)
  for(const [a,b,c,d] of slabs){
    const x=(a+b)/2,z=(c+d)/2
    // The two short entry spans already have a slab on the stand.
    // Use their outlines for walking and railings without a second skin.
    const standEntry=a===686&&b===691
    if(!standEntry)out(ivory,x,6.86,z,b-a,.64,d-c)
    if(c===603||b===686||c===593&&a===686){
      // Keep one continuous paving pattern across the stand openings.
      k.floor([[a,c],[b,c],[b,d],[a,d]],top,c===603?'#b6afa8':'#beb6ad')
      if(c===603){
        for(const [l,r,v] of [[693,758,603.36],[760,782,603.36],[a,782,608.64]])
          box(0x8e8781,(l+r)/2,top+.005,v,r-l,.01,.11)
      }
    }else if(!standEntry){
      out(c===gymBridge.head?0xbebfbb:0xd9d2c2,x,7.19,z,b-a,.02,d-c)
      for(let i=a+2;i<b;i+=2)box(trim,i,7.201,z,.024,.002,d-c)
      for(let i=c+2;i<d;i+=2)box(trim,x,7.201,i,b-a,.002,.024)
    }
    // Merge exposed metre segments into continuous lengths of handrail.
    for(const [u,v,dx,dz,len,nx,nz] of [[a,c,1,0,b-a,0,-1],[a,d,1,0,b-a,0,1],[a,c,0,1,d-c,-1,0],[b,c,0,1,d-c,1,0]]){
      let start=null
      for(let i=0;i<=len;i++){
        const p=u+(i+.5)*dx+.05*nx,q=v+(i+.5)*dz+.05*nz
        if(i<len&&!atLanding(p,q)&&!inside(p,q)&&!stair(p,q)&&!atExit(p,q)&&!trackOpening(p,q)&&!westOpening(p,q)){
          start??=i
        }else if(start!==null){
          rail(u+start*dx,v+start*dz,u+i*dx,v+i*dz)
          start=null
        }
      }
    }
  }
  for(const x of [609,621,633,645,666,676]){
    for(const z of [465,477,489,501,513,525,537,545])pillar(x,z)
  }
  standApron(k,upper,pillar)
  for(const [z,start] of [[464,522],[545,573]]){
    box(trim,(start+601)/2,6.37,z,601-start,.42,.52)
    for(let x=529;x<=601;x+=9)if(x>=start)pillar(x,z)
    for(let x=538;x<=592;x+=9)if(x>=start)box(0xfff4d1,x,6.05,z,2.2,.08,.24)
  }
  for(const z of [465,477,489,501,513,525,537,545]){
    box(trim,643,6.32,z,86,.5,.45)
    for(const x of [615,639,658,673])box(0xfff8d7,x,6.04,z,2.3,.08,.28)
  }
  for(const z of [418,435,455])pillar(626,z)
  pillar(626,396)
  pillar(626,389)
  buildParkLanding(k)
  pillar(608,549)
  buildPoolFront(k,rail,upper)
  // Shade cast by the elevated apron and the pool galleries.
  for(const [a,b,c,d] of [...slabs,...poolDecks]){
    k.shadow((a+b)/2,.043,(c+d)/2,(b-a)*1.4,(d-c)*1.55)
  }
  for(const x of [574,655])for(const z of [565,578,590,601])pillar(x,z)
  for(let x=583;x<673;x+=10)if(x!==613)pillar(x,606)
  for(const [u,v,s] of flights){
    for(let i=0;i<40;i++){
      const x=u+s*(i+.5)*.35,h=(40-i)*.18
      out(0xc9bcab,x,h/2,v,.35,h,5)
      box(ivory,x+s*.15,h,v,.046,.018,5)
    }
    for(const side of [-2.46,2.46])rail(u,v+side,u+s*14,v+side,top,0)
    solid(u+s*6.6,v,13.2,5)
  }
  for(const [x,z] of wells){
    for(const side of [-2.5,2.5])rail(x,z+side,x+14,z+side)
    rail(x+14,z-2.5,x+14,z+2.5)
  }
  sign(608,5.76,552.03,3.85,.83,0,'体育馆  ·  西看台','UPPER CONCOURSE')
  sign(615,4.8,545.41,6,.94,0,'广东工业大学体育馆','GYMNASIUM')
  out(ivory,615,4.8,545,8,1.2,.74)
  // Low, pitched lanterns in colour-coded rows either side of the aisle.
  const lanterns=[0x92b9be,0x8da48c,0xe6b857,0xd78259,0xece6d7]
  for(const x of [615,624,633,648,657,666])for(const [j,z] of [477,488,499,521,532].entries()){
    out(trim,x,7.34,z,2.92,.28,2.42)
    box(ivory,x,7.5,z,2.76,.12,2.3)
    box(0x736f68,x,7.73,z,2.25,.39,1.6)
    for(const side of [-1,1]){
      out(lanterns[j],x,7.92,z+side*.53,2.5,.14,1.26,0,side*.52)
      for(const dx of [-1.21,0,1.21])box(0x777772,x+dx,8,z+side*.53,.055,.048,1.25,0,side*.52)
    }
    upper.solid(x,z,2.92,2.42)
  }
  // Low spectator terraces flank the water.
  for(const [edge,dir] of [[578,-1],[651,1]]){
    const rows=dir>0?8:5,step=3.7/rows
    for(let j=0;j<rows;j++){
      const h=.33*(j+1),x=edge+dir*(.43+(j+.5)*step)
      out(trim,x,h/2,583,step,h,30)
      box(0x374955,x,h+.05,583,step-.065,.1,30)
    }
    solid(edge+dir*2.28,583,3.7,30)
  }
  // Two chain-link screens behind the pools.
  const xyz=[],uv=[],indices=[]
  for(const [a,b] of [[578,604],[624,651]]){
    const i=xyz.length/3,w=b-a
    xyz.push(a,.18,602,b,.18,602,b,4,602,a,4,602)
    uv.push(0,0,w*7,0,w*7,26,0,26)
    indices.push(i,i+1,i+2,i,i+2,i+3)
    for(let j=0;j<=8;j++)box(green,a+w*j/8,2,602,.11,4,.11)
    for(const h of [.18,2,4])box(green,(a+b)/2,h,602,w,.095,.1)
    solid((a+b)/2,602,w,.14)
  }
  wireMesh(k.group,xyz,uv,indices)
  poolWall(k,upper)
  // Continue hard paving under the whole apron to the tunnel and the
  // corner of the track, including the part visible from the west gate.
  k.floor([[573,603],[652,603],[652,546],[686,546],[686,593],
    [704.5,593],[704.5,603],[782,603],[782,609],[573,609]],.016,'#a8a098')
  // The south wing has two storeys beneath the existing roof promenade.
  // Keep the second-floor walkway clear across the ground-floor track gate.
  const mid=(galleryStart+galleryEnd)/2,length=galleryEnd-galleryStart
  out(ivory,mid,galleryY-.17,606.1,length,.3,6.2)
  box(0x958d81,mid,galleryY-.01,606.1,length,.02,6.18)
  const opening=[[galleryStart,returnBay.turn],[returnBay.east,galleryEnd]]
  for(const z of [603.12,608.99]){
    for(const [a,b] of z<604?opening:[[galleryStart,galleryEnd]]){
      out(ivory,(a+b)/2,galleryY+.42,z,b-a,.84,.18)
      box(trim,(a+b)/2,galleryY+.86,z,b-a,.07,.24)
      if(z<606)line(metal,[a,4.66,z],[b,4.66,z],.05)
    }
    box(0xab9e8b,mid,3.30,z,length,.13,.47)
  }
  // Deep horizontal reveals and projecting white ledges face the courts.
  for(const y of [3.21,6.52]){
    box(0x887e74,mid,y-.09,609.05,length,.15,.32)
    out(0xf8f6eb,mid,y+.07,609.14,length,.19,.58)
  }
  out(0xf8f6eb,mid,6.18,608.94,length,.52,.24)
  for(let i=0;i<=18;i++){
    const x=680.25+i*101.5/18
    for(const z of [603.23,608.85]){
      if(z<604&&x>returnBay.turn-.2&&x<returnBay.east+.2)continue
      out(ivory,x,5.07,z,.38,2.94,.36)
      if((x<731.5||x>738.5)&&!rooms.some(center=>Math.abs(x-center)<8.5)){
        out(ivory,x,1.64,z,.42,3.28,.4)
        solid(x,z,.42,.4)
      }
    }
    if(i<18){
      const bay=101.5/18
      box(0x344349,x+bay/2,4.81,608.77,bay-.38,.65,.08)
      box(0x5d6865,x+bay/2,5.16,608.78,bay-.38,.075,.17)
      for(const dx of [-1.55,0,1.55])box(0xadada3,x+bay/2+dx,4.81,608.84,.06,.65,.09)
      box(0xfff3cd,x+2.8,6.49,607.25,1.75,.08,.19)
      box(trim,x,3.603,606,.026,.006,5.6)
    }
  }
  // Recessed strip of windows facing the shaded outdoor passage.
  for(const [a,b] of opening)box(0x918779,(a+b)/2,5.07,604.45,b-a,2.94,.23)
  for(const x of [returnBay.turn,returnBay.east])out(ivory,x,5.07,603.8,.17,2.94,1.55)
  for(let j=0;j<34;j++){
    const x=681.5+j*3
    if(x>returnBay.turn-1.4&&x<returnBay.east+1.4)continue
    box(0x354c55,x,5.29,604.58,2.72,1.46,.08)
    box(0x375361,x,5.29,604.63,2.54,1.28,.04)
    box(trim,x,5.29,604.67,.06,1.33,.05)
    box(ivory,x,4.54,604.68,2.78,.08,.26)
  }
  out(ivory,781.87,5.07,606,.26,2.94,6)
  out(ivory,680.13,5.07,604.5,.26,2.94,3)
  // Stop at the gallery corner so the full east gate opens onto the apron.
  for(const [a,b] of [[680,684.5],[701.5,704.5],[721.5,731.6],[738.4,744.5],[761.5,764.5],[781.5,galleryEnd]]){
    out(0xddd3bf,(a+b)/2,1.64,603.2,b-a,3.28,.24)
    solid((a+b)/2,603.2,b-a,.24)
  }
  sign(735,3.67,609.26,6.8,.89,0,'北田径场  ·  南门','NORTH TRACK')
  for(let i=0;i<20;i++){
    const h=(i+1)*galleryY/20,x=stairFoot+(i+.5)*.35
    out(0xcfc4b3,x,h/2,stairZ,.35,h,2*halfWidth)
    box(ivory,x-.14,h,stairZ,.05,.018,2*halfWidth)
  }
  solid(galleryStart,stairZ,.08,halfWidth*2)
  for(const z of [stairZ-halfWidth,stairZ+halfWidth])rail(stairFoot,z,galleryStart,z,0,galleryY)
  sign(681.55,3.84,609.18,2.55,.55,0,'二楼过道  ←')
  // Rooms below the concourse, with an open doorway facing the courts.
  for(const x of [611,...rooms]){
    const ceiling=x===611?3.23:3.28
    for(const [p,q,w,d] of [[x,603.2,17,.24],[x-8.4,606,.2,5.6],[x+8.4,606,.2,5.6],[x-7.4,608.8,2,.24],[x+2,608.8,13,.24]]){
      out(0xe0d8c5,p,ceiling/2,q,w,ceiling,d)
      solid(p,q,w,d)
    }
    out(ivory,x-5.45,(ceiling+2.58)/2,608.8,1.9,ceiling-2.58,.24)
    box(0xbab9ae,x,.03,606,16.6,.06,5.5)
    for(let j=0;j<7;j++){
      box(glass,x-3+j*1.7,2,608.95,1.61,1.68,.09)
      box(metal,x-3+j*1.7,2.39,609.01,1.61,.07,.07)
    }
    if(x!==611)sign(x===773?775:x,3.94,602.96,x===773?11:12.8,.88,Math.PI,'团 结 拼 搏    ·    超 越 自 我','','#bc2425','#ffe19d')
    sign(x-5.45,2.95,608.95,1.78,.42,0,'器材室')
    for(let j=0;j<3;j++)box(metal,x,1+j*.68,604,7,.1,.8)
    for(const dx of [-3.4,3.4])box(metal,x+dx,1.25,604,.1,2.5,.8)
    solid(x,604,7,.8)
    for(let j=0;j<8;j++)ell(0xc46732,x-2.5+j*.65,1.88,604,.3,.3,.3)
    box(0xfff4cf,x,ceiling-.06,606,3,.07,.45)
  }
  trackPortal(k,upper)
  buildTrackAccess(k)
  k.finish();upper.finish()
  function height(x,z,prev=0,r=.235){
    const ramp=poolRampWalk(x,z,prev,r)
    if(ramp!==undefined)return ramp
    if(z>head){
      const h=courtStairLevel(x,z,r)
      if(h!==undefined)return h!==null&&Math.abs(h-prev)<.245?h:null
    }
    if(x<409||x>784||z<gymBridge.head||z>611)return
    if(z<391&&Math.abs(x-gymBridge.x)>gymBridge.half+r)return
    if(z<=parkBank.south&&prev<top-.25)return null
    const step=poolWestLevel(x,z)
    if(step!==undefined)
      return x>564+r&&x<573-r&&Math.abs(step-prev)<.245?step:null
    const access=trackStairHeight(x,z,prev,r)
    if(access!==undefined)return access
    // Resolve stacked floors by the incoming height. The rooftop path
    // continues above the stairs and over the entire middle storey.
    if(prev<5&&x>=stairFoot&&x<galleryStart&&Math.abs(z-stairZ)<=halfWidth+r){
      const h=galleryY*(x-stairFoot)/(galleryStart-stairFoot)
      return Math.abs(z-stairZ)<halfWidth-r&&Math.abs(h-prev)<.245?h:null
    }
    if(prev>.245&&prev<5&&x>=stairFoot-1&&x<=galleryEnd+1&&z>602&&z<610){
      if(x<stairFoot&&prev<.49)return Math.abs(z-stairZ)<halfWidth-r?0:null
      if(Math.abs(prev-galleryY)>.245||x<galleryStart||x>galleryEnd-.26-r)return null
      return z>604.82+r&&z<608.66-r&&(x>galleryStart+.45+r||Math.abs(z-stairZ)<halfWidth-r)?galleryY:null
    }
    const west=westHeight(x,z,prev,r)
    if(west!==undefined)return west
    const f=stair(x,z)
    if(f){
      const [u,v,s]=f,h=top*(1-(x-u)*s/14)
      return Math.abs(z-v)<2.45-r&&Math.abs(h-prev)<.245?h:null
    }
    // At the colonnade a single x/z has two walkable floors. Keep the
    // player on the incoming storey and test its guard independently.
    const lower=Math.abs(prev-galleryY)<.245&&poolDeckHeight(x,z)===galleryY
    if(lower||prev>6.95&&inside(x,z)){
      const safe=(p,q)=>{
        if(lower){
          const h=poolRampWalk(p,q,prev,0)??poolDeckHeight(p,q)??poolWestLevel(p,q)??courtStairLevel(p,q)
          return h!==undefined&&Math.abs(h-galleryY)<.245
        }
        const flight=stair(p,q)
        if(flight)return Math.abs(flight[0]-p)<.45&&Math.abs(flight[1]-q)<2.45
        return inside(p,q)||atExit(p,q)||atLanding(p,q)||trackOpening(p,q)||westOpening(p,q)
      }
      return !upper.blocked(x,z,r,lower?galleryY:top)&&[[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>safe(x+a,z+b))?(lower?galleryY:top):null
    }
    if((prev>.245&&(x<690.5||z>=601))||k.blocked(x,z,r))return null
  }
  return {height}
}
