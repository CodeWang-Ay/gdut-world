import test from 'node:test'
import assert from 'node:assert/strict'
import {tours} from '../src/campusFlight.js'
import {chapterSpan,parseVideoTime,videoFrame,videoPlan,videoTime} from '../src/flightVideo.js'

const current={tour:tours.promo,time:220,rate:2}
const wide={range:'all',shape:'wide',size:1080,fps:60,names:true}

test('Complete films start at zero and respect the selected playback rate',()=>{
  const full=videoPlan(current,wide)
  assert.equal(full.frames,7860)
  assert.equal(videoTime(full.duration),'02:11')
  for(const tour of Object.values(tours)){
    for(const rate of [.5,1,1.5,2]){
      const plan=videoPlan({tour,time:tour.duration,rate},wide)
      assert.equal(videoFrame(plan,0).filmTime,0)
      assert.equal(plan.duration,tour.duration/rate)
      const last=videoFrame(plan,plan.frames-1)
      assert.ok(Math.abs(tour.duration-last.filmTime-rate/60)<1e-6)
    }
  }
})

test('Chapters use exact cuts even for repeated titles and a finished flight',()=>{
  const {promo}=tours
  const a=videoPlan(current,{...wide,range:'chapter'})
  assert.deepEqual([a.start,a.end,a.frames],[218.5,222.4,117])
  assert.equal(chapterSpan(promo,16).start,14)
  assert.equal(chapterSpan(promo,231).start,226)
  assert.deepEqual(chapterSpan(promo,56),{title:'工大创谷 · 题名石',start:53,end:61})
  assert.deepEqual(chapterSpan(promo,68),{title:'工大创谷 · 中庭穿廊',start:61,end:72})
  assert.deepEqual(chapterSpan(promo,181),{title:'世界的十字路口',start:179.5,end:187.5})
  for(const tour of Object.values(tours)){
    for(const chapter of tour.chapters){
      const plan=videoPlan({tour,time:chapter.time,rate:2},{...wide,range:'chapter'})
      assert.equal(videoFrame(plan,0).filmTime,chapter.time)
      assert.ok(videoFrame(plan,plan.frames-1).filmTime<plan.end)
    }
    assert.equal(chapterSpan(tour,tour.duration).end,tour.duration)
  }
})

test('Custom clips accept decimal seconds and clock times and reject invalid limits',()=>{
  assert.equal(parseVideoTime(' 03：38.5 '),218.5)
  assert.equal(parseVideoTime('218.5'),218.5)
  for(const input of ['',':','1:60','abc','-2','1:2:3','00:00x'])assert.ok(Number.isNaN(parseVideoTime(input)))
  const custom=(start,end)=>videoPlan(current,{...wide,range:'custom',start,end})
  for(const [start,end] of [['1','1'],['2','1'],['0','262.1'],['','1']])assert.throws(()=>custom(start,end))
  const clip=custom('03:40','222')
  assert.equal(clip.frames,60)
  assert.equal(videoFrame(clip,30).filmTime,221)
  assert.equal(videoTime(59.999),'01:00')
})

test('Video pixels, framing and label toggle are independent of the screen',()=>{
  for(const [size,long] of [[1080,1920],[1440,2560],[2160,3840]]){
    for(const shape of ['tall','wide']){
      const options={...wide,shape,size,range:'custom',start:'16',end:'18',fps:30,names:false}
      const plan=videoPlan(current,options)
      assert.deepEqual([plan.width,plan.height],shape==='tall'?[size,long]:[long,size])
      const view=videoFrame(plan,15)
      assert.deepEqual(view,{...tours.promo.flightView(17,plan.width/plan.height),showNames:false})
      assert.equal(view.caption.title,'620')
    }
  }
})
