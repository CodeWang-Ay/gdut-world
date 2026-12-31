import * as T from 'three'
import {inside,ponds} from './campusPlan.js'
import {onPromenade} from './shorePromenade.js'
import {gardenBridge,gardenTrails,groveBank,grovePath,groveWidth,westTurn,lakeWalk,palmWalk,libraryPlaza,libraryShore,forestShore,shoreSteps,shoreLink,lakeSteps} from './libraryGardenPlan.js'
import {randomSource} from './materials.js'
import {hillHeight,eastApproach,eastStair} from './sportsPlan.js'
import {buildTrees} from './trees.js'

// Reserve the bridge approaches, terraces and the links from the forecourt
// to the west and south stairs before fitting the rows of trees.
const corridors=[
  [eastApproach,eastStair.width/2+.6],
  ...gardenTrails.map(points=>[points,2.95]),[palmWalk,2.2],[lakeWalk,2],
  [[[988.4,687],[1000,687],[1000,657]],3.2],
  [[[1000,714],[1053,714],[1053,743],westTurn],3.1],
  [[[1043,680],[1043,714]],3.1],
  [[[1115,774],[1164,774],[1174,748],[1174,726],[1248,727]],3.4],
  [shoreLink,2.3],[groveBank,2.28],[grovePath,groveWidth/2+1.65],
  ...lakeSteps.map(s=>[[[s.x,s.z],[s.endX,s.end+s.pad]],s.width/2+1.5]),
  [libraryShore,1.35],[forestShore,1.35]
]
function clear(x,z){
  if(x>shoreSteps.west-2&&x<1008&&z>shoreSteps.north-3&&z<shoreSteps.south+3)return false
  if(inside(x,z,ponds[0])||inside(x,z,libraryPlaza))return false
  for(const [points,gap] of corridors)for(let i=1;i<points.length;i++){
    const [u,v]=points[i-1],dx=points[i][0]-u,dz=points[i][1]-v
    const t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
    if((x-u-dx*t)**2+(z-v-dz*t)**2<gap*gap)return false
  }
  return true
}

// Both banks run clockwise around the water. Place small, uneven groups
// of leaves on the wet side of the granite edge, all in a single mesh.
function reeds(group){
  const rnd=randomSource(795),positions=[],colours=[],indices=[]
  const base=new T.Color(0x284834),green=new T.Color(0x588044),gold=new T.Color(0xa5ae4c)
  const tint=new T.Color()
  function tuft(x,z,height){
    const phase=rnd()*Math.PI*2,leaves=11+Math.floor(7*rnd())
    for(let j=0;j<leaves;j++){
      const a=phase+j*2.4,s=Math.sin(a),c=Math.cos(a)
      const spread=j/leaves,lean=height*(.06+.57*spread)
      const h=height*(1.08-.52*spread)*(.74+.36*rnd()),w=.017+.025*rnd()
      const i=positions.length/3
      tint.copy(green).lerp(gold,rnd()*.84)
      // Taller central leaves stand upright. Outer leaves arch over the lake.
      for(const [bend,y,width] of [[0,-.03,w],[.17,h*.59,w*.89],[.58,h*.94,w*.49]]){
        const d=spread*.16+lean*bend,u=x+c*d,v=z+s*d
        positions.push(u-s*width,y,v+c*width,u+s*width,y,v-c*width)
        const colour=bend===0?base:tint
        colours.push(colour.r,colour.g,colour.b,colour.r,colour.g,colour.b)
      }
      positions.push(x+c*(lean+.16*spread),h*(1.17-.34*spread),z+s*(lean+.16*spread))
      colours.push(tint.r*1.3,tint.g*1.3,tint.b*1.1)
      indices.push(i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4,i+3,i+5,i+4,i+4,i+5,i+6)
    }
  }
  const bank=[...forestShore,...libraryShore]
  for(let i=1;i<bank.length;i++){
    const [x,z]=bank[i-1],[u,v]=bank[i]
    const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
    for(let d=1+4*rnd();d<length-1;d+=3+7*rnd()){
      const height=.58+.75*rnd(),n=2+Math.floor(rnd()*4)
      for(let j=0;j<n;j++){
        const t=d+(j-(n-1)/2)*.45,lateral=.44+rnd()*.5
        const a=x+dx*t-dz*lateral,b=z+dz*t+dx*lateral
        if(!inside(a,b,ponds[0])||gardenBridge(a,b,1.8))continue
        tuft(a,b,height*(.65+.42*rnd()))
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  mesh.name='图书馆 · 湖岸水草'
  group.add(mesh)
}

export function plantLibraryGarden(k){
  // Grove edits must not move the woodland on the opposite bank.
  const trees=[],canopy=randomSource(1694),rnd=randomSource(2441577111)
  function plant(x,z,h,gap=4){
    if(!clear(x,z)||onPromenade(x,z,h*.3)||trees.some(a=>(a.x-x)**2+(a.z-z)**2<gap*gap))return false
    const y=hillHeight(x,z)
    trees.push({x,z,y,h})
    k.solid(x,z,.38,.38)
    if(y<.05)k.shadow(x+.14,.06,z-.2,h*.52,h*.46)
    return true
  }
  // Keep the two tree grids parallel to the stone stair. Set the near
  // crowns a little farther back so the opening reads from the south.
  const [[x1,z1],[x0,z0]]=grovePath
  const len=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/len,uz=(z1-z0)/len
  for(let row=-9;row<=5;row++){
    if(row===0)continue
    for(let col=-2;col<=6;col++){
      const u=1.5+col*4.45,v=row*4.8+(row>0?1.85:0)
      const x=x0+u*ux-v*uz,z=z0+u*uz+v*ux
      if(x<1031||z<745.8||x>1081||z>790)continue
      if(!plant(x,z,4.9+canopy()*1.35))continue
      k.cyl(0x887551,x,.026,z,1.16,.057,1.16)
      for(let j=0;j<3;j++){
        const a=j*2*Math.PI/3+.47,s=Math.sin(a),c=Math.cos(a)
        k.line(0xe1d7bb,[x+s*.62,.06,z+c*.62],[x+s*.105,1.16,z+c*.105],.034)
      }
    }
  }
  // The field's tree screen continues along the narrow rectangular inlet.
  const {west,north,south}=shoreSteps
  for(let z=665;z<788;z+=6.85){
    const setback=z>north-3&&z<south+3?3.2:0
    plant(994.7+rnd()*1.2-setback,z,10+rnd()*3.5)
  }
  for(let z=720;z<785;z+=7.2)plant(1004.9+rnd()*.7,z,6.4+rnd()*2.4)
  for(let z=722;z<766;z+=6.4)plant(1029+Math.max(0,z-739)*.36,z,5.8+rnd()*1.6)

  // Leave open lawn in the centre of the spit. Larger crowns frame the
  // south steps and the tips of the coves, with smaller trees on the banks.
  for(const [x,z,h] of [
    [1078,784,7.4],[1084,786,9],[1086,792,7.8],[1073,788,6],[1069,784,8],
    [1100,789,4.1],[1105,794,3.6],[1099,795,3.2],[1106,799,3.7],
    [1131,785,8.8],[1139,781,10],[1142,789,9],[1127,798,6],[1136,800,5],
    [1156,781,9],[1163,786,7],[1160,797,6],[1167,806,6],
    [1130,808,6],[1142,820,5],[1136,831,6],[1143,839,6],[1152,848,5],
    [1160,850,4],[1160,840,5],[1167,831,6],[1151,814,5],
    [1152,819,10],[1156,826,6],[1151,805,7],[1142,799,5]
  ])plant(x,z,h)

  // Staggered woodland across both bridges, then a lighter fringe on the
  // far bank of the eastern cove. The sports hill lifts the western trunks.
  for(const [left,right,top,bottom,pitch] of [[993,1113,785,865,7.6],[1173,1236,757,865,7.8]]){
    for(let z=top;z<=bottom;z+=pitch)for(let x=left;x<=right;x+=pitch){
      const u=x+(rnd()-.5)*4.1,v=z+(rnd()-.5)*4.1
      if(u>1180&&u<1228&&v>778&&rnd()<.35)continue
      plant(u,v,9.8+rnd()*4.6,4.8)
    }
  }

  // Keep the lower landing clear. Set the granite beds in the grass
  // between the two walks, beyond the ends of the stairs.
  const bankTrees=[],shrubs=[]
  for(const z of [north-7,south+6,south+11]){
    const x=1003.3,base=hillHeight(x,z)
    k.out(0xbab4a8,x,base+.069,z,1.05,.15,1.05)
    k.out(0x695240,x,base+.134,z,.88,.04,.88)
    bankTrees.push({x,z,y:base+.15,h:3.05,leafColor:0x396835,crownLift:.14,spread:.87,seed:327+z})
    k.shadow(x,base+.03,z,2.24,2.4)
    k.solid(x,z,1.05,1.05)
  }
  for(const [end,side] of [[north,-1],[south,1]]){
    for(const [x,d,h] of [[996.1,1.45,9.8],[1003,2.1,6.8]]){
      const z=end+d*side
      bankTrees.push({x,z,y:hillHeight(x,z),h,seed:z*10,leafColor:0x527839})
      k.solid(x,z,.38,.38)
    }
    for(let i=0;i<4;i++){
      const x=1001.6+i*.67,z=end+side*(1.1+.37*Math.sin(i))
      shrubs.push({x,z,y:hillHeight(x,z)-.08,h:.83+.21*Math.sin(4*i)})
    }
  }
  for(let z=north+2;z<=south-2;z+=1.1){
    const x=west-.97+.17*Math.cos(z)
    shrubs.push({x,z,y:hillHeight(x,z)-.11,h:1.04+.32*Math.sin(2*z)})
  }
  // Use the same leaf sprays as the courtyard hedges, with small clusters
  // of flowers just above the foliage at the foot of the terrace.
  for(const [cx,cz,span,colour] of [
    [1035,749,5,0xffc979],[1042,764,4,0xe47887],[1053,770,5,0xe57068],
    [1103,780,7,0xf28b8c],[1126,780,7,0xe36168],[1157,783,7,0xfbd696],
    [1110,802,4,0xf3a161],[1137,826,5,0xffd18a],[1164,848,4,0xf4b291],
    [1170,817,6,0xe36b74],[1188,764,8,0xfed292],[1209,765,5,0xf1b69c]
  ]){
    for(let i=0;i<span;i++){
      const x=cx+(i-span/2)*1.1,z=cz+Math.sin(i)*.48,h=.89+rnd()*.46
      if(!clear(x,z)||onPromenade(x,z,h))continue
      shrubs.push({x,z,h})
      k.ell(0x435e32,x,.29*h,z,.96*h,.73*h,.86*h,i)
      k.shadow(x,.061,z,2.8,2)
      for(let n=0;n<5;n++){
        const a=2.4*n+i,r=.54*rnd(),y=h*(.809-r*r*.79)
        const u=x+r*h*Math.cos(a),v=z+r*h*Math.sin(a)
        k.ell(colour,u,y,v,.145,.085,.138,a,.4)
      }
    }
  }
  reeds(k.group)
  if(typeof document!=='undefined')buildTrees(k.group,bankTrees,shrubs)
  return {trees}
}
