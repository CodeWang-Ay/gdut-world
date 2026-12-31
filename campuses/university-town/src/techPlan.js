import {teachingShift} from './teachingShift.js'

// North-up roof outlines in campus metres. The recessed glass on the ground
// floor leaves a walk behind the columns, including both ways into the court.
function wing(a,b,n,s,label=''){
  return [(a+b)/2,(n+s)/2,b-a,s-n,'research',label]
}
export const westLab=wing(1102.5,1192,421.5,437.5,'人文社科公共研究院')
// The recessed 2F door and its walkable threshold share the same opening.
export const westLabDoor={z:423.045,width:2.51,depth:.55}
// The entrance, stair and through road remain on the original centre lines.
export const training=wing(1218.5,1305.5,416.5,437.5,'科创实训楼')
export const frontLab=wing(1218.5,1287,424,437.5,training[5])
// Preserve the stagger of the two eastern wings and their original lengths.
export const eastLab=wing(1305.5+teachingShift,1398.5+teachingShift,414,437.5)
export const northLab=wing(1303+teachingShift,1360+teachingShift,372,393)
export const westReturns=[wing(1138,1192,412,421.5),wing(1175,1192,406.5,412)]
export const courtWings=[
  wing(1218.5,1244,408,424),wing(1275,1287,404,424),wing(1239,1287,392,404),
  wing(1234,1244,404,408)
]
export const techBlocks=[westLab,frontLab,eastLab,northLab,...westReturns,...courtWings]
export const lobbyAxis=training[0]
export const lobbyWest=lobbyAxis-10,lobbyEast=lobbyAxis+10
// The north driveway and 创新大道 share a centre line. The four flights
// of entrance steps and their doors sit on the west side of the portal.
export const driveAxis=1248,stairAxis=1233
export const techPassStart={area:'campus',label:'科技楼 · 穿楼通道南口',x:driveAxis,z:456,ground:0,yaw:0,pitch:.055}
export function techGround(block,upper=false){
  const [x,z,w,d,,label]=block
  const a=x-w/2+1.2,b=x+w/2-1.2,n=z-d/2+1.36,s=z+d/2-2.2
  // Recess just the 1F glass. The lobby and the floor slab continue overhead.
  if(block===frontLab)return [wing(a,upper?lobbyWest:driveAxis-5.3,n,s,label),wing(lobbyEast,b,n,s,label)]
  if(!upper&&block===courtWings[2])return [wing(driveAxis+5.3,b,n,s,label)]
  return [wing(a,b,n,s,label)]
}
export const techStart={area:'campus',label:'科技楼 · 棕榈树下',x:1226.12,z:462.85,ground:0,yaw:.25,pitch:.45}

export function techLawn(x,z){
  return x>1215.4&&x<1239&&z>455.9&&z<463.55
}
