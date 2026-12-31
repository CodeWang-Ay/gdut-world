import {complexWalls} from './complexWalls.js'
import {heights} from './complexLift.js'
import {northFlowers,complexRoof,northWing,southWing,eastBay,upperNorthCourt} from './complexPlan.js'
import {axes} from './administrationPlan.js'
import {bayWidth,eastGlass,eastFront,eastWindowBack,northBack,southBack,sixthRooms} from './sixthRooms.js'
import {lab620,southWingStart,sixth,sixthRails,sixthWestFascias,lakeBalcony,terraceLevel,terraceY,pergolaY} from './complexSixth.js'
import {facadeKit} from './facadeKit.js'
import {complexFlowers} from './complexFlowers.js'
import {complexReturns,northVoids,southVoids,southeastCorner} from './thirdGallery.js'

const stone=0xcac0b3,trim=0x978e84
export function complexFacade(k,H){
  const {side,column,collar,box,clad,limestone,finish}=facadeKit(k.group,'综合楼',1,{floors:heights,rowOffset:32,limestoneColor:0xe2dcce})
  const north=side(Math.PI),west=side(-Math.PI/2),east=side(Math.PI/2),south=side(0)
  const atrium=northVoids[3],roofGap=northVoids[6]
  const {wallX,wallZ,deckX,deckZ,upperTrimLeft}=southeastCorner
  complexWalls(k,H,{north,south,east,west,clad,limestone})
  const middle=-(atrium.left+atrium.right)/2,width=atrium.right-atrium.left
  north.piece(trim,middle,H*4-.59,15.92,width,.37,.68)
  north.piece(0x736962,middle,H*4-.45,12.8,width,.08,9.9)
  // The north glass is front-facing only, keeping the lake visible from
  // inside 620 and the east sash clear for the campus flight.
  const lab=1207-lab620.x
  const top=sixth+2.66
  const labEnd=lab+bayWidth/2,stair=sixthRooms.find(room=>room.id==='west-stairs')
  north.piece(stone,lab,sixth+.56,.21-northBack,bayWidth,1.12,.32)
  north.piece(stone,labEnd,sixth+2.1,.14-northBack,.29,4.2,.51)
  south.piece(stone,southWingStart,sixth+2.1,southBack+.14,.29,4.2,.51)
  // Clad the two walls either side of the south aisle independently.
  // The break between them opens onto the front terrace by the dean's office.
  for(const room of sixthRooms.filter(r=>r.left===southWingStart&&r.front>0)){
    const a=Math.min(room.front,room.back),b=Math.max(room.front,room.back)
    west.panel(limestone,(a+b)/2,sixth+2.1,-southWingStart+.104,b-a,4.2,(b-a)/5.12,1)
    west.glazing(a+.45,b-.45,-southWingStart+.14,top,2.51,1)
  }
  // The west end of 620 and the fire stair are separate islands on
  // the terrace. Dress their actual walls instead of screening the walk.
  west.panel(limestone,(northBack-8.65)/2,sixth+2.1,labEnd+.104,-8.65-northBack,4.2,1.3,1)
  west.glazing(northBack+.54,-9.19,labEnd+.14,top,2.51,2)
  // The newly exposed sides face the open gallery, not the lake.
  // The washroom has a high window opposite the fire stair.
  east.glazing(9.19,-northBack-.54,upperNorthCourt.left+.14,sixth+3.3,.88,2)
  west.glazing(northBack+.54,-9.19,.14-upperNorthCourt.right,top,2.51,2)
  west.glazing(-14.1,-9.19,labEnd+.2,top+H,2.51,2)
  west.panel(limestone,0,sixth+2.1,-stair.left+.104,stair.front-stair.back,4.2,(stair.front-stair.back)/5.12,1)
  west.piece(0x293844,-1.48,top,-stair.left+.14,1.14,1.16,.07)
  west.piece(0x827b73,-1.48,top,-stair.left+.2,.062,1.16,.07)
  north.panel(limestone,-stair.door,sixth+2.1,.104-stair.back,stair.right-stair.left,4.2,1.12,.94)
  north.glazing(-stair.right+.65,-stair.left-.65,.14-stair.back,sixth+2.9,1.55,2,.74)
  // The east facade runs opposite the local z axis.
  east.glazing(8.65,-northBack,northWing.east+.22,top,2.81,2,.94,1,false)
  east.glazing(-eastWindowBack,-eastFront,eastGlass+.19,top,2.81,4)
  // Finish the side walls exposed above the projecting lakeside room.
  const bayWidthEast=eastBay.wall-northWing.east,bayMid=northWing.east+bayWidthEast/2
  for(const f of [3,4,5,6]){
    const depth=f===5?-eastFront:northWing.turn
    north.panel(clad,-bayMid,f*H+2.1,depth+.11,bayWidthEast,4.2,bayWidthEast/5.12,.64)
  }
  for(const f of [2,5,6])south.panel(clad,bayMid,f*H+2.1,wallZ+.11,bayWidthEast,4.2,bayWidthEast/5.12,.64)
  const {right,back}=southVoids[5]
  east.panel(clad,-(back+southBack)/2,sixth+2.1,wallX+.17,southBack-back,4.2,.74,.46)
  // Wrap the sixth-floor rail around the opening and the extended east deck.
  for(let i=1;i<sixthRails.length;i++){
    const [a,b]=sixthRails[i-1],[x,z]=sixthRails[i]
    if(x===a)west.guard(Math.min(b,z),Math.max(b,z),-x,sixth)
    else south.guard(Math.min(a,x),Math.max(a,x),z,sixth)
  }
  const {west:edge,piers,diameter}=lakeBalcony
  // Limestone fascia, drip moulding and shadow joint under the cantilever.
  function fascia(face,a,b,d,y=sixth){
    const t=(a+b)/2,w=b-a
    face.piece(stone,t,y-.295,d-.12,w,.56,.26)
    face.panel(clad,t,y-.304,d+.016,w,.474,w/5.12,.92)
    face.piece(0xece5d9,t,y-.055,d+.023,w,.085,.095)
    face.piece(trim,t,y-.598,d-.174,w,.076,.35)
  }
  for(const [name,a,b,d] of sixthWestFascias)fascia({west,north,south,east}[name],a,b,d)
  fascia(south,right,southWing.edge,17.85)
  fascia(east,-17.85,-deckZ,southWing.edge)
  function eastTrim(y,cap,front,stop){
    fascia(east,-eastBay.north,front,cap,y)
    fascia(north,-eastBay.edge,-cap,-eastBay.north,y)
    fascia(east,-deckZ,-eastBay.north,eastBay.edge,y)
    fascia(south,stop,eastBay.edge,deckZ,y)
  }
  eastTrim(sixth,northWing.edge,-lakeBalcony.lakeEdge,southWing.edge)
  // Return the slab edge along the same three lines as the inset guard.
  const court=northVoids[5]
  fascia(north,-northWing.edge,-court.right,-lakeBalcony.lakeEdge)
  fascia(west,lakeBalcony.lakeEdge,court.back,-court.right)
  fascia(north,-court.right,-court.left,-court.back)
  fascia(east,-court.back,-lakeBalcony.lakeEdge,court.left)
  fascia(north,-court.left,-lakeBalcony.step,-lakeBalcony.lakeEdge)
  // The heavy pier between bays 8 and 9 supports both upper galleries.
  const {pierX:px,pierZ:pz,diameter:dia}=southeastCorner
  const height=terraceY-sixth
  collar(0xe3dbd0,px,sixth+height/2,pz,dia,height,dia)
  for(let j=1;j<8;j++)collar(0x998e81,px,sixth+j*height/8,pz,dia+.014,.026,dia+.014)
  collar(stone,px,sixth+.09,pz,dia+.09,.18,dia+.09)
  collar(stone,px,terraceY-.57,pz,dia+.25,.35,dia+.25)
  for(const y of [sixth,terraceY]){
    box(trim,(wallX+px)/2,y-.56,pz,wallX-px+.72,.36,.69)
    box(trim,px,y-.56,(wallZ+pz)/2,.69,.36,pz-wallZ+.72)
  }
  fascia(south,upperTrimLeft,southWing.edge,17.85,terraceY)
  fascia(east,-17.85,-deckZ,southWing.edge,terraceY)
  for(const [pierX,z] of piers){
    if(Math.abs(z)>lakeBalcony.half)continue
    collar(0xc4b9a8,pierX,sixth-.674,z,1.56,.24,1.56)
    collar(0xe4dac8,pierX,sixth+.09,z,1.39,.18,1.39)
    box(trim,(pierX+edge)/2,sixth-.48,z,pierX-edge,.28,.52)
  }
  // Planters follow the north elevation's staggered bays, including the
  // projecting lip of the sixth floor. Keep the bridge entrances clear.
  const beds=northFlowers.flatMap((bays,f)=>bays.map(n=>{
    const x=(axes[n-1]+axes[n])/2
    const z=f===5?(x<lakeBalcony.step?lakeBalcony.north+lakeBalcony.inset:lakeBalcony.lakeEdge+.35):-17.85
    return {x,z,y:H*f,length:5.96,axis:'x',side:-1,tint:'green',cascade:true}
  }))
  for(const level of [1,2])beds.push({x:-40.2,z:-12.49,y:H*level,length:5.44,
    axis:'z',side:-1,tint:'coral',cascade:false})
  beds.push({x:lakeBalcony.returnX+lakeBalcony.inset,z:12.6,y:sixth,length:4.76,
    axis:'z',side:-1,tint:'green',cascade:false})
  complexFlowers(k.group,beds)
  // Two short guards return each projecting west slab to the main gallery.
  function westBalcony(y,l,r,stop){
    const face=west,a=-17.85,b=stop,d=37.8,extra=2.4
    face.piece(stone,(l+r)/2,y-.23,d+extra/2,r-l,.46,extra)
    face.piece(trim,(l+r)/2,y-.51,d+extra/2,r-l,.1,extra-.12)
    if(a<l)face.guard(a,l,d,y)
    face.guard(l,r,d+extra,y)
    if(r<b)face.guard(r,b,d,y)
    for(const t of [l,r])north.guard(d,d+extra,-t,y)
    for(let t=l+.6;t<r;t+=4.2)face.piece(trim,t,y-.59,d-1.74,.31,.29,3.4+extra*2)
  }
  for(let f=1;f<=terraceLevel;f++){
    if(f===5)continue
    const y=f*H,corner=complexReturns[f],stop=corner?corner.z-.3:17.4
    // The 2F plaza already has its own rail. At 3F the projecting
    // room wraps the plaza edge, with a shallow roof above bay 10.
    const end=f===1?37.26:f===2?northWing.thirdRail:northWing.rail
    if(f===2){
      east.guard(15,17.85,end,y)
      fascia(north,-northWing.thirdEdge,-37.8,17.85,y)
      fascia(east,15,17.85,northWing.thirdEdge,y)
    }
    if(f>=3){
      const cap=f===3?northWing.thirdEdge:northWing.edge
      const turn=-eastBay.north-.22
      east.guard(turn,17.85,end,y)
      north.guard(-eastBay.rail,-end,turn,y)
      east.guard(-deckZ+.22,turn,eastBay.rail,y)
      if(f!==6)south.guard(southWing.rail,eastBay.rail,deckZ-.22,y)
      fascia(north,-cap,-37.8,17.85,y)
      eastTrim(y,cap,17.85,f===6?deckX:southWing.edge)
    }
    if(f===terraceLevel){
      south.guard(-37.8,southWing.rail,17.4,y)
      east.guard(-17.4,-deckZ+.22,southWing.rail,y)
    }
    if(f===6){
      // Wrap the recessed gallery above both terraces, leaving the
      // outer column bays open from the sixth floor up to the roof deck.
      const x=roofGap.right+.22,inner=roofGap.back+.22
      for(const s of [-1,1]){
        const end=s<0?inner:corner.z
        south.guard(x,s<0?northWing.rail:deckX-.22,s*17.85,y)
        west.guard(Math.min(end,s*17.85),Math.max(end,s*17.85),-x,y)
        south.guard(-37.8,x,end,y)
      }
      west.guard(inner,corner.z,37.8,y)
      // The upper northwest balcony projects partway above the lower
      // terrace, keeping the outer corner open around the fixed pier.
      fascia(north,-roofGap.right,-roofGap.left,-roofGap.back,y)
      fascia(west,-17.85,roofGap.back,-roofGap.right,y)
      clad.paving(roofGap.left,roofGap.right,roofGap.back,-5.9,y+.01,.43,.84)
      west.guard(deckZ-.22,17.85,-deckX+.22,y)
      south.guard(deckX-.22,eastBay.rail,deckZ-.22,y)
      fascia(east,-17.85,-deckZ,deckX,y)
      fascia(south,upperTrimLeft,deckX,17.85,y)
      clad.paving(wallX,deckX,wallZ,17.85,y+.01,.43,.84)
      clad.paving(deckX,eastBay.wall,wallZ,deckZ,y+.01,.42,.77)
      continue
    }
    if(f===3){
      north.guard(-end,-atrium.right,17.85,y)
      north.guard(-atrium.right,-atrium.left,-atrium.back-.23,y)
      for(const x of [atrium.left,atrium.right])west.guard(-17.85,atrium.back+.23,-x,y)
      north.guard(-atrium.left,37.8,17.85,y)
    }else north.guard(-end,37.8,17.85,y)
    const first=f<=3||f===terraceLevel?-17.85:-lakeBalcony.half
    const last=f===4?lakeBalcony.half:stop
    westBalcony(y,first,last,stop)
    if(corner){
      const end=corner.x+.3
      south.guard(-37.8,end,stop,y)
      west.guard(stop,17.4,-end,y)
      const width=37.8+corner.x,depth=17.85-corner.z
      south.piece(trim,corner.x-width/2,y-.51,corner.z-.23,width,.23,.46)
      west.piece(trim,corner.z+depth/2,y-.51,-corner.x-.23,depth,.23,.46)
      clad.paving(-37.8,corner.x,5.9,corner.z,y+.002,.42,.84)
    }
  }
  // The inner piers line up behind the tall outer row. The beams stop
  // short of the cut-outs so the two corner voids remain open vertically.
  for(const z of [-8.25,8.25]){
    // The former south post landed in the first room's doorway.
    // Transfer the load to the wall shared by the two western rooms.
    const x=z<0?-30.6:axes[1]
    column(0xe4d8c7,x,H*3.5,z,.96,H*3,.96)
    if(z>0)for(const f of [2,3,4])k.solid(x,z,.96,.96,f)
    for(let f=3;f<=5;f++)box(trim,-27.7,f*H-.53,z,10.2,.31,.48)
  }
  for(const [pierX,z] of piers){
    k.solid(pierX,z,diameter,diameter,Math.abs(z)>lakeBalcony.half?-1:5)
    column(0xe6dbcc,pierX,(terraceY-1.44)/2,z,diameter,terraceY+1.44,diameter)
    collar(0x998e76,pierX,.025,z,1.32,.49,1.32)
    collar(stone,pierX,terraceY+1.5,z,.94,3,.94)
    box(trim,-35.6,pergolaY-.42,z,8.8,.47,.46)
    for(let f=1;f<=terraceLevel;f++){
      if(complexReturns[f]&&z>complexReturns[f].z||f===6&&z<roofGap.back||
          (f===4||f===5)&&Math.abs(z)>lakeBalcony.half)continue
      box(stone,-36,H*f-.41,z,6.55,.54,.49)
    }
  }
  box(0xa9a49d,-39.1,pergolaY,0,2.54,.468,35.8)
  box(0x62676b,complexRoof.west+.08,pergolaY+.16,0,.2,.2,35.86)
  west.guard(-17.63,17.63,40.17,pergolaY+.24)
  for(const face of [north,south])face.guard(face===north?37.6:-40.17,face===north?40.17:-37.6,17.63,pergolaY+.24)
  finish()
}
