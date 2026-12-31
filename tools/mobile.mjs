import {createHash} from 'node:crypto'
import {channel} from '../packages/travel/bridge.js'

// Keep the original standalone builds intact. Only hosted mobile pages can
// resolve external assets. The atlas bundle also uses single-argument new URL().
export function mobilePage(html, assets) {
  const bootstrap = `<script>
if (parent !== window && new URLSearchParams(location.search).get('shuttle') === '1') {
  const report = type => parent.postMessage({channel:${JSON.stringify(channel)},type}, location.origin)
  report('building')
  addEventListener('error', () => report('startup-error'), {once:true})
}
</script>`
  return html.replace(/(<script(?: type="module")?>)([\s\S]*?)(<\/script>)/, (_,open,js,close) => {
    const code = js.replace(/"data:(audio\/mpeg|image\/jpeg);base64,([A-Za-z0-9+/=]+)"/g, (_,mime,data) => {
      const bytes = Buffer.from(data,'base64')
      const key = createHash('sha256').update(bytes).digest('hex').slice(0,16)
      const file = key + (mime === 'audio/mpeg' ? '.mp3' : '.jpg')
      assets.set(file,bytes)
      return 'new URL("' + file + '",document.baseURI).href'
    })
    return bootstrap + open + code + close
  })
}
