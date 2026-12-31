import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Raycaster,Vector3} from 'three'
import {buildAdministration,administrationFloors} from '../src/administration.js'
import {waterGalleryHeight} from '../src/thirdGallery.js'
import {buildFlightCollision} from '../src/flightCollision.js'

const wing=buildAdministration(new Group())
wing.updateMatrixWorld(true)
const move=buildFlightCollision(wing)
function trace(x,y,z,dx,dy,dz){
  const start=wing.localToWorld(new Vector3(x,y,z))
  const dir=new Vector3(dx,dy,dz),length=dir.length()
  const hits=new Raycaster(start.clone(),dir.normalize(),0,length).intersectObject(wing)
  move(start,dx,dy,dz)
  return {hits,end:wing.worldToLocal(start)}
}

// Use independent survey points rather than the geometry generator's
// own room table. Sample just the front plane, not rooms across the well.
const centers=[-30.52,-21.8,-13.08,-4.36,4.36,13.08,21.8,30.52,39.24,47.96]
test('行政楼各组构件坐标和实例变换均为有限数',()=>{
  wing.traverse(obj=>{
    if(!obj.isMesh)return
    for(const data of [obj.matrixWorld.elements,obj.instanceMatrix?.array,obj.geometry.attributes.position.array]){
      if(data)assert.ok(data.every(Number.isFinite),obj.name)
    }
  })
})

test('图04 · 正面十个开间逐层核对，二三楼第六格通透，第七格独立',()=>{
  const expected=['0011011000','1111101000','1111101000','1111111110','0000111110','0000001111','0000001111','0000000000']
  for(const [i,y] of administrationFloors.entries()){
    const depth=[15.9,16.86,17.39,17.39,17.39,6.99,6.99,17.39][i]
    const actual=centers.map(x=>{
      const {hits}=trace(x,y+1.77,depth+1,0,0,-1.3)
      return hits.some(h=>h.object.name.includes('湖景窗格'))?1:0
    }).join('')
    assert.equal(actual,expected[i],(i+1)+'F')
  }
  for(const y of [6.6,11]){
    const {hits,end}=trace(12.8,y,24,0,0,-14)
    assert.equal(hits.length,0)
    assert.equal(end.z,10)
    for(const x of [4.12,21.7]){
      const solid=trace(x,y,24,0,0,-14)
      assert.ok(solid.hits.some(h=>h.object.name.includes('湖景窗格')))
      assert.ok(Math.abs(solid.end.z-(y<9.2?16.86:17.39)-.32)<.16)
    }
  }
})

test('临湖三楼第六跨中间内收，两端保留挑板，栏杆沿几字形折回',()=>{
  const y=administrationFloors[2]
  const slab=(x,z,h=y)=>trace(x,h+.22,z,0,-.45,0).hits.length>0
  for(const x of [10.6,13.08,15.56]){
    assert.ok(slab(x,15.1),'退口内侧保留楼板')
    for(const z of [16.1,18.1,20.9]){
      assert.equal(trace(x,y+1.4,z,0,-2.3,0).hits.length,0,'退口内应挑空 '+[x,z])
    }
    for(const h of [4.6,13.8])assert.ok(slab(x,18.1,h),'上下层仍有楼板 '+[x,h])
    const front=trace(x,y+.379,23,0,0,-9).hits[0]
    assert.ok(front?.object.name.includes('钢管栏杆'),'退口前方不应残留花箱')
    assert.ok(Math.abs(front.point.z-wing.position.z-15.48)<.07)
  }
  for(const dir of [-1,1]){
    assert.ok(slab(13.08+dir*3.64,20.35),'两侧挑板')
    for(const z of [16.3,19.9]){
      const side=trace(13.08,y+1.153,z,dir*4,0,0).hits[0]
      assert.ok(side?.object.name.includes('钢管栏杆'),'侧面返栏 '+[dir,z])
      assert.ok(Math.abs(side.point.x-wing.position.x-(13.08+dir*2.99))<.08)
    }
  }
})

test('图05 · 旗杆端四五楼转角短墙、四组格窗与退廊',()=>{
  for(const y of [15.6,19.45]){
    const pane=z=>trace(54,y,z,-14,0,0).hits.filter(h=>h.object.name.includes('湖景窗格'))
    assert.equal(pane(13.5).length,0)
    assert.ok(trace(45.6,y,13.5,-6,0,0).hits.some(h=>h.object.name.includes('墙带')))
    for(const z of [-11.8,-5.6,.63,6.75]){
      const x=z< -9?42.14:51.35
      assert.ok(pane(z).some(hit=>Math.abs(hit.point.x-wing.position.x-x)<.05))
    }
  }
})

test('五楼旗杆端实墙从侧窗接到临湖窗，走廊尽头从楼面到板底封闭',()=>{
  const floor=administrationFloors[4],soffit=administrationFloors[5]-.75
  for(const z of [9.96,10.17,10.9,11.6,12.48,12.52,14,16.9]){
    for(const y of [floor+.02,floor+1.55,soffit-.02]){
      // Start inside the railing so neither the pier nor a horizontal bar
      // can mask a gap in the wall itself.
      const inside=trace(42.2,y,z,1,0,0).hits[0]
      const outside=trace(43.23,y,z,-.7,0,0).hits[0]
      assert.ok(Math.abs(inside?.point.x-wing.position.x-42.79)<.01,'内面 '+[y,z])
      assert.ok(outside?.point.x-wing.position.x>=43.02,'外面 '+[y,z])
    }
  }
})

test('四五楼端墙在栏杆内侧，四至六楼横杆绕过旗杆端圆柱',()=>{
  for(const y of administrationFloors.slice(3,6)){
    for(const dy of [.379,.637,.895,1.153]){
      const edge=trace(44.6,y+dy,13.5,-2,0,0).hits[0]
      assert.ok(edge?.object.name.includes('钢管栏杆'),'端墙遮住栏杆 '+[y,dy])
      const rail=trace(43.6,y+dy,11,0,0,-1).hits.find(h=>h.object.name.includes('钢管栏杆'))
      assert.ok(rail?.point.z-wing.position.z>10.18,'转角栏杆应绕过圆柱 '+[y,dy])
    }
  }
})

test('工一端窗墙在通高柱后转角，低层保留东门和三楼天桥',()=>{
  for(const y of [6.3,10.9,15.4,19.2,23.5,27.8]){
    for(const z of [4.63,-6.2]){
      const {hits}=trace(53.2,y,z,-3,0,0)
      assert(hits.some(h=>h.object.name.includes('湖景窗格')&&Math.abs(h.point.x-1258.38)<.04))
      const pane=trace(50.6,y,z,.94,0,0).hits[0]
      assert.ok(pane?.object.material.transparent&&pane.point.x>1258,'inside view '+[y,z])
    }
    for(const x of y<13?[29.1,39.24,47.96]:[47.96]){
      const {hits}=trace(x,y,9,0,0,-3.2)
      assert(hits.some(h=>h.object.name.includes('湖景窗格')),'return '+[x,y])
    }
    if(y<13)assert.equal(trace(54.2,y,0,-21.2,0,0).hits.length,0)
  }
})

test('花桥端实测六根通高柱，外柱不移，中跨恰好为两侧柱距的两倍',()=>{
  const p=35.44/6
  for(const [index,z] of [-3,-2,-1,1,2,3].entries()){
    const x=index===0||index===5?-34.88:-35.52
    const hit=trace(-40,29,z*p,6,0,0).hits.find(h=>h.object.name.includes('分段石柱'))
    assert.ok(hit,'缺柱 '+index)
    const matrix=new Matrix4()
    hit.object.getMatrixAt(hit.instanceId,matrix)
    assert.ok(Math.abs(matrix.elements[14]-z*p)<.001&&Math.abs(matrix.elements[12]-x)<.001)
  }
  for(const z of [-10.9,-4.08,4.08,10.9]){
    assert.ok(!trace(-40,29,z,5,0,0).hits.some(h=>h.object.name.includes('分段石柱')))
  }
})

test('花桥端一楼架空、二楼中跨内退，花园以上保持通透',()=>{
  for(const z of [-1.66,2.5,7.61]){
    for(const y of [2.3,19.7,24.1,28.2,32.2]){
      const {hits,end}=trace(-40,y,z,10,0,0)
      assert.equal(hits.length,0,'花桥端外排被封 '+[y,z])
      assert.equal(end.x,-30)
    }
    if(z<5)assert.equal(trace(-40,6.6,z,10,0,0).hits.length,0)
  }
  for(const y of [2.3,6.6]){
    const support=trace(-40,y,0,10,0,0).hits[0]
    assert.ok(Math.abs(support?.point.x-wing.position.x+31.46)<.04)
  }
})

test('花桥端实拍 · 三楼四扇竖窗、内退通道，四楼两组横窗和右侧小窗',()=>{
  const glazed=(y,z)=>trace(-40,y,z,7,0,0).hits.some(h=>h.object.name.includes('湖景窗格'))
  for(const z of [-4.43,-1.48,1.48,4.43]){
    assert.ok(glazed(11,z)&&glazed(12,z))
    assert.equal(glazed(9.8,z),false)
  }
  for(const z of [-2.95,0,2.95]){
    assert.equal(glazed(11,z),false)
  }
  for(const z of [-4.4,-2.48,-.62,.62,2.51,4.4])assert.ok(glazed(15.6,z))
  for(const z of [0,6.5,9.32,12.91,16.6])assert.equal(glazed(15.6,z),false)
  assert.ok(glazed(15.6,8.22))
  for(const z of [7.7,8.57,9.25]){
    assert.equal(trace(-40,11,z,11,0,0).hits.length,0,'三楼通道 '+z)
    for(const y of [6.6,15.6])assert.ok(trace(-40,y,z,6,0,0).hits.length)
  }
})

test('花桥端实拍 · 圆柱后的端墙二至五楼和七楼无玻璃，六楼保留横窗',()=>{
  for(const level of [2,3,4,5,6,7]){
    const y=administrationFloors[level-1]+1.78
    for(const z of [-16.1,-15.3,-14.32]){
      const {hits}=trace(-39,y,z,13.5,0,0)
      assert.ok(hits.length,'缺端墙 '+[level,z])
      assert.equal(hits.some(h=>h.object.name.includes('湖景窗格')),level===6,'侧面窗 '+[level,z])
    }
    const rear=trace(-22,y,-22,0,0,8)
    assert.ok(rear.hits.some(h=>h.object.name.includes('湖景窗格')),'北面窗 '+level)
  }
})

test('花桥端实拍 · 楼板与栏杆在二楼中跨、四楼末跨一起折返',()=>{
  for(const [y,z,x] of [[4.6,-7,-37.95],[4.6,1,-34.72],[4.6,7,-37.95],
    [9.2,-7,-37.95],[9.2,1,-37.95],[9.2,14,-37.95],[13.8,8,-37.95],[13.8,14,-36.96]]){
    const edge=trace(-40,y-.3,z,7,0,0).hits[0]
    const guard=trace(-40,y+1.153,z,7,0,0).hits.find(h=>h.object.name.includes('钢管栏杆'))
    assert.ok(Math.abs(edge?.point.x-wing.position.x-x)<.03,'板边 '+[y,z])
    assert.ok(Math.abs(guard?.point.x-wing.position.x-x-.27)<.07,'栏杆 '+[y,z])
  }
  for(const [x,y,z,dir] of [[-36,4.6,0,-1],[-36,4.6,0,1],[-37.45,13.8,14,-1]]){
    const hits=trace(x,y+1.153,z,0,0,dir*6.5).hits
    assert.ok(hits.some(h=>h.object.name.includes('钢管栏杆')),'转角缺少回栏 '+[x,y,dir])
  }
})

test('后立面第一格在车道上方通高留空，第二格仍有窗',()=>{
  for(const x of [45.4,47.96,51.3]){
    for(const z of [-17.7,-13.3,-9])assert.equal(trace(x,4.88,z,0,29,0).hits.length,0)
  }
  for(const y of [6.5,11,15.5,19.4,23.8,28.25]){
    assert.ok(trace(31.4,y,-23,0,0,10).hits.some(h=>h.object.name.includes('湖景窗格')))
  }
})

test('后排九根主柱与正面对齐，天桥正对第七跨，七楼每跨一组窗',()=>{
  // Read the two rows independently of the window divisions.
  const columns=trace(40,28,-17.72,-78,0,0).hits.filter(h=>h.object.name.includes('分段石柱'))
  const piers=columns.map(({object,instanceId})=>{
    const m=new Matrix4()
    object.getMatrixAt(instanceId,m)
    return m.elements[12]
  })
  assert.equal(piers.length,9)
  for(const [i,x] of piers.entries()){
    assert.ok(Math.abs(x-(4-i)*8.72)<.001,'后排柱 '+i)
    assert.ok(trace(x,28,20,0,0,-3).hits.some(h=>h.object.name.includes('分段石柱')),'前排柱 '+i)
  }
  assert.ok(Math.abs((piers[1]+piers[2])/2+wing.position.x-1228.8)<.01)
  // The road-side room turns at the recessed wall. All eight remaining
  // window groups now fill a single bay between the actual pier centres.
  for(const [i,x] of [39.24,30.52,21.8,13.08,4.36,-4.36,-13.08,-21.8,-30.52].entries()){
    const glass=trace(x,28,-23,0,0,9).hits.find(h=>h.object.name.includes('湖景窗格'))
    assert.ok(glass,'缺少第 '+(i+2)+' 格窗组')
    const {a,b,c}=glass.face
    const xs=[a,b,c].map(j=>glass.object.geometry.attributes.position.getX(j))
    assert.ok(Math.abs(Math.min(...xs)-piers[i])<.03,'第 '+(i+2)+' 格右界')
    if(i>0)assert.ok(Math.abs(Math.max(...xs)-piers[i-1])<.03,'第 '+(i+2)+' 格左界')
  }
})

test('花桥端第十跨二至四楼与五楼同宽，两根主柱间为一整组北窗',()=>{
  for(const level of [2,3,4,5]){
    const y=administrationFloors[level-1]+1.66
    for(const x of [-33.7,-30.52,-29.5,-27]){
      const {hits}=trace(x,y,-19,0,0,1.7)
      const glass=hits.find(hit=>hit.object.name.includes('湖景窗格'))
      assert.ok(glass,level+'F 第十跨缺窗 '+x)
      assert.ok(Math.abs(glass.point.z-1052.28)<.08,level+'F 窗墙前后错位')
      const {a,b,c}=glass.face
      const xs=[a,b,c].map(j=>glass.object.geometry.attributes.position.getX(j))
      assert.ok(Math.abs(Math.min(...xs)+34.88)<.03&&Math.abs(Math.max(...xs)+26.16)<.03,
        level+'F 窗带未延伸到两端柱心')
    }
  }
})

test('行政楼北面从一楼到顶层的窗带不再夹有独立浅色方柱',()=>{
  const m=new Matrix4()
  let frames=0
  wing.traverse(mesh=>{
    if(!mesh.isInstancedMesh||!mesh.name.includes('墙带与挑檐'))return
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m)
      const x=m.elements[12],z=m.elements[14]
      if(z> -13.95||z< -18.1||Math.abs(x)>35||m.elements[5]<1.8)continue
      const width=Math.abs(m.elements[0])
      if(width<.08)frames++
      assert.ok(width<.39||width>.45,'北面残留错位方柱 '+[x,z])
    }
  })
  assert.ok(frames>250,'应保留窗框细分')
})

test('二至四楼天桥与北门同轴，两侧各留窗墙，西边第五格保留原有进深',()=>{
  for(const y of [4.6,9.2,13.8]){
    for(const x of [21.2,21.8,22.4]){
      assert.equal(trace(x,y+1.55,-22,0,0,9).hits.length,0,'桥口被挡 '+[x,y])
    }
    for(const [x,z] of [[13.08,-17.72],[16.2,-17.72],[18.4,-14.82],[25.5,-14.82]]){
      const pane=trace(x,y+1.55,-19,0,0,5).hits.find(h=>h.object.name.includes('湖景窗格'))
      assert.ok(pane&&Math.abs(pane.point.z-wing.position.z-z)<.2,'桥旁窗墙 '+[x,y])
    }
  }
})

test('后立面 2–3 楼第 8 格、5–6 楼第 6–7 格挑空，深处无遮挡，挑空保留贯通柱',()=>{
  for(const [xs,base,ceiling] of [
    [[-16.4,-13.08,-10],4.6,13.8],
    [[-7.5,-4,-2,4,7.5],17.53,26.15]
  ]){
    for(const x of xs){
      // A shallow cut in front of a louvred wall must not pass this check.
      for(const z of [-17.8,-14.75]){
        const hit=trace(x,base+.5,z,0,10,0).hits[0]
        assert.ok(Math.abs(hit?.point.y-ceiling+.75)<.04,'层间楼板 '+[x,z])
      }
      for(const y of [base+1.83,ceiling-2.23])
        assert.equal(trace(x,y,-23,0,0,14).hits.length,0,'挑空挡板 '+[x,y])
    }
  }
  for(const [x,y] of [[-17.44,6.4],[-8.72,11],[-8.72,19.4],[0,19.4],[0,23.8],[8.72,23.8]]){
    const pier=trace(x,y,-23,0,0,7).hits[0]
    assert.ok(pier?.object.name.includes('分段石柱'),'挑空内的通高柱 '+[x,y])
  }
})

test('三楼第 8 格无悬空通路，二、四楼的同一位置仍有楼板',()=>{
  for(const z of [1052.2,1053.99]){
    for(const y of [4.6,9.2,13.8]){
      const floor=trace(-11,y+.25,z-wing.position.z,0,-.5,0).hits[0]
      assert.equal(!!floor,y!==9.2,'实体楼板 '+[y,z])
      // The fourth-floor room reaches the rear column line. Only the
      // second-floor loggia is part of the outside walk at this depth.
      assert.equal(waterGalleryHeight(1196,z,y),y===4.6?y:null,'外廊范围 '+[y,z])
    }
  }
  assert.equal(waterGalleryHeight(1196,1051.2,13.8),13.8,'四楼窗外仍有外廊')
})

test('五到八楼保留电梯侧窗和水天井净空',()=>{
  for(const y of [19.5,23.8,28.31,33.01]){
    const {hits,end}=trace(14,y,12,0,0,-7.5)
    assert.ok(hits.some(h=>h.object.name.includes('湖景窗格')&&Math.abs(h.point.z-wing.position.z-5.68)<.035))
    assert.ok(end.z>5.9&&end.z<6.2)
    for(const x of [-20,-14,17.4])assert.equal(trace(x,y,10,0,0,-5).hits.length,0)
    assert.equal(trace(-14,y,0,24,0,0).end.x,10)
  }
})

test('六楼外廊只在露台外侧设栏，七八楼保留整排栏杆，西侧花园上空挑通',()=>{
  for(const y of [21.84,26.15,30.46]){
    for(const x of [21.93,30.1,39.24,47.96]){
      const hits=trace(x,y+1.153,12,0,0,-3).hits
      const rail=hits.find(h=>h.object.name.includes('钢管栏杆'))
      const box=trace(x,y+.42,12,0,0,-3).hits.find(h=>h.object.name.includes('花箱'))
      assert.ok(box,'missing planter '+[x,y])
      if(y===21.84&&x<43.6){
        assert.equal(rail,undefined,'接缝处残留栏杆 '+x)
        continue
      }
      assert.ok(rail&&rail.point.z>box.point.z,'uncovered railing '+[x,y])
      const edge=trace(x,y-.36,12,0,0,-3).hits[0]
      assert.ok(Math.abs(edge?.point.z-wing.position.z-10.48)<.05)
    }
  }
  for(const x of [-31,-23,-14,-4]){
    assert.equal(trace(x,17.68,15.5,0,16,0).hits.length,0)
  }
})

test('五楼临湖窗带上方的露台与六楼外廊同高，西段保留花园',()=>{
  for(const x of [3.5,10.7,19.8,24.84,30.54,37.82]){
    const {hits,end}=trace(x,19.43,23,0,0,-8)
    assert.ok(hits.some(h=>h.object.name.includes('湖景窗格')&&Math.abs(h.point.z-wing.position.z-17.42)<.04))
    assert.ok(end.z>17.64&&end.z<18)
    assert.ok(Math.abs(trace(x,32.31,19,0,-18,0).hits[0]?.point.y-administrationFloors[5])<.02)
  }
  assert.ok(Math.abs(trace(-14,32.31,19,0,-18,0).hits[0]?.point.y-17.53)<.02)
  assert.ok(Math.abs(trace(-4,32.31,14.45,0,-18,0).hits[0]?.point.y-17.53)<.02)
})

test('电梯厅至广场端整段接平，转角外沿连续收栏',()=>{
  const y=administrationFloors[5]
  for(const x of [12.5,17.4,25,34.3,36.8,40.3,42.9]){
    for(const z of [10.1,10.49,11.5,12.49,13.2]){
      const top=trace(x,y+.2,z,0,-.5,0).hits[0]
      assert.ok(Math.abs(top?.point.y-y)<.002,'接缝 '+[x,z])
    }
    assert.equal(trace(x,y+1.153,10.1,0,0,3.2).hits.length,0,'栏杆横穿 '+x)
  }
  const rail=(x,z,dx,dz)=>trace(x,y+1.153,z,dx,0,dz).hits.some(h=>h.object.name.includes('钢管栏杆'))
  // Both sides of the turn have the same soffit, without a dropped fascia.
  for(const [x,z] of [[43.5,11.6],[45.6,10.35]]){
    const bottom=trace(x,y-1.2,z,0,.8,0).hits[0]
    assert.ok(Math.abs(bottom?.point.y-(y-.75))<.01,'板底 '+[x,z])
  }
  assert.ok(rail(42.5,11.6,2,0))
  assert.ok(rail(12.7,11.6,-2,0))
  assert.ok(rail(9.6,13.6,0,-2))
  assert.equal(trace(9.6,y+.2,11.6,0,-.5,0).hits.length,0)
})

test('the colonnade rises from the garden deck and the well stays open to the lake',()=>{
  assert.equal(trace(-4,39,1,0,-40,0).end.y,-1)
  assert.equal(trace(-4,32.31,19,0,7,0).hits.length,0)
  assert.ok(trace(-4,32.31,20.5,0,7,0).hits.length)
})

test('the single hipped lantern stands east of the open court',()=>{
  for(const [x,z,side] of [[22,3,'长坡'],[22,-3,'长坡'],[17,0,'端坡'],[27,0,'端坡']]){
    const {hits}=trace(x,41,z,0,-10,0)
    assert.ok(hits[0]?.object.name.endsWith('天窗'+side))
    assert.ok(hits[0].point.y>36.7&&hits[0].point.y<38.5)
    // Check first contact before a moving drone slides down the incline.
    const start=wing.localToWorld(new Vector3(x,41,z))
    const contact=start.y-10*move.trace(start,0,-10,0)
    assert.ok(contact>hits[0].point.y&&contact<hits[0].point.y+.6)
  }
  for(const x of [-30,-27,-24])assert.equal(trace(x,41,0,0,-10,0).hits.length,0)
  for(const x of [-31.4,-27.85,-24.82])assert.ok(trace(x,41,0,0,-10,0).hits[0]?.point.y<35.5)
})

test('临湖第九格的行政楼三字在四楼栏杆下，沿街仰视不被花槽和柱子挡住',()=>{
  const name=wing.getObjectByName('行政楼 · 临湖题字')
  name.geometry.computeBoundingBox()
  const bounds=name.geometry.boundingBox.clone().translate(name.position)
  assert(bounds.min.y>13.2&&bounds.max.y<13.69)
  assert(bounds.min.x>40.6&&bounds.max.x<43)
  assert(bounds.min.z>=19.56&&bounds.max.z>19.6)
  // Sample one stroke of each letter, both from the opposite curb and
  // from the pavement at the foot of the entry stairs.
  for(const [x,y,z] of [[47.4,1.7,42],[35,1.62,33]]){
    for(const [u,v] of [[41.096,13.59],[41.615,13.598],[42.272,13.475]]){
      const ray=new Vector3(u-x,v-y,19.613-z)
      const eye=wing.localToWorld(new Vector3(x,y,z))
      const hit=new Raycaster(eye,ray.normalize()).intersectObject(wing)[0]
      assert.equal(hit?.object.name,name.name)
    }
  }
})

test('图03 · 临湖第八格从一层门前挑通，第九格到四楼才有房间，第十格继续留空',()=>{
  for(const x of [30.52,39.24]){
    const {hits}=trace(x,1.5,15,0,15,0)
    assert.ok(Math.abs(hits[0]?.point.y-13.05)<.025)
  }
  for(const y of [4.6,9.2]){
    for(const x of [4,21.8,25.7])assert.ok(Math.abs(trace(x,y+.3,18.19,0,-1,0).hits[0]?.point.y-y)<.025)
  }
  assert.equal(trace(47.96,1.5,15,0,31,0).hits.length,0)
  assert.equal(trace(4.36,1.6,24,0,0,-16).hits.length,0)
})

test('临湖西段的三排窗墙上方退成花园，临水首层在弧形平台处收进',()=>{
  for(const [y,depths] of [[4.6,[18.9,18.9,18.9,18.9]],[9.2,[21.25,21.25,21.25,21.25]],
    [13.8,[21.42,21.42,21.42,21.42]],[17.53,[20.57,20.57,21.68,20.68]]]){
    for(const [i,x] of [-27,-23,-13,-6].entries()){
      const z=depths[i]
      const {hits}=trace(x,y-.3,24,0,0,-6)
      assert.ok(hits.some(h=>Math.abs(h.point.z-wing.position.z-z)<.03),[x,y,z].join())
    }
  }
  for(const x of [-29,-22,-19,-13.08]){
    const glazed=y=>trace(x,y,24,0,0,-11).hits.some(h=>h.object.name.includes('湖景窗格'))
    for(const y of [6.6,11,15.6])assert.ok(glazed(y))
    for(const y of [19.5,23.8])assert.equal(glazed(y),false)
    assert.equal(glazed(1.6),x>-17.44)
  }
})

test('东面退台的栏杆与楼板一起收进，北端延伸到转角',()=>{
  for(const y of [13.8,17.53,21.84,26.15]){
    const rail=z=>trace(54.2,y+1.153,z,-13,0,0).hits.some(h=>h.object.name.includes('钢管栏杆'))
    assert.equal(rail(15),y<=21.84)
    assert.equal(rail(-15),true)
  }
})

test('花桥端第二开间在五楼以上包住楼梯，平台只接北廊',()=>{
  for(const [i,y] of administrationFloors.entries()){
    if(i<2)continue
    const hit=trace(-38,y+2,-7.42,6,0,0).hits[0]
    assert.ok(Math.abs(hit?.point.x-wing.position.x+(i<4?33.3:34.6))<.4,'level '+(i+1))
    if(i>=4)assert.equal(trace(-26,y+2,9,0,0,-3).hits.length,0)
    if(i>4){
      for(const [x,z] of [[-31,-9.22],[-24,-5.46],[-22,-5.23]]){
        const top=trace(x,y+.2,z,0,-.5,0).hits[0]
        assert.ok(Math.abs(top?.point.y-y)<.02,'west walk '+[x,y,z])
      }
    }
  }
})

test('天井西南两侧挑空至屋架，梯口、东翼和五楼临水边缘收栏',()=>{
  for(const [x,z] of [[-22,-1.6],[-23.02,6.12],[-22,8.5],[-14,9.2],[0,8.57],[11,9.1]]){
    const {hits,end}=trace(x,19,z,0,14.5,0)
    assert.equal(hits.length,0,'残留构件 '+[x,z])
    assert.ok(Math.abs(end.y-33.5)<.01,'飞行被挡 '+[x,z])
  }
  for(const y of administrationFloors.slice(5)){
    const rail=(x,z,dx,dz)=>trace(x,y+1.153,z,dx,0,dz).hits.some(h=>h.object.name.includes('钢管栏杆'))
    assert.ok(rail(-22,-5.55,0,2))
    for(const x of [-20.5,-14,-4,4,11.6]){
      assert.ok(rail(x,-5.55,0,2),'沿窗连廊护栏 '+[y,x])
      const deck=trace(x,y+.4,-5.9,0,-1,0)
      assert.ok(Math.abs(deck.hits[0]?.point.y-y)<.03,'连廊地面 '+[y,x])
      assert.ok(deck.end.y>y,'无人机穿过连廊 '+[y,x])
    }
    assert.ok(!rail(-22,-5.9,35,0),'连廊两端有横栏 '+y)
    assert.ok(rail(13,8.5,-2,0))
    assert.ok(!rail(-24,1,5,0))
    for(const x of [-14,-2,10])assert.ok(!rail(x,11,0,-5))
  }
  assert.ok(trace(-2,17.53+1.153,9,0,0,-3).hits.some(h=>h.object.name.includes('钢管栏杆')))
  assert.equal(trace(-2,17.53+1.153,-9,0,0,3).hits.filter(h=>h.object.name.includes('钢管栏杆')).length,0)
})
