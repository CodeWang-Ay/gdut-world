import * as T from 'three'
import {buildWestGarden} from './westGarden.js'
import {parkingObstacles} from './campusHallKit.js'
import {buildProps} from './props.js'
import {buildPerimeter} from './eastPerimeter.js'
import {buildAcrossRoad} from './acrossRoad.js'
import {buildDormBlocks} from './eastBlocks.js'
import {buildGrove,buildTrees} from './trees.js'
import {randomSource,boxKit,stone,grain,paint} from './materials.js'
import {ROAD_Z,LANE_X,EXIT_Z,CANTEEN_Z} from './eastPaths.js'
import {kfcSteps,lowerStepPoint} from './canteenPlan.js'
import {extendLink} from './eastLink.js'
import {placard} from './staircase.js'

// The street connects the east gate and the shopping centre.
export function buildStreet(group,campus=false) {
  const {box:b,line,done}=boxKit(group)
  const rng=randomSource(532)
  const trees=[],shrubs=[],lamps=[],bikes=[],benches=[],colliders=[]
  const tile=stone('#cecac0',12,.13)
  // Plain asphalt between a narrow red path and the paved canteen forecourt.
  // This stretch has neither a centre line nor a crossing.
  const asphalt=paint(1024,1024,(ctx,w,h)=>{
    ctx.fillStyle='#777d81';ctx.fillRect(0,0,w,h)
    for(let i=0;i<240;i++){
      const x=rng()*w,y=rng()*h,r=8+58*rng()
      const g=ctx.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,i%2?'#39445319':'#dee4e418');g.addColorStop(1,'#80858a00')
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
    }
    grain(ctx,w,h,rng,65)
  })
  function pavers(hue){
    return paint(768,768,(c,w,h)=>{
      c.fillStyle='#77655e';c.fillRect(0,0,w,h)
      for(let row=0;row<24;row++)for(let col=-1;col<12;col++){
        const x=col*64+(row%2)*32,y=row*32
        c.fillStyle=hue;c.fillRect(x+.6,y+.6,63,31)
        c.fillStyle='rgba(57,46,33,'+rng()*.113+')';c.fillRect(x+.6,y+.6,63,31)
        c.fillStyle='#fff0dd43';c.fillRect(x+1,y+1,62,1.3)
      }
      grain(c,w,h,rng,23)
    })
  }
  const paving=[]
  function surface(tex,x,z,w,d,y,unit) {
    if(campus)paving.push({x,z,w,d,y})
    const map=tex.clone()
    map.repeat.set(w/unit,d/unit)
    map.needsUpdate=true
    const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map}))
    m.position.set(x,y,z);m.receiveShadow=true;group.add(m)
  }
  const grove=[]
  // The campus owns the surrounding streets. Reuse the detailed frontage
  // between the two junctions without laying asphalt over the cross streets.
  // Keep the bricks below the first 15 cm tread and the separate KFC bay.
  const roadY=campus?.016:-.002,walkY=campus?.095:0
  const mid=-.75,span=83.1,halfRoad=4.5,kerbWidth=.2,kerbY=roadY+.10
  if(campus){
    surface(asphalt,-1.35,ROAD_Z,span+1.2,2*halfRoad,roadY,5.4)
  }else{
    buildPerimeter(group,grove,tile,asphalt)
    extendLink(group)
    surface(asphalt,-32.25,ROAD_Z,144.5,9,roadY,5.4)
    surface(asphalt,-46,39,8,278,-.014,5.4)
    surface(asphalt,LANE_X,79.675,9.4,178.65,-.009,5.4)
  }
  function walk(side,colour,end,unit){
    const edge=ROAD_Z+side*(halfRoad+kerbWidth-.015)
    const z=(edge+end)/2,d=Math.abs(end-edge)
    surface(pavers(colour),mid,z,span,d,walkY,unit)
    // Close the exposed returns where the raised walk meets the cross streets.
    for(const s of [-1,1])b('#a69b90',mid+s*(span/2-.025),walkY/2-.002,z,.05,walkY,d)
    b('#a69b90',mid,walkY/2-.002,end-side*.025,span,walkY,.05)
  }
  if(campus){
    walk(1,'#b67e6e',0,3.08)
    walk(-1,'#b69a8c',-24.09,3.14)
  }else{
    surface(pavers('#b67e6e'),mid,-3.51,span,3.13,.004,3.08)
    surface(pavers('#b69a8c'),mid,-19.19,span,9.8,-.007,3.14)
  }
  if(!campus)surface(tile,40.19,83,1.26,166,-.01,4.17)
  if(!campus)surface(pavers('#bb977e'),52.23,82,4.05,164,-.013,3.14)
  for(const side of [-1,1]){
    const z=ROAD_Z+side*(campus?halfRoad+kerbWidth/2:4.54)
    const length=span/68
    if(campus){
      // One continuous contact surface across the narrow mortar joints.
      paving.push({x:mid,z,w:span,d:kerbWidth,y:kerbY})
      b('#79776e',mid,(kerbY-.009)/2,z,span,kerbY-.009,kerbWidth-.008)
    }
    for(let i=0;i<68;i++){
      const x=campus?mid-span/2+(i+.5)*length:-41.35+i*1.216
      if(campus){
        b(i%4===2?'#aaa89f':'#b5b2a9',x,(kerbY-.014)/2,z,length-.01,kerbY-.014,kerbWidth)
        b(i%4===2?'#c4c1b8':'#d0ccc1',x,kerbY-.007,z+side*.004,length-.01,.014,kerbWidth-.008)
      }else b(i%4===2?'#b7b3ac':'#c8c4b9',x,.024,z,1.205,.068,.18)
      if(i%6===1){
        const drain=z-side*.25
        b('#4a4a47',x,roadY-.002,drain,.66,.012,.258)
        for(let j=0;j<9;j++)b('#908e86',x-.289+j*.072,roadY+.006,drain,.024,.008,.245)
      }
    }
    if(!campus)for(let j=0;j<106;j++){
      const z=-4.51+j*1.54
      b('#c5bfb0',LANE_X+side*4.67,.011,z,.18,.055,1.529)
    }
  }
  // Recessed manhole covers, cast-iron gratings and small pavement joints.
  for(const [x,z] of [[7.3,-8.3],[-21,-11.2],[44.1,5],[46.6,25.9]]){
    const y=campus&&z<0?roadY:0
    line('#454c50',[x,y-.02,z],[x,y+.005,z],.348)
    line('#636b6f',[x,y+.005,z],[x,y+.008,z],.317)
    for(let j=-3;j<=3;j++)b('#555e61',x,y+.01,z+j*.068,Math.sqrt(.07-j*j*.0045)*2,.004,.016)
  }
  const white='#e3e1d8',steel='#828b88'
  // Tree pits leave a continuous footway and open access to the broad stairs.
  function streetTree(x,z,h,pale){
    b('#675c48',x,walkY-.008,z,1.34,.03,1.04)
    for(const s of [-1,1]){
      b('#a99f90',x,walkY+.012,z+s*.565,1.52,.036,.092)
      b('#a99f90',x+s*.714,walkY+.012,z,.092,.036,1.04)
    }
    trees.push({x,y:walkY,z,h,whitewash:true,pale})
  }
  for(const x of [12.4,6.1,-.8,-7.45,-14.4,-21.6,-28.8,-35.3,19.3,26,32.2])
    streetTree(x,-2.4,10.6+rng()*2.3,false)
  for(const x of [-6.6,-14.8,-25.35,-31.5,-38,8.4,30.9,36.8])
    streetTree(x,-15.29,(x===-25.35?5.6:11.6)+rng()*2.42,true)
  for(const x of [-26.2,-11.9,27.9,34.1]){
    const z=-14.6
    line(white,[x,0,z],[x,6.78,z],.073)
    line(white,[x,6.73,z],[x,7.03,z+1.46],.049)
    line(steel,[x,0,z],[x,.43,z],.128)
    b('#858786',x,7.02,z+1.58,.36,.093,.883)
    b('#fff6cf',x,6.958,z+1.58,.328,.036,.79)
    b('#b16c52',x,3.81,z-.528,.048,1.76,.857)
    for(const s of [-1,1]){
      b(steel,x,3.81+s*.92,z-.539,.058,.046,1.012)
      placard(group,'广 工',x+s*.037,3.81,z-.527,.832,1.732,'#ab4835','#ffe1b0',s*Math.PI/2)
    }
    colliders.push([x-.12,x+.12,z-.12,z+.12])
  }
  for(const x of [-31.2,9.3,29.7]){
    line(white,[x,0,-4.82],[x,2.73,-4.82],.036)
    b(steel,x,2.33,-4.82,.064,.72,.49)
    colliders.push([x-.07,x+.07,-4.896,-4.74])
  }
  // Keep the east row between the two tree pits. The parked model's origin
  // is at tyre contact, so the frame and its contact shadows rise together.
  for(const [x,z,count] of [[-19,-1.29,4],[campus?21.6:24.2,-1.25,5],[10.9,-16.47,6],[-35.7,-16.4,4]]){
    for(let i=0;i<count;i++)bikes.push({x:x+i*.77,y:walkY,z:z+rng()*.168,yaw:1+rng()*.31,blue:rng()>.36})
  }
  const bikeObstacle=parkingObstacles(group,'bike',colliders)
  benches.push({x:-26,y:walkY,z:-1.06,yaw:0},{x:29.2,y:walkY,z:-16.98,yaw:Math.PI})
  if(campus){
    const west=new T.Group(),gardenTrees=[]
    west.position.x=-13
    group.add(west)
    const garden=buildWestGarden(west,gardenTrees)
    buildTrees(west,gardenTrees)
    for(const {x,z} of gardenTrees)colliders.push([x-13.32,x-12.68,z-.32,z+.32])
    // Face the tiled wall, leaving the full width of the approach to the steps.
    const parking=randomSource(834),[start]=lowerStepPoint(kfcSteps.low.foot,0)
    for(let i=0;i<9;i++){
      bikes.push({x:start+.69+i*.78,y:kfcSteps.paving,z:CANTEEN_Z+kfcSteps.back+1.14+parking()*.22,
        yaw:1.23+parking()*.28,blue:i===2||i===7})
    }
    // Trees in the kitchen setbacks.
    for(const [x,z,h] of [[10,-63,12],[17,-57,14],[24,-52,12],[30,-46,13],[33,-35,11],[34,-25,12]])
      trees.push({x,z,h})
    // The hedge widens along the diagonal return. Keep its yellow-green
    // tips level over the darker foliage, clear of the parked front wheels.
    function hedge(x,localZ,h,top,tint){
      const z=CANTEEN_Z+localZ,r=h*.68
      shrubs.push({x,z,h,tint:0x547724},{x,z,y:top-h,h,tint})
      colliders.push([x-r,x+r,z-r,z+r])
    }
    for(let i=0;i<15;i++){
      const t=i/14,x=25.35+4.95*t,z=.83-4.13*t,h=.46+.14*t
      hedge(x,z,h,.84,i%3?0xb8d63d:0xa8c934)
      if(i>=3)hedge(x,z+.24+.7*t,h,.84,0x9ec530)
    }
    for(let i=0;i<3;i++)hedge(30.68,-4.34-i*1.17,.61,1.16,0x396734)
    for(const {x,z} of bikes)bikeObstacle([x-.32,x+.32,z-.79,z+.79])
    for(const item of [...benches,...trees]){
      const {x,z}=item,w=benches.includes(item)?1.03:.32,d=.34
      colliders.push([x-w,x+w,z-d,z+d])
    }
    // Set trunks back from the path to the bike store and the east stair.
    const courtyardSeeds=[562,548,548,567,621,567,597,546]
    courtyardSeeds.forEach((seed,i)=>{
      const x=-32+i*8.6,z=EXIT_Z-4.5+rng()*.8
      trees.push({x,z,h:10+rng()*3,seed})
      colliders.push([x-.32,x+.32,z-.32,z+.32])
    })
    done()
    buildProps(group,{bikes,benches})
    buildTrees(group,trees,shrubs)
    return {bikes,benches,colliders,garden,paving}
  }
  for(const side of [-1,1]){
    for(let i=side>0?6:0;i<8;i++)trees.push({x:side*(37.5+rng()*2),z:-72+i*6,h:11+rng()*7})
    if(side<0)for(let i=0;i<4;i++)trees.push({x:side*(53+rng()*2),z:-77+i*6.83,h:13+rng()*6})
    for(let i=0;i<5;i++)trees.push({x:side*(4+i*6.7),z:32+rng()*2,h:11+rng()*6})
    for(let i=0;i<6;i++)trees.push({x:-49-i*6.9,z:ROAD_Z+side*5.76,h:10+rng()*5})
  }
  for(let i=0;i<11;i++)streetTree(51.28,1+i*6.44,10.8+rng()*4,true)
  lamps.push({x:50.9,z:22.9,yaw:Math.PI/2},{x:50.9,z:36.9,yaw:Math.PI/2})
  for(const {x,z} of bikes)bikeObstacle([x-.32,x+.32,z-.79,z+.79])
  for(const a of [...benches,...lamps,...trees]){
    const w=benches.includes(a)?1.03:.32
    const d=.34
    colliders.push([a.x-w,a.x+w,a.z-d,a.z+d])
  }
  // Massing follows the long parallel blocks in the supplied plan.
  const shell='#d7d0bb',teal='#659596',pane='#476276'
  function block(x,z,w,d,n){
    const h=n*3.3
    b(shell,x,h/2,z,w,h,d)
    b('#b2b09d',x,h+.26,z,w+.7,.55,d+.7)
    for(let i=0;i<n;i++) for(const s of [-1,1]){
      b(pane,x,i*3.3+1.73,z+s*(d/2),w-1.3,1.9,.1)
      b(shell,x,i*3.3+.17,z+s*(d/2+.66),w,.33,1.7)
      b(teal,x,i*3.3+.71,z+s*(d/2+1.35),w,.64,.096)
    }
    for(let px=-w/2;px<=w/2+.1;px+=4.7)b(shell,x+px,h/2,z,.26,h+.46,d+2.98)
  }
  // Parallel dormitories 7–4 and 3–1, with the west shopfront across the lane.
  buildDormBlocks(group,grove)
  buildAcrossRoad(group,grove)
  // Planting and paths on the west side of the dormitory district.
  surface(asphalt,-105,67.8,114,6.2,-.023,5.4)
  surface(asphalt,-163,54,6.5,218,-.02,5.4)
  surface(asphalt,-133,ROAD_Z,60,9,-.015,5.4)
  for(const z of [102,138]){
    surface(tile,-107.5,z+3,103,2.45,-.052,5.4)
    for(let i=0;i<15;i++)grove.push({x:-154+i*6.84,z:z-2+rng()*2,h:11+rng()*5})
  }
  for(let z=-76;z< -20;z+=7.7)for(let i=0;i<9;i++)
    grove.push({x:-154+i*7.74+rng()*3.12,z:z+rng()*5.11,h:12+rng()*6})
  for(let z=-37;z<164;z+=7.6)grove.push({x:-167.3+rng()*1.6,z,h:12+rng()*5})
  for(let i=0;i<18;i++)grove.push({x:-51.8+rng(),z:48+7.2*i,h:10+rng()*4})
  for(let i=0;i<3;i++)block(-212,-26+i*36,90.8,16,7)
  block(-62,-99,60,18,4)
  for(let i=0;i<28;i++)trees.push({x:-74-rng()*26,z:-14+i*3,h:9+rng()*8})
  for(const side of [-1,1])for(let i=0;i<9;i++)
    trees.push({x:side*(3+i*3.5),z:35+rng()*1.2,h:11+rng()*6})
  for(let i=0;i<23;i++){
    for(let j=0;j<3;j++)shrubs.push({x:54+rng()*3,z:1.5*i+j*.5,h:1+rng()*.9})
  }
  b('#dfc7a6',-64,4.5,-38,26,9,27)
  b('#b8ae9d',-64,9.1,-38,26.8,.4,27.5)
  for(const y of [2.1,6.6]){
    for(let i=0;i<8;i++){
      b('#42677a',-50.97,y,-26.48-3.13*i,.12,3.25,2.97)
      b('#526f78',-75.3+3.21*i,y,-24.46,3,3.24,.12)
    }
  }
  b('#dfd7bb',-64,4.45,-24.4,27,.74,1.23)
  b('#d8c195',-50.79,4.46,-38,.94,.71,27)
  placard(group,'生活超市',-56,4.36,-23.76,6.9,.93,'#bb4c2c','#ffffff')
  placard(group,'东 区 商 业 中 心',-50.256,4.54,-33,11,1.15,'#235c5b','#f6f1d5',Math.PI/2)
  for(let i=0;i<13;i++)grove.push({x:-84+i*6,z:-84+rng()*4,h:13+rng()*5})
  done()
  for(const {x,z} of grove){
    if(x>=-43&&x<74&&z<=46&&z>=-75)colliders.push([x-.32,x+.32,z-.32,z+.32])
  }
  buildGrove(group,grove)
  const garden=buildWestGarden(group,trees)
  buildProps(group,{bikes,benches,lamps});buildTrees(group,trees,shrubs)
  return {bikes,benches,colliders,garden}
}
