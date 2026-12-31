import test from 'node:test'
import assert from 'node:assert/strict'
import {isMobileDevice} from '../packages/travel/mobile.js'
import {mobilePage} from '../tools/mobile.mjs'

test('手机与 iPad 使用轻量渲染，桌面触屏和窄窗口保持原画质',()=>{
  for(const userAgent of ['Android','iPhone','iPad'])assert.ok(isMobileDevice({userAgent}))
  assert.ok(isMobileDevice({platform:'MacIntel',maxTouchPoints:5}))
  assert.ok(!isMobileDevice({platform:'MacIntel',maxTouchPoints:0,innerWidth:390}))
  assert.ok(!isMobileDevice({platform:'Win32',maxTouchPoints:10}))
  assert.ok(!isMobileDevice(undefined))
})

test('移动版拆分延迟使用的资源，兼容两种打包格式并跨校区去重',()=>{
  const assets=new Map()
  const src='"data:audio/mpeg;base64,YWJj"'
  for(const code of ['new URL('+src+',import.meta.url)', 'var asset='+src+';new URL(asset)']){
    const html=mobilePage('<script type="module">'+code+'</script>',assets)
    assert.doesNotMatch(html,/data:audio/)
    assert.match(html,/new URL\("[a-f0-9]+\.mp3",document.baseURI\).href/)
    assert.match(html,/startup-error/)
  }
  assert.equal(assets.size,1)
  assert.equal([...assets.values()][0].toString(),'abc')
})
