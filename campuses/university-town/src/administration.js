import {administrationEnd,administrationReturn,thirdFloor,fourthFloor} from './thirdGallery.js'
import * as T from 'three'
import {facadeKit} from './facadeKit.js'
import {complexFlowers} from './complexFlowers.js'
import {buildLakePortico} from './administrationInscription.js'
import {buildAdministrationRoof} from './administrationRoof.js'
import {buildAdministrationWaterfront,waterfront} from './administrationWaterfront.js'
import {gardenEdges,lakeAxis,lakeEndWall,lakeTerrace,lakeTerraceSlabs,axes,frontPiers,flowerPierOffsets,flowerEntry,flowerEdge,flowerGalleries,flowerPassage,flowerRoom,lakeDoor,lakeRecess,lakeSuites,loggiaEdge,northHall,plazaWing,rearBay,rearPiers,rearVoid,upperCourt,westStair,outsideWestStair} from './administrationPlan.js'
import {flowerDeck,flowerFront} from './administrationFlowerEnd.js'
import {rearGallery} from './administrationRear.js'

const PI=Math.PI
const cap=0xfcf5ea,stone=0xe5dac8,soffit=0xb1a799,shadow=0x736b60
const frame=0x334049
// Keep the shared platform and lake bridges on their existing datums.
const storey=4.31
const levels=[4.6,thirdFloor,fourthFloor,17.53,21.84,26.15]
const garden=levels[3],terrace=levels.at(-1),gallery=terrace+storey,roof=gallery+storey
export const administrationRoofHeight=roof
export const administrationFloors=[waterfront.level,...levels,gallery]
export {gardenEdges}
export const gardenTrees=[[-33,18.68,2.32],[-32,10.82,2.79],[-20.29,18.64,2.1],
  [-18.47,11.23,2.33],[-10.6,12.51,2.21],[-4.32,18.68,2.56],[-25.6,16.13,2.21],
  [3.92,18.68,2.4],[13.2,18.28,2.35],[23,18.63,2.53],[36.9,18.71,2.31]]
export const gardenPiers=[-29.62,-24.82,-15.3].map(x=>[x,flowerPierOffsets[1]])
// The planted roof over the 5F rooms and the 6F gallery share a slab.
export const gardenBay={left:axes[4],right:lakeEndWall.x,back:lakeTerrace.back,wall:lakeEndWall.south,top:levels[4]}
const {rail,z:bayStart,edge:upperWest}=administrationReturn
const bayWest=flowerEdge(6),bayEnd=upperCourt.landing
const upperSize=[axes[10],18.45]
// The south walk is *in front* of the upper glazing. Its east doorway
// leads back to the lift. Keep the opening in sync with foot traffic.
export const upperFront={door:16.1,jamb:18.5,end:plazaWing.wall,wall:6.99,liftWall:5.65,edge:lakeTerrace.join}

const planterZ=upperFront.edge-1.04
const ninth=(axes[8]+axes[9])/2,tenth=(axes[9]+axes[10])/2
export const terraceBeds=[
  [13.81,15.98,4.26],[21.25,15.98,7.44],
  [21.93,planterZ,6.4,'magenta'],[30.1,planterZ,6.5,'magenta'],[ninth,planterZ,6.4],[tenth,planterZ,6.5]
]

export function buildAdministration(parent){
  const group=new T.Group()
  group.name='行政楼 · 湖畔门廊'
  group.position.set(1207,0,1070)
  parent.add(group)
  const kit=facadeKit(group,'行政楼',1.33,{floors:administrationFloors})
  const {rng,texture,box,column,collar,bush,side,panes,clad,finish}=kit
  const south=side(0),north=side(PI),east=side(PI/2),west=side(-PI/2)

  // The north edge meets each bridge at its own setback. The south decks
  // have independent outlines, so the southeast piers stand in the open.
  // The southeast slab ends at the seventh pier on 2–3F, the ninth
  // on 4–5F. The plaza and the gallery meet the recessed rear walk.
  const sizes=[[38,-flowerGalleries[2].back],[36.85,-flowerGalleries[3].back],[axes[9],-flowerGalleries[4].back],[axes[9],loggiaEdge]]
  const fronts=[
    [[axes[7],flowerGalleries[2].front],[38,lakeDoor.z]],
    [[lakeRecess.west,flowerGalleries[3].front],[lakeRecess.east,lakeRecess.back],
      [axes[7],flowerGalleries[3].front],[36.85,lakeDoor.z]],
    [[6,flowerGalleries[4].front],[axes[7],20.45],[axes[9],19.56]],
    gardenEdges
  ]
  const flowers=[
    [[-30.4,5.4,'green'],[-12.9,6.4,'green'],[-4.15,6.1,'green'],[4.36,6,'green'],[21.8,5.9,'green']],
    [[-22,6.4,'green'],[-13.18,6.8,'magenta'],[lakeRecess.west-3.22,4.4,'magenta'],[21.27,7.8,'pink']],
    [[-22.1,6.4,'green'],[-4.32,6.8,'green'],[4.21,5.8,'green'],[16.21,7.2,'magenta'],[23,4.65,'pink'],[30.2,7.48,'magenta']],
    [[-22.8,7.4,'pink'],[-12.4,6.4,'green'],[4.3,7.2,'green'],[22.92,7.19,'magenta'],[31.28,5.8,'green']]
  ]
  const beds=[]
  function windows(face,left,right,d,y,h){
    const w=right-left,t=(left+right)/2,mid=y+h*.536
    const shades=[0xa8bfc1,0xc1ccc4]
    const height=h-.42,count=Math.max(3,Math.round(w/.96))
    face.panel(clad,t,y+h/2,d+.018,w,h,w/6,.98)
    face.panel(panes,t,mid,d+.042,w-.24,height,count/24,1.13,count/6)
    for(let j=0;j<=count;j++){
      // Frosted panes and partly lowered blinds behind the steel grid.
      if(j<count&&rng()<.18){
        const blind=height*(rng()<.4?1:.69)
        face.piece(shades[rng()<.45?0:1],left+.12+(w-.24)*(j+.5)/count,
          mid+(height-blind)/2,d+.063,(w-.24)/count,blind,.025)
      }
      const thick=j%6===0||j===count
      face.piece(0x243039,left+.12+(w-.24)*j/count,mid,d+.091,thick ? .14 : .074,height,.094)
    }
    for(const offset of [-.5,-.218,.201,.5])
      face.piece(0x222e34,t,mid+offset*height,d+.106,w-.14,.095,.099)
    face.piece(cap,t,mid-height/2-.103,d+.09,w,.15,.27)
    for(const end of [left,right])face.piece(stone,end,mid,d+.086,.24,h-.28,.38)
  }
  // Stone divisions follow the same grid on every floor. The exposed
  // frames sit proud of the glass, with a recessed lintel and a low sill.
  const lakeGlass=[]
  function addPane(x,y,z,w,h,face=south){
    const pane=new T.Matrix4()
    if(face===east)pane.makeScale(.055,h,w).setPosition(z-.029,y,-x)
    else pane.makeScale(w,h,.055).setPosition(x,y,z-.029)
    lakeGlass.push(pane)
  }
  function ribbon(face,a,b,d,y,h,bays,lights,tint,openBack=false){
    const mid=(a+b)/2,w=b-a,count=bays*lights
    const sill=.34,head=h-.14,H=head-sill,Y=y+(sill+head)/2
    if(openBack){
      // A single sided exterior texture keeps the facade legible. Players
      // inside see the lake or plaza through the transparent inner surface.
      addPane(mid,Y,d,w,H,face)
      face.piece(stone,mid,y+sill/2,d-.03,w,sill,.12)
      face.piece(stone,mid,y+h-.07,d-.03,w,.14,.12)
    }else face.piece(stone,mid,y+h/2,d-.03,w,h,.06)
    face.panel(panes,mid,Y,d+.027,w,H,count/24,tint,bays)
    for(let i=0;i<=count;i++){
      const t=a+i*w/count
      // The round piers frame the rear windows. Close adjoining ribbons
      // with slim metal mullions instead of a second row of stone posts.
      if(face===north&&(i===0||i===count)){
        face.piece(frame,t+(i===0 ? .035 : -.035),Y,d+.065,.07,H,.073)
      }else if(i%lights===0){
        face.piece(0xe7dac7,t,y+h/2,d+.108,.44,h,.23)
        face.piece(0xf3e7d5,t,y+h/2,d+.231,.398,h,.039)
      }else face.piece(0x1e292e,t,Y,d+.065,.078,H,.073)
    }
    for(const lift of [0,.32,.734,1])
      face.piece(0x1c272c,mid,y+sill+lift*H,d+.078,w,.081,.095)
    face.piece(cap,mid,y+sill-.103,d+.076,w,.116,.24)
    face.piece(0x897b6b,mid,y+h-.073,d+.128,w,.146,.293)
  }
  function lakeRibbon(level,d,y,h){
    for(const run of lakeSuites(level)){
      if(level>=6){
        run[0]=upperFront.jamb
        run[run.length-1]=upperFront.end
      }
      for(let j=1;j<run.length;j++){
        const left=run[j-1]+.26,right=run[j]-.26
        ribbon(south,left,right,d,y,h,1,8,1.19,true)
      }
      for(const x of run)south.piece(stone,x,y+h/2,d-.02,.56,h,.44)
    }
  }
  function gardenLookout(){
    const {left,wall,back,top}=gardenBay
    const height=top-garden-.75
    lakeRibbon(5,wall,garden,height)
    // The garden entrance stays open on the west. The east end closes in plazaReturn.
    const mid=garden+height/2
    box(stone,left,mid,(back+wall)/2,.24,height,wall-back)
    box(cap,left,mid,back,.32,height,.19)
    const {rim,west:outer,join}=lakeTerrace
    let start=outer
    for(const [j,[end,z]] of rim.entries()){
      south.piece(cap,(start+end)/2,top-.119,z,end-start,.091,.056)
      const x1=j?start:start+.27,x2=j===rim.length-1?end-.27:end
      south.guard(x1,x2,z-.27,top)
      const prev=rim[j-1]?.[1]??z
      if(prev!==z)west.guard(Math.min(z,prev)-.27,Math.max(z,prev)-.27,-start,top)
      start=end
    }
    west.guard(back+rail,rim[0][1]-rail,-outer-rail,top)
    north.guard(-upperCourt.east-.21,-outer-rail,-back-rail,top)
    east.guard(-rim.at(-1)[1]+rail,-join+rail,lakeTerrace.east-rail,top)
    west.guard(wall,rim[0][1]-.27,-left,garden)
    for(const [x,z,length,tint] of [[4.4,20.68,6.4,'green'],
      [14.2,19.45,5.9,'green'],[24.37,20.94,5.62,'magenta'],[31.45,20.54,5.42,'magenta']])
      beds.push({x,z:z-.27,y:top,length,axis:'x',side:1,tint,cascade:true})
    for(const [x,z,length,tint='green'] of terraceBeds)
      beds.push({x,z,y:top,length,axis:'x',side:1,tint,inset:true})
  }
  // Above the garden only the four bays on the plaza side remain.
  // Keep the escape stair and lift vestibule behind the outer gallery.
  function upperWindows(level,y,h){
    const {door,jamb,wall}=upperFront
    // The lift enclosure sits behind the four lake-facing bays.
    const back=upperFront.liftWall
    ribbon(south,11.7,door,back,y,h,1,5,.78)
    box(stone,door,y+h/2,(back+wall)/2,.16,h,wall-back)
    if(level===6||level===7){
      lakeRibbon(level,wall,y,h)
      // The first window bay returns behind the jamb into the lift lobby.
      box(frame,(door+jamb)/2,y+2.65,wall,jamb-door,.16,.26)
      for(const x of [door,jamb])box(frame,x,y+1.31,wall,.11,2.62,.26)
    }else if(level===8){
      // Recessed monitoring room, with a louvred band instead of another
      // full row of office windows at the top of the lake facade.
      south.piece(stone,25.59,y+h/2,6.95,14.16,h,.22)
      south.panel(panes,25.59,y+1.86,7.08,13.74,1.02,13/24,.84)
      for(let j=0;j<8;j++)south.piece(0xa79f90,25.59,y+.85+j*.29,7.2,14.16,.093,.26)
      for(const [a,b] of [[2.05,-northHall.south],[-northHall.north,14.81]])
        east.piece(stone,(a+b)/2,y+h/2,32.7,b-a,h,.2)
      east.piece(stone,-4.14,y+h/2,32.7,5.61,h,.2)
    }
  }
  // The northwest room meets the corner pier at both exterior faces.
  function upperStairWindows(level,y,h){
    const {west:x1,north:turn,back}=flowerRoom
    const edge=-x1+.025,mid=y+h/2
    // Only the sixth-floor end wall has a broad side window in the
    // lake view. Every room still has its full north-facing glazing.
    west.piece(stone,(back+turn)/2,mid,edge-.11,turn-back,h,.22)
    if(level===6)ribbon(west,back+.06,turn-.06,edge+.015,y+.38,h-.85,1,5,.92)
    // The upper stair is set behind the second bay of the projecting gallery.
    const {west:x}=flowerEntry
    const {north:a,south:b}=westStair
    west.piece(stone,(a+b)/2,mid,-x+.025,b-a,h,.05)
    if(y<terrace)west.glazing(a+.27,b-.27,-x+.09,mid,h*.81,4,.83)
    else west.glazing(a+.48,a+1.36,-x+.09,mid,h*.69,1,.73)
    box(stone,(x+westStair.west)/2,mid,b-.08,westStair.west-x,h,.16)
    if(y<terrace)south.glazing(x+.46,x+4.28,b+.04,mid,h*.7,4,.78)
  }
  // The lake frontage steps back at the drive. The dark windows continue
  // around that recess, behind the outer row of columns on the plaza.
  function plazaReturn(level,y,h){
    const {wall,rearWall,back,front,lowerFront,portal:[a,b]}=plazaWing
    const lower=level<=3,upper=level>=6
    const end=lower?lowerFront:upper?upperFront.wall:front
    const tint=lower ? .78 : .98
    // One deep corner with two doorways on the lower galleries. Keep the
    // threshold clear and return the glazing along the back of each recess.
    if(lower){
      ribbon(south,axes[7],32.7,front,y,h,1,6,tint)
      box(stone,32.7,y+h/2,(front+end)/2,.22,h,front-end)
      ribbon(south,32.7,axes[9],end,y,h,1,10,tint)
      ribbon(south,axes[9],wall,end,y,h,1,8,tint)
      ribbon(north,-wall,-plazaWing.door,-back,y,h,1,7,tint)
      ribbon(east,-back,14.82,32.7,y,h,2,4,tint)
      if(level===3)for(const [l,r] of [[-6.93,-2.05],[2.05,6.93]])windows(east,l,r,32.7,y,h)
      // The soffit and the two glazed reveals stay visible from the plaza
      // even when furniture inside the individual rooms has been unloaded.
      ribbon(south,plazaWing.door,wall,a,y,h,1,7,.79)
      ribbon(north,-wall,-plazaWing.door,-b,y,h,1,7,.79)
      ribbon(east,-b,-a,wall,y+2.53,h-2.53,1,6,.84)
    }else{
      // Stop the back of the wing before the last bay of the north facade.
      const depth=level===4?14.82:16.14
      ribbon(east,-back,depth,rearWall,y,h,1,8,tint,true)
      ribbon(north,-wall,-rearWall,-back,y,h,1,9,.87)
      if(!upper){
        // On 5F the doors sit farther back than the end of the side window.
        // Keep the same full-length wall as on 4F to close the end of the corridor.
        const {x,north:jamb,south:lake,thickness}=lakeEndWall
        box(stone,x,y+h/2,(jamb+lake)/2,thickness,h,lake-jamb)
        ribbon(south,36.16,axes[9],front,y,h,1,8,tint)
        ribbon(south,axes[9],wall,front,y,h,1,8,tint)
        ribbon(east,-jamb,-front,x,y,h,1,3,tint)
        if(level===4)ribbon(south,18.5,32.7,front,y,h,2,6,.78)
      }
      ribbon(east,-b,-a,wall,y,h,1,6,tint,true)
    }
    ribbon(east,-end,-b,wall,y,h,1,5,tint,true)
    ribbon(east,-a,-back,wall,y,h,1,4,tint,true)
  }

  function suites(i,y,h){
    const level=i+2
    const d=i===0?16.86:lakeEndWall.south
    lakeRibbon(level,d,y,h)
    for(const run of lakeSuites(level)){
      const l=run[0],r=run.at(-1)
      // The independent doors and interior partitions are batched by floor.
      for(const [face,edge,sign] of [[east,r,1],[west,l,-1]]){
        if(face===west&&edge===axes[0])continue // solid end panel in flowerFront
        const offset=level===4&&face===east?lakeEndWall.thickness/2:0
        face.panel(clad,-sign*(9.94+d)/2,y+h/2,edge*sign+offset+.012,d-9.94,h,2,.86)
        if(edge===axes[5]||edge===axes[6]){
          const t=-sign*(d-2.12)
          face.piece(frame,t,y+h*.43,edge*sign+.028,2.25,h*.86,.07)
          face.panel(panes,t,y+h*.43,edge*sign+.074,2.05,h*.8,1/12,.84)
          face.piece(frame,t,y+h*.43,edge*sign+.096,.076,h*.85,.06)
        }
      }
    }
    flowerFront(kit,west,level,y,h)
  }

  // Split the slab at both shafts. Treads and the moving cabin carry
  // the player through these openings without passing through concrete.
  function cores(y,left,right){
    function opening(x1,x2,a,b,z,north=-z){
      if(x1<a)slab(y,x1,a,-6.93,6.93)
      slab(y,b,x2,-6.93,6.93)
      for(const [u,v] of [[-6.93,north],[z,6.93]])slab(y,a,b,u,v)
    }
    if(y>garden)slab(y,left,upperCourt.east,-waterfront.well,bayEnd)
    else slab(y,left,upperCourt.west,-6.93,6.93)
    opening(upperCourt.east,right,12.1,16.1,2.15)
  }
  function slab(y,...bounds){
    if(y>waterfront.level)outsideWestStair((...part)=>solidSlab(y,...part),...bounds)
    else solidSlab(y,...bounds)
  }
  function solidSlab(y,x1,x2,z1,z2){
    const w=x2-x1,d=z2-z1,u=(x1+x2)/2,v=(z1+z2)/2
    box(stone,u,y-.307,v,w,.59,d)
    box(shadow,u,y-.673,v,w-.06,.156,d-.06)
    // Only the slab spanning the loggia gets shaded paving. Smaller
    // pieces on either side of the stair must stop at the shaft wall.
    const gap=y===levels[0]?rearVoid(2):y===garden?rearVoid(5):null
    if(gap&&z1< -17&&z2===-6.93&&x1<=gap[0]&&x2>=gap[1]){
      const [a,b]=gap
      clad.paving(x1,a,z1,z2,y,.78,.78)
      clad.paving(a,b,z1,-17.72,y,.78,.6)
      clad.paving(a,b,-17.72,z2,y,.6,.24)
      clad.paving(b,x2,z1,z2,y,.78,.78)
    }else if(y<garden&&z1>0){
      const breakZ=z1+d*.53
      clad.paving(x1,x2,z1,breakZ,y,.24,.39)
      clad.paving(x1,x2,breakZ,z2,y,.39,.83)
    }else clad.paving(x1,x2,z1,z2,y,.78,.78)
  }
  // The upper balconies step back from the column line above the garden.
  function westGallery(y,left,back,front){
    function run(x,a,b,from=a+rail,to=b-rail){
      west.guard(from,to,-x-rail,y)
      west.piece(cap,(a+b)/2,y-.119,-x,b-a,.091,.056)
    }
    const upper=y>garden,outer=upper?bayWest:left
    slab(y,outer,upperWest,bayStart,upper?bayEnd:-6.93)
    run(upperWest,back,bayStart,back+rail,bayStart+rail)
    north.guard(-upperWest-rail,-outer-rail,-bayStart-rail,y)
    north.piece(cap,-(outer+upperWest)/2,y-.119,-bayStart,upperWest-outer,.091,.056)
    run(outer,bayStart,front)
    if(upper){
      const inner=upperCourt.east
      south.guard(outer+rail,inner+.21,bayEnd-rail,y)
      south.piece(cap,(outer+inner)/2,y-.119,bayEnd,inner-outer,.091,.056)
    }
  }
  // 6–8F: only the east wing has a balcony overlooking the garden.
  function upperWalk(y,right){
    const {edge}=upperFront,start=upperCourt.east
    if(y===gardenBay.top){
      lakeTerraceSlabs((...bounds)=>slab(y,...bounds))
      south.guard(lakeTerrace.east-rail,right-rail,edge-rail,y)
      return
    }
    slab(y,start,right,6.93,edge)
    const mid=(start+right)/2,w=right-start
    south.guard(start+.21,right-rail,edge-rail,y)
    south.piece(cap,mid,y-.119,edge,w,.091,.056)
    south.piece(0xf1e4d2,mid,y-.52,edge,w,.66,.067)
    south.piece(0x82796f,mid,y-.895,edge-.14,w,.092,.32)
  }
  administrationFloors.slice(1).forEach((y,i)=>{
    const recessed=y>garden
    const [x,z]=recessed?upperSize:sizes[i]
    const level=i+2,h=(administrationFloors[level]??roof+.39)-y-.75
    const profile=flowerGalleries[level]
    const left=profile?profile.runs.at(-1)[2]:recessed?upperWest:flowerEdge(level)
    // The two cores meet the straight north hall on every storey.
    const corner=profile?profile.runs[0][2]:upperWest
    rearGallery({north,east,west,slab,ribbon,box},level,y,h,corner,x,z)
    cores(y,profile?-28.45:left,Math.min(x,axes[9]))
    // The lower two floors already share the paved plaza and gallery.
    // The upper plate turns back at the median before the rear loggia.
    if(level>=4){
      slab(y,axes[9],plazaWing.edge,plazaWing.backEdge,6.93)
      if(!recessed)slab(y,axes[9],plazaWing.edge,6.93,lakeTerrace.join)
    }
    const front=recessed?bayEnd:fronts[i][0][1]
    const eastEnd=recessed?upperFront.edge:fronts[i].at(-1)[1]
    if(profile)flowerDeck({slab,west,north,south,box},profile,y,rail)
    else westGallery(y,left,-z,front)
    if(recessed){
      upperWalk(y,x)
    }else{
      let start=left,previous=front
      for(const [j,[end,depth]] of fronts[i].entries()){
        slab(y,start,end,6.93,depth)
        const lip=y===fourthFloor&&start===axes[7] ? .065 : .119
        south.piece(cap,(start+end)/2,y-lip,depth,end-start,.091,.056)
        const a=depth-previous
        const from=start+(a>0?rail:-rail)
        const next=fronts[i][j+1]?.[1]??depth
        const to=end+(next>depth?rail:-rail)
        south.guard(start===left?left+rail:from,to,depth-rail,y)
        if(a!==0){
          const face=a>0?west:east
          const d1=previous-rail,d2=depth-rail
          face.guard(a>0?d1:-d1,a>0?d2:-d2,a>0?-from:from,y)
          box(cap,start,y-.119,(depth+previous)/2,.056,.091,Math.abs(a))
        }
        for(const [t,length,tint] of flowers[i]){
          if(t>=start&&t<end)beds.push({x:t,z:depth-rail,y,length,axis:'x',side:1,tint,cascade:true})
        }
        start=end
        previous=depth
      }
    }
    if(level===3){
      // Tie the returns into the two piers, keeping the planters outside the walk.
      south.guard(axes[5],lakeRecess.west-rail,waterfront.pierZ,y)
      south.guard(lakeRecess.east+rail,axes[6],waterfront.pierZ,y)
    }
    const from=-eastEnd+rail,to=z-rail
    if(level>=4){
      const turn=-plazaWing.backEdge-(level===8?rail:0)
      const outer=plazaWing.edge-rail
      const corner=-lakeTerrace.join+rail
      if(!recessed){
        east.guard(from,corner,x-rail,y)
        south.guard(x-rail,outer,-corner,y)
      }
      east.guard(recessed?from:corner,turn,outer,y)
      // The rear wall is flush with the slab. Guard the short returns
      // on either side, keeping railings out of the glazed room.
      north.guard(-outer,level===8?-axes[9]+rail:-plazaWing.wall,turn,y)
      east.guard(turn,to,axes[9]-rail,y)
    }
    if(y<garden)south.guard(-20.78,11.88,-7.19,y)
    else ribbon(south,upperCourt.west,upperCourt.east,upperCourt.glass,y,h,6,6,.91)
    if(!recessed)north.guard(-11.88,20.78,-7.19,y)
    if(!recessed)east.guard(-7.19,7.19,upperCourt.west-.21,y)
    const westEnd=y===gardenBay.top?gardenBay.back+rail:upperFront.edge-rail
    west.guard(recessed?bayEnd-rail:-7.19,recessed?westEnd:7.19,-upperCourt.east-.21,y)
    if(y>=garden)upperWindows(level,y,h)
    // Close the old slot on the second-bay side of the pier on every floor.
    const {pier,east:stop,west:start}=flowerEntry
    const {north:limit}=westStair
    box(stone,(start+stop)/2,y+h/2,(pier+limit)/2,stop-start,h,limit-pier)
    if(level<5)suites(i,y,h)
    else upperStairWindows(level,y,h)
    if(level<=7)plazaReturn(level,y,h)
    if(level<=4)for(let j=0;j<(level<4?8:10);j++)
      box(0x998e82,lakeAxis(level,j),y+h-.124,16.53,.34,.248,3.39)
  })
  gardenLookout()
  // Full-height round piers and shorter piles under the waterside deck.
  function pier(x,z,diameter,top=roof-.01){
    const base=-1.15,h=top-base
    column(0xeee1ca,x,(top+base)/2,z,diameter,h,diameter)
    collar(0x867d6f,x,-.27,z,diameter+.056,1.31,diameter+.056)
    collar(0xaa9c89,x,.422,z,diameter+.046,.11,diameter+.046)
    collar(soffit,x,top-.238,z,diameter+.124,.38,diameter+.124)
    collar(stone,x,top-.064,z,diameter+.298,.123,diameter+.298)
  }
  for(const s of [-1,1]){
    for(const x of s<0?rearPiers:frontPiers){
      if(s>0&&!waterfront.pierX.includes(x)){
        column(0xf1e6d6,x,(garden+roof)/2,waterfront.pierZ,waterfront.diameter,roof-garden,waterfront.diameter)
        collar(stone,x,roof-.45,waterfront.pierZ,1.55,.38,1.55)
      }else pier(x,s*waterfront.pierZ,s>0?waterfront.diameter:1.06)
    }
    const offsets=s<0?flowerPierOffsets:administrationEnd.offsets
    for(const offset of offsets)for(const z of [-offset,offset])pier(s*35.52,z,administrationEnd.diameter)
  }
  // The lake landing is the first storey. Extend the piles and gallery
  // behind its glazed frontage, leaving the water court uncovered.
  const low=waterfront.level
  slab(low,-28.94,32.75,-14.88,-6.93)
  cores(low,-28.94,32.75)
  slab(low,-28.94,-27,6.93,8.18)
  slab(low,axes[7],32.75,6.93,10.38)
  for(const x of [-28,-19,-11,-3,5,13,21,30]){
    for(const z of [-14,-7.6])collar(0xa69986,x,-.5,z,.75,1.3,.75)
  }
  for(const x of [-28,-21.45,12,24,31.6])for(const z of [-5,5])
    collar(stone,x,-.5,z,.71,1.3,.71)
  // The rear ground gallery sits well behind the row of open piers.
  for(let n=3;n<=9;n++){
    const {left,right}=rearBay(n)
    const end=Math.min(right,32.65)
    ribbon(north,-end,-left,n>=8?13.92:14.82,low,3.06,1,Math.max(2,Math.round(end-left)),.82)
  }
  box(stone,rearBay(8).right,low+1.53,-14.37,.24,3.06,.9)
  box(stone,(-28.6+flowerPassage.west)/2,low+1.53,-13.92,flowerPassage.west+28.6,3.06,.16)
  windows(east,-6.93,14.82,32.7,low,3.06)
  west.glazing(-14.8,westStair.north-.12,28.6,low+1.53,2.8,5)
  buildAdministrationWaterfront(kit,addPane,group)
  buildLakePortico(group,kit,fourthFloor,fronts[2].at(-1)[1])
  const glass=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshPhongMaterial({
    color:0xa2c6cf,transparent:true,opacity:.14,depthWrite:false
  }),lakeGlass.length)
  glass.name='行政楼 · 临湖房间玻璃'
  lakeGlass.forEach((matrix,i)=>glass.setMatrixAt(i,matrix))
  group.add(glass)
  for(const [i,z,length,tint] of [[2,4.79,5.2,'green'],[3,.2,12,'green'],
    [4,3.6,6,'magenta'],[5,3.6,6,'green']]){
    const x=plazaWing.edge-rail
    beds.push({x,z,y:levels[i],length,axis:'z',side:1,tint})
  }
  beds.push({x:34.58,z:lakeDoor.z-.27,y:thirdFloor,length:3.29,axis:'x',side:1,tint:'magenta'})
  // The balcony boxes project past the return of the slab. Their dark
  // undersides keep the small steps in the edge visible from the plaza.
  for(const bed of beds){
    if(bed.axis!=='x'||bed.y===levels[0]||!bed.cascade)continue
    const {x,y,z,length}=bed
    box(0xcbbca6,x,y-.24,z+.45,length+.12,.52,1.23)
    box(0xf3ecde,x,y+.02,z+.5,length+.19,.105,1.25)
    box(0x9d907e,x,y-.53,z+.46,length,.064,1.05)
    bed.z+=.7
  }
  // Low square limestone tubs leave space between the pier rows.
  const crowns=[]
  function gardenTree(x,z,y,h,crownX=x){
    box(soffit,x,y+.27,z,1.85,.54,1.54)
    box(stone,x,y+.57,z,1.94,.12,1.62)
    box(0x564936,x,y+.64,z,1.7,.05,1.38)
    column(0x70513e,x,y+h*.48,z,.129,h*.72,.129)
    // The trees on the narrow sill lean towards the water. Keep their
    // crowns and leaf sprays on the outside of the fifth-floor windows.
    const crownZ=y===garden&&x>0?Math.max(z,gardenBay.wall+1.85):z
    crowns.push({x:crownX,z:crownZ,y:y+h})
    for(let j=0;j<32;j++){
      const a=2.4*j,r=1.13*Math.sqrt(j/32)
      bush([0x4f6a29,0x708d35,0x678433,0x3c5c25][j%4],crownX+r*Math.sin(a),
        y+h-.64*r+rng()*.52,crownZ+r*Math.cos(a),.79,.81,.78,a)
    }
  }
  for(const [x,z,h] of gardenTrees){
    gardenTree(x,z,garden,h)
  }
  for(const [x,z] of gardenPiers){
    column(0xeee1ca,x,(garden+roof)/2,z,1.27,roof-garden,1.27)
    collar(stone,x,roof-.45,z,1.43,.35,1.43)
  }
  // Lean the balcony canopy away from the stair window and half-landing.
  gardenTree(-35.82,(flowerEntry.pier+westStair.north)/2,levels[4],2.03,-36.42)
  // Shaded loggias: planting sits inside the white rails, with the
  // flowering troughs concentrated along the highest gallery.
  const planting=[
    [[21.93,6.2],[30,7.4],[ninth,6.8],[tenth,6.2]],
    [[21.93,6.8],[30.1,6.9],[ninth,6.9],[tenth,6.4]]
  ]
  for(const [i,list] of planting.entries()){
    const y=administrationFloors[6+i]
    for(const [x,length,tint='green'] of list)
      beds.push({x,z:planterZ,y,length,axis:'x',side:1,tint,inset:true})
  }
  // A planted strip behind the end guard softens the turn to the lift.
  beds.push({x:23.14,z:8.78,y:garden,length:8.48,axis:'x',side:1,tint:'green',inset:true})
  complexFlowers(group,beds,crowns)
  west.planter((bayStart+bayEnd)/2,-bayWest-rail,terrace,bayEnd-bayStart-.9)
  for(const sign of [-1,1]){
    for(const x of sign<0?[-17.44,0,8.72]:[-17.44]){
      const base=sign<0?terrace:garden
      column(0xe4d8c7,x,(base+roof-.34)/2,sign*7.52,.88,roof-.34-base,.88)
    }
    box(soffit,0,roof-.4,sign*8.13,57,.53,.84)
  }

  buildAdministrationRoof({...kit,group},roof)

  // East portico joins the raised square at y = 4.60. The glazed doors
  // sit 3.2 metres back from the edge of the platform.
  const deck=levels[0]
  for(const s of [-1,1]){
    east.piece(0xa49d91,3.3*s,6.249,33.52,2.98,3.316,1.62)
    east.piece(frame,3.15*s,6.304,34.367,2.87,3.394,.162)
    east.panel(panes,3.15*s,6.31,34.464,2.78,3.218,1/6,.89)
    east.piece(frame,1.77*s,6.2,34.47,.15,3.2,.23)
  }
  east.piece(0x69513b,0,7.933,35.056,10.46,.208,2.123)
  east.piece(0xc5bbab,0,8.079,35.082,10.62,.202,2.249)
  east.piece(0xe3d8b1,0,7.811,35.97,10.24,.074,.128)
  east.piece(0x494549,0,deck+.012,35.424,6.394,.024,1.722)
  east.piece(0x2d3132,0,7.73,34.612,.426,.114,.173)
  for(let j=-4;j<=4;j++){
    if(Math.abs(j)<2)continue
    east.piece(0x9ca29e,j*1.121,6.207,34.499,.06,3.201,.077)
  }
  east.piece(0xb8b8ad,0,7.716,34.521,9.04,.062,.081)
  for(const s of [-1,1]){
    east.piece(0xb2a997,4.71*s,6.247,34.026,.548,3.306,1.513)
    east.glazing(s<0?-6.78:5.3,s<0?-5.3:6.78,32.783,6.58,2.454,1)
    east.piece(0x92703e,s*1.96,5.843,34.619,.048,.832,.057)
    for(const t of [2.804,3.926])
      east.piece(0xcad6d1,s*t,5.842,34.499,1.013,.077,.022)
    for(const y of [5.496,6.203])east.piece(0xb69159,s*1.96,y,34.562,.044,.046,.153)
    east.piece(0x797c7c,s*2.121,7.714,35.468,.951,.073,.387)
    east.piece(0xfff5cf,s*2.121,7.659,35.468,.89,.046,.325)
    collar(0x9e8773,36.72,4.986,s*4.473,.762,.762,.762)
    collar(stone,36.72,5.378,s*4.473,.856,.111,.856)
    for(let j=0;j<32;j++){
      const a=j*2.4
      const r=.33*Math.sqrt(j/32)
      bush(j%2?0x467848:0x719548,36.72+Math.cos(a)*r,5.998+rng()*.14-r*1.12,
        s*4.473+Math.sin(a)*r,.36,.585,.369,a)
    }
  }
  const plaque=texture(1024,196,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,w,h)
    grad.addColorStop(0,'#3c3c3b');grad.addColorStop(.51,'#605547');grad.addColorStop(1,'#403f3a')
    c.fillStyle=grad;c.fillRect(0,0,w,h)
    c.strokeStyle='#c6b591';c.lineWidth=3;c.strokeRect(12,12,w-24,h-24)
    c.textAlign='center';c.textBaseline='middle'
    c.shadowColor='#211a13';c.shadowOffsetY=4;c.shadowBlur=4
    c.fillStyle='#ffedbf'
    c.font='bold 101px "STKaiti","Kaiti SC","PingFang SC",sans-serif'
    c.fillText('行　政　楼',w/2,78)
    c.font='500 29px Arial,sans-serif';c.fillText('A D M I N I S T R A T I O N    B U I L D I N G',w/2,151)
  })
  east.piece(0x86755e,0,8.293,36.928,5.823,1.069,.319)
  const sign=new T.Mesh(new T.PlaneGeometry(5.752,1.041),new T.MeshBasicMaterial({map:plaque}))
  sign.name='行政楼 · 东门题字';sign.rotation.y=PI/2
  sign.position.set(37.103,8.293,0);group.add(sign)
  finish()
  return group
}
