import {plazaAxis as axis,plazaBay} from './southPlazaGrid.js'
import {landmarkLights} from './landmarkLights.js'
import {administrationRoofHeight} from './administration.js'
import {adminDriveAxis} from './administrationPlan.js'
import {atDrivePier,buildAdministrationDrive,driveDiameter,drivePiers,outsidePiers} from './administrationDrive.js'
import {pergolaY,terraceY} from './complexSixth.js'
import {northWing,southWing,eastBay} from './complexPlan.js'
import {academicSection,collegeCanopyEnd,firstHall as firstHallBlock,courtPierX,eastLanding,annexWest} from './academicPlan.js'
import {stairCut,stairPiers,eastCourtHeight,buildEastCourtStair} from './southCourtStair.js'
import {annexLink,annexGalleryHeight} from './southAnnex.js'
import {courtLaneX,ringLaneZ,passageHalf,teachingNodes} from './teachingRoads.js'
import {secondFloor as deck,secondLandings,secondLanding,administrationEnd,complexEnd,southeastCorner,galleryEnds,galleryEast,courtLanding,adminGalleryEast,plazaStair,innerLink,galleryEnd,nearThirdGallery,onThirdGallery,thirdFloor,fourthFloor,buildLakeLinks,waterGalleryHeight} from './thirdGallery.js'
import {courts,eastWell,inOpening,lakeDecks,terraceHeight,palmCourt} from './lakeCourts.js'
import * as T from 'three'
import {buildLandings,dockHeight,onLanding} from './rowingDock.js'
import {hallKit} from './campusHallKit.js'
import {inside} from './campusPlan.js'
import {courtPiers,firstHallPiers,pierJoints,southFrameZ} from './hallGalleries.js'
import {plazaStone,stripeCourt} from './southPaving.js'
import {stepWest,stepEast,stepHead,stepFoot,stepCuts,courtEast,onForecourt,coveredRoadZ} from './southPlazaPlan.js'
import {driveAxis} from './techPlan.js'
import {courtJoin,halls} from './engineeringBridge.js'
import {paint} from './materials.js'

const pi=Math.PI,stone=0xd0c5b5,cap=0xe8e4dc,rim=0xb3aca2,metal=0xeff1ef,shade=0x766f68
const upper=thirdFloor,stairs=[plazaStair,{x:eastLanding.x,half:3.12}],flagZ=1098
const landingNorth=1061,landingSouth=1084
const landingWest=eastLanding.x-eastLanding.half
const onEastLanding=(x,z,y)=>Math.abs(y-upper)<.24&&x>=landingWest&&x<=annexWest&&
  z>=eastLanding.join&&z<=eastLanding.south
const clamp=T.MathUtils.clamp
// The northern ground stair is tucked against the lake side of the north pergola.
const entry={west:stepWest,east:driveAxis+12.5,foot:942,top:954}
const arc=(points,n)=>new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
  .getSpacedPoints(n).map(p=>[p.x,p.z])
const bend=1266
const firstHall=halls.at(-1)
const approach=arc([[entry.east,entry.top],[1260.9,947],[1261.6,944],[1263.3,942],[bend,941]],31)
// Keep both parking cutouts entirely within one slab. The joint with
// the 工二 terrace crosses the solid paving north of the larger opening.
const joint=[[bend,948],[courtJoin.x,948]]
const northEdge=[[entry.west,979],[entry.west,entry.top],...approach,...joint,
  [courtJoin.x,courtJoin.south],[firstHall.west,courtJoin.south],[firstHall.west,firstHall.south]]
const backRim=arc([[bend,941],[1270,939],[1274.5,933],[1278.5,930.3],
  [1283,929.6],[courtJoin.x,courtJoin.north]],38)
const returnDeck=[...backRim,...joint.toReversed()]
export const atAdminDoor=(x,z,r)=>x>=1242.35+r&&x<1246&&Math.abs(z-1070)<3.8-r
export const onFootbridge=(x,z,r)=>x>=1106&&x<1169-r&&Math.abs(z-1079)<2-r
export const onLookout=onLanding
const bridgeHeight=x=>x<1112?.049+.741*clamp((x-1106)/6,0,1):dockHeight
const sideHeight=z=>deck+(upper-deck)*clamp(Math.min(1096-z,z-1049)/12,0,1)
function sideStairAt(x,z){
  if(z<1049||z>1096)return false
  if(z>=landingNorth&&z<=landingSouth&&x>=adminGalleryEast&&x<=plazaStair.landingEast)return true
  return stairs.some(s=>(s===plazaStair||z>=landingSouth)&&Math.abs(x-s.x)<=s.half+.06)
}
const treadRun=(entry.top-entry.foot-1.6)/2
const northHeight=z=>deck/2*(clamp((z-entry.foot)/treadRun,0,1)+clamp((z-entry.top+treadRun)/treadRun,0,1))
const northSteps=(x,z)=>x>=entry.west&&x<=entry.east&&z>=entry.foot&&z<entry.top

// Concrete frame with exposed transverse joists. Each pair of long eaves
// encloses a light well instead of a solid lid above the centre of the gate.
const gateLift=administrationRoofHeight-30.4
const collegeLift=pergolaY-30.4
function canopy(k,x1,x2,z1,z2,innerL,innerR,band,lift=0){
  // The southern grid follows the administration roof. The north canopy
  // retains the datum of the opposite teaching block.
  const raised=add=>(color,x,y,...rest)=>add(color,x,y+lift,...rest)
  const out=raised(k.out),box=raised(k.box),w=x2-x1,d=z2-z1,x=(x1+x2)/2,z=(z1+z2)/2
  for(const edge of [z1,z2]){
    out(rim,x,30.18,edge,w,.68,.51)
    out(cap,x,30.54,edge,w+.33,.17,.72)
    box(0x52616a,x,30.69,edge,w+.42,.1,.61)
    for(let j=0;j<3;j++)box(metal,x,30.88+.19*j,edge,w,.048,.047)
    for(let i=x1;i<=x2;i+=2.5)box(0xafb5b6,i,30.97,edge,.045,.64,.056)
  }
  for(const u of [x1,innerL,innerR,x2]){
    out(stone,u,30.12,z,.53,.74,d)
    out(cap,u,30.53,z,.84,.16,d)
    box(0xe1e2e1,u,30.75,z,.17,.24,d)
  }
  for(const v of [z1+band/2,z1+band,z2-band,z2-band/2]){
    out(0xbab9b4,x,30.06,v,w,.8,.34)
    out(0xe7e8e7,x,30.48,v,w,.11,.74)
  }
  const sections=Math.round(w/2.03)
  for(let j=1;j<sections;j++){
    const a=x1+j*w/sections
    for(const [start,end] of a>innerL&&a<innerR?[[z1,z1+band],[z2-band,z2]]:[[z1,z2]]){
      const m=(start+end)/2,l=end-start
      out(0xd9d9d7,a,30.4,m,.195,.53,l)
      box(0xf3f4f2,a,30.69,m,.39,.095,l)
    }
  }
  for(const [a,b] of [[x1,innerL],[innerR,x2]]){
    for(let j=z1+10;j<z2-band;j+=5)out(rim,(a+b)/2,30.03,j,b-a,.52,.31)
  }

}

function flagRows(k){
  // Two parallel rows of six flags on each side of the main mast.
  const colors=[0x259de2,0xffd429,0xe43a38,0x1fa564,0xffbf24,0xe02346]
  const cloth=new T.InstancedMesh(new T.PlaneGeometry(2.1,1.4,10,3),
    new T.MeshLambertMaterial({side:T.DoubleSide}),4*colors.length)
  cloth.name='南门 · 双排彩旗'
  let index=0
  for(const side of [-1,1])for(const [row,offset] of [plazaBay+1.45,plazaBay+3.95].entries()){
    const x=axis+side*offset
    for(let j=0;j<colors.length;j++){
      const z=1101.4-j*3.18
      k.shadow(x,deck+.025,z,1.36,1.4)
      k.out(0x68645f,x,deck+.076,z,.76,.15,.76)
      k.cyl(0x555451,x,deck+.29,z,.49,.32,.49)
      k.cyl(0x747776,x,deck+.53,z,.31,.16,.31)
      k.cyl(metal,x,9.94,z,.092,9.82,.092)
      k.ell(0xd1b36d,x,14.89,z,.17,.18,.17)
      k.solid(x,z,.76,.76,1)
      const yaw=-.18+.13*Math.sin(j*2.4+row+side)
      cloth.setMatrixAt(index,new T.Matrix4().makeRotationY(yaw).setPosition(x,14.66,z))
      cloth.setColorAt(index++,new T.Color(colors[(j+(side>0?row:1-row)*2)%colors.length]))
    }
  }
  k.group.add(cloth)
  return cloth.geometry
}

function wind(k){
  const map=typeof document==='undefined'?null:paint(480,320,c=>{
    c.fillStyle='#df0b16';c.fillRect(0,0,480,320)
    c.fillStyle='#ffe01a'
    for(const [x,y,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
      const a=x===5?-pi/2:Math.atan2(5-y,5-x)
      c.beginPath()
      for(let j=0;j<10;j++){
        const d=r*(j%2?.382:1),b=a+j*pi/5
        c.lineTo((x+Math.cos(b)*d)*16,(y+Math.sin(b)*d)*16)
      }
      c.closePath();c.fill()
    }
  })
  const g=new T.PlaneGeometry(4.2,2.8,22,7),small=flagRows(k)
  const flag=new T.Mesh(g,new T.MeshLambertMaterial({map,side:T.DoubleSide}))
  flag.position.set(axis+.055,22.05,flagZ)
  flag.frustumCulled=false
  k.group.add(flag)
  let time=0
  function ripple(geometry,scale,phase){
    const {position:pos,uv}=geometry.attributes
    for(let j=0;j<pos.count;j++){
      const u=uv.getX(j),v=uv.getY(j),a=u*8-phase
      pos.setXYZ(j,scale*u*3.9,scale*((v-1)*2.8-u*(.88+.26*Math.sin(a+v))),
        scale*u*(.42*Math.cos(a)+.12*Math.sin(a*2+v)-.8))
    }
    pos.needsUpdate=true;geometry.computeVertexNormals()
  }
  function wave(dt){
    time+=dt
    ripple(g,1,time*4)
    ripple(small,.44,time*5.2)
  }
  wave(0)
  return wave
}

// The short roof over the north flight sits one storey above the 3F gallery.
// Its four guards close on themselves, independent of the stair rail below.
function westStairRoof({out,floor,column},rail,northPier,southPier){
  const {westPier,eastPier,x}=plazaStair
  const lip=1.28,y=fourthFloor,z=(northPier+southPier)/2
  const left=westPier-lip,right=eastPier+lip,back=northPier-lip,front=southPier+lip
  const w=right-left,d=front-back
  out(0xafa596,x,y-.42,z,w,.82,d)
  out(0x82776a,x,y-.87,z,w-.3,.08,d-.3)
  floor([[left,back],[right,back],[right,front],[left,front]],y,'#ada79d')
  for(const side of [-1,1]){
    const u=x+side*(w/2-.17),v=z+side*(d/2-.17)
    out(rim,u,y+.085,z,.34,.17,d-.68)
    out(rim,x,y+.085,v,w,.17,.34)
    rail(u,back+.17,u,front-.17,y+.17)
    rail(left+.17,v,right-.17,v,y+.17)
  }
  for(const u of [westPier,eastPier])for(const v of [northPier,southPier])
    column(shade,u,y+.07,v,1.44,.14,1.44)
}

export function buildSouthCourt(scene,steps){
  const k=hallKit(scene,'南门 · 架空广场与连廊',0,0)
  const {box,cyl,out,column,line,shadow,floor,solid,blocked,ell}=k
  // The east flight starts at the court. Return beside it into the
  // north edge of the 3F gallery, keeping the lake-side walk open.
  const {x:stairMid,half:stairSpan}=plazaStair
  const {stairWest,stairEast,lip}=courtLanding
  const turn=lip-4.7,back=turn-2.65
  const halfRise=(upper-deck)/2,rest=deck+halfRise
  function returnHeight(x,z,prev,r){
    if(prev<=4||x<stairWest-r||x>stairEast+r||z<back-r||z>complexEnd.north)return
    const margin=r+.06
    if(x<stairWest+margin||x>stairEast-margin||z<back+margin)return null
    if(z>turn-margin&&Math.abs(x-stairMid)<margin)return null
    const fraction=clamp((z-turn)/(lip-turn),0,1)
    const y=rest+(x<stairMid?1:-1)*halfRise*fraction
    return Math.abs(y-prev)<.24?y:null
  }
  // Paired rail and intermediate posts shared by bridge, terraces and flights.
  const bars=[.29,.52,.75,.98]
  function rail(x,z,u,v,y,h=y,from=bars){
    const n=Math.ceil(Math.hypot(u-x,v-z)/1.65)
    bars.forEach((dy,j)=>line(metal,[x,y+from[j],z],[u,h+dy,v],dy>.9?.044:.023))
    for(let i=0;i<=n;i++){
      const t=i/n,post=from[3]+(bars[3]-from[3])*t
      cyl(0xbec4c6,x+(u-x)*t,y+(h-y)*t+post/2,z+(v-z)*t,.061,post,.061)
    }
  }
  const [college,admin]=secondLandings
  // The outer column now stands on the first paving strip. Keep the rail
  // aligned with the steps and let the planter reach the column instead.
  const hedgeWidth=outsidePiers.x-outsidePiers.diameter/2-.14-stepWest
  // Meet each facade precisely at its corners. The short chamfers blend
  // the different balcony depths into the straight edges of the plaza.
  const outline=[[admin.edge,admin.north+admin.inset],[1246,1049],[stepWest,1049],[stepWest,1015],[1246,1015],
    [college.edge,college.south-college.inset],[college.edge,college.north+college.inset],
    [1246,979],...northEdge,[courtEast,firstHall.south],[annexWest,1089],[stepEast,1089],
    [stepEast,stepHead],[stepWest,stepHead],[stepWest,admin.south],[1246,admin.south],[admin.edge,admin.south-admin.inset]]
  const landing=(x,z)=>inside(x,z,outline)
  const vec=([x,z])=>new T.Vector2(x,-z)
  const shape=new T.Shape(outline.map(vec))
  const holes=[...courts,stairCut]
  // Cut faces must point into the openings. The surveyed loops run in
  // both directions, so orient each hole in the slab's local XY plane.
  for(const loop of holes){
    const points=loop.map(vec)
    if(T.ShapeUtils.isClockWise(points))points.reverse()
    shape.holes.push(new T.Path(points))
  }
  const g=new T.ExtrudeGeometry(shape,{depth:.91,bevelEnabled:false}).rotateX(-pi/2)
  const plate=new T.Mesh(g,new T.MeshLambertMaterial({color:stone}))
  plate.position.y=deck-.92
  plate.name='南门 · 二楼架空平台'
  plate.castShadow=true;plate.receiveShadow=true;k.group.add(plate)
  stripeCourt(floor(outline,deck,plazaStone,holes),{outside:'#d9d3c9'})
  const terrace=new T.Mesh(new T.ExtrudeGeometry(new T.Shape(returnDeck.map(vec)),
    {depth:.91,bevelEnabled:false}).rotateX(-pi/2),plate.material)
  terrace.name='综合楼 · 工二侧平台'
  terrace.position.y=plate.position.y
  terrace.castShadow=terrace.receiveShadow=true
  k.group.add(terrace)
  stripeCourt(floor(returnDeck,deck,plazaStone))
  // Carry the stair and planter joints across the apron, clear of the east well.
  for(const x of stepCuts.slice(1,-1)){
    const from=x>=courtEast?1098:1091.025
    out(0xbfb5a6,x,deck+.003,(from+1116.975)/2,.27,.011,1116.975-from)
  }
  for(const [l,r] of [[stepWest,annexWest-.95],[annexWest+11.1,stepEast]])
    out(0xc8bfae,(l+r)/2,deck+.004,1093,r-l-.1,.014,.235)
  for(const z of [1103,1114])out(0xc8bfae,(stepWest+stepEast)/2,deck+.004,z,stepEast-stepWest-.1,.014,.235)
  // The parking rims are built with the other openings in palmCourt.
  function curvedRail(points){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i]
      for(const dy of bars)line(metal,[x,deck+dy,z],[u,deck+dy,v],dy>.9?.044:.03)
      if(i%2===0||i===points.length-1)cyl(metal,u,deck+.5,v,.073,1,.073)
      line(cap,[x,deck-.07,z],[u,deck-.07,v],.105)
      solid((x+u)/2,(z+v)/2,Math.abs(u-x)+.08,Math.abs(v-z)+.08,1)
    }
  }
  for(const rim of [approach,backRim])curvedRail(rim)
  // Keep both road passages open beneath the south plaza.
  function retainingWall(left,right,north,south){
    const x=(left+right)/2,z=(north+south)/2
    out(rim,x,1.85,z,right-left,3.7,south-north)
    solid(x,z,right-left,south-north,0)
    box(0x627576,x,.31,z,right-left+.04,.62,south-north+.04)
  }
  retainingWall(stepWest,stepEast,ringLaneZ+passageHalf,stepHead)
  retainingWall(1272,courtLaneX-passageHalf,1091,ringLaneZ-passageHalf)
  // Leave the shaft open all the way down, clear of the service road.
  retainingWall(courtLaneX+passageHalf,stepEast,1099,coveredRoadZ(stepEast)-passageHalf)
  // Line the curved void below the slab, keeping the shadowed base visible.
  const shaft=new T.Shape(eastWell.map(vec))
  const liner=new T.Mesh(new T.ExtrudeGeometry(shaft,{depth:3.67,bevelEnabled:false}).rotateX(-pi/2),
    new T.MeshLambertMaterial({color:0x494648,side:T.BackSide}))
  liner.name='南门 · 东梯天井内壁'
  liner.position.y=.02;k.group.add(liner)
  // Keep the entrance lights under the slab, clear of the west pavement.
  for(let x=1255;x<stepEast;x+=10)for(const side of [-1,1])
    box(0xfff7db,Math.max(stepWest+2,x),3.58,coveredRoadZ(x)+side*2.5,2.2,.09,.36)
  for(const side of [-1,1]){
    const x=side<0?stepWest:stepEast,z=coveredRoadZ(x)
    box(0x245357,x,3.18,z,.16,.86,7.68)
    k.sign(x+side*.1,3.18,z,7.6,.77,side*pi/2,side<0?'环教东路　↑':'南门　·　环教南路　↑')
  }
  // The west bay of 工一 shares the elevated plaza. Keep the street
  // beneath it continuous to the right turn at 环教南路.
  for(let z=982;z<1100;z+=9){
    for(const side of [-1,1]){
      const x=courtLaneX+side*2.65
      if(inOpening(x,z,.9))continue
      box(0x435356,x,3.59,z,.4,.13,1.85)
      box(0xfff5cd,x,3.51,z,.28,.04,1.76)
    }
  }
  for(const [z,label] of [[979,'工学一号馆　↑'],[1091,'行政楼　综合楼　→']]){
    box(0x245357,courtLaneX,3.29,z,8.2,.72,.14)
    k.sign(courtLaneX,3.29,z-.08,8,.69,pi,label,'','#245357')
  }
  // The street mesh carries both crossings and edge lines under the slab.
  // Return all four bars along the outer edges only. Carry the coping
  // from the facade along the bevel to the next corner of the plaza.
  for(const {end,edge,north,south,railX,tips,rails,inset} of secondLandings){
    for(const [i,z] of [north,south].entries()){
      const side=i?1:-1
      rail(railX,tips[i],1246,z,deck,deck,rails[i])
      box(cap,(edge+1246)/2,deck-.12,z+side*(.015-inset/2),Math.hypot(1246-edge,inset),.09,.05,-Math.atan2(side*inset,1246-edge))
      box(cap,(1246+stepWest)/2,deck-.12,z+side*.015,stepWest-1246,.09,.05)
    }
    for(const sign of [-1,1]){
      for(const d of end.offsets){
        // This bay is open. The recessed entrance owns its folded return.
        if(end===complexEnd&&(sign>0?d===end.offsets[0]:d===end.offsets[1]))continue
        solid(end.columnX,end.center+sign*d,end.diameter,end.diameter,1)
      }
      // The ninth column now straddles the corner of both east galleries.
      if(end===complexEnd){
        for(const floor of [1,2])solid(1207+southeastCorner.pierX,end.center+sign*southeastCorner.pierZ,.866,.866,floor)
      }else{
        solid(1241.88,end.center+sign*17.72,1.12,1.12,1)
        solid(1243.72,end.center+sign*4.473,.88,.88,1)
      }
    }
  }
  for(const [x,z,u,v] of [[stepWest,admin.south,stepWest,stepHead],[stepEast,1089,stepEast,stepHead],
    [1246,admin.south,stepWest,admin.south],
    [annexWest,1089,stepEast,1089],[1246,1049,stepWest,1049],
    [stepWest,1049,stepWest,1015],[courtEast,1049,courtEast,firstHall.south],[1246,1015,stepWest,1015],
    [1246,979,entry.west,979],[entry.west,979,entry.west,entry.top],
    [annexWest,1049,annexWest,annexLink[0]],[annexWest,annexLink[1],annexWest,1089]]){
    rail(x,z,u,v,deck)
    solid((x+u)/2,(z+v)/2,Math.abs(x-u)+.09,Math.abs(z-v)+.09,1)
  }
  for(const [x,startZ,width] of [[stepWest+hedgeWidth/2,admin.south,hedgeWidth],[stepEast-.48,1091,.96]]){
    const length=stepHead-startZ,centerZ=startZ+length/2
    out(0xaaa79a,x,4.81,centerZ,width-.07,.41,length-.16)
    for(let j=0;j<Math.floor(length*2)-1;j++)
      ell([0x629341,0x5b862c,0x517b34][j%3],x,5.13,startZ+.5+j*.5,width+.06,.68,.87)
    solid(x,centerZ,width+.04,length,1)
  }
  const canopyEnd=annexWest+2
  canopy(k,1245,canopyEnd,1049,1091,plazaStair.eastPier,courtPierX,15,gateLift)
  // Keep both roof openings on the mast axis. Leave a solid band
  // for the last row of piers at the engineering parapet.
  const halfLight=plazaBay*1.25
  canopy(k,complexEnd.edge,collegeCanopyEnd,979,1015,axis-halfLight,axis+halfLight,11.5,collegeLift)
  const row=[991.66,southFrameZ]
  function pier(x,z,diam=1.27,bottom=0,top=30+(z>=1049?gateLift:z>=979&&z<=1015?collegeLift:0)){
    const fluted=z>=1049,shoulder=fluted?top-2.72:top
    const throughWell=inOpening(x,z)
    // A grille pier inside a cutout must bear on the parking level.
    if(throughWell)bottom=0
    // Leave the 2F automation entrance open beneath both wings. Keep the
    // parking support below it and the south gallery supports above it.
    const eastRoom=z===row[0]&&x>complexEnd.edge&&x<1207+eastBay.wall
    const underWing=eastRoom||z===southFrameZ&&x>complexEnd.edge&&x<1207+southWing.east
    const stop=eastRoom?thirdFloor-.4:underWing?fourthFloor-.4:shoulder
    const start=underWing?thirdFloor-.4:bottom
    if(underWing&&bottom===0)column(0xe1d6c8,x,deck/2,z,diam,deck,diam)
    if(stop>start)column(0xe1d6c8,x,(stop+start)/2,z,diam,stop-start,diam)
    if(underWing)column(0xe1d6c8,x,(shoulder+terraceY)/2,z,diam,shoulder-terraceY,diam)
    if(fluted){
      // Recessed ribbed neck above the last stone drum of the portico.
      const y=(top+shoulder)/2
      column(0x716453,x,y,z,diam*.86,top-shoulder,diam*.86)
      for(let i=0;i<18;i++){
        const a=i*pi/9
        box(0x968571,x+diam*.43*Math.sin(a),y,z+diam*.43*Math.cos(a),.056,top-shoulder,.055,a)
      }
      column(0xb7a896,x,shoulder,z,diam+.03,.105,diam+.03)
    }
    for(const y of [4.7,...pierJoints(shoulder)]){
      if(y===4.7&&throughWell||underWing&&y<terraceY&&(y<thirdFloor||y>stop))continue
      const size=diam+(y===4.7?.26:.018)
      // Match the drum's 14 sides so the recessed seams read continuously.
      column(y===4.7?0xb4aaa0:0x8f8680,x,y,z,size,y===4.7?.2:.036,size)
    }
    column(shade,x,top-.34,z,diam+.15,.31,diam+.15)
    if(!underWing||bottom===0)shadow(x,underWing||bottom===0&&(z<979||!landing(x,z)||throughWell) ? .075 : deck+.018,z,3.85,3.85)
    if(bottom===0)solid(x,z,diam+.07,diam+.07,0)
    if(!underWing)solid(x,z,diam+.07,diam+.07,1)
    if(!eastRoom)solid(x,z,diam+.07,diam+.07,2)
  }
  // The last row now borders the arcade. Frame the entrance on its north
  // side so the narrow walk beside the south flight stays clear.
  const innerRows=[1060.45,1070,1079.55]
  const eastStairPier=2*eastLanding.x-courtPierX
  for(const x of [adminDriveAxis,plazaStair.westPier,plazaStair.eastPier,courtPierX,eastStairPier,annexWest-.8]){
    // Omit the north support on the bridge and the middle one at the lobby.
    const positions=x===eastStairPier?[1066.5,1079.55,drivePiers[1]]:
      x>eastStairPier?[drivePiers[0],1058.75,1066.5,annexLink[0]-.9,1089]:
      [drivePiers[0],...innerRows,drivePiers[1]]
    for(const z of positions){
      if(x===adminDriveAxis&&z===1070||x===courtPierX&&z===drivePiers[0])continue
      const diameter=x===adminDriveAxis?driveDiameter(z):x<=courtPierX?outsidePiers.diameter:1.26
      pier(x,z,diameter,x===adminDriveAxis||x>courtPierX?deck:0)
    }
    out(rim,x,29.7+gateLift,1070,.86,.64,42)
  }
  // Frame the exposed switchback, leaving the return landing clear.
  for(const x of stairPiers)pier(x,drivePiers[0],1.26)
  out(rim,(stairPiers[0]+stairPiers[1])/2,29.68+gateLift,drivePiers[0],stairPiers[1]-stairPiers[0],.65,.86)
  westStairRoof(k,rail,drivePiers[0],innerRows[0])
  // The outer row frames the returning glass facade. Keep the central
  // portal open on axis with the lobby, and both road lanes clear below.
  for(const z of outsidePiers.z)pier(outsidePiers.x,z,outsidePiers.diameter)
  out(rim,outsidePiers.x,29.7+gateLift,1070,.86,.64,42)
  // The first bay adjoining the lantern is glazed, with white transverse
  // bars over the panels. Keep the large central roof opening uncovered.
  const glassLeft=1245.4,glassWidth=plazaStair.westPier+.4-glassLeft,glassX=glassLeft+glassWidth/2
  const glazing=new T.Mesh(new T.PlaneGeometry(glassWidth,41.2).rotateX(-pi/2),
    new T.MeshPhongMaterial({color:0xbcd2d9,shininess:52,specular:0xe2f5ff,
      transparent:true,opacity:.53,depthWrite:false,side:T.DoubleSide}))
  glazing.name='行政楼 · 东门玻璃雨棚'
  glazing.position.set(glassX,administrationRoofHeight+.12,1070)
  k.group.add(glazing)
  for(let z=1051;z<1091;z+=3.12)out(0xf1f2ed,glassX,administrationRoofHeight+.26,z,glassWidth,.16,.18)
  // Short cross members form the smaller square bays over the east stair.
  for(let z=1051;z<1091;z+=2.5)out(0xeae8df,(courtPierX+canopyEnd)/2,30.45+gateLift,z,canopyEnd-courtPierX,.43,.17)
  // Only the south edge beam continues out to the column in the small well.
  const wellPier=annexWest+5.48
  pier(wellPier,1091,1.08)
  out(rim,(canopyEnd+wellPier)/2,30.18+gateLift,1091,wellPier-canopyEnd+.86,.68,.86)
  out(cap,(canopyEnd+wellPier)/2,30.54+gateLift,1091,wellPier-canopyEnd+1,.17,.94)
  // Columns 10–13 share the administration drive and stair axes.
  // The two northern piers straddle the bend in the driveway. Both
  // start on the plaza and support the front of the projecting 3F bay.
  for(const side of [-1,1]){
    pier(adminDriveAxis,complexEnd.center+side*16.48,1.27,deck)
    if(side<0)pier(outsidePiers.x,complexEnd.center-16.48,1.27,deck)
    else pier(outsidePiers.x,1013)
    for(const x of [plazaStair.westPier,plazaStair.eastPier])pier(x,side<0?981:1013)
  }
  // The last two beams bear directly on the finished roof of 工一.
  const hallTop=academicSection(firstHallBlock).top,roofY=hallTop+.18,beamTop=30.02+collegeLift
  // These west gallery piers stand on the plaza and share its collision layer.
  for(const [x,z,r] of firstHallPiers)pier(x,z,r*2,deck,hallTop)
  for(const [x,positions] of [[driveAxis,row],[1255.8,row],[axis+halfLight,[...row,1013]],...courtPiers]){
    for(const z of positions)pier(x,z,1.27,x===driveAxis||x===axis+halfLight||x===1255.8&&z===row[0]?deck:0)
    const depth=x>=firstHall.west?beamTop-roofY:.64
    out(rim,x,beamTop-depth/2,997,.82,depth,36)
  }
  for(const x of [1280.2,1294.8,1315.2])for(const z of [1021,1029,1047]){
    if(inOpening(x,z,.65))continue
    column(stone,x,1.95,z,1.24,3.9,1.24)
    solid(x,z,1.25,1.25,0)
  }
  for(const z of [984,1009,1056,1070,admin.south-.41])out(0xb1a899,1254,3.57,z,27,.33,.72)
  // Architrave, concrete skirting, night lights and wayfinding in the
  // shaded vehicle passage to the west of the ceremonial staircase.
  const driveLights=landmarkLights(k.group,'行政楼 · 车道夜灯')
  for(const z of [985,997,1009,1054,1065,1077]){
    const center=z>=admin.north?adminDriveAxis:z===985?teachingNodes.collegeNorth[0]:
      z===997?teachingNodes.auto[0]:teachingNodes.collegeBendOut[0]
    for(const x of [center-2.9,center+2.9]){
      box(0x3a4140,x,3.32,z,.32,.12,1.86)
      box(0xfff5cf,x,3.245,z,.28,.04,1.68)
      if(z>=admin.north){
        driveLights.bar(0xfff0ce,x,3.22,z,.28,.021,1.68)
        driveLights.pool(x,.068,z,4.08,6.35,0xffebd4,.22)
      }
    }
  }
  driveLights.finish()
  for(const z of [987,1007,1053,1069,1084]){
    for(const x of [z>=admin.north?adminDriveAxis+6.4:z===987?1262.15:1257.6,1265.4]){
      out(0xaca18d,x,.17,z,.42,.34,3.9)
      out(0x537a39,x,.55,z,.55,.52,3.84)
      solid(x,z,.55,3.84,0)
    }
  }
  buildAdministrationDrive(k,deck)
  for(const s of [-1,1]){
    // The lake-side direction board hangs on the next transverse beam.
    const x=adminDriveAxis+s*2.25,z=s>0?1070.5:admin.north
    box(0x455858,x,3.24,z-s*.07,3.98,.815,.15)
    k.sign(x,3.24,z+s*.02,3.91,.75,s>0?0:pi,s>0?'↑  综合楼':'↑  南门','创新大道','#22535a','#ffffff')
  }
  function flight(x,w,z,dir,n,tread,rise,start){
    const end=z+dir*n*tread
    for(let i=0;i<n;i++){
      const y=start+(i+1)*rise,v=z+dir*tread*(i+.5)
      out(0xb4a89a,x,y-.31,v,w,.62,tread+.005)
      box(0xe4ded6,x,y-.013,v-dir*tread*.45,w,.037,.047)
    }
    for(const dx of [-w/2,0,w/2]){
      rail(x+dx,z,x+dx,end,start,start+n*rise)
      solid(x+dx,(z+end)/2,.09,Math.abs(z-end),1)
      if(start===deck)solid(x+dx,(z+end)/2,.09,Math.abs(z-end),2)
    }
  }
  buildEastCourtStair(k,rail)
  for(const stair of stairs){
    const {x,half}=stair,east=stair!==plazaStair,width=2*half
    for(const dir of [-1,1]){
      if(east&&dir>0)continue // north end uses the open switchback
      const z=dir<0?1096:1049
      flight(x,width,z,dir,30,.4,(upper-deck)/30,deck)
      // A sloping soffit stays below the treads, including at mid-flight.
      box(stone,x,(upper+deck)/2-.44,z+dir*6,width-.02,.36,Math.hypot(12,upper-deck),0,-dir*Math.atan2(upper-deck,12))
      for(const dx of [.6-half,half-.6])column(cap,x+dx,deck+1.19,z+dir*7.6,.54,2.38,.54)
    }
    const left=east?landingWest:adminGalleryEast,right=east?annexWest:plazaStair.landingEast
    const mid=(landingNorth+landingSouth)/2,length=landingSouth-landingNorth
    if(east)out(stone,(left+right)/2,upper-.42,mid,right-left,.84,length)
    else solid((left+right)/2,mid,right-left,length,1)
    for(const u of east?[left,right]:[right]){
      const spans=east&&u>x?[[landingNorth,annexLink[0]],[annexLink[1],landingSouth]]:[[landingNorth,landingSouth]]
      for(const [a,b] of spans)guard(u,a,u,b)
    }
    for(const z of east?[landingSouth]:[landingNorth,landingSouth]){
      guard(x+half+.06,z,right,z)
      if(east)guard(left,z,x-half-.06,z)
    }
  }
  // The west stair landing and the administration gallery share one tiled plaza.
  buildLakeLinks(k)
  const a=administrationEnd,c=complexEnd,e=galleryEast,ae=adminGalleryEast
  const {west:w,east:linkEast}=innerLink
  const balconyEdge=[[ae,a.south],[a.edge,a.south],[a.edge,a.north],[w,a.north],
    [w,c.south],[c.edge,c.south],[c.edge,c.north],
    [e,c.north],
    [e,c.south],[linkEast,c.south],[linkEast,a.north],[ae,a.north],
    [ae,landingNorth],[plazaStair.landingEast,landingNorth],[plazaStair.landingEast,landingSouth],[ae,landingSouth]]
  const slab=(left,right,north,south)=>out(stone,(left+right)/2,upper-.42,(north+south)/2,right-left,.82,south-north)
  slab(w,linkEast,c.south,a.north)
  slab(ae,plazaStair.landingEast,landingNorth,landingSouth)
  for(const end of galleryEnds)slab(end.edge,end===a?ae:e,end.north,end.south)
  floor(balconyEdge,upper,'#c6b9a8')
  // Both pairs stand on the plaza. Leave the east-west walk just south
  // of the palm court clear of the northern pair.
  for(const z of [1027.5,1040]){
    out(stone,innerLink.x,upper-1.11,z,linkEast-w,.6,.75)
    for(const x of [w+.36,linkEast-.36]){
      const top=upper-1.4
      column(stone,x,(deck+top)/2,z,.64,top-deck,.64)
      solid(x,z,.64,.64,1)
    }
  }
  function guard(x,z,u,v,from=bars){
    rail(x,z,u,v,upper,upper,from)
    solid((x+u)/2,(z+v)/2,Math.abs(u-x)+.09,Math.abs(v-z)+.09,2)
  }
  guard(e,c.north,e,c.south)
  guard(e,c.south,linkEast,c.south)
  guard(linkEast,c.south,linkEast,a.north)
  guard(linkEast,a.north,ae,a.north)
  // Only the exposed returns beside the flights need guards.
  guard(ae,a.north,ae,landingNorth)
  guard(ae,a.south,ae,landingSouth)
  guard(w,c.south,w,a.north)
  // Return to the higher facade rail without extending the rear balcony
  // across the open bay above the drive.
  guard(a.railX,a.center-a.half,a.railX,a.north,admin.rails[0])
  guard(a.railX,a.north,w,a.north)
  for(const end of galleryEnds){
    // Close the returns to the existing facade guards. The corridor
    // continues past the line of columns on the building side.
    const {railX,center,half,columnX,diameter,offsets}=end
    if(end===c){
      guard(1207+northWing.thirdRail,c.north,stairWest,c.north)
      guard(stairMid,c.north,e,c.north)
    }
    guard(railX,end.south,end===a?ae:w,end.south)
    for(const side of [-1,1]){
      for(const offset of offsets){
        // At the college only the outer south post reaches the 3F gallery.
        if(end===c&&(side<0||offset===offsets[0]))continue
        solid(columnX,center+side*offset,diameter,diameter,2)
      }
      if(end===c&&side<0)continue // The north gallery wraps the projecting room.
      if(end===a&&side<0)continue // the north return is guarded above
      if(end===a&&side>0){
        // The lake facade's rail now turns here, flush with the bridge.
        solid((end.wall+railX)/2,end.south-.27,railX-end.wall,.09,2)
        continue
      }
      const z=center+side*half
      if(!(end===c&&side>0))guard(end.wall,z,railX,z)
      const tip=side<0?end.north:end.south
      solid(railX,(z+tip)/2,.09,Math.abs(z-tip)+.09,2)
    }
  }
  // The first pier stands just south of the north court’s curved return.
  for(const z of [986,992,1005])pier(plazaStair.westPier,z,1.08,deck)
  // End the roof beam at the college eave. The plaza between the
  // two independent canopies stays open above the pedestrian gallery.
  for(const x of [plazaStair.westPier,plazaStair.eastPier])out(rim,x,29.7+collegeLift,997,.82,.64,36)
  k.sign((adminDriveAxis+ae)/2,8.84,a.south+.05,ae-adminDriveAxis-1.3,.82,0,'广 东 工 业 大 学　 ·　 欢 迎 你','','#a32421','#ffdc89')
  // The parking court is open to the sky. Stop supports at the deck
  // or the switchback landing, leaving the road clear underneath.
  const lastPier=976
  const stairPier=entry.west+.64
  for(const [x,z,diam] of [[stairPier,965,1.27],[1262,lastPier,1.27],
    [courtLaneX-passageHalf,lastPier,1.27],[courtLaneX+passageHalf,lastPier,.76]]){
    column(stone,x,1.95,z,diam,3.9,diam)
    solid(x,z,diam+.07,diam+.07,0)
  }
  out(rim,courtLaneX,deck-.84,lastPier,2*passageHalf+.76,.54,.78)
  // Only the short lakeside stair rises from the parking level.
  const stairWidth=entry.east-entry.west,run=entry.top-entry.foot
  const stairX=(entry.west+entry.east)/2,midZ=(entry.foot+entry.top)/2
  for(const z of [entry.foot,entry.top-treadRun]){
    flight(stairX,stairWidth,z,1,15,treadRun/15,deck/30,northHeight(z))
    box(stone,stairX,northHeight(z)+deck/4-.41,z+treadRun/2,stairWidth,.34,
      Math.hypot(treadRun,deck/2),0,-Math.atan2(deck/2,treadRun))
  }
  out(stone,stairX,deck/2-.26,midZ,stairWidth,.52,1.6)
  for(const x of [entry.west,stairX,entry.east]){
    rail(x,midZ-.8,x,midZ+.8,deck/2)
    solid(x,midZ,.1,1.6,1)
  }
  box(stone,stairX,deck/2-.42,midZ,stairWidth,.34,1.6)
  for(const x of [entry.west+.35,entry.east-.35]){
    column(rim,x,.91,midZ,.42,1.82,.42)
    for(const z of [entry.foot,entry.top-treadRun]){
      out(stone,x,northHeight(z)+deck/4-.42,z+treadRun/2,.36,.38,
        Math.hypot(treadRun,deck/2),0,-Math.atan2(deck/2,treadRun))
    }
  }
  floor([[entry.west-.5,938],[entry.east+.5,938],[entry.east+.5,942],[entry.west-.5,942]],.058,'#c9c5bc')
  out(rim,stairX,1.8,entry.top-.25,stairWidth,3.6,.5)
  for(const x of [entry.west,entry.east])solid(x,entry.foot+run/2,.1,run,0)

  // Both runs bear on the same half-landing. The nosings, stringers and
  // rail endpoints use the same span and elevations as returnHeight.
  const riserCount=15,tread=(lip-turn)/riserCount,rise=halfRise/riserCount
  for(const side of [-1,1]){
    const x=stairMid+side*stairSpan/2,top=side<0?upper:deck
    const y=(rest+top)/2,z=(lip+turn)/2
    out(stone,x,y-.29,z,stairSpan,.38,lip-turn,0,0,0,top-rest)
    for(let j=0;j<riserCount;j++){
      const v=turn+(j+.5)*tread,h=rest-side*(j+.5)*rise
      out(0xc6bbae,x,h-.115,v,stairSpan-.04,.23,tread+.004)
      box(cap,x,h+.006,v+side*(tread-.05)/2,stairSpan-.13,.012,.05)
    }
    for(const u of [stairMid+side*.06,stairMid+side*(stairSpan-.06)]){
      out(stone,u,y-.18,z,.12,.54,lip-turn,0,0,0,top-rest)
      rail(u,turn,u,lip,rest,top)
      rail(u,lip,u,complexEnd.north,top)
    }
    if(side<0)out(stone,x,upper-.32,(lip+c.north)/2,stairSpan,.64,c.north-lip)
    box(0xc5ab83,x,top+.008,lip+.27,stairSpan-.25,.016,.34)
  }
  const landingZ=(turn+back)/2
  out(stone,stairMid,rest-.26,landingZ,2*stairSpan,.52,turn-back)
  out(rim,stairMid,rest-.58,landingZ,2*stairSpan,.34,.62)
  for(const side of [-1,1]){
    const x=stairMid+side*(stairSpan-.48)
    column(stone,x,(rest-.66)/2,landingZ,.74,rest-.66,.74)
    solid(x,landingZ,.78,.78,0)
    const edge=stairMid+side*(stairSpan-.06)
    rail(edge,back,edge,turn,rest)
  }
  rail(stairWest+.06,back,stairEast-.06,back,rest)
  // Close the underside of the upper run at the 2F entrance only.
  rail(stairWest,lip,stairMid,lip,deck)
  for(const [x,z] of [[1272.5,943],[1285,936],[entry.west+.5,957],[1262,970]]){
    const height=deck-.91
    column(stone,x,height/2,z,.78,height,.78)
    solid(x,z,.8,.8,0)
  }
  palmCourt(k)
  for(let j=0;j<3;j++)out(j===2?0x9b8172:rim,axis,4.69+j*.18,flagZ,3.6-j*.52,.18,2.9-j*.5)
  solid(axis,flagZ,3.6,2.9,1)
  column(0xd9dfe1,axis,13.66,flagZ,.147,17.26,.147)
  cyl(0x989b9b,axis,5.5,flagZ,.27,.91,.27)
  ell(0xe8b446,axis,22.36,flagZ,.24,.24,.24)
  const wave=wind(k)
  for(const [x,z,a,c] of [[plazaStair.eastPier-.2,1097.8,.9,0x2e7384],[plazaStair.eastPier+.8,1097.8,-1.1,0xf1e2aa],[1305,1105,2.9,0xfbfaf9],
    [1305.7,1105.6,3,0xc6734a],[1253,1067,-1,0x58849a],[1275,1039,2,0x966185]]){
    k.person(x,deck,z,a,c);solid(x,z,.51,.42,1)
  }

  // Only the short stone approach rises. The timber deck is level
  // between the two boarding platforms and the administration terrace.
  const grade=Math.atan2(dockHeight-.049,6)
  const incline=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),grade)
  for(let j=0;j<12;j++){
    const x=1106.25+j*.5
    out(j%2?0xe4e0d4:0xe8e4da,x,bridgeHeight(x)-.12,1079,.5/Math.cos(grade),.24,4,incline)
  }
  for(let j=0;j<106;j++)out(j%3?0xbca58c:0xc4ad93,1112.25+j*.5,dockHeight-.12,1079,.494,.24,4)
  for(const z of [1077.05,1080.95]){
    rail(1106,z,1112,z,.049,dockHeight)
    out(shade,1138.5,dockHeight-.36,z,53,.26,.29)
    for(let x=1113;x<1165;x+=6)column(rim,x,.235,z,.41,.61,.41)
  }
  buildLandings(k,rail)
  lakeDecks(k)
  k.finish()
  // Only the dedicated second-floor plan enables local clipping. Retain
  // full-height neighbouring buildings and water in the surrounding scene.
  const cut=[new T.Plane(new T.Vector3(0,-1,0),6.45)]
  k.group.traverse(obj=>{
    if(obj.material){
      obj.material.clippingPlanes=cut
      obj.material.clipShadows=true
    }
  })

  const inZone=(x,z)=>{
    if(z>=1089&&x>=stepWest)return (x<=stepEast&&z<stepFoot)||onForecourt(x,z)
    return z<1176&&x>1104&&x<annexWest+41&&(z>951||z>928&&x>1246&&x<1290)&&!(x<1246&&z<1017)
  }
  // Under the portico the car lane and the upper plaza overlap in plan. Select
  // the surface using the last step's height so neither route snaps levels.
  function height(x,z,prev=0,r=.235){
    const link=waterGalleryHeight(x,z,prev,r)
    if(link!==undefined)return link
    if(prev>4&&x>=bend&&x<courtJoin.x&&z<=courtJoin.south&&inside(x,z,returnDeck)){
      return Math.abs(deck-prev)<.24&&!blocked(x,z,r,1)?deck:null
    }
    const stair=returnHeight(x,z,prev,r)
    if(stair!==undefined)return stair
    if(nearThirdGallery(x,z,prev)){
      if(!onThirdGallery(x,z,prev))return null
      const end=galleryEnd(x,z)
      if(end&&x<end.wall+r)return null
      return blocked(x,z,r,2)?null:upper
    }
    const join=secondLanding(x,z,prev)
    if(join){
      const {end,wall,north,south,railX,tips}=join
      const t=clamp((x-railX)/(1246-railX),0,1)
      if(x<wall+r||z<tips[0]+(north-tips[0])*t+r+.05||z>tips[1]+(south-tips[1])*t-r-.05)return null
      if(end===administrationEnd&&Math.abs(z-end.center)<5.24+r&&x<1242.35+r)return null
      return blocked(x,z,r,1)?null:deck
    }
    if(!inZone(x,z))return 0
    if(prev<.24&&atDrivePier(x,z,r))return null
    const east=eastCourtHeight(x,z,prev,r)
    if(east!==undefined)return east===null||blocked(x,z,r,east>deck+.15?2:east>.1?1:0)?null:east
    const gallery=annexGalleryHeight(x,z,prev,r)
    if(gallery!==undefined)return gallery===null||Math.abs(prev-gallery)>.24?null:gallery
    if(onEastLanding(x,z,prev))return blocked(x,z,r,2)?null:upper
    if(atAdminDoor(x,z,r)&&x<driveAxis-5+r&&prev<4)return null
    const terraceY=terraceHeight(x,z,r)
    if(terraceY!==undefined)return Math.abs(prev-terraceY)<.24?terraceY:null
    if(onFootbridge(x,z,r))return Math.abs(prev-bridgeHeight(x))<.24?bridgeHeight(x):null
    if(onLookout(x,z,r))return prev>.55?dockHeight:null
    if(steps.blocked(x,z,r))return null
    let y=steps.height(x,z)
    if(y===null){
      if(northSteps(x,z))y=northHeight(z)
      else if(prev>4&&(landing(x,z)||atAdminDoor(x,z,r))){
        y=sideStairAt(x,z)?sideHeight(z):deck
      }else{
        if(x>entry.west-r&&x<entry.east+r&&z>=entry.top-.5&&z<=entry.top+.1)return null
        y=0
      }
    }
    const level=y>deck+.15?2:y>.1?1:0
    if(level===1&&inOpening(x,z,r))return null
    if(Math.abs(prev-y)>.24||blocked(x,z,r,level))return null
    return y
  }
  return {
    height,inZone,
    arrowY(x,z,prev){
      const stair=returnHeight(x,z,prev,0)
      if(stair!==undefined)return stair??0
      if(onThirdGallery(x,z,prev))return upper
      const east=eastCourtHeight(x,z,prev,0)
      if(east!==undefined)return east??0
      const gallery=annexGalleryHeight(x,z,prev,0)
      if(gallery!==undefined)return gallery??0
      if(onEastLanding(x,z,prev))return upper
      if(prev>4&&sideStairAt(x,z))return sideHeight(z)
      const terraceY=terraceHeight(x,z)
      if(terraceY!==undefined)return terraceY
      if(onFootbridge(x,z,0)||onLookout(x,z,0))return bridgeHeight(x)
      if(prev>4&&inside(x,z,returnDeck))return deck
      return steps.height(x,z)??(northSteps(x,z)?northHeight(z):prev>4&&(landing(x,z)&&!inOpening(x,z)||secondLanding(x,z,prev))?deck:0)
    },
    update(p,dt){
      if(Math.hypot(p.x-axis,p.z-flagZ)>123)return false
      wave(dt);return true
    }
  }
}
