// Metres relative to East 8. The north-east perimeter follows the road
// past the canteen before it turns south behind the three eastern blocks.
export const SLOPE=.87
export const BEND_Z=110
export const edgeX=z=>78+SLOPE*Math.min(z,BEND_Z)-.094*Math.max(0,z-BEND_Z)
export const southZ=x=>187-.32*Math.max(0,x-42)
export const northZ=-118
export const cornerZ=(southZ(edgeX(BEND_Z))-.32*.094*BEND_Z)/(1-.32*.094)
export const PERIMETER=[
  [edgeX(northZ),northZ],[edgeX(BEND_Z),BEND_Z],
  [edgeX(cornerZ),cornerZ],[42,southZ(42)],[-310,southZ(-310)]
]
export const DORMS=Array.from({length:7},(_,i)=>{
  const number=7-i
  return {number,left:number>3?-35.25:54,right:number>3?35.25:number===3?109:134,
    z:48+(i<4?i:i-4)*36,depth:18}
})

// Opposite East 4–6, behind the tree belt on the west side of the lane.
export const WEST_ROWS=Array.from({length:3},(_,i)=>({
  number:11-i,left:-159,right:-56,z:84+36*i,depth:18
}))
export const northEnd=({number,right})=>number===3?right-11:right
