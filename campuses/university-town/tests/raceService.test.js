import test from 'node:test'
import assert from 'node:assert/strict'
import {unlinkSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {database} from '../race/local.js'
import {api} from '../race/worker.js'
import {countdown,getTrack} from '../src/raceRules.js'

const sqlite=process.getBuiltinModule?.('node:sqlite')
const sqlTest=sqlite?test:test.skip
const monday=Date.parse('2026-12-28T00:00:00+08:00')
const secret='a'.repeat(32),other='b'.repeat(32)
function samples(track,speed=track==='morning'?10:20){
  const {points,legDistances}=getTrack(track)
  let ms=0
  return points.slice(1).map(([x,z],i)=>{
    ms+=Math.ceil(1000*(legDistances?.[i]??Math.hypot(x-points[i][0],z-points[i][1]))/speed)
    return [x,z,ms]
  })
}
function fixture(t,db=database()){
  t.after(()=>db.close())
  async function call(action,data={},status=200,now=monday){
    const response=await api(new Request('https://campus.test/api/race/'+action,{method:'POST',
      headers:{'Content-Type':'application/json'},body:JSON.stringify({secret,...data})}),db,now)
    const body=await response.json()
    assert.equal(response.status,status,action+' '+JSON.stringify(body))
    return body
  }
  async function complete(track,props={},now=monday){
    const entry={track,nickname:track,car:track==='morning'?'bike':'m4',...props}
    const {id}=await call('start',entry,200,now)
    const gates=samples(track),ms=gates.at(-1)[2]
    assert.deepEqual(await call('finish',{...entry,id,gates},200,now+countdown+ms),{ms,track})
  }
  return {call,complete}
}

sqlTest('school, vehicle and week filters rank a player separately on each course',async t=>{
  const {call,complete}=fixture(t)
  const courses=['ring','campus','nanting','eight','snake','morning','free']
  for(const track of courses)await complete(track)
  for(const track of courses){
    const {results}=await call('board',{track})
    assert.deepEqual(results.map(r=>[r.nickname,r.car]),[[track,track==='morning'?'bike':'m4']])
  }
  assert.equal((await call('board')).track,'ring')
  await complete('campus',{secret:other,car:'ae86'},monday-86400000)
  assert.equal((await call('board',{track:'campus'})).results.length,2)
  assert.equal((await call('board',{track:'campus',week:true})).results.length,1)
  assert.equal((await call('board',{track:'campus',model:'ae86'})).results.length,1)
  assert.equal((await call('board',{track:'morning',model:'bike'})).results.length,1)
})

sqlTest('invitations determine the course on lookup and require it on entry and submission',async t=>{
  const {call,complete}=fixture(t)
  const {code:room,track}=await call('create',{track:'campus',title:'东西区杯',hours:1})
  assert.equal(track,'campus')
  const board=await call('board',{room})
  assert.equal(board.track,track)
  assert.equal(board.challenge.track,track)
  const entry={room,car:'m4',nickname:'东区'}
  await call('start',entry,409)
  await call('start',{...entry,track:'snake'},409)
  const {id}=await call('start',{...entry,track})
  await call('finish',{room,id,track:'ring',gates:samples('ring')},409)
  await complete(track,{room})
  assert.equal((await call('board',{room})).results.length,1)
  assert.equal((await call('board',{track})).results.length,0)
})

sqlTest('only a matching course, vehicle, token and ordered sample set can post a time',async t=>{
  const {call}=fixture(t)
  for(const track of [null,'','other','constructor',['ring']])await call('board',{track},400)
  const entry={car:'m4',nickname:'东区'}
  await call('start',{...entry,track:'morning'},400)
  await call('start',{...entry,track:'campus',car:'bike'},400)
  await call('board',{track:'morning',model:'m4'},400)
  const track='snake',gates=samples(track),end=monday+countdown+gates.at(-1)[2]
  const {id}=await call('start',{...entry,track})
  await call('finish',{id,gates},409,end)
  await call('finish',{id,track:'campus',gates},409,end)
  await call('finish',{id,track,gates:samples('campus')},400,end)
  await call('finish',{id,track,gates},200,end)
})

sqlTest('old SQLite invitations and public scores survive the upgrade and subsequent startup',async t=>{
  const path=join(tmpdir(),'gdut-race-'+crypto.randomUUID()+'.sqlite')
  const legacy=new sqlite.DatabaseSync(path)
  t.after(()=>unlinkSync(path))
  legacy.exec(`CREATE TABLE challenges(code TEXT PRIMARY KEY,title TEXT NOT NULL,deadline INTEGER NOT NULL);
    CREATE TABLE runs(id TEXT PRIMARY KEY,player TEXT NOT NULL,nickname TEXT NOT NULL,car TEXT NOT NULL,
      room TEXT NOT NULL,started INTEGER NOT NULL,finished INTEGER,ms INTEGER);
    INSERT INTO runs VALUES ('legacy','guest','外环老车手','m4','',0,249000,246000);`)
  const room='c'.repeat(32)
  legacy.prepare('INSERT INTO challenges VALUES (?,?,?)').run(room,'外环老友赛',monday+3600000)
  legacy.close()
  database(path).close()
  const {call}=fixture(t,database(path))
  assert.equal((await call('board')).results[0].nickname,'外环老车手')
  assert.equal((await call('board',{track:'campus'})).results.length,0)
  assert.equal((await call('board',{room})).challenge.track,'ring')
  await call('start',{room,car:'m4',nickname:'新车手'})
})

sqlTest('旧穿楼赛的成绩和邀请保留在原赛道，不能用于东西区拉力赛',async t=>{
  const db=database(),{call,complete}=fixture(t,db),room='d'.repeat(32)
  db.prepare('INSERT INTO challenges VALUES (?,?,?,?)').bind(room,'穿楼杯',monday+3600000,'tech').run()
  db.prepare("INSERT INTO runs VALUES ('legacy','guest','旧车手','m4','',0,60000,57000,'tech')").bind().run()
  await call('board',{track:'tech'},400)
  await call('create',{track:'tech',title:'穿楼杯',hours:1},400)
  assert.match((await call('board',{room},410)).error,/下线/)
  await call('start',{track:'campus',room,car:'m4',nickname:'新车手'},410)
  await complete('campus')
  assert.deepEqual((await call('board',{track:'campus'})).results.map(row=>row.nickname),['campus'])
  assert.equal(db.prepare("SELECT track FROM runs WHERE id='legacy'").bind().first().track,'tech')
  assert.equal(db.prepare('SELECT track FROM challenges WHERE code=?').bind(room).first().track,'tech')
})
