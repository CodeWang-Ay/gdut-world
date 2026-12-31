// Exercise the original downloadable campus pages with networking disabled.
// Optional: GDUT_SHOTS=/path/to/output node tests/standalone.mjs [campus-id ...]
import assert from 'node:assert/strict'
import {mkdir, writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {chromium} from 'playwright'

const pages = {
  'university-town': 'dist/地球online-广工.html',
  longdong: '龙洞校区.html',
  'dongfeng-road': '东风路校区.html',
  shahe: '沙河校区.html',
  panyu: '番禺校区.html',
  jieyang: '揭阳校区.html'
}
const targets = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(pages)
for (const id of targets) assert.ok(Object.hasOwn(pages, id), '未知校区 ' + id)
const shots = process.env.GDUT_SHOTS
if (shots) await mkdir(shots, {recursive: true})

const settle = page => page.evaluate(() => new Promise(resolve =>
  requestAnimationFrame(() => requestAnimationFrame(resolve))))

// Sample the composited scene. WebGL without preserveDrawingBuffer may have already
// cleared the canvas by the time a direct canvas.toDataURL() would read it.
async function rendered(page, id, stage) {
  await settle(page)
  const walking = stage !== 'overview'
  for (const selector of ['#playTools', '#walkPlaces', '#walkGate']) {
    assert.equal(await page.locator(selector).isVisible(), walking, id+' '+stage+' '+selector)
  }
  const png = await page.screenshot()
  if (shots) await writeFile(join(shots, id + '-' + stage + '.png'), png)
  const levels = await page.evaluate(async source => {
    const image = new Image()
    image.src = 'data:image/png;base64,' + source
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 80
    canvas.height = 48
    const ctx = canvas.getContext('2d')
    // Ignore the outer controls and headers.
    ctx.drawImage(image, image.width * .2, image.height * .2,
      image.width * .6, image.height * .6, 0, 0, 80, 48)
    const pixels = ctx.getImageData(0, 0, 80, 48).data
    const brightness = []
    for (let i = 0; i < pixels.length; i += 4)
      brightness.push(Math.round((pixels[i] + pixels[i+1] + pixels[i+2]) / 3))
    return brightness
  }, png.toString('base64'))
  assert.ok(new Set(levels).size >= 30 && levels.filter(v => v > 10).length > levels.length / 3,
    id + ' ' + stage + ' 中央画面为空或颜色异常')
  console.log('  渲染成功', id, stage)
  return levels
}

async function university(page, id) {
  await page.locator('#launch').waitFor()
  await page.getByRole('combobox', {name: '选择出发点'}).click()
  await page.getByRole('option', {name: '南门', exact: true}).click()
  assert.equal(await page.inputValue('#spawn'), 'southGate')
  await page.click('#launch')
  await page.locator('#opening').waitFor({state: 'detached'})
  await page.locator('#firstWalk').waitFor()
  assert.match(await page.locator('#location').innerText(), /南门/)
  await rendered(page, id, 'gate')
  await page.keyboard.down('w')
  try {
    // The tutorial advances only after the avatar has physically walked 0.35m.
    await page.locator('#walkCount').filter({hasText: '2 /'}).waitFor()
  } finally {
    await page.keyboard.up('w')
  }
  await page.click('#walkSkip')
  const overview = page.locator('body.orbit #campusPins.schoolOverview.panorama')
  const walking = page.locator('body:not(.orbit) #school')
  await page.click('#view')
  await overview.waitFor({state:'attached'})
  assert.equal(await page.locator('#view').isVisible(), false)
  await page.keyboard.press('Escape')
  await walking.waitFor()
  await page.click('#school')
  await overview.waitFor({state:'attached'})
  await page.getByRole('combobox', {name: '选择鸟瞰分区'}).click()
  await page.getByRole('option', {name: '当前位置'}).click()
  await page.locator('#atlasSelect[data-view="current"]').waitFor({state:'attached'})
  assert.match(await page.locator('#location').textContent(), /南门/)
  await page.keyboard.press('v')
  await walking.waitFor()
  await page.keyboard.press('v')
  await overview.waitFor({state:'attached'})
  await page.keyboard.press('Escape')
  await walking.waitFor()
  await page.keyboard.press('g')
  await overview.waitFor({state:'attached'})
  await rendered(page, id, 'overview')
  const compact = page.viewportSize()
  await page.setViewportSize({width: 1100, height: 740})
  await page.locator('#atlasViews button[value="current"]').click()
  await page.locator('#regionPlaces button[value="southAccess"][aria-pressed=true]').waitFor()
  const tools = await page.locator('#atlasTools').boundingBox()
  const compass = await page.locator('#compass').boundingBox()
  assert.ok(tools.x + tools.width < compass.x, '分区按钮与指南针重叠')
  await page.keyboard.press('g')
  await overview.waitFor({state:'attached'})
  await page.keyboard.press('r')
  await page.locator('body.picking #atlasTools').waitFor()
  await page.locator('#atlasViews button[value="current"]').click()
  await page.locator('body.picking #atlasViews button[value="current"][aria-pressed=true]').waitFor()
  await page.keyboard.press('g')
  await page.locator('body.picking #atlasViews button[value="school"][aria-pressed=true]').waitFor()
  await page.keyboard.press('v')
  await walking.waitFor()
  await page.setViewportSize(compact)
  await page.keyboard.press('g')
  await overview.waitFor({state:'attached'})
  await page.keyboard.press('e')
  await walking.waitFor()
  await page.keyboard.press('m')
  await page.locator('#places[open]').waitFor()
  await page.fill('#placeSearch', '图书馆')
  await page.locator('#destinations button').filter({hasText:'图书馆'}).first().click()
  await page.locator('#places').waitFor({state:'hidden'})
  await page.locator('#location').filter({hasText:'图书馆'}).waitFor()
}

async function atlas(page, id) {
  await page.locator('#splash').waitFor({state:'hidden'})
  await page.locator('#walk').waitFor()
  await rendered(page, id, 'overview')
  await page.click('#walk')
  await page.locator('#walking').waitFor()
  const before = await rendered(page, id, 'gate')
  await page.click('#continueWalk')
  await page.locator('#continueWalk[aria-pressed=true]').waitFor()
  await page.keyboard.down('w')
  try {
    await page.locator('#continueWalk[aria-pressed=false]').waitFor()
    await page.evaluate(() => new Promise(resolve => {
      const start = performance.now()
      function tick(now) {
        if (now - start >= 550) resolve()
        else requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }))
  } finally {
    await page.keyboard.up('w')
  }
  const after = await rendered(page, id, 'walk')
  assert.ok(after.filter((v, i) => Math.abs(v - before[i]) > 4).length > after.length * .02,
    id + ' 向前步行后未检测到场景移动')
  await page.keyboard.press('Escape')
  await page.locator('#walking').waitFor({state:'hidden'})
  await page.locator('#walk').waitFor()
}

const args = ['--enable-unsafe-swiftshader']
if (process.platform === 'darwin') args.push('--enable-gpu', '--use-angle=metal')
const browser = await chromium.launch({args})
const failures = []
try {
  for (const id of targets) {
    console.log('打开', id, pages[id])
    const errors = []
    const page = await browser.newPage({
      offline: true, reducedMotion: 'reduce', viewport: {width: 960, height: 620}
    })
    // The larger town map can take several seconds per frame under software WebGL.
    page.setDefaultTimeout(id === 'university-town' ? 180000 : 60000)
    page.on('pageerror', e => errors.push(e.stack || e.message))
    // Chromium stops local metadata-only media reads after a successful response.
    // Missing files, network requests and failures of other resources still fail.
    const localMedia = new WeakSet()
    page.on('response', response => {
      const request = response.request()
      if (response.ok() && request.resourceType() === 'media' && request.url().startsWith('file:'))
        localMedia.add(request)
    })
    page.on('requestfailed', r => {
      const reason = r.failure()?.errorText
      if (reason === 'net::ERR_ABORTED' && localMedia.has(r)) return
      errors.push(r.url().slice(0, 200) + ' ' + reason)
    })
    page.on('console', m => {
      if (m.type() === 'error' || /context lost/i.test(m.text())) errors.push(m.text().slice(0, 500))
    })
    try {
      const path = new URL('../campuses/' + id + '/' + pages[id], import.meta.url)
      await page.goto(path.href)
      await (id === 'university-town' ? university : atlas)(page, id)
    } catch (e) {
      errors.push(e.stack || e.message)
      if (shots) await page.screenshot({path: join(shots, id + '-failure.png'), timeout: 5000}).catch(() => {})
    } finally {
      await page.close()
    }
    if (errors.length) {
      console.error('FAIL', id, errors)
      failures.push(id)
    } else console.log('PASS', id, '离线全景、校门步行、键盘互动')
  }
} finally {
  await browser.close()
}
assert.deepEqual(failures, [], '离线校区检查未通过 ' + failures.join(', '))
