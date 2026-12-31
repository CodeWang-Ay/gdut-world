import {flowerEntry,flowerGalleries,flowerPassage,recessPier,westExit} from './administrationPlan.js'
import {waterfront} from './administrationWaterfront.js'

const stone=0xe6d9c4,cap=0xfcf5ea,steel=0x283437

// The adjoining north and lake slabs already reach the first and last
// edges. Fill only the remaining strips, up to the central slab.
export function flowerDeck({slab,west,north,south,box},{back,front,runs},y,rail){
  const strips=[[back,-6.93,runs[0][2]],[-6.93,6.93,-28.45],[6.93,front,runs.at(-1)[2]]]
  let start=back+rail
  for(const [i,[a,b,x]] of runs.entries()){
    for(const [lo,hi,right] of strips){
      const from=Math.max(a,lo),to=Math.min(b,hi)
      if(x<right&&from<to)slab(y,x,right,from,to)
    }
    // Offset the inside and outside corners in opposite directions.
    // All four tubes wrap the corner at the same offset as the posts.
    const next=runs[i+1]?.[2]
    const end=next<x?b+rail:b-rail
    west.guard(start,end,-x-rail,y)
    west.piece(cap,(a+b)/2,y-.119,-x,b-a,.091,.056)
    if(next!==undefined){
      if(next<x)north.guard(-x-rail,-next-rail,-end,y)
      else south.guard(x+rail,next+rail,end,y)
      box(cap,(x+next)/2,y-.119,b,Math.abs(x-next),.091,.056)
    }
    start=end
  }
}

// Seen from the flower bridge, positive Z runs left to right. Keep the
// window groups in the wide central span between the two full-height piers.
export function flowerFront(kit,west,level,y,h){
  const {box,panes,collar,bush}=kit
  const [rear,office,middle,porch,lake]=flowerGalleries[level].walls
  const mid=y+h/2
  function wall([a,b,x],tone=stone){
    west.piece(tone,(a+b)/2,mid,-x-.08,b-a,h,.16)
    west.piece(0xc1b4a0,(a+b)/2,y+.084,-x+.01,b-a,.168,.032)
    west.piece(0xc9baa3,(a+b)/2,y+h-.077,-x+.013,b-a,.154,.055)
  }
  function reveal(a,b,z){
    box(stone,(a+b)/2,mid,z,Math.abs(a-b),h,.14)
  }
  function windowGrid(x,z,w,base,height,cols,rows,tint=.96){
    const d=-x,center=y+base+height/2
    west.panel(panes,z,center,d+.018,w,height,cols/24,tint)
    for(let j=0;j<=cols;j++){
      const thick=j===0||j===cols
      west.piece(steel,z+w*(j/cols-.5),center,d+.047,thick ? .078 : .048,height+.05,.068)
    }
    for(let j=0;j<=rows;j++)
      west.piece(steel,z,y+base+j*height/rows,d+.051,w+.054,.062,.074)
    west.piece(0xefe5d3,z,y+base-.071,d+.055,w+.16,.088,.18)
  }
  wall(rear)
  // The window band wraps to this side wall. The landing on the other
  // side of the north hall still connects to the stairs on 3F.
  const {left,right,front}=westExit
  reveal(office[2],flowerEntry.east,office[0])
  const jamb=(x,a,b)=>box(stone,x,mid,(a+b)/2,.14,h,b-a)
  if(level===2)jamb(left-.07,office[1],-3.1)
  if(level===3)jamb(left-.07,flowerEntry.pier,front)
  const end=level===3?right+.07:flowerPassage.west
  const turn=(flowerEntry.pier+front)/2,length=front-flowerEntry.pier
  box(0x81786b,end,mid,turn,.14,h,length)
  box(0x514d47,end-.08,y+.11,turn,.035,.22,length)
  // A shadowed door and a narrow sidelight behind the left pair of piers.
  const d=-office[2],door=office[0]+.63
  west.piece(steel,door,y+1.28,d+.031,1.15,2.56,.06)
  west.piece(0x493328,door,y+1.22,d+.076,.99,2.44,.038)
  west.piece(0xb59a6a,door+.38,y+1.08,d+.113,.051,.34,.056)
  west.piece(0x362d27,door,y+2.32,d+.104,.98,.19,.02)
  west.piece(0x706451,door,y+.08,d+.102,.98,.16,.018)
  wall(office)
  if(level!==2)windowGrid(office[2],office[1]-.56,.85,.72,h-.97,2,3)

  reveal(office[2],middle[2],middle[0])
  if(level===2){
    // Keep the recessed gallery clear south of the stair enclosure.
    wall(middle,0xb2a592)
    const {x,z,diameter}=recessPier,base=waterfront.level
    collar(stone,x,(base+y+h)/2,z,diameter,y+h-base,diameter)
    west.piece(0x474139,middle[0]+.76,y+1.26,-middle[2]+.035,1.29,2.52,.064)
    windowGrid(middle[2],2.17,4,.14,2.6,4,3,.56)
  }else{
    wall(middle)
    const step=(middle[1]-middle[0])/4
    if(level===3){
      for(const i of [-1.5,-.5,.5,1.5])windowGrid(middle[2],i*step,step*.45,.97,2.09,2,3,1.27)
      for(const z of [-step,step]){
        collar(0xc3b69e,middle[2]-.09,mid,z,.086,h,.086)
        for(const dy of [.56,2.83])collar(0x958873,middle[2]-.09,y+dy,z,.114,.058,.114)
      }
    }else{
      for(const z of [-step,step])windowGrid(middle[2],z,2*step-.54,.47,h-.64,6,3)
    }
  }
  if(middle[2]!==porch[2])reveal(middle[2],porch[2],porch[0])
  wall(porch,level===3?0xb8a78f:stone)
  if(level===3){
    // The back of this alcove opens into the corridor. Only a narrow
    // screen on each return and the lintel reach the outer wall line.
    box(stone,(middle[2]+porch[2])/2,y+h-.16,(porch[0]+lake[0])/2,porch[2]-middle[2],.32,lake[0]-porch[0])
    windowGrid(porch[2],(porch[0]+porch[1])/2,porch[1]-porch[0]-.2,.36,h-.74,2,3,.74)
    for(const start of [porch[0]+.1,9.55]){
      for(let j=0;j<4;j++)west.piece(0x534e42,start+.102*j,mid,34.69,.036,h,.07)
      for(const dy of [.23,1.28,2.53])west.piece(steel,start+.153,y+dy,34.69,.36,.035,.085)
    }
    for(let j=0;j<4;j++){
      const z=porch[0]+.27+j*.26
      collar(0x815743,-34.34,y+.27,z,.28,.54,.28)
      collar(0xb48366,-34.34,y+.49,z,.318,.075,.318)
      bush(0x486239,-34.34,y+.69,z,.38,.36,.39)
      for(const side of [-1,1])
        bush(j%2?0xbc5074:0x7e3456,-34.4,y+.81+.085*(j%2),z+side*.075,.27,.27,.27)
    }
  }else if(level===2){
    west.piece(0x74502f,8.22,y+1.86,-porch[2]+.058,1.03,1.04,.086)
    for(const dy of [1.63,2.09])west.piece(0xe6c680,8.22,y+dy,-porch[2]+.112,.79,.33,.021)
  }else windowGrid(porch[2],8.22,.92,1.39,.94,1,2,1.15)
  // The end wall facing the bridge is solid. The large glazed band
  // starts around the corner on the lake elevation.
  const [a,b,x]=lake
  wall(lake)
  west.piece(0xc7baa6,(a+b)/2,y+h-.16,-x+.049,b-a,.32,.11)
  for(const z of [12.47,15.23])west.piece(0xd4c6b0,z,mid,-x+.008,.017,h,.019)
  if(level===2)terraceSeats(kit,y)
}

function terraceSeats({box,collar},y){
  const x=-35.49,table=13.59
  // Pair of cream chairs around a small pedestal table.
  for(const s of [-1,1]){
    const z=table+s*.77
    collar(0xe6dcc6,x,y+.455,z,.57,.09,.57)
    for(const a of [-1,1])for(const b of [-1,1])
      box(0x736659,x+a*.171,y+.21,z+b*.171,.038,.42,.038)
    for(let i=-2;i<=2;i++){
      const t=i*.45
      box(0xece2cc,x+.285*Math.sin(t),y+.696,z+s*.285*Math.cos(t),.136,.43,.068,s*t)
    }
  }
  for(const [height,dia,dy] of [[.042,.43,.073],[.386,.079,.7],[.744,.76,.076]])
    collar(0x54453a,x,y+height,table,dia,dy,dia)
  // Timber table and two short benches along the blank corner wall.
  for(const [z,height,depth] of [[15.9,.76,.74],[15.19,.446,.32],[16.61,.446,.32]]){
    for(const s of [-1,1])box(0x4f4338,x+s*.422,y+height/2,z,.064,height,depth*.82)
    for(const offset of [-.25,.25])box(0xa26f48,x,y+height,z+depth*offset,1.13,.074,depth*.48)
  }
}
