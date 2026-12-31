import {axes} from './administrationPlan.js'

// Roof envelope including the lake-side projection, measured from the atrium.
export const complexRoof={west:-40.4,east:37.8}
export const complexWidth=complexRoof.east-complexRoof.west
// The original module still locates the ground apron and the east portal.
// Both long elevations use the administration pier axes for their rooms.
export const bay=7.12,recessDepth=10.65,wallDepth=15.24
export const galleryDepth=14.85
export const bayEdge=i=>(i-5)*bay
export const bayCentre=i=>bayEdge(i-.5)

// North bays 7–9 stack on every floor. Only the third floor reaches
// bay 10, over the plaza. The classroom doors face the inner aisle.
export const northWing={
  west:axes[6],east:axes[9],edge:axes[9]+2.08,rail:axes[9]+1.86,turn:5.9,
  thirdEast:axes[10],thirdEdge:axes[10]+1.1,thirdRail:axes[10]+.88,
  groundFront:-9.65,groundDepth:14.28
}
// The paired east rooms stack on the end of the tenth bay on 3F.
// Carry a full-width gallery outside the windows to the two side aisles.
export const eastBay={
  wall:northWing.thirdEast,rail:northWing.thirdEast+1.86,edge:northWing.thirdEast+2.08,
  north:-8.38,south:8.95
}
export const northRoomFront=-8.6,eastGlassOffset=.19
// Three bays across the outer colonnade, starting at the office return.
export const automationDoor={x:northWing.east,half:2.55,north:northRoomFront,south:northRoomFront+3*bay}
export const office214={west:axes[5],east:axes[7],front:northRoomFront,door:18.6}

// The south wing spans the east gallery from 4F up. The tenth bay
// opens onto the terrace above the two full rows of rooms.
export const southWing={turn:6.18,front:8.6,east:axes[10],rail:axes[10]+.42,edge:axes[10]+.82}
export const pingRoom={center:(axes[7]+axes[8])/2,door:axes[7]+1.26}

// Inclusive ranges of occupied bays, indexed by floor (ground = 0).
// Ground south is the visible, recessed window group behind the columns.
export const southWindows=[
  [[1,3]], [[2,6],[8,8]], [[2,6],[8,8]], [[1,5],[8,10]],
  [[1,5],[8,10]], [[2,5],[8,9]], [[2,9]]
]
// Count west to east on both sides. The north facade faces the viewer
// in reverse order. The ground doorway interrupts the glazing.
export const northWindows=[
  [[7,9]], [[1,9]], [[1,2],[5,10]], [[1,2],[5,9]],
  [[1,5],[7,9]], [[2,5],[7,9]], [[2,9]]
]
// The gap between the two window runs sets the room returns on both
// storeys. Only the upper gallery slab is inset from those returns.
function northCourt(f,back){
  const [[,westEnd],[eastStart]]=northWindows[f]
  return {left:axes[westEnd],right:axes[eastStart-1],back}
}
export const lowerNorthCourt=northCourt(2,-10.15)
export const upperNorthCourt=northCourt(4,-recessDepth)
function roomBays(ranges){
  return ranges.flatMap(([first,last])=>
    Array.from({length:last-first+1},(_,i)=>[axes[first+i-1],axes[first+i]]))
}
export const southBays=f=>roomBays(southWindows[f])
// Keep the west return open and the 2F student office in its own bay group.
export const northBays=f=>roomBays(northWindows[f]).filter(([a,b])=>
  a>=axes[1]&&(f!==1||b<=office214.west||a>=office214.east))
// Count from the western end, using the same pier axes on both faces.
export const northFlowers=[[],[],[2,4,7,9],[1,5,6,7,8],[2,4,6,7,9],[1,3,4,5,7,9],[2,5,6,7,9]]

// The raised south walk joins the ground arcade between two column bays.
// Dimensions are local to the complex. The lake stays at its campus datum.
export const apron={level:1.8,back:18,east:31,left:1.5,right:5.6,rises:10,run:.34,
  // The three recessed window bays share a continuous deck with the bend.
  corner:-2*bay+.8,window:10.8,
  get foot(){return this.back-(this.rises-1)*this.run}}

// The west flight climbs south between the lake pier and the window wall.
// Its last riser meets the raised deck, which supplies the tenth tread.
export const westStair={
  outer:-38.3,inner:-35.9,top:apron.window,
  get foot(){return this.top-(apron.rises-1)*apron.run},
  get start(){return this.foot-apron.run}
}

// The curved west edge ends exactly at the start of the south apron.
// Use the same polyline for the stone skirt, rail, lake and walking limit.
export const waterEdge=[[-38,-10.8],[-38,0]]
for(let j=1;j<=20;j++){
  const u=j/20
  waterEdge.push([-38+u*u-1.14*Math.sin(Math.PI*u)**2,apron.back*j/20])
}
export function westBank(z){
  if(z<=0)return waterEdge[0][0]
  if(z>=apron.back)return waterEdge.at(-1)[0]
  const i=Math.floor(z/.9)+1
  const [x,a]=waterEdge[i],[u,b]=waterEdge[i+1]
  return x+(u-x)*(z-a)/(b-a)
}
