import {mobilePage} from './mobile.mjs'
import {readdirSync,statSync,existsSync,readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {mkdir, readFile, copyFile, writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {campuses} from '../packages/travel/campuses.js'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const out = 'dist'
// Track the actual build inputs, including file additions and removals.
const stamp='node_modules/.gdut-build.json'
const inputs=['package-lock.json','tools/build.mjs','tools/mobile.mjs','campuses/university-town/index.html',
  'campuses/university-town/vite.config.js',...campuses.map(c=>'campuses/'+c.photo)]
for(const dir of ['launcher','packages','campuses/university-town/tools',...campuses.map(c=>'campuses/'+c.id+'/src')]){
  for(const entry of readdirSync(dir,{recursive:true,withFileTypes:true})){
    if(entry.isFile())inputs.push(entry.parentPath+'/'+entry.name)
  }
}
const signature=JSON.stringify(inputs.sort().map(file=>{
  const stat=statSync(file)
  return [file,stat.size,stat.mtimeMs]
}))
const mobileDir=out+'/mobile'
const assets=new Map()
const outputs=['index.html','seal.svg',...campuses.flatMap(c=>['mobile/'+c.id+'.html','campuses/'+c.id+'.html','gates/'+c.id+'.jpg'])]
if(process.argv.includes('--if-needed')&&existsSync(stamp)&&readFileSync(stamp,'utf8')===signature&&
    outputs.every(file=>existsSync(out+'/'+file))){
  console.log('使用已构建的六校区页面')
  process.exit(0)
}
await mkdir(mobileDir,{recursive:true})
await mkdir(out + '/gates', {recursive:true})
await mkdir(out + '/campuses', {recursive:true})
for (const c of campuses) {
  const dir = 'campuses/' + c.id
  if (!process.argv.includes('--launcher')) {
    console.log('构建 ' + c.name + '校区')
    const cmd = c.id === 'university-town' ? ['npm','run','build'] : [process.execPath,'src/build.mjs','--view']
    const run = spawnSync(cmd[0],cmd.slice(1),{cwd:dir,stdio:'inherit'})
    if (run.status !== 0) throw run.error || Error('构建失败 ' + c.id)
  }
  const source = dir + '/' + c.file
  const html=await readFile(source,'utf8')
  if (!html.includes('gdut.travel.v1')) throw Error('请先完整构建 ' + c.name)
  await writeFile(mobileDir+'/'+c.id+'.html',mobilePage(html,assets))
  await copyFile(source, out + '/campuses/' + c.id + '.html')
  await copyFile('campuses/' + c.photo, out + '/gates/' + c.id + '.jpg')
}
for(const [file,bytes] of assets)await writeFile(mobileDir+'/'+file,bytes)
await copyFile('campuses/university-town/src/gdut-icon.svg', out + '/seal.svg')
// Keep the browser QR encoder's license notices in the standalone launcher.
const qrLicense = await readFile(new URL(import.meta.resolve('qrcode/license')), 'utf8')
const pathLicense = await readFile(new URL(import.meta.resolve('dijkstrajs/LICENSE.md')), 'utf8')
const {outputFiles} = await build({entryPoints:['launcher/main.js'],bundle:true,format:'iife',
  banner:{js:`/*! qrcode\n${qrLicense}\ndijkstrajs\n${pathLicense}*/`},
  target:'es2020',write:false,charset:'utf8'})
const template = await readFile('launcher/index.html','utf8')
const css = await readFile('launcher/style.css','utf8')
const html = template.replace('/* STYLE */',()=>css)
  .replace('/* SCRIPT */',()=>outputFiles[0].text.replaceAll('</script','<\\/script'))
await writeFile(out + '/index.html',html)
console.log('六校区已就绪 · dist/index.html')
if(!process.argv.includes('--launcher'))await writeFile(stamp,signature)
