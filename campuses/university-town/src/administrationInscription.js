import * as T from 'three'
import {axes,lakeDoor} from './administrationPlan.js'

// 临湖立面「行 政 楼」. Outlines on a 100-unit square, measured down
// from the top left. The exposed sides stay visible from the driveway.
function lettering(){
  const shapes=[]
  function contour(at,points,hole=false){
    const path=hole?new T.Path():new T.Shape()
    for(let i=0;i<points.length;i+=2){
      const x=at+(points[i]-50)*.0046,y=(50-points[i+1])*.0044
      if(i===0)path.moveTo(x,y)
      else path.lineTo(x,y)
    }
    path.closePath()
    if(hole)shapes.at(-1).holes.push(path)
    else shapes.push(path)
  }
  const pitch=.68
  // 行
  contour(-pitch,[25,2,36,8,28,19,17,29,8,35,2,24,15,15])
  contour(-pitch,[27,27,39,33,30,47,30,98,17,98,17,61,8,68,2,56,15,44])
  contour(-pitch,[45,9,93,9,93,21,45,21])
  contour(-pitch,[39,37,98,37,98,49,82,49,82,86,80,93,74,97,54,97,51,84,66,84,68,82,68,49,39,49])
  // 政
  contour(0,[4,9,48,9,48,21,37,21,37,41,48,41,48,52,37,52,37,73,50,70,50,81,4,93,1,80,8,79,8,37,19,37,19,77,25,76,25,21,4,21])
  contour(0,[59,2,71,5,67,19,98,19,98,31,91,31,88,50,83,63,78,72,88,81,99,87,91,98,80,91,70,82,60,90,47,98,40,88,55,80,63,72,57,60,53,47,50,51,43,40,51,28,56,15])
  contour(0,[63,31,62,34,65,49,70,61,75,49,78,31],true)
  // 楼
  contour(pitch,[15,3,26,3,26,22,36,22,36,33,26,33,26,38,39,53,32,62,26,52,26,98,15,98,15,60,6,77,1,64,8,51,14,33,3,33,3,22,15,22])
  contour(pitch,[60,2,71,2,71,22,96,22,96,32,80,32,89,39,99,43,93,52,80,45,71,37,71,49,60,49,60,38,51,46,41,52,34,43,44,38,51,32,37,32,37,22,60,22])
  contour(pitch,[39,9,48,4,58,16,48,21])
  contour(pitch,[75,16,84,4,94,9,84,21])
  contour(pitch,[54,49,66,51,63,56,98,56,98,66,88,66,84,75,79,82,97,89,90,99,69,89,55,95,36,99,31,89,47,87,56,84,39,78,47,66,34,66,34,56,51,56])
  contour(pitch,[58,66,53,73,68,78,73,73,76,66],true)

  const geometry=new T.ExtrudeGeometry(shapes,{
    depth:.046,bevelEnabled:true,bevelSize:.002,bevelThickness:.003,bevelSegments:1
  })
  geometry.clearGroups()
  const normals=geometry.getAttribute('normal')
  const face=new T.Color(0x143e76),edge=new T.Color(0x0b2546)
  const colors=new Float32Array(normals.count*3)
  for(let i=0;i<normals.count;i++)(normals.getZ(i)>.5?face:edge).toArray(colors,i*3)
  geometry.setAttribute('color',new T.BufferAttribute(colors,3))
  return geometry
}

export function buildLakePortico(group,{box},floor,front){
  // The name is on the beam over bay 9, just inboard of the median pier.
  const name=new T.Mesh(lettering(),new T.MeshStandardMaterial({
    vertexColors:true,roughness:.48,metalness:.12
  }))
  name.name='行政楼 · 临湖题字'
  name.position.set(axes[9]-1.87,floor-.36,front+.004)
  name.castShadow=name.receiveShadow=true
  group.add(name)

  // Painted soffit and ribs under the high canopy. The two lower
  // galleries are set back at the entrance, behind the tall piers.
  const w=axes[9]-axes[7],d=front-lakeDoor.z
  const mid=axes[7]+w/2,z=front-d/2,y=floor-.75
  box(0xe7dccb,mid,y-.004,z,w-.08,.017,d-.07)
  for(const [start,end] of [[axes[7],axes[8]],[axes[8],axes[9]]]){
    for(let i=0;i<3;i++){
      const x=start+(end-start)*i/3
      box(0xf2ebdd,x,y-.177,z,i===0 ? .41 : .24,.365,d-.06)
    }
  }
  box(0xf2ebdd,axes[9]-.21,y-.177,z,.4,.365,d-.06)
  for(const v of [front-.21,front-d/3,front-2*d/3,lakeDoor.z+.19])
    box(0xf1e9da,mid,y-.145,v,w-.04,.302,.34)
}
