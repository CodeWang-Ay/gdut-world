import {buildLectureHall,lectureFront,lectureHall} from './lectureHall.js'
import {hallWest,galleryAxis as right,galleryEast,teachingShift} from './teachingShift.js'

// The west gallery stays by 创新大道. The east gallery meets both
// classrooms, the recessed door at 科技楼 and the end frame at 工四.
const left=1258
export const techDoorZ=435.1
export const westFlight={x:left,z:670,w:5.6,dir:1,base:0,flights:3,count:12,tread:.36,rest:1.6}
// Both stairs land on the same line. The right edge touches the 工四 gallery.
export const eastFlight={...westFlight,x:hallWest-westFlight.w/2}
export const teachingEdge=[
  [1260.8,670],[1255.2,670],[1255.2,662],
  [1255.2,608],[1231,608],[1231,596],[1255.2,596],
  [1255.2,508],[1231,508],[1231,488],[1255.2,488],
  [1255.2,437.5],[1260.8,437.5],[1260.8,488],[hallWest,488],
  [hallWest,techDoorZ],[galleryEast,techDoorZ],[galleryEast,488],[galleryEast,508],
  [galleryEast,596],[galleryEast,608],[galleryEast,662]
]
const opening=(a,b,lo,hi)=>[[a,lo],[a,hi],[b,hi],[b,lo]]
export const teachingCourts=[
  [[1260.8,508],[1260.8,596],...lectureFront,[hallWest,596],[hallWest,508]],
  opening(1260.8,hallWest,608,662),
  opening(1297,1300.6,491,494.6),opening(1297,1300.6,501.4,505)
]

// Route from either longitudinal gallery via the nearest cross deck,
// avoiding the two courts and both light wells in the wider north deck.
export function teachingExit(x,z){
  const turns=[],u=x<lectureHall.x?left:right
  if(z<662){
    if(z>=488&&z<=508){
      // Clear the back of either light well before turning west.
      if(x>1296&&x<1301.6&&Math.abs(z-498)>3){
        const edge=498+Math.sign(z-498)*8.5
        turns.push([x,edge],[right,edge])
      }else turns.push([x,498],[u,498])
    }else if(z>=lectureHall.south-lectureHall.recess&&z<608)turns.push([x,602],[u,602])
    else turns.push([u,z])
    turns.push([u,666])
  }else if(z>670)turns.push([right,z],[right,666])
  else turns.push([x,666])
  turns.push([left,666],[left,670])
  return turns
}

const ivory=0xeee7d8,stone=0xc6baaa,trim=0x9a9387,glass=0x365565
const sides=[-1,1]

export function buildTeachingArcade(k,deckHeight){
  const {box,out,solid,sign}=k
  function pier(x,z){
    const y=deckHeight(z)
    out(ivory,x,(y-.53)/2,z,.58,y-.53,.58)
    box(0x8e877d,x,.36,z,.69,.72,.69)
    out(stone,x,y-.77,z,.96,.52,.96)
    solid(x,z,.66,.66)
  }
  // No foundations in the east-west avenues at z=451, 647, or the
  // transverse footpath at 568. Leave the former arcade's axes clear.
  for(const x of [left,right]){
    const half=x===left?2.8:(galleryEast-hallWest)/2
    for(const [a,b,n] of [[458,488,4],[508,561,7],[575,596,3],[608,639,4],[655,669,2]]){
      for(let i=0;i<=n;i++){
        const z=a+(b-a)*i/n
        if(z<669)for(const s of sides)pier(x+s*(half-.48),z)
        box(trim,x,deckHeight(z)+.01,z,2*half-.3,.017,.063)
      }
    }
    for(const z of [443,498,602,666]){
      if(x===right&&(z===498||z===602))continue // main classroom doors
      for(const s of sides)pier(x+s*(half-.48),z)
    }
    for(const s of sides){
      for(const [a,b] of [[438,488],[508,596],[608,662]]){
        const dy=deckHeight(a)-deckHeight(b)
        box(0xb0a79a,x+s*(half-.38),deckHeight((a+b)/2)+.01,(a+b)/2,.105,.018,
          Math.hypot(b-a,dy),0,Math.atan2(dy,b-a))
      }
    }
  }
  for(const [z,depth] of [[498,20],[602,12],[666,8]]){
    const y=deckHeight(z)
    const a=z===666?1260.8:1231,b=z===666?hallWest:galleryEast
    for(let x=a+6;x<b;x+=6){
      // Stop transverse paving seams short of the open light wells.
      if(z===498&&x>1296&&x<1301)continue
      box(trim,x,y+.01,z,.058,.017,depth-.36)
    }
    for(const s of sides){
      const v=z+s*(depth/2-.51)
      for(const x of [1265,1271.5,1278.5,1285,1297.5,1304.5,1311.5,1318.5]){
        if(z===602&&s<0&&Math.abs(x-lectureHall.x)<lectureHall.half)continue
        const byStair=z===666&&s>0&&Math.abs(x-eastFlight.x)<eastFlight.w/2
        pier(byStair?eastFlight.x-eastFlight.w/2-1:x,v)
      }
      if(z===666)continue
      for(const x of [1233.8,1240.6])pier(x,v)
      const face=z+s*(depth/2+.18)
      box(0xc74729,1248,y-.2,face,14.8,.65,.11)
      sign(1248,y-.2,face+s*.065,9,.62,s>0?0:Math.PI,
        z===498?'教四　　创新大道　　教二':'教三　　创新大道　　教一','','#ba412a')
    }
    if(z===666)continue
    box(0xc54b2b,hallWest-3.8,y-.19,z+depth/2+.18,7.02,.6,.095)
    sign(hallWest-3.8,y-.19,z+depth/2+.237,5.7,.55,0,z===498?'第二教学楼':'第一教学楼','','#c54b2b')
    // Keep the glazed west vestibule. The east ends meet 教一 / 教二 flush.
    const x=1231
    out(ivory,x+1.22,y+1.78,z,2.46,3.56,7.8)
    box(glass,x+2.47,y+1.53,z,.11,3.06,6.98)
    for(let j=-2;j<=2;j++)box(0x91a0a0,x+2.55,y+1.53,z+j*1.15,.076,3.06,.093)
    out(stone,x+1.38,y+3.7,z,2.95,.32,8.3)
  }
  for(const x of [1255.02,hallWest-.18]){
    box(0xca4824,x,deckHeight(637)-.21,637,.1,.62,9.6,0,Math.atan2(deckHeight(632)-deckHeight(642),10))
  }
  buildLectureHall(k,deckHeight(lectureHall.south))
}

// Separate clusters either side of the lecture hall preserve both long
// sightlines. Reserve a gap down the middle of each court for pedestrians.
export const roundBeds=[[1265,700],[1269,713],[1306,701],[1305.5,713]]
export const teachingPalms=[[1278,539,.93],[1283,542,1.03],[1287,537,.87],
  [1298,540,1.09],[1304,543,.94],[1308,538,.87],
  [1264,621,.72],[1279,615,.68],[1285,628,.81],[1272,674,.82]]
export const arcadeTrees=[
  ...roundBeds.map(([x,z],i)=>[x,z,i%2?6.3:8.4,0xbce46f]),
  [1266,463,11],[1273,468,14],[1281,463,12],[1267,477,13],[1283,479,14],
  [1266,516,13],[1274,514,14],[1283,517,13],[1286,526,12],
  [1268,525,15],[1275,530,13],[1266,535,14],[1271,543,15],
  [1299,514,12],[1309,520,15],[1316,514,11],[1301,528,11],[1316,531,14],
  [1314,542,15],[1307,544,10],[1276,544,11],
  // Stagger crowns between the two paths, keeping taller trunks far
  // enough from the walls for the canopy to shade the roof edges.
  [1267,548,12],[1269.6,553,19,0xb3c6ba],[1266,558,13],[1268.3,563,17,0xadbdc0],
  [1266,572,13],[1269,575,17,0xa3c2be],[1267,581,14],[1269.6,585,18.5,0xb0bbb5],[1269,590,13],
  [1314.6,550,17,0xb3c1b7],[1318,555,13],[1315.3,561,17.5,0xb5cbb3],[1311.2,564,9],
  [1314,573,19,0xa7b9c3],[1317,578,13],[1315,582,19,0xb4c5b1],[1317,587,12],[1313,590,14],
  [1267,615,8],[1271,622,8],[1284,614,8],[1266,628,9],
  [1281,624,8],[1284,635,9],[1270,636,8.6],[1264,635,9],
  [1265,656,8],[1270,657,8],[1280,656,8],[1284,656,8],
  // Two clusters wrap the head of the plaza. Keep the stair runs,
  // both cross aisles at their feet and the central walk open.
  [1266,679,12],[1271,683,13.5],[1279,681,12.6],[1286,684,11.5],
  [1295,681,11.8],[1302,679,13],[1303,685,10.6],[1311,679,10.2],
  [1264,686,11.4],[1263,693,12.7],[1271,690.5,10.7],[1280,688,11],
  [1298,687,11.2],[1303,693,12.5],[1319,696,10.3],
  // Small trees along 创新大道, a deeper grove on the 工四 side.
  ...Array.from({length:13},(_,i)=>[1257.5,699+i*5.55,7.6+i%3*.42]),
  [1313,702,11.3],[1318,708,13],[1312,713,11.5],[1305,721,11.8],
  [1318,718,12.6],[1311,724,13.7],[1305,731,10.7],[1318,730,12],
  [1310,735,12.8],[1317,741,12.6],[1309,745,10.3],[1315,750,12.2],
  [1308,755,12],[1313.5,758,12.9],[1307,764,10.5],[1315,767,11.8],
  [1305,774,10.8],[1314,776,12.5],[1299,779,9.8],
  [1260,773,10.2],[1266,776,10.5],[1272,778,9.4],[1279,779,10],
  [1299,617,10],[1299,636,12],
  [1307,466,12],[1315,474,11],[1314,624,10],
  ...[[1357,534,11],[1365,531,14],[1375,530,12],[1383,534,10],
  [1357,564,13],[1364,571,11],[1379,571,13],[1385,566,12]].map(([x,z,h])=>[x+teachingShift,z,h])
]
