import * as T from 'three'
import {eastLanding,annexWest as right} from './academicPlan.js'
import {courtBridgeEnd,galleryY} from './hallGalleries.js'
import {secondFloor,thirdFloor} from './thirdGallery.js'
import {drivePiers} from './administrationDrive.js'
import {plazaStone} from './southPaving.js'

// Full landings face the palms on the west. Climb east along the
// exposed north flight, turn by the bridge and return beside the glass.
const stone=0xd2c5b4,cream=0xeee7da,edge=0xb1a192,steel=0x384d4f
const {north:south,join}=eastLanding
const pierZ=drivePiers[0],north=pierZ+.85,mid=(north+south)/2
const left=eastLanding.x-eastLanding.half
const west=1317.96,foot=1320.58,bend=1325.16,east=courtBridgeEnd.west-.16
const front=pierZ-.95,run=bend-foot
export const stairPiers=[west+.71,east-.71]
const roof=thirdFloor+secondFloor
const floors=[0,secondFloor,thirdFloor,roof]
export const stairCut=[[foot,north],[east,north],[east,south],[foot,south]]
const shaft={x:foot+1.35,z:south+1.07,w:2.08,d:1.86}

// The bridge stays above 求是路. Its shared landing opens to the west
// onto the switchback, with the auditorium arcade on its east side.
const start=courtBridgeEnd
const width=start.east-start.west,axis=(start.west+start.east)/2
const slopeStart=1017,slopeEnd=1047
const bridgeY=z=>galleryY+(thirdFloor-galleryY)*T.MathUtils.clamp((z-slopeStart)/(slopeEnd-slopeStart),0,1)

// Return undefined when the normal ground or plaza surface owns the point.
// Resolve stacked flights from the last foot height, including descent.
export function eastCourtHeight(x,z,h,r=.235){
  const margin=r+.06
  if(z<start.z||z>join+margin||x<west-margin||x>right+margin)return
  if(h>thirdFloor-.24&&h<=galleryY+.24&&z<south&&x>=start.west){
    const y=bridgeY(z)
    if(x<start.west+margin||x>start.east-margin||Math.abs(y-h)>.24)return null
    return y
  }
  if(z<front-margin)return
  if(x>=foot&&x<east+margin&&z>north-margin&&z<south+margin){
    if(x>east-margin||z<north+margin||z>south-margin)return null
    if(x<bend+margin&&Math.abs(z-mid)<margin)return null
    const fraction=Math.max(0,(bend-x)/run)
    for(let i=1;i<floors.length;i++){
      const base=floors[i-1],top=floors[i],half=(base+top)/2
      const y=half+((z<mid?base:top)-half)*fraction
      if(Math.abs(y-h)<=.24)return y
    }
    return null
  }
  if(x>foot-margin&&x<foot&&z>north-margin&&z<south+margin){
    if(Math.abs(z-mid)<margin||h<.24&&z>mid||h>roof-.24&&z<mid)return null
  }
  if(Math.abs(x-shaft.x)<shaft.w/2+r&&Math.abs(z-shaft.z)<shaft.d/2+r)return null
  const cap=Math.abs(h-roof)<.24
  if(!cap&&Math.abs(h-thirdFloor)>.24)return
  if(x<west+margin||x>right-margin||z<front+margin)return null
  // The upper decks are L-shaped. The return connects to the gallery
  // only on 3F, where the north bridge also has an open threshold.
  if(z<south+margin&&x>foot-margin&&(z>south-margin||z<north+margin||x>=foot)){
    if(!cap&&x>=start.west+margin&&x<=start.east-margin)return thirdFloor
    return null
  }
  if(z>join-margin&&(cap||x<left+margin))return null
  return cap?roof:thirdFloor
}

function buildLink(k,rail){
  const stations=[start.z,slopeStart,slopeEnd,south]
  const paving=[]
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i],y=bridgeY(a),h=bridgeY(b)
    const slab=(color,dy,depth,w)=>k.out(color,axis,(y+h)/2+dy,(a+b)/2,w,depth,b-a,0,0,0,h-y)
    slab(stone,-.37,.6,width)
    slab(cream,-.04,.06,width+.08)
    slab(edge,-.7,.07,width-.26)
    paving.push(new T.Shape([[start.west,a],[start.east,a],[start.east,b],[start.west,b]]
      .map(([x,z])=>new T.Vector2(x,-z))))
    for(const x of [start.west,start.east])rail(x,a,x,b,y,h)
  }
  // Carry the plaza's metre grid over each change of grade.
  const surface=k.paveShapes(paving,thirdFloor,plazaStone).geometry
  const points=surface.attributes.position
  for(let i=0;i<points.count;i++)points.setY(i,bridgeY(points.getZ(i))-thirdFloor)
  surface.computeVertexNormals()
  // Span the entire opening without dropping columns into the void or road.
  for(const z of [1022,1030,1053]){
    const y=bridgeY(z),height=y-.94-secondFloor
    k.out(cream,axis,secondFloor+height/2,z,.69,height,.74)
    k.out(edge,axis,secondFloor+.18,z,.82,.36,.87)
    k.out(stone,axis,y-.83,z,width-.12,.37,.59)
    k.solid(axis,z,.82,.87,1)
  }
  rail(start.east,south,right,south,thirdFloor)
}

function glassCore(k){
  const {x,z,w,d}=shaft
  const h=roof+.83
  const glass=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshPhongMaterial({
    color:0x3e787c,shininess:68,specular:0xb3cace,transparent:true,opacity:.56,depthWrite:false,
    side:T.DoubleSide
  }))
  glass.name='南门 · 东梯玻璃井'
  glass.position.set(x,h/2,z)
  k.group.add(glass)
  for(const side of [-1,1]){
    for(const dir of [-1,1])k.out(steel,x+side*w/2,h/2,z+dir*d/2,.106,h,.106)
    k.box(steel,x+side*w/2,h/2,z,.05,h,.053)
    k.box(steel,x,h/2,z+side*d/2,.052,h,.05)
    k.box(0x42595b,x+side*(w/2-.16),h/2,z,.078,h,.102)
  }
  for(const y of [...floors,...floors.slice(1).map(f=>f-secondFloor/2),h]){
    for(const side of [-1,1]){
      k.box(steel,x+side*w/2,y,z,.09,.11,d)
      k.box(steel,x,y,z+side*d/2,w,.11,.09)
    }
  }
  k.out(0x496869,x,h+.055,z,w+.15,.11,d+.15)
  k.out(0x507178,x,1.28,z,w-.4,2.56,d-.34)
}

export function buildEastCourtStair(k,rail){
  const {out,box}=k
  buildLink(k,rail)
  glassCore(k)
  const width=(south-north)/2,steps=15,depth=run/steps
  function slab(a,b,c,d,y,thickness){
    out(stone,(a+b)/2,y-thickness/2,(c+d)/2,b-a,thickness,d-c)
    out(cream,(a+b)/2,y-.045,(c+d)/2,b-a+.018,.066,d-c+.018)
  }
  for(let i=1;i<floors.length;i++){
    const base=floors[i-1],top=floors[i],half=(base+top)/2,rise=half-base
    slab(bend,east,north,south,half,.48)
    rail(east,north,east,south,half)
    out(edge,stairPiers[1],half-.52,(pierZ+south)/2,.52,.42,south-pierZ)
    for(const side of [-1,1]){
      const z=mid+side*width/2,outer=mid+side*width
      const y=side<0?base:top
      rail(bend,outer,east,outer,half)
      for(const v of [outer,mid+side*.045])rail(foot,v,bend,v,y,half)
      // Turn the sloped soffit to run east. Its vertical ends meet
      // the landing, with a solid outer stringer below the railing.
      const dx=(foot+bend)/2,cy=(y+half)/2
      out(stone,dx,cy-.29,z,width,.37,run,Math.PI/2,0,0,half-y)
      out(stone,dx,cy-.175,outer-side*.055,.14,.52,run,Math.PI/2,0,0,half-y)
      for(let j=0;j<steps;j++){
        const x=foot+(j+.5)*depth,t=y-side*(j+.5)*rise/steps
        out(0xc2b5a6,x,t-.115,z,depth+.004,.23,width-.02)
        box(cream,x+side*(depth-.05)/2,t+.006,z,.05,.012,width-.12)
      }
      box(0xc6a779,foot-.32,y+.01,z,.32,.02,width-.23)
    }
    if(top>=thirdFloor){
      slab(west,foot,front,south,top,.58)
      slab(west,right,south,join,top,.65)
      rail(west,front,foot,front,top)
      rail(foot,front,foot,north,top)
      rail(west,front,west,join,top)
      rail(right,south,right,join,top)
      rail(west,join,left,join,top)
    }
  }
  rail(foot,mid,foot,south,0)
  rail(foot,north,foot,mid,roof)
  rail(foot,south,start.west,south,thirdFloor)
  rail(foot,south,right,south,roof)
  rail(left,join,right,join,roof)
  for(const z of [north,south])rail(foot,z,east,z,secondFloor)
  rail(east,north,east,south,secondFloor)
  // Keep the cloth just outside the stone drums along the balcony.
  const face=left-.32
  const parts=['为中国人民谋幸福，','为中华民族谋复兴，','是中国共产党人的初心和使命']
  const span=22.5,unit=span/parts.join('').length
  let z=join+.25
  out(cream,(left+face)/2,thirdFloor-.12,z+span/2,left-face+.04,.2,span)
  box(0xb72a25,face,thirdFloor+.45,z+span/2,.06,.94,span)
  for(const part of parts){
    const w=unit*part.length
    k.sign(face-.041,thirdFloor+.45,z+w/2,w,.92,-Math.PI/2,part,'','#c22c26','#ffda63')
    z+=w
  }
}

