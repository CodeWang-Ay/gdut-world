import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {administrationFloors,buildAdministration} from '../src/administration.js'
import {administrationStart,buildAdministrationInterior} from '../src/administrationInterior.js'
import {buildSouthCourt} from '../src/southCourt.js'
import {axes,rearAxes,rearVoid,washroomOffset} from '../src/administrationPlan.js'
import {floorBays,roomAt} from '../src/administrationBays.js'

const scene=new Group()
// Below 4F the east rooms are carried by the continuous plaza slab.
const plaza=new Group()
buildSouthCourt(plaza,{height:()=>null,blocked:()=>false})
plaza.updateMatrixWorld(true)
buildAdministration(scene)
const hall=buildAdministrationInterior(scene)
const fromLift=[19.35,0]
function route({level,x,z,dir,side,stop,wing}){
  const aisle=level===1?-9.22:-12.86
  const north=[[17.4,0],[17.4,aisle]]
  const south=[[17.4,0],[17.4,8.57]]
  let path
  if(wing==='north')path=[...north,[x,aisle]]
  else if(wing==='west')path=[...north,[-22.1,aisle],[-22.1,z]]
  else if(wing==='westEnd')path=[...south,[x,8.57]]
  else if(wing==='east'){
    const corridor=level<=3?39.65:34.04
    path=[[corridor,0],[corridor,z]]
  }
  else if(wing==='northEnd')path=[[34.04,0],[34.04,-9.22],[x,-9.22]]
  else if(level>=6)path=[[19.35,1.67],[x,1.67]]
  else if(level===5)path=[...south,[17.4,11.91],[x,11.91]]
  else path=[...south,[x,8.57]]
  const t=dir*stop
  return [fromLift,...path,[x,z],[x+(side?t:0),z+(side?0:t)]]
}

test('临湖房间与图 04 一一对应，所有新增门牌独立，示意房号与官网房号可区分',()=>{
  const front=['3467','123457','123457','123456789','56789','78910','78910','']
  const codes=new Set()
  for(let i=0;i<8;i++){
    const rooms=floorBays(i+1)
    assert.equal(rooms.length,[8,11,13,19,11,9,11,7][i])
    assert.equal(rooms.filter(r=>r.wing==='east').length,[0,2,2,4,4,3,3,0][i])
    assert.equal(rooms.some(r=>r.wing==='west'),i===0||i===2||i===3)
    assert.equal(rooms.filter(r=>r.wing==='lake').map(r=>r.bay).join(''),front[i])
    for(const r of rooms){
      assert.ok(r.title&&r.hint&&r.message&&!codes.has(r.code),r.code)
      if(/^\d+$/.test(r.code))assert.match(r.source,/^https:\/\/[\w.-]+\.gdut\.edu\.cn\//)
      codes.add(r.code)
      for(const s of rooms)if(s!==r)
        assert.ok(s.x2<=r.x1||s.x1>=r.x2||s.z2<=r.z1||s.z1>=r.z2,'overlap '+r.code+' '+s.code)
    }
  }
  assert.equal(codes.size,89)
  assert.equal([...codes].filter(c=>/^\d+$/.test(c)).length,42)
  for(const code of ['5C','5D','601','605'])assert.ok(!codes.has(code))
  assert.equal(floorBays(5).find(r=>r.bay===5&&r.wing==='north').code,'5E')
  assert.equal(floorBays(6).find(r=>r.bay===5&&r.wing==='north').code,'611')
  assert.ok(floorBays(2).find(b=>b.code==='2A').source)
})

test('北面普通房间每跨一间，卫生间、挑空和花桥端转角留在各自柱跨',()=>{
  assert.deepEqual(rearAxes,axes.toReversed())
  for(let level=1;level<=8;level++){
    const north=floorBays(level).filter(r=>r.wing==='north')
    const expected=level===1?[9,8,5]:[2,3].includes(level)?[10,9,5]:[5,6].includes(level)?[10,5]:[10,9,8,5]
    assert.deepEqual(north.map(r=>r.bay),expected)
    for(const {x1,x2,bay,x} of north){
      const a=(6-bay)*8.72,b=a+8.72
      assert.ok(Math.abs(x1-a)<1e-5&&Math.abs(x2-b)<1e-5,'隔墙偏离柱轴 '+[level,bay])
      assert.ok(Math.abs(x-(a+b)/2)<1e-5,'房门偏离开间中心 '+[level,bay])
    }
    const upper=level===5||level===6
    assert.equal(washroomOffset(level),upper?-17.44:0)
    assert.deepEqual(rearVoid(level),upper?[-8.72,8.72]:level===2||level===3?[-17.44,-8.72]:undefined)
  }
  assert.equal(roomAt(1,-26,-3.21).code,'1A')
})

test('二三楼工一侧回廊临湖窗墙不可穿过，中间通道保持开放',()=>{
  for(const y of administrationFloors.slice(1,3)){
    for(const x of [33.7,37,39.5,44,48.5,50.8]){
      assert.equal(hall.height(1207+x,1070+6.42,y),null)
    }
    for(const x of [33.7,37,39.5,41.8,44.4]){
      assert.equal(hall.height(1207+x,1070,y),y)
    }
  }
})

test('旗杆端新增进深的房间、隔墙和家具显示范围跟随最外一跨',()=>{
  for(const [level,x,z] of [[2,48,4.235],[3,48,-6.505],[6,47.475,4.86],[7,47.475,4.86]]){
    const ground=administrationFloors[level-1]
    const p={x:1207+x,z:1070+z,y:ground+1.55,ground}
    const corner=roomAt(level,x,z)
    assert.equal(corner.wing,level<=3?'east':'lake')
    assert.ok(Math.abs(corner.x2-(level<=3?51.32:51.35))<1e-5)
    if(level>=6){
      assert.equal(corner.bay,10)
      assert.ok(Math.abs(corner.x1-43.6)<1e-5)
    }
    assert.ok(hall.inside(p))
    hall.prepare(p)
    assert.ok(scene.children.some(o=>o.name.includes('行政楼 · '+'一二三四五六七八'[level-1]+'楼')&&o.visible))
    assert.equal(hall.height(1207+corner.x2,1070+z,ground),null)
  }
})

test('东廊只能从电梯厅门洞进出，不穿过两侧玻璃',()=>{
  for(let i=3;i<8;i++){
    const y=administrationFloors[i]
    assert.equal(hall.height(1207+32.636,1070,y),y)
    assert.equal(hall.height(1207+32.636,1070-5,y),null)
    if(i<5||i===7)assert.equal(hall.height(1207+32.636,1070+4,y),null)
  }
})

for(let level=1;level<=8;level++)test(level+'F 每个房间从电梯厅进出，门、家具、立面和互动位置吻合',()=>{
  const ground=administrationFloors[level-1]
  const pose=([x,z])=>({area:'campus',ground,x:x+1207,z:z+1070,y:ground+1.55})
  hall.prepare(pose(fromLift))
  scene.updateMatrixWorld(true)
  const visible=scene.children.filter(c=>c.visible)
  const checked=new Set(),errors=[]
  function step(a,b){
    const key=[...a,...b].join()
    if(checked.has(key))return
    checked.add(key)
    const start=pose(a),end=pose(b),delta=new Vector3(end.x-start.x,0,end.z-start.z)
    const len=delta.length(),n=Math.max(1,Math.ceil(len/.11))
    for(let i=0;i<=n;i++){
      const dx=start.x+delta.x*i/n,dz=start.z+delta.z*i/n
      assert.equal(hall.height(dx,dz,ground,.235),ground,'blocked '+[dx-1207,dz-1070])
    }
    const contact=new Raycaster(new Vector3(end.x,ground+.26,end.z),new Vector3(0,-1,0),0,.32)
    const across=level<=3&&Math.max(a[0],b[0])>36.8?[...visible,plaza]:visible
    const floor=contact.intersectObjects(across)[0]
    assert.ok(Math.abs(floor?.point.y-ground)<.06,'no floor '+b)
    if(len<.001)return
    for(const h of [1.55,.47]){
      const ray=new Raycaster(new Vector3(start.x,ground+h,start.z),delta.clone().normalize(),0,len)
      const hit=ray.intersectObjects(across)[0]
      assert.ok(!hit,'obstacle '+hit?.object.name+' '+[hit?.point.x-1207,hit?.point.z-1070])
    }
  }
  for(const r of floorBays(level)){
    try{
      const path=route(r)
      for(let i=1;i<path.length;i++)step(path[i-1],path[i])
      const end=pose(path.at(-1))
      assert.equal(roomAt(level,end.x-1207,end.z-1070),r)
      assert.ok(hall.location(end).includes(r.title))
      let notice
      assert.ok(hall.action(end,(label,fn)=>{assert.equal(label,r.hint);fn()},msg=>{notice=msg}))
      assert.equal(notice,r.message)
      if(r.code==='702'||r.code==='707'){
        const p=administrationStart('admin-'+r.code),spot=[p.x-1207,p.z-1070]
        assert.equal(roomAt(level,...spot),r)
        const aisle=r.code==='702'?r.z+.49:spot[1]
        const access=[[r.x,r.z],[r.x,aisle],[spot[0],aisle],spot]
        for(let j=1;j<access.length;j++){
          step(access[j-1],access[j])
          step(access[j],access[j-1])
        }
      }
      for(let i=path.length-1;i>0;i--)step(path[i],path[i-1])
      for(const s of [-1,1]){
        const [u,v]=[r.width*.5*s,r.depth*.5*r.dir]
        const wall=pose([r.x+(r.side?v:u),r.z+(r.side?u:v)])
        assert.equal(hall.height(wall.x,wall.z,ground),null,'partition '+r.code)
      }
    }catch(e){errors.push(r.code+' '+e.message.split('\n')[0])}
  }
  assert.equal(errors.length,0,errors.join(' | '))
})
