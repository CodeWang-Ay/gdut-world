import * as T from 'three'
import {randomSource} from './materials.js'

// A soft, distant horizon for the drone. Keep all geometry beyond the
// playable map, including a gap south of the campus for the river.
// These are background silhouettes, not surveyed buildings or destinations.
export function flightBackdrop(scene){
  const group=new T.Group()
  group.name='航拍 · 远岸与城市轮廓'
  group.visible=false
  const rng=randomSource(1524),blocks=[],trees=[]
  function row(x,z,angle,count,spacing,base){
    const c=Math.cos(angle),s=Math.sin(angle)
    for(let i=0;i<count;i++){
      const dx=i*spacing,dz=(rng()-.5)*19
      const a=x+dx*c+dz*s,b=z-dx*s+dz*c
      const h=base*(.77+.41*rng()),w=23+rng()*13,d=18+rng()*11
      const color=[0x899a9f,0x8d989d,0xa1adb0,0xb1afa7,0x8b9696][Math.floor(rng()*5)]
      blocks.push([a,h/2-1,b,w,h,d,angle,color],[a,h,b,w+1,2,d+1,angle,0xb8bcb7])
      if(h>40)blocks.push([a,h+2,b,w*.6,4,d*.53,angle,0x919e9f])
      for(let y=6;y<h-3;y+=6)blocks.push([a,y,b,w+.3,2.3,d+.3,angle,0x647984])
    }
  }
  // Skew and group the rows to avoid a continuous wall across the skyline.
  for(const [x,z,angle,span] of [[-840,-314,0,3700],[-378,2280,1.57,2460],
    [2130,-380,-1.57,2190],[2460,1510,-2.93,3220]]){
    const c=Math.cos(angle),s=Math.sin(angle)
    // A muted tree-lined bank hides the join with the edge of the map.
    const ox=x+c*span/2,oz=z-s*span/2
    blocks.push([ox-368*s,-2,oz-368*c,span+90,4,852,angle,0x748977])
    for(let k=0;k<7;k++){
      const bank=k*105+20
      blocks.push([ox-bank*s,.1,oz-bank*c,span,.1,12,angle,0x929f95])
    }
    for(let i=0;i<span;i+=257+rng()*202){
      for(let j=0;j<4;j++){
        const h=j*140+rng()*63
        row(x+c*i-s*h,z-s*i-c*h,angle+.38*(rng()-.5),3+Math.floor(rng()*4),48+rng()*17,
          j===0?7+13*rng():18+74*rng()**2)
      }
    }
    for(let i=0;i<span;i+=6){
      const h=rng()*66-53+9*Math.sin(i*.014)
      const size=7+rng()*10
      trees.push([x+c*i-s*h,3,z-s*i-c*h,size*1.5,size*.62,size,rng()*3,
        [0x627f72,0x55766b,0x718b77,0x768b78][Math.floor(rng()*4)]])
    }
  }
  function batch(geometry,rows){
    const mat=new T.MeshLambertMaterial(),mesh=new T.InstancedMesh(geometry,mat,rows.length)
    const obj=new T.Object3D(),tint=new T.Color()
    rows.forEach(([x,y,z,w,h,d,a,col],i)=>{
      obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.y=a;obj.updateMatrix()
      mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,tint.setHex(col))
    })
    group.add(mesh)
  }
  batch(new T.BoxGeometry(),blocks)
  batch(new T.IcosahedronGeometry(1),trees)
  scene.add(group)
  return group
}
