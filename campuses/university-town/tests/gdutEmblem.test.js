import test from 'node:test'
import assert from 'node:assert/strict'
import {gdutEmblemUrl,onEmblemLoad} from '../src/gdutEmblem.js'

test('校徽加载失败后可重试，场景和烟花共用同一张已加载的图片',async t=>{
  const requests=[],drawn=[]
  const draw=image=>drawn.push(image)
  const previous=globalThis.Image
  t.after(()=>{
    if(previous===undefined)delete globalThis.Image
    else globalThis.Image=previous
  })
  globalThis.Image=class{
    constructor(){requests.push(this)}
  }
  const failed=onEmblemLoad(draw)
  requests[0].onerror()
  await failed
  assert.equal(drawn.length,0)

  const first=onEmblemLoad(draw),second=onEmblemLoad(draw)
  const image=requests[1]
  assert.equal(image.src,gdutEmblemUrl)
  image.onload()
  await Promise.all([first,second])
  await onEmblemLoad(draw)
  assert.equal(requests.length,2)
  assert.equal(drawn.length,3)
  for(const result of drawn)assert.equal(result,image)
})
