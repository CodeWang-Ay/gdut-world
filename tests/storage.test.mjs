import {test} from 'node:test'
import assert from 'node:assert/strict'
import {journal} from '../packages/travel/storage.js'
import {campuses,findCampus} from '../packages/travel/campuses.js'
import {readFile} from 'node:fs/promises'
import {restoreWalk} from '../packages/travel/atlas.js'

test('six unique destinations have an independent entry and gate image',async ()=>{
  assert.equal(new Set(campuses.map(c=>c.id)).size,6)
  for(const c of campuses) {
    const path = new URL('../campuses/'+c.id+'/'+c.file,import.meta.url)
    assert.equal(findCampus(c.id),c)
    assert.ok((await readFile(path,'utf8')).includes('gdut.travel.v1'))
    assert.ok((await readFile(new URL('../campuses/'+c.photo,import.meta.url))).length>1000)
  }
})

test('each campus keeps its own last walk, overview never overwrites it',()=>{
  const db = new Map()
  const storage = ()=>({getItem:key=>db.get(key),setItem:(key,value)=>db.set(key,value)})
  const first = journal(storage)
  for(const [i,c] of campuses.entries()){
    first.arrive(c.id)
    first.record(c.id, {x:i,z:i+10})
    first.record(c.id, null)
    first.record(c.id, {x:Infinity,z:1})
  }
  first.arrive('other')
  const second = journal(storage)
  assert.equal(second.last(),campuses.at(-1))
  for(const [i,c] of campuses.entries()){
    assert.equal(second.visited(c.id),true)
    assert.deepEqual(second.position(c.id),{x:i,z:i+10})
  }
  db.set('gdut-online.travel.v1.longdong','{')
  assert.equal(second.position('longdong'),null)
})

test('storage denial leaves the in-memory journal usable',()=>{
  const log=journal(()=>{throw Error('Storage denied')})
  log.arrive('jieyang')
  log.record('jieyang',{x:1,z:2})
  assert.equal(log.last().id,'jieyang')
  assert.deepEqual(log.position('jieyang'),{x:1,z:2})
  assert.equal(log.durable,false)
})

test('resume rejects invalid coordinates, blocked terrain and a different floor',()=>{
  const p={x:1,y:4,z:2,yaw:.6,pitch:.4}
  assert.deepEqual(restoreWalk({level:()=>4},p),p)
  for (const floor of [null,undefined,NaN,0,4.2]) assert.equal(restoreWalk({level:()=>floor},p),null)
  for (const bad of [{x:NaN},{pitch:2},{yaw:Infinity}]) assert.equal(restoreWalk({level:()=>4},{...p,...bad}),null)
})
