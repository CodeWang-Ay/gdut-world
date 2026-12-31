import test from 'node:test'
import assert from 'node:assert/strict'
import {walkProgress,walkthrough} from '../src/walkthrough.js'
import {qualityTip} from '../src/settings.js'

test('引导按真实位移和转向累计进度，乱序操作不会跳步',()=>{
  const tour=walkProgress()
  assert.equal(tour.observe('walk',3),false)
  tour.start()
  assert.equal(tour.observe('look',50),false)
  assert.equal(tour.observe('walk',.15),false)
  assert.equal(tour.observe('walk',.25),true)
  assert.equal(tour.step.action,'look')
  assert.equal(tour.observe('look',12),false)
  assert.equal(tour.observe('look',20),true)
  for(const step of ['map','ride','drone','fireworks']){
    assert.equal(tour.step.action,step)
    assert.equal(tour.observe(step),true)
  }
  assert.equal(tour.step,undefined)
  assert.equal(tour.observe('fireworks'),false)
})

test('可倒回、跳过、重播或只阅读，返回时不会带入上一步的进度',()=>{
  const tour=walkProgress()
  tour.start()
  tour.observe('walk',.3)
  tour.next()
  tour.back()
  assert.equal(tour.observe('walk',.1),false)
  tour.skip()
  assert.equal(tour.step,undefined)
  tour.start()
  assert.equal(tour.index,0)
  for(let i=0;i<6;i++)tour.next()
  assert.equal(tour.step,undefined)
})

test('画质建议兼容没有内存和核心数提示的设备，不改写画质选项',()=>{
  assert.match(qualityTip({},false,1),/建议从「标准」/)
  assert.match(qualityTip({hardwareConcurrency:4},false,1),/建议选「流畅」/)
  assert.match(qualityTip({deviceMemory:2},false,1),/建议选「流畅」/)
  assert.match(qualityTip({},true,3),/建议选「流畅」/)
})

test('指定地点和关闭提示时不自动引导，跳过后可重播，存储不可用时仍能操作',t=>{
  const elements=new Map()
  function node(id){
    if(!elements.has(id))elements.set(id,{
      hidden:true,appendChild:child=>child,addEventListener(){},focus(){},close(){},click(){this.onclick()},
      classList:{add(){},remove(){}}
    })
    return elements.get(id)
  }
  const saved=new Map()
  const globals={
    document:{getElementById:node,createElement:()=>({}),body:{matches:()=>false}},
    location:{hash:'#gate-plan'},
    localStorage:{getItem:key=>saved.get(key),setItem:(k,v)=>saved.set(k,v)},
    matchMedia:()=>({matches:true,addEventListener(){}})
  }
  for(const [key,value] of Object.entries(globals)){
    const old=Object.getOwnPropertyDescriptor(globalThis,key)
    t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key]})
    Object.defineProperty(globalThis,key,{value,configurable:true})
  }
  const card=node('firstWalk')
  const guide=walkthrough()
  guide.begin()
  assert.equal(card.hidden,true)
  location.hash=''
  node('hints').value='off'
  guide.begin()
  assert.equal(card.hidden,true)
  node('hints').value='auto'
  guide.begin()
  assert.equal(card.hidden,false)
  assert.match(node('walkText').textContent,/摇杆/)
  node('walkSkip').onclick()
  guide.begin()
  assert.equal(card.hidden,true)
  node('replayWalk').onclick()
  assert.equal(card.hidden,false)
  guide.dismiss()
  Object.defineProperty(globalThis,'localStorage',{get(){throw Error('存储被禁用')}})
  guide.begin()
  assert.equal(card.hidden,false)
  assert.ok(guide.dismiss())
  assert.equal(card.hidden,true)
})
