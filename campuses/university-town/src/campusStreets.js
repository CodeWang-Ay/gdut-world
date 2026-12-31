import {buildCampusFence} from './campusFence.js'
import {buildNantingGate} from './nantingGate.js'
import {parkBank,parkHeight,plaza} from './gymPark.js'
import {parkPaths,parkBridge,crestWalk} from './parkPlan.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {crossingHeight} from './eastGrade.js'
import {paint,grain,boxKit,randomSource} from './materials.js'
import {segments,nearestLane} from './campusPlan.js'
import {courtLaneX,techRoad,techPass,teachingNodes} from './teachingRoads.js'
import {hallKit} from './campusHallKit.js'
import {buildSportsJunctions} from './sportsJunctions.js'
import {forkSign} from './sportsPlan.js'
import {lakeDrive} from './crossingPlan.js'
import {streetEnds} from './streetJunctions.js'
import {buildStreetCorners,paintHeight} from './streetCorners.js'
import {stepWest} from './southPlazaGrid.js'
import {buildEastMouth,eastMouthSpan} from './eastMouth.js'
import {paintLakeDrive} from './crossingPaint.js'
import {crossingSurface,registerCrossingSlabs} from './crossingSurface.js'
import {registerValleyPaving} from './valleyPaving.js'

function sportsFork(group){
  const k=hallKit(group,'体育区 · 林间岔口',0,0)
  const {x,z,yaw}=forkSign
  for(const s of [-1,1]){
    const a=x+s*1.16*Math.cos(yaw),b=z-s*1.16*Math.sin(yaw)
    k.cyl(0x486464,a,1.68,b,.135,3.25,.135)
    k.cyl(0xa5a298,a,.34,b,.29,.67,.29)
  }
  for(const [y,west,east] of [[2.91,'↖  图书馆 · 工大创谷','B 区 · C 区  ↗'],[2.13,'↖  A 区 · 南田径场','A 区 · 南田径场  ↗']]){
    k.box(0xc5c9bf,x,y,z,3.58,.745,.189,yaw)
    for(const [angle,label] of [[yaw,west],[yaw+Math.PI,east]]){
      k.sign(x+.098*Math.sin(angle),y,z+.098*Math.cos(angle),3.5,.68,angle,label,'','#175d53','#fff8e6')
    }
  }
  k.finish()
}

// A sign on the right of each carriageway. Face the driver and keep the
// support behind the kerb, including where the loop turns along the river.
function ringSigns(group){
  const k=hallKit(group,'环校路网 · 道路指引',0,0)
  const directions={
    ringSouthGate:['广美路','南门'],outerSE:['南门','广工一路'],
    ringBank:['外环西路','教学区东门'],eastAvenueNorth:['教学区东门','中环西路'],
    ringNE:['中环西路','内环西路'],innerWest:['广工一路','国医东路'],
    kanglingMid:['国医东路','广美路'],parkWest:['康陵路','中环西路'],
    villageSouth:['中环西路','外环西路'],cricketExit:['西北门','广美路']
  }
  for(const s of segments){
    const village=s.a==='villageApproach'
    const turn=s.a==='outerPool'?'南亭村大街  →':s.a==='ringNanting'?'←  南亭村大街':null
    if(!village&&!turn&&(!s.ring||!directions[s.a]))continue
    const dx=(s.u-s.x)/s.length,dz=(s.v-s.z)/s.length
    for(const side of village||turn?[s.a==='ringNanting'?-1:1]:[1,-1]){
      const t=Math.min(s.length*.53,36),offset=side*(s.width/2+2.25)
      const x=s.x+dx*t-dz*offset,z=s.z+dz*t+dx*offset
      const yaw=Math.atan2(-dx*side,-dz*side)
      k.cyl(0x52636a,x,1.73,z,.17,3.42,.17)
      k.cyl(0xabb3af,x,.32,z,.38,.64,.38)
      k.box(0xe9eae2,x,3.46,z,4.95,1.21,.14,yaw)
      const subtitle=village?'←  南门　　　广美路  →':turn??'↑  '+directions[s.a][side>0?0:1]
      k.sign(x+.08*Math.sin(yaw),3.46,z+.08*Math.cos(yaw),4.84,1.1,yaw,
        village?'大学城外环西路':s.name,subtitle,'#146394','#fffdf5')
    }
  }
  k.finish()
}

// Thin details are drawn only at street scale, where camera depth precision
// is high enough to separate paint, paving and curbs.
export function streets(scene,paving){
  const local=new T.Group();scene.add(local)
  const {box,done}=boxKit(local)
  const rnd=randomSource(159)
  const tile=paint(512,256,(c,w,h)=>{
    c.fillStyle='#999487';c.fillRect(0,0,w,h)
    for(let j=0;j<8;j++)for(let k=-1;k<8;k++){
      const x=(k+.5*(j%2))*64,y=j*32
      c.fillStyle=['#ccbfb1','#cbbfae','#c6bcb1','#c6b9a7'][Math.floor(rnd()*4)]
      c.fillRect(x+1,y+1,62,30)
    }
    grain(c,w,h,rnd,19)
  })
  const pavement=new T.MeshBasicMaterial({map:tile})
  const paintLine=new T.MeshBasicMaterial({color:'#f7f4e4'})
  const yellow=new T.MeshBasicMaterial({color:'#f5c967'})
  const curb=new T.MeshBasicMaterial({color:'#bdb9aa'})
  const wall=new T.MeshBasicMaterial({color:'#8d8d7c'})
  const asphalt=new T.MeshBasicMaterial({color:'#738089'})
  // Curved segments are merged directly into meshes, bypassing boxKit's
  // colour conversion. Their materials must also compile in lake reflections.
  const rail=new T.MeshLambertMaterial({color:'#436c6c'})
  const post=new T.MeshLambertMaterial({color:'#a6b5aa'})
  const graded=new Map()
  // Long paint stripes, kerbs and tiled paths can span a crest or sloping
  // side street. Drape each strip over the terrain, preserving its UVs.
  function streetBox(material,x,y,z,w,h,d,angle,cut){
    if(material===pavement||material===curb)paving?.add(x,z,w,d,y+h/2,angle)
    const radius=(w+d)/2
    const bank=x+radius>parkBank.west&&x-radius<parkBank.east&&z+radius>parkBank.north&&z-radius<parkBank.south
    const engineering=x+radius>courtLaneX-47&&x-radius<courtLaneX+47&&z+radius>628&&z-radius<997
    const eastGrade=x+radius>=858&&x-radius<=1060&&z+radius>=171&&z-radius<=362
    const onSlope=(bank||engineering||eastGrade)&&!cut?.perimeter
    if(!cut&&!onSlope)return box(material,x,y,z,w,h,d,angle)
    const marking=material===paintLine||material===yellow
    const density=marking&&eastGrade?3:1
    const g=onSlope?new T.BoxGeometry(w,h,d,Math.ceil(w*density),1,Math.ceil(d*density)):new T.BoxGeometry(w,h,d)
    const pos=g.attributes.position
    if(cut)for(let i=0;i<pos.count;i++){
      const u=pos.getX(i)
      const slope=cut.left+(cut.right-cut.left)*(.5+u/w)
      pos.setX(i,u+slope*pos.getZ(i))
    }
    g.rotateY(angle).translate(x,y,z)
    if(onSlope){
      const height=bank?parkHeight:eastGrade?paintHeight:crossingHeight
      for(let i=0;i<pos.count;i++)
        pos.setY(i,pos.getY(i)+height(pos.getX(i),pos.getZ(i)))
    }
    if(bank||cut)g.computeVertexNormals()
    if(!graded.has(material))graded.set(material,[])
    graded.get(material).push(g)
  }
  // A fine paving texture at eye level uses the same centre lines as the
  // atlas. Trim the last slabs at the kerbs and leave the timber deck bare.
  const parkTile=new T.MeshLambertMaterial({map:tile,color:0xfff5df})
  for(const path of parkPaths)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i]
    if(x===parkBridge.x&&u===parkBridge.x)continue
    const main=path===crestWalk
    if(main&&i===1)continue
    const length=Math.hypot(u-x,v-z),n=Math.ceil(length/4)
    const yaw=Math.atan2(z-v,u-x)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,a=x+(u-x)*t,b=z+(v-z)*t
      const road=nearestLane(a,b)
      if(road.d<road.s.width/2+1.8)continue
      if(a>plaza.west&&a<plaza.east&&b>plaza.north&&b<plaza.south)continue
      const width=main?4.45:2.66
      paving?.add(a,b,length/n,width,.019,yaw)
      if(!main)streetBox(parkTile,a,.008,b,length/n,.022,width,yaw)
    }
  }
  sportsFork(local)
  ringSigns(local)
  buildNantingGate(scene)
  if(paving)registerValleyPaving(paving)
  const avenue=crossingSurface(paintLakeDrive,lakeDrive.slabs,lakeDrive.tables,lakeDrive.bounds)
  avenue.name='创新大道 · 综合楼梯前减速带'
  avenue.position.set(lakeDrive.x,0,lakeDrive.z)
  // Keep this atlas visible from the air, like the two 挑战路 junctions.
  scene.add(avenue)
  if(paving)registerCrossingSlabs(paving,lakeDrive.slabs,lakeDrive.x,lakeDrive.z)
  const streetMaterials={pavement,curb,paintLine,yellow}
  buildStreetCorners(local,streetMaterials,paving)
  buildSportsJunctions(local,streetMaterials,paving)
  buildEastMouth(scene,streetMaterials,paving)
  for(const [index,s] of segments.entries()){
    if(s.x===lakeDrive.x&&s.u===s.x&&s.z>=lakeDrive.z&&s.v<=lakeDrive.z+lakeDrive.length)continue
    const {length:l,width,verge}=s
    const ends=streetEnds(s)
    const start=s.a==='n10'?eastMouthSpan:ends.start
    const end=s.b==='n10'?eastMouthSpan:ends.end
    const span=l-start-end,mid=start+span/2
    const dx=(s.u-s.x)/l,dz=(s.v-s.z)/l,angle=Math.atan2(-dz,dx)
    // Meet the next strip on the angle bisector. Otherwise each bend leaves
    // a triangular gap in the outer pavement and a doubled inner stripe.
    const curved=s.name===techRoad||s.name===techPass||
      s.name==='创新大道'&&s.z>=teachingNodes.collegeStair[1]&&s.z<teachingNodes.drive[1]
    const mitre=(other,entry)=>{
      // The custom speed-table pavement ends on a straight east-west edge.
      if(entry&&s.a==='collegeStair')return -dx/dz
      if(!other||other.name!==s.name||other.frontage||other.perimeter)return 0
      if(entry?other.b!==s.a||other.end:other.a!==s.b||other.start)return 0
      const slope=Math.tan((Math.atan2(other.z-other.v,other.u-other.x)-angle)/2)
      if(curved||s.a==='eastEntry'||s.b==='eastEntry')return slope
      // Consecutive ordinary road pieces meet at the same angle bisector.
      return !s.ring&&other.width===width&&other.verge===verge&&Math.abs(slope)<.4?slope:0
    }
    const entry=s.perimeter?s.entry:!start?mitre(segments[index-1],true):0
    const exit=s.perimeter?s.exit:!end?mitre(segments[index+1],false):0
    const part=(m,t,o,w,d,y,h)=>{
      let cut
      if(entry||exit){
        const slope=(exit-entry)/l
        const left=s.perimeter?entry+slope*(t-w/2):t-w/2<=start+.01?entry:0
        const right=s.perimeter?entry+slope*(t+w/2):t+w/2>=l-end-.01?exit:0
        if(left||right){
          cut={left,right,perimeter:s.perimeter}
          t+=o*(left+right)/2
          w+=o*(right-left)
        }
      }
      streetBox(m,s.x+dx*t-dz*o,y,s.z+dz*t+dx*o,w,h,d,angle,cut)
    }
    // Keep paint close to the asphalt so the tyre silhouette stays round.
    const stripe=(material,t,o,w,d)=>part(material,t,o,w,d,.003,.002)
    // The underpass has its own kerbs and cycle lanes.
    if(s.frontage||span<.3||s.a==='n10'&&s.b==='under')continue
    // Keep the entire crossing on the tangent. Reserve a gap to the
    // centre dashes and skip short connectors between adjacent junctions.
    const zebra=(corner,t,sign)=>{
      if(!corner||span<11||width<6||l<32)return 0
      // The staggered crossing at the flower bridge runs up to the
      // entrance of the covered roadway, before its straight section.
      const portal=s.b==='drive'&&s.a==='qEnd'&&sign<0
      if(portal)t=s.x-stepWest+1.65
      const count=Math.round((width-1.4)/.62),pitch=(width-1.4)/count
      for(let i=0;i<count;i++)
        stripe(paintLine,t+sign*1.65,(i-(count-1)/2)*pitch,2.55,.47*pitch)
      stripe(paintLine,t+sign*3.26,0,.16,width-1.04)
      return portal?0:3.4
    }
    const from=start+zebra(ends.first,start,1),to=l-end-zebra(ends.last,l-end,-1)
    if(s.name==='大学城外环西路'){
      // The pedestrian railing follows the river edge of the pavement,
      // continuing across the south gate junction on the opposite bank.
      const edge=-width/2-verge+.16
      for(const y of [.48,.96])part(rail,l/2,edge,l,.09,y,.09)
      const count=Math.ceil(l/4.5)
      for(let j=0;j<count;j++)part(post,l*j/count,edge,.145,.145,.54,1.08)
    }
    for(const side of [-1,1]){
      const k=side*width/2
      if(!s.perimeter)stripe(paintLine,mid,k-side*.52,span,.13)
      if(s.a==='clinicParking')continue // Parked cars back directly into the aisle.
      // Build in short sections to keep joints and kerbs to scale.
      // The palm walk has its own continuous paving and kerb in all views.
      if(s.name!=='挑战路'){
        // Between the west kerb and the north room wall only 65 cm remain.
        const walk=side>0&&s.a==='collegeNorth'?.65:verge
        const n=Math.ceil(span/5),step=span/n
        for(let j=0;j<n;j++){
          const t=start+step*(j+.5)
          part(pavement,t,k+side*(walk+.22)/2,step,walk-.22,.046,.086)
          part(curb,t,k+side*.116,step-.018,.265,.06,.112)
        }
      }
      if(!s.perimeter&&l>55&&width>=7)for(const t of [!ends.first&&start===s.start&&start>6&&start+.4,!ends.last&&end===s.end&&end>6&&l-end-.4]){
        if(t)for(let k=.46;k<width/2-.32;k+=.94)stripe(paintLine,t,side*k,2.73,.425)
      }
    }
    if(s.perimeter)continue
    // The northeast post paints its own centreline up to the zebra crossing.
    if(s.a==='eastEntry'||s.b==='eastEntry'||s.a==='northeastApron')continue
    if(s.divided){
      for(const side of [-1,1]){
        stripe(paintLine,mid,side*1.24,span,.12)
        for(let t=start+3;t<l-end-1.5;t+=6)for(const d of [4.4,7.5])
          stripe(paintLine,t,side*d,2.85,.15)
      }
    }else if(width>=12)stripe(yellow,mid,0,span,.14)
    else if(width>=7)for(let t=from+3;t<to-1.5;t+=6){
      if(s.a==='qCross'&&(Math.abs(s.z+t-675)<4||Math.abs(s.z+t-696)<2.5))continue
      stripe(paintLine,t,0,2.72,.15)
    }
    if(l>76){
      for(const d of [18,l-18]){
        if(d<from+.6||d>to-.6)continue
        const o=(d<l/2?1:-1)*width*.247
        part(wall,d,o,1.02,.68,.048,.013)
        for(let k=-2;k<=2;k++)part(asphalt,d+k*.175,o,.11,.62,.06,.01)
      }
    }
  }
  for(const [material,parts] of graded){
    const mesh=new T.Mesh(mergeGeometries(parts),material)
    mesh.name=material===parkTile?'公园 · 坡地步道':'校园道路 · 路缘与标线'
    local.add(mesh)
  }
  buildCampusFence(scene)
  done()
  return local
}
