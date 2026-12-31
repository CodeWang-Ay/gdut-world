import {defineConfig} from 'vite'
import {existsSync} from 'node:fs'

async function setup(server){
  const [major,minor]=process.versions.node.split('.').map(Number)
  if(major<22||major===22&&minor<13||major===23&&minor<4){
    console.warn('本地赛事数据库需要 Node.js 22.13+ 或 24+，当前仅启用单机计时。')
    return
  }
  const {localRaces}=await import('./race/local.js')
  localRaces(server)
}
export default defineConfig({
  define:{__LOCAL_AE86__:existsSync(new URL('./src/music/一路向北.m4a',import.meta.url))},
  server:{fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/.race.sqlite*','**/.wrangler/**']}},
  plugins:[{name:'campus-races',configureServer:setup,configurePreviewServer:setup}]
})
