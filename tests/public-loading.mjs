// Exercise the packaged launcher with isolated browser profiles and local responses.
// GDUT_PUBLIC_DIR=dist-public GDUT_TEST_HOST=gdut-qa.netlify.app node tests/public-loading.mjs
import assert from 'node:assert/strict'
import {mkdir, readFile, readdir, realpath, stat} from 'node:fs/promises'
import {basename, extname, resolve, sep} from 'node:path'
import {chromium, devices} from 'playwright'

const root = await realpath(process.env.GDUT_PUBLIC_DIR || new URL('../dist-public/', import.meta.url))
const origin = 'https://' + (process.env.GDUT_TEST_HOST || 'gdut-qa.netlify.app')
const types = {'.js':'text/javascript', '.bin':'application/octet-stream', '.html':'text/html'}
const shots = process.env.GDUT_SHOTS
if (shots) await mkdir(shots, {recursive:true})
async function shot(page, name) {
  if (shots) await page.screenshot({path:resolve(shots, name + '.png')})
}

// Media are stored at their original quality, plus a 12-byte IV and 16-byte tag.
// Resolve the random filenames from the current build, checking that no file was dropped.
const assets = await readdir(resolve(root, 'assets'))
const sizes = new Map()
for (const name of assets.filter(f => f.endsWith('.bin'))) {
  const {size} = await stat(resolve(root, 'assets', name))
  sizes.set(size, name)
}
const media = await Promise.all([
  'music/sunlit-loop.mp3', 'music/lakeside.mp3', 'earth/land_ocean_ice_2048.jpg',
  'earth/cloud_combined_2048.jpg', 'earth/land_ocean_ice_lights_2048.jpg'
].map(async path => {
  const source = new URL('../campuses/university-town/src/' + path, import.meta.url)
  const file = sizes.get((await stat(source)).size + 28)
  assert.ok(file, 'Missing original media: ' + path)
  return file
}))

async function setup(mobile = false) {
  const page = await browser.newPage({
    ...(mobile ? devices['iPhone 13'] : {viewport:{width:1280, height:800}}),
    serviceWorkers:'block', reducedMotion:'reduce', deviceScaleFactor:1
  })
  const fetched = []
  page.on('request', request => {
    const name = basename(new URL(request.url()).pathname)
    if (media.includes(name)) fetched.push(name)
  })
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (['blob:', 'data:'].includes(url.protocol)) return route.continue()
    if (url.origin !== origin) return route.abort()
    const path = resolve(root, decodeURIComponent(url.pathname.slice(1)) || 'index.html')
    const file = await realpath(path).catch(() => '')
    if (!file.startsWith(root + sep) || !types[extname(file)]) return route.fulfill({status:404})
    return route.fulfill({path:file, contentType:types[extname(file)]})
  })
  return {page, fetched}
}

async function recover(id, status) {
  const {page, fetched} = await setup()
  try {
    await page.goto(origin)
    await page.locator('.stop[data-id="' + id + '"]').click()
    const resume = Promise.withResolvers()
    let target, attempts = 0
    await page.route(/\.bin(?:\?|$)/, async route => {
      const path = new URL(route.request().url()).pathname
      target ??= path
      if (path === target) {
        if (++attempts === 1) return route.fulfill({status})
        if (status === 503) await resume.promise
      }
      return route.fallback()
    })
    await page.click('#gate')
    if (status === 503) {
      // Keep the retry pending until the user can see a partial download.
      const meter = page.locator('#journey [role="progressbar"][aria-valuenow]:not([aria-valuenow="0"]):not([aria-valuenow="100"])')
      await meter.waitFor()
      await page.locator('#status').filter({hasText:/重试/}).waitFor()
      await shot(page, 'download-retry')
      resume.resolve()
    } else {
      await page.locator('#retry').waitFor()
      assert.match(await page.innerText('#status'), /资源/)
      assert.doesNotMatch(await page.innerText('#status'), /WebGL/)
      assert.equal(attempts, 1)
      await shot(page, 'missing-file')
      await page.click('#retry')
    }
    await page.waitForFunction(() => document.querySelector('#journey').hidden ||
      !document.querySelector('#retry').hidden, null, {timeout:60000})
    assert.ok(await page.locator('#journey').isHidden(), await page.innerText('#status'))
    assert.equal(attempts, 2, 'One failed resource should be requested again')
    const frame = page.frameLocator('#stage iframe')
    if (await frame.locator('#walkSkip').isVisible()) await frame.locator('#walkSkip').click()
    await page.keyboard.press('f')
    await frame.locator('#musicPlay').waitFor()
    assert.deepEqual(fetched, [], 'No music or globe images on entry')
    for (const [i, control] of ['#musicPlay', '#musicNext'].entries()) {
      if (!(await frame.locator(control).isVisible())) await frame.locator('#musicMenu').click()
      await Promise.all([
        page.waitForRequest(req => basename(new URL(req.url()).pathname) === media[i]),
        frame.locator(control).click()
      ])
      await frame.locator('#musicTime').filter({hasText:/0:0[1-9]/}).waitFor({state:'attached'})
      assert.deepEqual(fetched, media.slice(0, i + 1))
    }
    console.log('PASS', id, status, 'recovery and on-demand car audio')
  } finally {
    await page.close()
  }
}

async function slowTransfer() {
  const {page} = await setup()
  try {
    await page.clock.install()
    await page.addInitScript(() => {
      if (window === top) {
        window.addEventListener('message', ({data}) => {
          if (data?.type === 'load-progress' && data.done === data.total - 1) window.lastFile = true
        })
        return
      }
      // Deliver the real, unmodified module in nine parts over 135 simulated seconds.
      const send = window.fetch
      window.fetch = async (url, options) => {
        const response = await send(url, options)
        if (!String(url).endsWith('.js')) return response
        const bytes = new Uint8Array(await response.arrayBuffer())
        const body = new ReadableStream({
          start(controller) {
            let i = 0
            const timer = setInterval(() => {
              const offset = Math.floor(bytes.length * i / 9)
              i++
              controller.enqueue(bytes.subarray(offset, Math.floor(bytes.length * i / 9)))
              if (i === 9) {
                clearInterval(timer)
                controller.close()
              }
            }, 15000)
          }
        })
        return new Response(body)
      }
    })
    await page.goto(origin)
    await page.locator('.stop[data-id="university-town"]').click()
    await page.click('#gate')
    await page.waitForFunction(() => window.lastFile)
    const meter = page.locator('#journey [role="progressbar"]')
    let previous = Number(await meter.getAttribute('aria-valuenow'))
    for (let i = 1; i <= 9; i++) {
      await page.clock.fastForward(15000)
      await page.waitForFunction(last => Number(document.querySelector('#journey [role="progressbar"]').getAttribute('aria-valuenow')) > last, previous, {timeout:12000})
      previous = Number(await meter.getAttribute('aria-valuenow'))
      assert.ok(await page.locator('#retry').isHidden())
      if (i === 4) await shot(page, 'slow-transfer')
    }
    await page.locator('#journey').waitFor({state:'hidden', timeout:60000})
    console.log('PASS 135s continuous progress, no premature timeout')
  } finally {
    await page.close()
  }
}

async function invalidModule() {
  const {page} = await setup()
  try {
    await page.goto(origin)
    await page.locator('.stop[data-id="longdong"]').click()
    await page.route('**/assets/*.js', async route => {
      const file = basename(new URL(route.request().url()).pathname)
      const data = await readFile(resolve(root, 'assets', file))
      data[data.length - 1] ^= 1
      return route.fulfill({body:data, contentType:'text/javascript'})
    })
    await page.click('#gate')
    await page.locator('#retry').waitFor()
    assert.match(await page.innerText('#status'), /损坏/)
    assert.equal(await page.locator('#stage iframe').count(), 0)
    console.log('PASS damaged game script rejected before execution')
  } finally {
    await page.close()
  }
}

async function interruptedModule() {
  const {page} = await setup(true)
  try {
    await page.clock.install()
    await page.goto(origin)
    await page.locator('.stop[data-id="longdong"]').tap()
    // A routed response is normally delivered in full. Feed the campus
    // module's first bytes and leave its stream open until the runtime aborts.
    await page.addInitScript(() => {
      const request = window.fetch
      window.fetch = async (url, options) => {
        const response = await request(url, options)
        if (!response.url.endsWith('.js')) return response
        window.fetch = request
        const bytes = await response.arrayBuffer()
        return new Response(new ReadableStream({
          start(controller) {
            controller.enqueue(new Uint8Array(bytes, 0, 1024))
            options.signal.addEventListener('abort', () => controller.error(options.signal.reason))
          }
        }))
      }
    })
    let attempts = 0
    page.on('request', req => { if (req.url().endsWith('.js')) attempts++ })
    await page.locator('#gate').tap()
    await page.locator('#status').filter({hasText:/5\/6/}).waitFor()
    assert.equal(attempts, 1)
    await page.clock.fastForward(20100)
    await page.locator('#journey').waitFor({state:'hidden', timeout:30000})
    assert.equal(attempts, 2)
    console.log('PASS idle module stream retries after 20 seconds')
  } finally {
    await page.close()
  }
}

async function stalledPage() {
  const {page} = await setup(true)
  try {
    await page.clock.install()
    await page.goto(origin)
    await page.locator('.stop[data-id="university-town"]').tap()
    await page.route('**/mobile/university-town.html*', () => {}) // No bootstrap or progress.
    const pending = page.waitForRequest('**/mobile/university-town.html*')
    await page.locator('#gate').tap()
    await pending
    await page.clock.fastForward(121000)
    await page.locator('#retry').waitFor()
    assert.match(await page.innerText('#status'), /超时/)
    assert.doesNotMatch(await page.innerText('#status'), /WebGL/)
    await shot(page, 'mobile-timeout')
    await page.locator('#cancel').tap()
    await page.locator('#chooser').waitFor()
    assert.equal(await page.locator('#stage iframe').count(), 0)
    console.log('PASS stalled mobile startup and return to campus selection')
  } finally {
    await page.close()
  }
}

async function opening() {
  const {page, fetched} = await setup()
  try {
    await page.goto(origin + '/campuses/university-town.html')
    await page.locator('#replay').waitFor()
    assert.deepEqual(fetched.sort(), media.slice(2).sort())
    console.log('PASS original globe textures on standalone entry')
  } finally {
    await page.close()
  }
}

async function optionalOpening() {
  const {page, fetched} = await setup(true)
  const pending = Promise.withResolvers()
  try {
    // Keep the globe in flight while the player skips straight to the campus.
    await page.route(/\.bin(?:\?|$)/, async route => {
      if (media.slice(2).includes(basename(new URL(route.request().url()).pathname))) await pending.promise
      await route.fallback()
    })
    await page.goto(origin)
    await page.locator('.stop[data-id="longdong"]').tap()
    await page.locator('#watchOpening').tap()
    await page.locator('#journey').waitFor({state:'hidden',timeout:60000})
    const frame = page.frameLocator('#stage iframe')
    await frame.locator('#skipIntro').tap()
    await frame.locator('#launch').waitFor()
    assert.ok(await frame.locator('#replay').isHidden())
    pending.resolve()
    await frame.locator('#replay').waitFor()
    assert.ok(await frame.locator('#launch').isVisible(), 'Late textures must not restart a skipped opening')
    await frame.locator('#replay').tap()
    await frame.locator('#earthPin[style*="left"]').waitFor({state:'attached'})
    await frame.locator('#skipIntro').tap()
    assert.deepEqual(fetched.sort(), media.slice(2).sort())
    await frame.locator('#launch').tap()
    await frame.locator('#walkPlaces').waitFor()
    console.log('PASS opt-in globe, skip before download, replay without duplicate requests')
  } finally {
    pending.resolve()
    await page.close()
  }
}

const browser = await chromium.launch({args:[
  ...(process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu'] : []),
  '--enable-unsafe-swiftshader', '--mute-audio'
]})
try {
  await recover('university-town', 503)
  await recover('longdong', 404)
  await slowTransfer()
  await invalidModule()
  await interruptedModule()
  await stalledPage()
  await opening()
  await optionalOpening()
} finally {
  await browser.close()
}
