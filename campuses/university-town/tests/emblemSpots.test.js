import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Texture,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {buildCampus} from '../src/campus.js'
import {emblemSpots} from '../src/emblemSpots.js'

// IDs are also the saved collection. Check the game’s location at each ID,
// independently of the label printed on the collection card.
const locations={
  'south-gate':'大学城南门',
  'east-eight-532':'532 · 阳台',
  'second-dining':'二饭 · 二楼餐厅',
  'library-arch':'图书馆 · 湖畔石拱桥',
  'basketball-court':'C 区篮球场',
  'lab-bridge':'实验楼东侧天桥',
  'sixth-balcony':'综合楼 · 六楼临湖阳台',
  'admin-terrace':'行政楼 · 临湖平台'
}

test('八枚校徽的存档 ID 和线索顺序固定',()=>{
  assert.deepEqual(emblemSpots.map(s=>s.id),Object.keys(locations))
  for(const {area,title,hint} of emblemSpots){
    assert.equal(area,'campus')
    assert.ok(title.trim()&&hint.trim())
  }
})

test('每枚校徽所在楼层可站立，悬浮空间无障碍，地图传送不会直接拾取',t=>{
  // Only stub canvas drawing. Use the actual world geometry and player collision.
  const gradient=()=>({addColorStop(){}})
  const ctx=new Proxy({createImageData:()=>({data:[]}),getImageData:()=>({data:[]}),
    measureText:()=>({width:12}),createLinearGradient:gradient,createRadialGradient:gradient,
    createPattern:()=>({setTransform(){}})},{get:(o,k)=>o[k]??(()=>{})})
  const doc=globalThis.document,path=globalThis.Path2D
  t.after(()=>{
    if(doc)globalThis.document=doc
    else delete globalThis.document
    if(path)globalThis.Path2D=path
    else delete globalThis.Path2D
  })
  globalThis.document={querySelector:()=>null,createElement:()=>({getContext:()=>ctx}),
    createElementNS:()=>({addEventListener(){}})}
  globalThis.Path2D=class {}
  const scene=new Scene(),campus=buildCampus(scene,new Texture(),new PerspectiveCamera())
  for(const spot of emblemSpots){
    const {id,x,z,ground}=spot
    campus.prepare({...spot,y:ground+1.65,yaw:0,pitch:0})
    assert.equal(campus.location(spot),locations[id],id)
    assert.equal(campus.walkHeight(x,z,ground),ground,id)
    for(const p of campus.spots){
      assert.ok(Math.abs(p.ground-ground)>=.55||Math.hypot(p.x-x,p.z-z)>=1.35,id+' / '+p.key)
    }
    scene.updateMatrixWorld(true)
    const meshes=[]
    scene.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
    // Sample the centre and rim of the rotating medal, including its bob.
    for(let i=0;i<=8;i++){
      const r=i===0?0:.4,a=i*Math.PI/4
      const u=x+r*Math.cos(a),v=z+r*Math.sin(a)
      const h=campus.walkHeight(u,v,ground)
      assert.ok(Number.isFinite(h)&&Math.abs(h-ground)<.15,id+' / '+[u,v])
      const ray=new Raycaster(new Vector3(u,ground+.78,v),new Vector3(0,1,0),0,1)
      const [hit]=ray.intersectObjects(meshes,false)
      assert.ok(!hit,id+' / '+hit?.object.name)
    }
  }
})
