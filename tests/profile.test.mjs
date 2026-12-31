import test from 'node:test'
import assert from 'node:assert/strict'
import {emblemSpots} from '../campuses/university-town/src/emblemSpots.js'
import {emblemHunt} from '../campuses/university-town/src/emblemHunt.js'
import {formulaLiveries,stock} from '../packages/vehicles/finishes.js'
import {albums,mergeProfile,restoreGarage,sharedCampus,unlocked,longdongIds,townIds} from '../packages/profile/profile.js'
import {gameTravel} from '../packages/profile/travel.js'
import {journal} from '../packages/travel/storage.js'

test('only known unique discoveries count and the quiz or a complete campus unlocks FSAE',()=>{
  assert.deepEqual(townIds,emblemSpots.map(s=>s.id))
  const partial=mergeProfile(null,{longdong:[...longdongIds.slice(1),'missing',longdongIds[1]],
    town:townIds.slice(1),quiz:'yes',unlocked:true,night:'night',other:{}})
  assert.equal(unlocked(partial),false)
  assert.equal('other' in partial,false)
  assert.equal('night' in partial,false)
  for(const extra of [{longdong:longdongIds.slice(0,1)},{town:townIds.slice(0,1)},{quiz:true}]){
    const full=mergeProfile(partial,extra)
    assert.ok(unlocked(full))
    assert.deepEqual(mergeProfile(full,partial),full)
  }
})
test('one unlock keeps every FSAE finish and front wing selectable after reloading',()=>{
  for(const proof of [{quiz:true},...albums.map(({key,ids})=>({[key]:ids}))]){
    let profile=mergeProfile(null,proof)
    for(const {color,number} of formulaLiveries){
      const fsae={...stock('fsae'),color,plate:number,frontWing:'off'}
      const garage={selected:'fsae',cars:{fsae}}
      profile=mergeProfile(profile,{garage})
      profile=mergeProfile(null,JSON.parse(JSON.stringify(profile)))
      assert.equal(profile.garage.selected,'fsae')
      assert.deepEqual(profile.garage.cars.fsae,fsae)
    }
  }
})
test('an existing local hunt and shared Longdong discoveries survive each other and reload',()=>{
  const db=new Map([['gdut.emblems.v1',JSON.stringify([townIds[0]])]])
  const store={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
  const hunt=emblemHunt({sync(){}},store)
  hunt.restore({town:[townIds[1]],longdong:longdongIds})
  const back=emblemHunt({sync(){}},store)
  assert.equal(back.count,2)
  assert.equal(back.total,8)
  assert.deepEqual(back.progress().longdong,longdongIds)
  assert.ok(back.unlocked)
  assert.equal(back.progress().quiz,false)
})
test('restoring a garage validates every finish and keeps a locked livery for future use',()=>{
  assert.equal(mergeProfile(null,{}).garage,undefined)
  const cars={su7:{...stock('su7'),plate:'粤AGD2026',color:'45b7dc',extra:'no'},
    a5:{...stock('a5'),plate:'invalid'},mx5:{...stock('mx5'),lights:'closed'},
    fsae:{...stock('fsae'),color:'45c6e7',plate:'E59'}}
  const saved={selected:'bike',lastCar:'fsae',cars}
  const locked=restoreGarage(saved,false)
  assert.equal(locked.selected,'bike')
  assert.equal(locked.lastCar,'a5')
  assert.equal(locked.cars.fsae.plate,'E59')
  assert.equal(locked.cars.su7.plate,'粤AGD2026')
  assert.equal(locked.cars.su7.color,'45b7dc')
  assert.equal('extra' in locked.cars.su7,false)
  assert.equal(locked.cars.mx5.lights,'off')
  assert.deepEqual(locked.cars.a5,stock('a5'))
  assert.equal(restoreGarage(saved,true).lastCar,'fsae')
  assert.equal(restoreGarage({selected:'constructor'},true).lastCar,'a5')
})
test('storage denial still supports a round trip including day, camera, sound and both collections',()=>{
  const log=journal(()=>{throw Error('denied')})
  log.sync({town:[townIds[0]],night:true,firstPerson:true,sound:false})
  log.sync({longdong:[longdongIds[0]],night:false})
  assert.equal(log.durable,false)
  assert.deepEqual(log.profile(),{town:townIds.slice(0,1),longdong:longdongIds.slice(0,1),
    'dongfeng-road':[],shahe:[],panyu:[],jieyang:[],quiz:false,night:false,firstPerson:true,sound:false})
})
test('travel only mounts an eligible vehicle after local arrival, leaving ordinary shuttle trips on foot',()=>{
  const trace=[]
  const travel=gameTravel({enter:mode=>trace.push(mode)},{
    restore:()=>trace.push('profile'),mount:kind=>trace.push(kind),ride:()=> 'boat'
  })
  assert.equal(travel.ride(),null)
  travel.enter('gate',null,{},'car')
  travel.enter('drive',null,{},'boat')
  travel.enter('drive',null,{},'bike')
  assert.deepEqual(trace,['profile','gate','profile','drive','profile','drive','bike'])
})

test('each campus can unlock FSAE independently and duplicate local names do not leak',()=>{
  assert.equal(albums.length,6)
  assert.ok(!sharedCampus('constructor'))
  for(const {id,key,ids} of albums){
    assert.ok(sharedCampus(id))
    assert.equal(new Set(ids).size,key==='town'?8:6)
    const partial=mergeProfile(null,{[key]:[...ids.slice(1),ids[1],'unknown']})
    assert.equal(unlocked(partial),false)
    const full=mergeProfile(partial,{[key]:[ids[0]],garage:{selected:'fsae',cars:{}}})
    assert.ok(unlocked(full))
    assert.equal(full.garage.lastCar,'fsae')
    assert.ok(albums.every(a=>a.key===key||full[a.key].length===0))
    const db=new Map()
    const town=()=>emblemHunt({sync(){}},{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)})
    town().restore(full)
    assert.equal(town().unlocked,true)
    assert.deepEqual(town().progress()[key],ids)
  }
})

test('migrate a two-campus journal, visit four more campuses, then reload without losing progress',()=>{
  const key='gdut-online.travel.v1.profile'
  const old={town:townIds.slice(0,3),longdong:longdongIds.slice(0,2),night:true,garage:{
    selected:'bike',lastCar:'m4',cars:{m4:{...stock('m4'),color:'164da9'}}}}
  const db=new Map([[key,JSON.stringify(old)]])
  const storage=()=>({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
  const log=journal(storage)
  for(const a of albums.slice(2))log.sync({[a.key]:[a.ids[0]]})
  const p=journal(storage).profile()
  assert.deepEqual(p.town,old.town)
  assert.deepEqual(p.longdong,old.longdong)
  for(const a of albums.slice(2))assert.deepEqual(p[a.key],[a.ids[0]])
  assert.ok(!unlocked(p))
  assert.equal(p.garage.cars.m4.color,'164da9')
  assert.equal(p.garage.lastCar,'m4')
  assert.equal(p.garage.selected,'bike')
  assert.equal(p.night,true)
})
