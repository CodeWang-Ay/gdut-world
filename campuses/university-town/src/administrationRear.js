import {lakeLink,fourthFloor} from './thirdGallery.js'
import {bridgeBay,flowerPassage,flowerRoom,loggiaDepth as inner,northDoor,plazaWing,rearBay,rearVoid} from './administrationPlan.js'

// The north elevation is read from the plaza to the flower bridge.
// All widths follow the same axes as the lake side, in reverse order.
export function rearGallery({north,east,west,slab,ribbon,box},level,y,h,left,right,depth){
  const recess=rearVoid(level)
  const gap=level===3||level===6?recess:null
  const rail=.27
  const corner=level>=4?rearBay(1).left:right
  const ends=[left,...(gap??[]),corner]
  for(let i=0;i<ends.length-1;i++){
    const a=ends[i],b=ends[i+1],d=i===1?inner:depth
    slab(y,a,b,-d,-6.93)
    if(i===1)continue
    north.piece(0xfcf5ea,-(a+b)/2,y-.12,d,b-a,.094,.068)
    const lo=a+rail,hi=b-rail
    const bridge=bridgeBay.center
    if(y<=fourthFloor&&a<bridge&&b>bridge){
      north.guard(-hi,-bridge-lakeLink.half,d-rail,y)
      north.guard(-bridge+lakeLink.half,-lo,d-rail,y)
    }else north.guard(-hi,-lo,d-rail,y)
  }
  if(gap){
    // Return all three guards to the inner hall, behind the outer piers.
    const [a,b]=gap
    east.guard(inner-rail,depth-rail,a-rail,y)
    west.guard(-depth+rail,-inner+rail,-b-rail,y)
    north.guard(-b-rail,-a+rail,inner-rail,y)
    for(const x of gap)box(0xfcf5ea,x,y-.12,-(inner+depth)/2,.068,.094,depth-inner)
  }
  // The east end stops short of the plaza at the two lower landings.
  // Bay 10 always reaches the flower-bridge pier. Its door faces the inner hall.
  const start=level<=3?3:2
  const eastDepth=level===8?14.84:level>=5?-flowerPassage.back:-northDoor.back
  const lastRoom=level<=4?5:4
  for(let number=start;number<=10;number++){
    const {left:a,right:edge,center}=rearBay(number)
    const b=number===start?(level<=3?32.7:plazaWing.rearWall):edge
    const d=number>=lastRoom?-flowerRoom.back:eastDepth
    if(number===lastRoom)box(0xe0d5c2,b,y+h/2,-(d+eastDepth)/2,.16,h,d-eastDepth)
    if(recess&&a>=recess[0]&&b<=recess[1]){
      // Only the two outside reveals return into the building. There is
      // no wall or louvre panel between the columns of either loggia.
      for(const x of [a,b])if(recess.includes(x)){
        const height=h+(gap?0:.75)
        box(0xb1a896,x,y+height/2,-(inner+d)/2,.22,height,d-inner)
        box(0x847967,x,y+.07,-(inner+d)/2,.24,.14,d-inner)
      }
      continue
    }
    // Keep the entire bridge doorway and both sidelights in one bay.
    if(level<=4&&a===bridgeBay.left){
      ribbon(north,-b,-northDoor.right-.1,d,y,h,1,2,1.08)
      ribbon(north,-northDoor.left+.1,-a,d,y,h,1,2,1.08)
      continue
    }
    if(level===8){
      north.piece(0xe0d5c2,-(a+b)/2,y+.44,d-.02,b-a,.88,.26)
      ribbon(north,-b,-a,d,y+.88,h-.88,1,6,.81)
    }else ribbon(north,-b,-a,d,y,h,1,8,1.08)

    if(!planting[level]?.includes(number))continue
    const w=edge-a
    if(level===2){
      north.planter(-center,depth-rail,y,w-.86)
      continue
    }
    north.piece(0xd6cbb9,-center,y-.24,depth+.36,w-.19,.47,1.04)
    north.piece(0xf3ecde,-center,y-.03,depth+.44,w-.14,.1,1.08)
    north.planter(-center,depth+.78,y,w-.86)
  }
  if(level===8){
    east.piece(0xe0d5c2,12.63,y+h/2,plazaWing.rearWall-.08,4.44,h,.16)
  }
}

const planting={2:[5,6,7,9],4:[3,5,9],5:[3,8,10],6:[3,9],7:[4,7,10]}
