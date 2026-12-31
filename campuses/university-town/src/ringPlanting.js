import * as T from 'three'
import {randomSource} from './materials.js'
import {buildTrees} from './trees.js'
import {medianHalf,ringPointAt} from './ringSection.js'

// Keep the planting on its own random stream. Neither a new kerb nor a
// change to the hedges should reshuffle the campus woodland.
export function plantRingMedian(group,segments){
  const rnd=randomSource(5203),trees=[],tiles=new Map(),ground=.17
  const palettes=[0x648743,0x507636,0x7d9d3c,0x91a93e,0x577f37]
  const crowns=[0xedf5c9,0xcde6c4,0xf5f49a,0xc5e6ac]
  function bush(s,t,offset,h,tint){
    const [x,z]=ringPointAt(s,t,offset)
    const key=Math.floor(x/120)*100+Math.floor(z/120)
    if(!tiles.has(key))tiles.set(key,[])
    tiles.get(key).push({x,z,h,tint})
  }
  for(const s of segments){
    const length=s.length-s.start-s.end
    // Half a planting interval at each bend keeps the two rows in step.
    // Leave another four metres clear at the ends of each traffic island.
    const from=s.start+(s.start?4:0),to=s.length-s.end-(s.end?4:0)
    const n=Math.round((to-from)/7.8)
    for(let i=0;i<n;i++){
      const t=from+(i+.45+.1*rnd())*(to-from)/n
      const [x,z]=ringPointAt(s,t,.32*(rnd()-.5))
      const tint=crowns[Math.floor(rnd()*crowns.length)]
      trees.push({x,z,y:ground,h:5.6+1.68*rnd(),tint,median:true})
    }
    // The rounded ends stay grass-only, with low borders immediately behind.
    const head=s.start?medianHalf:0,tail=s.end?medianHalf:0
    const count=Math.floor((length-head-tail)/1.34)
    for(let i=0;i<count;i++){
      const d=head+(i+.5)*(length-head-tail)/count,t=s.start+d
      const sight=(s.start&&d<5)||(s.end&&length-d<5)
      // Pair two low borders with irregular, taller masses in the middle.
      const tint=palettes[Math.floor(i/6)%palettes.length]
      for(const side of [-1,1]){
        const offset=side*(medianHalf-1.37+.12*rnd())
        bush(s,t,offset,(sight?.58:.84)+.12*rnd(),tint)
      }
      if(!sight&&i%3)bush(s,t,(rnd()-.5)*.68,1.08+.43*rnd(),palettes[i%palettes.length])
    }
  }
  // A single shrub supplies the leaf sprays for the entire circuit.
  // Distant tiles draw the same instances as simple rounded clumps.
  const sample=new T.Group(),obj=new T.Object3D(),color=new T.Color()
  buildTrees(sample,[],[{x:0,z:0,h:1,tint:0xffffff,seed:57}])
  const shrub=sample.children[0]
  const shape=new T.IcosahedronGeometry(.8,0).scale(1,.62,1).translate(0,.36,0)
  const plain=new T.MeshLambertMaterial()
  for(const rows of tiles.values()){
    const lod=new T.LOD(),near=new T.InstancedMesh(shrub.geometry,shrub.material,rows.length)
    const far=new T.InstancedMesh(shape,plain,rows.length)
    for(const {x,z} of rows){lod.position.x+=x;lod.position.z+=z}
    lod.position.multiplyScalar(1/rows.length)
    rows.forEach(({x,z,h,tint},i)=>{
      obj.position.set(x-lod.position.x,ground,z-lod.position.z)
      obj.rotation.y=rnd()*Math.PI*2
      obj.scale.setScalar(h)
      obj.updateMatrix()
      near.setMatrixAt(i,obj.matrix)
      near.setColorAt(i,color.setHex(tint).multiplyScalar(.86+.26*rnd()))
    })
    far.instanceMatrix=near.instanceMatrix
    far.instanceColor=near.instanceColor
    near.receiveShadow=far.receiveShadow=true
    lod.name='外环路 · 中央绿篱'
    lod.addLevel(near,0)
    lod.addLevel(far,137,.1)
    group.add(lod)
  }
  return trees
}
