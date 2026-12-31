import assert from 'node:assert/strict'
import {readFile, realpath, stat} from 'node:fs/promises'
import {extname, resolve, sep} from 'node:path'
import {chromium, devices, webkit} from 'playwright'
import {campuses, findCampus} from '../packages/travel/campuses.js'

const live = process.env.GDUT_URL
const useWebKit = process.env.GDUT_BROWSER === 'webkit'
const root = live || 'https://' + (process.env.GDUT_TEST_HOST || 'gdut-qa.netlify.app') + '/'
const files = live ? null : await realpath(new URL('../dist-public/', import.meta.url))
const types = {'.js':'text/javascript', '.mjs':'text/javascript', '.bin':'application/octet-stream'}

async function serve(page, origin, corrupt = false) {
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.protocol === 'blob:' || url.protocol === 'data:') return route.continue()
    if (url.origin !== origin) return route.abort()
    const missing = () => route.fulfill({status:404, body:''})
    try {
      const path = resolve(files, decodeURIComponent(url.pathname.slice(1)) || 'index.html')
      if (!path.startsWith(files + sep)) return missing()
      const file = await realpath(path)
      if (!file.startsWith(files + sep) || !(await stat(file)).isFile()) return missing()
      if (corrupt && extname(file) === '.bin') {
        const body = await readFile(file)
        body[body.length - 1] ^= 1
        return route.fulfill({body, contentType:types['.bin']})
      }
      return route.fulfill({path:file, contentType:types[extname(file)]})
    } catch {
      return missing()
    }
  })
}

async function checkQR(page) {
  const {origin, pathname, hash} = new URL(page.url())
  await page.locator('#mobile').click()
  await page.locator('#phone[open]').waitFor()
  assert.equal(await page.locator('#phone a').getAttribute('href'),
    origin + pathname + (findCampus(hash.slice(1)) ? hash : ''))
  const image = page.locator('#phone img')
  await image.waitFor()
  assert.ok(await image.evaluate(async img => {
    await img.decode()
    return img.naturalWidth > 0 && img.naturalWidth === img.naturalHeight
  }))
  await page.getByRole('button', {name:'关闭二维码'}).click()
}

async function checkPhoneControls(page, frame) {
  // Exercise actual touch events. A scripted click misses WebKit's iframe issue.
  const rotate = frame.locator('#phoneRotate')
  await rotate.waitFor()
  const box = await rotate.boundingBox()
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
  await page.locator('html.rotate').waitFor({state:'attached', timeout:8000})
  await frame.locator('#phoneRotate[aria-pressed=true]').waitFor()
  assert.ok(await rotate.evaluate(() => innerWidth > innerHeight))

  // The rotated frame's local X axis points down the screen.
  const [x, y] = await rotate.evaluate(el => {
    const rect = el.getBoundingClientRect()
    return [rect.left + rect.width / 2, rect.top + rect.height / 2]
  })
  await page.touchscreen.tap(page.viewportSize().width - y, x)
  await page.locator('html:not(.rotate)').waitFor({state:'attached', timeout:8000})
  await frame.locator('#phoneRotate[aria-pressed=false]').waitFor()
  assert.ok(await rotate.evaluate(() => innerWidth < innerHeight))
  await frame.locator('#phoneMore').tap()
  await frame.locator('#phoneSwitch').tap()
  await page.locator('#back').tap()
  await frame.locator('#phoneMore').tap()
  await frame.locator('#phoneHome').tap()
  await page.locator('#chooser').waitFor()
  assert.equal(await page.locator('#stage iframe').count(), 0)
}

async function visit(browser, mobile) {
  const page = await browser.newPage({
    ...(mobile ? devices['iPhone 13'] : {viewport:{width:1200, height:800}}),
    deviceScaleFactor:1, reducedMotion:'reduce', serviceWorkers:'block'
  })
  if (!live) await serve(page, new URL(root).origin)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error' || /WebGL.*context lost/i.test(message.text()))
      errors.push(message.text().slice(0, 240))
  })
  for (const {id, name} of campuses) {
    console.log(mobile ? '手机' : '电脑', name)
    const response = await page.goto(root, {timeout:60000})
    assert.ok(response.ok(), '首页 HTTP ' + response.status())
    await page.locator('#stops .stop').first().waitFor()
    assert.equal(await page.locator('#stops .stop').count(), 6)
    assert.ok(await page.locator('#stops img').evaluateAll(async images => {
      await Promise.all(images.map(img => img.decode()))
      return images.length === 6 && images.every(img => img.src.startsWith('blob:') && img.naturalWidth > 0)
    }))
    if (!mobile && id === campuses[0].id) await checkQR(page)
    const action = mobile ? 'tap' : 'click'
    await page.locator('.stop[data-id="' + id + '"]')[action]()
    assert.equal(await page.locator('#name').innerText(), name + '校区')
    await page.locator('#gate')[action]()
    await page.locator('#stage iframe').waitFor({state:'attached'})
    await page.locator('#journey').waitFor({state:'hidden', timeout:125000})
    assert.ok(await page.locator('#game').evaluate(el => !el.hidden && !el.inert))
    const frame = page.frameLocator('#stage iframe')
    const actual = new URL(await frame.locator('body').evaluate(() => location.href))
    const expected = new URL((mobile ? 'mobile/' : 'campuses/') + id, page.url())
    assert.equal(actual.origin, expected.origin)
    assert.equal(actual.pathname.replace(/\.html$/, ''), expected.pathname)
    assert.equal(actual.searchParams.get('shuttle'), '1')
    if (await frame.locator('#walkSkip').isVisible()) await frame.locator('#walkSkip')[action]()
    await frame.locator('#walkPlaces').waitFor()
    await frame.locator(mobile ? '#phoneMore' : '#playTools').waitFor()
    if (mobile) await checkPhoneControls(page, frame)
    if (!mobile && id === 'university-town') {
      await frame.locator('#activities').click()
      await frame.locator('#activityRaid').click()
      await frame.locator('#raidStart').click()
      await frame.frameLocator('#raidInstance iframe').locator('#raidHud').waitFor({timeout:60000})
    }
    assert.deepEqual(errors, [])
  }
  await page.close()
}

async function checkRejection(browser, origin, corrupt) {
  const page = await browser.newPage({serviceWorkers:'block'})
  const downloads = []
  page.on('request', req => {
    if (new URL(req.url()).pathname.endsWith('.bin')) downloads.push(req.url())
  })
  await serve(page, origin, corrupt)
  const response = await page.goto(origin + '/', {waitUntil:'networkidle'})
  assert.ok(response.ok())
  await page.getByText('无法加载游戏资源', {exact:false}).waitFor()
  assert.equal(await page.locator('#stops .stop').count(), 0)
  assert.equal(downloads.length > 0, corrupt)
  await page.close()
}

const browser = useWebKit ? await webkit.launch() : await chromium.launch({args:[
  ...(process.platform === 'darwin' ? ['--use-angle=metal','--enable-gpu'] : []),
  '--enable-unsafe-swiftshader', '--mute-audio'
]})
try {
  if (!useWebKit) await visit(browser, false)
  await visit(browser, true)
  if (!live) {
    await checkRejection(browser, 'https://copy.invalid', false)
    await checkRejection(browser, new URL(root).origin, true)
  }
  console.log('PASS ' + browser.browserType().name() + ' 公网版六校区手机横屏、退出横屏、换乘菜单与回首页' +
    (useWebKit ? '' : '、桌面扫码与大学城跑刀') + (live ? '' : '、非许可域名与损坏资源拦截'))
} finally {
  await browser.close()
}
