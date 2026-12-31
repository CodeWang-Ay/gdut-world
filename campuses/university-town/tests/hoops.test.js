import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Vector3} from 'three'
import {buildCampusLife} from '../src/campusLife.js'
import {radius} from '../src/hoopsPlayers.js'
import {moveCamera} from '../src/hoopsMoves.js'
import {buildHoops} from '../src/hoops.js'
import {fields,hillCourt,HEIGHT,RIM,OFFSET,FREE_THROW,SURFACE} from '../src/hoopsCourt.js'
import {hillHeight} from '../src/sportsPlan.js'
import {sharedCourtPath} from '../src/sportsWalk.js'
import {buildSportsHill} from '../src/sportsHill.js'

// The physics, NPCs and collision shapes are the actual game objects.
// Drawing the textures can be skipped when running these tests in Node.
function setup(group,sound){
  const context=new Proxy({
    getImageData:()=>({data:[]}),
    createLinearGradient:()=>({addColorStop(){}}),
    createRadialGradient:()=>({addColorStop(){}})
  },{get:(o,k)=>o[k]??(()=>{})})
  const prev=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>context})}
  try{return buildHoops(group,sound)}
  finally{
    if(prev)globalThis.document=prev
    else delete globalThis.document
  }
}
const scene=new Group(),hoops=setup(scene)
test('players, ball and regulation-height rims share each raised court level',()=>{
  scene.updateMatrixWorld()
  for(const [i,field] of [...fields,hillCourt].entries()){
    const p=hoops.spots[i],mesh=scene.children[i]
    const ground=hillHeight(p.x,p.z)
    assert(ground>0)
    assert.equal(p.ground,ground)
    const rim=mesh.getObjectByName('标准高度篮筐'),m=new Matrix4()
    rim.getMatrixAt(0,m)
    assert(Math.abs(m.premultiply(rim.matrixWorld).elements[13]-ground-HEIGHT)<1e-5)
    for(const name of ['篮球场 · 球友和篮球','球友 · 运动姿态']){
      assert.equal(mesh.getObjectByName(name).matrixWorld.elements[13],ground)
    }
  }
})
function play(i,game=hoops){
  game.reset()
  const p={...game.spots[i]},messages=[]
  const message=text=>messages.push(text)
  const prompt=()=>{
    let result
    game.action(p,(label,fn)=>{result={label,fn}},message)
    return result
  }
  const press=expected=>{
    const act=prompt()
    assert.match(act?.label||'',expected)
    act.fn()
  }
  const frames=n=>{for(let j=0;j<n;j++)game.update(p,.02,message)}
  const until=pattern=>{
    for(let j=0;j<450;j++){
      if(pattern.test(prompt()?.label||''))return
      frames(1)
    }
    assert.fail('Timed out waiting for '+pattern+' in '+game.hud(p))
  }
  return {p,messages,press,frames,until}
}
for(const [i,f] of [...fields,hillCourt].entries()){
  test(f.name+' court gates, fence, spawn and exit',()=>{
    const {p,press,frames}=play(i)
    assert(!hoops.blocked(p.x,p.z))
    if(f===hillCourt){
      assert.equal(p.ground,4.2)
      for(const z of [727,743])assert(!hoops.blocked(918,z))
      for(let x=847;x<=918;x+=.2)assert(!hoops.blocked(x,729))
    }else for(const side of [-1,1]){
      const x=f.x+side*(f.width/2-.4),z=side<0?f.northFence:f.south-.4
      const sideZ=side<0?f.gates.west:f.gates.east
      const gateX=side<0?f.gates.north:f.gates.south
      assert(!hoops.blocked(x,sideZ)&&hoops.blocked(x,sideZ+5))
      if(gateX!=null)assert(!hoops.blocked(gateX,z)&&hoops.blocked(gateX+5,z))
      else assert(hoops.blocked(f.x,z))
    }
    press(/约球/)
    p.pitch=-1.2
    press(/结束/)
    assert.equal(hoops.hud(p),'')
    p.pitch=0
    press(/约球/)
    p.x+=8
    frames(1)
    assert.equal(hoops.hud(p),'')
  })
  test(f.name+' court keeps possession when looking sideways and exits only when looking down',()=>{
    const {p,press,frames,messages,until}=play(i)
    press(/约球/);frames(26);press(/接球/)
    p.pitch=0;p.yaw=Math.PI/2
    assert.match(hoops.hud(p),/看向篮筐/)
    press(/提示/)
    assert.match(messages.at(-1),/篮筐.*球友.*低头/)
    assert.match(hoops.hud(p),/0\/3.*看向篮筐/)
    p.yaw=.155
    frames(23);press(/^投篮$/)
    assert.match(hoops.hud(p),/1\/3.*飞行中/)
    until(/接球/);press(/接球/);until(/^投篮$/)
    p.pitch=-1.2
    assert.match(hoops.hud(p),/退出/)
    press(/结束练球/)
    assert.equal(hoops.hud(p),'')
  })
  test(f.name+' court pass, return, made shot, miss, three-pointer and rematch',()=>{
    const {p,press,frames,messages,until}=play(i)
    press(/约球/);frames(26);press(/接球/)
    p.yaw=.53
    press(/传给/);assert.match(hoops.hud(p),/传球 × 1/)
    p.yaw=.155
    until(/接球/);frames(26);press(/接球/)
    frames(23);assert.match(hoops.hud(p),/现在投/)
    press(/投篮/);until(/接球/)
    assert(messages.some(m=>m.includes('2 分命中')))
    press(/接球/);until(/投篮/);press(/投篮/)
    until(/接球/)
    assert(messages.some(m=>m.includes('力道不足')))
    p.z=f.z-4
    press(/接球/);until(/投篮/);frames(23);press(/投篮/)
    until(/再来一局/)
    assert.match(hoops.hud(p),/三投结束  5 分/)
    press(/再来一局/)
    assert.match(hoops.hud(p),/0 分  ·  0\/3/)
  })
}

test('A has nine full courts in right-aligned rows of 2, 4 and 3, with a rim at both ends',()=>{
  const mesh=scene.children[2].getObjectByName('标准高度篮筐')
  assert.equal(mesh.count,18)
  const rims=[]
  for(let i=0;i<mesh.count;i++){
    const m=new Matrix4()
    mesh.getMatrixAt(i,m)
    rims.push([m.elements[12],m.elements[14]])
  }
  for(const [z,columns] of [[712,2],[742,4],[772,3]]){
    for(let i=0;i<columns;i++)for(const side of [-1,1]){
      const x=912.5-19*i
      assert(rims.some(([u,v])=>Math.abs(x-u)<.001&&Math.abs(z+side*12.425-v)<.001),
        'missing rim at '+[x,z,side])
    }
  }
  assert.equal(hoops.spots[2].x,893.5)
  assert.equal(hoops.spots[2].z,742-6.42)
})
test('north fences meet the gallery side of both terraces and keep the cross aisles clear',()=>{
  const [b,c]=fields
  assert.equal(b.north,621)
  assert.equal(c.north,b.north)
  assert.equal(b.z,677)
  assert.equal(b.gates.north,682.5)
  assert(hoops.blocked(b.x,b.northFence))
  for(let z=616;z<=623;z+=.25)assert(!hoops.blocked(b.gates.north,z))
  for(const f of [b,c]){
    for(let z=f.north;z<=f.z;z+=.25)assert(!hoops.blocked(f.x,z))
    for(let x=f.x-f.width/2;x<=f.x+f.width/2-(f.gates.east===f.z?0:1.5);x+=.25)assert(!hoops.blocked(x,f.z))
    assert.equal(f.northFence,616.9)
    assert(hoops.blocked(f.x-6,f.northFence))
    assert(hoops.blocked(f.x+f.width/2-.4,(f.north+f.northFence)/2))
    assert(!hoops.blocked(f.x-6,f.north+.4))
  }
  assert(!hoops.blocked(b.x-6,636.4))
})

test('C keeps the north fence and adds a second west gate near the pool',()=>{
  const [,c]=fields
  const east=c.x+c.width/2-.4
  for(let x=c.x-c.width/2+.4;x<=east;x+=.25)assert(hoops.blocked(x,c.northFence))
  for(let z=c.north;z<c.south-.4;z+=.25){
    assert.equal(hoops.blocked(east,z),Math.abs(z-644.5)>=3,'east fence at '+z)
  }
  const signs=scene.getObjectsByProperty('name','C区 · 场门标牌')
  assert.equal(signs.length,8)
  const west=c.x-c.width/2+.4
  assert.equal(signs.filter(m=>Math.abs(m.position.x-west)<.1&&m.position.z===c.gates.westPool).length,2)
  for(let z=c.north;z<c.south-.4;z+=.25){
    const radius=.23
    const closed=[c.gates.westPool,c.gates.west].every(center=>Math.abs(z-center)>=3-radius)
    assert.equal(hoops.blocked(west,z,radius),closed,'west fence at '+z)
  }
  assert.equal(signs.filter(m=>m.position.z===644.5).length,2)
})

test('walking between B and C clears railings, fence posts, planters and baskets',()=>{
  const hill=buildSportsHill(new Group())
  const walk=(x,z)=>!hoops.blocked(x,z)&&!hill.blocked(x,z)
  for(const [from,to,key] of [[0,1,'c'],[1,0,'b']]){
    const p={...hoops.spots[from]},goal=hoops.spots[to]
    const path=sharedCourtPath(p,key,walk)
    assert(path.some(([x,z])=>x===667&&z===644.5))
    for(const [x,z] of [...path,[goal.x,goal.z]]){
      const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.1)
      for(let i=1;i<=n;i++){
        const u=p.x+(x-p.x)*i/n,v=p.z+(z-p.z)*i/n
        assert(walk(u,v),'blocked on the way to '+key+' at '+[u,v])
      }
      Object.assign(p,{x,z})
    }
  }
})

test('每个篮筐各有独立立柱，相邻底线之间留出通道',()=>{
  for(const [i,f] of [...fields,hillCourt].entries()){
    const rims=scene.children[i].getObjectByName('标准高度篮筐')
    const m=new Matrix4(),poles=new Set()
    const spacing=f===hillCourt?16:17,setback=f===hillCourt?.52:.85
    for(let j=0;j<rims.count;j++){
      rims.getMatrixAt(j,m)
      const x=m.elements[12],dz=m.elements[14]-f.z,d=Math.abs(dz),side=Math.sign(dz)
      if(d>spacing+2)continue
      const pole=f.z+side*(d<14?14+setback:spacing-setback)
      const key=[x,pole].join(',')
      assert(!poles.has(key))
      poles.add(key)
      assert(hoops.blocked(x,pole))
      assert(!hoops.blocked(x,f.z+side*(14+spacing)/2))
    }
    assert.equal(poles.size,f===hillCourt?13:4*f.columns)
  }
})

test('持球、传球和投篮时校服双臂接到手腕，切换视角不重复绘制前臂',()=>{
  const group=new Group(),life=buildCampusLife(group)
  const arms=group.getObjectByName('玩家 · 手臂与双腿')
  for(const [i,action] of [[0,/传给/],[1,/投篮/],[2,/投篮/]]){
    const {p,press,frames}=play(i)
    const first=scene.children[i].getObjectByName('篮球 · 第一人称前臂')
    press(/约球/);frames(26);press(/接球/)
    function check(){
      frames(1)
      const wrists=hoops.avatar(true)
      assert.equal(first.visible,false)
      life.avatar(p,true,.02,wrists)
      assert.equal(arms.count,2)
      for(const [j,wrist] of wrists.entries()){
        const matrix=new Matrix4()
        arms.getMatrixAt(j,matrix)
        const tip=new Vector3(0,.5,0).applyMatrix4(matrix)
        assert(tip.distanceTo(wrist)<.0001)
      }
    }
    check()
    p.yaw+=1.4;p.pitch=.42;p.x+=.1
    check()
    hoops.avatar(false)
    assert(first.visible&&first.count===3)
    p.yaw=i===0?.53:.155;p.pitch=.093
    frames(1);press(action)
    for(let frame=0;frame<12;frame++)check()
    frames(2)
    assert.equal(hoops.avatar(true),undefined)
  }
  hoops.reset()
})

test('晃倒时球友落地再站起，持球人可以接着扣篮',()=>{
  const {p,press,frames}=play(0)
  assert.equal(hoops.perform('cross',p),false)
  press(/约球/)
  assert(!hoops.canMove(p))
  frames(26);press(/接球/)
  const court=scene.children[0].getObjectByName('篮球场 · 球友和篮球')
  const body=court.children.find(c=>c.geometry?.type==='LatheGeometry')
  const ball=court.getObjectsByProperty('name','篮球').at(-1)
  const chestY=()=>{
    const m=new Matrix4()
    body.getMatrixAt(0,m)
    return new Vector3(0,1.3,0).applyMatrix4(m).y
  }
  const standing=chestY()
  assert(hoops.perform('cross',p))
  assert(!hoops.perform('dunk',p))
  let lowest=Infinity,bounces=0,low=false
  for(let j=0;j<200&&hoops.move;j++){
    frames(1)
    lowest=Math.min(lowest,chestY())
    const nearFloor=ball.position.y<SURFACE+radius+.06
    if(nearFloor&&!low)bounces++
    low=nearFloor
    assert(ball.position.y>=SURFACE+radius-1e-6)
  }
  assert.equal(bounces,2)
  assert(lowest<standing-.6&&Math.abs(standing-chestY())<.05)
  assert(hoops.canMove(p))
  assert.match(hoops.hud(p),/0 分.*0\/3/)
  assert(!hoops.blocked(p.x,p.z))
  assert(p.x<hoops.spots[0].x-.7)
  p.yaw=-.66
  assert.match(hoops.hud(p),/按 E 传球/)
  p.yaw=0
  assert(hoops.perform('dunk',p))
  frames(53);hoops.reset()
  assert(!hoops.move&&!hoops.canMove(p))
  assert.equal(hoops.hud(p),'')
})

test('大风车在三个球场两端都从罚球线起跳，左臂前伸平衡再收回，三扣计六分',()=>{
  for(const i of [0,1,2]){
    const {p,press,frames,until,messages}=play(i)
    const court=scene.children[i].getObjectByName('篮球场 · 球友和篮球')
    const ball=court.getObjectsByProperty('name','篮球').at(-1)
    const group=new Group(),life=buildCampusLife(group)
    const arms=group.getObjectByName('玩家 · 手臂与双腿')
    const center=hoops.spots[i].z+6.42
    press(/约球/);frames(26);press(/接球/)
    for(const [attempt,side] of [-1,1,-1].entries()){
      p.yaw=side>0?Math.PI:0
      assert(hoops.perform('dunk',p))
      assert(!hoops.perform('dunk',p))
      const m=hoops.move
      const steps=Math.ceil(m.jump/.13)
      for(let j=0;j<steps;j++)hoops.update(p,m.jump/steps,()=>{})
      assert(Math.abs((p.z-center)*side-FREE_THROW)<1e-5)
      assert(m.lift<1e-5)
      let behind=false,top=false,crossed=false,reach=false,pull=false
      for(let frame=0;frame<200&&hoops.move;frame++){
        const y=ball.position.y
        frames(1)
        if(!hoops.move)break
        const camera=moveCamera(p,m,.46)
        assert(Number.isFinite(camera.y+camera.yaw+camera.pitch))
        const wrists=hoops.avatar(true)
        life.avatar(p,true,.02,wrists,m)
        const matrix=new Matrix4()
        arms.getMatrixAt(0,matrix)
        assert(new Vector3(0,.5,0).applyMatrix4(matrix).distanceTo(wrists[0])<.0001)
        arms.getMatrixAt(1,matrix)
        assert(new Vector3(0,.5,0).applyMatrix4(matrix).distanceTo(wrists[1])<.0001)
        if((ball.position.z-p.z)*side<-.5&&m.lift>0)behind=true
        const left=(wrists[0].z-p.z)*side
        if(behind&&left>.4)reach=true
        if(reach&&left<-.16&&!m.released)pull=true
        if(behind&&ball.position.y>HEIGHT+radius)top=true
        if(top&&y>=HEIGHT&&ball.position.y<HEIGHT){
          assert(Math.abs(ball.position.z-center-side*OFFSET)<.01)
          assert(Math.abs(ball.position.x-hoops.spots[i].x)<.01)
          crossed=true
        }
      }
      assert(crossed&&reach&&pull&&!hoops.move)
      assert.equal(messages.filter(t=>t.includes('大风车扣篮')).length,attempt+1)
      assert(!hoops.blocked(p.x,p.z))
      if(attempt<2){until(/接球/);press(/接球/);until(/投篮/)}
    }
    until(/再来一局/)
    assert.match(hoops.hud(p),/三投结束  6 分/)
  }
  hoops.reset()
})

test('其余三招先骗过防守再近筐起跳，体前变向、犹豫步和背后运球在两端镜像',()=>{
  for(const [i,kind] of ['between','reverse','spin'].entries()){
    const court=scene.children[i].getObjectByName('篮球场 · 球友和篮球')
    const body=court.children.find(c=>c.geometry?.type==='LatheGeometry')
    const ball=court.getObjectsByProperty('name','篮球').at(-1)
    const guard=new Matrix4(),lane=kind==='reverse'?1:-1
    for(const side of [-1,1]){
      const {p,press,frames}=play(i)
      press(/约球/);frames(26);press(/接球/)
      const center=p.z+6.42,x=p.x
      p.yaw=side>0?Math.PI:0
      assert(hoops.perform(kind,p))
      const m=hoops.move
      let fake=false,wrongFoot=false,beat=false,bounce=false
      const advance=dt=>hoops.update(p,dt,()=>{})
      // Turn and start in the same frame, before another held-ball update.
      advance(.02)
      assert((ball.position.z-p.z)*side>.45)
      assert(hoops.avatar(true).every(w=>(w.z-p.z)*side>.35))
      advance(m.setup-.02)
      while(m.jump-m.time>.02){
        advance(.02)
        assert.equal(m.lift,0)
        assert.doesNotMatch(hoops.hud(p),/罚球线/)
        body.getMatrixAt(0,guard)
        const dx=guard.elements[12]-p.x,dz=guard.elements[14]-p.z
        assert(Math.hypot(dx,dz)>.8)
        if((p.x-x)*side*lane>.3&&dz*side>1)fake=true
        if(fake&&(guard.elements[12]-x)*side*lane>.5)wrongFoot=true
        if(wrongFoot&&dx*side*lane>1.3&&dz*side<-.35)beat=true
        if(!bounce&&ball.position.y<SURFACE+radius+.05){
          const u=(ball.position.x-p.x)*-side,f=(ball.position.z-p.z)*side
          const localZ=f*Math.cos(m.turn)-u*Math.sin(m.turn)
          if(kind==='spin')assert(localZ<-.4)
          if(kind==='between')assert(localZ>.4)
          if(kind==='reverse')assert(u>.3)
          bounce=true
        }
      }
      assert(beat&&bounce)
      advance(m.jump-m.time)
      assert((p.z-center)*side>FREE_THROW+1.5)
      assert((p.x-x)*-side*lane>.5)
      const distance=Math.hypot(p.x-x,p.z-m.rim.z)
      assert(distance>1.5&&distance<2.65)
      assert(m.lift<1e-6)
      const gather=ball.position.clone()
      frames(1)
      assert(m.lift>0&&gather.distanceTo(ball.position)<.22)
    }
  }
  hoops.reset()
})

test('胯下在抬膝时从左手换到右手，背扣和 360° 以不同朝向双手出手',()=>{
  for(const [i,kind] of ['between','reverse','spin'].entries()){
    const {p,press,frames}=play(i)
    press(/约球/);frames(26);press(/接球/)
    const side=i===1?1:-1
    p.yaw=side>0?Math.PI:0
    assert(hoops.perform(kind,p))
    const m=hoops.move
    const ball=scene.children[i].getObjectByName('篮球场 · 球友和篮球')
      .getObjectsByProperty('name','篮球').at(-1)
    const group=new Group(),life=buildCampusLife(group)
    const arms=group.getObjectByName('玩家 · 手臂与双腿')
    const jersey=group.getObjectByName('玩家 · 广工校服')
    const matrix=new Matrix4(),tip=new Vector3(),pos=new Vector3()
    let left=false,under=false,right=false,turned=false
    for(let step=0;step<400&&!m.released;step++){
      frames(1)
      const wrists=hoops.avatar(true)
      life.avatar(p,true,.02,wrists,m)
      pos.copy(ball.position);pos.y+=p.ground
      for(const [j,wrist] of wrists.entries()){
        arms.getMatrixAt(j,matrix)
        assert(tip.set(0,.5,0).applyMatrix4(matrix).distanceTo(wrist)<.0001)
      }
      if(m.released)break
      const lateral=(pos.x-p.x)*-side
      if(m.knee>.94){
        if(lateral<-.2&&pos.distanceTo(wrists[0])<.16)left=true
        if(left&&Math.abs(lateral)<.04&&pos.y<p.ground+m.lift+.7)under=true
        if(under&&lateral>.3&&pos.distanceTo(wrists[1])<.16)right=true
      }
      if(Math.abs(m.turn)>3)turned=true
      if(m.release-m.time<.05&&kind!=='between'){
        assert(wrists.every(w=>w.distanceTo(pos)<.16))
      }
    }
    assert(m.released&&m.slow)
    if(kind==='between')assert(left&&under&&right)
    else assert(turned)
    const forward=new Vector3(0,0,-1).transformDirection(jersey.matrix)
    assert(forward.z*side*(kind==='reverse'?-1:1)>.99)
    assert.equal(p.yaw,side>0?Math.PI:0)
    hoops.reset()
  }
})

test('扣篮慢放从 0.4 倍恢复原速，跨帧过筐只计一次分，晃倒不减速',()=>{
  for(const dt of [1/120,1/30,.14]){
    const {p,press,frames,messages}=play(2)
    press(/约球/);frames(26);press(/接球/)
    for(const [j,kind] of ['between','reverse','spin'].entries()){
      assert(hoops.perform(kind,p))
      const m=hoops.move
      const advance=seconds=>{
        while(seconds>1e-9){
          const step=Math.min(seconds,dt)
          hoops.update(p,step,text=>messages.push(text))
          seconds-=step
        }
      }
      advance(m.jump)
      assert(Math.abs(m.time-m.jump)<1e-6)
      advance(.4)
      const before=m.time
      assert.match(hoops.hud(p),/0\.4×/)
      advance(1.6)
      assert(Math.abs(m.time-before-.64)<1e-6&&!m.released)
      advance(.3)
      assert(m.released&&m.slow)
      assert.match(hoops.hud(p),new RegExp((j+1)*2+' 分.*'+(j+1)+'/3.*'+m.dunk))
      advance(.32)
      const restored=m.time
      assert(!m.slow)
      advance(.4)
      assert(Math.abs(m.time-restored-.4)<1e-6)
      advance(.75)
      assert(!hoops.move)
      assert.equal(messages.filter(t=>t.includes('+2 分')).length,j+1)
      for(let n=0;n<1200&&!/接球|三投结束/.test(hoops.hud(p));n++)advance(dt)
      if(j<2){press(/接球/);advance(1);assert(hoops.canMove(p))}
    }
    assert.match(hoops.hud(p),/三投结束  6 分/)
    press(/再来一局/);frames(26);press(/接球/)
    assert(hoops.perform('cross',p))
    const end=hoops.move.end
    frames(Math.ceil(end/.02))
    assert(!hoops.move&&hoops.canMove(p))
  }
  hoops.reset()
})

test('四种扣篮只响一次，挂框的手与网结紧贴活动篮圈，落地或中断后复原',()=>{
  const group=new Group(),events=[]
  const game=setup(group,{
    prepare:()=>events.push('ready'),hit:()=>events.push('hit'),stop:()=>events.push('stop')
  })
  for(const [n,kind] of ['dunk','between','reverse','spin'].entries()){
    const i=n%3
    const {p,press,frames}=play(i,game)
    const court=group.children[i],rims=court.getObjectByName('标准高度篮筐')
    const net=court.getObjectByName('交织篮网').geometry.attributes.position
    const rings=rims.instanceMatrix.array,rest=rings.slice(),knots=net.array.slice()
    const count=net.count/rims.count
    press(/约球/);frames(26);press(/接球/)
    p.yaw=n%2?Math.PI:0
    events.length=0
    assert(game.perform(kind,p))
    const m=game.move
    frames(Math.floor((m.jump+2.1)/.02))
    assert.deepEqual(events,['ready'])
    // Cross the contact point in one slow frame.
    game.update(p,.15,()=>{})
    assert.deepEqual(events,['ready','hit'])
    const ring=new Matrix4()
    let index=0
    for(;index<rims.count;index++){
      rims.getMatrixAt(index,ring)
      if(Math.abs(ring.elements[12]-m.rim.x)<.001&&Math.abs(rest[index*16+14]-m.rim.z)<.001)break
    }
    assert(index<rims.count)
    for(const age of [.05,.14,.31,.48]){
      while(m.impact<age&&game.move)frames(1)
      rims.getMatrixAt(index,ring)
      assert(ring.elements[13]<HEIGHT-.01)
      const inverse=ring.invert()
      const onRim=v=>Math.abs(v.z)<.0001&&Math.abs(Math.hypot(v.x,v.y)-RIM)<.0001
      for(const [hand,w] of game.avatar(true).entries()){
        const local=w.clone();local.y-=p.ground
        assert.equal(onRim(local.applyMatrix4(inverse)),hand===1||n>=2)
      }
      for(let j=index*count;j<(index+1)*count;j++){
        const v=new Vector3().fromBufferAttribute(net,j)
        if(Math.abs(knots[j*3+1]-HEIGHT)<.001)assert(onRim(v.applyMatrix4(inverse)))
        if(age===.14&&knots[j*3+1]<HEIGHT-.43)assert(v.y<HEIGHT-.5)
      }
    }
    const other=(index+1)%rims.count
    assert.deepEqual(rings.slice(other*16,other*16+16),rest.slice(other*16,other*16+16))
    assert.deepEqual(net.array.slice(other*count*3,(other+1)*count*3),knots.slice(other*count*3,(other+1)*count*3))
    if(kind==='spin'){
      game.reset()
      assert.deepEqual(events,['ready','hit','stop'])
    }else{
      frames(6)
      rims.getMatrixAt(index,ring)
      assert(ring.elements[13]>HEIGHT)
      frames(45)
      assert.deepEqual(events,['ready','hit'])
    }
    assert(!game.move)
    assert.deepEqual(rings,rest)
    assert.deepEqual(net.array,knots)
  }
})
