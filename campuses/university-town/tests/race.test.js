import test from 'node:test'
import assert from 'node:assert/strict'
import {api} from '../race/worker.js'
import {database} from '../race/local.js'
import {clockTime,course,gateCount,weekStart,validLap,countdown} from '../src/raceRules.js'

const sqlTest=process.getBuiltinModule?.('node:sqlite')?test:test.skip
const monday=Date.parse('2026-12-28T00:00:00+08:00')
const secret='a'.repeat(32),other='b'.repeat(32)
function lap(speed=20){
  let ms=0
  return course.slice(1).map(([x,z],i)=>{
    ms+=Math.ceil(1000*Math.hypot(x-course[i][0],z-course[i][1])/speed)
    return [x,z,ms]
  })
}
function fixture(t){
  const db=database()
  t.after(()=>db.close())
  async function call(path,data={},now=monday,status=200){
    const r=await api(new Request('https://campus.test/api/race/'+path,{method:'POST',
      headers:{'content-type':'application/json'},body:JSON.stringify({secret,...data})}),db,now)
    const body=await r.json()
    assert.equal(r.status,status,JSON.stringify(body))
    return body
  }
  async function complete(speed,props={},now=monday){
    const gates=lap(speed),ms=gates.at(-1)[2]
    const {id}=await call('start',{nickname:'东八',car:'m4',...props},now)
    const finish=now+countdown+ms
    await call('finish',{...props,id,gates},finish)
    return {id,gates,ms,finish}
  }
  return {call,complete}
}

test('race uses the complete ordered course and vehicle limits',()=>{
  assert.equal(gateCount,86)
  assert.equal(clockTime(123004),'2:03.004')
  assert.equal(weekStart(monday),monday)
  assert.equal(weekStart(monday-1),monday-7*86400000)
  for(const kmh of [80,100,140])assert.ok(validLap('fsae',lap(kmh/3.6)))
  assert.ok(!validLap('m4',lap(180/3.6)))
  assert.ok(!validLap('a5',lap().slice(1)))
  assert.ok(!validLap('a5',lap().reverse()))
  const jump=lap();jump[4][0]+=20
  assert.ok(!validLap('a5',jump))
})

sqlTest('FSAE finishes appear in the correct school and friend race rankings',async t=>{
  const {call,complete}=fixture(t)
  await complete(140/3.6,{car:'fsae'})
  await complete(26,{secret:other,car:'m4'})
  const {results}=await call('board',{model:'fsae'})
  assert.deepEqual(results.map(r=>[r.car,r.place,r.mine]),[['fsae',1,1]])
  const {code:room}=await call('create',{title:'方程式挑战',hours:1})
  await complete(27,{room,car:'fsae',secret:other,nickname:'车队'})
  await complete(24,{room,car:'fsae'})
  const challenge=await call('board',{room})
  assert.deepEqual(challenge.results.map(r=>[r.car,r.place,r.mine]),[['fsae',1,0],['fsae',2,1]])
})

sqlTest('school leaderboard deduplicates, returns personal rank, filters by car and Guangzhou week',async t=>{
  const {complete,call}=fixture(t)
  await complete(23,{},monday-86400000)
  await complete(18,{car:'mx5'})
  await complete(22,{secret:other,nickname:'西七'})
  const {results}=await call('board')
  assert.deepEqual(results.map(r=>[r.place,r.nickname,r.mine,r.total]),[[1,'东八',1,2],[2,'西七',0,2]])
  assert.equal((await call('board',{week:true})).results[0].nickname,'西七')
  assert.equal((await call('board',{model:'mx5'})).results.length,1)
  assert.ok(!JSON.stringify(results).includes(secret))
})

sqlTest('private races are isolated, invite-only by code and enforce the finish deadline',async t=>{
  const {call,complete}=fixture(t)
  const {code:room,deadline}=await call('create',{title:'532 杯',hours:1})
  await complete(19,{room})
  await complete(24,{room,secret:other,nickname:'西九'})
  assert.equal((await call('board')).results.length,0)
  assert.equal((await call('board',{room})).results[0].nickname,'西九')
  const {id}=await call('start',{nickname:'东区',car:'m4',room},deadline-60000)
  await call('finish',{id,room,gates:lap()},deadline+1,409)
  await call('start',{room,car:'m4',nickname:'东区'},deadline,409)
  await call('board',{room:'c'.repeat(32)},monday,404)
  await call('create',{title:'',hours:24},monday,400)
})

sqlTest('a start belongs to one guest and must take real time, count once and match the checkpoints',async t=>{
  const {call}=fixture(t)
  const {id}=await call('start',{nickname:'校友',car:'a5'})
  const gates=lap(),end=monday+countdown+gates.at(-1)[2]
  await call('finish',{id,gates},monday,400)
  const tooFast=lap(180/3.6)
  await call('finish',{id,gates:tooFast},monday+countdown+tooFast.at(-1)[2],400)
  await call('finish',{id,gates,secret:other},end,409)
  await call('finish',{id,gates:gates.slice(2)},end,400)
  await call('finish',{id,gates},end)
  await call('finish',{id,gates},end,409)
  await call('start',{nickname:'<script>',car:'a5'},monday,400)
})

sqlTest('countdown to podium through all gates, saving the best and rendering a share card',async t=>{
  const {racePanel}=await import('../src/race.js')
  let now=0,download,printed=[]
  const el=()=>({value:'',setAttribute(){},add(){},replaceChildren(){},append(){},showModal(){this.open=true},
    close(){this.open=false},click(){download=this.download},toDataURL:()=> 'data:image/png;base64,',
    getContext:()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),fillText:text=>printed.push(text)},
      {get:(ctx,k)=>ctx[k]??(()=>{})})})
  const elements=new Map()
  const get=id=>{
    if(!elements.has(id))elements.set(id,el())
    return elements.get(id)
  }
  const db=database()
  const saved=new Map([['gdut.race.v1.car','fsae']])
  const old={document:globalThis.document,Option:globalThis.Option,localStorage:globalThis.localStorage}
  t.after(()=>{db.close();Object.assign(globalThis,old)})
  globalThis.document={getElementById:get,createElement:el}
  globalThis.Option=class {constructor(text,value){this.text=text;this.value=value}}
  const raceCars=[],rankingCars=[]
  get('raceCar').add=option=>raceCars.push(option)
  get('raceModel').add=option=>rankingCars.push(option)
  globalThis.localStorage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,String(v))}
  t.mock.method(performance,'now',()=>now)
  t.mock.method(globalThis,'fetch',(path,init)=>api(new Request('https://example.test'+path,init),db,monday+now))
  const driving={setRacing(value){this.racing=value}}
  const campus={driving,guide(goal){this.goal=goal}},rides={car:'m4',kind:'car',canSelectCar:id=>id!=='fsae'}
  const panel=racePanel({campus,rides,launch:(_,goal)=>{assert.ok(driving.racing);campus.guide(goal)},capture:()=>({width:800,height:600}),
    stop(){},message:msg=>assert.fail(msg)})
  const until=async check=>{
    for(let i=0;i<100&&!check();i++)await new Promise(resolve=>setImmediate(resolve))
    assert.ok(check())
  }
  panel.open()
  await until(()=>!get('raceGo').disabled)
  assert.equal(get('raceCar').value,'m4','do not restore a locked entry from an old race')
  const formula=raceCars.find(o=>o.value==='fsae')
  assert.ok(formula.disabled)
  assert.ok(rankingCars.some(o=>o.value==='fsae'&&!o.disabled))
  get('raceCar').value='fsae'
  await get('raceGo').onclick()
  assert.match(get('raceFeedback').textContent,/校徽/)
  assert.ok(!campus.goal)
  get('raceCar').value='m4'
  rides.canSelectCar=()=>true
  panel.open()
  await until(()=>!get('raceGo').disabled)
  assert.ok(!formula.disabled)
  await get('raceGo').onclick()
  assert.ok(panel.blocked&&driving.racing)
  now=countdown;assert.ok(!panel.blocked)
  for(const [x,z,ms] of lap()){
    now=countdown+ms
    campus.goal.onGate({x,z})
    panel.tick()
  }
  await until(()=>get('uploadState').textContent==='已提交全校榜')
  const time=lap().at(-1)[2]
  assert.equal(saved.get('gdut.race.v1.best.m4'),String(time))
  assert.ok(printed.includes(clockTime(time)))
  get('racePoster').onclick()
  assert.equal(download,'广工外环-'+time+'.png')
  assert.ok(get('raceHud').hidden)
  assert.equal(driving.racing,false)
  await until(()=>get('raceNetwork').textContent.includes('1 人完赛'))
})
