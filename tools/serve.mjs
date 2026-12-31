import {preview} from 'vite'
import {createReadStream,statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {localRaces} from '../campuses/university-town/race/local.js'

const root = fileURLToPath(new URL('../',import.meta.url))
process.chdir(root)
const lan=process.argv.includes('--lan')?await import('./lan.mjs'):null
const ip=lan?.address()
const port=Number(process.env.PORT||5150)
if(!Number.isInteger(port)||port<1||port>65535)throw Error('PORT 必须在 1 到 65535 之间')
let mobile=null
function mobileInfo(server){
  server.middlewares.use('/api/mobile',(_req,res)=>{
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
    res.end(JSON.stringify(mobile))
  })
}
// Match the town dev server without putting the player's audio in dist/.
function localMusic(server){
  const path='campuses/university-town/src/music/一路向北.m4a'
  server.middlewares.use((req,res,next)=>{
    if(req.url!==encodeURI('/src/music/一路向北.m4a')||!['HEAD','GET'].includes(req.method))return next()
    if(req.socket.localAddress!=='127.0.0.1'){res.writeHead(204);res.end();return}
    const info=statSync(path,{throwIfNoEntry:false})
    if(!info?.isFile()){res.writeHead(204);res.end();return}
    res.writeHead(200,{'Content-Type':'audio/mp4','Content-Length':info.size,'Cache-Control':'private, no-store'})
    if(req.method==='HEAD')res.end()
    else createReadStream(path).on('error',()=>res.destroy()).pipe(res)
  })
}
const server = await preview({
  root, configFile:false, appType:'mpa',
  preview:{host:process.argv.includes('--container')?'0.0.0.0':'127.0.0.1',port,strictPort:!lan,cors:false},
  plugins:[{name:'gdut-mobile',configurePreviewServer:mobileInfo},
    {name:'gdut-local-races',configurePreviewServer:localRaces},
    {name:'gdut-local-music',configurePreviewServer:localMusic}]
})
if(!lan)server.printUrls()
else {
  const actual=server.httpServer.address().port
  const url='http://127.0.0.1:'+actual+'/'
  console.log('电脑访问  '+url)
  if(ip)mobile=await lan.share(server,ip,actual)
  else console.log('未找到局域网地址，暂时仅限本机。请连接 Wi-Fi 后重启，或指定 LAN_IP。')
  console.log('保持窗口打开，按 Ctrl+C 停止服务。')
  if(!process.argv.includes('--no-open'))lan.openBrowser(url)
}
