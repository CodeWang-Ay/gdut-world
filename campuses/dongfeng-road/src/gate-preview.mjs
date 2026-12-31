import {inlineAssets} from '../../../packages/events/inlineAssets.mjs'
import {atlasTemplate} from '../../../packages/atlas/template.mjs'
// Reproduce the reference angles without adding camera controls to the shipped app.
import {chromium} from 'playwright'
import {build} from 'esbuild'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const views=[
  ['正门正视',1480,950],
  ['正门斜视',1370,1028,[9.68,10.34,2.51,.148,.702,48.6]],
  ['正门特写',1370,1028,[.16,9.55,1.78,.549,-.085,40]],
  ['门牌',1370,1028,[4.31,3.18,1.98,.501,-.302,35]]
]
const previewCamera=`
  window.showGate=pose=>{window.pose=pose;redraw()}
  if(window.pose){
    const [u,v,h,tilt,yaw,fov]=window.pose
    const [x,z]=world(entry,u,v)
    camera.position.set(x,h,z)
    camera.rotation.set(tilt,yaw-entry.a,0,'YXZ')
    camera.fov=fov
    camera.updateProjectionMatrix()
  }
`
const plugin={name:'gate-preview',setup(b){
  b.onLoad({filter:/packages[\\/]player[\\/]walk\.mjs$/},({path})=>{
    const source=fs.readFileSync(path,'utf8'),anchor='camera.updateMatrixWorld()'
    assert.equal(source.split(anchor).length,2,'Check the walk camera update hook')
    const imports=`
      import {entry} from '../../campuses/dongfeng-road/src/grounds.mjs'
      import {world} from '../../campuses/dongfeng-road/src/indoor-plan.mjs'
    `
    return {loader:'js',contents:imports+source.replace('function walkCamera(){','function walkCamera(){\n    walkFirst=true').replace(anchor,previewCamera+anchor)}
  })
}}
const code=await build({entryPoints:['src/view.mjs'],bundle:true,write:false,minify:true,format:'iife',plugins:[inlineAssets,plugin]})
const html=atlasTemplate().replace('/*BUNDLE*/',()=>code.outputFiles[0].text.replaceAll('</script','<\\/script')).replace('<body>','<body data-walk="gate">')
fs.mkdirSync('预览',{recursive:true})
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1370,height:1028},offline:true,reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
  await page.setContent(html)
  await page.locator('#splash').waitFor({state:'hidden'})
  await page.addStyleTag({content:'#walking,body>div:not(#viewport),header,footer,#tags,nav {visibility:hidden !important} #viewport{visibility:visible !important}'})
  const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  await settle()
  for(const [name,width,height,pose] of views){
    await page.setViewportSize({width,height})
    if(pose)await page.evaluate(v=>window.showGate(v),pose)
    await settle()
    assert.deepEqual(errors,[])
    await page.screenshot({path:'预览/'+name+'.jpg',quality:96})
    console.log(name)
  }
}finally{await browser.close()}
