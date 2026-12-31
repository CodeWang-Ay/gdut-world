import {test} from 'node:test'
import assert from 'node:assert/strict'
import {
  boardPlane,bullseye,deploy,distanceToTarget,leavePlane,openingHeight,
  rating,route,skydiveView,stepSkydive
} from '../src/skydive.js'

function jumpAt(seconds=9){
  const s=boardPlane()
  stepSkydive(s,seconds)
  leavePlane(s)
  return s
}

test('F 选择离机时机，提前和延后跳伞会落在靶心两侧',()=>{
  const early=jumpAt(8),late=jumpAt(10)
  for(const s of [early,late]){
    assert.equal(s.phase,'fall')
    const afterExit={...s}
    leavePlane(s)
    assert.deepEqual(s,afterExit)
    stepSkydive(s,50)
    assert.equal(s.phase,'landed')
    assert.equal(rating(s.distance),'未命中')
  }
  assert(early.x>bullseye.x&&late.x<bullseye.x)
  assert(Math.abs(early.x-late.x-2*route.speed)<.01)
})

test('错过一趟仍在飞机上，下一趟的同一时机可再次跳伞',()=>{
  const s=boardPlane()
  deploy(s)
  stepSkydive(s,(route.start-route.end)/route.speed+9)
  assert.equal(s.phase,'plane')
  assert.equal(s.pass,2)
  assert.equal(s.y,route.altitude)
  leavePlane(s)
  assert(Math.abs(s.x-jumpAt().x)<.001)
  stepSkydive(s,45)
  assert.equal(s.phase,'landed')
  assert(s.distance<=1)
})

test('俯冲加快下落，提前开伞会逐渐减速且不会重复开伞',()=>{
  const s=jumpAt(),fast={...s}
  stepSkydive(s,4)
  stepSkydive(fast,4,{fast:true})
  assert(fast.y<s.y&&fast.vy>s.vy)
  assert(fast.y>openingHeight)
  const speed=fast.vy
  deploy(fast)
  stepSkydive(fast,.5)
  assert.equal(fast.phase,'opening')
  assert(fast.open>0&&fast.open<1&&fast.vy<speed)
  const halfway={...fast}
  deploy(fast)
  assert.deepEqual(fast,halfway)
  stepSkydive(fast,1.5)
  assert.equal(fast.phase,'glide')
  assert.equal(fast.open,1)
  assert(fast.vy<8&&fast.y>openingHeight)
})

test('普通下落和持续俯冲均在保护高度自动开伞',()=>{
  for(const fast of [false,true]){
    const s=jumpAt()
    while(s.phase==='fall'&&s.phaseTime<25)stepSkydive(s,1/60,{fast})
    assert.equal(s.phase,'opening')
    const above=s.y-bullseye.y
    assert(above<=openingHeight&&above>openingHeight-3)
    stepSkydive(s,1.5,{fast})
    assert.equal(s.phase,'glide')
    assert(s.y>bullseye.y+50)
  }
})

test('滑翔按观察方向操纵，斜向限速，松手刹停，低空可微调',()=>{
  const s=jumpAt()
  stepSkydive(s,17)
  assert.equal(s.phase,'glide')
  const turn={...s,look:0},diagonal={...s},low={...s,y:20}
  stepSkydive(s,1,{z:-1})
  stepSkydive(turn,1,{z:-1})
  stepSkydive(diagonal,1,{x:1,z:-1})
  stepSkydive(low,1,{z:-1})
  assert(s.vx<-15&&Math.abs(s.vz)<.1)
  assert(turn.vz<-15&&Math.abs(turn.vx)<.1)
  assert(diagonal.vx<0&&diagonal.vz<0)
  assert(Math.hypot(diagonal.vx,diagonal.vz)<=Math.hypot(s.vx,s.vz)+.01)
  assert(low.vx<0&&Math.abs(low.vx)<Math.abs(s.vx))
  stepSkydive(s,1)
  assert(Math.hypot(s.vx,s.vz)<.3&&s.flair>.95)
})

test('不同帧率下第九秒离机，全程松手自动开伞并命中一米内',()=>{
  for(const fps of [15,24,30,40,60,90,120,144]){
    const s=boardPlane(),dt=1/fps
    for(let frame=0;frame<9*fps;frame++)stepSkydive(s,dt)
    leavePlane(s)
    for(let frame=0;frame<45*fps&&s.phase!=='landed';frame++)stepSkydive(s,dt)
    assert.equal(s.phase,'landed')
    assert.equal(s.y,bullseye.y)
    assert.equal(s.distance,distanceToTarget(s))
    assert.equal(rating(s.distance),'神级空降',fps+' FPS 偏差 '+s.distance)
    assert(s.time>40&&s.time<43)
  }
})

test('按首次障碍接触位置结算，后续输入不移动角色或改变评分',()=>{
  const s=jumpAt()
  stepSkydive(s,25)
  assert(s.y<68&&s.y>0)
  const before={...s}
  stepSkydive(s,.1,{x:1},()=>0,origin=>origin.y>before.y+1?.25:1)
  assert.equal(s.phase,'landed')
  assert(s.y<before.y&&s.y>before.y-.1)
  assert.equal(s.distance,Math.hypot(s.x-bullseye.x,s.z-bullseye.z))
  const {x,y,z,distance}=s
  stepSkydive(s,1,{z:1,fast:true})
  assert.deepEqual([s.x,s.y,s.z,s.distance,s.vx,s.vy,s.vz],[x,y,z,distance,0,0,0])
  assert.deepEqual([0,1,1.01,3,3.01,5,5.01,10,10.01].map(rating),
    ['神级空降','神级空降','精准降落','精准降落','优秀','优秀','合格','合格','未命中'])
})

test('横屏、竖屏跟拍在每个阶段均有有效相机参数，低空遇障收近',()=>{
  const s=boardPlane(),phases=new Set()
  for(let i=0;i<450;i++){
    if(i===90)leavePlane(s)
    phases.add(s.phase)
    for(const aspect of [.45,16/9]){
      const camera=skydiveView(s,aspect)
      for(const key of ['x','y','z','yaw','pitch','roll','fov'])assert(Number.isFinite(camera[key]),key)
      assert(camera.fov>0&&camera.fov<180&&camera.y>s.y)
      assert.equal(camera.airframe.x,s.x)
      assert.equal(camera.airframe.z,s.z)
      if(s.y<58)assert(skydiveView(s,aspect,()=>.25).y<camera.y)
    }
    stepSkydive(s,.1)
  }
  assert.deepEqual([...phases],['plane','fall','opening','glide','landed'])
})
