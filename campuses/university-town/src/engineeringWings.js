import {passageHalf} from './teachingRoads.js'
import {courtBridgeEnd} from './academicPlan.js'
import {labBuildings,wingOpenings,wingRecess} from './labPlan.js'
import {courtWall} from './computerPlan.js'
import {thirdPortal} from './hallGalleries.js'
import {closeWingEnd} from './wingEnds.js'

const cap=0xf5f3e9,pale=0xe7dfd1,steel=0x6e797b,trim=0xb2babb
const sides=[-1,1]
const setbacks=[.95,0,.47,0,.19,0,.19]

export function steppedWing(k,shell,{x,label,s,front,depth,deck,section,plant,science,portals,first}){
  const {out,box}=k,cuts=wingOpenings[label]??[]
  const wing=labBuildings.find(b=>b.key===label)
  const {length,floors,lab,floorY}=section
  const wall=science?0xf2e8dc:lab?0xedebd9:plant?0xf3e6dc:0xf0f2ee
  const band=science?0xca7955:lab?0xb2b476:plant?0xc98464:0xdfdbcf
  const bay=length/20,X=i=>x+(i-10)*bay
  const wingDepth=depth-(courtWall-5),reveal=.12
  const southEntry=first&&s>0
  // Split slabs as well as walls. A full-height slot has a terrace at
  // its foot but no opaque intermediate floor or railing across its face.
  function spans(open,start,stop,draw){
    let a=start
    for(const [l,r] of open){
      draw(a,X(l))
      a=X(r)
    }
    draw(a,stop)
  }
  for(let j=0;j<floors;j++){
    const y=floorY(j),ceiling=floorY(j+1)
    const open=cuts.filter(([,,a,b])=>j>=a&&j<b)
    const inset=cuts.length?setbacks[j]:0
    // Keep both the end reveal and its supporting slab outside the
    // occupied bays, even where a stepped facade would cut across a lab.
    const rooms=wing.levels[j].rooms.filter(r=>r.side===s),west=rooms[0],east=rooms.at(-1)
    const start=Math.min(X(inset*(s===1?1:.65)),west.x-west.width/2-reveal)
    const stop=Math.max(X(20-inset*(s===1?.65:1)),east.x+east.width/2+reveal)
    // The upper west gallery supplies the slab through the full bridge
    // opening. Set the glazing and edge trim back to the same jamb.
    const jamb=southEntry&&j===1?courtBridgeEnd.east:X(0)
    spans(open,Math.max(jamb,start),stop,(a,b)=>{
      const cx=(a+b)/2,w=b-a
      // Inset ribbons of glazing behind deep projecting sunshades.
      const recess=wingRecess(j)
      // The two 12 cm reveals own the corners. Stop the glazing and its
      // backing at their inner faces, instead of wrapping a second skin
      // over both the front and the return of each reveal.
      const base=wing.levels[j].y
      const h=ceiling-base-.11,back=front-s*recess,glazed=w-2*reveal
      shell(cx,back-s*.09,glazed,.18,base,h,1,wall)
      const roomDepth=wingDepth-recess
      // Let the terrace reveal stand 2 cm proud of the room front,
      // glazing and slab ends so their edges don't share a depth.
      for(const dir of sides){
        const edge=dir<0?a:b
        const terrace=open.some(([l,r])=>edge===X(dir<0?r:l))
        const lip=terrace?.02:0,bottom=terrace?y:base
        const u=edge-dir*(reveal-lip)/2,height=ceiling-.11-bottom
        // The north side of 工三's second-floor lobby is wider than the gallery.
        const lobby=label==='工三'&&j===0&&s<0&&dir<0&&!terrace
        const d=lobby?thirdPortal.north-back:roomDepth
        out(pale,u,bottom+height/2,back-s*d/2,reveal+lip,height,d)
      }
      closeWingEnd(k,{wing,rooms,s,j,a,b,base,ceiling})
      // The sill and head terminate halfway across the solid jamb.
      box(band,cx,y+.76,front-s*(recess-.08),w-reveal,1.07,.18)
      box(0x454c50,cx,ceiling-.43,front-s*(recess-.06),w-reveal,.34,.14)
      out(cap,cx,ceiling-.24,front-s*.72,w+.14,.22,1.69)
      box(steel,cx,y+1.26,front-s*.08,w,.092,.1)
      box(trim,cx,y+.87,front-s*.08,w,.066,.083)
      const posts=Math.ceil(w/bay)
      for(let i=0;i<=posts;i++)box(trim,a+i*w/posts,y+.72,front-s*.08,.072,1.12,.073)
    })
    spans(open.filter(([,,base])=>base<j),Math.max(jamb,start-.42*bay),Math.min(X(20),stop+.42*bay),(a,b)=>{
      const cx=(a+b)/2,w=b-a
      // The interior gallery covers the remaining strip up to the doors.
      if(j>0){
        const thickness=wingDepth+.19
        out(pale,cx,y-.15,front-s*(thickness/2-.19),w,.39,thickness)
      }
      box(cap,cx,y+.14,front+s*.18,w+.3,.28,.19)
      box(0x877f73,cx,y-.17,front+s*.2,w+.3,.083,.18)
    })
  }
  for(const [a,b,lo,hi] of cuts){
    const y=floorY(lo),h=floorY(hi)-y,w=(b-a)*bay,cx=(X(a)+X(b))/2
    // Preserve the full street-facing post. Behind the fascia its stem
    // stays on the terrace side of the room's skirting and window trim.
    const post=.47,stem=.28
    for(const [u,dir] of [[X(a),1],[X(b),-1]]){
      out(cap,u,y+h/2,front-s*.5,post,h,1.4)
      out(cap,u+dir*(post-stem)/2,y+h/2,front-s*1.64,stem,h,.88)
    }
    if(b-a===2)out(pale,cx,y+h/2,front-s*2.55,.65,h,.65)
    // Finish on the same datum as the gallery, outside its guardrail.
    if(lo>0)box(0x817e74,cx,wing.levels[lo].y-.02,front-s*wingDepth/2,w-.48,.04,wingDepth-.25)
    out(cap,cx,y+h-.27,front-s*.42,w+.43,.54,1.35)
    for(const dy of [.47,.81,1.18])box(trim,cx,y+dy,front,w,.073,.09)
    for(const dir of sides)box(steel,cx+dir*w*.24,y+.7,front,.07,1.04,.075)
  }
  for(let i=0;i<=20;i+=2){
    const u=X(i)
    if(cuts.some(([l,r])=>l<=i&&r>=i))continue
    const width=i%4?.28:.49
    if(southEntry&&i===0){
      // Only the third-floor segment of the end post moves to the jamb.
      for(const [a,b,p] of [[deck,floorY(1),u],[floorY(1),floorY(2),courtBridgeEnd.east+width/2],[floorY(2),floorY(floors),u]])
        out(cap,p,(a+b)/2,front-s*.37,width,b-a,1.06)
    }else out(cap,u,(deck+floorY(floors))/2,front-s*.37,width,floorY(floors)-deck,1.06)
    if(i%4===0&&!portals.some(p=>Math.abs(p-u)<passageHalf+.4))
      out(pale,u,deck/2,front-s*.32,.77,deck,.82)
  }
}

// Groups of insulated risers turn over the parapet in quarter circles.
// Use the hall's instanced tubes for elbows, clamps and rooftop manifolds.
export function serviceBanks(k,equipment,{x,label,s,v,front,length,depth,top,pitch}){
  const {box,cyl,line}=k
  const {levels}=labBuildings.find(b=>b.key===label)
  const pipe=0xf6f5ef,collar=0xa4adb0,blue=0x689da7
  const banks=label==='工四'?[[1,3],[6.1,7],[8.1,3],[12.3,5],[17.5,4],[19,2]]:
    [[1.1,3],[6.4,5],[8,3],[11.7,4],[13.1,2],[17.9,5]]
  for(const [i,[f,n]] of banks.entries()){
    const cx=x+(f/20-.5)*length,w=(n-1)*.93
    const roof=top+.19,base=front-s*5.8
    equipment(cx,base,roof)
    if(n>3)equipment(cx+2.2,v-s*1.06,roof)
    if(i%2===0){
      const u=cx-1.6
      cyl(blue,u,roof+1.54,v-s*3,1.92,3.08,1.92)
      for(const dy of [.18,2.74,3.08])cyl(0xd1ddd9,u,roof+dy,v-s*3,2.05,.14,2.05)
      cyl(steel,u,roof+3.24,v-s*3,.66,.25,.66)
    }
    const drop=front+s*.92
    for(let j=0;j<n;j++){
      const u=cx-w/2+j*.93,r=j%3?.185:.265
      const y=top+1.72+(j%3)*.34,bend=.65+j%2*.14
      const dropFloors=1+((i+j*2+(s>0?1:0))%4)
      const bottom=top-pitch*dropFloors+.53
      // Terminate inside this storey's exterior sill band.
      const sill=front-s*(wingRecess(levels.length-dropFloors)-.08)
      const point=t=>[u,y-bend*(1-Math.cos(t)),drop-s*bend*(1-Math.sin(t))]
      const tube=(a,b)=>line(j%4===3?0xd8e1e4:pipe,a,b,r)
      tube([u,roof+.3,base],[u,y,base])
      tube([u,y,base],point(0))
      for(let m=0;m<3;m++)tube(point(m*Math.PI/6),point((m+1)*Math.PI/6))
      tube(point(Math.PI/2),[u,bottom,drop])
      tube([u,bottom,drop],[u,bottom,sill])
      for(let h=top-.7;h>bottom;h-=pitch)cyl(collar,u,h,drop,r*2+.11,.16,r*2+.11)
    }
    box(steel,cx,top-.63,front+s*.5,w+.76,.15,1.22)
    line(blue,[cx-w/2-.45,roof+.4,base],[cx+w/2+.45,roof+.4,base],.28)
    const cabinet=v-s*(depth/2-1.6)
    box(0xe4e7df,cx,roof+.78,cabinet,3.2,1.58,2.17)
    for(let j=0;j<4;j++)box(steel,cx,roof+.4+j*.26,cabinet+s*1.12,2.68,.106,.12)
  }
}
