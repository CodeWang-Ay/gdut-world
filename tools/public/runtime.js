// Inlined into each public HTML page, including the standalone raid's srcdoc.
// Keep the executable module separate so it can download alongside the data.
export async function loadRelease({hosts, preview, key, files, base, integrity}) {
  const origin = new URL(base, document.baseURI)
  const {hostname, protocol} = origin
  const allowed = hosts.includes(hostname) || (preview && /^[a-z0-9-]+\.netlify\.app$/.test(hostname))
  const local = hostname === 'localhost' || hostname === '127.0.0.1'
  const failure = (reason, message, cause) => Object.assign(new Error(message, {cause}), {reason})
  if (!allowed || (protocol !== 'https:' && !local) || window.origin !== origin.origin ||
      window.top.origin !== origin.origin) throw failure('origin', 'Invalid game origin')
  const shuttle = parent !== window && new URLSearchParams(location.search).get('shuttle') === '1'
  const secret = await crypto.subtle.importKey('raw', Uint8Array.from(atob(key), c => c.charCodeAt(0)),
    'AES-GCM', false, ['decrypt'])
  const core = files.filter(file => !file.lazy)
  const bytes = core.reduce((sum, file) => sum + file.size, 0)
  const pending = new Set()
  let loaded = 0, done = 0, last = -Infinity, stopped = false

  function report(force) {
    if (!shuttle || stopped) return
    const now = performance.now()
    if (!force && now - last < 100) return
    last = now
    parent.postMessage({channel:'gdut.travel.v1', type:'load-progress',
      done, total:core.length, loaded, bytes, attempt:Math.max(1, ...core.map(f => f.attempt || 1))}, origin.origin)
  }

  async function download(file, attempt) {
    const controller = new AbortController()
    pending.add(controller)
    let idle
    function watch() {
      clearTimeout(idle)
      idle = setTimeout(() => controller.abort(), 20000)
    }
    watch()
    try {
      const response = await fetch(new URL(file.name, origin), {
        mode:'same-origin', cache:attempt > 1 ? 'reload' : 'default', signal:controller.signal
      })
      if (!response.ok) {
        const transient = [408,425,429].includes(response.status) || response.status >= 500
        throw failure(transient ? 'network' : 'resource', file.name + ' HTTP ' + response.status)
      }
      if (!response.body) throw failure('network', 'Empty response: ' + file.name)
      const reader = response.body.getReader()
      const data = new Uint8Array(file.size)
      let received = 0
      while (true) {
        const chunk = await reader.read()
        if (chunk.done) break
        if (!chunk.value.byteLength) continue
        watch()
        if (received + chunk.value.byteLength > file.size) {
          controller.abort()
          throw failure('resource', 'Unexpected data: ' + file.name)
        }
        data.set(chunk.value, received)
        received += chunk.value.byteLength
        // Do not count the same bytes twice when a request is retried.
        if (!file.lazy && received > (file.received || 0)) {
          loaded += received - (file.received || 0)
          file.received = received
          report(false)
        }
      }
      if (received !== file.size) throw failure('network', 'Incomplete file: ' + file.name)
      return data
    } catch (cause) {
      if (cause.reason) throw cause
      throw failure(controller.signal.aborted ? 'timeout' : 'network', file.name, cause)
    } finally {
      clearTimeout(idle)
      pending.delete(controller)
    }
  }

  async function read(file) {
    for (let attempt = 1; ; attempt++) {
      if (stopped) throw failure('network', 'Cancelled')
      file.attempt = attempt
      if (!file.lazy && attempt > 1) report(true)
      try {
        return await download(file, attempt)
      } catch (error) {
        if (stopped || attempt >= 3 || !['network','timeout'].includes(error.reason)) throw error
        await new Promise(resolve => setTimeout(resolve, 500 * attempt))
      }
    }
  }

  async function unpack(file) {
    const data = await read(file)
    try {
      if (file.type === 'module') {
        // Verify the same SHA-384 integrity value as the native script tag
        // before importing any bytes from the streamed response.
        const digest = await crypto.subtle.digest('SHA-384', data)
        if (btoa(String.fromCharCode(...new Uint8Array(digest))) !== integrity) throw Error('Integrity mismatch')
        return new Blob([data], {type:'text/javascript'})
      }
      const buffer = await crypto.subtle.decrypt({name:'AES-GCM', iv:data.subarray(0,12)}, secret, data.subarray(12))
      if (file.type) return URL.createObjectURL(new Blob([buffer], {type:file.type}))
      const plain = new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))
      return await new Response(plain).json()
    } catch (cause) {
      throw failure('resource', 'Invalid resource: ' + file.name, cause)
    }
  }

  function deferred(file) {
    let ready
    return {load() {
      ready ??= unpack(file).catch(error => {
        ready = null
        throw error
      })
      return ready
    }}
  }
  report(true)
  let results
  try {
    results = await Promise.all(files.map(async file => {
      if (file.lazy) return deferred(file)
      const value = await unpack(file)
      file.attempt = 1
      done++
      report(true)
      return value
    }))
  } catch (error) {
    stopped = true
    for (const controller of pending) controller.abort()
    throw error
  }
  const [code, text, ...media] = results
  for (const el of document.querySelectorAll('[data-gdut-asset]')) {
    el[el.tagName === 'LINK' ? 'href' : 'src'] = media[Number(el.dataset.gdutAsset)]
  }

  const url = URL.createObjectURL(code)
  let main
  try {
    main = (await import(url)).default
  } catch (cause) {
    throw failure('script', 'Unable to start campus module', cause)
  } finally {
    URL.revokeObjectURL(url)
  }
  try {
    await main(text, media)
  } catch (cause) {
    const reason = /WebGL.*context|context.*WebGL/i.test(cause.message) ? 'webgl' : 'scene'
    throw failure(reason, 'Unable to initialise scene', cause)
  }
}

export function releaseFailed(error) {
  const reason = error.reason || 'script'
  console.error('GDUT startup:', reason, error)
  if (window.parent !== window) {
    window.parent.postMessage({channel:'gdut.travel.v1', type:'startup-error', reason}, window.origin)
  }
  const message = document.createElement('p')
  message.style.cssText = 'padding:3rem;text-align:center;color:white;background:#081d30'
  message.textContent = '无法加载游戏资源。' + ({
    origin:'请从发布网站打开游戏。', webgl:'请检查浏览器的 WebGL 2 支持。',
    network:'请检查网络后重试。', timeout:'下载超时，请检查网络后重试。',
    resource:'文件缺失或损坏，请刷新后重试。'
  }[reason] || '请刷新后重试。')
  document.body.replaceChildren(message)
}
