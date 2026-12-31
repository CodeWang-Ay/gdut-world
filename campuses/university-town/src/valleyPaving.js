import * as T from 'three'
import {paint,grain,randomSource} from './materials.js'
import {teachingNodes} from './teachingRoads.js'
import {challengeTracks,libraryJunction,libraryTables} from './crossingPlan.js'
import {paintChallengeTracks,paintLibraryCrossing} from './crossingPaint.js'
import {crossingSurface,registerCrossingSlabs} from './crossingSurface.js'

const {west,east,north,brickEnd}=libraryJunction
// 挑战路 is 13 m wide. The east walk meets the 创谷 apron at x=1015.
// Leave both driveway crossings open along the cultural centre.
export const challengeWalks=[
  [1006.75,1015,467,brickEnd],
  [993.25,986.75,467,475.7],
  [993.25,986.75,482.25,579.75],
  [993.25,986.75,586.3,brickEnd]
]
const level=.089,lip=.116
const firstPalm=469,spacing=10.4
export const westCornerPalms=[[989.95,616],[989.95,626]]

// Use the same surfacing as 世界的十字路口, with the stem facing north.
// The outer cycle strips fit between the brick islands and the tree wells.
const [cx,cz]=teachingNodes.libWest
const junctionSlabs=[
  [-west,-7.35,east,-4.2,level],[-west,-4.2,east,8,.044],
  [-23,8,-13.25,16,.095],[-13.25,8,13.25,16,.044],[13.25,8,25,16,.095],[25,8,31,8.65,.044],
  [-16.5,16,-13.25,north,.095],[-6.5,16,6.5,north,.044],[15,16,18.15,north,.095]
]

function libraryTurns(k){
  const mesh=crossingSurface(paintLibraryCrossing,junctionSlabs,libraryTables,[-32,-9,69,53])
  mesh.name='图书馆西门 · 丁字路口蓝色铺装'
  mesh.scale.z=-1
  mesh.position.set(cx,0,cz)
  k.group.add(mesh)
}

// One repeat per tree pit. The joints belong to the texture so
// oblique and distant views don't have thousands of overlapping faces.
function brickwork(c,w,h){
  const rnd=randomSource(542)
  const clay=['#d46e49','#d7734d','#d97851','#c86443','#d57049','#da8059']
  const red=['#b6533d','#bf593d','#c26043','#c46547']
  const sand=['#f0ca8c','#f1d29e','#edd09a']
  c.fillStyle='#92543e';c.fillRect(0,0,w,h)
  const brick=(x,y,b,d,tones)=>{
    c.fillStyle=tones[Math.floor(rnd()*tones.length)]
    c.fillRect(x+.5,y+.5,b-1,d-1)
    c.fillStyle='#ffe6c746'
    c.fillRect(x+1,y+1,b-2,1);c.fillRect(x+1,y+1,1,d-2)
    c.fillStyle='#642f253e';c.fillRect(x+1,y+d-2,b-2,1)
  }
  // Running bond, with a pair of buff courses framing the clear walking lane.
  for(let i=0;i<40;i++){
    const tones=i===2||i===14||i===37?sand:i<2||i>14?red:clay
    for(let j=-1;j<25;j++)brick(i*20,j*40+(i%2)*20,20,40,tones)
  }
  for(let x=0;x<w;x+=40)brick(x,490,40,20,sand)
  // Flush storm drains along the kerb, outside the walking lane.
  const y=250
  c.fillStyle='#d1ae85';c.fillRect(2,y-38,36,76)
  c.fillStyle='#625e55';c.fillRect(5,y-35,30,70)
  for(let j=-29;j<32;j+=6){
    c.fillStyle='#292e2d';c.fillRect(8,y+j,24,3)
    c.fillStyle='#999587';c.fillRect(8,y+j+3,24,1)
  }
  grain(c,w,h,rnd,24)
}

export function valleyPaving(k){
  libraryTurns(k)
  const [[left,start,,end],[,,right]]=challengeTracks
  const tracks=crossingSurface(paintChallengeTracks,challengeTracks,[],[left,start,right-left,end-start])
  tracks.name='挑战路 · 双侧自行车道'
  k.group.add(tracks)
  const map=typeof document==='undefined'?null:paint(800,1000,brickwork)
  const material=new T.MeshLambertMaterial({map,color:map?0xffffff:0xcd6746})
  for(const [edge,end,north,south] of challengeWalks){
    const width=Math.abs(end-edge),length=south-north,side=Math.sign(end-edge)
    const geo=new T.PlaneGeometry(width,length).rotateX(-Math.PI/2)
    const {position,uv}=geo.attributes
    for(let i=0;i<position.count;i++){
      const u=(side*position.getX(i)+width/2)/8.25
      uv.setXY(i,u,(firstPalm-(north+south)/2-position.getZ(i))/spacing)
    }
    const floor=new T.Mesh(geo,material)
    floor.name=side>0?'挑战路 · 创谷橙砖步道':'挑战路 · 文化活动中心橙砖步道'
    floor.position.set((edge+end)/2,level,(north+south)/2)
    floor.receiveShadow=true
    k.group.add(floor)
    const step=length/Math.ceil(length/1.5)
    for(let z=north+step/2;z<south;z+=step)
      k.box(0xb6ac96,edge-side*.125,lip/2,z,.25,lip,step-.02)
  }
  // The bordering bricks follow actual palm positions, leaving the
  // entrance to the covered east–west walk clear.
  const positions=[]
  for(let z=firstPalm;z<635;z+=spacing){
    if(Math.abs(z-568)<=6)continue
    positions.push([1012,z])
  }
  for(const [x,z] of [...positions,...westCornerPalms])for(const s of [-1,1]){
    k.box(0xeac597,x+s*1.59,.095,z,.18,.022,3.36)
    k.box(0xeac597,x,.095,z+s*1.59,3,.022,.18)
  }
  return positions
}

export function registerValleyPaving(paving){
  registerCrossingSlabs(paving,challengeTracks,0,0)
  registerCrossingSlabs(paving,junctionSlabs,cx,cz,-1)
  for(const [edge,end,north,south] of challengeWalks){
    const mid=(north+south)/2,length=south-north
    paving.add((edge+end)/2,mid,Math.abs(end-edge),length,level)
    paving.add(edge-Math.sign(end-edge)*.125,mid,.25,length,lip)
  }
}
