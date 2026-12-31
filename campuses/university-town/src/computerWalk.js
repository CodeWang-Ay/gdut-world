import {computerAxis as axis,computerFloors as floors,lobbyStart,coreFront,courtStart,courtEnd,courtWall,courtEdge,
  lobbyBack,stairCentre,liftCentre,shaftHalf,beds,halfBed} from './computerPlan.js'
import {computerStairHeight,descendComputerStairs} from './computerStairs.js'
import {gardenBlocked} from './computerGarden.js'

export function inComputerHall(x,z,h){
  return x>=lobbyStart-.6&&x<=lobbyBack+1&&h>=floors[0]-.1&&Math.abs(z-axis)<courtWall+1
}
const levelAt=h=>floors.findIndex(y=>Math.abs(y-h)<.02)

export function computerHeight(x,z,h,r=.235,lift){
  const dz=z-axis,d=Math.abs(dz)
  if(x>=lobbyBack-.3-r||d>=courtWall-.16-r)return null
  const stairs=computerStairHeight(x,z,h,r)
  if(stairs!==undefined)return stairs
  const i=levelAt(h)
  if(i<0)return null
  // Only the second and third floors meet the exterior west bridge.
  if(i>1&&x<lobbyStart+.2+r)return null
  if(i<=1&&x<lobbyStart+.1+r&&d>4.3-r)return null
  if(Math.abs(x-coreFront+.15)<.28+r&&d>6.6-r)return null
  if(lift?lift.blocked(x,z,r,i):
    x>=coreFront-.22-r&&x<=coreFront+4+r&&Math.abs(dz-liftCentre)<shaftHalf+r)return null
  if(i>0&&x>=courtStart-.18-r&&x<=courtEnd+.18+r&&d<courtEdge+.13+r)return null
  if(gardenBlocked(x,z,r,i))return null
  return floors[i]
}

export function computerLocation(x,z,h){
  const i=levelAt(h)
  if(i<0)return '工一 · 内厅楼梯'
  const place=x>=courtStart?(i?'天井回廊':'内天井'):z>axis+1.3&&x>coreFront-2.6?'电梯厅':'计算机学院内厅'
  return '工一 · '+(i+2)+'F '+place
}

// Match the planting beds and column clearance in gardenBlocked.
const radius=.235,bedWest=beds[0][0]-radius,bedEast=beds.at(-1)[1]+radius,bedEdge=halfBed+radius
const postEdge=courtEdge-.22-radius,aisleOffset=6.1,guideReach=.55
// Return round the light well, then cross the west landing before
// descending. Do not aim through the solid back of the lift or a railing.
export function computerExit(p){
  const {x,z,ground}=p,level=levelAt(ground)
  const path=[],add=(u,v)=>path.push([u,v,ground])
  const dz=z-axis,d=Math.abs(dz),side=Math.sign(dz)||1
  const landing=coreFront-1.5,westTurn=courtStart+1.6
  // Keep the approach inside the stair route when the guide recalculates
  // just before the first step. Otherwise it sends the walker back west.
  const atLip=level>0&&x>=coreFront-.6&&x<courtStart&&Math.abs(dz-stairCentre)<shaftHalf
  if(level<0||atLip){
    path.push(...descendComputerStairs(p))
  }else{
    const aisle=axis+side*aisleOffset
    if(x>coreFront-.7){
      if(x>=coreFront-.46&&x<coreFront+4&&Math.abs(dz-liftCentre)<1.8){
        // Centre the walker between the open cabin doors before exiting.
        add(x,axis+liftCentre)
        add(landing,axis+liftCentre)
      }else if(!level&&x>courtStart+.2&&x<bedEast&&d<postEdge){
        // The narrow strip between the beds and the posts runs to the
        // west opening. The cross path joins it under the slatted shelter.
        const turn=Math.min(x,westTurn)
        if(x>bedWest&&d<bedEdge){
          add(x,aisle)
          add(turn,aisle)
        }else if(x>turn&&d>=bedEdge)add(turn,axis+side*4.1)
        add(turn,axis)
        add(landing,axis)
      }else if(x>courtStart+(level?-.42:.2)||d>5.81){
        // Pull clear of the post at the east end, then follow the side
        // gallery all the way past the narrow gap at the west column.
        const turn=x>=bedEast&&x<courtEnd+.6&&d<4.99?
          (x<courtEnd-.5-radius?courtEnd-1.75:courtEnd+1.8):x
        if(turn!==x)add(turn,z)
        // At the two narrow gaps, aim beyond the centre so the guide
        // does not skip the correction within its arrival tolerance.
        if(d<5.9&&x>courtStart+.2&&x<courtStart+1.5)add(courtStart+1.5,axis+side*6.48)
        else if(d>6.31&&x<coreFront+1.9&&x>coreFront+.36)add(Math.max(coreFront+.76,x),axis+side*5.86)
        else if(Math.abs(d-aisleOffset)>guideReach)add(turn,aisle)
        if(x>westTurn)add(westTurn,aisle)
        if(x>coreFront+.36)add(coreFront-.2,axis+side*6.05)
        add(landing,aisle)
      }else{
        if(x>coreFront+4.2&&dz>1)add(x,axis)
        add(landing,x>coreFront&&dz> -1?axis:z)
      }
    }
    if(level>0){
      const [u,v]=path.at(-1)??[x,z]
      path.push(...descendComputerStairs({x:u,z:v,ground}))
    }
  }
  const [u]=path.at(-1)??[x]
  path.push([u,axis,floors[0]],[lobbyStart-1.2,axis,floors[0]])
  return path
}
