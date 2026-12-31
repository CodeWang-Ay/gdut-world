import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Raycaster,Vector3} from 'three'
import {automation,nearCollege} from '../src/campusHallAutomation.js'
import {apron,westStair} from '../src/complexPlan.js'
import {waterGalleryHeight} from '../src/thirdGallery.js'

const root=new Group(),building=automation(root)
root.updateMatrixWorld(true)
const glass=root.getObjectByName('综合楼 · 湖景窗格')
const cast=(x,y,z,dx,dz,length,mesh=root)=>new Raycaster(
  new Vector3(1207+x,y,997+z),new Vector3(dx,0,dz),0,length
).intersectObject(mesh)[0]?.point

// Read the actual window triangles from outside. Stay clear of the bridge
// door on the south side and the passage at the back of the ground floor.
for(const [name,side,rows] of [
  ['南',1,['1110000000','0111110100','0111110100','1111100111','1111100111','0111100110','0111111110']],
  ['北',-1,['0111111000','0111111111','1111110011','0111110011','0111011111','0111011110','0111111110']]
]){
  test('综合楼 · '+name+'立面七层按从左至右核对窗洞',()=>{
    rows.forEach((row,f)=>{
      let actual=''
      for(let n=1;n<=row.length;n++){
        let x=side*(n-(side<0?6.5:4.5))*8.72
        if(side>0&&!f)x=(n-5.5)*7.12
        if(side<0&&!f&&n===7)x=-6
        actual+=cast(x,4.6*f+2.3,side*20,0,-side,f===0?10:6,glass)?'1':'0'
      }
      assert.equal(actual,row,(f+1)+'F '+actual)
    })
  })
}

test('综合楼北面首层窗墙止于第四根柱，临水转角开敞并保留护栏',()=>{
  for(const x of [-9.5,-11.5,-13.3]){
    assert.equal(cast(x,1.65,-18,0,1,7),undefined)
    assert.equal(building.blocked(1207+x,997-14.28,.235,0),false)
    assert.ok(building.blocked(1207+x,997-17.74,.235,0))
    assert.ok(cast(x,6.5,-18,0,1,5,glass))
  }
  assert.ok(cast(-8,1.65,-18,0,1,5,glass))
})

test('综合楼北面左侧 22 间均有窗、隔墙和楼板，二楼第 9 跨临廊为实墙，其余入口可通行',()=>{
  let count=0
  for(const [f,depth] of [14.28,15.24,14.85,14.85,14.85,15.38,14.65].entries()){
    const y=f*46/10,front=f===0?-9.65:f===5?-8.65:-8.6
    for(let n=7;n<=(f===2?10:9);n++){
      const x=(n-4.5)*8.72,office=f===1&&n===7,door=office?18.6:x
      const room=(f+1)+'F bay '+n
      for(const side of [-1,1]){
        assert.ok(cast(x+side*3.7,y+2.3,-20,0,1,7,glass),'glass '+room)
        if(office&&side<0)continue // 214 spans two bays.
        const edge=x+side*4.36
        const hit=cast(edge-side*.6,y+1.65,-11.35,side,0,1)
        assert.ok(Math.abs(hit?.x-1207-edge)<.3,'partition '+room+' '+edge)
        assert.ok(building.blocked(1207+edge,985.65,.235,f),'wall '+room)
      }
      assert.ok(building.blocked(1207+x,997-depth,.235,f),'window '+room)
      const hit=cast(door,y+1.62,front+1,0,-1,2)
      const threshold=building.height(1207+door,997+front,y,.4)
      if(f===1&&n===9){
        assert.ok(Math.abs(hit?.z-(997+front+.08))<.02,'corridor wall '+room)
        assert.equal(threshold,null,'blocked '+room)
      }else{
        assert.equal(hit,undefined,'door '+room)
        assert.equal(threshold,y,'threshold '+room)
      }
      const floor=new Raycaster(new Vector3(1207+door,y+.25,997+front-.9),new Vector3(0,-1,0),0,.3)
      assert.ok(floor.intersectObject(root).length,'floor '+room)
      count++
    }
    if(f!==2)assert.equal(cast(47.96,y+2.3,-20,0,1,7,glass),undefined)
  }
  assert.equal(count,22)
})

test('综合楼西面墙带与两侧共用暖白石材，窗格和楼板仍用原材质',()=>{
  const stone=root.getObjectByName('综合楼 · 暖白石材')
  assert.equal(stone.material.color.getHex(),0xe2dcce)
  assert.equal(stone.material.userData.campusWindows,undefined)
  const {position,normal}=stone.geometry.attributes
  for(let i=0;i<position.count;i++){
    assert.ok(position.getX(i)<-24)
    assert.ok(Math.abs(normal.getY(i))<.001)
  }
  for(let f=1;f<=6;f++){
    for(const z of f===5?[1.35]:[-6.4,-4.3,3.35]){
      const eye=new Vector3(1161,f*4.6+1.86,997+z)
      const hit=new Raycaster(eye,new Vector3(1,0,0),0,24).intersectObject(root)[0]
      assert.ok(hit?.object===stone,'西侧墙面 '+[f+1,z,hit?.object.name])
    }
  }
})

test('综合楼北窗带不夹错位小柱，开间隔墙与主柱同轴',()=>{
  const trim=root.getObjectByName('综合楼 · 墙带与挑檐')
  const matrix=new Matrix4()
  for(let i=0;i<trim.count;i++){
    trim.getMatrixAt(i,matrix)
    matrix.premultiply(trim.matrixWorld)
    const m=matrix.elements,width=Math.abs(m[0])
    if(m[14]<979||m[14]>983||width<.2||width>.6||m[5]<2)continue
    const x=m[12]-1207
    assert.ok(Math.abs(x-8.72*Math.round(x/8.72))<.001,'错位窗间柱 '+[m[12],m[13]])
  }
  for(const [f,rooms] of [[1,[2,3,4,5]],[2,[2,5,6,7,8]],[3,[2,5,6,7]],[4,[2,3,4,5,7]],[6,[2,3,4,5,6,7]]]){
    const y=f*46/10
    for(const n of rooms){
      const a=(n-5)*8.72,b=(n-4)*8.72,x=(a+b)/2
      for(const u of [a,b]){
        const hit=cast(u+(u===a?.5:-.5),y+1.65,-11.4,u===a?-1:1,0,1)
        assert.ok(Math.abs(hit?.x-1207-u)<.23,'北面隔墙 '+[f+1,n,u])
        assert.equal(building.height(1207+u,985.6,y),null)
      }
      assert.equal(cast(x,y+1.6,-7.3,0,-1,2.4),undefined,'房门被挡 '+[f+1,n])
      for(let z=-7.3;z>=-9.7;z-=.1)assert.equal(building.height(1207+x,997+z,y,.4),y,'门口 '+[f+1,n,z])
    }
  }
})

test('综合楼 · 退入的房间、两层挑空和外廊没有旧窗墙挡在前面',()=>{
  const base=cast(-20,2,19,0,-1,10)
  assert.ok(Math.abs(base?.z-997-10.94)<.05)
  for(const [f,x] of [[2,-11],[3,-4.36],[4,12],[5,13.08],[5,-32],[6,-32]]){
    assert.equal(cast(x,f*4.6+2.2,-20,0,1,13),undefined,'wall in opening '+[f+1,x])
    assert.ok(!building.blocked(1207+x,989,.23,f),'blocked inner gallery '+[f+1,x])
  }
})

test('综合楼 · 第七八柱间的天桥入口退进立面，右侧房间保留窗墙',()=>{
  for(const [f,y] of [[1,4.6],[2,9.2],[3,13.8]]){
    const z=f===1?15.24:14.85
    for(const x of [21.2,21.8,22.4]){
      assert.equal(cast(x,y+1.55,18,0,-1,10),undefined)
      assert.equal(building.height(1207+x,997+z,y),y)
    }
    for(const x of [19.9,23.7]){
      assert.equal(cast(x,y+1.55,9,0,1,1),undefined)
      assert.equal(building.blocked(1207+x,997+9.75,.235,f),false)
    }
    for(const x of f===3?[26.16]:[17.44,26.16]){
      const hit=cast(21.8,y+1.55,10,Math.sign(x-21.8),0,5)
      assert.ok(Math.abs(hit?.x-1207-x)<.18)
      assert.ok(building.blocked(1207+x,1007,.235,f))
    }
    const lintel=cast(21.8,y+3.63,16,0,-1,7)
    assert.ok(Math.abs(lintel?.z-997-9.94)<.05)
    for(const x of f===3?[30.52,39.24,47.96]:[13.08,16.65,30.52]){
      assert.ok(cast(x,y+2.2,19,0,-1,5,glass))
      assert.ok(building.blocked(1207+x,997+z,.235,f))
    }
    if(f===3)assert.equal(cast(16,y+1.6,12,1,0,6),undefined)
  }
})

test('综合楼 · 二至四楼桥门、外廊和天桥的通行高度连续',()=>{
  for(const y of [4.6,9.2,13.8]){
    for(const r of [.235,.4])for(const x of [1228.2,1228.8,1229.4]){
      for(let j=0;j<=1100;j++){
        const z=1005+j/100
        const floor=building.height(x,z,y,r)
        assert.equal(floor===undefined?waterGalleryHeight(x,z,y,r):floor,y,'桥口断开 '+[x,z,y,r])
      }
    }
  }
})

test('综合楼 · 四楼第六跨平台与第七跨桥口相连，挑空两端保留主柱',()=>{
  for(const [f,y] of [[3,13.8],[4,18.4],[5,23]]){
    for(const x of [9.8,11,13.08,14,16.3]){
      assert.equal(cast(x,y+2.2,19,0,-1,f===5?8.5:12.5),undefined)
    }
    if(f===3)for(const x of [9.8,11,13.08,14,16.3]){
      for(let j=170;j>=70;j--){
        assert.equal(building.height(1207+x,997+j/10,y),y,'blocked at '+[f+1,x,j/10])
      }
      const floor=new Raycaster(new Vector3(1207+x,y+.25,1010),new Vector3(0,-1,0),0,.3)
      assert.ok(floor.intersectObject(root).length)
      assert.ok(cast(x,y+.924,19,0,-1,2))
      assert.equal(building.height(1207+x,997+17.4,y),null)
    }
    const rail=cast(24.95,y+(f===5?.895:.924),19,0,-1,8)
    assert.ok(Math.abs(rail?.z-997-(f===5?11.67:17.4))<.05)
    for(const x of [13.08,21.8]){
      assert.equal(cast(x,y+2.2,19,0,-1,9,glass),undefined)
    }
    assert.equal(cast(7.12,y+2,19,0,-1,2.8),undefined)
    for(const x of [8.72,17.44,26.16]){
      assert.ok(cast(x,y+2,19,0,-1,3))
      assert.ok(building.blocked(1207+x,1013.48,.23,f))
    }
  }
  // The open 4F gallery has no partition between the atrium and the bridge.
  for(let j=120;j<=218;j++){
    assert.equal(building.height(1207+j/10,1012.28,13.8,.4),13.8)
  }
})

test('综合楼 · 四五楼南翼左五间各有独立门洞，隔墙与主柱同轴',()=>{
  for(const y of [13.8,18.4]){
    for(const x of [-30.52,-21.8,-13.08,-4.36,4.36]){
      assert.equal(cast(x,y+1.6,7.3,0,1,3),undefined)
      assert.equal(building.height(1207+x,1007.25,y,.4),y)
    }
    assert.equal(cast(-30.52,y+1.6,7.3,1,0,78.48),undefined)
    for(let j=0;j<=785;j++){
      const x=1176.48+j/10
      assert.equal(building.height(x,1004.3,y,.4),y,'aisle '+[x,y])
    }
    for(const x of [-26.16,-17.44,-8.72,0,34.88,43.6]){
      const divider=cast(x-1,y+1.6,10.5,1,0,2)
      assert.ok(Math.abs(divider?.x-1207-x)<.1,'partition '+[x,y])
      assert.equal(building.height(1207+x,1007.5,y),null)
    }
  }
})

test('综合楼 · 七楼南翼沿主柱排房，末间阅览室到东南退台收口',()=>{
  const y=27.6
  for(const x of [-21.8,-13.08,-4.36,4.36,13.08,21.8,30.52,39.24]){
    assert.equal(cast(x,y+1.6,7.3,0,1,3.2),undefined)
    for(let j=73;j<=105;j++)assert.equal(building.height(1207+x,997+j/10,y,.4),y,'门口 '+[x,j/10])
    assert.ok(cast(x,y+2.1,19,0,-1,5,glass))
  }
  for(const x of [-26.16,-17.44,-8.72,0,8.72,17.44,26.16,34.88,43.6]){
    const hit=cast(x-1,y+1.6,10.5,1,0,2)
    assert.ok(Math.abs(hit?.x-1207-x)<.18,'隔墙 '+x)
    assert.equal(building.height(1207+x,1007.5,y),null)
  }
  assert.equal(building.height(1254.96,1010,y),null)
})

test('综合楼 · 桥东三间随层延伸，廊下净空、楼板、外栏及两根端柱碰撞一致',()=>{
  for(const x of [39.24,47.96]){
    assert.equal(nearCollege(1207+x,1007,9.2),false)
    assert.equal(nearCollege(1207+x,1007,23),true)
    for(const y of [13.8,18.4]){
      assert.ok(nearCollege(1207+x,1007,y))
      for(const z of [7.3,10.25]){
        const origin=new Vector3(1207+x,y+.25,997+z)
        const floor=new Raycaster(origin,new Vector3(0,-1,0),0,.5).intersectObject(root)[0]
        assert.ok(Math.abs(floor?.point.y-y-.012)<.002,'missing tiles at '+[x,y,z])
        origin.y=y-1.4
        const above=new Raycaster(origin,new Vector3(0,1,0),0,1.5).intersectObject(root)
        assert.ok(above.some(hit=>Math.abs(hit.point.y-y+.4075)<.002),'missing slab at '+[x,y,z])
      }
      assert.ok(cast(x,y+.924,19,0,-1,2))
      assert.equal(building.height(1207+x,1014.4,y),null)
      assert.equal(building.height(1207+x,1013.48,y),y)
      for(const [u,v] of [[43.6,16.48],[52.32,16]]){
        assert.equal(building.height(1207+u,997+v,y),null)
      }
    }
  }
})

test('综合楼 · 临湖花槽按相邻两根主柱居中',()=>{
  const beds=root.getObjectByName('综合楼 · 临湖花箱与托架'),m=new Matrix4()
  let count=0
  for(let i=0;i<beds.count;i++){
    beds.getMatrixAt(i,m)
    if(m.elements[0]<5.9||m.elements[14]>-17)continue
    const x=m.elements[12]
    assert.ok(Math.abs((x-4.36)/8.72-Math.round((x-4.36)/8.72))<.0001,'偏离跨心 '+x)
    count++
  }
  assert.ok(count>=20)
})

test('综合楼 · 第六跨挑通至七楼板底，五楼第七跨保留阳台',()=>{
  const left=[2.2,3.5,4.137,6],right=[9.9,11,12.411,13.35,16.21]
  for(const x of [...left,...right,18.75,20.1,23.45]){
    for(const z of [13,14.5,16.6]){
      const hit=new Raycaster(new Vector3(1207+x,15.4,997+z),new Vector3(0,1,0),0,13)
        .intersectObject(root)[0]
      const ceiling=x>8.72&&x<17.44?27.6:18.4
      assert.ok(Math.abs(hit?.point.y-(ceiling-.4075))<.02,'slab above '+[x,z])
    }
  }
  for(const [f,y] of [[4,18.4],[5,23]]){
    for(const x of right){
      for(const z of [13,15,17]){
        assert.equal(building.height(1207+x,997+z,y),null)
        assert.ok(building.blocked(1207+x,997+z,.23,f))
      }
      const bar=cast(x,y+(f===5?.895:.924),19,0,-1,8)
      assert.ok(bar?.z-997>11.5&&bar.z-997<12.1,'recessed guard at '+[f+1,x])
      assert.ok(building.blocked(1207+x,bar.z,.23,f))
      assert.equal(building.height(1207+x,1008.075,y),y)
      assert.equal(cast(x,y+.62,19,0,-1,6),undefined,'stray front post')
    }
    const edge=f===4?17.68:26.16
    const side=cast(edge-1,y+(f===5?.895:.924),14,1,0,2)
    assert.ok(Math.abs(side?.x-1207-edge)<.09)
    assert.ok(building.blocked(side.x,side.z,.23,f))
  }
})

test('综合楼 · 五楼平台从内廊伸至正面栏杆，可绕过柱子进入右侧外廊',()=>{
  const y=18.4
  for(const x of [18.45,20.12,21.8,23.25,25.12]){
    for(let j=110;j<=170;j++){
      assert.equal(building.height(1207+x,997+j/10,y),y)
    }
    for(const z of [13,15.5,17]){
      const ray=new Raycaster(new Vector3(1207+x,y+.2,997+z),new Vector3(0,-1,0),0,.3)
      assert.ok(Math.abs(ray.intersectObject(root)[0]?.point.y-y-.012)<.003)
    }
    assert.ok(Math.abs(cast(x,y+.924,19,0,-1,2)?.z-1014.4)<.05)
    assert.equal(building.height(1207+x,1014.4,y),null)
    assert.equal(cast(x,y+.924,11,0,1,6),undefined)
  }
  for(let i=215;i<=295;i++)assert.equal(building.height(1207+i/10,997+15.65,y),y)
  assert.equal(cast(21.8,y+.924,15.65,1,0,6),undefined)
  assert.equal(building.height(1207+24.6,997+16.48,y),y)
  assert.equal(building.height(1207+26.16,997+16.48,y),null)
  assert.equal(building.height(1207+29,997+14.85,y),null)
})

test('综合楼 · 六楼第六、七跨连通，挑空内没有悬空地砖',()=>{
  for(const x of [9.3,10.1,11,13.5,15.1,16.7,18.55,21.8,25.25]){
    for(const z of [16.8,18.2,18.9]){
      const ray=new Raycaster(new Vector3(1207+x,23.2,997+z),new Vector3(0,-1,0),0,1)
      assert.equal(ray.intersectObject(root).length,0,'deck at '+[x,z])
    }
    assert.equal(building.height(1207+x,997+18,23),null)
  }
})

test('综合楼 · 西侧水岸弧线、护栏和落脚范围一致',()=>{
  for(const z of [1.3,6.2,9.23,13.7,17.1]){
    const raised=z>apron.window,flight=z>=westStair.foot&&!raised
    const y=raised?apron.level:flight?.9:0
    const bar=flight?1.18+(2.82-1.18)*(z-westStair.start)/(westStair.top-westStair.start):y+(raised?.56:.67)
    const rail=cast(-36,bar,z,-1,0,4)
    assert.ok(rail)
    assert.ok(building.blocked(rail.x,rail.z,.23,0))
    assert.ok(!building.blocked(rail.x+.7,rail.z,.23,0))
    const floor=x=>new Raycaster(new Vector3(x,y+.27,rail.z),new Vector3(0,-1,0),0,.4).intersectObject(root)[0]
    assert.ok(floor(rail.x+.7))
    assert.ok(!floor(rail.x-.65),'护栏外多出楼板 '+z)
  }
})

test('综合楼 · 北面三楼露台可达，四楼栏杆外挑空，西端房间保留',()=>{
  for(const h of [9.2,13.8]){
    assert.equal(building.height(1207-12,997-12,h),h===9.2?h:null)
    assert.equal(building.height(1207-31,997-12,h),h)
    assert.equal(building.height(1207-31,997,h),null)
  }
})
