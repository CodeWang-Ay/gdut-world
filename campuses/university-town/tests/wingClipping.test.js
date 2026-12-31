import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {academicBlocks,academicLabel,academicSection} from '../src/academicPlan.js'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {serviceBanks} from '../src/engineeringWings.js'
import {thirdPortal} from '../src/hallGalleries.js'
import {labBuildings,wingOpenings} from '../src/labPlan.js'

const scene=new Group()
const {labInteriors}=buildEngineeringQuad(scene)
scene.updateMatrixWorld(true)
const section=b=>academicSection(academicBlocks.find(block=>academicLabel(block)===b.key))
function hit(x,y,z,dx,dy,dz,length){
  return new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz),0,length).intersectObject(scene)[0]
}

test('实一至实三东端退台墙位于实验室边界外，门内横道可从中线走到房间东侧',()=>{
  for(const key of ['实一','实二','实三']){
    const b=labBuildings.find(t=>t.key===key)
    for(const code of ['213','214',key==='实三'?'411':'413']){
      const r=b.rooms.find(room=>room.code===code)
      const z=r.z+r.side*.8,edge=r.x+r.width/2
      const wall=hit(r.x,r.y+1.6,z,1,0,0,r.width/2+.3)
      assert.ok(Math.abs(wall?.point.x-(edge-.108))<.005,key+code+' 端墙')
      for(let x=r.x;x<edge-.37;x+=.05)
        assert.equal(labInteriors.height(x,z,r.y),r.y,key+code+' 横道 '+x)
    }
  }
})

test('工三二楼北翼西端墙在门厅外侧，不穿过环境学院形象墙前的通道',()=>{
  const {x,z}=thirdPortal
  assert.equal(hit(x+2,6.2,z-7.76,1,0,0,6)?.object.name,'工三 · 环境科学与工程学院形象墙')
})

test('八栋楼南北窗带在两端留出实墙，正面和侧面均无重叠窗贴图',()=>{
  // Read the built windows so this also covers stepped floors and the
  // shifted bridge jamb without duplicating the facade layout rules.
  const glass=scene.getObjectByName('工学馆 · 横向带窗')
  const {position,normal}=glass.geometry.attributes
  for(const b of labBuildings.filter(b=>!b.office&&!b.science)){
    for(const l of b.levels)for(const s of [-1,1]){
      const face=b.z+s*(l.rear+.23),xs=[]
      for(let i=0;i<position.count;i++){
        if(normal.getZ(i)*s<.99||Math.abs(position.getY(i)-l.y)>.001)continue
        if(Math.abs(position.getZ(i)-face)<.001&&Math.abs(position.getX(i)-b.x)<b.w/2)
          xs.push(position.getX(i))
      }
      assert.ok(xs.length>=2,b.key+' 缺少窗带 '+[l.floor,s])
      for(const [x,dir] of [[Math.min(...xs),-1],[Math.max(...xs),1]]){
        const y=l.y+1.81,where=b.key+' 端墙 '+[l.floor,s,dir]
        const end=hit(x+dir*.25,y,face-s*.075,-dir,0,0,.3)
        assert.ok(Math.abs(end?.distance-.13)<.001,where+' 应留出 12 cm')
        const ray=new Raycaster(new Vector3(x+dir*.06,y,face+s*.3),new Vector3(0,0,-s),0,.315)
        const hits=ray.intersectObject(scene)
        assert.equal(hits.length,1,where+' 正面')
        assert.ok(Math.abs(hits[0].distance-.3)<.001,where+' 转角')
      }
    }
  }
})

test('从实验楼东侧天桥斜看实四二楼窗角，端面没有第二层玻璃或窗台',()=>{
  const eye=new Vector3(1604,6.22,723)
  const corner=new Vector3(1596.5,8,709.55)
  const ray=new Raycaster(eye,corner.clone().sub(eye).normalize(),0,eye.distanceTo(corner)+.01)
  const hits=ray.intersectObject(scene)
  assert.equal(hits.length,1)
  assert.ok(hits[0].point.distanceTo(corner)<.001)
  assert.notEqual(hits[0].object.name,'工学馆 · 横向带窗')
  const sill=new Raycaster(new Vector3(1597,5.5,709.62),new Vector3(-1,0,0),0,.515)
  assert.equal(sill.intersectObject(scene).length,1)
})

test('工学馆与实验楼各层露台在栏杆外铺设，与回廊齐平',()=>{
  let checked=0
  for(const b of labBuildings.filter(b=>!b.office&&!b.science)){
    const {length}=section(b)
    for(const [left,right,lo] of wingOpenings[b.key]??[]){
      if(!lo)continue
      const x=b.x+((left+right)/2-10)*length/20,y=b.floors[lo]
      for(const side of [-1,1]){
        // Check both sides of the guard, including the usual walking lane.
        for(const offset of [-1.15,.6]){
          const z=b.z+side*(b.wall+offset)
          const surface=hit(x,y+.45,z,0,-1,0,.55)
          assert.ok(Math.abs(surface?.point.y-y)<.002,b.key+' 露台 '+[x,y,z])
        }
        checked++
      }
    }
  }
  assert.equal(checked,28)
})

test('露台边柱保留外侧宽度，内侧收至房间侧墙以内',()=>{
  // Probe the permanent shell without the room's own skirting in the way.
  labInteriors.prepare({x:1100,z:700,ground:0})
  for(const b of labBuildings.filter(b=>!b.office)){
    for(const {rooms,gaps} of b.levels)for(const r of rooms)for(const dir of [-1,1]){
      const edge=r.x+dir*r.width/2
      if(!gaps.some(([a,c])=>Math.abs((dir<0?c:a)-edge)<.001))continue
      const z=r.z+r.side*(r.depth-.35),y=r.y+.62
      const inside=hit(edge-dir*.45,y,z,dir,0,0,.5)
      const outside=hit(edge-dir*.21,y,b.z+r.side*(b.d/2+.65),0,0,-r.side,.6)
      assert.ok(Math.abs(inside?.point.x-edge)<.13,b.key+r.code+' 窗边侧墙')
      assert.ok(Math.abs(outside?.distance-.45)<.005,b.key+r.code+' 露台柱正面')
    }
  }
})

test('工三、工四每根排风管都接到相应楼层的外窗下沿，不探入室内',()=>{
  for(const label of ['工三','工四']){
    const b=labBuildings.find(b=>b.key===label)
    const {length,top,upperPitch:pitch}=section(b)
    const depth=(b.d-10)/2
    let count=0
    for(const s of [-1,1]){
      const front=b.z+s*b.d/2,v=front-s*depth/2
      const kit={box(){},cyl(){},line(color,[,y],[x,h,z]){
        if(y!==h||y>=top)return
        const level=b.levels.findLast(l=>l.y<y)
        // Start behind the projecting sunshade posts, facing the sill.
        const face=hit(x,y,b.z+s*(level.rear+.5),0,0,-s,.5)
        assert.ok(face,label+' 缺少窗下墙 '+[x,y,z])
        const inset=s*(face.point.z-z)
        assert.ok(inset>0&&inset<.18,label+' 管端应在外墙内 '+[x,y,z])
        assert.ok(s*(z-b.z)>level.rear,label+' 管端进入房间')
        count++
      }}
      serviceBanks(kit,()=>{},{x:b.x,label,s,v,front,length,depth,top,pitch})
    }
    assert.equal(count,label==='工三'?44:48)
  }
})
