import {academicSection,firstHall,hallWest,hallLobbyDepth} from './academicPlan.js'
import {secondFloor} from './thirdGallery.js'

// The computer school entrance is on the same raised plaza as 综合楼.
// Looking in from the west, the stairs are north and the lift is south.
const {floorY,floors,top}=academicSection(firstHall)
export const computerRoof=top
export const computerFloors=Array.from({length:floors},(_,i)=>i?floorY(i)+.06:secondFloor)
export const computerAxis=firstHall[1],lobbyStart=hallWest+hallLobbyDepth
export const coreFront=lobbyStart+6.5,courtStart=coreFront+7.65,courtEnd=firstHall[0]-3.25
// Lateral offsets from the entrance axis. Both openings are 4.3 m wide.
export const stairCentre=-3.37,liftCentre=3.42,shaftHalf=2.15
export const courtWall=7.3,courtEdge=4.8
export const crossing=firstHall[0]-20
export const beds=[[courtStart+3.35,crossing-1.6],[crossing+1.6,courtEnd-3.25]],halfBed=3.63
export const lobbyBack=firstHall[0]+1
export const computerViews=[
  {area:'campus',viewId:'computer-lobby',label:'工一 · 计算机学院内厅',ground:secondFloor,
    x:lobbyStart-2.4,z:computerAxis,yaw:-Math.PI/2,pitch:.054},
  {area:'campus',viewId:'computer-garden',label:'工一 · 内天井',ground:secondFloor,
    x:courtStart+8.1,z:computerAxis-5.56,yaw:-2.03,pitch:.32}
]
