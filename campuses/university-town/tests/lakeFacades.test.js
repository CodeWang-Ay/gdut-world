import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {automation} from '../src/campusHallAutomation.js'
import {buildAdministration} from '../src/administration.js'
import {lab620Start} from '../src/complexSixth.js'
import {waterGalleryHeight} from '../src/thirdGallery.js'

const scene=new Group()
const hall=automation(scene)
buildAdministration(scene)
scene.updateMatrixWorld(true)
function cast(x,y,z,dx,dy,dz,range){
  const ray=new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz),0,range)
  return ray.intersectObject(scene)[0]?.point
}

test('综合楼 · 北面水湾退到柱后，保留沿湖步行道',()=>{
  assert.equal(cast(1183,2,982,0,-1,0,4),undefined)
  assert.ok(cast(1183,2,988,0,-1,0,3))
  assert.ok(hall.blocked(1183,982,.23))
  assert.ok(!hall.blocked(1183,988,.23))
  assert.ok(cast(1183,.67,984,0,0,1,3)?.z>986)
})

test('综合楼 · 北面两层挑空，后廊、两侧窗及屋角外柱保留',()=>{
  const top=cast(1197,10,984,0,1,0,9)
  assert.ok(top?.y>17.5&&top.y<18.4)
  assert.ok(cast(1197,14.3,988,0,-1,0,1))
  for(const y of [11.2,15.8]){
    assert.equal(cast(1197,y,976,0,0,1,10),undefined)
    assert.equal(cast(1194.6,y,976,0,0,1,10),undefined,'旧柱位应通透')
    assert.equal(cast(1202,y,976,0,0,1,10),undefined,'第四跨保持通透')
    // The third column is a wider pier in the water. The fourth now
    // divides the opening and keeps its original street-side diameter.
    for(const [x,radius] of [[1189.56,.51],[1198.28,.397]]){
      const pier=cast(x,y,976,0,0,1,10)
      assert.ok(Math.abs(pier?.z-(980.52-radius))<.05,'挑空外柱 '+x)
    }
    for(const x of [1177,1185.2,1211.36])assert.ok(cast(x,y,976,0,0,1,10))
  }
  assert.equal(cast(1171.6,24,983,0,1,0,5.9),undefined)
  assert.ok(cast(1172.12,26,978,0,0,1,3))
})

test('综合楼 · 西南角二三楼退至第二根外柱，四五楼延伸至第一根外柱',()=>{
  for(const y of [4.6,9.2]){
    for(const [x,z] of [[1173,1010],[1168,1012]]){
      assert.equal(cast(x,y+.5,z,0,-1,0,1.2),undefined)
    }
    for(const [x,z] of [[1178,1010],[1168,1004]]){
      const slab=cast(x,y+.5,z,0,-1,0,1.2)
      assert.ok(Math.abs(slab?.y-y)<.03)
    }
  }
  const slab=cast(1168,4,1010,0,1,0,12)
  assert.ok(slab?.y>13.1&&slab.y<13.8)
  const roof=cast(1173,24,1010,0,1,0,9)
  assert.ok(roof?.y>31.5&&roof.y<32.2)
  for(const [y,x] of [[6.7,1180.84],[11.3,1180.84],[15.9,1172.12],[20.5,1172.12],[25.1,1182]]){
    const wall=cast(1166,y,1009.3,1,0,0,21)
    assert.ok(Math.abs(wall?.x-x)<.5,'end wall at '+y+' is '+wall?.x)
  }
  for(const y of [13.8,18.4,23]){
    const floor=cast(1182.6,y+.32,1012.7,0,-1,0,.5)
    assert.ok(Math.abs(floor?.y-y)<.025)
  }
})

test('综合楼 · 临湖面六排窗带，七楼退台上方为开放顶廊和格栅',()=>{
  for(const y of [4.6,9.2,13.8,18.4,23,27.6]){
    assert.ok(cast(1203,y+2.3,1013,0,0,-1,3),'window at '+y)
    const slab=cast(1220.08,y+.25,1013,0,-1,0,.8)
    if(y===18.4||y===23)assert.equal(slab,undefined)
    else assert.ok(Math.abs(slab?.y-y)<.025)
  }
  assert.equal(cast(1173,28,1013,0,-1,0,1),undefined)
  assert.ok(cast(1180.45,29.8,1009,1,0,0,1))
  assert.ok(Math.abs(cast(1209,32.5,1013,0,-1,0,.5)?.y-32.2)<.025)
  assert.equal(cast(1209,33.8,1013,0,0,-1,3),undefined)
  assert.ok(cast(1209,34,1014,0,1,0,2)?.y>35)
  assert.ok(cast(1172.12,31,1016,0,0,-1,3))
  assert.equal(cast(1207,26,997,0,1,0,12),undefined)
})

test('综合楼 · 二三楼南廊在转角处止步，四楼和六楼可走到新栏杆',()=>{
  const rails=scene.getObjectByName('综合楼 · 钢管栏杆')
  assert.ok(rails.instanceMatrix.array.every(Number.isFinite))
  assert.equal(waterGalleryHeight(1173,1013,13.8),13.8)
  assert.equal(waterGalleryHeight(1179,1013,13.8),13.8)
  for(const h of [4.6,9.2]){
    assert.equal(waterGalleryHeight(1173,1013,h),null)
    assert.equal(waterGalleryHeight(1179,1013,h),h)
  }
  hall.reset(lab620Start)
  for(const [x,z,dx,dz] of [[1173,1008,0,1],[1178,1012,1,0]]){
    assert.ok(!hall.blocked(x,z,.235))
    assert.equal(cast(x-dx*.2,23.895,z-dz*.2,dx,0,dz,.4),undefined)
    const bar=cast(x,23.895,z,0,0,1,9)
    assert.ok(Math.abs(bar?.z-1015.95)<.06,'south railing at '+x)
    assert.ok(hall.blocked(x,bar.z,.235))
  }
  assert.ok(!hall.blocked(1180,1012,.235))
})

test('行政楼 · 架空首层之上有七层楼面，八楼退到西北角柱廊内',()=>{
  for(const y of [4.6,9.2,13.8,17.53,21.84,26.15,30.46]){
    const floor=cast(1176.8,y+.35,1056.4,0,-1,0,.6)
    assert.ok(Math.abs(floor?.y-y)<.025)
  }
  assert.ok(cast(1170.9,22,1055,0,1,0,14)?.y>34)
  assert.equal(cast(1207,1,1070,0,1,0,36),undefined)
  for(const y of [6.4,11.2,15.55,19.5,23.8,27.9,32.1]){
    // The solid end of the room is north of the passage, not across it.
    const wall=cast(1168,y,1055,1,0,0,16)
    assert.ok(Math.abs(wall?.x-1172.12)<.15,'花桥端角房 '+y)
    assert.equal(cast(1168,y,1057.14,1,0,0,12.6),undefined,'花桥端过道被封 '+y)
    assert.ok(Math.abs(cast(1171.9,y,1060,1,0,0,12.6)?.x-1172.4)<.1,'第二跨端墙 '+y)
  }
})

test('行政楼 · 三楼花桥外廊较宽，四楼起栏杆沿第一跨过道口折返',()=>{
  assert.ok(Math.abs(cast(1170.9,34,1055,0,-1,0,26)?.y-9.2)<.02)
  assert.ok(cast(1173,34,1055,0,1,0,2)?.y>34)
  assert.ok(cast(1174,34,1062,0,1,0,2))
  assert.equal(cast(1174,34,1071,0,1,0,2),undefined)
  for(const y of [9.2,13.8,17.53,21.84,26.15,30.46]){
    const adjacent=cast(1166,y+1.7,1062.84,1,0,0,18)
    assert.ok(Math.abs(adjacent?.x-(y<17.53?1173.7:1172.4))<.2,'second bay at '+y)
    assert.ok(cast(1170,y+1.7,1052.28,1,0,0,2),'corner pier at '+y)
    assert.ok(Math.abs(cast(1171.2,y+.25,1062.84,0,-1,0,.5)?.y-y)<.02)
    const rail=cast(1166,y+1.153,1055,1,0,0,14)
    assert.ok(Math.abs(rail?.x-(y===9.2?1169.32:1171.75))<.08,'inset rail at '+y)
    if(y>9.2)assert.ok(Math.abs(cast(1170.9,y+1.153,1055,0,0,1,6)?.z-1056.49)<.08,'return rail at '+y)
  }
  for(const h of [4.6,9.2,13.8]){
    assert.equal(waterGalleryHeight(1174,1053.6,h),null)
    assert.equal(waterGalleryHeight(1177,1053.6,h),null)
  }
})

test('综合楼 · 西偏天井上下贯通，东侧宽翼有连续楼板',()=>{
  hall.reset()
  for(const x of [1183,1184,1185,1186,1187,1188,1199,1215]){
    assert.equal(cast(x,39,997,0,-1,0,39),undefined,'open well at '+x)
    assert(hall.blocked(x,997,.24))
  }
  for(const x of [1181,1217,1224]){
    assert.ok(cast(x,24,997,0,-1,0,1.1))
    assert(!hall.blocked(x,997,.24))
  }
})
