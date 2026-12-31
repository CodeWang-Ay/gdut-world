import test from 'node:test'
import assert from 'node:assert/strict'
import {skyControls} from '../src/skyControls.js'
import {tours} from '../src/campusFlight.js'

function controls(t){
  const nodes=new Map()
  function element(){
    const classes=new Set()
    return {
      hidden:true,dataset:{},style:{setProperty(){}},children:[],
      classList:{
        add:key=>classes.add(key),remove:key=>classes.delete(key),contains:key=>classes.has(key),
        toggle:(key,on)=>on?classes.add(key):classes.delete(key)
      },
      querySelector:()=>element(),querySelectorAll:()=>[],addEventListener(){},
      append(...items){this.children.push(...items)},replaceChildren(...items){this.children=items},
      setAttribute(key,value){this[key]=value},
      focus(){},close(){},scrollIntoView(){},click(){this.onclick()}
    }
  }
  function $(selector){
    if(!nodes.has(selector))nodes.set(selector,element())
    return nodes.get(selector)
  }
  const tabs=Object.entries({long:'一镜到底',short:'航拍短片',promo:'广工宣传片',scenic:'舒缓航拍',landmark:'地标航拍'}).map(([tour,textContent])=>
    Object.assign($(tour),{textContent,dataset:{tour}}))
  $('#flightList').querySelectorAll=()=>tabs
  const previous=globalThis.document
  globalThis.document={body:$('body'),querySelector:$,createElement:element,addEventListener(){}}
  const flight=skyControls({weather:{set(){}},camera:{aspect:16/9}},()=>{},()=>{})
  t.after(()=>{
    flight.exit()
    if(previous)globalThis.document=previous
    else delete globalThis.document
  })
  function select(key){
    $('#flightMenu').click()
    $(key).click()
    assert.equal(flight.active,true)
    assert.equal($('#flightList').hidden,true)
    assert.equal($(key)['aria-pressed'],'true')
    assert.equal($('#playingTour').textContent,$(key).textContent)
    assert.equal($('#flightTime').max,tours[key].duration)
    assert.equal($('#chapters').children.length,tours[key].chapters.length)
    assert.equal($('#pauseFlight')['aria-label'],'暂停航拍')
  }
  return {flight,$,select}
}

test('点片名直接播放，切换影片时同步镜头、进度条和倍速',t=>{
  const {flight,$,select}=controls(t)
  select('short')
  $('#flightRate').click()
  assert.equal($('#flightRate').textContent,'1.5×')
  select('promo')
  assert.equal($('#flightRate').textContent,'2×')
  flight.advance(0)
  flight.advance(.1)
  assert.deepEqual(flight.view(),tours.promo.flightView(.2))
  select('scenic')
  assert.equal($('#flightRate').textContent,'1×')
  assert.equal(document.body.classList.contains('flight-hidden'),true)
  flight.advance(0)
  flight.advance(2)
  assert.deepEqual(flight.view(),tours.scenic.flightView(.1))
  $('#nextShot').click()
  assert.equal(flight.view().filmTime,4)
  select('promo')
  assert.equal($('#flightRate').textContent,'2×')
  select('short')
  assert.deepEqual(flight.view(),tours.short.flightView(0))
  assert.equal($('#flightRate').textContent,'1.5×')
  select('long')
  assert.deepEqual(flight.view(),tours.long.flightView(0))
})

test('地标航拍独立播放，能从北田径场跳到图书馆并按链接时间继续',t=>{
  const {flight,$,select}=controls(t)
  select('landmark')
  assert.equal($('#playingTour').textContent,'地标航拍')
  assert.equal($('#playAll time').textContent,'01:16')
  assert.equal($('#flightRate').textContent,'1×')
  assert.match(flight.title,/北田径场/)
  assert.equal(document.body.classList.contains('flight-hidden'),true)
  flight.advance(0)
  flight.advance(2)
  assert.deepEqual(flight.view(),tours.landmark.flightView(.1))
  $('#flightMenu').click()
  $('#chapters').children.at(-1).click()
  assert.match(flight.title,/图书馆/)
  assert.equal(flight.view().filmTime,tours.landmark.chapters.at(-1).time)
  select('scenic')
  assert.equal($('#playAll time').textContent,'00:38')
  flight.start(12.5,'landmark')
  assert.deepEqual(flight.view(),tours.landmark.flightView(12.5))
})

test('重选当前影片保留进度，暂停时继续，播完后重播，章节和从头巡游仍可用',t=>{
  const {flight,$,select}=controls(t)
  select('short')
  $('#flightMenu').click()
  $('#chapters').children[3].click()
  const start=tours.short.chapters[3].time
  select('short')
  assert.equal(flight.view().filmTime,start)
  $('#pauseFlight').click()
  select('short')
  assert.equal(flight.view().filmTime,start)
  flight.advance(0)
  flight.advance(.1)
  assert.equal(flight.view().filmTime,start+.1)
  $('#flightMenu').click()
  $('#playAll').click()
  assert.equal(flight.view().filmTime,0)
  const slider=$('#flightTime')
  slider.value=slider.max
  slider.oninput()
  select('short')
  assert.equal(flight.view().filmTime,0)
})

test('宣传片按准确时间跳转，重复地点独立高亮，从头巡游显示实际倍速',t=>{
  const {flight,$,select}=controls(t)
  select('promo')
  const entries=$('#chapters').children,slider=$('#flightTime')
  const current=()=>entries.filter(b=>b.classList.contains('selected')).map(b=>b.children[0].textContent)
  for(const [time,name] of [[16,'综合楼 · 620 门前'],[230,'综合楼 · 进入 620']]){
    slider.value=time
    slider.oninput()
    assert.deepEqual(current(),[name])
  }
  for(const [name,stamp,time] of [['工大创谷 · 题名石','00:53',53],['工大创谷 · 中庭穿廊','01:01',61],
    ['广工天桥','02:56.5',176.5],['世界的十字路口','02:59.5',179.5]]){
    $('#flightMenu').click()
    const entry=entries.find(b=>b.children[0].textContent===name)
    assert.equal(entry.children[1].textContent,stamp)
    entry.click()
    assert.equal(flight.view().filmTime,time)
    assert.equal($('#nowPlaying').textContent,name)
    assert.deepEqual(current(),[name])
  }
  $('#flightRate').click()
  assert.equal($('#playAll time').textContent,'04:22 · 0.5×')
  $('#playAll').click()
  assert.equal(flight.view().filmTime,0)
  assert.equal($('#flightRate').textContent,'0.5×')
  assert.deepEqual(current(),['云端广工 · 全景'])
  flight.exit()
  assert.deepEqual(current(),[])
  assert.equal($('#playAll time').textContent,'04:22 · 2×')
})

test('主按钮和 H 记住上次选片，隐藏界面后仍可唤出播放栏，未指定影片的链接默认一镜到底',t=>{
  const {flight,$,select}=controls(t)
  select('short')
  flight.exit()
  $('#fly').click()
  assert.deepEqual(flight.view(),tours.short.flightView(0))
  flight.handleKey({},'KeyH')
  assert.equal(flight.active,false)
  document.body.classList.add('cleanView')
  flight.handleKey({},'KeyH')
  assert.equal(document.body.classList.contains('cleanView'),false)
  assert.equal($('#flightDeck').hidden,false)
  assert.deepEqual(flight.view(),tours.short.flightView(0))
  flight.exit()
  flight.start(10,null)
  assert.deepEqual(flight.view(),tours.long.flightView(10))
})
