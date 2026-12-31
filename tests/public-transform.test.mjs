import test from 'node:test'
import assert from 'node:assert/strict'
import {parseAst} from 'rollup/parseAst'
import {protectExpressions} from '../tools/public/transform.mjs'

test('公网脚本的资源、地名和坐标不再以内联明文出现', () => {
  const path = JSON.stringify(Array.from({length:100}, (_, i) => [i, -i]))
  const src = 'const name="大学城南门", other="大学城南门", img="data:image/png;base64,AAAA", route=' + path
  const {source, strings} = protectExpressions(src, data => {
    assert.equal(data, 'data:image/png;base64,AAAA')
    return '__gdutMedia[0]'
  })
  assert.doesNotThrow(() => parseAst(source))
  assert.deepEqual(strings, ['大学城南门',path])
  assert.doesNotMatch(source, /大学城南门|data:image|\[99,-99\]/)
  assert.match(source, /__gdutMedia\[0\]/)
  assert.match(source, /JSON\.parse/)
})

test('打包车载曲目时保留按需加载对象，其他 URL 仍按原方式解析', () => {
  const source = 'const track="data:audio/mpeg;base64,AAAA";' +
    'const a={src:new URL(track).href}, b={src:new URL("data:audio/mpeg;base64,AAAA",import.meta.url).href};' +
    'const c={src:new URL(image).href};'
  const result = protectExpressions(source, () => '__gdutMedia[0]')
  assert.doesNotThrow(() => parseAst(result.source))
  assert.match(result.source, /a=\{src:\(track\)\}/)
  assert.match(result.source, /b=\{src:\(__gdutMedia\[0\]\)\}/)
  assert.match(result.source, /c=\{src:new URL\(image\).href\}/)
})

test('保留对象键、指令、标签模板及独立 Worker 的作用域', () => {
  const worker = '()=>{self.addEventListener("message",()=>self.postMessage("done"))}'
  const src = '"use strict"; const config={"display name": "一直向前"}, tag=html`literal`, task=' + worker
  const {source, strings} = protectExpressions(src, () => null)
  assert.doesNotThrow(() => parseAst(source))
  assert.deepEqual(strings, ['一直向前'])
  assert.ok(source.endsWith(worker))
  assert.match(source, /"display name":/)
  assert.match(source, /html`literal`/)
})
