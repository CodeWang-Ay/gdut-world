import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mergeVaults,warehouse} from '../packages/profile/vault.js'
import {mergeProfile} from '../packages/profile/profile.js'
import {bank} from '../packages/raid/rules.js'
import {journal} from '../packages/travel/storage.js'
import {courseIds,mergeResults} from '../packages/profile/results.js'
import {tracks} from '../campuses/university-town/src/raceTracks.js'
import {atlasTracks} from '../packages/racing/tracks.mjs'
import {campuses} from '../packages/travel/campuses.js'

test('local university-town warehouse and atlas loot survive repeat trips without double counting',()=>{
  const town='university-town'
  const bag=[{name:'校史',value:800},{name:'图书馆永久座位',value:32000}]
  const old=bank(warehouse(),bag)
  const first=mergeProfile(null,{vaults:{[town]:old}})
  const second=mergeProfile(first,{vaults:{longdong:bank(warehouse(),bag.slice(0,1))}})
  const local=journal(()=>{throw Error('privacy mode')})
  local.sync(second)
  local.sync(first)
  const result=warehouse(local.profile().vaults)
  assert.deepEqual(result,{total:33600,wins:2,best:32800,items:{校史:2,图书馆永久座位:1}})
  local.sync({vaults:{[town]:bank(old,bag)}})
  local.sync(second)
  assert.equal(warehouse(local.profile().vaults).wins,3)
  assert.equal(warehouse(local.profile().vaults).items.校史,3)
  assert.deepEqual(old,first.vaults[town])
})
test('unrecognized destinations, invalid quantities and malformed saves are ignored',()=>{
  const good={wins:1,best:500,total:500,items:{valid:1,broken:-1}}
  assert.deepEqual(mergeVaults(null,{bogus:good,shahe:{},jieyang:{...good,best:Infinity}}),{})
  assert.deepEqual(warehouse({longdong:good}).items,{valid:1})
  assert.equal(mergeProfile(null,{}).vaults,undefined)
})

test('six-station challenge retains the best stars and smallest measured error per campus',()=>{
  const actual=[...tracks,...atlasTracks].map(t=>t.id)
  assert.deepEqual(campuses.flatMap(c=>courseIds(c.id)).sort(),actual.sort())
  const a={longdong:{'longdong-gate':2,dive:0},'university-town':{ring:3}}
  const b={longdong:{'longdong-gate':1,'longdong-tour':3,dive:2.12},panyu:{ring:1,dive:7.63}}
  const merged=mergeProfile({results:a},{results:b})
  assert.deepEqual(merged.results.longdong,{'longdong-gate':2,'longdong-tour':3,dive:0})
  assert.deepEqual(merged.results.panyu,{dive:7.63})
  assert.equal(merged.results['university-town'].ring,3)
  assert.deepEqual(mergeResults(b,a),merged.results)
  assert.deepEqual(mergeResults(null,{abc:{},jieyang:{dive:-3},shahe:{'shahe-gate':4}}),{})
})
