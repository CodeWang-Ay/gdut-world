import {secondFloor} from './thirdGallery.js'
import {hallWest} from './teachingShift.js'
import {eastInnerPier,courtEast} from './southPlazaGrid.js'

// North to south. The engineering halls and the institutes start one
// row farther south than the laboratories, beside 实三.
// The four halls translate together. Anchor the west portals a full
// 综合楼 roof width away and keep the original 143 m between end frames.
export {hallWest}
const hallLength=143
export const hallEast=hallWest+hallLength
// Keep the 实四 and 工一 axes fixed. Each of the four centre-to-centre
// pitches is two depths, plus six metres for the northern platform only.
const northAxis=693,southAxis=997,courtExtra=6
export const academicDepth=(southAxis-northAxis-courtExtra)/8
const pitch=academicDepth*2
const second=southAxis-pitch,third=second-pitch,fourth=third-pitch
const engineering=(z,title)=>[(hallWest+hallEast)/2,z,hallLength,academicDepth,'class',title]
const middle=(z,title)=>[1543,z,120,academicDepth,'class',title]
const institute=(z,title)=>[1672,z,57,41,'office',title]
export const scienceHall=middle(southAxis,'理学院')
export const spineAxis=(hallEast+scienceHall[0]-scienceHall[2]/2)/2
// The long-span hall has the same west frontage but a shallower plan.
export const structureHall=[1675.5,fourth,64,32,'office','结构实验中心']
export const academicRows=[
  [null,middle(northAxis,'实验四号楼'),null],
  [engineering(fourth,'工学四号馆'),middle(fourth,'实验三号楼'),structureHall],
  [engineering(third,'工学三号馆'),middle(third,'实验二号楼'),institute(third,'环境生态研究院')],
  [engineering(second,'工学二号馆'),middle(second,'实验一号楼'),institute(second,'生物医药研究院')],
  [engineering(southAxis,'工学一号馆'),scienceHall,null]
]
// North and south are wall faces, shared by the roads, paths and planting.
export const academicGaps=academicRows.slice(1).map(([,next],i)=>{
  const prev=academicRows[i][1],north=prev[1]+prev[3]/2,south=next[1]-next[3]/2
  return {north,south,mid:(north+south)/2}
})
export const academicBlocks=academicRows.flat().filter(Boolean)
// 工一 leaves the ground open above the road and parking court. The
// setback applies only to its ground floor, never to the floors above.
export const firstHall=academicRows.at(-1)[0]
export const hallLobbyDepth=17
// Inside the west facade, the hallway continues at the full lobby width.
export const westLobbyHalf=4.46,westLobbyClear=westLobbyHalf-.075
// Two wide side bays flank the open centre at every western entrance.
const endPost=academicDepth/2-.47
export const westFrame=[-endPost,-9.5,9.5,endPost]
// Align the posts under both wings with the 10 m central opening.
export function academicPostOffsets(d,round=false){
  return [5.5,(d+10)/4,d/2-(round ? .65 : .47)]
}
export const labPierRadius=.64
// All entrances share the plaza floor. Retain the original structural
// grid above it, including the 6 cm finish on the upper storeys.
export const academicDeck=secondFloor
export const spineDoorHalf=4.45,spineLobbyDepth=12
export const spineLobbyClear=spineDoorHalf-.13
const upperDatum=6.2
export function researchLevels(roof){
  const base=upperDatum+.06
  return Array.from({length:5},(_,i)=>i?base+i*(roof-base)/5:academicDeck)
}
// End the lattice at the west parapet. The two support beams continue over 工一.
export const collegeCanopyEnd=hallWest
// The south flight now lies west of the bridge. The shared landing
// reaches the auditorium beyond it, leaving the road open underneath.
export const courtPierX=eastInnerPier
export const eastLanding={x:courtPierX+4,half:4.45,north:1056.75,join:1061,south:1084}
export const annexWest=courtEast
// Keep the bridge centred on its three supports. The aerial puts its
// width at about one quarter of the gap between the two canopies.
const bridgeAxis=hallWest+8.775
export const courtBridgeEnd={
  west:bridgeAxis-eastLanding.half,east:bridgeAxis+eastLanding.half,
  z:firstHall[1]+firstHall[3]/2
}
export function academicSection(block){
  // Ground is modelled separately. The first index is the 2F deck.
  const [x,,w,,type]=block,lab=x>1458,porch=lab?6:10
  const floors=type==='class'&&block!==scienceHall?7:5
  const originalPitch=lab?4.04:4.68,upperPitch=floors===7?3.9:originalPitch
  const floorY=i=>i?upperDatum+(originalPitch+(i-1)*upperPitch):academicDeck
  const pitch=floorY(1)-academicDeck
  return {lab,floors,top:floorY(floors),pitch,upperPitch,floorY,length:w-porch*2-1}
}
export function academicPinHeight(block){
  const {lab,top}=academicSection(block)
  return top+(lab?3.6:.4)
}
export const academicLinks=[]
for(const [west,center,east] of academicRows){
  for(const [left,right] of [[west,center],[center,east]]){
    if(left&&right)academicLinks.push([left[0]+left[2]/2,right[0]-right[2]/2,center[1],left===west])
  }
}

export const academicDoorX=([x,,width])=>x-width*.17
export function academicStop(block){
  const [,z,,depth,,label]=block,side=block===scienceHall?-1:1
  return {area:'campus',x:academicDoorX(block),z:z+side*(depth/2+7.5),
    yaw:side===1?0:Math.PI,pitch:.22,ground:0,label}
}
export function academicBuildingAt(x,z){
  if(x<1286||x>1713||z<659||z>1031)return
  return academicBlocks.find(([cx,cz,w,d])=>Math.abs(x-cx)<=w/2+11&&Math.abs(z-cz)<=d/2+11)
}
export function academicLabel([,,,,,title]){
  return title.replace(/^工学(.)号馆$/,'工$1').replace(/^实验(.)号楼$/,'实$1')
}
