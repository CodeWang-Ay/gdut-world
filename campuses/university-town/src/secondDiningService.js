import {parkCar} from './parkedCars.js'
import {buildGrove} from './trees.js'
import {serviceRoof} from './secondDiningRoof.js'
import {plinth,wingEnd,southEnd,north} from './secondDiningPlan.js'
import {randomSource} from './materials.js'

const stone=0xd9d1bc,white=0xf2efe4,steel=0x656c70,glass=0x344651,roof=11.73
const sides=[-1,1]

// Seen from the west the lower service floors have three narrow bands of
// windows rather than the two tall glazed storeys facing the dorms.
function serviceWing({group,out,windowWall,box,column,ell,solid}){
  const rand=randomSource(721)
  for(const [x,z,a,length] of [[-33,-11,-Math.PI/2,38],[(north.back-33)/2,-30,Math.PI,north.back+33],
    [(-33+southEnd)/2,wingEnd,0,33+southEnd],[southEnd,19.5,-Math.PI/2,31-wingEnd]]){
    const ux=Math.cos(a),uz=-Math.sin(a),balconies=x===-33
    const strip=(c,t,y,d,w,h,l)=>out(c,x+ux*t-uz*d,y,z+uz*t+ux*d,w,h,l,a)
    const bays=Math.round(length/3.6),span=length/bays
    for(let i=0;i<3;i++){
      const y=i*3.89
      windowWall(Math.round(length)*3+i,0,bays,glass,x-uz*.255,y+2.12,z+ux*.255,length-.52,2.19,.12,a)
      strip(0x758588,0,y+2.88,.33,length-.52,.5,.045)
      strip(white,0,y+3.78,.54,length+.2,.33,balconies?2.33:1.37)
      strip(stone,0,y+.85,.46,length,.23,.61)
      for(let j=0;j<bays;j++){
        const t=(j+.5)*span-length/2
        strip(stone,t-span/2+.2,y+2,.39,.52,3.67,.4)
        strip(0x9a9c94,t,y+2.17,.36,.08,2.23,.09)
        if((i+j)%3===1){
          strip(white,t+1,y+1.41,.57,.96,.69,.54)
          for(let k=-2;k<=2;k++)strip(steel,t+1,y+1.41+k*.095,.86,.73,.049,.06)
        }
      }
      if(!balconies||i===0)continue
      for(const dy of [.27,.57,.91])strip(steel,0,y+dy,1.61,length,.062,.069)
      for(let j=0;j<=bays;j++)strip(white,j*span-length/2,y+.47,1.61,.09,1.11,.1)
      if(i===1){
        strip(stone,0,y+.22,1.54,length,.45,.54)
        for(let j=0;j<76;j++){
          const v=z+j*.49-18.5
          const h=.43+rand()*1.95
          ell(j%2?0x507a45:0x6b8949,x-1.86,y+.57-h/2,v,.59,h,.85)
        }
      }
    }
    strip(stone,0,roof+.28,.1,length,.59,.38)
  }
  // Recessed service gate and small planted islands by the car park.
  out(0x25313b,-33.49,1.28,-22,.41,3.56,4.4)
  for(const z of [-24.38,-19.62]){
    out(white,-34.14,1.38,z,1.56,3.69,.37)
    solid(-34.14,z,1.56,.37)
  }
  solid(-33.49,-22,.41,4.4)
  for(let j=0;j<6;j++)box(steel,-33.74,2.39+j*.12,-22,.11,.07,4.4)
  out(white,-34.65,3.34,-22,3.56,.23,5.8)
  const trees=[]
  for(const [z,length] of [[-10.6,13.2],[2.75,7.6]]){
    out(stone,-35.54,-.28,z,2.21,.43,length)
    box(0x466d32,-35.54,.17,z,2.08,.62,length-.15)
    for(let t=.9;t<length;t+=2.65){
      // The west stair runs directly behind this wall. Keep tree crowns in the planter strip.
      trees.push({x:-36.19,y:-.36,z:z+t-length/2,h:4.38+rand()*.79})
    }
    solid(-35.54,z,2.21,length)
  }
  // A break in the trees keeps the loading entrance visible from the drive.
  for(const [x,z,h] of [[-31,-34,11],[-24,-34,9],[-18,-34.5,12],[-10,-34,10],[-4,-34,11],
    [-36,15,8],[-31,19,10],[-25,23,11],[-19,25,10],[-15,28,10]]){
    trees.push({x,y:-plinth,z,h})
    solid(x,z,.58,.58)
  }
  if(typeof document!=='undefined')buildGrove(group,trees)
  // Small delivery awning in the recess between the two wings.
  for(let i=0;i<6;i++){
    box(0x54768a,-20.32,.035,9.61+i*.73,.78,1.04,.66)
    box(0x86a4bb,-20.32,.58,9.61+i*.73,.81,.07,.69)
  }
  out(stone,-12.9,5.49,23.2,1.72,.25,13.4)
  for(const z of [18,20.5,23,25.5,28]){
    out(0x4379a2,-12.88,5.98,z,.64,.86,.76)
    box(0xa6bbcd,-12.88,6.43,z,.68,.08,.8)
  }
  out(0x456077,-17,1.12,8.84,4.4,3.15,.32)
  solid(-17,8.84,4.4,.32)
  solid(-20.32,11.44,.78,4.34)
  for(const x of [-21,-13])for(const z of [9,14]){
    column(steel,x,1.43,z,.18,3.8,.18)
    solid(x,z,.2,.2)
  }
  out(0x708ca0,-17,3.44,11.5,9.35,.2,6.9)
  for(let i=-4;i<=4;i++)box(0x98acb8,-17+i,3.56,11.5,.09,.06,6.85)
}

function parking({floor,box:b,group,parkedSolid}){
  const y=.035-plinth
  floor([[-58,-36],[-33.5,-36],[-33.5,6],[-58,6]],y,'#d4d3c9')
  for(const side of sides){
    const x=-46.7+side*6.85
    for(let i=0;i<=11;i++)b(white,x,y+.016,-30.75+i*3.15,5.66,.024,.093)
    for(let i=0;i<11;i++){
      const z=-29.18+i*3.15
      b(white,x+side*2.81,y+.016,z,.1,.025,3.19)
      for(const t of sides)b(0x717571,x+side*2.17,y+.067,z+t*.61,.17,.14,.58)
      if(!(side<0?[2,4,5,6,8,9]:[0,1,3,4,5,7]).includes(i))continue
      const color=[0x1e3c5a,0xf5f5f1,0x253445,0xebefed,0xe2e3e3,0x334c64,0xf2f3eb,0x343942,0x21354a,0xe3e5df][i]
      // Leave the longest rear bumper clear of the canteen's west boundary.
      const u=side>0?x-.7:x
      parkCar(group,{x:u,y,z,yaw:side*Math.PI/2,color})
      parkedSolid('car',u,z,4.5,1.82)
    }
  }
}

export function buildDiningService(kit){
  serviceWing(kit)
  serviceRoof(kit)
  parking(kit)
}
