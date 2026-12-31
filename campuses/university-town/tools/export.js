import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { paint, randomSource, noiseTexture } from '../src/materials.js'
import { library } from '../src/library.js'
import { dormitory } from '../src/east.js'
import { buildRoom532 } from '../src/room532.js'
import { buildCanteen } from '../src/canteen.js'
import { buildDoor } from '../src/staircase.js'
import { buildAtrium } from '../src/atrium.js'

// A tiling PBR substitute for the view-dependent WebGL curtain wall.
// Sixteen panes on each axis, aligned across the balcony openings.
function facadeMaterial() {
  const rand = randomSource(169)
  const map = paint(1536,768,(ctx,w,h) => {
    ctx.fillStyle='#172d40'
    ctx.fillRect(0,0,w,h)
    for(let j=0;j<16;j++) for(let i=0;i<16;i++) {
      const x=96*i, y=48*j
      const k=Math.round((rand()-.45)*21)-(rand()>.979?26:0)
      const pane=ctx.createLinearGradient(x,y,x+7,y+48)
      pane.addColorStop(0,`rgb(${84+k},${128+k},${155+k})`)
      pane.addColorStop(1,`rgb(${77+k},${118+k},${148+k})`)
      ctx.fillStyle=pane
      ctx.fillRect(x+1,y+1,94,46)
      ctx.fillStyle='#a7c1d599'
      ctx.fillRect(x+2,y+46,92,1)
    }
  })
  return new T.MeshStandardMaterial({map,roughness:.24,metalness:.19})
}

// A batch becomes one indexed mesh. This avoids requiring a glTF instancing
// extension in the editor. Local face colours and each object's linear tint
// are multiplied before packing them as standard COLOR_0 vertex data.
function flatten(source, glass) {
  const geo=source.geometry
  const {position,normal,color,uv}=geo.attributes
  const count=source.isInstancedMesh ? source.count : 1
  const vertices=count*position.count
  const mesh=new T.BufferGeometry()
  const allocate=(name,len,Type=Float32Array) => {
    const attr=new T.BufferAttribute(new Type(vertices*len),len,Type===Uint8Array)
    mesh.setAttribute(name,attr)
    return attr
  }
  const pos=allocate('position',3), norm=allocate('normal',3)
  const tex=(glass || source.material.map) && allocate('uv',2)
  const tint=(color || source.instanceColor || glass) && allocate('color',3,Uint8Array)
  const indexCount=geo.index?.count ?? position.count
  const IndexType=vertices<65535 ? Uint16Array : Uint32Array
  const indices=new IndexType(count*indexCount)
  const matrix=new T.Matrix4(), normalMatrix=new T.Matrix3()
  const p=new T.Vector3(), n=new T.Vector3(), c=new T.Color()
  for(let i=0;i<count;i++) {
    if(source.isInstancedMesh) source.getMatrixAt(i,matrix)
    matrix.premultiply(source.matrixWorld)
    normalMatrix.getNormalMatrix(matrix)
    if(source.instanceColor) source.getColorAt(i,c)
    const base=i*position.count
    for(let k=0;k<position.count;k++) {
      const j=base+k
      p.fromBufferAttribute(position,k).applyMatrix4(matrix)
      n.fromBufferAttribute(normal,k).applyNormalMatrix(normalMatrix)
      pos.setXYZ(j,p.x,p.y,p.z)
      norm.setXYZ(j,n.x,n.y,n.z)
      if(glass) {
        const u=Math.abs(n.x)>.6 ? p.z : p.x
        const v=Math.abs(n.y)>.6 ? p.z : p.y-15.6
        tex.setXY(j,u/(16*90/56),v/(16*.8))
        const shade=.49+.51*T.MathUtils.smoothstep(p.y,9,37)
        tint.setXYZ(j,shade,shade,shade)
      } else {
        if(tex) tex.setXY(j,uv.getX(k),uv.getY(k))
        if(tint) tint.setXYZ(j,c.r*(color?.getX(k)??1),c.g*(color?.getY(k)??1),c.b*(color?.getZ(k)??1))
      }
    }
    for(let k=0;k<indexCount;k++) indices[i*indexCount+k]=base+(geo.index?.getX(k)??k)
  }
  mesh.setIndex(new T.BufferAttribute(indices,1))
  return mesh
}

function portableGroup(source,name) {
  const group=new T.Group()
  group.name=name
  source.updateMatrixWorld(true)
  source.traverseVisible(obj=>{
    if(!obj.isMesh) return
    const m=obj.material
    const glass=m.isMeshLambertMaterial && Object.hasOwn(m,'onBeforeCompile')
    const geo=flatten(obj,glass)
    const mat=glass ? facadeMaterial() : m.isMeshLambertMaterial
      ? new T.MeshStandardMaterial({color:m.color,map:m.map,roughness:.83,side:m.side})
      : m.clone()
    mat.vertexColors=!!geo.attributes.color
    // Compress the large opaque wall, floor and book-spine swatches.
    // Small labels, transparent edges and the open notebook stay lossless.
    const image=mat.map?.image
    if(image && !glass && !m.transparent && (m.isMeshLambertMaterial || image.width>=1536)) {
      mat.map.userData.mimeType='image/jpeg'
    }
    const mesh=new T.Mesh(geo,mat)
    const label=glass?'玻璃幕墙':obj.name || name
    mesh.name=label+' '+String(group.children.length+1).padStart(2,'0')
    mat.name=mesh.name
    group.add(mesh)
  })
  return group
}

// Run in a Vite-served browser tab. No WebGL rendering or running simulation
// is needed. The file contains the library in metres, with Y up and +Z toward the plaza
// in local model space. The entrance is at (0,6,0).
export async function exportLibrary() {
  const root=new T.Group()
  root.name='广东工业大学图书馆'
  const exterior=new T.Group(), inside=new T.Group()
  library(exterior,noiseTexture()) // Includes the roof in library.js.
  buildAtrium(inside)
  root.add(portableGroup(exterior,'建筑外立面与屋顶'),portableGroup(inside,'中庭与阅览室'))
  return new GLTFExporter().parseAsync(root,{binary:true,maxTextureSize:2400})
}


// Export at the model's own ground level. The standalone room includes
// its hinged door and the full building retains the room at the fifth floor.
export async function exportEast(model) {
  const root=new T.Group()
  let name
  if(model==='East8'){
    const {dorm,quarters,door,west}=dormitory()
    // Reuse the same indexed geometry for the two rooms on each storey.
    const washroom=portableGroup(west.washTemplate,'东八公共卫生间')
    for(const room of west.rooms){
      room.removeFromParent()
      const instance=washroom.clone()
      instance.position.copy(room.position)
      instance.rotation.copy(room.rotation)
      instance.name=room.name
      root.add(instance)
    }
    dorm.remove(quarters,door.pivot)
    root.name='东区八栋'
    root.add(portableGroup(dorm,'东八宿舍楼与楼梯间'),portableGroup(quarters,'532 四人宿舍'),portableGroup(door.pivot,'532 宿舍门'))
  }else{
    const source=new T.Group()
    if(model==='532'){
      name='东八 532'
      buildRoom532(source)
      buildDoor(source,0).set(true)
    }else if(model==='First-Canteen'){
      name='东区第一饭堂'
      buildCanteen(source)
    }else throw Error('未知模型')
    root.name=name
    root.add(portableGroup(source,name))
  }
  return new GLTFExporter().parseAsync(root,{binary:true,maxTextureSize:2400})
}
