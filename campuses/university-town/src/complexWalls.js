import {apron,bay,bayEdge,northWindows,southWindows,upperNorthCourt,wallDepth,galleryDepth,automationDoor,eastGlassOffset,northRoomFront,northWing,southWing,eastBay} from './complexPlan.js'
import {axes,pierSpacing,bridgeBay} from './administrationPlan.js'
import {northVoids,southeastCorner,galleryDoorHalf,lakeLink} from './thirdGallery.js'
import {southBack,northBack,southWingStart} from './sixthRooms.js'

const northAxes=axes.toReversed().map(x=>-x)
const westRooms={1:axes[0],2:-26.4,3:-26.3,4:-26.2,6:axes[1]}
export const lakeDoor={x:lakeLink.x-1207,half:pierSpacing/2,recess:9.75}

// Boundaries of the wings in local x/z. The walls, walkable interior and
// tile polygons must turn at the same corners. 6F has its own room plan.
export const wings={}
for(const f of [1,2,3,4,6]){
  const west=westRooms[f],east=f===1?automationDoor.x:eastBay.wall,top=f===6,extended=f===3||f===4
  const depth=f===1?wallDepth:top?14.65:galleryDepth
  // Recess the top south windows to clear the 1.56 m corner pier.
  wings[f]={
    west,east,turn:8.25,eastTurn:northWing.turn,depth,southDepth:top?14.24:depth,
    nw:top?west:axes[0],sw:top?west:extended?axes[0]:axes[1],
    ne:f===2?northWing.thirdEast:northWing.east,
    se:f<=2?axes[8]:top?southeastCorner.wallX:southWing.east,
    southTurn:extended?southWing.turn:top?southeastCorner.wallZ:f===1?southWing.front:8.25,
    northCourt:f===2||f===3?northVoids[3]:f===4?upperNorthCourt:null,
    southCourt:extended
  }
}

// The north facade kit reverses local x. Mirror the same world-space
// room edges once, without changing the column pitch or the ground door.
function windowSpans(north,f){
  if(f===0)return north?[[-northWing.east,1.69],[4.31,-axes[3]]]:[[bayEdge(0),bayEdge(3)]]
  if(north)return northWindows[f].toReversed().map(([a,b])=>[-axes[b],-axes[a-1]])
  if(f===5)return [[southWingStart,axes[2]],[axes[2],axes[5]],[axes[7],southeastCorner.wallX]]
  return southWindows[f].map(([a,b])=>[axes[a-1],axes[b]])
}

export function complexWalls(k,H,{north,south,east,west,clad,limestone}){
  const stone=0xd3c6b3,ink=0x273641
  const {wallX}=southeastCorner
  // Split the ground entrance separately without shifting the other panes.
  function northGlass(a,b,d,y,h,offices=false){
    const cuts=[a,...northAxes.filter(x=>x>a&&x<b),b]
    for(let i=1;i<cuts.length;i++){
      const l=cuts[i-1],r=cuts[i],n=Math.max(1,Math.round((r-l)*2/pierSpacing))
      north.glazing(l,r,d,y,h,n,.94,offices?n:1,false)
    }
  }
  // A single wall supplies the outside finish, the room side and the
  // collision plane. No independent ribbon of windows behind a recess.
  function wall(face,f,a,b,d,glass=false,finish=clad){
    const w=b-a,t=(a+b)/2,y=f*H
    const sign=face===south||face===east?1:-1
    if(face===south||face===north)k.solid(sign*t,sign*d,w,.34,f)
    else k.solid(sign*d,-sign*t,.34,w,f)
    face.piece(glass?0x708890:0xa69d92,t,y+2.1,d,w,4.2,.3)
    if(!glass){
      // Keep the light finish clear of its backing in long oblique views.
      const offset=finish===limestone ? .172 : .155
      const tint=finish===clad ? .64 : face===west ? 1 : .94
      return face.panel(finish,t,y+2.1,d+offset,w,4.2,w/5.12,tint)
    }
    const sill=f===0&&face===south?apron.level+.12:f<=2?.75:1.12
    const h=4.04-sill,cy=y+sill+h/2
    face.piece(stone,t,y+sill/2,d,w,sill,.37)
    // Pillars separate pairs of window groups. A doorway can cut the last pair in half.
    const rooms=face===south&&f>0?Math.round(w/pierSpacing):0
    const divisions=rooms?2*rooms:Math.max(1,Math.round(w/(bay/2)))
    if(face===north)northGlass(a,b,d+.19,cy,h)
    else face.glazing(a,b,d+eastGlassOffset,cy,h,divisions,.94,divisions/2)
    const panes=rooms?5*rooms:Math.ceil(w/1.85)
    for(let j=0;j<=panes;j++)face.piece(ink,a+w*j/panes,cy,d-.17,.062,h,.06)
    for(const off of [-.5,.2,.5])face.piece(ink,t,cy+off*h,d-.17,w,.066,.06)
  }

  // Start the recessed south windows above the raised deck, not under it.
  for(const [a,b] of windowSpans(false,0))wall(south,0,a,b,10.75,true)
  wall(west,0,9.8,10.75,5*bay,false,limestone)
  wall(east,0,-10.75,-9.8,-2*bay)
  for(const [a,b] of windowSpans(true,0))wall(north,0,a,b,northWing.groundDepth,true)
  wall(east,0,-northWing.groundFront,northWing.groundDepth,northWing.east,true)
  wall(west,0,-northWing.groundDepth,northWing.groundFront,-northWing.west)
  wall(north,0,18.55,24.95,6.73)
  north.piece(ink,20.65,1.43,6.97,1.64,2.86,.12)

  // Wet-side wall returns close off the end of each actual room, leaving
  // the unobstructed west gallery visible between the five round piers.
  for(const f of [1,2,3,4,6]){
    const y=f*H,top=f===6
    const {depth,southDepth,west:left,east:end,sw,nw,ne,se,turn,eastTurn,southTurn,northCourt,southCourt}=wings[f]
    const side=-left
    for(const [a,b] of windowSpans(false,f))wall(south,f,Math.max(sw,a),Math.min(se,b),southDepth,true)
    for(const [a,b] of windowSpans(true,f))wall(north,f,Math.max(-ne,a),Math.min(-nw,b),depth,true)

    // Side windows face the open terraces. The north aisle continues
    // behind the railing, with no cross wall at the back of either bay.
    if(northCourt){
      const {left,right,back}=northCourt
      const rail=f===3?back+.23:-17.85
      k.solid((left+right)/2,rail,right-left,.1,f)
      wall(east,f,-back,depth,left,true)
      wall(west,f,-depth,back,-right,true)
    }
    // 2F and 3F have a recessed portal with one room to its east.
    // On 4F there is no wall between the atrium and the bridge.
    if(!top){
      wall(east,f,-depth,-southWing.front,southCourt?axes[5]:bridgeBay.left)
      wall(west,f,southWing.front,depth,-bridgeBay.right)
    }

    wall(west,f,-depth,-turn,-nw,false,limestone)
    const wallU=wall(west,f,-turn,southTurn,side,false,limestone)
    wall(west,f,southTurn,southDepth,-sw,false,limestone)
    if(nw<left)wall(south,f,nw,left,-turn,false,limestone)
    if(sw<left)wall(north,f,side,-sw,-southTurn,false,limestone)
    else if(sw>left)wall(south,f,left,sw,southTurn,false,limestone)
    if(f===1)west.glazing(-14.9,-8.65,.2-nw,y+2.43,2.85,2)
    // The narrow opening in the service core is offset to the north.
    west.piece(limestone.color,-3.5,y+2.1,side+.23,4.4,4.2,.24)
    // Continue the same stone joints across the raised strip.
    const stripU=wallU+(turn-3.5-4.4/2)/5.12
    west.panel(limestone,-3.5,y+2.1,side+.372,4.4,4.2,4.4/5.12,1,1,stripU)
    west.piece(ink,-2.85,y+2.64,side+.37,1.14,1.16,.08)
    west.piece(0x827b73,-2.85,y+2.64,side+.43,.062,1.16,.07)

    // Both aisles open to the outside walk around the paired east rooms.
    if(f===1){
      // The entrance curtain wall also encloses the last office bay.
      k.solid(ne,(northRoomFront-depth)/2,.34,depth+northRoomFront,f)
      wall(east,f,-depth,-southTurn,se)
      continue
    }
    wall(east,f,-northRoomFront,depth,ne,true)
    const cut=southWing.turn
    wall(east,f,-southDepth,top?-cut:-southWing.front,se)
    const gap=top?galleryDoorHalf:f===2?1.9:0
    if(gap){
      wall(east,f,-cut,-gap,end,true)
      wall(east,f,gap,eastTurn,end,true)
    }else{
      // Give each of the paired rooms a separate window group.
      wall(east,f,-cut,0,end,true)
      wall(east,f,0,eastTurn,end,true)
    }
    if(f===2){
      // The transom follows the glazing above the open bridge entrance.
      east.piece(ink,0,y+3.5,end,2*gap,1.36,.3)
      east.glazing(-gap,gap,end+.19,y+3.45,1.13,1,.94,1,false)
      for(const t of [-gap,gap])east.piece(ink,t,y+1.42,end+.12,.12,2.84,.22)
    }
    if(f===2)for(const t of [-5.3,2.8,4.7]){
      east.piece(0xe8e4d6,t,y+.96,end+.5,1.23,1.87,.6)
      for(const h of [.53,1.38]){
        k.cyl(ink,end+.83,y+h,-t,.75,.09,.75,Math.PI/2,Math.PI/2)
        for(let j=-3;j<=3;j++)east.piece(0xb1b5b2,t,y+h+j*.09,end+.89,.69,.031,.038)
      }
      k.solid(end+.5,-t,.76,1.24,f)
    }
  }

  // 620 and the sixth-floor labs already have furnished interior shells.
  // Use their actual backs; keep the outward view through 620 one-sided.
  for(const face of [north,south]){
    const rear=face===north?-northBack:southBack
    for(const [a,b] of windowSpans(face===north,5)){
      if(face===north){
        northGlass(a,b,rear+.33,5*H+2.66,2.81,true)
        continue
      }
      const left=Math.max(a,southWingStart)
      const right=Math.min(b,wallX)
      const divisions=2*Math.round((right-left)/pierSpacing)
      face.glazing(left,right,rear+.33,5*H+2.66,2.81,divisions,.94,divisions/2)
    }
    const jambs=face===north?[-upperNorthCourt.right,-upperNorthCourt.left]:[axes[5],axes[7]]
    for(const x of jambs)face.piece(stone,x,5*H+2.1,rear+.4,.31,4.2,.57)
  }
}
