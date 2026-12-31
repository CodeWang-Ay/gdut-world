import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group} from 'three'
import {api} from '../race/worker.js'
import {database} from '../race/local.js'
import {clockTime,countdown,tracks} from '../src/raceRules.js'

const sqlTest=process.getBuiltinModule?.('node:sqlite')?test:test.skip
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const prefix='gdut.race.v1.'
const element=()=>({
  value:'',children:[],attributes:{},setAttribute(k,v){this.attributes[k]=String(v)},
  append(child){this.children.push(child)},add(option){this.append(option)},replaceChildren(){this.children=[]},
  showModal(){this.open=true},close(){this.open=false},
  getContext:()=>new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})})
})
async function until(check){
  for(let i=0;i<500&&!check();i++)await new Promise(resolve=>setTimeout(resolve,2))
  assert.ok(check())
}
async function club(t,initial={}){
  // Each test opens a fresh tab, with its own in-memory personal best cache.
  const {racePanel}=await import('../src/race.js?club='+encodeURIComponent(t.name))
  const db=database(),elements=new Map(),saved=new Map([[prefix+'best.m4','250000']])
  for(const [key,value] of Object.entries(initial))saved.set(prefix+key,value)
  function $(id){
    if(!elements.has(id)){
      assert.ok(html.includes('id="'+id+'"'),'missing race control '+id)
      elements.set(id,element())
    }
    return elements.get(id)
  }
  const old={document:globalThis.document,Option:globalThis.Option,localStorage:globalThis.localStorage}
  t.after(()=>{db.close();Object.assign(globalThis,old)})
  globalThis.document={getElementById:$,createElement:element}
  globalThis.Option=class{constructor(text,value){this.text=text;this.value=value}}
  globalThis.localStorage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,String(v))}
  let now=0,track,start
  const launches=[],restores=[],scene=new Group(),p={}
  const driving={setRacing(value){this.racing=value}}
  const campus={driving,guide(goal){this.goal=goal;this.path=goal?.nextPath(p)??[]}}
  const rides={car:'m4',canSelectCar:()=>true}
  t.mock.method(performance,'now',()=>now)
  t.mock.method(globalThis,'fetch',(path,init)=>api(new Request('https://campus.test'+path,init),db,1700000000000+now))
  const panel=racePanel({campus,rides,scene,player:()=>p,stop(){},message:msg=>assert.fail(msg),
    capture:()=>({width:800,height:600}),
    launch(car,goal,course){
      assert.ok(driving.racing)
      track=course;start=now+countdown;launches.push(course.id)
      rides.kind=car==='bike'?'bike':'car'
      if(rides.kind==='car')rides.car=car
      Object.assign(p,{x:goal.x,z:goal.z,yaw:goal.yaw,ground:goal.ground})
      campus.guide(goal)
      return ()=>restores.push(course.id)
    }
  })
  const ready=()=>until(()=>!$('raceGo').disabled)
  const button=id=>$('raceTracks').children.find(el=>el.attributes['data-track']===id)
  const read=key=>saved.get(prefix+key)
  const tick=ms=>{now=start+ms;panel.tick()}
  async function begin(){
    await ready()
    await $('raceGo').onclick()
    assert.ok(panel.active&&panel.blocked)
    tick(0)
    assert.ok(!panel.blocked)
  }
  // Use the real navigation callback, including the last frame when navigation
  // clears before racePanel.tick sees the finish.
  async function finish(speed,branch=0){
    const path=track.paths?.[branch]??track.preview??track.points
    let ms=0
    for(let i=1;i<path.length;i++){
      const [x,z,ground=0]=path[i]
      ms+=Math.ceil(Math.hypot(x-p.x,z-p.z)*1000/speed)
      now=start+ms
      Object.assign(p,{x,z,ground})
      campus.path=campus.goal.nextPath(p)
      if(!campus.path.length)campus.guide(null)
      panel.tick()
    }
    assert.equal(panel.active,false)
    assert.equal($('raceScore').textContent,clockTime(ms))
    await until(()=>$('uploadState').textContent.startsWith('已提交'))
    await ready()
    return ms
  }
  return {$,panel,ready,button,read,tick,begin,finish,scene,rides,launches,restores,db}
}

sqlTest('旧穿楼赛链接与最近选择打开东西区拉力赛，不沿用旧成绩、星级和幽灵',async t=>{
  const oldReplay=JSON.stringify({ms:57000,ghost:{frames:[]}})
  const {$,panel,ready,button,read,begin,finish,launches}=await club(t,{
    track:'tech','stars.tech':'3','best.tech.m4':'57000','replay.tech.m4':oldReplay
  })
  panel.open()
  await ready()
  assert.equal($('raceTrack').textContent,'东西区拉力赛')
  assert.equal($('raceStars').textContent,'★ 0 / 21')
  assert.match($('raceBest').textContent,/暂无成绩/)
  assert.ok($('raceGhost').disabled)
  button('ring').onclick()
  await ready()
  panel.open(undefined,'tech')
  await begin()
  assert.deepEqual(launches,['campus'])
  const ms=await finish(20)
  assert.equal(read('track'),'campus')
  assert.equal(read('best.campus.m4'),String(ms))
  assert.equal(read('best.tech.m4'),'57000')
  assert.equal(read('stars.tech'),'3')
  assert.equal(read('replay.tech.m4'),oldReplay)
})

sqlTest('已下线的好友赛不会转入新赛道，可以直接新建比赛',async t=>{
  const room='d'.repeat(32)
  const {$,panel,ready,read,db}=await club(t,{recent:room,track:'tech'})
  db.prepare('INSERT INTO challenges VALUES (?,?,?,?)').bind(room,'穿楼杯',1800000000000,'tech').run()
  panel.open(room)
  await until(()=>$('raceNetwork').textContent.includes('下线'))
  assert.equal(read('recent'),'')
  assert.ok($('raceGo').disabled&&$('roomDetails').hidden&&$('raceRecent').hidden)
  assert.ok(!$('createRace').hidden&&!$('raceCreate').disabled)
  $('raceRoomName').value='东西区杯'
  $('raceHours').value='1'
  await $('raceCreate').onclick()
  await ready()
  assert.match($('roomLabel').textContent,/东西区杯.*东西区拉力赛/)
  const recent=read('recent')
  // A server still running the old game may return the former course instead of HTTP 410.
  globalThis.fetch.mock.mockImplementationOnce(()=>Response.json({track:'tech',challenge:{track:'tech'},results:[]}))
  panel.open(room)
  await until(()=>$('raceNetwork').textContent.includes('下线'))
  assert.ok($('raceGo').disabled&&!$('createRace').hidden)
  assert.equal(read('recent'),recent)
})

sqlTest('好友赛邀请从房间恢复赛道、清空车型筛选，并锁定到返回全校榜为止',async t=>{
  const {$,panel,ready,button,read,begin,finish}=await club(t)
  panel.open(undefined,'morning')
  await ready()
  $('friendRace').onclick()
  $('raceRoomName').value='早八杯'
  $('raceHours').value='1'
  await $('raceCreate').onclick()
  await ready()
  const room=read('recent')
  assert.match(room,/^[a-f0-9]{32}$/)
  assert.match($('roomLabel').textContent,/早八杯.*生死早八/)
  $('publicRace').onclick()
  await ready()
  button('campus').onclick()
  await ready()
  $('raceModel').value='m4'
  panel.open(room)
  await ready()
  assert.equal($('raceModel').value,'')
  assert.ok(tracks.every(track=>button(track.id).disabled))
  button('campus').onclick()
  assert.equal($('raceTrack').textContent,'生死早八')
  await begin()
  await finish(10)
  assert.equal($('uploadState').textContent,'已提交好友赛')
  assert.equal($('raceRows').children.length,1)
  $('publicRace').onclick()
  await ready()
  assert.ok(tracks.every(track=>!button(track.id).disabled))
  assert.equal($('raceRows').children.length,0)
})

sqlTest('早八超时不计成绩，途中重跑重新倒数并可骑另一条路完成',async t=>{
  const {$,panel,read,tick,begin,finish,rides,launches,restores}=await club(t)
  panel.open(undefined,'morning')
  assert.ok($('raceCarField').hidden&&!$('raceBikeField').hidden)
  $('raceDeadline').value='45'
  await begin()
  assert.equal(rides.kind,'bike')
  assert.equal($('raceClock').textContent,'0:45.000')
  tick(45001)
  assert.ok(!panel.active&&$('race').open)
  assert.match($('raceFeedback').textContent,/迟到/)
  assert.equal(read('best.morning.bike'),undefined)
  $('raceDeadline').value='90'
  await begin()
  tick(9000)
  assert.equal($('raceClock').textContent,'1:21.000')
  $('raceRestart').onclick()
  await until(()=>panel.active)
  assert.ok(panel.blocked)
  tick(0)
  assert.equal($('raceClock').textContent,'1:30.000')
  const ms=await finish(10,1)
  assert.equal(read('best.morning.bike'),String(ms))
  assert.equal(read('stars.morning'),'2')
  assert.deepEqual(launches,['morning','morning','morning'])
  assert.deepEqual(restores,launches)
  assert.equal($('raceRows').children.length,1)
})

sqlTest('分段与幽灵仅随同赛道同车型的个人最佳更新，保留旧外环成绩',async t=>{
  const {$,panel,ready,button,read,begin,finish,scene,tick}=await club(t)
  panel.open()
  await ready()
  assert.equal($('raceTracks').children.length,tracks.length)
  assert.match($('raceBest').textContent,/4:10\.000/)
  button('campus').onclick()
  assert.ok($('raceGhost').disabled)
  await begin()
  const ms=await finish(15)
  const replay=()=>JSON.parse(read('replay.campus.m4'))
  const first=replay()
  assert.equal(first.splits.length,3)
  assert.equal(first.splits.at(-1),ms)
  assert.equal(first.ghost.frames.at(-1)[0],ms)
  assert.equal($('raceGhost').disabled,false)
  assert.match($('raceSectors').textContent,/S1.*S2.*S3/)
  await begin()
  tick(1000)
  assert.ok(scene.children[0].visible)
  await finish(12)
  assert.match($('raceSectors').textContent,/S1.*\+/)
  assert.deepEqual(replay(),first)
  assert.equal(scene.children.length,0)
  await begin()
  const faster=await finish(20)
  assert.match($('raceSectors').textContent,/S1.*-/)
  assert.equal(replay().ghost.frames.at(-1)[0],faster)
  assert.equal(read('best.campus.m4'),String(faster))
  $('raceCar').value='mx5'
  $('raceCar').onchange()
  assert.ok($('raceGhost').disabled)
  assert.match($('raceBest').textContent,/暂无成绩/)
  $('raceCar').value='m4'
  button('ring').onclick()
  await ready()
  assert.ok($('raceGhost').disabled&&$('raceResult').hidden)
  assert.match($('raceBest').textContent,/4:10\.000/)
})
