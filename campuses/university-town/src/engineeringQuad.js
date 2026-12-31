import {academicBlocks,academicDoorX,academicGaps,academicLabel,academicPostOffsets,labPierRadius,hallWest,hallLobbyDepth,spineDoorHalf,spineLobbyDepth,firstHall,scienceHall,academicDeck,academicSection,collegeCanopyEnd} from './academicPlan.js'
import {crossStreetZ,courtLaneX,groundWings,passages,passageHalf} from './teachingRoads.js'
import {buildEngineeringBridge,bridgeY,plazaLink} from './engineeringBridge.js'
import {lectureSouth} from './lecturePlaza.js'
import {computerPortal,landingWest,gallerySupports,thirdPortal} from './hallGalleries.js'
import {thirdFlights} from './thirdFlights.js'
import {buildComputerInterior} from './computerInterior.js'
import {buildAcademicSpine} from './academicSpine.js'
import {labBuildings} from './labPlan.js'
import {buildLabShell} from './labInterior.js'
import {buildLabInteriors} from './labWalk.js'
import {buildLabBridge} from './labBridge.js'
import {steppedWing,serviceBanks} from './engineeringWings.js'
import {researchBuilding} from './researchBuildings.js'
import {hallKit} from './campusHallKit.js'
import {crossingHeight} from './eastGrade.js'
import {paint,grain,randomSource,surfaces} from './materials.js'

const cream=0xe3dacc,cap=0xf5f2e9,steel=0x72818a,stone=0xbcb5ab
const sides=[-1,1]

// Window mullions, opening lights, blinds and condenser grilles share a strip.
// Repeat it across whole wings, including the elevations facing the light wells.
function windows(c,w,h){
  const rnd=randomSource(347)
  c.fillStyle='#e6e2d8';c.fillRect(0,0,w,h)
  const bay=w/4
  for(let i=0;i<4;i++){
    const x=i*bay
    c.fillStyle='#434c50';c.fillRect(x+9,22,bay-18,156)
    for(let j=0;j<6;j++){
      const u=x+13+j*39,blinds=rnd()<.21
      const g=c.createLinearGradient(0,20,0,180)
      g.addColorStop(0,'#21323d');g.addColorStop(.43,blinds?'#b8b5a0':['#647e89','#749198','#53707a','#658897'][i])
      g.addColorStop(1,blinds?'#817965':'#2e434b')
      c.fillStyle=g;c.fillRect(u,26,35,46);c.fillRect(u,76,35,96)
      c.fillStyle='#bbcccf';c.fillRect(u,76,1.6,96)
      if(blinds)for(let y=81;y<170;y+=6){
        c.fillStyle='#37373360';c.fillRect(u,y,35,2)
      }
    }
    c.fillStyle='#fff8df';c.fillRect(x+4,177,bay-8,4)
    c.fillStyle='#776857';c.fillRect(x,239,bay,6)
    if(i===1||i===3){
      c.fillStyle='#4b4544';c.fillRect(x+171,188,65,45)
      c.fillStyle='#d7dbd7';c.fillRect(x+166,184,65,45)
      c.fillStyle='#566976';c.beginPath();c.arc(x+188,207,17,0,Math.PI*2);c.fill()
      for(let y=192;y<224;y+=4){c.fillStyle='#959ea1';c.fillRect(x+170,y,57,1.6)}
    }
  }
  const shade=c.createLinearGradient(0,0,0,h)
  shade.addColorStop(0,'#231f29af');shade.addColorStop(.38,'#35444808');shade.addColorStop(1,'#1e212334')
  c.fillStyle=shade;c.fillRect(0,0,w,h)
  grain(c,w,h,rnd,5)
}

function pavers(c,w,h){
  const rnd=randomSource(196)
  c.fillStyle='#928f84';c.fillRect(0,0,w,h)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=i*w/4,y=j*h/4
    c.fillStyle=['#fffdfa','#fcf9ef','#f5f1e9','#f8f7f0'][Math.floor(rnd()*4)]
    c.fillRect(x+1,y+1,w/4-2,h/4-2)
    c.fillStyle='#71604822';c.fillRect(x+1,y+1,w/4-2,4)
  }
  grain(c,w,h,rnd,9)
}

function roofing(c,w,h){
  const rnd=randomSource(747)
  c.fillStyle='#939499';c.fillRect(0,0,w,h)
  for(let i=0;i<8;i++){
    c.fillStyle=['#a8aaaf','#b0b0b6','#a5a7ab','#abadb0'][i%4]
    c.fillRect(64*i+1,0,63,h)
  }
  for(let i=0;i<920;i++){
    c.fillStyle=i%2?'#56555c1c':'#ffffff1e'
    c.fillRect(rnd()*w,rnd()*h,4+rnd()*38,2+rnd()*19)
  }
  grain(c,w,h,rnd,70)
}

export function buildEngineeringQuad(scene){
  const k=hallKit(scene,'工学馆与实验楼',0,0,1,6)
  const {box,out,sign,shadow,solid}=k,rnd=randomSource(6716)
  const glass=surfaces(k.group,'工学馆 · 横向带窗',typeof document==='undefined'?null:paint(1024,256,windows))
  const roof=surfaces(k.group,'工学馆 · 屋面与连廊分缝',typeof document==='undefined'?null:paint(512,512,pavers))
  const membrane=surfaces(k.group,'研究院 · 防水屋面',typeof document==='undefined'?null:paint(512,512,roofing))
  function roofSkin(x,y,z,w,d){
    membrane.face(0xffffff,x-w/2,y,z+d/2,w/14,d/14,w,0,0,0,0,-d)
  }
  function tile(color,x,y,z,w,d){
    roof.face(color,x-w/2,y,z+d/2,w/18,d/18,w,0,0,0,0,-d)
  }
  function shell(x,z,w,d,y,h,floors,color,well){
    if(well){
      // Keep the full street facade and close the ends of the stairwell.
      const depth=(d-.06)/2-well.half
      for(const s of sides)box(0x625e59,x,y+h/2,well.z+s*(well.half+depth/2),w-.06,h,depth)
      for(const [a,b] of [[x-w/2+.03,well.west],[well.east,x+w/2-.03]]){
        if(b>a)box(0x625e59,(a+b)/2,y+h/2,well.z,b-a,h,well.half*2)
      }
    }else box(0x625e59,x,y+h/2,z,w-.06,h,d-.06)
    for(const s of sides){
      glass.face(color,x-s*w/2,y,z+s*d/2,Math.round(w/5)/4,floors,s*w,0,0,0,h,0)
      const u=x+s*w/2
      if(well&&u>well.west&&u<well.east){
        const span=d/2-well.half
        for(const v of [well.z+s*d/2,well.z-s*well.half])
          glass.face(color,u,y,v,Math.round(span/5)/4,floors,0,0,-s*span,0,h,0)
      }else glass.face(color,u,y,z+s*d/2,Math.round(d/5)/4,floors,0,0,-s*d,0,h,0)
    }
  }
  function stairHead(x,z,y,tint){
    shadow(x+.7,y+.035,z-.6,15,12)
    out(tint,x,y+1.56,z,8.8,3.12,6.6)
    out(cap,x,y+3.18,z,9.35,.28,7.1)
    tile(0x847f79,x,y+3.34,z,8.87,6.64)
    for(const s of sides){
      box(0x334853,x,y+1.69,z+s*3.32,5,1.02,.08)
      for(let i=0;i<3;i++)box(0x92a4ac,x,y+1.38+i*.3,z+s*3.39,5,.065,.13)
    }
  }
  function equipment(x,z,y){
    box(0x706e69,x,y+.1,z,3.21,.2,1.7)
    box(rnd()>.33?0x84bdc4:0xd7e0df,x,y+.73,z,2.8,1.23,1.28)
    for(const s of sides)k.cyl(0x385565,x+s*.66,y+1.39,z,.95,.1,.95)
    box(0xe5ebe9,x,y+1.44,z,2.8,.045,.09)
    shadow(x+.25,y+.02,z-.28,5.5,4)
  }
  function entrance(x,z,s,end,title){
    const yaw=end?s*Math.PI/2:s===1?0:Math.PI
    const first=title===firstHall[5]
    const scale=(academicDeck-.65)/4.76
    function piece(tint,u,y,v,w,h,d){
      box(tint,x+(end?v:u)*s,y*scale,z+(end?-u:v)*s,w,h*scale,d,yaw)
    }
    piece(0x384e5b,0,2.37,0,9.8,4.74,.15)
    for(let j=-3;j<=3;j++)piece(steel,j*1.46,1.74,.1,.08,3.48,.095)
    piece(0xabc1c5,0,1.27,.1,8.85,.15,.044)
    piece(0xa3a9ab,0,3.12,.1,8.9,.14,.098)
    for(const dir of sides){
      piece(cap,dir*4.76,2.38,.065,.45,4.76,.28)
      piece(0xd9d5c4,dir*.14,1.26,.18,.05,.61,.08)
    }
    if(!end)out(cap,x,4.82*scale,z+s*.8,12.5,.32,2.52)
    const underCourt=end&&s<0&&first
    sign(x+(end?s*.21:0),underCourt?2.93:3.91*scale,z+(end?0:s*.21),8.5,underCourt?1.06:1.36*scale,yaw,title,'','#254858')
    shadow(x,.04,z,12,5)
  }
  function building(block){
    const [x,z,w,d,type,title]=block,portals=passages(block)
    if(type==='office')return researchBuilding(block,k,{tile,entrance,equipment,shell,roofSkin})
    const section=academicSection(block)
    const {lab,top,upperPitch,length}=section
    const first=block===firstHall,deck=academicDeck
    const label=academicLabel(block),science=block===scienceHall,plant=label==='工三'||label==='工四'
    const gap=10,depth=(d-gap)/2,outer=d/2,ends=[x-w/2,x+w/2]
    const tint=science?0x83aa98:plant?0xe2ad77:lab?0xb2a276:0xbacfdc
    const third=label==='工三'
    const well=third?{west:thirdFlights.start-.15,east:thirdFlights.end+.15,z,half:1.73}:null
    for(const [u,,width] of groundWings(block)){
      shell(u,z,width-.18,d-.12,0,deck-.52,1,0xc6caca,well&&u+width/2>well.west?well:null)
    }
    // The round pergola piers carry 工一 over the open parking level.
    if(block!==firstHall)for(const u of portals)for(const side of sides){
      // Short piers along the walls leave the pedestrian verges clear.
      for(let j=-2;j<=2;j++){
        const a=u+side*(passageHalf-.18),v=z+j*(outer-.5)/2
        out(cream,a,(deck-.48)/2,v,.51,deck-.48,.95)
        box(steel,a,.39,v,.55,.78,.99)
        solid(a,v,.55,.99)
        box(0xfff7d9,u+side*2,deck-.77,z+j*(outer-1.3)/2,.4,.09,2.4)
      }
      const v=z+side*outer
      out(stone,u,deck-.98,v,passageHalf*2,.75,1)
      sign(u,deck-.98,v+side*.53,5.1,.69,side>0?0:Math.PI,'求是路　↑')
    }
    // Keep the structural slab below the paving. At 工三 the opening
    // extends beyond the half-landing to clear the descending flight.
    function slab(a,b,v,span){
      out(stone,(a+b)/2,deck-.36,v,b-a-.04,.65,span-.04)
      out(cream,(a+b)/2,deck-.127,v,lab?b-a+.2:b-a,.23,lab?span+.42:span)
    }
    function finish(a,b,north,south){
      tile(0x938c81,(a+b)/2,deck,(north+south)/2,b-a,south-north)
    }
    // Stop the finish at the recessed lobby already paved by the bridge.
    const face=lab?ends[0]:ends[1],door=face+(lab?1:-1)*spineLobbyDepth
    for(const s of sides){
      const v=z+s*outer,u=z+s*spineDoorHalf
      finish(Math.min(face,door),Math.max(face,door),Math.min(u,v),Math.max(u,v))
    }
    if(lab){
      slab(ends[0],ends[1],z,d)
      finish(door,ends[1],z-outer,z+outer)
    }else{
      const entry=computerPortal.x,jamb=hallWest+hallLobbyDepth
      const back=third?thirdFlights.cover:jamb+(first?3.2:2.8)
      if(third){
        slab(entry,thirdFlights.start,z,d)
        for(const s of sides)slab(thirdFlights.start,back,z+s*(outer+well.half)/2,outer-well.half)
        slab(back,ends[1],z,d)
      }else slab(entry,ends[1],z,d)
      // The bridge already paves the recessed centre of the west lobby.
      const stop=first?back:jamb
      finish(entry,stop,z-outer,third?thirdPortal.north:z-4.5)
      finish(entry,stop,z+4.5,z+outer)
      if(!first){
        const edge=third?well.half:4.5
        finish(jamb,back,z-outer,z-edge)
        finish(jamb,back,z+edge,z+outer)
      }
      finish(back,door,z-outer,z+outer)
    }
    for(const s of sides){
      const v=z+s*(outer-depth/2),front=z+s*outer
      steppedWing(k,shell,{x,label,s,v,front,depth,deck,section,plant,science,portals,first})
      // Both eaves bear on the same line of west gallery piers.
      const projection=lab?0:hallWest-landingWest
      const roofWidth=w-.1+projection,roofX=x-projection/2
      out(cream,roofX,top-.1,v,roofWidth,.52,depth+.48)
      tile(science?0xb6c4b9:lab?0x888487:plant?0xc8bfb5:0xe1d7c7,roofX,top+.18,v,roofWidth-.1,depth)
      // At 工一 the coping meets the canopy. Set the first skylight
      // beyond both transverse beams on the west end of the roof.
      const roofRight=roofX+roofWidth/2,railStart=first?collegeCanopyEnd+.5:roofX-roofWidth/2
      for(const dir of sides){
        out(cap,(railStart+roofRight)/2,top+.44,v+dir*depth/2,roofRight-railStart,.56,.18)
        if(!first||dir>0)out(cream,roofX+dir*(roofWidth/2-.23),top+.44,v,.28,.56,depth)
      }
      if(plant)serviceBanks(k,equipment,{x,label,s,v,front,length,depth,top,pitch:upperPitch})
      else if(!lab){
        // Group the skylights and vent pipes at the outer edges of the
        // pale concrete roofs, leaving the long central strips uncluttered.
        for(const dir of sides){
          const u=Math.max(first?hallWest+18.5:railStart+3.15,x+dir*length*.437)
          box(0x465d67,u,top+.32,v,5.2,.32,4.11)
          for(let j=-2;j<=2;j++)box(cap,u+j*1.27,top+.87,v,.19,.8,4.19)
          for(const side of sides)box(cap,u,top+.87,v+side*2,5.27,.8,.2)
          const drain=x+dir*length*(s>0?.274:.316)
          box(0xe1e1dd,drain,top*.5+2.6,front+s*.48,.28,top-2.4,.28)
          box(cap,drain,top+1.34,front-s*1.18,.32,.31,3.58)
          box(cap,drain,top+.77,front-s*2.86,.33,1.26,.33)
        }
      }else{
        // The upper brise-soleil is freestanding. Slender outriggers
        // project beyond the inset band of roof glazing.
        for(const dir of sides){
          const u=v+dir*(depth/2-.56)
          out(stone,x,top+3.51,u,w,.72,.66)
          for(let i=-3;i<=3;i++)out(cream,x+i*(w-1)/6,top+1.79,u,.57,3.64,.57)
          box(0x7c7b75,x,top+3.9,u,w,.1,.62)
        }
        const ribs=science?37:45
        for(let j=0;j<ribs;j++)out(cap,x-w/2+(j+.5)*w/ribs,top+3.63,v,.48,.57,depth-.48)
        box(0xa29d93,x,top+3.21,v,w,.38,.44)
        for(let j=0;j<3;j++)box(cap,x,top+4.14+j*.22,front-s*.4,w,.092,.12)
        for(let i=-2;i<=2;i++)equipment(x+i*4,v-s*(depth/2-1.65),top+.19)
        if(!science&&s<0)for(let i=0;i<6;i++)box(0x3f6383,x+7+i*1.59,top+4.07,v,1.5,.16,5.4)
      }
      entrance(academicDoorX(block),front,s,false,title)
    }
    for(const u of ends){
      const westHall=!lab&&u<x,overCourt=block===firstHall&&westHall
      const round=lab&&!science&&u>x
      const [inner,mid,outerPost]=academicPostOffsets(d,round)
      // The west gallery builds its own round piers from the second floor.
      const face=westHall?landingWest+.5:u+(u<x?.5:-.5)
      if(!westHall)for(const dz of [-outerPost,-inner,inner,outerPost]){
        if(round)k.column(cream,u-labPierRadius,(top+3.6)/2,z+dz,2*labPierRadius,top+3.6,2*labPierRadius)
        else out(cream,face,top/2,z+dz,.88,top,.88)
      }
      // Keep the entire central bay clear, including the entry to 实四.
      out(cap,face,top-.22,z,1.1,.73,d-.32)
      for(const side of sides){
        const v=z+side*mid
        if(!westHall)out(cream,face,deck+(top-deck)/2,v,.77,top-deck,.77)
        for(const y of [westHall?bridgeY-.29:deck+.34,top-.76])box(cap,face,y,v,1.16,.24,depth-.45)
      }
      entrance(overCourt?u+hallLobbyDepth:u,z,Math.sign(u-x),true,title)
    }
    if(lab&&!science){
      // The eastern canopy is a solid dark strip on tall round pillars.
      const end=x+w/2-4
      out(cream,end,top+3.58,z,8,.84,d)
      box(0x635e60,end,top+4.04,z,7.73,.09,d-.38)
      for(const s of sides)box(cap,end+s*3.89,top+4.12,z,.15,.25,d)
      for(const f of [-.29,.26]){
        out(stone,x+length*f,top+3.64,z,6.9,.78,d-1)
        box(0x696668,x+length*f,top+4.07,z,6.78,.11,d-1.22)
      }
    }
    // Each stair head stands on a cross landing. The gaps on either
    // side remain open to the sky, with narrow guard rails on each floor.
    const span=length*(lab?.34:.37)
    for(const u of [x-span,x,x+span]){
      // The lower landings, openings and lift shafts belong to labInterior.
      out(cream,u,top-.14,z,9.5,.51,gap+.72)
      stairHead(u,z,top+.16,tint)
      for(const s of sides){
        box(0x686e70,u+s*4.42,top+1.52,z,.09,2.7,3.58)
        for(const dz of [-1.6,0,1.6])box(cap,u+s*4.49,top+1.5,z+dz,.1,2.76,.13)
      }
    }
    // Low clerestory between the three taller pavilions of 工一 and 工二.
    if(!lab&&!plant){
      for(const s of sides){
        const u=x+s*span/2
        out(cream,u,top-.06,z,span-8.92,.37,5.5)
        shell(u,z,span-8.82,4.62,top+.14,2.25,1,0xc1d5da)
        out(cap,u,top+2.39,z,span-8.75,.28,5.25)
        tile(0xb7b2a7,u,top+2.55,z,span-9.06,4.91)
      }
    }
  }

  buildEngineeringBridge(k)
  const computerLift=buildComputerInterior(k.group,computerPortal,tile)
  // Narrow road paint needs sharper edges than the campus-wide texture.
  const mark=(color,x,z,w,d,lift=.014)=>{
    const h=crossingHeight(x,z)
    const tilt=Math.atan((crossingHeight(x,z-d/2)-crossingHeight(x,z+d/2))/d)
    box(color,x,h+lift,z,w,.016,d,0,tilt)
  }
  // The street mesh now owns the full kerb and both junction zebras.
  // Keep the additional mid-block crossing and the yellow warning bands.
  for(let i=-4;i<=4;i++)mark(0xfaf7e9,courtLaneX+i*.76,675,.44,3.4)
  mark(0xfaf7e9,courtLaneX,677.5,6.8,.26)
  for(const z of [696,696.85])mark(0xffce4f,courtLaneX,z,7.45,.36)
  // Leave the fillets, crossings and stop lines free of drains.
  const atJunction=z=>crossStreetZ.some(mid=>Math.abs(mid-z)<15)
  for(const side of sides){
    const x=courtLaneX+side*3.72
    for(let z=681;z<990;z+=12){
      if(atJunction(z))continue
      const u=x-side*.22
      mark(0x424e55,u,z,.23,.78)
      for(let j=-2;j<=2;j++)mark(0x919998,u,z+j*.13,.22,.045,.028)
    }
  }
  // Both rows follow the new strip of deck. The roadside row is inset
  // from the kerb and its feet follow the grade of 求是路.
  const {west,east,z:corner,end}=plazaLink
  const soffit=bridgeY-.48
  const bays=[corner,678,688,698]
  const start=bays.at(-1),run=end-.5-start,count=Math.ceil(run/10)
  for(let i=1;i<=count;i++)bays.push(start+run*i/count)
  for(const z of bays){
    for(const x of [west+.5,east-.5]){
      const base=crossingHeight(x,z)
      // Sink the plinth into the bank so its downhill corners meet grade.
      out(cream,x,(base+soffit)/2,z,.58,soffit-base,.58)
      box(0x877d6a,x,(base+.72)/2,z,.67,base+.72,.67)
      solid(x,z,.67,.67)
      if(!base)shadow(x,.026,z,1.24,1.24)
    }
  }
  // Blue glazing below the road-facing edge nearest 工四.
  const face=east-.5
  for(let i=4;i<bays.length;i++){
    const a=bays[i-1],b=bays[i]
    const mid=(a+b)/2,span=b-a
    box(cream,face,soffit-.32,mid,.4,.33,span)
    box(steel,face+.08,soffit-2.39,mid,.29,.19,span)
    for(let j=0;j<7;j++){
      const z=a+span*j/7
      box(j%3===1?0x427394:0x396384,face,soffit-1.39,z+span/14,.11,1.85,span/7)
      box(cap,face+.1,soffit-1.39,z,.12,1.85,.072)
    }
    box(0x90abb4,face+.09,soffit-.91,mid,.08,.064,span)
  }
  // Span 求是路 between the hall mouths. The intermediate posts above
  // the road bear on these transverse beams, not on the asphalt.
  const gaps=academicGaps.slice(1)
  for(const z of gallerySupports){
    // The end posts bear on the hall itself.
    if(!gaps.some(({north,south})=>z>north+1&&z<south-1))continue
    for(const x of [hallWest+.5,courtLaneX+passageHalf]){
      out(cream,x,(bridgeY-.72)/2,z,.74,bridgeY-.72,.74)
      solid(x,z,.78,.78)
    }
    out(stone,(hallWest+.5+courtLaneX+passageHalf)/2,bridgeY-.84,z,14.95,.49,.82)
  }
  tile(0xe5dfd3,1275,.04,gaps[1].mid,44,4.6)
  // Leave the sloping verges and the carriageway between the paved ends.
  const endWalk=courtLaneX-passageHalf
  tile(0xe5dfd3,(1292+endWalk)/2,.04,gaps[2].mid,endWalk-1292,4.6)
  for(const [i,{mid}] of gaps.entries()){
    const a=i?gaps[i-1].mid+8:lectureSouth-.5,b=mid-8
    tile(0xd1cbbb,1292,.017,(a+b)/2,6,b-a)
  }
  for(const block of academicBlocks)building(block)
  for(const b of labBuildings)buildLabShell(k.group,b,tile)
  const labInteriors=buildLabInteriors(k.group)
  buildLabBridge(k,tile)
  buildAcademicSpine(k,tile)
  glass.finish().material.userData.campusWindows='engineering'
  roof.finish();membrane.finish();k.finish()
  return {computerLift,labInteriors,blocked:(x,z,r=.25)=>x>=1230-r&&x<=1644+r&&z>=437-r&&z<=1034+r&&k.blocked(x,z,r)}
}
