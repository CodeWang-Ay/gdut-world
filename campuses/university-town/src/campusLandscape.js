import {mobile} from '../../../packages/travel/mobile.js'
import {lectureHall} from './lectureHall.js'
import {arcadeTrees} from './teachingArcade.js'
import {lecturePlaza,lectureSouth,paintLecturePlaza} from './lecturePlaza.js'
import {galleryAxis,galleryEast,teachingShift} from './teachingShift.js'
import {academicDoorX,academicGaps,academicLinks,academicRows} from './academicPlan.js'
import {nearPavilion,toGarden} from './zhixingPlan.js'
import {promenadeRows,onPromenade} from './shorePromenade.js'
import {nearValleyBridge} from './valleyBridge.js'
import {nearSpine,forecourtTrees} from './academicSpine.js'
import {nearLabBridge} from './labBridge.js'
import {courtJoin,plazaLink} from './engineeringBridge.js'
import {teachingWalks,techRoad,techPass} from './teachingRoads.js'
import {paintGrovePlan,inPinkGrove,onFlowerVerge} from './pinkGrovePlan.js'
import {paintChallengeTracks,paintCrossing,paintLakeDrive,paintLibraryCrossing} from './crossingPaint.js'
import {crossingReserve,lakeDrive,libraryJunction} from './crossingPlan.js'
import {challengeWalks} from './valleyPaving.js'
import {nantingGate,stadium,groveBasket,groveVolley,groveWalks,grovePath} from './westRoads.js'
import {campusGates,southGate,southPylon} from './campusGates.js'
import {onForecourt,plazaBands,stepEast,stepFoot,stepHead} from './southPlazaPlan.js'
import {fenceObstacle} from './campusFence.js'
import {westClearance} from './westLake.js'
import {libraryDockClearance} from './libraryDock.js'
import {crossingHeight,gradedPlane} from './eastGrade.js'
import {libraryPlaza,gardenTrails,groveBank,grovePath as libraryGrovePath,groveWidth,lakeWalk,palmWalk,shoreSteps,shoreLink,lakeSteps} from './libraryGardenPlan.js'
import {westStadium} from './westStadium.js'
import {cricketForecourt} from './cricketForecourt.js'
import {westPlaza,westSites} from './westDirectory.js'
import {palms} from './palms.js'
import {westLinkAt} from './westDormPlan.js'
import {landing,plaza,parkHeight} from './gymPark.js'
import {parkPaths,parkLake,parkOutline,parkBridge,crestWalk} from './parkPlan.js'
import {nearParkFurniture} from './parkScenery.js'
import {cBank,hillHeight,inHill,forkSign,aRows,atSport,eastStair,sportBounds,northField} from './sportsPlan.js'
import * as T from 'three'
import {splitLinks} from './splitDormPlan.js'
import {eastCourts,eastRowDepth,courtyardGardenZ,northDorms,facultyHomes,splitAxis} from './eastDirectory.js'
import {nearNorthLink,northCourt} from './northDormPlan.js'
import {underRing,deckAt} from './eastCrossing.js'
import {paintEastMouth} from './eastMouth.js'
import {onStreetTurn,streetAtlasPoints,streetEnds} from './streetJunctions.js'
import {paintStreetCorners} from './streetCorners.js'
import {buildGrove} from './trees.js'
import {plantRingMedian} from './ringPlanting.js'
import {paint,randomSource,grain,boxKit} from './materials.js'
import {boundary,junctions,ponds,inPond,riverBank,lakesidePath,lanes,segments,perimeter,paths,aprons,blocks,specials,inside,hits,project,onRingRoad,nearbyRoads,nearbyPaths} from './campusPlan.js'
import {buildRingSurface,paintRingSurface} from './ringSurface.js'
import {ringPointAt} from './ringSection.js'

// Leave the centre lawn open. The two groups on either side of the
// curving walk are visible from the bridge, behind the spreading crowns.
const spires=[
  [641,318,11],[644,322,9],[647,318,13],[647,324,14],[650,321,10],
  [651,326,12],[654,323,8],[657,318,12],[655,315,9],[659,313,8],
  [664,342,10],[668,340,13],[671,341,11],[676,338,9],[680,340,12],
  [678,323,10],[682,326,7],[684,321,8],[687,318,12],[688,324,9],
  [633,305,11],[630,309,9],[636,307,12],[662,308,13],[664,312,10]
].map(([x,z,h])=>({x,z,h,y:parkHeight(x,z)}))
const shadeTrees=[
  ...arcadeTrees,
  ...forecourtTrees,
  [1446,661,11],[1443,669,12.5],[1446,678,11.8],[1445,687,13.2],
  [1444,696,12],[1446.5,706,10.5],[1445,714,11.8],[1488,664,12],[1496,665,11],
  [613,352,14],[607,353,14],[635,351,14],[641,353,13],[647,351,16],
  [616,338,9],[639,335,10],[607,331,13],[630,319,13],[614,324,8],
  [605,321,15],[628,312,13],[652,310,16],[655,302,14],[610,307,11],
  [634,294,12],[627,289,14],[600,342,16],[655,349,17],[683,347,14],
  [601,350,13],[617,353,9],[590,354,13],[597,354,16],[629,329,7,0xffdf81],
  [601,325,9,0xff9245],[592,332,12,0xffbb63],[610,317,9,0xffb861],
  [589,314,12,0xff9244],[636,314,10,0xffd878],[652,317,8,0xffb254],
  [661,352,15],[668,348,13],[676,349,12],[691,347,15],[699,349,17]
]
function parkShrubs(){
  const rnd=randomSource(274),shrubs=[]
  for(const [a,b] of [[616,351],[638,351],[641,334],[613,334],[615,322],[644,312],[651,327],[607,327],[612,311],[639,318],[680,338],[670,340],[656,351],[603,352],[645,351],[619,352],[633,352]]){
    for(let i=0;i<8;i++){
      const x=a+5*rnd()-2.5,z=b+2.4*rnd()-1.2
      shrubs.push({x,z,y:parkHeight(x,z),h:.6+1.1*rnd(),tint:[0x68943b,0x86a848,0x508435][i%3]})
    }
  }
  return shrubs
}

// Two open planting positions at the southwest end of the 挑战路 walk.
const openCorner=(x,z)=>x>981&&x<992&&z>634&&z<641

// Sloping belt of trees along the boundary, then the larger stand between
// the library shortcut and the cultural centre. Use one seed for both the
// distant ground tint and the individual street-level trees.
function sportsWoods(plant){
  const rnd=randomSource(397)
  for(let x=466;x<796;x+=7.86){
    const z=681+(x-460)*.211
    plant(x,z+11+rnd()*4,4.5+1.6*rnd())
    if(x>682&&Math.abs(x-727)>5)plant(x,z-8.4-rnd()*2,4.73+rnd())
  }
  for(let z=750;z<966;z+=7.9){
    const x=829-Math.max(0,805-z)**2*.009
    plant(x+2.5*rnd(),z,4.2+2*rnd())
  }
  for(let z=612;z<778;z+=8.2)for(let x=784;x<991;x+=8.3){
    if(z>680&&x>860||z>740&&x<815)continue
    plant(x+5*rnd()-2.5,z+5*rnd()-2.5,4.6+2*rnd())
  }
}

export function buildLandscape(scene){
  const rnd=randomSource(5329)
  const polygon=(c,pts,ink,stroke,width)=>{
    c.beginPath()
    for(const p of pts)c.lineTo(...p)
    if(ink){c.closePath();c.fillStyle=ink;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  const walk=(c,pts,col,w)=>polygon(c,pts,null,col,w)
  const rect=(c,x,z,w,h,color)=>{c.fillStyle=color;c.fillRect(x-w/2,z-h/2,w,h)}
  // One projection for the road surface and the circular navigation map.
  const density=mobile?1:2
  const terrain=paint(2048*density,1536*density,(c,w,h)=>{
    c.fillStyle='#99b28c';c.fillRect(0,0,w,h)
    c.scale(density,density);c.translate(120,120)
    c.lineCap=c.lineJoin='round'
    // Keep the river beyond the verge. The road now follows the same
    // junctions on this texture, the radar and the drivable 3D surface.
    const south=riverBank
    polygon(c,[...south,[1953,1470],[-180,1470]],'#69a9ae')
    // Simplified surrounding residential blocks, kept subdued outside the fence.
    const belt=[[-200,85],[72,37],[228,76],[433,47],[497,-8],[556,-135]]
    // Quiet street grids and canals outside the campus give the boundary context.
    walk(c,[[-150,525],[58,535],[134,590],[153,980],[156,1080]],'#6d898a',36)
    walk(c,[[200,779],[396,752],[681,833],[769,876],[727,1140]],'#577c76',32)
    for(let j=0;j<41;j++){
      const x=j*68-380
      walk(c,[[x,-126],[x+1100,1430]],'#b1b8a8',4)
      walk(c,[[x+340,-122],[x-970,1298]],'#bbbfb1',6)
    }
    for(let i=0;i<5800;i++){
      const x=rnd()*2070-140,z=rnd()*1520-120
      if(inside(x,z,boundary)||z>975+Math.min(x,1815-x)*.28)continue
      const village=x>169&&x<810&&z>696
      if(!village&&rnd()<.52)continue
      const w=village?rnd()*15+7:rnd()*24+12
      c.save();c.translate(x,z);c.rotate(village?.27+rnd()*.18:-.68)
      rect(c,1.5,-1.5,w,w*.57,'#5d726d77')
      rect(c,0,0,w,w*.57,village?['#bdab91','#d3cbb8','#b58e77','#938c7e'][i%4]:'#bcbda9')
      c.restore()
    }
    for(let i=0;i<8500;i++){
      const x=rnd()*2014-110,z=rnd()*1300-99
      if(z>1030+Math.min(x,1815-x)*.25)continue
      c.beginPath();c.arc(x,z,2+rnd()*8,0,2*Math.PI)
      c.fillStyle=i%2?'#708e7680':'#75936f66';c.fill()
    }
    polygon(c,[...south,[1953,1470],[-180,1470]],'#69a9ae')
    walk(c,belt,'#768588',11)
    polygon(c,boundary,'#83ae69','#577962',5.3)
    c.save();c.clip()
    polygon(c,parkOutline,'#719b58')
    for(let i=0;i<10600;i++){
      c.fillStyle=i%2?'#d2de8655':'#41785835'
      c.beginPath();c.arc(rnd()*1840,rnd()*1240,1+rnd()*21,0,Math.PI*2);c.fill()
    }
    c.restore()
    // Blend the shaded orchard into the grass of the open peninsula.
    // Use a separate seed so the rest of campus keeps its tree positions.
    const turf=randomSource(9381)
    const grass=c.createRadialGradient(1110,777,56,1110,777,152)
    grass.addColorStop(0,'#829953');grass.addColorStop(.66,'#718f51ef');grass.addColorStop(1,'#75955300')
    rect(c,1110,777,308,308,grass)
    for(let i=0;i<460;i++){
      const x=982+turf()*255,z=686+turf()*186
      const shade=c.createRadialGradient(x,z,0,x,z,2+turf()*9)
      shade.addColorStop(0,i%3?'#445e3445':'#dcc47a52');shade.addColorStop(1,'#80884400')
      rect(c,x,z,22,22,shade)
    }
    const bankRandom=randomSource(568)
    for(const lake of ponds){
      if(lake===parkLake){
        const water=c.createLinearGradient(600,8,655,115)
        water.addColorStop(0,'#4f9d9c');water.addColorStop(.52,'#397f85');water.addColorStop(1,'#65aaa2')
        polygon(c,lake,water,'#a7bc81',3.5)
        c.save();c.clip()
        const ripple=randomSource(317)
        for(let i=0;i<650;i++)rect(c,538+ripple()*245,-10+ripple()*140,1+ripple()*5,.33,'#d9f9f84f')
        c.restore()
        continue
      }
      const g=lake===ponds[1]?c.createLinearGradient(0,-205,0,481):c.createLinearGradient(0,660,0,1210)
      g.addColorStop(0,'#576e59');g.addColorStop(.31,'#738462');g.addColorStop(.53,'#4c8380');g.addColorStop(1,'#498b87')
      const rim=c.createLinearGradient(0,864,0,940)
      rim.addColorStop(0,'#53643d60');rim.addColorStop(1,'#c8c6a8')
      polygon(c,lake,g,rim,4.2)
      c.save();c.clip()
      if(lake===ponds[0]){
        // The water meets the outer stone edge along the entire promenade.
        walk(c,promenadeRows.map(row=>row.outer),'#496549',6)
        // Dapple the shallow edge beneath the trees, retaining the light curb.
        for(let i=0;i<lake.length;i++){
          const [x,z]=lake[i],[u,v]=lake[(i+1)%lake.length]
          if(z>950||v>950)continue
          for(let j=0;j<Math.hypot(x-u,z-v);j++){
            const t=bankRandom(),a=x+(u-x)*t,b=z+(v-z)*t
            const tint=c.createRadialGradient(a,b,2,a,b,6+bankRandom()*9)
            tint.addColorStop(0,'#18382819');tint.addColorStop(1,'#143b3000')
            rect(c,a,b,30,30,tint)
          }
        }
      }
      for(let i=0;i<3700;i++)rect(c,800+rnd()*450,660+rnd()*530,1+rnd()*6,.28,'#ccf5dd3a')
      c.restore()
    }
    for(const side of [-1,1]){
      rect(c,1000+side*7.45,381.5,6,59,'#a5a59c')
    }
    for(const [x,z,w,d,name] of [...blocks,...specials]){
      // The two lake buildings stand over water. Their arcade slabs are
      // modelled in 3D and must not paint over either open court.
      if(x===1207&&(z===997||z===1070))continue
      if(name==='一饭'){
        polygon(c,[[1073,103],[1107,103],[1107,115],[1119,115],[1119,121],[1126,121],[1126,126],[1136,126],[1136,153],[1073,153]],'#c6c5b2')
      }else if(name==='网球场'||name===groveBasket[4]||name===groveVolley[4]){
        rect(c,x,z,w+2.4,d+2.4,'#b9b9a5')
      }else if(name==='A 区'){
        for(const [l,r,n,s] of aRows)rect(c,(l+r)/2,(n+s)/2,r-l,s-n,'#3cafa4')
      }else if(x===stadium.x&&z===stadium.z){
        c.beginPath();c.arc(x,z,stadium.radius,0,Math.PI*2);c.fillStyle='#c6c5b2';c.fill()
        c.beginPath();c.arc(x,z,81.9,0,Math.PI*2);c.fillStyle='#686561';c.fill()
        c.beginPath();c.arc(x,z,67.4,0,Math.PI*2);c.fillStyle='#89b747';c.fill()
      }else rect(c,x,z,w+6,d+7,'#c6c5b2')
    }
    for(const [x,z,w,d] of aprons){
      rect(c,x,z,w,d,'#d8d6c3')
      for(let k=0;k<w;k+=4)rect(c,x-w/2+k,z,.21,d,'#bdbeb2')
      for(let k=0;k<d;k+=4)rect(c,x,z-d/2+k,w,.21,'#babeb0')
    }
    for(const [i,band] of plazaBands.entries())polygon(c,band,i%2?'#ded9cc':'#c3bdb2')
    sportsWoods((x,z,r)=>{
      if(openCorner(x,z))return
      const tint=c.createRadialGradient(x,z,1,x,z,r*1.75)
      tint.addColorStop(0,'#284c3587');tint.addColorStop(1,'#284c3500')
      rect(c,x,z,4*r,4*r,tint)
    })
    // Keep the lower streets legible on the radar under the two bridge decks.
    for(const side of [-1,1]){
      const trace=[]
      for(let x=484;x<=1358;x+=3)trace.push([x,deckAt(x).z+side*7.7])
      walk(c,trace,'#b9b7ab',12.2);walk(c,trace,'#67747c',10.7)
    }
    // Keep the gym footbridge visible over both roads on the map.
    walk(c,[[626,462],[626,361]],'#bdbeb7',6)
    for(const {x,z,h} of [...spires,...shadeTrees.map(([x,z,h])=>({x,z,h}))]){
      const size=h*.56
      const tint=c.createRadialGradient(x+2,z-1,0,x+2,z-1,size)
      tint.addColorStop(0,'#17392597');tint.addColorStop(1,'#183f2900')
      rect(c,x+2,z-1,2*size,2*size,tint)
    }
    // The same shoreline and small crossings appear on the navigation map.
    polygon(c,libraryPlaza,'#cecac0')
    polygon(c,[[1004,656],[1067,656],[1067,693],[1004,693]],'#ccc4b4')
    for(const trail of [palmWalk,lakeWalk,shoreLink,groveBank,...gardenTrails])walk(c,trail,'#cfbf9f',2.2)
    c.save()
    c.lineCap='butt'
    walk(c,libraryGrovePath,'#cdcac0',groveWidth-.25)
    c.restore()
    for(const {x,z,endX,end,pad,width} of lakeSteps)
      walk(c,[[x,z],[endX,end+pad-width/2]],'#d4c9b1',width)
    const {west,crest,foot,north,south:stairEnd}=shoreSteps
    rect(c,(west+crest)/2,(north+stairEnd)/2,crest-west,stairEnd-north,'#8f8e8b')
    rect(c,(crest+foot)/2,(north+stairEnd)/2,foot-crest,stairEnd-north,'#d2cdc7')
    // The village street now turns south to the ring. Only its western
    // continuation beyond 广美路 is decorative.
    walk(c,[[310,727],[361,712],[399,714],[512,734],[677,768]],'#a2ae7b',9)
    const westStreet=[[149,740],junctions.villageWest]
    walk(c,westStreet,'#c9c2ae',14.3)
    walk(c,westStreet,'#718087',7.6)
    // A grass verge separates the village lane from the fence and the
    // background village blocks. Keep it on the outside of the campus.
    const village=lanes.find(l=>l.village)
    const verge=village.points.slice(village.nodes.indexOf('villageEast'))
    walk(c,verge,'#8daf76',21)
    // Courtyard walks below the teaching decks. Paint before the traffic lanes.
    for(const [z,width] of [[498,18],[602,10],[666,7]])
      walk(c,[[z===666?1258:1231,z],[z===666?galleryAxis:galleryEast,z]],'#cfcbc0',width)
    walk(c,[[1258,438],[1258,689]],'#d7d2c4',5.6)
    walk(c,[[lectureHall.x,456],[lectureHall.x,688]],'#c9c2af',4.5)
    // Long islands beside the two entrances to the cricket ground.
    polygon(c,[[385,587],[404,587],[404,642],[377,642],[384,624],[387,605]],'#86aa48')
    rect(c,412.5,622.5,12,71,'#88ad4f')
    rect(c,428,622.5,10,71,'#7c9d5d')
    polygon(c,[[377,642],[399,642],[399,658],[394,662],[375,662],[373,651]],'#bdb9ad')
    polygon(c,[[388,606],[395,611],[395,625],[385,629]],'#858e8d')
    for(const z of [645.5,663])rect(c,454,z,19,17,'#88a86b')
    for(const path of paths){
      if(path===lakesidePath){
        const split=path.findIndex(([x,z])=>nearPavilion(x,z,26))
        walk(c,path.slice(0,split+1),'#d5bd9c',5)
        walk(c,path.slice(split),'#d5bd9c',1.1)
      }else if(groveWalks.includes(path)||path===grovePath){
        const width=path===grovePath?4:2.9
        walk(c,path,'#aaab98',width+.65)
        walk(c,path,path===grovePath?'#c2b59b':'#d4cdbc',width)
      }else if(path===crestWalk){
        walk(c,path,'#c5baa1',5.1)
        walk(c,path,'#9f6556',4.45)
        rect(c,...landing,plaza.east-plaza.west,plaza.south-plaza.north,'#bec2c1')
      }else if(parkPaths.includes(path)){
        walk(c,path,'#857e56',3.4)
        walk(c,path,'#e5d3ab',2.65)
      }else walk(c,path,'#d5bd9c',teachingWalks.includes(path)?2.5:5)
    }
    // Paved apron between the blue gallery and the west kerb of 求是路.
    rect(c,plazaLink.x,(plazaLink.z+plazaLink.end)/2,8,plazaLink.end-plazaLink.z,'#c8c4b9')
    c.save()
    polygon(c,lecturePlaza)
    c.clip()
    paintLecturePlaza(c)
    c.restore()
    // End the base stroke inside the custom junction. Its round end
    // would otherwise protrude into the lawn beyond the south pavement.
    const roads=lanes.map(lane=>lane.name==='挑战路'
      ?{...lane,points:[...lane.points.slice(0,-1),[junctions.libWest[0],libraryJunction.brickEnd]]}
      :{...lane,points:streetAtlasPoints(lane)})
    for(const {points,width} of roads)walk(c,points,'#c9c2ae',width+(width<7?3.6:6.7))
    for(const {points,width} of roads)walk(c,points,'#e7e1cf',width+1.2)
    // Paint the through road last: the round caps of angled side streets
    // otherwise project into the junction as lighter strips of asphalt.
    for(const {points,width,perimeter} of roads)if(!perimeter)walk(c,points,width>=13?'#626f77':'#718087',width)
    for(const {points,width,perimeter} of roads)if(perimeter)walk(c,points,'#626f77',width)
    // The brickwork replaces part of the verge on the tight southern bend.
    polygon(c,[...promenadeRows.map(row=>row.outer),...promenadeRows.map(row=>row.inner).reverse()],'#c09278')
    for(const [edge,end,north,south] of challengeWalks)
      rect(c,(edge+end)/2,(north+south)/2,Math.abs(edge-end),south-north,'#c56c4a')
    for(const side of [-1,1]){
      rect(c,1000+side*7.45,381.5,6,59,'#a5a59c')
    }
    rect(c,junctions.south[0],1186,13.15,16,'#707e84')
    paintRingSurface(c,perimeter)
    paintStreetCorners(c)
    for(const s of segments){
      if(s.perimeter)continue
      const {x,z,u,v,length:L,width,start,end,frontage,a,b,divided}=s
      if(a==='n10'&&b==='under')continue
      // The raised kerbs and fine paint follow the new tangencies. Back
      // them with solid asphalt instead of a second blurry set of lines.
      const {first,last,custom,start:from,end:to}=streetEnds(s)
      const continuous=!start&&!end&&s.verge>=1.8&&width<=9&&!s.ring&&!frontage&&!divided
      if(custom)continue
      if(first||last||continuous||a==='n10'||b==='n10'){
        c.save()
        c.lineCap='butt'
        // Leave the interior of a rounded junction to its own outline.
        const at=t=>[x+(u-x)*t/L,z+(v-z)*t/L]
        walk(c,[at(first?from-.2:0),at(last?L-to+.2:L)],'#718087',width+1.16)
        c.restore()
        continue
      }
      const y=width/2-.54
      const span=L-start-end,mid=start+span/2
      if(frontage||span<.3)continue
      // The sloping street and its west exit have fine markings on the mesh.
      const marked=a==='qEnd'||a==='eastEntry'||(x===junctions.qCross[0]&&u===x&&z>=junctions.qCross[1])
      c.save();c.translate(x,z);c.rotate(Math.atan2(v-z,u-x))
      for(const side of [-1,1])rect(c,mid,side*y,span,.2,'#e2e6de')
      if(divided){
        rect(c,mid,0,span,2.2,'#759065')
        for(const side of [-1,1]){
          rect(c,mid,side*1.18,span,.21,'#ece3c6')
          for(let dx=start+3;dx<L-end-1.5;dx+=6)for(const d of [4.4,7.5])
            rect(c,dx,side*d,2.85,.22,'#dce0da')
        }
      }else if(width===13)rect(c,mid,0,span,.22,'#f6c673')
      else if(width>=7&&!marked)for(let dx=start+3;dx<L-end-1.5;dx+=6)rect(c,dx,0,2.7,.24,'#e9e9de')
      if(L>55&&width>=7&&!marked)for(const dx of [start>6&&start+.4,end>6&&L-end-.4]){
        if(dx)for(let k=-y+.5;k<y;k+=1)rect(c,dx,k,2.7,.43,'#f4f2e6')
      }
      c.restore()
    }
    c.save();c.translate(lakeDrive.x,lakeDrive.z);paintLakeDrive(c,false);c.restore()
    for(const [x,z,w,d,name] of [...blocks,...specials]){
      if(name==='网球场'||name===groveBasket[4]||name===groveVolley[4])continue
      if(x===1104.5||x===1207||x===297||name===northField[4]||inHill(x,z))continue
      polygon(c,[[x-w/2,z-d/2],[x+w/2,z+d/2],[x+w/2+7,z+d/2-6],[x+w/2+7,z-d/2-6],[x-w/2+7,z-d/2-6]],'#1c354336')
    }
    c.save();c.translate(...junctions.art);paintCrossing(c,false);c.restore()
    c.save();c.translate(...junctions.libWest);c.scale(1,-1)
    paintLibraryCrossing(c,false);c.restore()
    paintEastMouth(c)
    paintChallengeTracks(c,false)
    paintGrovePlan(c)
    // Dedicate a ground texture to each track so lane paint stays sharp.

    // Dissolve the distant map into the same desaturated colour as its base.
    const fade='#91aca2'
    for(const [x,z,u,v] of [[-120,0,-15,0],[1928,0,1888,0],[0,-120,0,-85],[0,1416,0,1310]]){
      const tint=c.createLinearGradient(x,z,u,v)
      tint.addColorStop(0,fade);tint.addColorStop(.19,fade+'f4');tint.addColorStop(1,fade+'00')
      c.fillStyle=tint;c.fillRect(-120,-120,2048,1536)
    }
    for(let i=0;i<5000;i++)rect(c,rnd()*1830,rnd()*1230,.7,.42,'#ffeae022')
  })
  terrain.anisotropy=12
  const grit=paint(256,256,(c,w,h)=>{c.fillStyle='#888';c.fillRect(0,0,w,h);grain(c,w,h,rnd,64)})
  const mat=new T.MeshBasicMaterial({map:terrain,vertexColors:true})
  mat.userData.campusTerrain=true
  mat.onBeforeCompile=s=>{
    s.uniforms.pebbles={value:grit}
    s.fragmentShader='uniform sampler2D pebbles;\n'+s.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n diffuseColor.rgb *= .84 + .63 * texture2D(pebbles, vMapUv * vec2(660.,495.)).r;')
  }
  function plane(x,z,w,d,y,m,graded=false){
    const mesh=new T.Mesh(graded?gradedPlane(x,z,w,d):new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),m)
    // The map material is unlit. Tint the banks by inclination so that a
    // cut in the lawn reads as a bank even when shadows are disabled.
    if(m===mat){
      const {position,normal}=mesh.geometry.attributes
      const colors=new Float32Array(position.count*3).fill(1)
      for(let i=0;i<position.count;i++){
        if(position.getY(i)<=0)continue
        const light=Math.max(.55,1-.85*(1-normal.getY(i))+.35*normal.getX(i)+.55*normal.getZ(i))
        colors.fill(light,i*3,i*3+3)
      }
      mesh.geometry.setAttribute('color',new T.BufferAttribute(colors,3))
    }
    mesh.position.set(x,y,z);scene.add(mesh);return mesh
  }
  plane(904,648,2048,1536,0,mat,true)
  buildRingSurface(scene,perimeter)
  const shade=plane(1258,1064,237,235,.092,new T.ShadowMaterial({opacity:.31,transparent:true,depthWrite:false}))
  shade.receiveShadow=true;shade.name='南门 · 架空层投影'
  const quadShade=plane(1110,615,822,623,.126,new T.ShadowMaterial({opacity:.26,transparent:true,depthWrite:false}),true)
  quadShade.name='东区通道 · 创谷与图书馆街景投影'
  quadShade.receiveShadow=true
  const cricketShade=plane(stadium.x,stadium.z,238,238,.032,new T.ShadowMaterial({opacity:.27,transparent:true,depthWrite:false}))
  cricketShade.name='板球场 · 环路树影'
  cricketShade.receiveShadow=true
  plane(900,630,13000,11000,-3,new T.MeshBasicMaterial({color:'#91aca2'}))
  const {box:b,line,done}=boxKit(scene)
  // Lower, sparsely detailed massing in the village beneath the sports district.
  const back=new T.Group();scene.add(back)
  const city=boxKit(back)
  for(let j=0;j<16;j++)for(let i=0;i<26;i++){
    if(rnd()<.26)continue
    const x=213+i*18-j*4,z=765+i*5+j*16
    if(z>945+(x-130)*.33||inside(x,z,boundary)||x<189||onRingRoad(x,z,-10))continue
    const h=5+rnd()*12
    city.box(['#b4ab9b','#c0b59d','#bfc4b3','#a8a591'][i%4],x,h/2,z,13,h,10,-.27)
    city.box(['#bc9c81','#b79780','#c9bfa6','#afaba1'][j%4],x,h,z,13,.3,10,-.27)
  }
  city.done()
  westStadium(scene,stadium.x,stadium.z)
  cricketForecourt(scene)
  // Lamps along the main avenues and gates.
  for(const s of segments){
    // The blue cycle lanes occupy the usual lamp positions below the bridge.
    if(s.frontage||s.name===techPass||s.a==='n10'&&s.b==='under')continue
    const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length
    const ends=streetEnds(s)
    for(let a=19;a<s.length-11;a+=33){
      // Place the lamps opposite the bicycle apron, clear of the parking bays.
      const sign=s.a==='canalMid'&&s.b==='west14'?-1:a%2===0?-1:1,o=sign*(s.width/2+1.4)
      if(s.perimeter&&(a<s.start+4||a>s.length-s.end-4))continue
      if(ends.first&&a<ends.start+1||ends.last&&a>s.length-ends.end-1)continue
      const [x,z]=s.perimeter?ringPointAt(s,a,-o):[s.x+dx*a+dz*o,s.z+dz*a-dx*o]
      if(Math.abs(x-junctions.qCross[0])<8&&academicRows.some(([hall])=>hall&&Math.abs(z-hall[1])<hall[3]/2+2.5))continue
      // Keep tall street lights out of the two low dormitory galleries.
      if(s.a==='westLower'&&splitLinks.some(l=>l.side&&x>l.left-2&&x<l.right+2)||s.a==='east45'&&x<1070)continue
      if(x>=plazaLink.west-2&&x<=plazaLink.east+2&&z>=437&&z<plazaLink.end)continue
      if(x>575&&x<685&&z>392&&z<611)continue
      if(x>=573&&x<=578&&z>=564&&z<=609)continue // 泳池西廊下方
      if(x>1280&&x<1315&&z>943&&z<977)continue
      if(x>1230&&x<galleryEast&&(Math.abs(z-498)<13||Math.abs(z-602)<9||Math.abs(x-1258)<5))continue
      if(crossingReserve(x,z)||inPinkGrove(x,z)||x>=1030&&x<1098&&z>444&&z<447)continue
      if(x<500&&z<325&&westLinkAt(x,z,2.4))continue
      if(nearValleyBridge(x,z,1.7)||nearSpine(x,z,1.7)||nearLabBridge(x,z,1.7)||nearNorthLink(x,z,1.7))continue
      if(s.name&&blocks.some(q=>hits(x,z,q,3)))continue
      if(underRing(x,z)||Math.abs(z-568)<5&&x>1226&&x<1357||Math.abs(x-1292)<5&&z>436&&z<961)continue
      if(x>=991&&x<1000&&z>466&&z<595||specials.some(q=>hits(x,z,q,q===northField?.5:1)))continue
      if(x>1240&&x<(z>=1089?stepEast+1:1339)&&z>974&&z<stepHead+1)continue
      const y=crossingHeight(x,z)
      line('#425f61',[x,y,z],[x,y+6.4,z],.085)
      line('#425f61',[x,y+6.28,z],[x-dz*sign*1.6,y+6.54,z+dx*sign*1.6],.086)
      b('#fff0c8',x-dz*sign*1.6,y+6.5,z+dx*sign*1.6,.42,.14,1.36,Math.atan2(-dz,dx))
      b('#ded2b5',x,y+.45,z,.28,.9,.28)
    }
  }
  done()
  return terrain.image
}

export function campusTrees(scene,courtyardTrees=[]){
  const rnd=randomSource(1764)
  const [signX,signZ]=southGate.world(southPylon.t,southPylon.d)
  const points=[],grid=new Map(),cell=(x,z)=>Math.floor(x/16)+Math.floor(z/16)*150
  const shade=paint(64,64,c=>{
    const g=c.createRadialGradient(32,32,4,32,32,32)
    g.addColorStop(0,'#182d24ac');g.addColorStop(.63,'#17332468');g.addColorStop(1,'#10261900')
    c.fillStyle=g;c.fillRect(0,0,64,64)
  })
  const [trackWest,,trackNorth,trackSouth]=sportBounds.south
  function register(x,z,r,roadside,tint,spire=false){
    // Leave room for the west residence wall, including its wider stone piers.
    if(x<502&&z<436&&(fenceObstacle(x,z,.65)||westClearance(x,z,r)))return
    if(libraryDockClearance(x,z,r))return
    if(x>1337+teachingShift-r&&x<1437+teachingShift+r&&z>521-r&&z<579+r)return // twin garden planting follows its oval paths
    if(onPromenade(x,z,r))return
    const k=cell(x,z),pt=[x,z,r,roadside,tint]
    if(!grid.has(k))grid.set(k,[])
    grid.get(k).push(pt)
    if(!spire)points.push(pt)
  }
  for(const {x,z} of spires)register(x,z,3,false,null,true)
  for(const [x,z,h,tint] of shadeTrees)register(x,z,(h-5.3)/1.57,true,tint)
  // Slender palms on the lawn east of the short northern block.
  const westPalms=[[133,110,1.16],[141,113,1.28],[149,116,1.21],[157,119,1.25]]
  palms(scene,'西十六 · 东侧棕榈',westPalms)
  for(const [x,z] of westPalms)register(x,z,4,false,null,true)
  // The two streets already have verge trees. The other four gardens
  // get staggered rows either side of the path, clear of the doorways.
  const gardens=academicGaps.slice(1).flatMap((gap,i)=>{
    const [hall,lab]=academicRows[i+1]
    return (i===1?[hall,lab]:[hall]).map(block=>{
      const [x,,width]=block
      return {...gap,left:x-width/2,right:x+width/2,door:academicDoorX(block)}
    })
  })
  function add(x,z,r,planted=false,roadside=false,parkVerge=false){
    if(z<212&&northCourt.gates.some(g=>Math.abs(x-g.x)<6&&Math.abs(z-g.z)<g.outer+.65))return
    // Keep the continuous frontage from 西十七 to the 四饭 junction clear
    // of both the dorm planting row and the roadside trees.
    if(x>=105&&x<=235&&z>253&&z<267.5)return
    // The street side of West 14 is paved for bicycle parking.
    if(x>55&&x<129&&z>202&&z<210)return
    // Use clipped crowns along the north arcade and keep the east sign visible.
    if(x>67&&x<117&&z>255&&z<264||x>87&&x<93&&z>=264&&z<282)return
    if(x>1232&&x<1243&&z>879&&z<974)return // planted lakeside verge below
    // Reserve the full width of the elevated teaching walks for the
    // crowns as well as the trunks, including both classroom entrances.
    if(z>435&&z<plazaLink.end&&Math.abs(x-galleryAxis)<3+r)return
    if(x>1252&&x<galleryEast+r&&(Math.abs(z-498)<11+r||Math.abs(z-602)<7+r||Math.abs(z-666)<6+r))return
    if(x>1294&&x<junctions.qCross[0]+8&&z>650&&z<745)return
    // The plaza has its own surveyed rows, including the rounded south edge.
    if(x>1252&&x<plazaLink.west&&z>=plazaLink.z&&z<lectureSouth+5)return
    // Keep tree crowns clear of the two west laboratory galleries.
    if(z>=745&&z<academicGaps[3].south&&x>junctions.qCross[0]-6-r&&x<junctions.qCross[0]+(z<academicGaps[3].north?3:19)+r)return
    if(!planted&&x>1316&&x<1603&&gardens.some(g=>x>g.left&&x<g.right&&z>g.north&&z<g.south))return
    if(x>1188&&x<1365+teachingShift&&z>386&&z<447||x>1204&&x<1239&&z>=447&&z<467)return // 科技楼 courts, bridges and palm lawn
    if(onFlowerVerge(x,z)||x>1029&&x<1098&&z>416&&z<447)return // dedicated flowering trees and fire lane
    if(z>244&&z<343&&Math.abs(x-splitAxis)<6)return // central passage, bridge entrances and palms
    if(z>302&&z<320&&[991,1005,1027].some(u=>Math.abs(u-x)<r+1))return
    if(crossingReserve(x,z)||nearNorthLink(x,z,r+1))return
    if(onRingRoad(x,z,-r*.75))return
    if(openCorner(x,z))return // Exclude the avenue row and woodland infill.
    if(x>376&&x<437&&z>(x<410?574:583)&&z<665)return // palm island, drives and bus bays
    if(x>406&&x<472&&z>584&&z<674)return // parallel grass strips and two lawn squares
    const park=x>479&&x<812&&z<381&&inside(x,z,parkOutline)
    if(park){
      if(x>607&&x<691&&z>303&&z<356)return
      if(nearParkFurniture(x,z))return
      if(Math.abs(x-parkBridge.x)<4&&z>parkBridge.north-3&&z<parkBridge.south+3)return
      r=Math.min(r,5.9)
    }
    if(campusGates.some(({center:[a,b]})=>Math.hypot(a-x,b-z)<10+r))return
    if(x>798&&x<908&&z>249&&z<338&&(x>844||z<306))return // 二饭门前车位与楼梯
    // The paved link from 工二 to the north parking court covers this strip.
    if(x>=courtJoin.x&&x<=plazaLink.west&&z>=courtJoin.north&&z<=courtJoin.south)return
    // Leave the deck, the stair approaches and the turn over the road clear.
    if(z>672&&z<966&&Math.abs(x-1292)<3+r||
      x>1292&&x<junctions.qCross[0]+6+r&&z>957-r&&z<980) return
    if(!planted&&(x>1154&&x<1236&&z>1102&&z<1139||x>1181&&x<1226&&z>1150&&z<1182))return
    if(Math.abs(x-forkSign.x)<9&&Math.abs(z-forkSign.z)<6)return
    if(x>=909&&x<1001&&Math.abs(z-687)<3.2)return
    if(x>=1239&&x<=1241&&z>683&&z<754)return // 图书馆东广场临街入口
    if(x>990&&x<1238&&z>687&&z<868||x>990&&x<1069&&z>654&&z<=687)return
    if(x>845&&x<1010&&z>=654&&z<=996&&!planted)return
    if(Math.abs(x-nantingGate.x)<12&&Math.abs(z-nantingGate.z)<8)return
    if(x>190&&x<790&&z>640&&z<785&&Math.abs(z-(681+(x-460)*.211))<10)return
    if(!planted&&x>482&&x<575&&z>456&&z<555)return
    // Keep the crowns on the grove side of the three court stairs.
    if(x>500&&x<533&&z>=555&&z<564){
      x+=14;z+=7;r=Math.min(r,3.8);roadside=true
    }
    if(x>489-r&&x<573+r&&z>554-r&&z<559.3+r)return
    if(x>557-r&&x<566+r&&z>551-r&&z<598+r)return
    if(x>572&&x<682&&z>451&&z<613||Math.abs(x-626)<9&&z>340&&z<=451)return
    // Keep the east stair and its approach clear of the roadside crowns.
    if(x>629&&x<647+r&&Math.abs(z-396)<2.5+r)return
    if(x>=676&&x<=sportBounds.north[1]&&z>=450&&z<=614)return
    if(x>573&&x<787&&z>=609&&z<=621||x>667&&x<677&&z>621&&z<700)return
    if(x<500&&z<325&&westLinkAt(x,z,r+.5))return
    if(x>126&&x<165&&z>102&&z<127&&westPalms.some(([u,v])=>Math.hypot(u-x,v-z)<5.4))return
    // Clear the west deck of East 1–3 and the east landings and stair exits.
    if(z>210&&z<309&&(x>1160&&x<1172||x>1241&&x<1256||z<244&&x>1225&&x<1238))return
    if((x>1137&&x<1150||x>1055&&x<1070)&&z>174&&z<343)return
    // Keep the east stair approach and the planted crossing free of infill.
    if(!planted&&x>1069&&x<1138&&z>198&&z<340)return
    if(!planted&&x>=1172&&x<1242&&z>235&&z<287)return
    if(Math.abs(x-1000)<21&&z>347&&z<356)return
    if(Math.abs(x-1000)<10&&z>349&&z<413)return
    if(underRing(x,z)&&!parkVerge||x>1004&&x<1236&&z>457&&z<642&&!planted)return
    if(x>1286&&x<1299&&z>433&&z<974||x>1344+teachingShift&&x<1356+teachingShift&&z>519&&z<671)return
    if(x>1226&&(x<1358&&Math.abs(z-568)<5||x<1296&&Math.abs(z-666)<6))return
    if(x>1436&&x<1649&&academicLinks.some(([a,b,v])=>x>a-5&&x<b+5&&Math.abs(z-v)<6))return
    if(x>1082&&x<1105&&z>419&&z<447)return
    if(x>1252&&x<1300&&z>437&&z<plazaLink.z)return
    if(x>=1300&&x<plazaLink.west&&z>508&&z<596)return
    if(x>1430+teachingShift&&x<1438+teachingShift&&z>521&&z<578)return
    if(x>1227&&x<1253&&(Math.abs(z-498)<14||Math.abs(z-602)<10))return
    if(nearValleyBridge(x,z,r+2)||nearSpine(x,z,r+4)||nearLabBridge(x,z,r+4))return
    if(!planted&&x>1007&&x<1239&&z>641&&z<773)return
    if(x>681&&x<712&&z>465&&z<599||x>836&&x<993&&z>467&&z<595||
      x<843&&Math.hypot(x-838,z-531)<31)return
    if(x>1246-r&&x<1304&&z>929-r&&z<=961)return // 综合楼西北梯和停车场
    if(onForecourt(x,z)||x>1338&&x<stepEast+r&&z>1089-r&&z<stepFoot+r)return
    if(x>1233&&x<1345&&z>961&&z<1178||x>1273&&x<1309&&z>=1178||x>1092&&x<1170&&z>1072&&z<1086)return
    if(!roadside&&!inside(x,z,boundary)||inPond(x,z))return
    const trackTree=planted&&x<trackWest-3&&x>trackWest-15&&z>trackNorth&&z<trackSouth
    const margin=trackTree?2.8:planted&&x>986&&x<990&&z>689&&z<789?1:r+1
    if(Math.hypot(x-stadium.x,z-stadium.z)<stadium.radius+margin)return
    if(blocks.some(a=>hits(x,z,a,r+.6))||specials.some(a=>a[4]!=='A 区'&&a[0]!==stadium.x&&hits(x,z,a,margin))||atSport('a',x,z,margin)||!planted&&aprons.some(a=>hits(x,z,a,.7)))return
    // Leave sight lines along the narrow lanes in East Village.
    const shadedLane=z<350&&x>760&&x<1300||x<490&&z<712||x>=1360&&x<1480&&z>323&&z<443
    const setback=shadedLane?Math.max(2.3,r*.88):2.3
    if(nearbyRoads(x,z).some(s=>x>=Math.min(s.x,s.u)-12&&x<=Math.max(s.x,s.u)+12&&z>=Math.min(s.z,s.v)-12&&z<=Math.max(s.z,s.v)+12&&project(x,z,s).d<s.width/2+setback))return
    // The inside of a tight fork can be well beyond either straight road.
    if(onStreetTurn(x,z,-.6))return
    const inGrove=x>403&&x<569&&z>566&&z<690
    const clearance=park?r+2:inGrove?r+1:3.1
    if(nearbyPaths(x,z,clearance).some(s=>project(x,z,s).d<clearance))return
    const k=cell(x,z)
    if(grid.get(k)?.some(([u,v])=>Math.hypot(u-x,v-z)<4))return
    // Low crowns keep the gate and both sides of the clinic fork visible.
    if(x>1030&&x<1100&&z<95)r=Math.min(r,3.6)
    // Keep the last street tree in place but clear of the raised seal.
    if(roadside&&Math.hypot(x-signX,z-signZ)<5)r=Math.min(r,1.45)
    if(nearPavilion(x,z,36)){
      const [u,v]=toGarden(x,z)
      if(v> -17.5&&v<16&&u> -20&&u<30)return
    }
    register(x,z,r,roadside)
  }
  for(const {left,right,mid,north,door} of gardens){
    for(const side of [-1,1])for(let x=left+(side<0?10:16);x<right-6;x+=side<0?11:14){
      if(Math.abs(x-door)<6)continue
      const z=mid+side*(mid-north)/2+1.25*Math.sin(x+mid)
      add(x,z,4.8+.85*Math.cos(x-mid),true,true)
    }
  }
  // Shade the west footpath, leaving the cross walk between 工三 and 工二 clear.
  for(let z=784;z<923;z+=7){
    if(Math.abs(z-academicGaps[2].mid)<6)continue
    add(1284+Math.sin(z),z,4.3+.6*Math.cos(z),true,true)
  }
  // Plant outside the oval road, using the same road and trunk clearance
  // as the adjacent streets. Leave the two access lanes open.
  for(let i=0;i<79;i++){
    const a=i*Math.PI*2/79
    for(const r of [99,107,116]){
      const t=a+(r===107?.042:0)
      add(stadium.x+r*Math.sin(t),stadium.z+r*Math.cos(t),5.55+1.3*Math.cos(i*7),true,true)
    }
  }
  // Two short rows frame the entrances without covering the palm island.
  for(const x of [413,420,427,434])add(x,580,3.7,true,true)
  for(const x of [375,382,389,396,403])add(x,675+(x-375)*.2,5.4,true,true)
  // A deeper tree belt behind the canopy, up to the village street.
  for(let i=0;i<37;i++){
    for(const r of [125,136,147]){
      const t=-1.85+i*.068+.025*Math.sin(i+r)
      add(stadium.x+r*Math.sin(t),stadium.z+r*Math.cos(t),5.8+1.15*Math.sin(i*3+r),true,true)
    }
  }
  // Frame the paved square and shade the narrow strips along the dorms.
  const [cx,cz,w,d]=westPlaza
  for(const side of [-1,1])for(let dz=3;dz<d;dz+=7.6)
    add(cx+side*(w/2-1),cz-d/2+dz,3.2,true)
  for(const {block:[x,z,width,depth]} of westSites){
    for(let u=x-width/2+4;u<x+width/2-1;u+=7.3){
      if(Math.abs(u-x)<5)continue
      for(const side of [-1,1])add(u,z+side*(depth/2+3.6),2.7+.25*Math.sin(u+z),true)
    }
  }
  // Keep the cross-street decks open between the rows of trees.
  for(let z=102;z<240;z+=6.3){
    for(const x of [364.45,376.28]){
      if(!westLinkAt(x,z,4.2))add(x,z,x<370?1.74:2.48,true,true)
    }
  }
  // The aerial view shows two lines of shade along the north-south
  // lane. Set the trunks back from the access roads and stair approaches.
  for(let z=135;z<244;z+=6.1){
    if(Math.abs(z-173)<6||Math.abs(z-212)<6)continue
    const [x,n]=junctions.west16,[u,s]=junctions.west13
    const lane=x+(u-x)*(z-n)/(s-n)
    for(const side of [-1,1])add(lane+side*5.55,z,2.42,true)
  }
  for(let u=83;u<127;u+=6.8)add(u,93+Math.cos(u),3.8,true)
  // Dense planting along the east ends and the outside of the courts,
  // with the two stair approaches and the western gallery kept open.
  for(let z=720;z<943;z+=7.5){
    add(1716+1.5*Math.sin(z),z,6+Math.cos(z),true)
    add(1727+1.5*Math.cos(z),z+3,7+Math.sin(z),true)
  }
  for(const {mid:z} of academicGaps.slice(0,3))for(let x=1652;x<1712;x+=8)
    add(x,z+Math.cos(x)*1.3,4.9+Math.sin(x),true)
  for(let x=1678;x<1716;x+=7)add(x,academicGaps[3].mid-5+Math.cos(x),5.5,true)
  // Trees along the village pavement frame the gate without obstructing it.
  for(let x=330;x<504;x+=9){
    if(Math.abs(x-nantingGate.x)<8)continue
    const [u,v]=junctions.village
    const z=x<365?704+(365-x)*.2:x<u?704+(x-365)*(v-704)/(u-365):v+(x-u)*(726-v)/(513-u)
    const r=3.55+.38*Math.sin(x)
    points.push([x,z+8.5,r])
  }
  // Shade the walk between the ground courts and the gym. Leave the
  // entrances on the east fence open opposite each bank.
  for(let z=461;z<=564;z+=7)if((z-461)%35!==21)add(486,z,2.9,true)
  for(let x=407;x<427;x+=6)for(let z=465;z<527;z+=7)add(x,z+Math.sin(x),3.7,true)
  for(let x=474;x<505;x+=8)for(let z=644;z<675;z+=8)
    add(x+Math.cos(z),z+Math.sin(x),4.5,true)
  for(let z=579;z<633;z+=7)add(477,z,3.3,true)
  for(let x=489;x<565;x+=9)for(let z=581;z<642;z+=9)
    add(x+2*Math.sin(z),z+2*Math.cos(x),4.4,true)
  // Continue the grove west of East 8 up to the lamp-lined footpath.
  for(let z=176;z<221;z+=7.5)for(const x of [1021,1029,1036])
    add(x+1.4*Math.cos(z+x),z+2*Math.sin(x+z),4.8+.72*Math.cos(z),true)
  // Shade the two cross streets. Break the rows at the gate, the twin
  // wings' end galleries and the pedestrian axis through their court.
  for(const z of eastCourts.slice(2)){
    const v=z-eastRowDepth/2+3.26
    for(const [a,b] of [[933,1028],[1072,1136],[1175,1240]]){
      for(let x=a;x<b;x+=7.1){
        if(Math.abs(x-splitAxis)<8||splitLinks.some(l=>v>l.north&&v<l.south&&x>l.left-3&&x<l.right+3))continue
        add(x,v+.12*Math.cos(x),2.38+.12*Math.sin(x+v),true,true)
      }
    }
  }
  // Narrow tree rows along the pale dorms, with breaks at each approach.
  for(const [cx,cz,w,d] of [...northDorms,...facultyHomes.map(h=>h.site)]){
    for(let x=cx-w/2+2;x<cx+w/2;x+=7.5){
      for(const side of [-1,1]){
        const z=cz+side*(d/2+4.42)+.16*Math.sin(x)
        add(x,z,3.24+.36*Math.sin(x+cz),true)
      }
    }
  }
  for(let x=822;x<957;x+=7.4)add(x,29.2+.8*Math.cos(x),4.3+.45*Math.sin(x),true)
  // Keep the west verge and the grove separating the clinic from the dorms.
  for(let z=82;z<232;z+=7.6){
    const x=z<128?797+(128-z)*.26:789-(z-128)*.034
    add(x,z,3.17+.24*Math.cos(z),true)
  }
  for(let z=87;z<153;z+=8.1)for(let x=922;x<997;x+=8.3)
    add(x+1.6*Math.sin(z+x),z+1.4*Math.cos(x),4.3+.6*Math.sin(x+z),true)
  // East 6–7 and East 2–3 share a planted gap, without a cross street.
  for(const left of [1072,1175])for(let x=left;x<left+61;x+=7.6)
    add(x+Math.sin(x+courtyardGardenZ),courtyardGardenZ+.64*Math.cos(x),3.45+.45*Math.sin(x),true,true)
  // Plant on the graded shoulders, away from entrances and running lanes.
  sportsWoods((x,z,r)=>add(x,z,r,true))
  for(let z=692;z<723;z+=6.4)for(const x of [855,863,872])add(x+1.2*Math.sin(z),z,5.5,true)
  // Continue the canopy into the two setbacks west of the stepped courts.
  for(let z=766;z<805;z+=6.9)for(const x of [844,851,858,865,872])
    add(x+Math.cos(z),z+Math.sin(x),5.15,true)
  for(let x=872;x<911;x+=6.9)add(x,688+1.3*Math.sin(x),5.4,true)
  // Mature crowns meet above the western fence and wrap behind the red roof.
  // Put the trunks on the bank, clear of the A-court stair and the jump lane.
  for(let z=trackNorth+4;z<trackSouth;z+=6.1){
    add(trackWest-3.9+.62*Math.cos(z*.77),z,z<813?7.9:5.7+1.5*Math.sin(.32*z),true)
    add(trackWest-10.3+1.1*Math.sin(z),z+2.7,8.25+1.3*Math.cos(z*.19),true)
    add(trackWest-20.5+1.5*Math.cos(z),z-.6,7.6+1.6*Math.sin(z),true)
  }
  for(let x=874;x<986;x+=7.65)add(x,974+Math.cos(x),4.95,true)
  for(let z=683;z<974;z+=9.2){
    add(850.3+Math.sin(z)*2.2,z,4.7,true)
    if(z>807)add(862.5+2.5*Math.cos(z),z+1.6,5.4,true)
    if(z>805)add(995+3.1*Math.sin(z),z,4.77,true)
    if(z>837)add(1004+2.5*Math.cos(z),z-3.7,6.02,true)
  }
  for(let x=850;x<990;x+=9.1){
    if(Math.abs(x-922)>7){
      add(x,662+2.8*Math.cos(x),4.65,true)
      add(x+2,679+3.4*Math.cos(x),5.42,true)
    }
    add(x,980+2.4*Math.sin(x),5.65,true)
  }
  for(let z=693;z<821;z+=7.2)if(Math.abs(z-eastStair.z)>eastStair.width/2+1)add(988.6,z,4.5+.6*Math.sin(z),true)
  for(let z=824;z<975;z+=9.7)for(let x=1013;x<1071;x+=8.94){
    add(x+2.76*Math.sin(z+x),z+2.7*Math.cos(x+z),5.22+1.42*Math.sin(x+z),true)
  }
  // The library opens onto broad paved east and west courts. Cluster shade
  // along their edges, leaving the four stairs and the two sight lines clear.
  for(let x=1024;x<1235;x+=8.64){
    if((x<1109||x>1145)&&!(x>1029&&x<1043))add(x,638+Math.cos(x)*.68,4.97,true)
  }
  for(const z of [657,667,675,758,767]){
    for(let x=1017;x<1238;x+=8.4){
      if(z<700?x>1101&&x<1142:x>1057&&x<1176)continue
      add(x,z+Math.sin(x+z)*1.6,4.3+1.1*Math.cos(x),true)
    }
  }
  for(let z=355;z<444;z+=10.5)for(let x=789;x<1224;x+=9.5){
    if(x>984&&x<1015||x>1060&&z>404)continue
    add(x+Math.sin(z)*2,z+Math.sin(x)*2,5.23)
  }
  for(let i=0;i<560;i++){
    const x=957+(i*31.71)%287,z=788+(i*13.77)%148
    if(x<974||x>1079&&x<1140||Math.sin(x*.053+z*.036)<-.68)continue
    add(x,z,4.15+Math.cos(x))
  }
  // Keep the new bends from reseeding the rest of the campus woodland.
  const rearTrees=randomSource(905),villageTrees=randomSource(705)
  // The lakeside planting line runs straight to the entrance even where
  // the road bends under the plaza. Keep its original spacing and seed.
  const treeRun=s=>s.a==='hallEntry'?junctions.auto[1]-s.z:s.length
  for(const s of segments)for(let i=13;i<treeRun(s)-10;i+=10){
    if(s.name===techPass)continue
    if(s.village&&s.z>=junctions.villageEnd[1])continue
    const size=s.name===techRoad&&s.a!=='fireNorth'?rearTrees:rnd
    for(const side of [-1,1]){
      const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length,d=(s.width/2+(s.ring?6:3.55))*side
      // Keep openings towards the water on the riverside promenade.
      if(s.name==='大学城外环西路'&&side===1&&i%30!==13)continue
      add(s.x+dx*i+dz*d,s.z+dz*i-dx*d,3.35+size()*1.58,false,s.ring)
    }
  }
  // Carry the spacing through the short sections of the east bend.
  // Keep the last trees behind the stop line at the ring road.
  let nextTree=4
  for(const s of segments){
    if(!s.village||s.z<junctions.villageEnd[1])continue
    const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length
    for(;nextTree<s.length;nextTree+=12){
      if(s.b==='ringNanting'&&s.length-nextTree<32)break
      for(const side of [-1,1]){
        const d=side*(s.width/2+s.verge+1.8)
        add(s.x+dx*nextTree-dz*d,s.z+dz*nextTree+dx*d,3+villageTrees(),true,true)
      }
    }
    nextTree-=s.length
  }
  for(const [x,z] of [[1231,1132],[1232,1141],[1230,1153],[1228,1164],[1171,1140],[1176,1150],[1180,1162]])add(x,z,5.6,true)
  // The forest inside the south bend extends to the inlet.
  const forest=randomSource(731)
  for(let z=978;z<1175;z+=8.1)for(let x=826;x<1100;x+=8.1)
    add(x+forest()*4,z+forest()*4,4.2+forest()*2.1)
  // Break up the edge of the two lawns without planting on the west stage.
  for(const x of [810,822,831])for(let z=467;z<600;z+=10.1)
    add(x,z+2*Math.sin(x+z),5.6)
  for(const x of [854,868,880,895,911,924]){
    add(x,466,5.3)
    add(x+4,596,5.2)
  }
  // Leave two small lawns in the southern woods and keep the narrow
  // paths legible between crowns, even from the north-up atlas.
  const parkRandom=randomSource(703)
  for(let z=-71;z<358;z+=9.2)for(let x=487;x<804;x+=9.2){
    const u=x+parkRandom()*6,v=z+parkRandom()*6
    if(!inside(u,v,parkOutline)||Math.hypot(u-610,v-221)<22||Math.hypot(u-695,v-184)<31)continue
    add(u,v,3.6+parkRandom()*2.2,true)
  }
  for(const side of [-1,1]){
    for(let z=418;z<=450;z+=8)add(626+side*12,z+side,(side>0?3.1:4.7)+.5*Math.sin(z),true)
  }
  for(let i=0;i<13800;i++)add(rnd()*1810,rnd()*1226,3.3+rnd()*5.2)
  // Keep the bridge ramps open while shading both verges of the ring road.
  for(let x=524;x<700;x+=6.6){
    const {z}=deckAt(x)
    add(x,z-17.2,3.3+.6*Math.cos(x),true,true,true)
    add(x,z+17.5,4.1+.55*Math.sin(x),true,true,true)
  }
  // Trees between B and C occupy the verges, clear of the road and the
  // staggered stair landings. Two crowns frame the pool-facing baseline.
  for(const [i,z] of [619,624,630,635,652,657,662,667,672,683,688,694,699].entries()){
    register(675.15,z,3.45+.52*Math.cos(i*2.5),true)
    if(z<695&&z!==667)register(668.82,z+1.4,2.8+.7*Math.sin(i*1.8),true)
  }
  for(const x of [608,646])register(x,623,2.45,true)
  for(let z=622;z<698;z+=6.9){
    if(Math.abs(z-660)>5&&Math.abs(z-cBank.gates.westPool)>6)register(582,z,4.7+.43*Math.sin(z),true)
    if(Math.abs(z-677)>5)register(782,z,4.65+.59*Math.cos(z),true)
  }
  for(let x=590;x<662;x+=7)if(Math.abs(x-627)>5)register(x,704,4.2+.45*Math.cos(x),true)
  // A narrow belt between the waterfront brick path and the west pavement.
  // Stop before the undercroft and keep the curb free of trunks.
  for(let z=884;z<=968;z+=7)
    register(lakeDrive.x-9.9+.37*Math.cos(z*.27),z,2.8+.53*Math.sin(z*.64),true)
  const all=new T.Group();scene.add(all)
  const bark=new T.MeshLambertMaterial({color:'#74685a'})
  const shadow=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
  const leaves=new T.MeshLambertMaterial({vertexColors:true})
  const crown=new T.IcosahedronGeometry(1,0)
  const pos=crown.getAttribute('position'),colors=[]
  for(let i=0;i<pos.count;i++){
    const v=.7+pos.getY(i)*.26
    colors.push(v,v,v*.92)
  }
  crown.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const trunk=new T.CylinderGeometry(.16,.32,1,6),disc=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
  const tint=['#61984f','#619a60','#588849','#7da85b','#689749','#85a94d','#43875d','#9ab858']
  const obj=new T.Object3D(),col=new T.Color()
  function stamp(mesh,i,x,y,z,w,h,d,angle){
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.y=angle;obj.updateMatrix()
    mesh.setMatrixAt(i,obj.matrix)
  }
  const sectors=new Map(),grove=[],cultureTrees=[],eastTrees=[...courtyardTrees]
  const detailed=new T.Group(),distant=new T.Group()
  all.add(detailed,distant)
  // Reserve the more elaborate branching canopies for the view corridors
  // at the front entrance, the lake footbridge and the curved east wing.
  const diningTrees=[],westTrees=[],gateTrees=[]
  const arcadeTrees=[[89.78,265.42,6.36,0xe6efab],[84,261.9,7.2,0xe6f192],[74,260.6,6.84,0xd0edba]]
  for(const [x,z,h,tint] of arcadeTrees){
    register(x,z,2.5,false,tint,true)
    westTrees.push({x,z,h,tint})
  }
  for(const p of points){
    const [x,z,r,roadside,tint]=p
    // Keep the grove behind the northeast guardroom detailed at street level.
    if(!roadside&&Math.hypot(x-junctions.eastEntry[0],z-junctions.eastEntry[1])<38){
      gateTrees.push({x,z,tint,h:5.3+r*1.57,y:0})
      continue
    }
    // Broadleaf trees follow the canal bend and both sides of the lane
    // between West 10–12 and West 13–16. Keep the same trunk positions.
    if(!roadside&&(x<235&&z<305||Math.abs(x-407)<26&&Math.abs(z-257.4)<1)){
      const verge=x>128&&x<145&&z>130&&z<246
      westTrees.push({x,z,h:verge?12.4+Math.sin(z):5.8+1.59*r})
      continue
    }
    if(x>775&&x<910&&z>241&&z<348&&!roadside){
      diningTrees.push({x,z,h:Math.min(12,4.5+r*1.18),y:0})
      continue
    }
    if(roadside||x>=1370&&x<1480&&z>323&&z<=443||x>=1370&&x<1515&&z>443&&z<649||Math.hypot(x-stadium.x,z-stadium.z)<135||x>510&&x<694&&z>385&&z<461||inside(x,z,parkOutline)||x>780&&x<1000&&z<235||x>348&&x<455&&z>600&&z<745||x>918&&x<1370&&z>239&&z<930||x>797&&x<1078&&z>638&&z<1000||
       x>454&&x<995&&z>597&&z<802){
      eastTrees.push({x,z,tint,h:5.3+r*1.57,y:crossingHeight(x,z)||hillHeight(x,z)})
      continue
    }
    if(x>655&&x<1033&&z>402&&z<638){
      cultureTrees.push({x,z,h:6.6+r*1.48})
      continue
    }
    // Use the same open crowns as the pavilion along the forest-side walk.
    if(x<1040&&z>1000&&onPromenade(x,z,10)){
      grove.push({x,z,h:4.4+r*1.28})
      continue
    }
    if(x>1150&&x<1399&&z>1060&&z<1210||x>1040&&x<1180&&z>1000&&z<1105||x>1078&&x<1180&&z>926&&z<1094||
      x>1325&&x<1399&&z>1028&&z<=1060){
      grove.push({x,z,h:5.6+r*1.8})
      continue
    }
    const key=Math.floor(p[0]/220)+12*Math.floor(p[1]/220)
    if(!sectors.has(key))sectors.set(key,[])
    sectors.get(key).push([x,z,r])
  }
  const prepareShore=buildGrove(all,grove,{flightLod:true})
  buildGrove(detailed,cultureTrees)
  const inner=new T.Group(),farTrees=new T.Group()
  all.add(inner,farTrees)
  eastTrees.push(...diningTrees,...westTrees,...gateTrees)
  eastTrees.push(...plantRingMedian(all,perimeter))
  const prepareGroves=buildGrove(inner,eastTrees,{flightLod:true,planting:{spires,shrubs:parkShrubs()}})
  // At atlas scale one tree covers only a few pixels. Share the same
  // positions and trunk collisions with a low-polygon crown at that scale.
  const simple=cultureTrees.map(({x,z,h})=>[x,z,(h-6.6)/1.48])
  const lowEast=eastTrees.map(({x,z,h,y,median})=>[x,z,median?h*.32:Math.max(2.8,(h-5.3)/1.57),y])
  for(const pts of [...sectors.values(),simple,lowEast]){
    const n=pts.length,wood=new T.InstancedMesh(trunk,bark,n),crowns=new T.InstancedMesh(crown,leaves,n*3),shades=new T.InstancedMesh(disc,shadow,n)
    pts.forEach(([x,z,r,y=crossingHeight(x,z)],i)=>{
      const h=3.5+r*.89+rnd()*1.8
      stamp(wood,i,x,y+h/2,z,r*.18,h,r*.18,0)
      stamp(shades,i,x+1.8,y+.085,z-1.8,r*3,1,r*2.6,0)
      const color=tint[Math.floor(rnd()*tint.length)]
      for(let j=0;j<3;j++){
        stamp(crowns,i*3+j,x+(j-1)*r*.43,y+h+(!j?0:j===1?r*.41:-.43),z+(j===1?-.25:.18)*r,r*.93,r*.78,r,4*rnd())
        crowns.setColorAt(i*3+j,col.set(color).multiplyScalar(j===1?1.22:.94))
      }
    })
    const group=pts===simple?distant:pts===lowEast?farTrees:all
    group.add(wood,crowns,shades)
  }
  function prepare(view){
    prepareShore(view)
    prepareGroves(view)
    detailed.visible=view.aerial?view.zone==='courtWall'||!!view.culture||(!view.local&&view.fov<6):
      Math.hypot(view.x-843,view.z-527)<452
    distant.visible=!detailed.visible
    inner.visible=view.aerial?!!view.culture||!!view.zone||(!view.local&&view.fov<6):
      view.x<495&&view.z<350||onRingRoad(view.x,view.z,-55)||Math.hypot(view.x-stadium.x,view.z-stadium.z)<160||view.x>450&&view.x<815&&view.z<405||view.x>770&&view.x<1048&&view.z<248||
      Math.hypot(view.x-1138,view.z-618)<441||view.x>335&&view.x<=830&&view.z>=530&&view.z<900
    farTrees.visible=!inner.visible
  }
  return {prepare,blocked(x,z,r){
    const k=cell(x,z)
    for(let a=-1;a<=1;a++)for(let b=-150;b<=150;b+=150){
      const pts=grid.get(k+a+b)
      if(pts?.some(([u,v,t])=>(u-x)**2+(v-z)**2<(r+t*.052)**2))return true
    }
    return false
  }}
}
