// Package the current release without modifying dist, the campus builds or saves.
import {createCipheriv, createHash, randomBytes} from 'node:crypto'
import {existsSync, readFileSync} from 'node:fs'
import {mkdir, mkdtemp, readdir, rename, rm, writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {gzipSync} from 'node:zlib'
import {transform} from 'esbuild'
import {campuses} from '../packages/travel/campuses.js'
import {protectExpressions} from './public/transform.mjs'
import {loadRelease, releaseFailed} from './public/runtime.js'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const {values} = parseArgs({options:{
  host:{type:'string', multiple:true, default:[]},
  'netlify-preview':{type:'boolean', default:false}
}})
const hosts = values.host.map(h => h.toLowerCase())
const preview = values['netlify-preview']
if ((!hosts.length && !preview) || hosts.some(h => !/^[a-z0-9.-]+$/.test(h))) {
  throw Error('请指定公网域名，例如 npm run build:public -- --host game.example.com；临时试玩可用 --netlify-preview')
}

const out = 'dist-public'
const stage = await mkdtemp('.gdut-public-')
const key = randomBytes(32)
const hash = data => createHash('sha256').update(data).digest('hex').slice(0,24)
const packed = new Map()
const read = name => readFileSync('dist/' + name)
// Match the original bytes in both the Vite and esbuild single-file pages.
const deferred = new Set([
  'music/sunlit-loop.mp3', 'music/lakeside.mp3',
  'earth/land_ocean_ice_2048.jpg', 'earth/cloud_combined_2048.jpg', 'earth/land_ocean_ice_lights_2048.jpg'
].map(name => hash(readFileSync('campuses/university-town/src/' + name))))
const encode = (plain, mime) => {
  const id = hash(plain)
  if (!packed.has(id)) {
    const iv = randomBytes(12)
    const cipher = createCipheriv('aes-256-gcm', key, iv)
    const data = Buffer.concat([iv, cipher.update(plain), cipher.final(), cipher.getAuthTag()])
    packed.set(id, {file:hash(data) + '.bin', data})
  }
  const {file, data} = packed.get(id)
  return {name:file, type:mime, size:data.length, lazy:deferred.has(id)}
}

async function page(campus) {
  const name = campus ? campus.id + '.html' : 'index.html'
  let html = read((campus ? 'campuses/' : '') + name).toString()
  const scripts = [...html.matchAll(/<script(?: type="module")?>([\s\S]*?)<\/script>/g)]
  if (scripts.length !== 1 || !scripts[0][1].includes('gdut.travel.v1')) throw Error('入口脚本格式有变 ' + name)
  html = html.replace(scripts[0][0], '<!-- PUBLIC MODULE -->')
  let js = scripts[0][1].replace(/^(\s*)\/\*(?![!*])/, '$1/*!')
  const media = []
  function add(bytes, type) {
    const item = encode(bytes, type)
    const index = media.findIndex(file => file.name === item.name)
    return index === -1 ? media.push(item) - 1 : index
  }
  function fromData(value) {
    const match = /^data:((?:image|audio)\/[\w.+-]+);base64,([A-Za-z0-9+/=]+)$/.exec(value)
    return match ? '__gdutMedia[' + add(Buffer.from(match[2], 'base64'), match[1]) + ']' : null
  }

  if (!campus) {
    const photos = Object.fromEntries(campuses.map(c => [c.id, add(read('gates/' + c.id + '.jpg'), 'image/jpeg')]))
    const path = '"gates/" + c.id + ".jpg"'
    if (!js.includes(path)) throw Error('无法识别校门图片路径')
    js = js.replace(path, () => '__gdutMedia[' + JSON.stringify(photos) + '[c.id]]')
  }
  html = html.replace(/href="(?:seal\.svg|data:image\/svg\+xml,[^"]*)"/g,
    () => 'data-gdut-asset="' + add(read('seal.svg'), 'image/svg+xml') + '"')
  html = html.replace(/src="data:(image\/[\w.+-]+);base64,([A-Za-z0-9+/=]+)"/g,
    (_, type, bytes) => 'data-gdut-asset="' + add(Buffer.from(bytes, 'base64'), type) + '"')

  const result = protectExpressions(js, fromData)
  const source = 'export default async function(__gdutText,__gdutMedia){\n' + result.source + '\n}'
  const {code} = await transform(source, {
    format:'esm', target:'es2022', charset:'utf8', minify:true, legalComments:'inline'
  })
  if (/data:(?:image|audio)\/[^,]{1,50};base64,[\w+/]{100}|sourceMappingURL=/.test(html + code) ||
      (campus && !code.includes('three.js authors'))) throw Error('请核对资源及许可 ' + name)
  const file = hash(code) + '.js'
  await writeFile(stage + '/assets/' + file, code)
  const integrity = createHash('sha384').update(code).digest('base64')
  const files = [
    {name:file, type:'module', size:Buffer.byteLength(code)},
    encode(gzipSync(JSON.stringify(result.strings)), null), ...media
  ]
  const base = (campus ? '../' : '') + 'assets/'
  const config = JSON.stringify({hosts, preview, key:key.toString('base64'), base, integrity, files})
  const boot = 'await (' + loadRelease.toString() + ')(' + config + ').catch(' + releaseFailed.toString() + ')'
  const loader = await transform(boot, {format:'esm', target:'es2022', charset:'utf8', minify:true})
  const output = html.replace('<!-- PUBLIC MODULE -->', () => '<script type="module">' + loader.code + '</script>')
  // Same startup reporting for both device layouts. Quality is chosen at runtime.
  for (const dir of campus ? ['campuses/', 'mobile/'] : ['']) await writeFile(stage + '/' + dir + name, output)
  const lazy = media.filter(item => item.lazy)
  if (campus && lazy.length !== deferred.size)
    throw Error('请先构建包含当前音乐及片头贴图的校区 ' + name)
  console.log(name, files.length - lazy.length, '项启动资源，', lazy.length, '项按需加载')
}

try {
  for (const dir of ['assets','campuses','mobile']) await mkdir(stage + '/' + dir)
  await page(null)
  for (const campus of campuses) await page(campus)
  for (const {file, data} of packed.values()) await writeFile(stage + '/assets/' + file, data)
  if (preview) await writeFile(stage + '/_headers', `/*
  X-Frame-Options: SAMEORIGIN
  Content-Security-Policy: frame-ancestors 'self'
  Cross-Origin-Resource-Policy: same-origin
  X-Content-Type-Options: nosniff
  Referrer-Policy: same-origin
`)

  // Never merge a fresh build with older public assets or development files.
  const previous = stage + '-previous'
  if (existsSync(out)) {
    for (const file of await readdir(out, {recursive:true})) {
      if (file.split('/').at(-1) === '.DS_Store') continue
      if (!/^(?:index\.html|_headers|(?:mobile|campuses)(?:\/[a-z-]+\.html)?|assets(?:\/[a-f0-9]{24}\.(?:js|bin))?)$/.test(file))
        throw Error('发布目录中存在未知文件，已保留原目录 ' + file)
    }
    await rename(out, previous)
  }
  try {
    await rename(stage, out)
  } catch (error) {
    if (existsSync(previous)) await rename(previous, out)
    throw error
  }
  if (existsSync(previous)) await rm(previous, {recursive:true})
  console.log('公网版已生成 · dist-public/ ·', packed.size, '个独立资源包')
} catch (error) {
  await rm(stage, {recursive:true, force:true})
  throw error
}
