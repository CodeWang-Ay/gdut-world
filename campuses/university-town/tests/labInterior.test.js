import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {labBuildings,labSpot,labStartAt,labDeckY} from '../src/labPlan.js'
import {buildLabInteriors} from '../src/labWalk.js'
import {buildEngineeringQuad} from '../src/engineeringQuad.js'
import {engineeringHeight} from '../src/engineeringBridge.js'
import {spineHeight,spineY,spineBalconies} from '../src/academicSpine.js'
import {labHeight,labDeck} from '../src/labBridge.js'
import {labWells} from '../src/labSlabs.js'
import {secondFloor} from '../src/thirdGallery.js'
import {thirdFlights} from '../src/thirdFlights.js'
import {thirdPortal,westPortals} from '../src/hallGalleries.js'

function walk(labs,x,z,h){
  for(const sample of [labs.height,engineeringHeight,spineHeight,labHeight]){
    const y=sample(x,z,h)
    if(y!==undefined)return y
  }
}
test('每间实验室均能从本层回廊进门、沿主通道走到底并原路返回',()=>{
  const labs=buildLabInteriors(new Group())
  const ids=new Set()
  for(const b of labBuildings)for(const l of b.levels){
    const aisle=b.wall-1.15
    for(const s of [-1,1]){
      for(let x=b.start+.5;x<b.end;x+=.27){
        assert.equal(walk(labs,x,b.z+s*aisle,l.y),l.y,b.key+' '+l.floor+'F 回廊 '+[x,s])
      }
    }
    for(const room of l.rooms){
      const {x,z,y,side,viewId,depth}=room
      assert(!ids.has(viewId))
      ids.add(viewId)
      const p=labSpot(room)
      assert.deepEqual(labStartAt(viewId),p)
      assert.equal(labs.location(p),p.label)
      assert.equal(labs.height(x+1.51,z,y),null,viewId+' 门框')
      assert.equal(labs.height(x,z+side*(depth-.13),y),null,viewId+' 窗台')
      const n=Math.ceil(depth/.21)
      for(const dir of [1,-1])for(let i=0;i<=n;i++){
        const dz=(dir===1?i:n-i)/n*(depth+.45)-1.15
        assert.equal(walk(labs,x,z+side*dz,y),y,viewId+' 通道 '+dz)
      }
    }
  }
  assert.equal(ids.size,labBuildings.flatMap(b=>b.rooms).length)
})

test('中庭上空不可走，楼梯前方与门外连通，楼下道路交给原地面',()=>{
  const labs=buildLabInteriors(new Group())
  for(const b of labBuildings){
    assert.equal(labs.height(b.x,b.z,0),undefined)
    for(const l of b.levels.slice(1)){
      for(const [a,c] of labWells(b))assert.equal(labs.height((a+c)/2,b.z,l.y),null)
      if(b.first)continue
      for(let d=-6.1;d<6.1;d+=.1)assert.equal(labs.height(b.core-5.5,b.z+d,l.y),l.y)
      assert.equal(labs.height(b.core-2,b.z+3.42,l.y),null)
    }
  }
})

test('实验科研区十二栋楼和两座天桥共用 4.60 米二楼，三楼以上和屋顶标高不变',()=>{
  assert.equal(labBuildings.length,12)
  for(const y of [spineY,labDeck,labDeckY,secondFloor])assert.equal(y,4.6)
  assert.deepEqual(spineBalconies.map(b=>+b.y.toFixed(3)),[11.055,10.415])
  for(const b of labBuildings){
    const upper=b.eng?[10.94,14.84,18.74,22.64,26.54,30.44,34.28]:
      b.highBay?[24.5]:b.office?[10.288,14.316,18.344,22.372,26.4]:
      b.science?[10.3,14.34,18.38,22.42,26.4]:[10.3,14.2,18.1,22,25.9,29.8,33.64]
    assert.deepEqual([...b.floors,b.roof].map(y=>+y.toFixed(3)),[4.6,...upper],b.key)
    assert(b.levels[0].rooms.every(r=>r.y===secondFloor))
  }
})

test('从工学馆东厅横穿中央天桥、实验楼及东侧天桥，双向行走全程不换层',()=>{
  const root=new Group(),{labInteriors:labs}=buildEngineeringQuad(root)
  root.updateMatrixWorld(true)
  for(const b of labBuildings.filter(b=>!b.eng&&!b.office)){
    const {z}=b,hall=labBuildings.find(t=>t.eng&&t.z===z)
    const institute=labBuildings.find(t=>t.office&&t.z===z)
    const a=hall?hall.east-7:1479,c=institute?institute.east+2:b.science?b.east+5:1610
    for(const [from,to] of [[a,c],[c,a]]){
      const count=Math.ceil(Math.abs(to-from)/.12)
      let h=secondFloor
      for(let j=0;j<=count;j++){
        const x=from+(to-from)*j/count
        h=walk(labs,x,z,h)
        assert.equal(h,secondFloor,b.key+' 通道 '+[x,z])
      }
    }
    const sight=new Raycaster(new Vector3(a,secondFloor+1.62,z),new Vector3(1,0,0),0,c-a)
    assert(!sight.intersectObject(root).length,b.key+' 通道遮挡')
    // Check the built surfaces too, including the former east flights.
    for(const x of [a,a+4,a+6.5,b.west-.3,b.west+.3,b.x,c-1]){
      const ray=new Raycaster(new Vector3(x,secondFloor+2,z),new Vector3(0,-1,0),0,2.1)
      const hit=ray.intersectObject(root)[0]
      assert(Math.abs(hit?.point.y-secondFloor)<.03,b.key+' 铺面 '+[x,z,hit?.point.y])
    }
  }
})

test('工学馆、实验楼与研究院天桥双向平层过门，视线穿过门洞',()=>{
  const root=new Group(),{labInteriors:labs}=buildEngineeringQuad(root)
  root.updateMatrixWorld(true)
  for(const b of labBuildings){
    const portals=[]
    // 工三 uses a side passage beside the descending flight, tested below.
    if(!b.first&&b.key!=='工三')portals.push([-1,b.eng?secondFloor:labDeckY,b.floors[0]])
    if(b.eng&&!b.first)portals.push([-1,b.floors[1],b.floors[1]])
    portals.push([1,labDeckY,b.floors[0]])
    for(const [side,outside,inside] of portals){
      const x=side>0?b.east:b.west
      for(const dir of [1,-1]){
        let h=dir===1?outside:inside
        for(let j=0;j<=80;j++){
          const u=x+side*(2-(dir===1?j:80-j)*.075)
          const y=walk(labs,u,b.z,h)
          assert.equal(y,h,b.key+' 门内外高差 '+[u,b.z,h,y])
          h=y
        }
        assert.equal(h,dir===1?inside:outside)
      }
      const ray=new Raycaster(new Vector3(x+side*1.5,outside+1.68,b.z),new Vector3(-side,0,0),0,2.28)
      const hit=ray.intersectObject(root)[0]
      assert(!hit,b.key+' '+outside+' 入口遮挡 '+[hit?.object.name,hit?.point.toArray()])
    }
  }
})

test('工二至工四从西门经实验室平走到中央天桥，东厅无台阶',()=>{
  const root=new Group(),{labInteriors:labs}=buildEngineeringQuad(root)
  root.updateMatrixWorld(true)
  const floor=(x,z)=>{
    const ray=new Raycaster(new Vector3(x,secondFloor+2.25,z),new Vector3(0,-1,0),0,2.5)
    const y=ray.intersectObject(root)[0]?.point.y
    assert(Math.abs(y-secondFloor)<.001,'楼板 '+[x,z,y])
  }
  for(const b of labBuildings.filter(b=>b.eng&&!b.first)){
    const {key,z,west,east,levels}=b
    const portal=key==='工三'?thirdPortal:westPortals.find(p=>p.hall.short===key)
    const x=portal.x,side=portal===thirdPortal?thirdFlights.side:0
    assert.equal(levels[0].y,secondFloor)
    for(const room of levels[0].rooms)assert.equal(room.y,secondFloor)
    for(const u of [x-.4,x,x+.4,x+3])floor(u,z)
    for(const s of [-1,1])for(const u of [x-.6,x+.6,x+5,west+4,b.x,east-8])floor(u,z+s*11)
    for(const u of [west-1,west+.5,west+3])floor(u,z+side)
    for(const u of [east-3.3,east-2,east-.15,east+.3])floor(u,z)
    const route=[[x-2,z],[x+4.5,z],[x+4.5,z+side],[west+6,z+side],[west+6,z],[east+2,z]]
    for(const path of [route,route.toReversed()]){
      for(let i=1;i<path.length;i++){
        const [a,c]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(u-a,v-c)/.1)
        for(let j=1;j<=n;j++){
          const px=a+(u-a)*j/n,pz=c+(v-c)*j/n
          assert.equal(walk(labs,px,pz,secondFloor),secondFloor,key+' 平层 '+[px,pz])
        }
      }
    }
    // Follow the generated route from a west-wing lab to the bridge.
    const p=labSpot(levels[0].rooms[0],true),exit=labs.exit(p)
    const top=exit.findIndex(([u])=>u>east)
    assert(top>0)
    assert(exit.slice(0,top+1).every(([,,y])=>y===secondFloor))
    let {x:a,z:c,ground:h}=p
    for(const [u,v,target] of exit.slice(0,top+1)){
      const n=Math.ceil(Math.hypot(u-a,v-c)/.1)
      for(let j=1;j<=n;j++){
        const y=walk(labs,a+(u-a)*j/n,c+(v-c)*j/n,h)
        assert(Number.isFinite(y)&&Math.abs(y-h)<.06,key+' 导航中断')
        h=y
      }
      assert.equal(h,target)
      a=u;c=v
    }
  }
})

test('工三二楼西厅中央下到一楼，右侧平走到实验室，两路均可原路返回',()=>{
  const root=new Group(),{labInteriors:labs}=buildEngineeringQuad(root)
  root.updateMatrixWorld(true)
  const {z,start,landing,resume,foot,end,side,passage,west,cover}=thirdFlights
  const entry=[thirdPortal.x-1.5,thirdPortal.z,secondFloor],turn=cover+.7
  assert.equal(z,thirdPortal.z)
  assert(side>0)
  const down=[entry,[start,z,secondFloor],[landing,z,secondFloor/2],
    [resume,z,secondFloor/2],[foot,z,0],[end-.5,z,0]]
  const level=[entry,[passage-2,z,secondFloor],[passage-2,z+side,secondFloor],[passage,z+side,secondFloor],
    [west,z+side,secondFloor],[turn,z+side,secondFloor],[turn,z,secondFloor],[end+1,z,secondFloor]]
  function follow(path,checkMesh){
    let h=path[0][2]
    for(let i=1;i<path.length;i++){
      const [a,b,base]=path[i-1],[u,v,goal]=path[i]
      const count=Math.ceil(Math.hypot(u-a,v-b)/.075)
      for(let j=1;j<=count;j++){
        const x=a+(u-a)*j/count,c=b+(v-b)*j/count
        const y=walk(labs,x,c,h)
        assert(Number.isFinite(y)&&Math.abs(y-h)<.09,'梯段中断 '+[x,c,h,y])
        assert(Math.abs(y-(base+(goal-base)*j/count))<.01,'梯段方向或标高错误 '+[x,c,y])
        h=y
        // Each tread is level with the walking surface at its midpoint.
        // Check both the footfall and the clear space up to the head.
        if(!checkMesh||j%5&&j!==count)continue
        const ray=new Raycaster(new Vector3(x,h+1.95,c),new Vector3(0,-1,0),0,2.15)
        const hit=ray.intersectObject(root)[0]
        assert(hit&&Math.abs(hit.point.y-h)<.115,'踏面缺失或被旧楼板覆盖 '+[x,c,h,hit?.point.y,hit?.object.name])
        const overhead=new Raycaster(new Vector3(x,h+.2,c),new Vector3(0,1,0),0,1.75).intersectObject(root)[0]
        assert(!overhead,'净空不足 '+[x,c,h,overhead?.object.name])
      }
    }
  }
  for(const route of [down,level]){
    follow(route,true)
    follow(route.toReversed(),false)
  }
  // Both the lower hall and side passage lead back through the west door.
  for(const [x,v,ground] of [down.at(-1),[(passage+west)/2,z+side,secondFloor]]){
    const path=labs.exit({x,z:v,ground})
    const outside=path.findIndex(([u])=>u<thirdPortal.x)
    assert(outside>=0)
    follow([[x,v,ground],...path.slice(0,outside+1)],false)
  }
  // The same plan coordinates lie on two different occupied levels.
  assert.equal(walk(labs,(start+landing)/2,z,secondFloor),null)
  const x=(foot+end)/2
  assert.equal(walk(labs,x,z,0),0)
  assert.equal(walk(labs,x,z,secondFloor),secondFloor)
  assert.equal(walk(labs,end-.05,z,0),null)
  assert.equal(walk(labs,end-.05,z,secondFloor),secondFloor)
})

test('导览的走廊落点可达；从同一房间可沿引导回到地面',()=>{
  const labs=buildLabInteriors(new Group())
  for(const b of labBuildings)for(const r of b.rooms){
    const {x,z,ground}=labSpot(r,true)
    assert.equal(walk(labs,x,z,ground),ground,r.viewId+' 门外')
    const path=labs.exit(labSpot(r))
    assert.equal(path?.at(-1)?.[2],0,r.viewId+' 离开')
  }
})

test('门内可坐空座，切换实验楼时释放上一栋的内部模型',()=>{
  const root=new Group(),labs=buildLabInteriors(root)
  const r=labBuildings[0].rooms[0],p=labSpot(r)
  labs.prepare(p)
  const layer=root.children[0],localMeshes=[...layer.children]
  assert(!labs.seat(p))
  let chair
  for(let dx=1.35;dx<r.width/2&&!chair;dx+=.15){
    const at={...p,x:r.x+dx,z:r.z+r.side*(r.depth*.29-1.43)}
    if(labs.height(at.x,at.z,at.ground)===r.y)chair=labs.seat(at)
  }
  assert(chair&&chair.y>r.y+1&&chair.y<r.y+1.5)
  assert.equal(chair.yaw,0)
  labs.prepare(labSpot(labBuildings[1].rooms[0]))
  assert(!localMeshes.some(m=>m.parent))
  labs.prepare({x:1100,z:700,ground:0})
  assert.equal(layer.children.length,0)
})

test('研究院与理学院东门通向有护栏的二楼平台，上层封闭，返回路线能绕开门扇',()=>{
  const root=new Group(),{labInteriors:labs}=buildEngineeringQuad(root)
  root.updateMatrixWorld(true)
  for(const b of labBuildings.filter(b=>b.office||b.science)){
    const x=b.x+b.w/2,z=b.z,y=b.floors[0]
    assert.equal(root.getObjectsByProperty('name',b.key+' · 东厅玻璃门扇').length,2)
    assert.equal(labs.height(x-.1,z,y),null)
    assert.equal(labs.height(x-.9,z+4.42,y),null)
    assert.equal(labs.height(b.east+.7,z+1.54,y),null)
    if(b.floors[1])assert.equal(labs.height(b.east-.1,z,b.floors[1]),null)
    const hit=new Raycaster(new Vector3(x-.95,y+.81,z),new Vector3(1,0,0),0,1.1).intersectObject(root)[0]
    assert(hit,b.key+' 东侧护栏')
    for(const dz of [-3,0,3]){
      let a=x-.88,c=z+dz
      assert.equal(labs.height(a,c,y),y)
      const exit=labs.exit({x:a,z:c,ground:y})
      for(const [u,v,h] of exit){
        if(h!==y)break
        const n=Math.ceil(Math.hypot(u-a,v-c)/.1)
        for(let i=1;i<=n;i++)assert.equal(walk(labs,a+(u-a)*i/n,c+(v-c)*i/n,y),y,b.key+' 东门返回')
        a=u;c=v
      }
    }
  }
})
